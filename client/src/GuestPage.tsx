import React, { useEffect, useState, useRef } from 'react';
import { RecognizerAdapter } from '../voice/recognizer.js';
import { Speaker } from '../voice/speaker.js';
import '../src/index.css';

interface LoadError {
  type: 'not_found' | 'expired' | 'offline';
  title: string;
  message: string;
}

interface SaveError {
  message: string;
  code?: string;
}

export const GuestPage: React.FC = () => {
  const token = (window as any).GUEST_TOKEN || window.location.pathname.split('/c/')[1] || '';
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<LoadError | null>(null);
  const [saveError, setSaveError] = useState<SaveError | null>(null);
  const [status, setStatus] = useState<string>('idle');
  const [customerDecision, setCustomerDecision] = useState<string | null>(null);
  const [pendingDecision, setPendingDecision] = useState<'haan' | 'nahi' | null>(null);
  const [transcript, setTranscript] = useState<string>('');
  const [savedAudioSha, setSavedAudioSha] = useState<string | null>(null);
  const [hasAudio, setHasAudio] = useState<boolean>(false);
  const [micUnavailable, setMicUnavailable] = useState<boolean>(false);

  const recognizerRef = useRef<RecognizerAdapter | null>(null);
  const speakerRef = useRef<Speaker | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  const loadCommitment = () => {
    if (!token) {
      setLoadError({
        type: 'not_found',
        title: 'Link nahi mila',
        message: 'Malik se naya link maangiye.',
      });
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError(null);

    fetch(`/api/guest/${token}`)
      .then(async (r) => {
        const json = await r.json().catch(() => null);
        if (!r.ok) {
          if (r.status === 410 || json?.code === 'TOKEN_EXPIRED') {
            throw { type: 'expired', title: 'Link purana ho gaya', message: 'Malik se naya link maangiye.' };
          }
          if (r.status === 404 || json?.code === 'TOKEN_NOT_FOUND') {
            throw { type: 'not_found', title: 'Link nahi mila', message: 'Malik se naya link maangiye.' };
          }
          throw { type: 'offline', title: 'Link load nahi hua', message: json?.message || 'Malik se naya link maangiye.' };
        }
        return json;
      })
      .then((res) => {
        setData(res.data);
        if (res.data?.status === 'acknowledged') {
          setCustomerDecision('haan');
        } else if (res.data?.status === 'disputed') {
          setCustomerDecision('nahi');
        }
        setLoading(false);
      })
      .catch((err: any) => {
        setLoadError({
          type: err?.type || 'offline',
          title: err?.title || 'Link load nahi hua',
          message: err?.message || 'Internet connection check karein ya malik se naya link maangiye.',
        });
        setLoading(false);
      });
  };

  useEffect(() => {
    loadCommitment();
    speakerRef.current = new Speaker('hi-IN');

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, [token]);

  const startVoiceInteraction = async () => {
    setStatus('speaking_summary');
    setSaveError(null);
    const cust = data?.customer_name || 'Grahak';
    const total = data?.total_amount || 0;
    const advance = data?.advance_paid || 0;
    const balance = data?.balance || 0;
    const delivery = data?.delivery_date ? `Delivery ${data.delivery_date} ko hai.` : '';

    const summaryText = `Namaste ${cust} ji. Aapka total bill ${total} rupaye hai. Advance ${advance} rupaye jama hai. Baaqi ${balance} rupaye hain. ${delivery} Kya yeh sahi hai? Boliye Haan ya Nahi.`;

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
        setMicUnavailable(false);
      } else {
        setMicUnavailable(true);
      }
    } catch (e) {
      console.warn('Microphone stream setup error (denied or unsupported):', e);
      setMicUnavailable(true);
    }

    speakerRef.current?.speak(summaryText).then(() => {
      setStatus((prev) => (prev === 'speaking_summary' ? 'listening' : prev));
      try {
        recognizerRef.current = new RecognizerAdapter({
          onInterim: (text) => setTranscript(text),
          onFinal: (text) => {
            setTranscript(text);
            handleCustomerReply(text);
          },
        });
        recognizerRef.current.start('hi-IN');
      } catch (err) {
        console.warn('Speech recognition not available:', err);
      }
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

  const sendDecision = async (decision: 'haan' | 'nahi', isRetry = false) => {
    setPendingDecision(decision);
    setStatus('submitting');
    setSaveError(null);
    speakerRef.current?.stop();

    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      try {
        mediaRecorderRef.current.stop();
      } catch (e) {}
    }

    // Delay for audio buffer finalization
    await new Promise((r) => setTimeout(r, 120));

    let audioBlob: Blob | null = null;
    if (audioChunksRef.current.length > 0) {
      try {
        audioBlob = new Blob(audioChunksRef.current, {
          type: audioChunksRef.current[0].type || 'audio/webm',
        });
      } catch (e) {
        console.warn('Audio blob assembly failed:', e);
      }
    }

    // Build FormData payload (multipart)
    const formData = new FormData();
    formData.append('decision', decision);
    formData.append('note', `Customer reply: ${transcript || (decision === 'haan' ? 'Haan sahi hai' : 'Nahi galat hai')}`);

    if (audioBlob && audioBlob.size > 0) {
      if (audioBlob.size > 5 * 1024 * 1024) {
        setSaveError({
          code: 'AUDIO_TOO_LARGE',
          message: 'Audio bahut lamba hai (5 MB se zyada). Sirf jawab save kiya ja raha hai.',
        });
      } else {
        formData.append('audio', audioBlob, 'response.webm');
      }
    }

    try {
      const resp = await fetch(`/api/guest/${token}/respond`, {
        method: 'POST',
        body: formData,
      });

      const res = await resp.json().catch(() => null);

      if (!resp.ok) {
        // If audio was rejected or 413, retry once without audio
        if ((resp.status === 413 || res?.code === 'AUDIO_TOO_LARGE') && !isRetry && audioBlob) {
          console.warn('Audio upload was rejected, retrying without audio attachment...');
          audioChunksRef.current = [];
          return sendDecision(decision, true);
        }

        throw new Error(res?.message || 'Jawab save nahi ho paya. Kripya phir koshish karein.');
      }

      console.log('[GuestPage] Decision saved successfully:', res);
      setCustomerDecision(decision);
      setPendingDecision(null);
      if (res.audio_sha256) setSavedAudioSha(res.audio_sha256);
      setHasAudio(Boolean(res.has_audio));
      setStatus('done');

      const reply =
        decision === 'haan'
          ? 'Dhanyawaad! Aapki pushti record mein darj ho gayi hai.'
          : 'Dhanyawaad! Aapka apekshit vivaran note kar liya gaya hai.';
      speakerRef.current?.speak(reply);
    } catch (err: any) {
      console.error('[GuestPage] Error saving decision:', err);
      setStatus('error');
      setSaveError({
        message: err.message || 'Jawab save nahi ho paya. Phir koshish karein.',
      });
    }
  };

  // 1. Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-[#1a1a2e] text-white flex items-center justify-center p-4">
        <div className="text-center space-y-2">
          <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-gray-400 font-mono">Order details load ho rahe hain...</p>
        </div>
      </div>
    );
  }

  // 2. Fatal Load Error (Token not found or expired)
  if (loadError || !data) {
    return (
      <div className="min-h-screen bg-[#1a1a2e] text-white flex flex-col items-center justify-center p-6 text-center">
        <div className="w-full max-w-md bg-[#16213e] border border-amber-500/40 rounded-2xl p-8 shadow-2xl space-y-4">
          <span className="text-3xl">⚠️</span>
          <h2 className="text-xl font-bold text-white tracking-wide">
            {loadError?.title || 'Link nahi mila'}
          </h2>
          <p className="text-sm text-gray-300">
            {loadError?.message || 'Malik se naya link maangiye.'}
          </p>
          {loadError?.type === 'offline' && (
            <button
              onClick={loadCommitment}
              data-voice="guest-retry"
              className="mt-4 px-4 py-2 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold rounded-lg transition"
            >
              Phir koshish karein
            </button>
          )}
        </div>
      </div>
    );
  }

  // 3. Main Guest Interface (Always displays Order Summary first)
  return (
    <div className="min-h-screen bg-[#1a1a2e] text-[#e8e8e8] flex flex-col items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md bg-[#16213e] border border-[#0f3460] rounded-2xl p-6 shadow-2xl space-y-6">
        {/* Header */}
        <div className="text-center border-b border-[#0f3460] pb-4">
          <span className="text-xs uppercase tracking-wider text-gray-400 font-mono">Zubaan Customer Link</span>
          <h1 className="text-2xl font-bold text-white mt-1">{data.customer_name}</h1>
        </div>

        {/* Order Details (Always visible) */}
        <div className="bg-[#1a1a2e] p-4 rounded-xl border border-[#0f3460] space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-400">Item:</span>
            <span className="font-semibold text-white">{data.item || 'Order'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Kul Rakam (Total):</span>
            <span className="font-bold text-white">₹{data.total_amount}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Advance Jama:</span>
            <span className="font-bold text-emerald-400">₹{data.advance_paid}</span>
          </div>
          <div className="flex justify-between text-base pt-2 border-t border-[#0f3460]">
            <span className="text-gray-300 font-medium">Baaqi (Balance):</span>
            <span className="font-black text-amber-400">₹{data.balance}</span>
          </div>
          {data.delivery_date && (
            <div className="flex justify-between text-xs text-gray-400 pt-1">
              <span>Delivery / Due Date:</span>
              <span className="font-mono text-gray-200">{data.delivery_date}</span>
            </div>
          )}
        </div>

        {/* Save Error Banner (In-place, never replaces order summary, never shows "Invalid") */}
        {saveError && (
          <div className="p-4 bg-red-950/60 border border-red-500/50 rounded-xl space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-red-400 font-bold text-sm">Jawab save nahi ho paya</span>
            </div>
            <p className="text-xs text-red-200">{saveError.message}</p>
            {pendingDecision && (
              <button
                onClick={() => sendDecision(pendingDecision, true)}
                data-voice="guest-retry"
                className="mt-2 px-3 py-1.5 bg-red-800 hover:bg-red-700 text-white text-xs font-semibold rounded-lg transition flex items-center gap-1.5"
              >
                🔄 Phir koshish karein
              </button>
            )}
          </div>
        )}

        {/* Existing Response Notice */}
        {customerDecision && status !== 'done' && (
          <div className="p-3 bg-zinc-900 border border-zinc-700 rounded-lg text-xs text-zinc-300 flex items-center justify-between">
            <span>Aapka pehle ka jawab: <strong className="text-white">{customerDecision === 'haan' ? 'Haan (Sahi hai)' : 'Nahi (Galat hai)'}</strong></span>
            <span className="text-[10px] text-gray-400">Badalna ho to dubara chun sakte hain</span>
          </div>
        )}

        {/* Consent / Info Notice */}
        <div className="p-3 bg-blue-950/40 border border-blue-800/40 rounded-lg text-xs text-blue-300 flex items-center space-x-2">
          <span>ℹ️</span>
          <span>Aapki awaaz ya pushti is record mein darj hogi (tamper-evident).</span>
        </div>

        {/* Mic unavailable warning (Mic denied in incognito) */}
        {micUnavailable && (
          <div className="p-2 bg-amber-950/40 border border-amber-800/40 rounded text-[11px] text-amber-300">
            Microphone ki anumati nahi mili. Aap neeche diye gaye button se seedha jawab de sakte hain.
          </div>
        )}

        {/* Voice control start button */}
        {status === 'idle' && (
          <button
            onClick={startVoiceInteraction}
            data-voice="guest-voice-start"
            className="w-full py-3.5 rounded-xl bg-[#e94560] hover:bg-[#d63447] text-white font-bold text-sm shadow-lg transition flex items-center justify-center gap-2"
          >
            <span>🎙️</span>
            <span>Awaaz se Sunein aur Jawab Dein</span>
          </button>
        )}

        {status === 'speaking_summary' && (
          <div className="p-3 bg-[#1a1a2e] border border-[#0f3460] rounded-xl text-center text-xs text-[#e94560] animate-pulse">
            Summary bol rahe hain... Kripya sunein.
          </div>
        )}

        {status === 'listening' && (
          <div className="p-3 bg-[#1a1a2e] border border-emerald-500/40 rounded-xl text-center space-y-1.5">
            <div className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping mr-2" />
            <span className="text-xs text-emerald-300 font-bold">Aapki awaaz sun rahe hain...</span>
            <p className="text-[11px] text-gray-400">Boliye: "Haan" (Sahi hai) ya "Nahi" (Galat hai)</p>
            {transcript && <p className="text-xs text-amber-300 italic">"{transcript}"</p>}
          </div>
        )}

        {status === 'submitting' && (
          <div className="p-3 bg-[#1a1a2e] rounded-xl text-center text-xs text-gray-400 animate-pulse">
            Jawab darj ho raha hai...
          </div>
        )}

        {/* Decision buttons (Always accessible without mic) */}
        {status !== 'done' && (
          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              onClick={() => sendDecision('haan')}
              disabled={status === 'submitting'}
              data-voice="confirm-yes"
              className="py-3 bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 text-white font-bold text-sm rounded-xl shadow transition"
            >
              Haan, sahi hai
            </button>
            <button
              onClick={() => sendDecision('nahi')}
              disabled={status === 'submitting'}
              data-voice="confirm-no"
              className="py-3 bg-rose-700 hover:bg-rose-600 disabled:opacity-50 text-white font-bold text-sm rounded-xl shadow transition"
            >
              Nahi, galat hai
            </button>
          </div>
        )}

        {/* Done / Success State */}
        {status === 'done' && (
          <div className="p-5 rounded-xl bg-emerald-950/40 border border-emerald-500/50 text-center space-y-2">
            <div className="text-2xl">✓</div>
            <h3 className="text-emerald-400 font-bold text-base">
              {customerDecision === 'haan' ? 'Pushti Darj Ho Gayi' : 'Apekshit Vivaran Note Kar Liya Gaya'}
            </h3>
            <p className="text-xs text-gray-300">
              {customerDecision === 'haan'
                ? 'Status: Dono ne maana (Customer ne maana)'
                : 'Status: Vivaad (Customer ne mana kiya)'}
            </p>
            {!hasAudio && (
              <p className="text-[11px] text-zinc-400 bg-zinc-900/60 py-1 px-2 rounded inline-block">
                Awaaz save nahi hui (Bina audio clip ke jawab save hua)
              </p>
            )}
            {savedAudioSha && (
              <p className="text-[10px] font-mono text-emerald-300 mt-2 bg-emerald-900/40 py-1 px-2 rounded">
                Audit Hash: {savedAudioSha.slice(0, 16)}...
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
