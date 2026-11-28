// shared/i18n.ts — Internationalization strings for Zubaan
// All UI text and spoken replies live here. No hard-coded English in components.

import type { Language } from './types.js';

export interface I18nStrings {
  // Session
  listening: string;
  thinking: string;
  speaking: string;
  idle: string;
  sessionStarted: string;
  sessionStopped: string;
  silencePrompt: string;        // "Main sun rahi hoon" after 20s silence
  silenceTimeout: string;       // After 2 min
  retryPrompt: string;          // "Thoda dobara boliye"
  micDenied: string;
  micDeniedDetail: string;
  speechUnsupported: string;
  offline: string;
  providerFailed: string;
  noTtsVoice: string;

  // Confirmation
  confirmPrompt: string;        // "Sahi hai?"
  confirmed: string;
  rejected: string;
  expired: string;
  unclear: string;              // For unclear replies
  whatWrong: string;            // "Kya galat hai?"

  // Navigation
  home: string;
  back: string;
  help: string;
  helpIntro: string;

  // Promise Ledger
  newOrder: string;
  payment: string;
  dateChange: string;
  history: string;
  verify: string;
  verifyValid: string;
  verifyInvalid: string;
  replay: string;

  // Status labels
  statusPrivateNote: string;
  statusShared: string;
  statusAcknowledged: string;
  statusDisputed: string;
  statusNotDelivered: string;

  // Questions
  askCustomer: string;          // "Kis customer ka?"
  askAmount: string;            // "Kitne ka?"
  askDelivery: string;          // "Delivery kab?"
  askWho: string;               // "Kise bhejun?"
  whichCustomer: string;        // "Kaun [name]?"

  // Sending
  sendPrompt: string;           // "WhatsApp mein bhejne ke liye ek tap"
  linkCopied: string;
  sendFailed: string;

  // Customer page
  consentLine: string;
  customerSummary: string;
  customerApproved: string;
  customerRejected: string;

  // Modules
  promiseLedger: string;
  chainMind: string;
  futureSight: string;
  visualPromise: string;
  disputeTwin: string;
  serviceDna: string;
  jobCard: string;
  dailyHisaab: string;
  stockParts: string;
  reminders: string;
  quote: string;
  broadcast: string;

  // FutureSight
  riskLabel: string;            // "Anumaan"
  briefingTitle: string;

  // Debug
  debugPanel: string;

  // General
  cancel: string;
  save: string;
  send: string;
  close: string;
  loading: string;
  error: string;
  syncPending: string;
  connectionLost: string;
}

const hi: I18nStrings = {
  listening: 'सुन रहे हैं',
  thinking: 'सोच रहे हैं',
  speaking: 'बोल रहे हैं',
  idle: 'तैयार',
  sessionStarted: 'सुनना शुरू',
  sessionStopped: 'बंद',
  silencePrompt: 'Main sun rahi hoon',
  silenceTimeout: 'कोई आवाज़ नहीं आई। फिर से शुरू करने के लिए बोलिए।',
  retryPrompt: 'Thoda dobara boliye',
  micDenied: 'माइक की अनुमति नहीं मिली',
  micDeniedDetail: 'ब्राउज़र सेटिंग्स में जाकर माइक की अनुमति दीजिए, फिर पेज रीफ्रेश कीजिए।',
  speechUnsupported: 'इस ब्राउज़र में आवाज़ पहचान काम नहीं करती। नीचे लिखकर बताइए।',
  offline: 'कनेक्शन नहीं है, रिकॉर्डिंग सेव हो रही है',
  providerFailed: 'आवाज़ सेवा काम नहीं कर रही, ब्राउज़र से सुन रहे हैं',
  noTtsVoice: 'इस भाषा के लिए आवाज़ उपलब्ध नहीं है',

  confirmPrompt: 'Sahi hai?',
  confirmed: 'हो गया',
  rejected: 'रद्द किया',
  expired: 'समय ख़त्म',
  unclear: 'समझ नहीं आया। हाँ या नहीं बोलिए।',
  whatWrong: 'Kya galat hai?',

  home: 'होम',
  back: 'पीछे',
  help: 'मदद',
  helpIntro: 'आप ये बोल सकते हैं:',

  newOrder: 'नया ऑर्डर',
  payment: 'पेमेंट',
  dateChange: 'तारीख़ बदलाव',
  history: 'हिस्ट्री',
  verify: 'वेरिफ़ाई',
  verifyValid: 'रिकॉर्ड सही है — सभी हैश मेल खाते हैं',
  verifyInvalid: 'रिकॉर्ड में गड़बड़ मिली — वर्ज़न {version} पर',
  replay: 'रीप्ले',

  statusPrivateNote: 'सिर्फ़ आपका नोट',
  statusShared: 'भेजा गया, जवाब नहीं',
  statusAcknowledged: 'दोनों ने माना',
  statusDisputed: 'विवाद: दो वर्ज़न',
  statusNotDelivered: 'नहीं पहुँचा',

  askCustomer: 'Kis customer ka?',
  askAmount: 'Kitne ka?',
  askDelivery: 'Delivery kab?',
  askWho: 'Kise bhejun?',
  whichCustomer: 'Kaun {name}?',

  sendPrompt: 'WhatsApp mein bhejne ke liye ek tap',
  linkCopied: 'लिंक कॉपी हो गया',
  sendFailed: 'भेजने में दिक्कत हुई',

  consentLine: 'Aapki awaaz is record mein save hogi',
  customerSummary: 'आपका सारांश',
  customerApproved: 'आपने मंज़ूर किया',
  customerRejected: 'आपने ना कहा',

  promiseLedger: 'Promise Ledger',
  chainMind: 'ChainMind',
  futureSight: 'FutureSight',
  visualPromise: 'VisualPromise',
  disputeTwin: 'DisputeTwin',
  serviceDna: 'ServiceDNA',
  jobCard: 'Job Card',
  dailyHisaab: 'Daily Hisaab',
  stockParts: 'Stock & Parts',
  reminders: 'Reminders',
  quote: 'Quote',
  broadcast: 'Broadcast',

  riskLabel: 'अनुमान',
  briefingTitle: 'सुबह का ब्रीफ़िंग',

  debugPanel: 'डीबग पैनल',

  cancel: 'रद्द करें',
  save: 'सेव करें',
  send: 'भेजें',
  close: 'बंद करें',
  loading: 'लोड हो रहा है...',
  error: 'कुछ गड़बड़ हुई',
  syncPending: 'सिंक बाकी है',
  connectionLost: 'कनेक्शन नहीं है, रिकॉर्डिंग सेव हो रही है',
};

const en: I18nStrings = {
  listening: 'Listening',
  thinking: 'Thinking',
  speaking: 'Speaking',
  idle: 'Ready',
  sessionStarted: 'Session started',
  sessionStopped: 'Stopped',
  silencePrompt: 'I am listening',
  silenceTimeout: 'No input detected. Tap or speak to resume.',
  retryPrompt: 'Could you say that again?',
  micDenied: 'Microphone permission denied',
  micDeniedDetail: 'Go to browser settings, allow microphone access for this site, then refresh the page.',
  speechUnsupported: 'Speech recognition is not supported in this browser. Use the text input below.',
  offline: 'No connection. Recording is being saved locally.',
  providerFailed: 'Speech service failed, using browser speech',
  noTtsVoice: 'No voice available for this language',

  confirmPrompt: 'Is this correct?',
  confirmed: 'Done',
  rejected: 'Cancelled',
  expired: 'Time expired',
  unclear: 'Did not understand. Please say yes or no.',
  whatWrong: 'What is incorrect?',

  home: 'Home',
  back: 'Back',
  help: 'Help',
  helpIntro: 'You can say:',

  newOrder: 'New order',
  payment: 'Payment',
  dateChange: 'Date change',
  history: 'History',
  verify: 'Verify',
  verifyValid: 'Record is intact — all hashes match',
  verifyInvalid: 'Record tampered — broken at version {version}',
  replay: 'Replay',

  statusPrivateNote: 'Your note only',
  statusShared: 'Sent, no reply yet',
  statusAcknowledged: 'Both agreed',
  statusDisputed: 'Dispute: two versions',
  statusNotDelivered: 'Not delivered',

  askCustomer: 'Which customer?',
  askAmount: 'How much?',
  askDelivery: 'When is delivery?',
  askWho: 'Send to whom?',
  whichCustomer: 'Which {name}?',

  sendPrompt: 'One tap to send via WhatsApp',
  linkCopied: 'Link copied',
  sendFailed: 'Failed to send',

  consentLine: 'Your voice will be saved in this record',
  customerSummary: 'Your summary',
  customerApproved: 'You approved',
  customerRejected: 'You declined',

  promiseLedger: 'Promise Ledger',
  chainMind: 'ChainMind',
  futureSight: 'FutureSight',
  visualPromise: 'VisualPromise',
  disputeTwin: 'DisputeTwin',
  serviceDna: 'ServiceDNA',
  jobCard: 'Job Card',
  dailyHisaab: 'Daily Hisaab',
  stockParts: 'Stock & Parts',
  reminders: 'Reminders',
  quote: 'Quote',
  broadcast: 'Broadcast',

  riskLabel: 'Forecast',
  briefingTitle: 'Morning briefing',

  debugPanel: 'Debug Panel',

  cancel: 'Cancel',
  save: 'Save',
  send: 'Send',
  close: 'Close',
  loading: 'Loading...',
  error: 'Something went wrong',
  syncPending: 'Sync pending',
  connectionLost: 'No connection. Recording is being saved locally.',
};

const kn: I18nStrings = {
  ...en,
  listening: 'ಕೇಳುತ್ತಿದ್ದೇನೆ',
  thinking: 'ಯೋಚಿಸುತ್ತಿದ್ದೇನೆ',
  speaking: 'ಹೇಳುತ್ತಿದ್ದೇನೆ',
  idle: 'ಸಿದ್ಧ',
  confirmPrompt: 'ಸರಿ ಇದೆಯೇ?',
  confirmed: 'ಆಯಿತು',
  rejected: 'ರದ್ದು',
  home: 'ಮುಖಪುಟ',
  help: 'ಸಹಾಯ',
  consentLine: 'ನಿಮ್ಮ ಧ್ವನಿ ಈ ದಾಖಲೆಯಲ್ಲಿ ಉಳಿಸಲಾಗುತ್ತದೆ',
};

const mr: I18nStrings = {
  ...en,
  listening: 'ऐकत आहे',
  thinking: 'विचार करत आहे',
  speaking: 'बोलत आहे',
  idle: 'तयार',
  confirmPrompt: 'बरोबर आहे का?',
  confirmed: 'झालं',
  rejected: 'रद्द',
  home: 'मुख्यपृष्ठ',
  help: 'मदत',
  consentLine: 'तुमचा आवाज या रेकॉर्डमध्ये जतन केला जाईल',
};

const strings: Record<Language, I18nStrings> = {
  'hi-IN': hi,
  'en-IN': en,
  'kn-IN': kn,
  'mr-IN': mr,
};

export function t(lang: Language): I18nStrings {
  return strings[lang] ?? strings['hi-IN'];
}

export function tKey(lang: Language, key: keyof I18nStrings, vars?: Record<string, string>): string {
  let str = t(lang)[key];
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      str = str.replace(`{${k}}`, v);
    }
  }
  return str;
}

export { strings };
