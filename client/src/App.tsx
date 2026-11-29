import React, { useState, useEffect, useRef } from 'react';
import type { SessionState, Language, RouterResult } from '@zubaan/shared';
import { MODULE_REGISTRY } from '@zubaan/shared';
import { RobustRecognizer } from '../voice/robustRecognizer.js';
import { Speaker } from '../voice/speaker.js';
import { setupHotkeys } from '../voice/hotkey.js';
import { voiceBus } from '../voice/bus.js';
import { TopNav } from '../ui/TopNav.js';
import { VoicePill } from '../ui/VoicePill.js';
import { EditorialActionCard } from '../ui/EditorialActionCard.js';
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
  const [lastCreatedSendLink, setLastCreatedSendLink] = useState<{ link: string; waLink: string } | null>(null);
  const [activeProvider, setActiveProvider] = useState<string>('browser');
  const [audioStream, setAudioStream] = useState<MediaStream | null>(null);
  const [publicBaseUrl, setPublicBaseUrl] = useState<string>('');
  const [stats, setStats] = useState({ openPromises: 0, itemsAtRisk: 0, toCollect: 0, dueThisWeek: 0 });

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

  // Initialize Robust Voice Engine
  useEffect(() => {
    speakerRef.current = new Speaker(language);

    const rec = new RobustRecognizer({
      onInterim: (text) => {
        setPillCaption(text.slice(-50));
      },
      onFinal: (text) => {
        setPillCaption(text);
        handleVoiceCommand(text);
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

  const handleVoiceCommand = async (text: string) => {
    setSessionState('THINKING');
    setPillCaption('Checking command...');

    try {
      const res = await fetch('/api/route', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      const route: RouterResult = data.route;

      if (route.intent === 'session.stop') {
        setPillCaption('Session band kar diya');
        setSessionState('IDLE');
        setSessionEndReason('Voice command: "band karo"');
        recognizerRef.current?.stop('Voice command: "band karo"');
        speakerRef.current?.speak('Session band kar diya');
        return;
      }

      if (route.intent === 'nav.ambiguous') {
        const prompt = (route.entities?.prompt as string) || 'Kaunsa module kholna hai?';
        setPillCaption(prompt);
        setSessionState('SPEAKING');
        await speakerRef.current?.speak(prompt);
        setSessionState('LISTENING');
        recognizerRef.current?.start(language);
        return;
      }

      // Check navigation command
      if (route.intent === 'nav.open' && route.module) {
        const targetMod = route.module;
        setHighlightedRowId(targetMod);
        const modDef = MODULE_REGISTRY.find((m) => m.id === targetMod);
        const modName = modDef?.labels.en || targetMod;
        const khulGaya = language === 'en-IN' ? `${modName} opened` : `${modName} khul gaya`;

        setPillCaption(`${modName} khol rahe hain...`);

        // Play inversion animation for 600ms before navigating per Spec 3.3
        setTimeout(() => {
          setHighlightedRowId(null);
          setCurrentScreen(targetMod);
          setPillCaption(khulGaya);
          speakerRef.current?.speak(khulGaya);
          setSessionState('LISTENING');
          recognizerRef.current?.start(language);
        }, 600);
        return;
      }

      if (route.intent === 'nav.back' || route.intent === 'home') {
        setCurrentScreen('home');
        setPillCaption('Home');
        setSessionState('LISTENING');
        recognizerRef.current?.start(language);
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
        return;
      }

      if (route.intent === 'debug.show') {
        setCurrentScreen('voice-test');
        setPillCaption('Voice diagnostics');
        setSessionState('LISTENING');
        recognizerRef.current?.start(language);
        return;
      }

      if (route.intent === 'help') {
        setPillCaption('Naya order, hisaab, tareekh badlo, replay...');
        setSessionState('SPEAKING');
        await speakerRef.current?.speak('Aap bol sakte hain naya order, payment, tareekh badlo, ya Sharma ji ne kya bola tha.');
        setSessionState('LISTENING');
        recognizerRef.current?.start(language);
        return;
      }

      if (data.replay) {
        const replay = data.replay;
        setPillCaption(`[${replay.hash_badge}] ${replay.customer_name}: "${replay.transcript}"`);
        setSessionState('SPEAKING');
        await speakerRef.current?.speak(`${replay.customer_name} ki audio clip replay ho rahi hai. Hash badge: ${replay.hash_badge}. Transcript: ${replay.transcript}`);
        setSessionState('LISTENING');
        recognizerRef.current?.start(language);
        return;
      }

      if (data.pending_proposal) {
        setPendingProposal(data.pending_proposal);
        setPillCaption(data.pending_proposal.readback_text?.slice(0, 60) || 'Confirm?');
        setSessionState('SPEAKING');
        await speakerRef.current?.speak(data.pending_proposal.readback_text || 'Sahi hai?');
        setSessionState('LISTENING');
        recognizerRef.current?.start(language);
        return;
      }

      if (data.executed_proposal) {
        setPendingProposal(null);
        setPillCaption('Done. Saved with hash.');
        fetchStats();

        // Build Guest & WhatsApp link using PUBLIC_BASE_URL if set
        if (data.executed_proposal.token) {
          const baseUrl = publicBaseUrl || window.location.origin;
          const guestUrl = `${baseUrl}/c/${data.executed_proposal.token}`;
          const waUrl = `https://wa.me/?text=${encodeURIComponent(
            `Namaste, aapka order confirm ho gaya hai. Vivaran dekhne ke liye click karein: ${guestUrl}`
          )}`;
          setLastCreatedSendLink({ link: guestUrl, waLink: waUrl });
          if (navigator.clipboard) navigator.clipboard.writeText(guestUrl).catch(() => {});
        }

        speakerRef.current?.speak('Ho gaya');
        setSessionState('LISTENING');
        recognizerRef.current?.start(language);
        return;
      }

      if (data.cancelled_proposal) {
        setPendingProposal(null);
        setPillCaption('Cancelled.');
        speakerRef.current?.speak('Radd kiya gaya');
        setSessionState('LISTENING');
        recognizerRef.current?.start(language);
        return;
      }

      setSessionState('LISTENING');
      recognizerRef.current?.start(language);
    } catch (e) {
      setSessionState('LISTENING');
      recognizerRef.current?.start(language);
    }
  };

  const handleConfirm = () => {
    if (!pendingProposal) {
      recognizerRef.current?.stop();
      return;
    }
    fetch(`/api/proposals/${pendingProposal.id}/confirm`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ owner_id: 1 }),
    })
      .then((r) => r.json())
      .then((data) => {
        setPendingProposal(null);
        setPillCaption('Confirmed.');
        fetchStats();
        if (data.result?.token) {
          const baseUrl = publicBaseUrl || window.location.origin;
          const guestUrl = `${baseUrl}/c/${data.result.token}`;
          const waUrl = `https://wa.me/?text=${encodeURIComponent(
            `Namaste, aapka order record ho gaya hai: ${guestUrl}`
          )}`;
          setLastCreatedSendLink({ link: guestUrl, waLink: waUrl });
        }
      });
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
      description: 'Possible delays, with the reason, early enough to act.',
      giantValue: stats.itemsAtRisk,
      unitLabel: 'anumaan',
    },
    {
      id: 'visual-promise',
      indexMarker: '/0.4',
      name: 'VisualPromise',
      description: 'Colour, cut and finish agreed before work begins.',
      giantValue: 1,
      unitLabel: 'awaiting',
    },
    {
      id: 'dispute-twin',
      indexMarker: '/0.5',
      name: 'DisputeTwin',
      description: 'Both versions side by side, with recordings.',
      giantValue: 1,
      unitLabel: 'open',
    },
    {
      id: 'service-dna',
      indexMarker: '/0.6',
      name: 'ServiceDNA',
      description: 'Every past repair, by customer and asset.',
      giantValue: 1,
      unitLabel: 'records',
    },
    {
      id: 'daily-hisaab',
      indexMarker: '/0.7',
      name: 'Daily Hisaab',
      description: 'Real-time accounting ledger totaling advances collected, receivables and bookings.',
      giantValue: stats.toCollect,
      unitLabel: '₹ to collect',
    },
  ];

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#FAFAFA] font-sans antialiased selection:bg-white selection:text-black">
      <TopNav
        language={language}
        onLanguageChange={(l) => setLanguage(l)}
        activeProvider={activeProvider}
        isSessionActive={sessionState !== 'IDLE'}
        onOpenVoiceTest={() => setCurrentScreen('voice-test')}
        onOpenChecklist={() => setCurrentScreen('checklist')}
      />

      {/* Session Termination Notice */}
      {sessionEndReason && sessionState === 'IDLE' && (
        <div className="bg-[#161616] border-b border-[#2A2A2A] text-xs font-mono text-amber-400 py-1.5 px-6 md:px-12 flex justify-between items-center animate-fadeIn">
          <span>{sessionEndReason}</span>
          <button
            onClick={() => setSessionEndReason(null)}
            className="text-gray-400 hover:text-white text-xs px-2"
          >
            ✕
          </button>
        </div>
      )}

      {/* Main Home Screen (DeepTrace Editorial Style) */}
      {currentScreen === 'home' && (
        <main className="max-w-7xl mx-auto">
          {/* 3.2 Hero Section */}
          <section className="px-6 md:px-12 pt-16 md:pt-24 pb-12">
            <h1 className="text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-light tracking-[-0.04em] leading-[1.05] text-[#FAFAFA]">
              Bolo. Zubaan sambhalega.
            </h1>
            <p className="text-base sm:text-xl text-[#8A8A8A] font-light mt-6 max-w-xl">
              Order, risk, bhugtaan aur customer ka jawab, sab awaaz se.
            </p>
          </section>

          {/* 3.2 Live Database Stats Row */}
          <section className="px-6 md:px-12 py-12 border-t border-[#1F1F1F]">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center md:text-left">
              <div>
                <span className="text-4xl md:text-5xl font-light tracking-tight block text-white">
                  {stats.openPromises}
                </span>
                <span className="text-xs text-[#8A8A8A] font-mono mt-1 block">Open promises</span>
              </div>
              <div>
                <span className="text-4xl md:text-5xl font-light tracking-tight block text-[#F5A524]">
                  {stats.itemsAtRisk}
                </span>
                <span className="text-xs text-[#8A8A8A] font-mono mt-1 block">Items at risk (anumaan)</span>
              </div>
              <div>
                <span className="text-4xl md:text-5xl font-light tracking-tight block text-white">
                  ₹{stats.toCollect.toLocaleString('en-IN')}
                </span>
                <span className="text-xs text-[#8A8A8A] font-mono mt-1 block">To collect</span>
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

      {/* Part 3.6 Proposed Action Card */}
      <EditorialActionCard
        proposal={pendingProposal}
        onConfirm={handleConfirm}
        onReject={handleCancel}
      />

      {/* Part 4.6 WhatsApp / Guest Link Result Card */}
      {lastCreatedSendLink && (
        <div className="fixed top-20 right-6 z-50 bg-[#FFFFFF] text-[#0A0A0A] p-4 rounded-[2px] shadow-2xl max-w-sm border border-gray-300">
          <span className="text-[10px] font-mono uppercase text-[#555] block mb-1">Customer Link Ready</span>
          <p className="text-xs font-mono truncate text-[#0A0A0A] mb-1">{lastCreatedSendLink.link}</p>
          {(lastCreatedSendLink.link.includes('localhost') || lastCreatedSendLink.link.includes('127.0.0.1')) && (
            <p className="text-[11px] text-amber-600 font-medium mb-3">Ye link sirf is computer par chalega</p>
          )}
          <div className="flex gap-2">
            <a
              href={lastCreatedSendLink.waLink}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 bg-[#0A0A0A] text-white text-xs font-medium rounded-[2px]"
            >
              WhatsApp mein bhejne ke liye ek tap
            </a>
            <button
              onClick={() => setLastCreatedSendLink(null)}
              className="px-2 py-1.5 text-xs text-gray-500 hover:text-black"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Part 2 Floating Voice Pill (44px, Wispr Flow style) */}
      <VoicePill
        sessionState={sessionState}
        captionText={pillCaption}
        onCancel={handleCancel}
        onConfirm={handleConfirm}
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
