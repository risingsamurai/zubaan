import React, { useEffect, useRef, useState } from 'react';
import type { SessionState } from '@zubaan/shared';
import { tx } from '@zubaan/shared';

interface VoicePillProps {
  sessionState: SessionState;
  captionText: string;
  onCancel: () => void;
  onConfirm: () => void;
  onCloseSession?: (reason: string) => void;
  audioStream?: MediaStream | null;
  errorMessage?: string | null;
}

export const VoicePill: React.FC<VoicePillProps> = ({
  sessionState,
  captionText,
  onCancel,
  onConfirm,
  onCloseSession,
  audioStream,
  errorMessage,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const lastXClickRef = useRef<number>(0);

  const isVisible = sessionState !== 'IDLE';

  const handleCancelClick = () => {
    const now = Date.now();
    if (now - lastXClickRef.current < 1500) {
      if (onCloseSession) {
        onCloseSession('Pill closed (x pressed twice)');
        return;
      }
    }
    lastXClickRef.current = now;
    onCancel();
  };

  useEffect(() => {
    if (!audioStream || sessionState !== 'LISTENING') {
      analyserRef.current = null;
      return;
    }

    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const source = audioCtx.createMediaStreamSource(audioStream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.8;
      source.connect(analyser);
      analyserRef.current = analyser;
    } catch (e) {
      console.warn('Analyser setup error:', e);
    }
  }, [audioStream, sessionState]);

  useEffect(() => {
    if (!isVisible) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const numBars = 17;
    const barWidth = 2;
    const barGap = 3;
    const dataArray = new Uint8Array(32);

    let phase = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const centerY = canvas.height / 2;

      if (analyserRef.current && sessionState === 'LISTENING') {
        analyserRef.current.getByteFrequencyData(dataArray);
      }

      for (let i = 0; i < numBars; i++) {
        let barHeight = 4;

        if (sessionState === 'LISTENING') {
          if (analyserRef.current) {
            const freqVal = dataArray[i % 16] / 255;
            barHeight = Math.max(3, freqVal * 20);
          } else {
            // Idle ripple
            barHeight = 3 + Math.sin(phase + i * 0.4) * 2;
          }
        } else if (sessionState === 'SPEAKING') {
          // Synthetic wave
          barHeight = 4 + Math.sin(phase * 1.5 + i * 0.5) * 8;
        } else if (sessionState === 'THINKING') {
          // Pulse dots
          barHeight = (i % 5 === Math.floor(phase * 2) % 5) ? 10 : 3;
        }

        const x = i * (barWidth + barGap) + 4;
        const y = centerY - barHeight / 2;

        ctx.fillStyle = sessionState === 'SPEAKING' ? 'rgba(255, 255, 255, 0.6)' : '#FFFFFF';
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, 1);
        ctx.fill();
      }

      phase += 0.08;
      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isVisible, sessionState]);

  // Keyboard navigation shortcuts
  useEffect(() => {
    if (!isVisible) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCancel();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        onConfirm();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isVisible, onCancel, onConfirm]);

  if (!isVisible) return null;

  return (
    <div
      className="fixed z-50 flex flex-col items-center transition-all duration-200"
      style={{
        bottom: 'max(16px, env(safe-area-inset-bottom))',
        left: '50%',
        transform: 'translateX(-50%)',
      }}
    >
      {/* 2.3 Single-line floating caption (max 64 chars) */}
      {(captionText || errorMessage) && (
        <div
          aria-live="polite"
          className="mb-2 text-xs text-[#9A9A9A] tracking-tight truncate max-w-[240px] text-center font-medium select-none"
        >
          {errorMessage ? (
            <span className="text-red-400 flex items-center justify-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block" />
              {errorMessage}
            </span>
          ) : (
            captionText
          )}
        </div>
      )}

      {/* 2.1 Anatomy: 44px dark rounded pill, #161616, border #2A2A2A */}
      <div className="h-[44px] px-2 bg-[#161616] border border-[#2A2A2A] rounded-full shadow-[0_8px_24px_rgba(0,0,0,0.5)] flex items-center space-x-2 select-none">
        {/* Left: 32px circular Cancel button */}
        <button
          onClick={handleCancelClick}
          aria-label={tx("Cancel")}
          data-voice="confirm-no"
          className="w-8 h-8 rounded-full bg-[#3A3A3A] hover:bg-[#4A4A4A] flex items-center justify-center text-white transition focus:outline-none focus:ring-1 focus:ring-white"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Center: Thin white waveform (15-21 bars, 2px wide, 3px gap) */}
        <canvas
          ref={canvasRef}
          width={92}
          height={26}
          className="mx-1"
        />

        {/* Right: 32px circular Confirm button */}
        <button
          onClick={onConfirm}
          aria-label={tx("Confirm")}
          data-voice="confirm-yes"
          className="w-8 h-8 rounded-full bg-[#FFFFFF] hover:bg-[#E5E5E5] flex items-center justify-center text-[#0A0A0A] transition focus:outline-none focus:ring-1 focus:ring-white"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
          </svg>
        </button>
      </div>
    </div>
  );
};
