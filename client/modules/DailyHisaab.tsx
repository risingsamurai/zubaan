import React, { useCallback, useEffect, useState } from 'react';
import { useDataChanged } from '../voice/dataChanged.js';

export const DailyHisaab: React.FC = () => {
  const [commitments, setCommitments] = useState<any[]>([]);

  const refresh = useCallback(() => {
    fetch('/api/commitments').then((r) => r.json()).then(setCommitments).catch(() => {});
  }, []);
  useEffect(() => { refresh(); }, [refresh]);
  useDataChanged(refresh);

  const totalCollected = commitments.reduce((acc, c) => acc + (c.advance_paid || 0), 0);
  const totalBalance = commitments.reduce((acc, c) => acc + (c.balance || 0), 0);
  const totalBooked = commitments.reduce((acc, c) => acc + (c.total_amount || 0), 0);

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="bg-[#16213e] border border-[#0f3460] p-4 rounded-xl">
        <h2 className="text-lg font-bold text-white">Daily Hisaab (Aaj Ka Hisaab)</h2>
        <p className="text-xs text-gray-400 mt-1">
          Kewal real data records se ganana kiya gaya hisaab.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#16213e] border border-[#0f3460] p-4 rounded-xl">
          <span className="text-xs text-gray-400 uppercase">Jama Raashi (Advance Collected)</span>
          <h3 className="text-3xl font-black text-green-400 mt-1">₹{totalCollected}</h3>
        </div>

        <div className="bg-[#16213e] border border-[#0f3460] p-4 rounded-xl">
          <span className="text-xs text-gray-400 uppercase">Baaqi Raashi (Outstanding)</span>
          <h3 className="text-3xl font-black text-amber-400 mt-1">₹{totalBalance}</h3>
        </div>

        <div className="bg-[#16213e] border border-[#0f3460] p-4 rounded-xl">
          <span className="text-xs text-gray-400 uppercase">Total Business Booked</span>
          <h3 className="text-3xl font-black text-white mt-1">₹{totalBooked}</h3>
        </div>
      </div>
    </div>
  );
};
