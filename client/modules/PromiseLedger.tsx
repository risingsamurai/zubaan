import React, { useEffect, useState } from 'react';

export const PromiseLedger: React.FC = () => {
  const [commitments, setCommitments] = useState<any[]>([]);
  const [selectedCommitment, setSelectedCommitment] = useState<any | null>(null);
  const [events, setEvents] = useState<any[]>([]);
  const [verifyResult, setVerifyResult] = useState<any | null>(null);

  const fetchCommitments = () => {
    fetch('/api/commitments')
      .then((r) => r.json())
      .then((data) => setCommitments(data || []))
      .catch(() => {});
  };

  useEffect(() => {
    fetchCommitments();
  }, []);

  const openHistory = (c: any) => {
    setSelectedCommitment(c);
    setVerifyResult(null);
    fetch(`/api/commitments/${c.id}/events`)
      .then((r) => r.json())
      .then((evs) => setEvents(evs || []));
  };

  const verifyLedger = (id: number) => {
    fetch(`/api/commitments/${id}/verify`)
      .then((r) => r.json())
      .then((res) => setVerifyResult(res));
  };

  const statusLabel = (status: string) => {
    switch (status) {
      case 'private_note':
        return { label: 'Sirf aapka note', color: 'bg-gray-600' };
      case 'shared':
        return { label: 'Bheja gaya, jawab nahi', color: 'bg-blue-600' };
      case 'acknowledged':
        return { label: 'Dono ne maana', color: 'bg-green-600' };
      case 'disputed':
        return { label: 'Vivaad: do versions', color: 'bg-red-600' };
      default:
        return { label: status, color: 'bg-gray-600' };
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Voice command hints bar */}
      <div className="bg-[#16213e] border border-[#0f3460] p-3 rounded-xl flex items-center justify-between text-xs text-gray-300">
        <span className="font-semibold text-[#e94560]">Bolo (Voice commands):</span>
        <span>"Sharma ji 2000 ka, 1000 advance"</span>
        <span>"Sharma ji ne 500 aur diye"</span>
        <span>"Sharma ji ka delivery Friday kar do"</span>
      </div>

      <div className="bg-[#16213e] border border-[#0f3460] rounded-xl overflow-hidden">
        <div className="p-4 border-b border-[#0f3460] flex justify-between items-center">
          <h2 className="text-lg font-bold text-white">Promise Ledger</h2>
          <span className="text-xs text-gray-400">Total: {commitments.length} records</span>
        </div>

        <table className="w-full text-left text-sm text-gray-300">
          <thead className="bg-[#1a1a2e] text-xs text-gray-400 uppercase border-b border-[#0f3460]">
            <tr>
              <th className="p-3">Customer</th>
              <th className="p-3">Item</th>
              <th className="p-3">Total</th>
              <th className="p-3">Advance</th>
              <th className="p-3">Baaqi</th>
              <th className="p-3">Status</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#0f3460]">
            {commitments.map((c) => {
              const s = statusLabel(c.status);
              return (
                <tr key={c.id} className="hover:bg-[#1a1a2e]/50 transition">
                  <td className="p-3 font-semibold text-white">{c.customer_name}</td>
                  <td className="p-3 text-gray-400">{c.item || 'Order'}</td>
                  <td className="p-3 font-medium text-white">₹{c.total_amount}</td>
                  <td className="p-3 text-green-400">₹{c.advance_paid}</td>
                  <td className="p-3 text-amber-400 font-bold">₹{c.balance}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded text-xs text-white ${s.color}`}>
                      {s.label}
                    </span>
                  </td>
                  <td className="p-3">
                    <button
                      onClick={() => openHistory(c)}
                      data-voice="pl-open-row"
                      className="text-xs px-2.5 py-1 rounded bg-[#0f3460] text-gray-200 hover:text-white"
                    >
                      History & Verify
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* History & Verification Panel */}
      {selectedCommitment && (
        <div className="bg-[#16213e] border border-[#0f3460] rounded-xl p-5 space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-[#0f3460]">
            <h3 className="font-bold text-white text-base">
              History & Tamper-Evident Hash Chain: {selectedCommitment.customer_name}
            </h3>
            <div className="flex gap-2">
              <button
                onClick={() => verifyLedger(selectedCommitment.id)}
                data-voice="pl-verify"
                className="px-3 py-1 bg-[#2ecc71] hover:bg-[#27ae60] text-white text-xs font-bold rounded"
              >
                Verify Hash Chain
              </button>
              <button
                onClick={() => setSelectedCommitment(null)}
                data-voice="pl-close"
                className="text-gray-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>
          </div>

          {verifyResult && (
            <div
              className={`p-3 rounded-lg text-xs font-mono ${
                verifyResult.valid
                  ? 'bg-green-900/40 border border-green-500/50 text-green-300'
                  : 'bg-red-900/40 border border-red-500/50 text-red-300'
              }`}
            >
              {verifyResult.valid
                ? '✓ Valid: Tamper-evident record intact. All SHA-256 hashes match.'
                : `✗ Tampering detected! Chain broken at version ${verifyResult.brokenAtVersion}.`}
            </div>
          )}

          <div className="space-y-3">
            {events.map((ev) => (
              <div key={ev.id} className="p-3 bg-[#1a1a2e] border border-[#0f3460] rounded-lg text-xs space-y-1">
                <div className="flex justify-between items-center text-gray-400">
                  <span className="font-bold text-white uppercase tracking-wider">
                    v{ev.version} • {ev.type} by {ev.actor}
                  </span>
                  <span>{new Date(ev.created_at).toLocaleString('en-IN')}</span>
                </div>
                <div className="font-mono text-gray-300 text-[11px] overflow-x-auto bg-[#16213e] p-2 rounded">
                  {ev.payload_json}
                </div>
                <div className="flex justify-between text-[10px] text-gray-500 font-mono pt-1">
                  <span>Prev: {ev.prev_hash.slice(0, 16)}...</span>
                  <span className="text-[#e94560] font-bold">Hash: {ev.hash.slice(0, 16)}...</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
