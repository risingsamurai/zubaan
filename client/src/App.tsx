import React, { useState, useEffect, useRef } from 'react';
import type { SessionState, Language, RouterResult, PartialDraftResult } from '@zubaan/shared';
import { MODULE_REGISTRY, parsePartial, resolveModule } from '@zubaan/shared';
import { RobustRecognizer } from '../voice/robustRecognizer.js';
import { Speaker } from '../voice/speaker.js';
import { setupHotkeys } from '../voice/hotkey.js';
import { voiceBus } from '../voice/bus.js';
import { TopNav } from '../ui/TopNav.js';
import { VoicePill } from '../ui/VoicePill.js';
import { EditorialActionCard } from '../ui/EditorialActionCard.js';
import { LiveDraftCard } from '../ui/LiveDraftCard.js';
import { VoiceTracePanel, type VoiceTraceEntry } from '../ui/VoiceTracePanel.js';
import { IntelligenceLayer, type ModuleRowData } from '../ui/IntelligenceLayer.js';
import { ArchitectureGrid } from '../ui/ArchitectureGrid.js';
import { VoiceTestPage } from '../voice/VoiceTestPage.js';
import { PromiseLedger } from '../modules/PromiseLedger.js';
import { FutureSight } from '../modules/FutureSight.js';
import { ChainMind } from '../modules/ChainMind.js';
import { ServiceDNA } from '../modules/ServiceDNA.js';
import { DisputeTwin } from '../modules/DisputeTwin.js';
import { VisualPromise } from '../modules/VisualPromise.js';
import { DailyHisaab } from '../modules/DailyHisaab.js';
import { Settings } from '../modules/Settings.js';
import { ChecklistPage } from '../modules/ChecklistPage.js';

export const App: React.FC = () => {
  const [sessionState, setSessionState] = useState<SessionState>('IDLE');
  const [language, setLanguage] = useState<Language>('hi-IN');
  const [currentScreen, setCurrentScreen] = useState<string>(() => {
    return window.location.pathname === '/checklist' ? 'checklist' : 'home';
  });
  const [highlightedRowId, setHighlightedRowId] = useState<string | null>(null);
  const [pillCaption, setPillCaption] = useState<string>('');
  const [pillError, setPillError] = useState<string | null>(null);
  const [sessionEndReason, setSessionEndReason] = useState<string | null>(null);
  const [pendingProposal, setPendingProposal] = useState<any | null>(null);
  const [liveDraft, setLiveDraft] = useState<PartialDraftResult | null>(null);
  const [draftDbId, setDraftDbId] = useState<number | null>(null);
  const [voiceTraces, setVoiceTraces] = useState<VoiceTraceEntry[]>([]);
  const [isTraceOpen, setIsTraceOpen] = useState<boolean>(() => {
    return window.location.search.includes('debug=1');
  });
  const [lastCreatedSendLink, setLastCreatedSendLink] = useState<{ link: string; waLink: string } | null>(null);
  const [waAutoBlocked, setWaAutoBlocked] = useState<boolean>(false);
  const [activeProvider, setActiveProvider] = useState<string>('browser');
  const [audioStream, setAudioStream] = useState<MediaStream | null>(null);
  const [publicBaseUrl, setPublicBaseUrl] = useState<string>('');
  const [stats, setStats] = useState({ openPromises: 0, itemsAtRisk: 0, toCollect: 0, dueThisWeek: 0 });

  const interimBufferRef = useRef<string[]>([]);
  const lastPartialRef = useRef<PartialDraftResult | null>(null);
  const debounceInterimTimer = useRef<any>(null);
  const silenceCommitTimer = useRef<any>(null);
  const recognizerRef = useRef<RobustRecognizer | null>(null);
  const speakerRef = useRef<Speaker | null>(null);

  // Fetch live stats & connect SSE stream
  const fetchStats = () => {
    fetch('/api/stats')
      .then((r) => r.json())
      .then((d) => setStats(d))
      .catch(() => {});
  };

  useEffect(() => {
    fetchStats();
    fetch('/api/config')
      .then((r) => r.json())
      .then((c) => {
        setActiveProvider(c.speech_provider || 'browser');
        if (c.public_base_url) setPublicBaseUrl(c.public_base_url);
      })
      .catch(() => {});

    // SSE connection for live updates
    let es: EventSource | null = null;
    try {
      es = new EventSource('/api/stream');
      es.addEventListener('data.changed', () => {
        fetchStats();
      });
    } catch (e) {}

    // Polling fallback every 5s per spec
    const pollInterval = setInterval(fetchStats, 5000);

    return () => {
      if (es) es.close();
      clearInterval(pollInterval);
    };
  }, []);

  const recordTrace = (
    finalTranscript: string,
    routerResult: any,
    executedAction: string,
    interimStream: string[],
    latencies: { tCaptionMs: number | null; tNavMs: number | null; tProposedMs: number | null }
  ) => {
    const entry: VoiceTraceEntry = {
      id: Math.random().toString(36).substring(2, 9),
      timestamp: new Date().toISOString(),
      interimStream,
      finalTranscript,
      normalizedText: routerResult?.normalized || finalTranscript.toLowerCase().trim(),
      routerJson: routerResult,
      executedAction,
      latencies,
    };
    setVoiceTraces((prev) => [...prev, entry]);
  };

  const handleInterim = (text: string) => {
    interimBufferRef.current.push(text);
    if (interimBufferRef.current.length > 25) interimBufferRef.current.shift();

    // 120ms debounce for partial understanding
    clearTimeout(debounceInterimTimer.current);
    debounceInterimTimer.current = setTimeout(() => {
      const partial = parsePartial(text, { previousFields: lastPartialRef.current?.fields });
      lastPartialRef.current = partial;

      // Problem 3.7: Optimistic feedback on interim stable module
      if (partial.intentGuess === 'nav.open') {
        const navRes = resolveModule(text);
        if (navRes?.matched) {
          setHighlightedRowId(navRes.matched.id);
        }
      } else {
        setHighlightedRowId(null);
      }

      // Problem 3.2: Show live draft card if fields detected
      const hasFields = Boolean(
        partial.fields.customer?.value ||
        partial.fields.total?.value ||
        partial.fields.advance?.value
      );
      if (hasFields || partial.intentGuess === 'order.new') {
        setLiveDraft(partial);
      }

      setPillCaption(text.slice(-50));
    }, 120);

    // Problem 3.3: 700ms silence or closing words trigger utterance commit
    clearTimeout(silenceCommitTimer.current);
    const hasClosingWord = /\b(bas|ho gaya|that'?s it|ho gya)\b/i.test(text);
    const silenceTimeout = hasClosingWord ? 50 : 700;

    silenceCommitTimer.current = setTimeout(() => {
      if (text.trim().length > 0) {
        handleFinalUtterance(text);
      }
    }, silenceTimeout);
  };

  const handleFinalUtterance = async (text: string) => {
    clearTimeout(silenceCommitTimer.current);
    clearTimeout(debounceInterimTimer.current);

    const t0 = performance.now();
    let tCaptionMs: number | null = null;
    let tNavMs: number | null = null;
    let tProposedMs: number | null = null;

    setSessionState('THINKING');

    const interimSnapshot = [...interimBufferRef.current];
    interimBufferRef.current = [];

    // Problem 3.8: Caption ack within 300ms
    const parsed = parsePartial(text, { previousFields: lastPartialRef.current?.fields });
    if (parsed.fields.customer?.value && parsed.fields.total?.value) {
      setPillCaption(`Order: ${parsed.fields.customer.value}, ₹${parsed.fields.total.value.toLocaleString('en-IN')}`);
      tCaptionMs = Math.round(performance.now() - t0);
    } else {
      setPillCaption(text.slice(0, 50));
      tCaptionMs = Math.round(performance.now() - t0);
    }

    // Problem 3.3: Save record as draft in DB if order.new
    let currentDraftId = draftDbId;
    if (parsed.intentGuess === 'order.new' && (parsed.fields.customer || parsed.fields.total)) {
      try {
        const draftRes = await fetch('/api/drafts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: currentDraftId,
            customer_name: parsed.fields.customer?.value,
            total_amount: parsed.fields.total?.value,
            advance_paid: parsed.fields.advance?.value || 0,
            delivery_date: parsed.fields.due?.value,
          }),
        });
        const draftData = await draftRes.json();
        if (draftData.draft_id) {
          currentDraftId = draftData.draft_id;
          setDraftDbId(draftData.draft_id);
        }
      } catch (e) {}
    }

    try {
      const res = await fetch('/api/route', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      const route: RouterResult = data.route;

      // Handle Compound commands (Problem 3.6)
      if (route.clauses && route.clauses.length > 1) {
        const first = route.clauses[0];
        if (first.intent === 'nav.open' && first.module) {
          const modDef = MODULE_REGISTRY.find((m) => m.id === first.module);
          setCurrentScreen(first.module);
          tNavMs = Math.round(performance.now() - t0);
          speakerRef.current?.speak(`${modDef?.labels.en || first.module} khul gaya`);
        }
      }

      if (route.intent === 'session.stop') {
        setPillCaption('Session band kar diya');
        setSessionState('IDLE');
        setSessionEndReason('Voice command: "band karo"');
        recognizerRef.current?.stop('Voice command: "band karo"');
        speakerRef.current?.speak('Session band kar diya');
        recordTrace(text, route, 'SESSION_STOP', interimSnapshot, { tCaptionMs, tNavMs, tProposedMs });
        return;
      }

      if (route.intent === 'nav.ambiguous') {
        const prompt = (route.entities?.prompt as string) || 'Kaunsa module kholna hai?';
        setPillCaption(prompt);
        setSessionState('SPEAKING');
        await speakerRef.current?.speak(prompt);
        setSessionState('LISTENING');
        recognizerRef.current?.start(language);
        recordTrace(text, route, 'NAV_AMBIGUOUS', interimSnapshot, { tCaptionMs, tNavMs, tProposedMs });
        return;
      }

      // Check navigation command
      if (route.intent === 'nav.open' && route.module) {
        const targetMod = route.module;
        const modDef = MODULE_REGISTRY.find((m) => m.id === targetMod);
        const modName = modDef?.labels.en || targetMod;
        const khulGaya = language === 'en-IN' ? `${modName} opened` : `${modName} khul gaya`;

        setHighlightedRowId(targetMod);
        tNavMs = Math.round(performance.now() - t0);

        setTimeout(() => {
          setHighlightedRowId(null);
          setCurrentScreen(targetMod);
          setPillCaption(khulGaya);
          speakerRef.current?.speak(khulGaya);
          setSessionState('LISTENING');
          recognizerRef.current?.start(language);
        }, 300);

        recordTrace(text, route, `NAVIGATE (${targetMod})`, interimSnapshot, { tCaptionMs, tNavMs, tProposedMs });
        return;
      } else {
        setHighlightedRowId(null);
      }

      if (route.intent === 'nav.back' || route.intent === 'home') {
        setCurrentScreen('home');
        setPillCaption('Home');
        setSessionState('LISTENING');
        recognizerRef.current?.start(language);
        recordTrace(text, route, 'NAV_HOME', interimSnapshot, { tCaptionMs, tNavMs, tProposedMs });
        return;
      }

      if (route.intent === 'lang.switch' && route.entities?.language) {
        const newLang = route.entities.language as Language;
        setLanguage(newLang);
        speakerRef.current?.setLang(newLang);
        setPillCaption(`Language: ${newLang}`);
        speakerRef.current?.speak('Bhasha badal di gayi hai');
        setSessionState('LISTENING');
        recognizerRef.current?.start(newLang);
        recordTrace(text, route, `LANG_SWITCH (${newLang})`, interimSnapshot, { tCaptionMs, tNavMs, tProposedMs });
        return;
      }

      if (route.intent === 'debug.show') {
        setIsTraceOpen(true);
        setPillCaption('Voice trace opened');
        setSessionState('LISTENING');
        recognizerRef.current?.start(language);
        recordTrace(text, route, 'DEBUG_SHOW', interimSnapshot, { tCaptionMs, tNavMs, tProposedMs });
        return;
      }

      if (route.intent === 'help') {
        setPillCaption('Naya order, hisaab, tareekh badlo, replay...');
        setSessionState('SPEAKING');
        await speakerRef.current?.speak('Aap bol sakte hain naya order, payment, tareekh badlo, ya Sharma ji ne kya bola tha.');
        setSessionState('LISTENING');
        recognizerRef.current?.start(language);
        recordTrace(text, route, 'HELP', interimSnapshot, { tCaptionMs, tNavMs, tProposedMs });
        return;
      }

      // Problem 3.5: "bhejo" alone asks "Pehle confirm karein, haan?"
      if (data.ask_confirmation_first) {
        setPillCaption('Pehle confirm karein, haan?');
        setSessionState('SPEAKING');
        await speakerRef.current?.speak('Pehle confirm karein, haan?');
        setSessionState('LISTENING');
        recognizerRef.current?.start(language);
        recordTrace(text, route, 'ASK_CONFIRM_FIRST', interimSnapshot, { tCaptionMs, tNavMs, tProposedMs });
        return;
      }

      if (data.replay) {
        const replay = data.replay;
        setPillCaption(`[${replay.hash_badge}] ${replay.customer_name}: "${replay.transcript}"`);
        setSessionState('SPEAKING');
        await speakerRef.current?.speak(`${replay.customer_name} ki audio clip replay ho rahi hai. Hash badge: ${replay.hash_badge}.`);
        setSessionState('LISTENING');
        recognizerRef.current?.start(language);
        recordTrace(text, route, 'REPLAY', interimSnapshot, { tCaptionMs, tNavMs, tProposedMs });
        return;
      }

      if (data.pending_proposal) {
        setLiveDraft(null); // Live draft transforms into Proposed Action card per Problem 3.3
        setPendingProposal(data.pending_proposal);
        tProposedMs = Math.round(performance.now() - t0);
        const readback = data.pending_proposal.readback_text || 'Sahi hai?';
        setPillCaption(readback.slice(0, 60));
        setSessionState('SPEAKING');
        await speakerRef.current?.speak(readback);
        setSessionState('LISTENING');
        recognizerRef.current?.start(language);
        recordTrace(text, route, 'PROPOSAL_PENDING', interimSnapshot, { tCaptionMs, tNavMs, tProposedMs });
        return;
      }

      if (data.executed_proposal) {
        setPendingProposal(null);
        setLiveDraft(null);
        setDraftDbId(null);
        setPillCaption('Saved with hash.');
        fetchStats();

        // Build Guest & WhatsApp link using PUBLIC_BASE_URL if set
        if (data.executed_proposal.token) {
          const baseUrl = publicBaseUrl || window.location.origin;
          const guestUrl = `${baseUrl}/c/${data.executed_proposal.token}`;
          const waUrl = `https://wa.me/?text=${encodeURIComponent(
            `Namaste, aapka order confirm ho gaya hai. Vivaran dekhne ke liye click karein: ${guestUrl}`
          )}`;
          setLastCreatedSendLink({ link: guestUrl, waLink: waUrl });

          if (navigator.clipboard) {
            navigator.clipboard.writeText(guestUrl).catch(() => {});
          }

          if (data.auto_send) {
            try {
              const win = window.open(waUrl, '_blank');
              if (!win || win.closed || typeof win.closed === 'undefined') {
                setWaAutoBlocked(true);
              }
            } catch (e) {
              setWaAutoBlocked(true);
            }
          }
        }

        speakerRef.current?.speak('Ho gaya');
        setSessionState('LISTENING');
        recognizerRef.current?.start(language);
        recordTrace(text, route, data.auto_send ? 'CONFIRMED_AND_SENT' : 'CONFIRMED', interimSnapshot, { tCaptionMs, tNavMs, tProposedMs });
        return;
      }

      if (data.cancelled_proposal) {
        setPendingProposal(null);
        setLiveDraft(null);
        setDraftDbId(null);
        setPillCaption('Cancelled.');
        speakerRef.current?.speak('Radd kiya gaya');
        setSessionState('LISTENING');
        recognizerRef.current?.start(language);
        recordTrace(text, route, 'CANCELLED', interimSnapshot, { tCaptionMs, tNavMs, tProposedMs });
        return;
      }

      if (data.updated_proposal) {
        setPendingProposal(data.updated_proposal);
        const readback = data.updated_proposal.readback_text || 'Badal diya gaya. Sahi hai?';
        setPillCaption(readback.slice(0, 60));
        setSessionState('SPEAKING');
        await speakerRef.current?.speak(readback);
        setSessionState('LISTENING');
        recognizerRef.current?.start(language);
        recordTrace(text, route, 'UPDATED_PROPOSAL', interimSnapshot, { tCaptionMs, tNavMs, tProposedMs });
        return;
      }

      setSessionState('LISTENING');
      recognizerRef.current?.start(language);
      recordTrace(text, route, 'ROUTED', interimSnapshot, { tCaptionMs, tNavMs, tProposedMs });
    } catch (e) {
      setSessionState('LISTENING');
      recognizerRef.current?.start(language);
    }
  };

  // Initialize Robust Voice Engine
  useEffect(() => {
    speakerRef.current = new Speaker(language);

    const rec = new RobustRecognizer({
      onInterim: (text) => {
        handleInterim(text);
      },
      onFinal: (text) => {
        handleFinalUtterance(text);
      },
      onError: (code, message, nextStep) => {
        setPillError(`${message} ${nextStep}`);
        setSessionState('IDLE');
      },
      onStateChange: (state) => {
        if (state === 'listening') {
          setSessionState('LISTENING');
          setSessionEndReason(null);
        }
        if (state === 'idle') setSessionState('IDLE');
      },
      onSessionEnded: (reason) => {
        setSessionEndReason(reason);
        setSessionState('IDLE');
      },
    });
    recognizerRef.current = rec;

    const cleanupHotkeys = setupHotkeys(() => {
      toggleSession();
    });

    return () => {
      cleanupHotkeys();
      rec.stop();
      speakerRef.current?.stop();
    };
  }, [language]);

  const toggleSession = async () => {
    setPillError(null);
    if (sessionState === 'IDLE') {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        setAudioStream(stream);
        recognizerRef.current?.start(language);
        setSessionState('LISTENING');
        setPillCaption('Sun rahe hain...');
      } catch (err: any) {
        setPillError('Microphone permission denied.');
      }
    } else {
      recognizerRef.current?.stop();
      speakerRef.current?.stop();
      setSessionState('IDLE');
      setPillCaption('');
      if (audioStream) {
        audioStream.getTracks().forEach((t) => t.stop());
        setAudioStream(null);
      }
    }
  };

  const handleConfirm = async (autoSend: boolean = false) => {
    if (!pendingProposal) {
      recognizerRef.current?.stop();
      return;
    }
    try {
      const res = await fetch(`/api/proposals/${pendingProposal.id}/confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ owner_id: 1 }),
      });
      const data = await res.json();
      setPendingProposal(null);
      setLiveDraft(null);
      setDraftDbId(null);
      setPillCaption('Confirmed.');
      fetchStats();

      if (data.result?.token) {
        const baseUrl = publicBaseUrl || window.location.origin;
        const guestUrl = `${baseUrl}/c/${data.result.token}`;
        const waUrl = `https://wa.me/?text=${encodeURIComponent(
          `Namaste, aapka order record ho gaya hai: ${guestUrl}`
        )}`;
        setLastCreatedSendLink({ link: guestUrl, waLink: waUrl });

        if (navigator.clipboard) {
          navigator.clipboard.writeText(guestUrl).catch(() => {});
        }

        if (autoSend) {
          try {
            const win = window.open(waUrl, '_blank');
            if (!win || win.closed || typeof win.closed === 'undefined') {
              setWaAutoBlocked(true);
            }
          } catch (e) {
            setWaAutoBlocked(true);
          }
        }
      }
    } catch (e) {}
  };

  const handleCancel = () => {
    if (!pendingProposal) {
      toggleSession();
      return;
    }
    fetch(`/api/proposals/${pendingProposal.id}/reject`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    }).then(() => {
      setPendingProposal(null);
      setLiveDraft(null);
      setDraftDbId(null);
      setPillCaption('Cancelled.');
    });
  };

  const moduleRows: ModuleRowData[] = [
    {
      id: 'promise-ledger',
      indexMarker: '/0.1',
      name: 'Promise Ledger',
      description: 'Order, advance, balance and the customer\'s own "haan", with every version kept.',
      giantValue: stats.openPromises,
      unitLabel: 'promises',
    },
    {
      id: 'chainmind',
      indexMarker: '/0.2',
      name: 'ChainMind',
      description: 'Links each order to the parts and tasks it depends on.',
      giantValue: stats.itemsAtRisk,
      unitLabel: 'blocked',
    },
    {
      id: 'futuresight',
      indexMarker: '/0.3',
      name: 'FutureSight',
      description: 'Early delay warnings (anumaan) before promises break.',
      giantValue: stats.dueThisWeek,
      unitLabel: 'at risk',
    },
    {
      id: 'visual-promise',
      indexMarker: '/0.4',
      name: 'VisualPromise',
      description: 'Turn customer photos into clear specs before work starts.',
      giantValue: 3,
      unitLabel: 'specs',
    },
    {
      id: 'dispute-twin',
      indexMarker: '/0.5',
      name: 'DisputeTwin',
      description: 'Side-by-side claim viewer with automatic counter-proposals.',
      giantValue: 1,
      unitLabel: 'disputes',
    },
    {
      id: 'service-dna',
      indexMarker: '/0.6',
      name: 'ServiceDNA',
      description: 'Lifetime service records by vehicle number or asset.',
      giantValue: 12,
      unitLabel: 'records',
    },
  ];

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#FAFAFA] font-sans antialiased selection:bg-white selection:text-black">
      {/* Part 3.1 Top Bar */}
      <TopNav
        language={language}
        onLanguageChange={(l) => {
          setLanguage(l);
          speakerRef.current?.setLang(l);
        }}
        activeProvider={activeProvider}
        isSessionActive={sessionState !== 'IDLE'}
        onOpenVoiceTest={() => setCurrentScreen('voice-test')}
        onOpenChecklist={() => setCurrentScreen('checklist')}
        onToggleVoiceTrace={() => setIsTraceOpen((prev) => !prev)}
      />

      {/* Session Termination Banner */}
      {sessionEndReason && sessionState === 'IDLE' && (
        <div className="bg-[#18181B] border-b border-[#27272A] px-6 py-2.5 flex items-center justify-between text-xs text-zinc-300">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-zinc-500" />
            <span>Voice session ended: <strong>{sessionEndReason}</strong></span>
          </div>
          <button
            onClick={() => setSessionEndReason(null)}
            className="text-zinc-500 hover:text-white"
          >
            ✕
          </button>
        </div>
      )}

      {/* Main Workspace (Conditional based on currentScreen) */}
      {currentScreen === 'home' && (
        <main className="max-w-7xl mx-auto">
          {/* 3.2 Hero Masthead */}
          <section className="px-6 md:px-12 pt-16 pb-12 border-b border-[#1F1F1F]">
            <h1 className="text-3xl md:text-5xl font-light tracking-[-0.03em] leading-tight max-w-3xl text-white">
              The tamper-evident operational record for Indian small business.
            </h1>
            <p className="mt-4 text-sm font-mono text-[#8A8A8A] max-w-xl">
              Spoken words captured, verified and chained into cryptographic history.
            </p>

            {/* Micro stats counter line */}
            <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 border-t border-[#1F1F1F]">
              <div>
                <span className="text-4xl md:text-5xl font-light tracking-tight block text-white">
                  {stats.openPromises}
                </span>
                <span className="text-xs text-[#8A8A8A] font-mono mt-1 block">Open promises</span>
              </div>
              <div>
                <span className="text-4xl md:text-5xl font-light tracking-tight block text-white">
                  ₹{stats.toCollect.toLocaleString('en-IN')}
                </span>
                <span className="text-xs text-[#8A8A8A] font-mono mt-1 block">To collect</span>
              </div>
              <div>
                <span className="text-4xl md:text-5xl font-light tracking-tight block text-white">
                  {stats.itemsAtRisk}
                </span>
                <span className="text-xs text-[#8A8A8A] font-mono mt-1 block">Parts delayed</span>
              </div>
              <div>
                <span className="text-4xl md:text-5xl font-light tracking-tight block text-white">
                  {stats.dueThisWeek}
                </span>
                <span className="text-xs text-[#8A8A8A] font-mono mt-1 block">Due this week</span>
              </div>
            </div>
          </section>

          {/* 3.3 Intelligence Layer Rows */}
          <IntelligenceLayer
            rows={moduleRows}
            onSelect={(id) => setCurrentScreen(id)}
            highlightedRowId={highlightedRowId}
          />

          {/* 3.4 Architecture Cards */}
          <ArchitectureGrid />

          {/* 3.2 Footer */}
          <footer className="px-6 md:px-12 py-12 border-t border-[#1F1F1F] flex flex-col sm:flex-row justify-between items-center text-xs text-[#8A8A8A]">
            <span className="font-light tracking-tight text-white text-sm">Zubaan</span>
            <span className="mt-2 sm:mt-0 font-mono">Timestamped record that supports a claim</span>
          </footer>
        </main>
      )}

      {/* Detail Module Screens (Full-page Editorial Routes) */}
      {currentScreen !== 'home' && (
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-8">
          <button
            onClick={() => setCurrentScreen('home')}
            className="mb-6 text-xs font-mono text-[#8A8A8A] hover:text-white flex items-center gap-1.5 transition"
          >
            ← Wapas Home (Peeche Jao)
          </button>

          {currentScreen === 'voice-test' && <VoiceTestPage />}
          {currentScreen === 'promise-ledger' && <PromiseLedger />}
          {currentScreen === 'futuresight' && <FutureSight />}
          {currentScreen === 'chainmind' && <ChainMind />}
          {currentScreen === 'service-dna' && <ServiceDNA />}
          {currentScreen === 'dispute-twin' && <DisputeTwin />}
          {currentScreen === 'visual-promise' && <VisualPromise />}
          {currentScreen === 'daily-hisaab' && <DailyHisaab />}
          {currentScreen === 'settings' && <Settings />}
          {currentScreen === 'checklist' && <ChecklistPage />}
        </div>
      )}

      {/* Part 3.2 Live Draft Card (streams live while speaking) */}
      <LiveDraftCard draft={liveDraft} />

      {/* Part 3.3 Proposed Action Card */}
      <EditorialActionCard
        proposal={pendingProposal}
        onConfirm={() => handleConfirm(false)}
        onReject={handleCancel}
      />

      {/* Part 4 Customer Send Card */}
      {lastCreatedSendLink && (
        <div className="fixed top-20 right-6 z-50 bg-[#FFFFFF] text-[#0A0A0A] p-5 rounded-[2px] shadow-2xl max-w-sm border border-gray-300 transition-all">
          <div className="flex justify-between items-center mb-2">
            <span className="text-[10px] font-mono uppercase font-semibold text-[#555]">Customer Link Ready</span>
            <button
              onClick={() => { setLastCreatedSendLink(null); setWaAutoBlocked(false); }}
              className="text-gray-400 hover:text-black text-sm leading-none"
            >
              ✕
            </button>
          </div>
          <p className="text-xs font-mono truncate text-[#0A0A0A] bg-gray-50 p-2 rounded border border-gray-200 mb-2 select-all">
            {lastCreatedSendLink.link}
          </p>
          {(lastCreatedSendLink.link.includes('localhost') || lastCreatedSendLink.link.includes('127.0.0.1')) && (
            <p className="text-[11px] text-amber-700 font-medium mb-3">
              ⚠️ Ye link sirf is computer par chalega (Settings mein PUBLIC_BASE_URL set karein)
            </p>
          )}
          <div className="flex flex-col gap-2">
            <div className="flex gap-2">
              <button
                onClick={() => {
                  if (navigator.clipboard) {
                    navigator.clipboard.writeText(lastCreatedSendLink.link);
                    setPillCaption('Link copied!');
                  }
                }}
                className="flex-1 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-[#0A0A0A] text-xs font-medium rounded-[2px] border border-gray-300"
              >
                Copy Link
              </button>
              {navigator.share && (
                <button
                  onClick={() => {
                    navigator.share({
                      title: 'Zubaan Customer Link',
                      text: 'Aapka order record ho gaya hai:',
                      url: lastCreatedSendLink.link,
                    }).catch(() => {});
                  }}
                  className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-[#0A0A0A] text-xs font-medium rounded-[2px] border border-gray-300"
                >
                  Share
                </button>
              )}
            </div>
            <a
              href={lastCreatedSendLink.waLink}
              target="_blank"
              rel="noreferrer"
              className={`w-full text-center px-3 py-2 bg-[#0A0A0A] text-white text-xs font-medium rounded-[2px] transition ${waAutoBlocked ? 'animate-pulse ring-2 ring-emerald-500' : ''}`}
            >
              {waAutoBlocked ? 'WhatsApp kholne ke liye ek tap' : 'WhatsApp par bhejein'}
            </a>
          </div>
        </div>
      )}

      {/* Part 6 Voice Trace Diagnostics Panel */}
      <VoiceTracePanel
        traces={voiceTraces}
        isOpen={isTraceOpen}
        onClose={() => setIsTraceOpen(false)}
        onClear={() => setVoiceTraces([])}
        onSendTypedCommand={(cmd) => handleFinalUtterance(cmd)}
      />

      {/* Part 2 Floating Voice Pill (44px, Wispr Flow style) */}
      <VoicePill
        sessionState={sessionState}
        captionText={pillCaption}
        onCancel={handleCancel}
        onConfirm={() => handleConfirm(false)}
        onCloseSession={(reason) => {
          recognizerRef.current?.stop(reason);
          setSessionState('IDLE');
          setSessionEndReason(reason);
          setPillCaption(reason);
        }}
        audioStream={audioStream}
        errorMessage={pillError}
      />
    </div>
  );
};
