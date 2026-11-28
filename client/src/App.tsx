import React, { useState, useEffect, useRef } from 'react';
import type { SessionState, Language, RouterResult } from '@zubaan/shared';
import { VoiceSession } from '../voice/session.js';
import { setupHotkeys } from '../voice/hotkey.js';
import { TopBar } from '../ui/TopBar.js';
import { LeftRail } from '../ui/LeftRail.js';
import { MicOrb } from '../ui/MicOrb.js';
import { ProposedAction, type ProposalData } from '../ui/ProposedAction.js';
import { DebugPanel } from '../ui/DebugPanel.js';
import { Home } from '../modules/Home.js';
import { PromiseLedger } from '../modules/PromiseLedger.js';
import { FutureSight } from '../modules/FutureSight.js';

export const App: React.FC = () => {
  const [sessionState, setSessionState] = useState<SessionState>('IDLE');
  const [language, setLanguage] = useState<Language>('hi-IN');
  const [currentModule, setCurrentModule] = useState<string>('home');
  const [transcript, setTranscript] = useState<string>('');
  const [interimTranscript, setInterimTranscript] = useState<string>('');
  const [assistantReply, setAssistantReply] = useState<string>('');
  const [pendingProposal, setPendingProposal] = useState<ProposalData | null>(null);
  const [lastRouterResult, setLastRouterResult] = useState<RouterResult | null>(null);
  const [debugMode, setDebugMode] = useState<boolean>(() => {
    return window.location.search.includes('debug=1');
  });

  const sessionRef = useRef<VoiceSession | null>(null);

  useEffect(() => {
    const session = new VoiceSession(
      (s) => setSessionState(s),
      (text, isFinal) => {
        if (isFinal) {
          setTranscript(text);
          setInterimTranscript('');
        } else {
          setInterimTranscript(text);
        }
      },
      (text) => handleVoiceCommand(text)
    );
    sessionRef.current = session;

    const cleanupHotkeys = setupHotkeys(() => {
      toggleSession();
    });

    fetch('/api/pending-proposal')
      .then((r) => r.json())
      .then((p) => {
        if (p) setPendingProposal(p);
      })
      .catch(() => {});

    return () => {
      cleanupHotkeys();
      session.stop();
    };
  }, []);

  const toggleSession = () => {
    if (!sessionRef.current) return;
    if (sessionRef.current.getState() === 'IDLE') {
      sessionRef.current.start();
    } else {
      sessionRef.current.stop();
    }
  };

  const handleVoiceCommand = async (text: string) => {
    try {
      const res = await fetch('/api/route', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      setLastRouterResult(data.route);

      if (data.route?.intent === 'nav.open' && data.route.module) {
        setCurrentModule(data.route.module);
      }

      if (data.route?.intent === 'lang.switch' && data.route.entities?.language) {
        const newLang = data.route.entities.language as Language;
        setLanguage(newLang);
        sessionRef.current?.setLanguage(newLang);
      }

      if (data.route?.intent === 'debug.show') {
        setDebugMode(true);
      }

      if (data.pending_proposal) {
        setPendingProposal(data.pending_proposal);
        if (sessionRef.current && data.pending_proposal.readback_text) {
          setAssistantReply(data.pending_proposal.readback_text);
          sessionRef.current.speakReply(data.pending_proposal.readback_text);
        }
      } else {
        setPendingProposal(null);
      }

      if (data.executed_proposal) {
        setPendingProposal(null);
        setAssistantReply(data.message || 'Ho gaya');
        sessionRef.current?.speakReply(data.message || 'Ho gaya');
      }

      if (data.cancelled_proposal) {
        setPendingProposal(null);
        setAssistantReply('Radd kiya gaya.');
        sessionRef.current?.speakReply('Radd kiya gaya.');
      }
    } catch (e) {
      console.error('Error handling command:', e);
      sessionRef.current?.setState('LISTENING');
    }
  };

  const handleConfirmProposal = () => {
    if (!pendingProposal) return;
    fetch(`/api/proposals/${pendingProposal.id}/confirm`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ owner_id: 1 }),
    })
      .then((r) => r.json())
      .then(() => {
        setPendingProposal(null);
        sessionRef.current?.speakReply('Ho gaya');
      });
  };

  const handleRejectProposal = () => {
    if (!pendingProposal) return;
    fetch(`/api/proposals/${pendingProposal.id}/reject`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    })
      .then((r) => r.json())
      .then(() => {
        setPendingProposal(null);
        sessionRef.current?.speakReply('Radd kiya gaya');
      });
  };

  return (
    <div className="flex flex-col h-screen bg-[#1a1a2e] text-[#e8e8e8] select-none">
      <TopBar
        state={sessionState}
        language={language}
        onLanguageChange={(l) => {
          setLanguage(l);
          sessionRef.current?.setLanguage(l);
        }}
        onToggleDebug={() => setDebugMode(!debugMode)}
        debugMode={debugMode}
      />

      <div className="flex flex-1 overflow-hidden">
        <LeftRail
          currentModule={currentModule}
          onSelectModule={(id) => setCurrentModule(id)}
        />

        {/* Center Stage */}
        <main className="flex-1 flex flex-col overflow-y-auto">
          {/* Voice center mic orb and transcripts */}
          <div className="p-4 flex flex-col items-center justify-center border-b border-[#0f3460] bg-[#16213e]/40">
            <MicOrb state={sessionState} onClick={toggleSession} />

            {/* Live Interim / Final Transcript display */}
            <div className="text-center max-w-xl min-h-[40px] flex items-center justify-center">
              {interimTranscript && (
                <p className="text-sm italic text-amber-300">"{interimTranscript}"</p>
              )}
              {!interimTranscript && transcript && (
                <p className="text-sm font-medium text-white">"{transcript}"</p>
              )}
              {!interimTranscript && !transcript && (
                <p className="text-xs text-gray-500">
                  Voice is the only required interface. Bolna shuru kijiye.
                </p>
              )}
            </div>

            {assistantReply && (
              <p className="text-xs text-[#2ecc71] mt-1 font-semibold">{assistantReply}</p>
            )}
          </div>

          {/* Module Screen Container */}
          <div className="flex-1">
            {currentModule === 'home' && <Home onNavigate={(m) => setCurrentModule(m)} />}
            {currentModule === 'promise-ledger' && <PromiseLedger />}
            {currentModule === 'futuresight' && <FutureSight />}
            {currentModule !== 'home' &&
              currentModule !== 'promise-ledger' &&
              currentModule !== 'futuresight' && (
                <div className="p-8 text-center text-gray-400">
                  <h3 className="text-base font-bold text-white capitalize">{currentModule}</h3>
                  <p className="text-xs mt-2">Module is active and ready for voice commands.</p>
                </div>
              )}
          </div>
        </main>

        {/* Right Panel: Proposed Action */}
        <ProposedAction
          proposal={pendingProposal}
          onConfirm={handleConfirmProposal}
          onReject={handleRejectProposal}
        />
      </div>

      {debugMode && (
        <DebugPanel
          sessionState={sessionState}
          transcript={transcript}
          interimTranscript={interimTranscript}
          lastRouterResult={lastRouterResult}
          onSendTypedCommand={(cmd) => handleVoiceCommand(cmd)}
          onClose={() => setDebugMode(false)}
        />
      )}
    </div>
  );
};
