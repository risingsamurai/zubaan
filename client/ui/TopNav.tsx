import React from 'react';
import type { Language } from '@zubaan/shared';

interface TopNavProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  activeProvider: string;
  isSessionActive: boolean;
  onOpenVoiceTest: () => void;
  onOpenChecklist: () => void;
  onToggleVoiceTrace?: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  language,
  onLanguageChange,
  activeProvider,
  isSessionActive,
  onOpenVoiceTest,
  onOpenChecklist,
  onToggleVoiceTrace,
}) => {
  return (
    <header className="sticky top-0 z-40 h-16 bg-[#0A0A0A] border-b border-[#1F1F1F] px-6 md:px-12 flex items-center justify-between">
      {/* Wordmark in light weight */}
      <div className="flex items-center space-x-3">
        <span className="text-xl font-light tracking-[-0.03em] text-[#FAFAFA]">Zubaan</span>
        {isSessionActive && (
          <span className="w-2 h-2 rounded-full bg-[#F5A524] animate-pulse" title="Voice Session Active" />
        )}
      </div>

      {/* Right side controls */}
      <div className="flex items-center space-x-4 text-xs font-mono">
        {/* Language selector chip */}
        <select
          value={language}
          onChange={(e) => onLanguageChange(e.target.value as Language)}
          data-voice="global-lang"
          className="bg-[#111111] border border-[#1F1F1F] text-gray-300 rounded px-2.5 py-1.5 outline-none hover:border-gray-500 transition cursor-pointer"
        >
          <option value="hi-IN">हिं (Hindi)</option>
          <option value="en-IN">EN (English)</option>
          <option value="kn-IN">ಕನ್ನ (Kannada)</option>
          <option value="mr-IN">मरा (Marathi)</option>
        </select>

        {/* Speech Provider Chip */}
        <span className="hidden sm:inline-block px-2.5 py-1.5 rounded bg-[#111111] border border-[#1F1F1F] text-gray-400">
          Provider: {activeProvider}
        </span>

        {/* Hotkey hint */}
        <span className="hidden md:inline-block px-2.5 py-1.5 rounded bg-[#111111] border border-[#1F1F1F] text-gray-400">
          CapsLock x2
        </span>

        {/* Checklist link */}
        <button
          onClick={onOpenChecklist}
          data-voice="nav-checklist"
          className="px-2.5 py-1.5 rounded bg-[#111111] border border-[#1F1F1F] text-white hover:bg-[#1a1a1a] transition"
        >
          /checklist
        </button>

        {/* Diagnostics / Test link */}
        <button
          onClick={onOpenVoiceTest}
          data-voice="nav-voice-test"
          className="px-2.5 py-1.5 rounded bg-[#111111] border border-[#1F1F1F] text-[#F5A524] hover:bg-[#1a1a1a] transition"
        >
          /voice-test
        </button>

        {/* Voice Trace toggle */}
        {onToggleVoiceTrace && (
          <button
            onClick={onToggleVoiceTrace}
            data-voice="global-trace"
            className="px-2.5 py-1.5 rounded bg-[#111111] border border-[#1F1F1F] text-emerald-400 hover:bg-[#1a1a1a] transition"
          >
            Trace
          </button>
        )}
      </div>
    </header>
  );
};
