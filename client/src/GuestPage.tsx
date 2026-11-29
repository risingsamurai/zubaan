import React, { useEffect, useState, useRef } from 'react';
import ReactDOM from 'react-dom/client';
import { RecognizerAdapter } from '../voice/recognizer.js';
import { Speaker } from '../voice/speaker.js';
import '../src/index.css';

export const GuestPage: React.FC = () => {
  const token = (window as any).GUEST_TOKEN || window.location.pathname.split('/c/')[1] || '';
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string>('idle');
  const [customerDecision, setCustomerDecision] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<string>('');
  const [savedAudioSha, setSavedAudioSha] = useState<string | null>(null);

  console.log('[GuestPage Render] status:', status, 'customerDecision:', customerDecision);

  const recognizerRef = useRef<RecognizerAdapter | null>(null);
  const speakerRef = useRef<Speaker | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (!token) {
      setError('Invalid link. Record not found.');
      setLoading(false);
      return;
    }

    fetch(`/api/guest/${token}`)
      .then((r) => {
        if (!r.ok) throw new Error('Not found');
        return r.json();
      })
      .then((res) => {
        setData(res.data);
        setLoading(false);
      })
      .catch(() => {
        setError('Yeh link valid nahi hai ya record exist nahi karta.');
        setLoading(false);
      });

    speakerRef.current = new Speaker('hi-IN');

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, [token]);

  const startVoiceInteraction = async () => {
    setStatus('speaking_summary');
    const cust = data?.customer_name || 'Grahak';
    const total = data?.total_amount || 0;
    const advance = data?.advance_paid || 0;
    const balance = data?.balance || 0;
    const delivery = data?.delivery_date ? `Delivery ${data.delivery_date} ko hai.` : '';

    const summaryText = `Namaste ${cust} ji. Aapka total bill ${total} rupaye hai. Advance ${advance} rupaye jama hai. Baaqi ${balance} rupaye hain. ${delivery} Aapki awaaz is record mein save hogi. Kya yeh sahi hai? Boliye Haan ya Nahi.`;

    try {
      if (navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        const mr = new MediaRecorder(stream);
        audioChunksRef.current = [];
        mr.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) audioChunksRef.current.push(e.data);
        };
        mr.start(100);
        mediaRecorderRef.current = mr;
      }
    } catch (e) {
      console.warn('Microphone stream setup error:', e);
    }

    speakerRef.current?.speak(summaryText).then(() => {
      setStatus((prev) => (prev === 'speaking_summary' ? 'listening' : prev));
      recognizerRef.current = new RecognizerAdapter({
        onInterim: (text) => setTranscript(text),
        onFinal: (text) => {
          setTranscript(text);
          handleCustomerReply(text);
        },
      });
      recognizerRef.current.start('hi-IN');
    });
  };

  const handleCustomerReply = (text: string) => {
    const lower = text.toLowerCase();
    recognizerRef.current?.stop();
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      try {
        mediaRecorderRef.current.stop();
      } catch (e) {}
    }

    if (lower.includes('haan') || lower.includes('yes') || lower.includes('sahi') || lower.includes('theek')) {
      sendDecision('haan');
    } else if (lower.includes('nahi') || lower.includes('no') || lower.includes('galat')) {
      sendDecision('nahi');
    } else {
      setStatus('listening');
      recognizerRef.current?.start('hi-IN');
    }
  };

  const sendDecision = async (decision: 'haan' | 'nahi') => {
    setStatus('submitting');
    speakerRef.current?.stop();
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      try {
        mediaRecorderRef.current.stop();
      } catch (e) {}
    }

    // Small delay to ensure audio dataavailable event has fired
    await new Promise((r) => setTimeout(r, 150));

    let audio_base64 = '';
    let audio_mime = 'audio/webm';
    if (audioChunksRef.current.length > 0) {
      try {
        const blob = new Blob(audioChunksRef.current, { type: audioChunksRef.current[0].type || 'audio/webm' });
        audio_mime = blob.type;
        const reader = new FileReader();
        await new Promise((resolve) => {
          reader.onloadend = resolve;
          reader.readAsDataURL(blob);
        });
        const resStr = (reader.result as string) || '';
        audio_base64 = resStr.includes(',') ? resStr.split(',')[1] : resStr;
      } catch (e) {
        console.warn('Audio serialization failed:', e);
      }
    }

    fetch(`/api/guest/${token}/respond`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        decision,
        note: `Customer reply: ${transcript || (decision === 'haan' ? 'Haan sahi hai' : 'Nahi galat hai')}`,
        audio_base64: audio_base64 || undefined,
        audio_mime,
      }),
    })
      .then((r) => r.json())
      .then((res) => {
        console.log('[GuestPage] Decision saved successfully:', res);
        setCustomerDecision(decision);
        if (res.audio_sha256) setSavedAudioSha(res.audio_sha256);
        setStatus('done');
        const reply =
          decision === 'haan'
            ? 'Dhanyawaad! Aapki pushti record mein darj ho gayi hai.'
            : 'Dhanyawaad! Aapka apekshit vivaran note kar liya gaya hai.';
        speakerRef.current?.speak(reply);
      })
      .catch((err) => {
        console.error('[GuestPage] Error saving decision:', err);
        setError('Response save karne mein error aayi.');
      });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#1a1a2e] text-white flex items-center justify-center">
        <p className="text-sm text-gray-400">Loading commitment details...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#1a1a2e] text-white flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-xl font-bold text-[#e94560]">Link Invalid</h2>
        <p className="text-sm text-gray-400 mt-2">{error || 'Record not found'}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1a1a2e] text-[#e8e8e8] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#16213e] border border-[#0f3460] rounded-2xl p-6 shadow-2xl space-y-6">
        <div className="text-center border-b border-[#0f3460] pb-4">
          <span className="text-xs uppercase tracking-wider text-gray-400">Zubaan Customer Link</span>
          <h1 className="text-2xl font-bold text-white mt-1">{data.customer_name}</h1>
        </div>

        {/* Order Details */}
        <div className="bg-[#1a1a2e] p-4 rounded-xl border border-[#0f3460] space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-400">Item:</span>
            <span className="font-semibold text-white">{data.item || 'Order'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Total:</span>
            <span className="font-bold text-white">₹{data.total_amount}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Advance Paid:</span>
            <span className="font-bold text-green-400">₹{data.advance_paid}</span>
          </div>
          <div className="flex justify-between text-base pt-2 border-t border-[#0f3460]">
            <span className="text-gray-300 font-medium">Baaqi (Balance):</span>
            <span className="font-black text-amber-400">₹{data.balance}</span>
          </div>
          {data.delivery_date && (
            <div className="flex justify-between text-xs text-gray-400 pt-1">
              <span>Delivery Date:</span>
              <span>{data.delivery_date}</span>
            </div>
          )}
        </div>

        {/* Consent Notice */}
        <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg text-xs text-amber-300 flex items-center space-x-2">
          <span>ℹ️</span>
          <span>Aapki awaaz is record mein save hogi (tamper-evident audit).</span>
        </div>

        {/* Voice control start or status */}
        {status === 'idle' && (
          <button
            onClick={startVoiceInteraction}
            data-voice="guest-voice-start"
            className="w-full py-4 rounded-xl bg-[#e94560] hover:bg-[#d63447] text-white font-bold text-base shadow-lg transition flex items-center justify-center gap-2"
          >
            <span>🎙️</span>
            <span>Awaaz se Sunein aur Jawab Dein</span>
          </button>
        )}

        {status === 'speaking_summary' && (
          <div className="p-4 bg-[#1a1a2e] rounded-xl text-center text-sm text-[#e94560] animate-pulse">
            Summary bol rahe hain... Kripya sunein.
          </div>
        )}

        {status === 'listening' && (
          <div className="p-4 bg-[#1a1a2e] rounded-xl text-center space-y-2">
            <div className="inline-block w-3 h-3 rounded-full bg-green-500 animate-ping mr-2" />
            <span className="text-sm text-green-400 font-bold">Aapki awaaz sun rahe hain...</span>
            <p className="text-xs text-gray-400">Boliye: "Haan" (Sahi hai) ya "Nahi" (Galat hai)</p>
            {transcript && <p className="text-xs text-amber-300 italic">"{transcript}"</p>}
          </div>
        )}

        {/* Manual fallback buttons */}
        {status !== 'done' && (
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={() => sendDecision('haan')}
              data-voice="confirm-yes"
              className="py-3 bg-[#2ecc71] hover:bg-[#27ae60] text-white font-bold text-sm rounded-xl shadow"
            >
              Haan (Sahi Hai)
            </button>
            <button
              onClick={() => sendDecision('nahi')}
              data-voice="confirm-no"
              className="py-3 bg-[#e74c3c] hover:bg-[#c0392b] text-white font-bold text-sm rounded-xl shadow"
            >
              Nahi (Galat Hai)
            </button>
          </div>
        )}

        {status === 'done' && (
          <div className="p-4 rounded-xl bg-green-900/30 border border-green-500/50 text-center space-y-2">
            <h3 className="text-green-400 font-bold text-base">
              {customerDecision === 'haan' ? 'Pushti Darj Ho Gayi' : 'Aapka Response Save Ho Gaya'}
            </h3>
            <p className="text-xs text-gray-300">
              {customerDecision === 'haan'
                ? 'Status: Dono ne maana (Acknowledged)'
                : 'Status: Vivaad (Dispute flagged for review)'}
            </p>
            {savedAudioSha && (
              <p className="text-[11px] font-mono text-blue-300 mt-2 bg-blue-900/40 py-1 px-2 rounded">
                SHA-256: {savedAudioSha.slice(0, 16)}...
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
