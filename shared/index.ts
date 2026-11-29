// shared/index.ts — Public API
export { normalize, convertDigits, replaceAliases, DEVANAGARI_ALIASES, FILLERS } from './normalize.js';
export { parseNumbers, extractNumber, numberToHindiWords, parseDigitToken } from './numbers.js';
export type { ParsedNumber } from './numbers.js';
export { parseDates, extractDate, formatDate, addDays, getToday } from './dates.js';
export type { ParsedDate } from './dates.js';
export { route, extractCustomerName, extractLanguageTarget, extractNavTarget, parsePartial } from './router.js';
export type { PartialField, PartialParseResult, PartialParseResult as PartialDraftResult } from './router.js';
export { resolveModule, stripNavVerbs, toPhoneticKey, levenshteinDistance } from './resolver.js';
export { t, tKey, strings } from './i18n.js';
export type { I18nStrings } from './i18n.js';
export * from './modules.js';
export * from './types.js';
