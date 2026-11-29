import React from 'react';

export interface ProposalData {
  id: number;
  kind: string;
  payload: Record<string, any>;
  readback_text: string;
  expires_at: string;
}

interface ProposedActionProps {
  proposal: ProposalData | null;
  onConfirm: () => void;
  onReject: () => void;
}

export const ProposedAction: React.FC<ProposedActionProps> = ({
  proposal,
  onConfirm,
  onReject,
}) => {
  if (!proposal) {
    return (
      <aside className="w-80 border-l border-[#0f3460] bg-[#16213e] p-4 hidden lg:flex flex-col justify-center items-center text-center">
        <p className="text-sm text-gray-400">Koi action pending nahi hai.</p>
        <p className="text-xs text-gray-500 mt-2">Boliye: "Sharma ji, 2000 ka, 1000 advance"</p>
      </aside>
    );
  }

  const { payload, readback_text } = proposal;
  const isOrder = proposal.kind === 'order.new';
  const isPayment = proposal.kind === 'order.payment';

  return (
    <aside className="w-80 border-l border-[#0f3460] bg-[#16213e] p-4 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between pb-3 border-b border-[#0f3460]">
          <span className="text-xs uppercase font-bold tracking-wider text-[#e94560]">
            Proposed Action
          </span>
          <span className="text-xs px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
            Pending Confirm
          </span>
        </div>

        {/* Giant digits display per spec */}
        <div className="my-6 text-center">
          {isOrder && payload.total_amount != null && (
            <div>
              <p className="text-xs text-gray-400 uppercase">Total Amount</p>
              <h2 className="text-4xl font-black text-white mt-1">₹{payload.total_amount}</h2>
              {payload.advance_paid != null && (
                <div className="flex justify-around mt-3 text-sm">
                  <div>
                    <span className="text-xs text-gray-400 block">Advance</span>
                    <span className="text-green-400 font-semibold">₹{payload.advance_paid}</span>
                  </div>
                  <div>
                    <span className="text-xs text-gray-400 block">Balance</span>
                    <span className="text-amber-400 font-semibold">₹{payload.balance}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {isPayment && (
            <div>
              <p className="text-xs text-gray-400 uppercase">Payment</p>
              <h2 className="text-4xl font-black text-green-400 mt-1">₹{payload.amount}</h2>
            </div>
          )}

          {!isOrder && !isPayment && (
            <h3 className="text-xl font-bold text-white mt-2">
              {payload.customer_name || 'Action'}
            </h3>
          )}
        </div>

        {/* Readback spoken text */}
        <div className="p-3 bg-[#1a1a2e] rounded-lg border border-[#0f3460] text-sm text-gray-200">
          <p className="text-xs text-gray-400 mb-1">Prompt:</p>
          <p className="font-medium italic">"{readback_text}"</p>
        </div>
      </div>

      {/* Voice or secondary button confirmation */}
      <div className="mt-6 space-y-2">
        <p className="text-xs text-center text-gray-400 mb-1">
          Boliye <span className="text-white font-bold">"Haan"</span> ya{' '}
          <span className="text-white font-bold">"Nahi"</span>
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={onConfirm}
            data-voice="confirm-yes"
            className="py-2.5 px-4 rounded-lg bg-[#2ecc71] hover:bg-[#27ae60] text-white font-bold text-sm shadow transition"
          >
            Haan (Confirm)
          </button>
          <button
            onClick={onReject}
            data-voice="confirm-no"
            className="py-2.5 px-4 rounded-lg bg-[#e74c3c] hover:bg-[#c0392b] text-white font-bold text-sm shadow transition"
          >
            Nahi (Cancel)
          </button>
        </div>
      </div>
    </aside>
  );
};
