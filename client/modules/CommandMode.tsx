// client/modules/CommandMode.tsx — Zubaan Command: a full-screen section (route /command) where the owner speaks
// naturally and the existing pipeline does the work. A robot in the centre; the live plan as circles around it.
// Every circle lights ONLY when its real event arrives (App dispatches COMMAND_EVENT at each real step: plan received,
// step executed, read-back pending, confirmed/rejected, spoken). No timers fake progress. The right panel is App's own
// module screen (reused as is, moved there with CSS). Writes still stop for "haan" — the yes is recognised by the
// restricted classifier (/api/command/confirm) and then the plain "haan" goes through the EXISTING confirmation flow.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  COMMAND_FEATURES, commandText, stepLabel, commandSuggestions, commandLang,
  COMMAND_EXIT, COMMAND_STOP, COMMAND_CAPABILITIES, COMMAND_WHAT_IS, type CommandFeature,
  liveCmdLang, type LangSwitch,
} from '@zubaan/shared';
import { HelpCard } from '../ui/HelpCard.js';
import { recordLatency } from '../voice/latencyStats.js';

export const COMMAND_EVENT = 'zubaan:command-event';
export function emitCommandEvent(detail: Record<string, unknown>) {
  window.dispatchEvent(new CustomEvent(COMMAND_EVENT, { detail: { ...detail, at: performance.now() } }));
}

export interface CommandReply { handled: boolean; say?: string; forward?: string }
export const commandController: {
  handle: ((text: string, hasPending: boolean) => Promise<CommandReply>) | null;
} = { handle: null };

type NodeStatus = 'active' | 'ok' | 'wait' | 'fail' | 'skipped';
interface PlanNode { id: string; kind: 'heard' | 'understood' | 'step' | 'confirm' | 'done'; icon: string; label: string; status: NodeStatus; ms: number | null; detail?: string }
type RobotState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'waiting' | 'done' | 'error';

interface Props {
  language: string;
  sessionState: string;
  pendingProposal: { id: number; readback_text?: string } | null;
  selectedName?: string | null;
  onExit: () => void;
  stopSpeech: () => void;
  navigateTo: (screen: string) => void;
  runBrainData: (data: any, text: string) => Promise<void>;
  /** App's existing module screen for the current step (moved into the right panel) */
  panelHostId: string;
  /** Input / reply / screen languages of the Command Center. */
  langs?: { input: string; reply: string; screen: string };
  /** 'live' = Gemini operates the app through tools; 'browser' = offline fallback (existing brain). */
  earMode?: string;
  onLangs?: (sw: LangSwitch) => void;
  /** Mic level source: the robot's glow follows it without re-rendering. */
  micSource?: { subscribeMicLevel: (fn: (level: number) => void) => () => void } | null;
}

export const CommandMode: React.FC<Props> = ({ language, sessionState, pendingProposal, selectedName, onExit, stopSpeech, navigateTo, runBrainData, panelHostId, langs, earMode, micSource }) => {
  const L = commandLang(language);
  // Screen language other than hi/en: machine-translated Command Center text (cached on the server), with a badge.
  const [uiText, setUiText] = useState<{ lang: string; strings: Record<string, string>; fallback: boolean } | null>(null);
  useEffect(() => {
    const sc = langs?.screen;
    if (!sc || sc === 'hi' || sc === 'en') { setUiText(null); return; }
    let alive = true;
    fetch(`/api/command/ui-text?lang=${encodeURIComponent(sc)}`).then((r) => r.json()).then((j) => { if (alive) setUiText(j); }).catch(() => {});
    return () => { alive = false; };
  }, [langs?.screen]);
  const T = (k: Parameters<typeof commandText>[1], v?: Record<string, string | number>) => {
    const s = uiText && !uiText.fallback ? uiText.strings?.[k] : undefined;
    return s ? s.replace(/\{(\w+)\}/g, (_, x) => String(v?.[x] ?? '')) : commandText(language, k, v);
  };
  const [nodes, setNodes] = useState<PlanNode[]>([]);
  const [transcript, setTranscript] = useState('');
  const [reply, setReply] = useState('');
  const [robot, setRobot] = useState<RobotState>('idle');
  const [detail, setDetail] = useState<PlanNode | CommandFeature | null>(null);
  const [lastKind, setLastKind] = useState<{ tools?: string[]; kind?: string } | null>(null);
  const heardAt = useRef<number>(0);
  const [lines, setLines] = useState<Array<{ who: 'owner' | 'zubaan'; text: string; lang: string }>>([]);
  const [note, setNote] = useState('');
  const turnOpen = useRef(false);
  const toolSeq = useRef(0);
  const robotRef = useRef<HTMLDivElement | null>(null);
  const addLine = (who: 'owner' | 'zubaan', text: string, lang: string) => setLines((ls) => [...ls, { who, text, lang }].slice(-6));
  const nodesRef = useRef<PlanNode[]>([]);
  const lastPlan = useRef<{ steps: any[]; results: any[]; text: string } | null>(null);
  const finalRef = useRef<RobotState | null>(null);
  const pendingRef = useRef(pendingProposal);
  pendingRef.current = pendingProposal;
  const setN = (f: (n: PlanNode[]) => PlanNode[]) => { nodesRef.current = f(nodesRef.current); setNodes(nodesRef.current); };
  const since = (at?: number) => Math.max(0, Math.round((at ?? performance.now()) - heardAt.current));

  // Real events from App's pipeline
  useEffect(() => {
    const on = async (e: Event) => {
      const d = (e as CustomEvent).detail || {};
      const ms = since(d.at);
      if (d.type === 'plan') {
        const data = d.data || {};
        if (data.mode === 'not_understood') {
          setN((n) => n.map((x) => (x.kind === 'understood' ? { ...x, status: 'fail', ms } : x)));
          setRobot('waiting');
          return;
        }
        // a "haan"/"nahi" answered by the fast path is not a new plan: keep the circles and the waiting steps
        if (data.mode === 'fast_path') return;
        const steps: any[] = data.plan?.steps || [];
        lastPlan.current = { steps, results: data.execution?.results || [], text: d.text || '' };
        if (steps.length && heardAt.current) recordLatency('first-step', ms);
        setLastKind({ tools: steps.map((s) => s.tool) });
        setN((n) => [
          ...n.map((x) => (x.kind === 'understood' ? { ...x, status: 'ok' as NodeStatus, ms, detail: `${data.telemetry?.provider || data.mode} ${data.telemetry?.model || ''}`.trim() } : x)),
          ...steps.map((s, i) => { const sl = stepLabel(s.tool, language); return { id: `step-${i}`, kind: 'step' as const, icon: sl.icon, label: sl.label, status: 'active' as NodeStatus, ms: null, detail: JSON.stringify(s.args || {}) }; }),
        ]);
      } else if (d.type === 'route') {
        setLastKind({ kind: d.intent });
        setN((n) => [
          ...n.map((x) => (x.kind === 'understood' ? { ...x, status: 'ok' as NodeStatus, ms, detail: 'classic' } : x)),
          { id: 'step-0', kind: 'step', icon: '•', label: String(d.intent || '').replace(/[._]/g, ' ').slice(0, 22), status: 'ok', ms },
        ]);
      } else if (d.type === 'step') {
        const r = d.result || {};
        const st: NodeStatus = r.skipped ? 'skipped' : r.proposal ? 'wait' : r.success === false ? 'fail' : 'ok';
        setN((n) => n.map((x) => (x.id === `step-${d.index}` ? { ...x, status: st, ms } : x)));
      } else if (d.type === 'say') {
        setReply(String(d.text || ''));
      } else if (d.type === 'confirmed') {
        setN((n) => n.map((x) => (x.kind === 'confirm' ? { ...x, status: 'ok', ms } : x.status === 'wait' ? { ...x, status: 'ok' } : x)));
        // steps that waited behind the write: run them now through the same executor (it stops at any further write)
        const lp = lastPlan.current;
        const waiting = lp ? lp.steps.filter((_, i) => lp.results[i]?.skipped) : [];
        lastPlan.current = null;
        if (waiting.length) {
          try {
            const res = await fetch('/api/command/run-steps', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ steps: waiting, text: lp!.text, context: { language } }) });
            const data = await res.json();
            if (res.ok) {
              const offset = lp!.steps.length - waiting.length;
              (data.execution?.results || []).forEach((r: any, i: number) => {
                const st: NodeStatus = r.skipped ? 'skipped' : r.proposal ? 'wait' : r.success === false ? 'fail' : 'ok';
                setN((n) => n.map((x) => (x.id === `step-${offset + i}` ? { ...x, status: st, ms: since() } : x)));
              });
              await runBrainData(data, lp!.text);
            }
          } catch { /* the owner can say it again */ }
        }
        setN((n) => (n.some((x) => x.kind === 'done') ? n : [...n, { id: 'done', kind: 'done', icon: '✓', label: T('finished'), status: 'ok', ms: since() }]));
        finalRef.current = 'done';
        setRobot('done');
      } else if (d.type === 'rejected') {
        setN((n) => n.map((x) => (x.kind === 'confirm' ? { ...x, status: 'fail', ms } : x)));
        setRobot('idle');
      } else if (d.type === 'steps-done') {
        if (!pendingRef.current) {
          setN((n) => (n.some((x) => x.kind === 'done') || n.some((x) => x.status === 'wait') ? n : [...n, { id: 'done', kind: 'done', icon: '✓', label: T('finished'), status: 'ok', ms }]));
          finalRef.current = 'done';
          setRobot('done');
        }
      } else if (d.type === 'owner-line') {
        // Gemini Live tool mode: the owner's words as Gemini hears them. A new turn starts fresh circles.
        const text = String(d.text || '');
        if (!turnOpen.current) {
          turnOpen.current = true;
          heardAt.current = d.at ?? performance.now();
          if (!pendingRef.current) setN(() => [{ id: 'heard', kind: 'heard', icon: '👂', label: T('heard'), status: 'active', ms: null, detail: text }]);
          setNote('');
          finalRef.current = null;
          setRobot('listening');
        }
        setTranscript(text);
        if (d.final) {
          turnOpen.current = false;
          setN((n) => n.map((x) => (x.kind === 'heard' ? { ...x, status: 'ok', ms: x.ms ?? 0, detail: text } : x)));
          addLine('owner', text, String(d.lang || ''));
        }
      } else if (d.type === 'tool-start') {
        const sl = stepLabel(String(d.name), language);
        const id = `tool-${++toolSeq.current}`;
        if (heardAt.current && !nodesRef.current.some((x) => x.kind === 'step')) recordLatency('first-step', ms);
        setN((n) => {
          let next = n.some((x) => x.kind === 'heard') ? n : [{ id: 'heard', kind: 'heard' as const, icon: '👂', label: T('heard'), status: 'ok' as NodeStatus, ms: 0, detail: String(d.heard || '') }, ...n];
          next = next.map((x) => (x.kind === 'heard' && x.status === 'active' ? { ...x, status: 'ok' as NodeStatus, ms } : x));
          if (!next.some((x) => x.kind === 'understood')) next = [...next, { id: 'understood', kind: 'understood' as const, icon: '🧠', label: T('understood'), status: 'ok' as NodeStatus, ms, detail: 'gemini-live tools' }];
          next = [...next, { id, kind: 'step' as const, icon: sl.icon, label: sl.label, status: 'active' as NodeStatus, ms: null, detail: `${d.name} ${JSON.stringify(d.args || {})}` }];
          // at most 4 step circles (the plan limit): the oldest finished step makes room
          const steps = next.filter((x) => x.kind === 'step');
          if (steps.length > 4) next = next.filter((x) => x.id !== steps[0].id);
          return next;
        });
        setLastKind({ tools: [String(d.name)] });
        setRobot('thinking');
      } else if (d.type === 'tool-done') {
        const st: NodeStatus = d.proposal ? 'wait' : d.ok ? 'ok' : 'fail';
        setN((n) => {
          const last = [...n].reverse().find((x) => x.kind === 'step' && x.status === 'active');
          return last ? n.map((x) => (x.id === last.id ? { ...x, status: st, ms, detail: `${x.detail || ''}${d.error ? ` — ${d.error}` : ''}` } : x)) : n;
        });
        if (d.say) setReply(String(d.say));
        if (!d.ok && !d.proposal && d.error) { finalRef.current = null; setRobot('error'); setNote(String(d.error)); }
      } else if (d.type === 'model-line') {
        setReply(String(d.text || ''));
        if (d.final) {
          addLine('zubaan', String(d.text || ''), String(d.lang || ''));
          if (!pendingRef.current && nodesRef.current.some((x) => x.kind === 'step') && !nodesRef.current.some((x) => x.status === 'active' || x.status === 'wait' || x.status === 'fail')) {
            setN((n) => (n.some((x) => x.kind === 'done') ? n : [...n, { id: 'done', kind: 'done', icon: '✓', label: T('finished'), status: 'ok', ms }]));
            finalRef.current = 'done';
            setRobot('done');
          }
        }
      } else if (d.type === 'number-guard') {
        setNote(L === 'en' ? 'A number was said differently: the line is repeated by the device voice.' : 'Ek number alag bola gaya: line device awaaz mein dobara.');
      } else if (d.type === 'stopped') {
        recordLatency('stop', Number(d.ms) || 0);
        setRobot('idle');
        setNote(`ruko: ${Math.round(Number(d.ms) || 0)} ms`);
      } else if (d.type === 'unclear') {
        setReply(T('unclearNoContext'));
        setRobot('waiting');
      } else if (d.type === 'error') {
        finalRef.current = 'error';
        setRobot('error');
        setReply(String(d.text || T('error')));
      }
    };
    window.addEventListener(COMMAND_EVENT, on);
    return () => window.removeEventListener(COMMAND_EVENT, on);
  }, [language, runBrainData]);

  // A read-back is waiting: the Pushti circle turns amber
  useEffect(() => {
    if (!pendingProposal) return;
    setN((n) => (n.some((x) => x.kind === 'confirm' && x.status === 'wait')
      ? n
      : [...n, { id: `confirm-${pendingProposal.id}`, kind: 'confirm', icon: '✋', label: T('confirm'), status: 'wait', ms: since(), detail: pendingProposal.readback_text }]));
    setRobot('waiting');
  }, [pendingProposal?.id]);

  // Robot follows the real session state
  useEffect(() => {
    if (sessionState === 'SPEAKING') setRobot('speaking');
    else if (sessionState === 'THINKING') setRobot('thinking');
    else if (pendingRef.current) setRobot('waiting');
    else if (sessionState === 'LISTENING') setRobot(finalRef.current || 'listening');
  }, [sessionState]);

  // The robot's glow follows the mic level (CSS variable, no re-render per frame)
  useEffect(() => {
    if (!micSource) return;
    return micSource.subscribeMicLevel((lvl) => { robotRef.current?.style.setProperty('--zc-mic', String(Math.min(1, Math.max(0, lvl)))); });
  }, [micSource]);

  // Pre-warm: voices, server config (and with it the Gemini connection on the server)
  useEffect(() => {
    try { window.speechSynthesis?.getVoices(); } catch { /* */ }
    void fetch('/api/config').catch(() => {});
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onExit(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onExit]);

  const featureByName = (said: string) => COMMAND_FEATURES.find((f) => f.names.includes(said) || f.label.hi.toLowerCase() === said || f.label.en.toLowerCase() === said);

  const handle = useCallback(async (text: string, hasPending: boolean): Promise<CommandReply> => {
    const said = text.toLowerCase().replace(/[.,!?।]/g, ' ').replace(/\s+/g, ' ').trim();
    heardAt.current = performance.now();
    finalRef.current = null;
    setTranscript(text);
    if (COMMAND_STOP.test(said)) { stopSpeech(); setRobot('idle'); return { handled: true, say: '' }; }
    if (COMMAND_EXIT.test(said)) { onExit(); return { handled: true, say: T('bye') }; }
    // a new command: fresh circles, starting with "Suna" (a reply to a pending write keeps the plan's circles)
    if (!hasPending) setN(() => [
      { id: 'heard', kind: 'heard', icon: '👂', label: T('heard'), status: 'ok', ms: 0, detail: text },
      { id: 'understood', kind: 'understood', icon: '🧠', label: T('understood'), status: 'active', ms: null },
    ]);
    setDetail(null);
    if (COMMAND_CAPABILITIES.test(said)) {
      setN((n) => n.map((x) => (x.kind === 'understood' ? { ...x, status: 'ok', ms: since() } : x)));
      const lines = COMMAND_FEATURES.filter((f) => f.verdict === 'working').map((f) => `${f.label[L]}: ${f.line[L]}`);
      return { handled: true, say: `${T('capabilitiesIntro')} ${lines.join(' ')}` };
    }
    if (COMMAND_WHAT_IS.test(said)) {
      const last = [...nodesRef.current].reverse().find((x) => x.kind !== 'heard' && x.kind !== 'understood');
      return { handled: true, say: last ? T('nodeDetail', { label: last.label, ms: last.ms ?? 0 }) : T('noNode') };
    }
    const f = featureByName(said);
    if (f) {
      setN((n) => n.map((x) => (x.kind === 'understood' ? { ...x, status: 'ok', ms: since() } : x)));
      if (f.verdict !== 'working') return { handled: true, say: T('greyed', { label: f.label[L], reason: f.reason?.[L] || '' }) };
      navigateTo(f.screen);
      setN((n) => [...n, { id: 'step-0', kind: 'step', icon: f.icon, label: f.label[L], status: 'ok', ms: since() }]);
      return { handled: true, say: T('featureOpen', { label: f.label[L] }) };
    }
    if (hasPending) {
      setRobot('thinking');
      try {
        const res = await fetch('/api/command/confirm', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ reply: text, owner_id: 1 }) });
        if (res.status !== 409) {
          const j = await res.json();
          setN((n) => n.map((x) => (x.kind === 'confirm' ? { ...x, detail: `${x.detail || ''} — ${j.label?.intent} ${j.label?.confidence} (${j.source})` } : x)));
          const dcs = j.decision || { action: 'ask_again', reason: 'unclear' };
          if (dcs.action === 'confirm') return { handled: false, forward: 'haan' };
          if (dcs.action === 'reject') return { handled: false, forward: 'nahi' };
          if (dcs.action === 'change') return { handled: false, forward: dcs.text };
          setRobot('waiting');
          return { handled: true, say: T(`askAgain_${dcs.reason}` as any) };
        }
      } catch { /* fall through to the existing flow */ }
    }
    setRobot('thinking');
    return { handled: false };
  }, [language, onExit, stopSpeech, navigateTo]);

  useEffect(() => { commandController.handle = handle; return () => { commandController.handle = null; }; }, [handle]);

  const suggestions = commandSuggestions(lastKind, language);
  const say = (t: string) => { window.dispatchEvent(new CustomEvent('zubaan:command-say', { detail: { text: t } })); };
  const ring = nodes.length ? nodes : [];
  // while a write waits for the owner's answer the robot stays amber
  const shownRobot: RobotState = pendingProposal ? 'waiting' : robot;
  // ring radius follows the free stage size, so no circle is cut off (desktop, phone, help card open)
  const stageRef = useRef<HTMLElement | null>(null);
  const [box, setBox] = useState({ rx: 250, ry: 210, scale: 1 });
  const featurePts = React.useMemo(() => ellipsePoints(COMMAND_FEATURES.length, box.rx, box.ry), [box.rx, box.ry]);
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      const { width, height } = el.getBoundingClientRect();
      // an ellipse uses the wide stage; the robot shrinks when the stage is short so no circle covers it
      const ry = Math.max(95, Math.min(250, height / 2 - 46));
      const rx = Math.max(ry, Math.min(340, width / 2 - 48));
      setBox({ rx, ry, scale: Math.max(0.5, Math.min(1, (ry - 30) / 140)) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="zc-root fixed inset-x-0 bottom-0 top-16 z-40 flex flex-col bg-[#05070a] text-white" data-testid="command" data-robot={shownRobot}>
      <header className="flex items-center justify-between gap-4 px-6 py-3 border-b border-white/10">
        <div className="flex items-center gap-3 text-2xl font-semibold tracking-tight">🤖 {T('title')}
          {langs && (
            <span className="rounded-full border border-white/15 px-3 py-1 font-mono text-xs uppercase tracking-wider text-white/70" data-testid="command-langs" title="input → reply · screen">
              {langs.input} → {langs.reply} · {L === 'en' ? 'screen' : 'screen'} {langs.screen}
              {!['hi', 'en'].includes(langs.screen) && <span className="ml-2 text-amber-300 normal-case" data-testid="command-unreviewed">{uiText?.fallback ? `${liveCmdLang(langs.screen)?.name || langs.screen}: translation not available, English shown` : 'unreviewed translation'}</span>}
            </span>
          )}
          <span className="rounded-full border border-white/10 px-2 py-0.5 font-mono text-[10px] uppercase text-white/50" data-testid="command-engine">{earMode === 'live' ? 'gemini live · tools' : earMode === 'browser' ? 'offline · browser voice' : earMode === 'connecting' ? 'connecting…' : 'voice off'}</span>
        </div>
        <div className="zc-suggest flex flex-wrap gap-2" data-testid="command-suggestions">
          {suggestions.map((s) => (
            <button key={s} type="button" data-voice="cmd-suggest" onClick={() => say(s)}
              className="rounded-full border border-sky-400/40 bg-sky-500/10 px-4 py-2 text-base text-sky-100 hover:bg-sky-500/20">{s}</button>
          ))}
        </div>
        <button type="button" data-voice="cmd-exit" onClick={onExit} className="rounded-lg border border-white/20 px-4 py-2 text-lg hover:bg-white/10">✕ {T('exit')}</button>
      </header>

      <div className="flex flex-1 min-h-0">
        <section ref={stageRef} className="relative flex-1 flex items-center justify-center overflow-hidden" data-testid="command-stage">
          {/* idle: every feature as a small circle */}
          {!ring.length && COMMAND_FEATURES.map((f, i) => {
            const [fx, fy] = featurePts[i];
            return (
              <button key={f.id} type="button" data-voice="cmd-feature" data-testid="cmd-feature" data-feature={f.id} data-verdict={f.verdict}
                onClick={() => setDetail(f)} title={f.line[L]}
                style={{ transform: `translate(${fx}px, ${fy}px)` }}
                className={`zc-feature absolute flex h-20 w-20 flex-col items-center justify-center rounded-full border text-center text-[11px] leading-tight ${f.verdict === 'working' ? 'border-sky-400/50 bg-sky-500/10 text-sky-50' : 'border-white/10 bg-white/5 text-white/40 grayscale'}`}>
                <span className="text-xl">{f.icon}</span>{f.label[L]}
              </button>
            );
          })}
          {/* live plan ring */}
          {ring.map((n, i) => {
            const a = (i / Math.max(ring.length, 5)) * Math.PI * 2 - Math.PI / 2;
            const x = Math.cos(a) * box.rx * 0.85; const y = Math.sin(a) * box.ry * 0.85;
            return (
              <React.Fragment key={n.id}>
                <svg className="pointer-events-none absolute left-1/2 top-1/2 overflow-visible" width="1" height="1"><line x1="0" y1="0" x2={x} y2={y} className={`zc-link zc-${n.status}`} /></svg>
                <button type="button" data-voice="cmd-node" data-testid="cmd-node" data-kind={n.kind} data-status={n.status} onClick={() => setDetail(n)}
                  style={{ transform: `translate(${x}px, ${y}px)` }}
                  className={`zc-node zc-${n.status} absolute flex h-24 w-24 flex-col items-center justify-center rounded-full border-2 text-center text-sm font-medium leading-tight`}>
                  <span className="text-2xl">{n.icon}</span>{n.label}
                </button>
              </React.Fragment>
            );
          })}
          <div ref={robotRef} className="relative z-10 flex flex-col items-center" style={{ transform: `scale(${box.scale})` }}>
            <Robot state={shownRobot} label={T(shownRobot)} />
            {pendingProposal && <span className="mt-2 rounded-full bg-amber-500/20 px-3 py-1 text-base text-amber-200" data-testid="command-say-haan">{L === 'en' ? 'Say "haan" to save' : '"Haan" boliye to save hoga'}</span>}
            {note && <span className="mt-2 max-w-sm text-center text-sm text-white/60" data-testid="command-note">{note}</span>}
            {langs && earMode !== 'live' && !['hi', 'en', 'kn', 'mr'].includes(langs.reply) && (
              <span className="mt-2 max-w-sm rounded bg-amber-500/15 px-3 py-1 text-center text-sm text-amber-200" data-testid="command-no-voice">voice not available for {liveCmdLang(langs.reply)?.name || langs.reply} — replies are shown as text</span>
            )}
          </div>
          {detail && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 max-w-lg rounded-xl border border-white/15 bg-black/80 p-4 text-base" data-testid="command-detail">
              {'kind' in detail
                ? <p><b>{detail.label}</b> — {detail.ms ?? 0} ms{detail.detail ? <><br /><span className="text-white/70 text-sm break-all">{detail.detail}</span></> : null}</p>
                : <p><b>{detail.icon} {detail.label[L]}</b> — {detail.line[L]}{detail.reason ? <><br /><span className="text-amber-300 text-sm">{detail.reason[L]}</span></> : null}</p>}
              <button type="button" data-voice="cmd-detail-close" onClick={() => setDetail(null)} className="mt-2 text-sm text-white/60">✕</button>
            </div>
          )}
        </section>
        {/* right panel: App's own module screen is placed here (see .zc-panel-host) */}
        <aside id={panelHostId} className="hidden lg:block w-[42vw] border-l border-white/10" aria-hidden="true" />
      </div>

      <div className="zc-help px-6 pt-2"><HelpCard screen="command" language={language} /></div>
      <footer className="grid grid-cols-2 gap-6 border-t border-white/10 px-6 py-4 pb-24 text-xl" data-testid="command-footer">
        <div className="min-w-0">
          <span className="text-sm uppercase text-white/50">{T('transcript')}</span><br /><span className="block truncate" data-testid="command-transcript">{transcript || '…'}</span>
          {lines.length > 0 && (
            <ul className="mt-2 max-h-28 overflow-y-auto text-base text-white/70" data-testid="command-lines">
              {lines.map((l, i) => (
                <li key={i} className="truncate"><span className={`mr-2 font-mono text-[10px] uppercase ${l.who === 'owner' ? 'text-sky-300' : 'text-emerald-300'}`}>{l.who === 'owner' ? (L === 'en' ? 'you' : 'aap') : 'zubaan'}{l.lang ? ` · ${l.lang}` : ''}</span>{l.text}</li>
              ))}
            </ul>
          )}
        </div>
        <p className="truncate"><span className="text-sm uppercase text-white/50">{T('reply')}</span><br /><span data-testid="command-reply">{reply || '…'}</span></p>
      </footer>
    </div>
  );
};

/** n points on an ellipse at equal arc length (equal angles bunch up at the ends of a flat ellipse); starts at the top. */
function ellipsePoints(n: number, rx: number, ry: number): Array<[number, number]> {
  const S = 360; const pts: Array<[number, number]> = []; const len: number[] = [0];
  for (let i = 0; i <= S; i++) { const a = (i / S) * Math.PI * 2 - Math.PI / 2; pts.push([Math.cos(a) * rx, Math.sin(a) * ry]); if (i) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); }
  const total = len[S]; const out: Array<[number, number]> = []; let j = 0;
  for (let k = 0; k < n; k++) { const target = (k / n) * total; while (j < S && len[j + 1] < target) j++; out.push(pts[j]); }
  return out;
}

const Robot: React.FC<{ state: RobotState; label: string }> = ({ state, label }) => (
  <div className={`zc-robot zc-robot-${state} relative z-10 flex flex-col items-center`} data-testid="command-robot" data-state={state}>
    <svg viewBox="0 0 120 120" width="180" height="180" aria-hidden="true">
      <circle className="zc-halo" cx="60" cy="60" r="56" />
      <circle className="zc-ring" cx="60" cy="60" r="50" fill="none" strokeWidth="3" strokeDasharray="40 20" />
      <rect x="28" y="34" width="64" height="52" rx="16" className="zc-head" />
      <circle cx="47" cy="58" r="6" className="zc-eye" />
      <circle cx="73" cy="58" r="6" className="zc-eye" />
      <rect x="46" y="72" width="28" height="5" rx="2.5" className="zc-mouth" />
      <line x1="60" y1="34" x2="60" y2="22" stroke="currentColor" strokeWidth="3" />
      <circle cx="60" cy="19" r="4" className="zc-eye" />
    </svg>
    <span className="mt-1 text-xl font-medium" data-testid="command-robot-label">{label}</span>
  </div>
);
