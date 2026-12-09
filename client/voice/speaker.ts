// Text-to-speech speaker using window.speechSynthesis with voice detection and fallback banner
import { numberToWords } from '@zubaan/shared';

export interface VoiceCheckResult {
  code: string;
  name: string;
  hasVoice: boolean;
  voiceName?: string;
}

export function getDeviceVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  return window.speechSynthesis.getVoices();
}

export function findVoiceForLanguage(lang: string): SpeechSynthesisVoice | undefined {
  const voices = getDeviceVoices();
  const prefix = lang.slice(0, 2).toLowerCase();
  const full = lang.toLowerCase();
  return (
    voices.find((v) => v.lang.toLowerCase() === full || v.lang.toLowerCase().replace('_', '-') === full) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(prefix))
  );
}

export function checkSupportedVoices(): VoiceCheckResult[] {
  const targets = [
    { code: 'hi-IN', name: 'Hindi (हिन्दी)' },
    { code: 'kn-IN', name: 'Kannada (ಕನ್ನಡ)' },
    { code: 'mr-IN', name: 'Marathi (मराठी)' },
    { code: 'en-IN', name: 'English (Indian)' },
  ];
  return targets.map((t) => {
    const v = findVoiceForLanguage(t.code);
    return {
      code: t.code,
      name: t.name,
      hasVoice: Boolean(v),
      voiceName: v ? `${v.name} (${v.lang})` : undefined,
    };
  });
}

export class Speaker {
  private lang = 'hi-IN';
  private isSpeaking = false;
  private onStartCallback?: () => void;
  private onEndCallback?: () => void;
  private onNoVoiceCallback?: (lang: string, text: string) => void;

  constructor(lang = 'hi-IN') {
    this.lang = lang;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = () => {
        // Trigger voice list update
      };
    }
  }

  public setLang(lang: string) {
    this.lang = lang;
  }

  public getLang() {
    return this.lang;
  }

  public setCallbacks(
    onStart?: () => void,
    onEnd?: () => void,
    onNoVoice?: (lang: string, text: string) => void
  ) {
    this.onStartCallback = onStart;
    this.onEndCallback = onEnd;
    this.onNoVoiceCallback = onNoVoice;
  }

  public async speak(text: string): Promise<void> {
    // Test hook: tests set window.__zubaanSpokenLog = [] to capture every spoken line.
    if (typeof window !== 'undefined') (window as any).__zubaanSpokenLog?.push(text);
    return new Promise(async (resolve) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        console.warn('speechSynthesis not supported.');
        resolve();
        return;
      }

      // Barge-in: cancel any current speech
      window.speechSynthesis.cancel();

      // Transform numbers in text to language-specific words
      let processed = text;
      processed = processed.replace(/\b\d+\b/g, (match) => {
        return numberToWords(parseInt(match, 10), this.lang);
      });

      // Try finding voice matching current language
      const matched = findVoiceForLanguage(this.lang);

      if (!matched) {
        // Check whether a server TTS endpoint exists
        let serverTtsPlayed = false;
        try {
          const ttsRes = await fetch('/api/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: processed, lang: this.lang }),
          });
          if (ttsRes.ok) {
            const blob = await ttsRes.blob();
            const audioUrl = URL.createObjectURL(blob);
            const audio = new Audio(audioUrl);
            this.isSpeaking = true;
            if (this.onStartCallback) this.onStartCallback();
            audio.onended = () => {
              this.isSpeaking = false;
              if (this.onEndCallback) setTimeout(() => this.onEndCallback!(), 250);
              resolve();
            };
            audio.onerror = () => {
              this.isSpeaking = false;
              if (this.onEndCallback) this.onEndCallback();
              resolve();
            };
            await audio.play();
            serverTtsPlayed = true;
            return;
          }
        } catch {
          // No server TTS available
        }

        if (!serverTtsPlayed) {
          // DO NOT fall back to Hindi silently.
          // Display the reply clearly as a large on-screen text banner and speak nothing.
          console.warn(`No voice on device for ${this.lang}, displaying text banner.`);
          if (this.onNoVoiceCallback) {
            this.onNoVoiceCallback(this.lang, processed);
          }
          if (this.onEndCallback) {
            setTimeout(() => this.onEndCallback!(), 250);
          }
          resolve();
          return;
        }
      }

      const utterance = new SpeechSynthesisUtterance(processed);
      utterance.lang = this.lang;
      utterance.rate = 1.0;
      utterance.voice = matched || null;

      const timer = setTimeout(() => {
        this.isSpeaking = false;
        resolve();
      }, 4000);

      utterance.onstart = () => {
        this.isSpeaking = true;
        if (this.onStartCallback) this.onStartCallback();
      };

      utterance.onend = () => {
        clearTimeout(timer);
        this.isSpeaking = false;
        if (this.onEndCallback) {
          setTimeout(() => {
            this.onEndCallback!();
          }, 250);
        }
        resolve();
      };

      utterance.onerror = () => {
        clearTimeout(timer);
        this.isSpeaking = false;
        if (this.onEndCallback) this.onEndCallback();
        resolve();
      };

      window.speechSynthesis.speak(utterance);
    });
  }

  public stop() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      this.isSpeaking = false;
      if (this.onEndCallback) this.onEndCallback();
    }
  }

  public isBusy() {
    return this.isSpeaking;
  }
}
