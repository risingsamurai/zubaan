import React from 'react';

export interface ModuleItem {
  id: string;
  name: string;
  hint: string;
}

const MODULES: ModuleItem[] = [
  { id: 'home', name: 'Home', hint: 'bolo: home' },
  { id: 'promise-ledger', name: 'Promise Ledger', hint: 'bolo: Promise Ledger pe jao' },
  { id: 'futuresight', name: 'FutureSight', hint: 'bolo: FutureSight kholiye' },
  { id: 'chainmind', name: 'ChainMind', hint: 'bolo: ChainMind kholiye' },
  { id: 'service-dna', name: 'ServiceDNA', hint: 'bolo: Rahul ki bike ki history' },
  { id: 'dispute-twin', name: 'DisputeTwin', hint: 'bolo: Gupta ji ka dispute dikhao' },
  { id: 'visual-promise', name: 'VisualPromise', hint: 'bolo: VisualPromise kholo' },
  { id: 'daily-hisaab', name: 'Daily Hisaab', hint: 'bolo: aaj ka hisaab' },
  { id: 'settings', name: 'Settings', hint: 'settings aur demo reset' },
];

interface LeftRailProps {
  currentModule: string;
  onSelectModule: (id: string) => void;
}

export const LeftRail: React.FC<LeftRailProps> = ({ currentModule, onSelectModule }) => {
  return (
    <aside className="w-64 border-r border-[#0f3460] bg-[#16213e] flex flex-col justify-between p-3 hidden md:flex">
      <div className="space-y-1">
        <div className="px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
          Modules
        </div>
        {MODULES.map((m) => {
          const isActive = currentModule === m.id;
          return (
            <button
              key={m.id}
              onClick={() => onSelectModule(m.id)}
              className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors flex flex-col ${
                isActive
                  ? 'bg-[#0f3460] text-white font-medium border-l-4 border-[#e94560]'
                  : 'text-gray-300 hover:bg-[#1f4068]/50'
              }`}
            >
              <span className="text-sm">{m.name}</span>
              <span className="text-[11px] text-gray-400 mt-0.5">{m.hint}</span>
            </button>
          );
        })}
      </div>

      <div className="p-3 bg-[#1a1a2e] rounded-lg border border-[#0f3460]">
        <p className="text-xs text-gray-400 font-medium">Shortcuts:</p>
        <p className="text-[11px] text-gray-300 mt-1">Double CapsLock / Ctrl+Space</p>
      </div>
    </aside>
  );
};
