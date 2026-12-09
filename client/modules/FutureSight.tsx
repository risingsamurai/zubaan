import React, { useCallback, useEffect, useState } from 'react';
import { useDataChanged } from '../voice/dataChanged.js';
import { linkUi } from '@zubaan/shared';
import { tx } from '@zubaan/shared';

export const FutureSight: React.FC<{ language?: string; onOpenOrder?: (id: number) => void }> = ({ language, onOpenOrder }) => {
  const [risks, setRisks] = useState<any[]>([]);

  const refresh = useCallback(() => {
    fetch('/api/risk')
      .then((r) => r.json())
      .then((d) => setRisks(d || []))
      .catch(() => {});
  }, []);
  useEffect(() => { refresh(); }, [refresh]);
  useDataChanged(refresh);

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="bg-[#16213e] border border-[#0f3460] p-4 rounded-xl">
        <h2 className="text-lg font-bold text-white">{tx("FutureSight (Delays & Risk Forecast)")}</h2>
        <p className="text-xs text-gray-400 mt-1">
          {tx("Anumaan aur early warning system taaki aap grahak ko samay par suchit kar sakein.")}
        </p>
      </div>

      <div className="space-y-4">
        {risks.length === 0 ? (
          <div className="bg-[#16213e] border border-[#0f3460] p-8 text-center rounded-xl text-gray-400 text-sm">
            {tx("Filhal kisi order mein risk detect nahi hua. Sab parts aur deliveries schedule par hain.")}
          </div>
        ) : (
          risks.map((r, i) => (
            <div key={i} className="bg-[#16213e] border-l-4 border-[#e94560] border border-[#0f3460] p-4 rounded-xl">
              <div className="flex justify-between items-start">
                <span className="text-xs uppercase font-bold text-[#e94560] tracking-wider">
                  {tx("Anumaan (Forecast)")}
                </span>
                <span className="text-xs text-gray-400">{tx("Target Date:")}{' '}{r.delivery_date || 'N/A'}</span>
              </div>
              <h3 className="text-base font-bold text-white mt-1">{r.customer_name}</h3>
              <p className="text-sm text-gray-300 mt-2">{r.reason}</p>
              <div className="mt-3 pt-2 border-t border-[#0f3460] flex justify-between items-center text-xs text-gray-500">
                <span>{tx("Data used:")}{' '}{r.data_used}</span>
                <span className="flex gap-2">
                {r.commitment_id && (
                <button
                  type="button"
                  onClick={() => onOpenOrder?.(r.commitment_id)}
                  data-voice="fs-open-row"
                  className="px-3 py-1 bg-[#262626] hover:bg-[#333333] text-zinc-200 rounded"
                >
                  {linkUi(language, 'openOrder')} →
                </button>
                )}
                <button
                  data-voice="fs-notify"
                  className="px-3 py-1 bg-[#0f3460] text-gray-200 hover:text-white rounded"
                >
                  {tx("Customer ko batayein?")}
                </button>
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
