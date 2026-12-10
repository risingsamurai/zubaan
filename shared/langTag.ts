// One source of truth for the Command Center language tag, and the language of one transcript line.
// Pure: no browser or server imports.

export interface CommandLangs { input: string; reply: string; screen: string }

/** "HI → EN · HI": input → reply · screen. The header, the pill and the top bar all show this string. */
export function formatLangTag(l: CommandLangs): string {
  return `${l.input.toUpperCase()} → ${l.reply.toUpperCase()} · ${l.screen.toUpperCase()}`;
}

const SCRIPTS: Array<[RegExp, string]> = [
  [/[ಀ-೿]/g, 'kn'],
  [/[஀-௿]/g, 'ta'],
  [/[ఀ-౿]/g, 'te'],
  [/[ঀ-৿]/g, 'bn'],
  [/[઀-૿]/g, 'gu'],
  [/[਀-੿]/g, 'pa'],
  [/[ഀ-ൿ]/g, 'ml'],
  [/[଀-୿]/g, 'or'],
  [/[؀-ۿ]/g, 'ur'],
];
const DEVANAGARI_LANGS = new Set(['hi', 'mr', 'ne', 'sa', 'kok', 'mai', 'doi', 'brx']);
// Common Hindi words written in Latin letters (Hinglish). Two or more → the line is Hindi, not English.
const HINGLISH = new Set(['ka', 'ki', 'ke', 'ko', 'hai', 'hain', 'mein', 'me', 'se', 'kya', 'karo', 'kar', 'do', 'dikhao', 'kholo', 'batao', 'kitna', 'kitne', 'haan', 'nahi', 'nahin', 'aur', 'wala', 'wali', 'abhi', 'kal', 'aaj', 'ji', 'bhai', 'paisa', 'rupaye', 'likho', 'bolo', 'chahiye', 'tha', 'thi', 'hua', 'gaya', 'diya']);
const FILLER_OK = new Set(['haan', 'nahi', 'nahin', 'ji']);

/**
 * The language a line is written in, from its script (and for Latin text, from Hinglish words).
 * `fallback` is used for an empty line, or to pick between languages that share a script (hi / mr).
 */
export function detectLineLang(text: string, fallback: string): string {
  const s = String(text || '');
  const deva = (s.match(/[ऀ-ॿ]/g) || []).length;
  let best = ''; let bestN = 0;
  for (const [re, code] of SCRIPTS) { const n = (s.match(re) || []).length; if (n > bestN) { best = code; bestN = n; } }
  const latin = (s.match(/[A-Za-z]/g) || []).length;
  if (deva >= bestN && deva > 0 && deva >= latin / 3) return DEVANAGARI_LANGS.has(fallback) ? fallback : 'hi';
  if (bestN > 0 && bestN >= latin / 3) return best;
  if (latin === 0) return fallback;
  const words = s.toLowerCase().match(/[a-z]+/g) || [];
  const hits = words.filter((w) => HINGLISH.has(w)).length;
  if (hits >= 2 || (words.length > 0 && hits === words.length && words.some((w) => FILLER_OK.has(w)))) return fallback === 'mr' ? 'mr' : 'hi';
  return 'en';
}
