import { describe, it, expect } from 'vitest';
import { detectLineLang, formatLangTag } from './langTag';

describe('langTag', () => {
  it('one tag string for header, pill and top bar', () => {
    expect(formatLangTag({ input: 'hi', reply: 'en', screen: 'kn' })).toBe('HI → EN · KN');
  });
  it('English is never tagged HI, even when the input language is Hindi', () => {
    expect(detectLineLang('Open the promise ledger', 'hi')).toBe('en');
    expect(detectLineLang('show me pending orders', 'hi')).toBe('en');
  });
  it('Hinglish in Latin letters stays Hindi', () => {
    expect(detectLineLang('Ramesh ka order dikhao', 'en')).toBe('hi');
    expect(detectLineLang('haan', 'hi')).toBe('hi');
    expect(detectLineLang('ChainMind kholo', 'en')).toBe('hi');
    expect(detectLineLang('Settings khol rahi hoon', 'en')).toBe('hi');
    expect(detectLineLang('what do I do with me', 'hi')).toBe('en');
  });
  it('script decides: Devanagari, Kannada, Tamil', () => {
    expect(detectLineLang('रमेश का ऑर्डर दिखाओ', 'en')).toBe('hi');
    expect(detectLineLang('रमेशचा ऑर्डर दाखवा', 'mr')).toBe('mr');
    expect(detectLineLang('ರಮೇಶ್ ಆರ್ಡರ್ ತೋರಿಸು', 'hi')).toBe('kn');
    expect(detectLineLang('ஆர்டர் காட்டு', 'hi')).toBe('ta');
  });
  it('empty line falls back', () => {
    expect(detectLineLang('', 'kn')).toBe('kn');
    expect(detectLineLang('5000', 'kn')).toBe('kn');
  });
});
