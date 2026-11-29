// shared/index.ts — Public API
export { normalize, convertDigits, replaceAliases, DEVANAGARI_ALIASES, FILLERS } from './normalize.js';
export { parseNumbers, extractNumber, numberToHindiWords, parseDigitToken } from './numbers.js';
export type { ParsedNumber } from './numbers.js';
export { parseDates, extractDate, formatDate, addDays, getToday } from './dates.js';
export type { ParsedDate } from './dates.js';
export { route, extractCustomerName, extractLanguageTarget, extractNavTarget, parsePartial, splitCompoundClauses } from './router.js';
export type { PartialField, PartialParseResult, PartialDraftResult } from './router.js';
export { t, tKey, strings } from './i18n.js';
export type { I18nStrings } from './i18n.js';
export * from './errands.js';
export * from './modules.js';
export * from './types.js';
export { ActionRegistryStore, actionRegistry } from './actionRegistry.js';
export type { VoiceAction, ActionCategory, MatchContext, MatchResult } from './actionRegistry.js';
export { GLOBAL_ACTIONS, generateNavActions, getAllGlobalActions } from './globalActions.js';
export { SCREEN_ACTIONS } from './screenActions.js';
export * from './languages.js';
