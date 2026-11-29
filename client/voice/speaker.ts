// Text-to-speech speaker using window.speechSynthesis
import { numberToHindiWords } from '@zubaan/shared';

export class Speaker {
  private lang = 'hi-IN';
  private isSpeaking = false;
  private onStartCallback?: () => void;
  private onEndCallback?: () => void;

  constructor(lang = 'hi-IN') {
    this.lang = lang;
  }

  public setLang(lang: string) {
    this.lang = lang;
  }

  public setCallbacks(onStart?: () => void, onEnd?: () => void) {
    this.onStartCallback = onStart;
    this.onEndCallback = onEnd;
  }

  public speak(text: string): Promise<void> {
    return new Promise((resolve) => {
      if (!('speechSynthesis' in window)) {
        console.warn('speechSynthesis not supported.');
        resolve();
        return;
      }

      // Barge-in: cancel any current speech
      window.speechSynthesis.cancel();

      // Transform numbers in text to Hindi words if lang is hi-IN
      let processed = text;
      if (this.lang.startsWith('hi')) {
        processed = processed.replace(/\b\d+\b/g, (match) => {
          return numberToHindiWords(parseInt(match, 10));
        });
      }

      const utterance = new SpeechSynthesisUtterance(processed);
      utterance.lang = this.lang;
      utterance.rate = 1.0;

      // Try finding voice matching current language
      const voices = window.speechSynthesis.getVoices();
      const matched = voices.find((v) => v.lang.startsWith(this.lang.slice(0, 2)));
      if (matched) utterance.voice = matched;

      const timer = setTimeout(() => {
        this.isSpeaking = false;
        resolve();
      }, 3000);

      utterance.onstart = () => {
        this.isSpeaking = true;
        if (this.onStartCallback) this.onStartCallback();
      };

      utterance.onend = () => {
        clearTimeout(timer);
        this.isSpeaking = false;
        if (this.onEndCallback) {
          // Pause recognition and resume 250ms after speech ends per spec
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
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      this.isSpeaking = false;
      if (this.onEndCallback) this.onEndCallback();
    }
  }

  public isBusy() {
    return this.isSpeaking;
  }
}
