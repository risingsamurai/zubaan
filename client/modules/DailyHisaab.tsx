import React, { useCallback, useEffect, useState } from 'react';
import { useDataChanged } from '../voice/dataChanged.js';
import { tx, gallaText, rupeesText, getUiLang } from '@zubaan/shared';

export const DailyHisaab: React.FC<{ onOpenSaakh?: () => void; onOpenGalla?: () => void }> = ({ onOpenSaakh, onOpenGalla }) => {
  const [commitments, setCommitments] = useState<any[]>([]);
  // Same server function that answers "aaj kitna kamaya" by voice (advances + payments, IST ranges)
  const [byRange, setByRange] = useState<Record<string, number> | null>(null);
  // Galla Milan: today's cash count, if any (same receipts as the rows below)
  const [galla, setGalla] = useState<{ closing: { counted: number; expected: number; gap: number; status: string } | null } | null>(null);

  const refresh = useCallback(() => {
    fetch('/api/commitments').then((r) => r.json()).then(setCommitments).catch(() => {});
    fetch('/api/hisaab').then((r) => r.json()).then(setByRange).catch(() => {});
    fetch('/api/galla/today').then((r) => r.json()).then(setGalla).catch(() => {});
  }, []);
  useEffect(() => { refresh(); }, [refresh]);
  useDataChanged(refresh);

  const totalCollected = commitments.reduce((acc, c) => acc + (c.advance_paid || 0), 0);
  const totalBalance = commitments.reduce((acc, c) => acc + (c.balance || 0), 0);
  const totalBooked = commitments.reduce((acc, c) => acc + (c.total_amount || 0), 0);

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="bg-[#16213e] border border-[#0f3460] p-4 rounded-xl">
        <h2 className="text-lg font-bold text-white">{tx("Daily Hisaab (Aaj Ka Hisaab)")}</h2>
        <p className="text-xs text-gray-400 mt-1">
          {tx("Kewal real data records se ganana kiya gaya hisaab.")}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-zinc-300" data-testid="hisaab-galla" data-status={galla?.closing?.status || 'none'}>
          <span>{galla?.closing
            ? gallaText(getUiLang(), 'hisaabRow', { counted: rupeesText(galla.closing.counted), expected: rupeesText(galla.closing.expected), gap: rupeesText(galla.closing.gap) })
            : gallaText(getUiLang(), 'notCountedToday')}</span>
          {onOpenGalla && <button type="button" data-voice="dh-galla" onClick={onOpenGalla} className="rounded-md border border-[#0f3460] px-3 py-1.5 text-xs text-zinc-200 hover:border-zinc-400">{tx('Galla Milan')}</button>}
        </div>
        {onOpenSaakh && (
          <button type="button" data-voice="dh-saakh" onClick={onOpenSaakh} className="mt-3 rounded-md border border-[#0f3460] px-3 py-1.5 text-xs text-zinc-200 hover:border-zinc-400">{tx('Saakh report')}</button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#16213e] border border-[#0f3460] p-4 rounded-xl">
          <span className="text-xs text-gray-400 uppercase">{tx("Jama Raashi (Advance Collected)")}</span>
          <h3 className="text-3xl font-black text-green-400 mt-1">₹{totalCollected}</h3>
        </div>

        <div className="bg-[#16213e] border border-[#0f3460] p-4 rounded-xl">
          <span className="text-xs text-gray-400 uppercase">{tx("Baaqi Raashi (Outstanding)")}</span>
          <h3 className="text-3xl font-black text-amber-400 mt-1">₹{totalBalance}</h3>
        </div>

        <div className="bg-[#16213e] border border-[#0f3460] p-4 rounded-xl">
          <span className="text-xs text-gray-400 uppercase">{tx("Total Business Booked")}</span>
          <h3 className="text-3xl font-black text-white mt-1">₹{totalBooked}</h3>
        </div>
      </div>

      {byRange && (
        <div className="bg-[#16213e] border border-[#0f3460] p-4 rounded-xl" data-testid="hisaab-ranges">
          <span className="text-xs text-gray-400 uppercase">{tx("Jama hua — samay ke hisaab se (IST)")}</span>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-2">
            {([['today', 'Aaj'], ['this_week', 'Is hafte'], ['this_month', 'Is mahine'], ['all', 'Ab tak']] as const).map(([k, label]) => (
              <div key={k} data-testid={`hisaab-${k}`}>
                <div className="text-[11px] text-gray-400">{tx(label)}</div>
                <div className="text-xl font-bold text-green-300 tabular-nums">₹{Math.round(byRange[k] || 0).toLocaleString('en-IN')}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
