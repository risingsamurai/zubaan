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

  // Spoken & Action Feedback
  notUnderstood: string;
  suggestionsPrompt: string;
  navigatedBack: string;
  orderAdded: string;
  cancelled: string;
  errorOccurred: string;
  confirmYes: string;
  confirmNo: string;
  interimWait: string;
  noVoiceNotice: string;
  helpPrompt: string;
  aiModeOn: string;
  classicModeOn: string;
  autoModeOn: string;
  aiSlowNotice: string;
  deviceVoiceCheck: string;
  testVoice: string;
  testPhrase: string;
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

  notUnderstood: 'समझ नहीं आया',
  suggestionsPrompt: 'समझ नहीं आया। क्या बोलना चाहते हैं?',
  navigatedBack: 'वापस किया',
  orderAdded: 'नया ऑर्डर जुड़ गया',
  cancelled: 'रद्द कर दिया',
  errorOccurred: 'त्रुटि हुई',
  confirmYes: 'हाँ (पुष्टि)',
  confirmNo: 'नहीं (रद्द)',
  interimWait: 'एक सेकंड...',
  noVoiceNotice: 'इस डिवाइस पर {lang} आवाज़ उपलब्ध नहीं है',
  helpPrompt: 'आप नया ऑर्डर, पेमेंट, हिस्ट्री, या कोई भी मॉड्यूल खोलने के लिए बोल सकते हैं',
  aiModeOn: 'एआई मोड चालू किया',
  classicModeOn: 'क्लासिक मोड चालू किया',
  autoModeOn: 'ऑटो मोड चालू किया',
  aiSlowNotice: 'एआई धीमा है, क्लासिक मोड इस्तेमाल हुआ',
  deviceVoiceCheck: 'डिवाइस वॉइस चेक',
  testVoice: 'टेस्ट वॉइस',
  testPhrase: 'नमस्ते, यह आवाज़ परीक्षण है',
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

  notUnderstood: "I didn't understand",
  suggestionsPrompt: "I didn't understand. What would you like to do?",
  navigatedBack: 'Went back',
  orderAdded: 'New order added',
  cancelled: 'Cancelled',
  errorOccurred: 'An error occurred',
  confirmYes: 'Yes (Confirm)',
  confirmNo: 'No (Cancel)',
  interimWait: 'One moment...',
  noVoiceNotice: 'No voice available for {lang} on this device',
  helpPrompt: 'You can say new order, payment, history, or open any module',
  aiModeOn: 'AI mode activated',
  classicModeOn: 'Classic mode activated',
  autoModeOn: 'Auto mode activated',
  aiSlowNotice: 'AI response slow, classic mode used',
  deviceVoiceCheck: 'Device Voice Check',
  testVoice: 'Test Voice',
  testPhrase: 'Hello, voice working',
};

const kn: I18nStrings = {
  /* unreviewed by native speaker */
  listening: 'ಕೇಳುತ್ತಿದ್ದೇನೆ',
  thinking: 'ಯೋಚಿಸುತ್ತಿದ್ದೇನೆ',
  speaking: 'ಹೇಳುತ್ತಿದ್ದೇನೆ',
  idle: 'ಸಿದ್ಧ',
  sessionStarted: 'ಪ್ರಾರಂಭವಾಯಿತು',
  sessionStopped: 'ನಿಲ್ಲಿಸಲಾಗಿದೆ',
  silencePrompt: 'ನಾನು ಕೇಳುತ್ತಿದ್ದೇನೆ',
  silenceTimeout: 'ಯಾವುದೇ ಇನ್‌ಪುಟ್ ಬಂದಿಲ್ಲ. ಮುಂದುವರಿಸಲು ಮಾತನಾಡಿ.',
  retryPrompt: 'ದಯವಿಟ್ಟು ಮತ್ತೊಮ್ಮೆ ಹೇಳಿ',
  micDenied: 'ಮೈಕ್ರೊಫೋನ್ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ',
  micDeniedDetail: 'ಬ್ರೌಸರ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳಲ್ಲಿ ಮೈಕ್ರೊಫೋನ್ ಅನುಮತಿ ನೀಡಿ, ನಂತರ ರಿಫ್ರೆಶ್ ಮಾಡಿ.',
  speechUnsupported: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಬೆಂಬಲಿಸುವುದಿಲ್ಲ.',
  offline: 'ಸಂಪರ್ಕವಿಲ್ಲ, ರೆಕಾರ್ಡಿಂಗ್ ಉಳಿಸಲಾಗುತ್ತಿದೆ',
  providerFailed: 'ಧ್ವನಿ ಸೇವೆ ವಿಫಲವಾಗಿದೆ, ಬ್ರೌಸರ್ ಬಳಸಲಾಗುತ್ತಿದೆ',
  noTtsVoice: 'ಈ ಭಾಷೆಗೆ ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ',

  confirmPrompt: 'ಸರಿ ಇದೆಯೇ?',
  confirmed: 'ಆಯಿತು',
  rejected: 'ರದ್ದುಗೊಳಿಸಲಾಗಿದೆ',
  expired: 'ಸಮಯ ಮುಗಿದಿದೆ',
  unclear: 'ಅರ್ಥವಾಗಲಿಲ್ಲ. ಹೌದು ಅಥವಾ ಇಲ್ಲ ಎಂದು ಹೇಳಿ.',
  whatWrong: 'ಏನು ತಪ್ಪಾಗಿದೆ?',

  home: 'ಮುಖಪುಟ',
  back: 'ಹಿಂದೆ',
  help: 'ಸಹಾಯ',
  helpIntro: 'ನೀವು ಹೀಗೆ ಹೇಳಬಹುದು:',

  newOrder: 'ಹೊಸ ಆದೇಶ',
  payment: 'ಪಾವತಿ',
  dateChange: 'ದಿನಾಂಕ ಬದಲಾವಣೆ',
  history: 'ಇತಿಹಾಸ',
  verify: 'ಪರಿಶೀಲಿಸಿ',
  verifyValid: 'ದಾಖಲೆ ಸರಿಯಾಗಿದೆ — ಎಲ್ಲಾ ಹ್ಯಾಶ್‌ಗಳು ಹೊಂದಿಕೆಯಾಗುತ್ತವೆ',
  verifyInvalid: 'ದಾಖಲೆಯಲ್ಲಿ ದೋಷವಿದೆ — ಆವೃತ್ತಿ {version} ನಲ್ಲಿ',
  replay: 'ಮರುಪ್ಲೇ',

  statusPrivateNote: 'ನಿಮ್ಮ ಟಿಪ್ಪಣಿ ಮಾತ್ರ',
  statusShared: 'ಕಳುಹಿಸಲಾಗಿದೆ, ಉತ್ತರವಿಲ್ಲ',
  statusAcknowledged: 'ಇಬ್ಬರೂ ಒಪ್ಪಿಕೊಂಡಿದ್ದಾರೆ',
  statusDisputed: 'ವಿವಾದ: ಎರಡು ಆವೃತ್ತಿಗಳು',
  statusNotDelivered: 'ತಲುಪಿಲ್ಲ',

  askCustomer: 'ಯಾವ ಗ್ರಾಹಕರು?',
  askAmount: 'ಎಷ್ಟು ಮೊತ್ತ?',
  askDelivery: 'ವಿತರಣೆ ಯಾವಾಗ?',
  askWho: 'ಯಾರಿಗೆ ಕಳುಹಿಸಬೇಕು?',
  whichCustomer: 'ಯಾವ {name}?',

  sendPrompt: 'WhatsApp ನಲ್ಲಿ ಕಳುಹಿಸಲು ಒಂದು ಟ್ಯಾಪ್ ಮಾಡಿ',
  linkCopied: 'ಲಿಂಕ್ ನಕಲಿಸಲಾಗಿದೆ',
  sendFailed: 'ಕಳುಹಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ',

  consentLine: 'ನಿಮ್ಮ ಧ್ವನಿ ಈ ದಾಖಲೆಯಲ್ಲಿ ಉಳಿಸಲಾಗುತ್ತದೆ',
  customerSummary: 'ನಿಮ್ಮ ಸಾರಾಂಶ',
  customerApproved: 'ನೀವು ಅನುಮೋದಿಸಿದ್ದೀರಿ',
  customerRejected: 'ನೀವು ನಿರಾಕರಿಸಿದ್ದೀರಿ',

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

  riskLabel: 'ಅಂದಾಜು',
  briefingTitle: 'ಬೆಳಗಿನ ವಿವರಣೆ',

  debugPanel: 'ಡೀಬಗ್ ಪ್ಯಾನೆಲ್',

  cancel: 'ರದ್ದು',
  save: 'ಉಳಿಸಿ',
  send: 'ಕಳುಹಿಸಿ',
  close: 'ಮುಚ್ಚಿ',
  loading: 'ಲೋಡ್ ಆಗುತ್ತಿದೆ...',
  error: 'ದೋಷ ಸಂಭವಿಸಿದೆ',
  syncPending: 'ಸಿಂಕ್ ಬಾಕಿ ಇದೆ',
  connectionLost: 'ಸಂಪರ್ಕವಿಲ್ಲ, ರೆಕಾರ್ಡಿಂಗ್ ಉಳಿಸಲಾಗುತ್ತಿದೆ',

  notUnderstood: 'ಅರ್ಥವಾಗಲಿಲ್ಲ',
  suggestionsPrompt: 'ಅರ್ಥವಾಗಲಿಲ್ಲ. ನೀವು ಏನು ಹೇಳಲು ಬಯಸುತ್ತೀರಿ?',
  navigatedBack: 'ಹಿಂದೆ ಹೋಯಿತು',
  orderAdded: 'ಹೊಸ ಆದೇಶ ಸೇರಿಸಲಾಗಿದೆ',
  cancelled: 'ರದ್ದುಗೊಳಿಸಲಾಗಿದೆ',
  errorOccurred: 'ದೋಷ ಸಂಭವಿಸಿದೆ',
  confirmYes: 'ಹೌದು (ದೃಢೀಕರಿಸಿ)',
  confirmNo: 'ಇಲ್ಲ (ರದ್ದು)',
  interimWait: 'ಒಂದು ಕ್ಷಣ...',
  noVoiceNotice: 'ಈ ಸಾಧನದಲ್ಲಿ {lang} ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ',
  helpPrompt: 'ನೀವು ಹೊಸ ಆದೇಶ, ಪಾವತಿ, ಇತಿಹಾಸ ಅಥವಾ ಯಾವುದೇ ಮಾಡ್ಯೂಲ್ ತೆರೆಯಲು ಹೇಳಬಹುದು',
  aiModeOn: 'ಎಐ ಮೋಡ್ ಸಕ್ರಿಯಗೊಳಿಸಲಾಗಿದೆ',
  classicModeOn: 'ಕ್ಲಾಸಿಕ್ ಮೋಡ್ ಸಕ್ರಿಯಗೊಳಿಸಲಾಗಿದೆ',
  autoModeOn: 'ಆಟೋ ಮೋಡ್ ಸಕ್ರಿಯಗೊಳಿಸಲಾಗಿದೆ',
  aiSlowNotice: 'ಎಐ ಪ್ರತಿಕ್ರಿಯೆ ನಿಧಾನವಾಗಿದೆ, ಕ್ಲಾಸಿಕ್ ಮೋಡ್ ಬಳಸಲಾಗಿದೆ',
  deviceVoiceCheck: 'ಸಾಧನ ಧ್ವನಿ ಪರಿಶೀಲನೆ',
  testVoice: 'ಧ್ವನಿ ಪರೀಕ್ಷಿಸಿ',
  testPhrase: 'ನಮಸ್ಕಾರ, ಧ್ವನಿ ಕೆಲಸಮಾಡುತ್ತಿದೆ',
};

const mr: I18nStrings = {
  /* unreviewed by native speaker */
  listening: 'ऐकत आहे',
  thinking: 'विचार करत आहे',
  speaking: 'बोलत आहे',
  idle: 'तयार',
  sessionStarted: 'सुरू झाले',
  sessionStopped: 'थांबवले',
  silencePrompt: 'मी ऐकत आहे',
  silenceTimeout: 'कोणताही आवाज आला नाही. पुन्हा सुरू करण्यासाठी बोला.',
  retryPrompt: 'कृपया पुन्हा बोला',
  micDenied: 'मायक्रोफोन परवानगी नाकारली',
  micDeniedDetail: 'ब्राउझर सेटिंग्जमध्ये जाऊन मायक्रोफोन परवानगी द्या, नंतर पेज रिफ्रेश करा.',
  speechUnsupported: 'या ब्राउझरमध्ये आवाज ओळख कार्य करत नाही.',
  offline: 'कनेक्शन नाही, रेकॉर्डिंग जतन केले जात आहे',
  providerFailed: 'आवाज सेवा अयशस्वी, ब्राउझर वापरत आहे',
  noTtsVoice: 'या भाषेसाठी आवाज उपलब्ध नाही',

  confirmPrompt: 'बरोबर आहे का?',
  confirmed: 'झाले',
  rejected: 'रद्द केले',
  expired: 'वेळ संपली',
  unclear: 'समजले नाही. कृपया होय किंवा नाही बोला.',
  whatWrong: 'काय चुकले आहे?',

  home: 'मुख्यपृष्ठ',
  back: 'मागे',
  help: 'मदत',
  helpIntro: 'तुम्ही हे बोलू शकता:',

  newOrder: 'नवीन ऑर्डर',
  payment: 'पेमेंट',
  dateChange: 'तारीख बदल',
  history: 'इतिहास',
  verify: 'पडताळणी',
  verifyValid: 'नोंद बरोबर आहे — सर्व हॅश जुळत आहेत',
  verifyInvalid: 'नोंदीमध्ये त्रुटी आढळली — आवृत्ती {version} वर',
  replay: 'पुन्हा ऐका',

  statusPrivateNote: 'केवळ तुमची नोंद',
  statusShared: 'पाठवले, अद्याप उत्तर नाही',
  statusAcknowledged: 'दोघांनी मान्य केले',
  statusDisputed: 'विवाद: दोन आवृत्त्या',
  statusNotDelivered: 'पोहोचले नाही',

  askCustomer: 'कोणत्या ग्राहकाचे?',
  askAmount: 'किती रक्कम?',
  askDelivery: 'डिलिव्हरी कधी?',
  askWho: 'कोणाला पाठवू?',
  whichCustomer: 'कोणते {name}?',

  sendPrompt: 'व्हॉट्सॲपवर पाठवण्यासाठी एक टॅप करा',
  linkCopied: 'लिंक कॉपी झाली',
  sendFailed: 'पाठवण्यात त्रुटी आली',

  consentLine: 'तुमचा आवाज या रेकॉर्डमध्ये जतन केला जाईल',
  customerSummary: 'तुमचा सारांश',
  customerApproved: 'तुम्ही मंजूर केले',
  customerRejected: 'तुम्ही नकार दिला',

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

  riskLabel: 'अंदाज',
  briefingTitle: 'सकाळची माहिती',

  debugPanel: 'डीबग पॅनेल',

  cancel: 'रद्द करा',
  save: 'जतन करा',
  send: 'पाठवा',
  close: 'बंद करा',
  loading: 'लोड होत आहे...',
  error: 'काहीतरी चूक झाली',
  syncPending: 'सिंक प्रलंबित',
  connectionLost: 'कनेक्शन नाही, रेकॉर्डिंग जतन केले जात आहे',

  notUnderstood: 'समजले नाही',
  suggestionsPrompt: 'समजले नाही. आपल्याला काय बोलायचे आहे?',
  navigatedBack: 'मागे गेले',
  orderAdded: 'नवीन ऑर्डर जोडली गेली',
  cancelled: 'रद्द केले',
  errorOccurred: 'त्रुटी आढळली',
  confirmYes: 'होय (निश्चित करा)',
  confirmNo: 'नाही (रद्द)',
  interimWait: 'एक सेकंद...',
  noVoiceNotice: 'या डिव्हाइसवर {lang} आवाज उपलब्ध नाही',
  helpPrompt: 'तुम्ही नवीन ऑर्डर, पेमेंट, इतिहास किंवा कोणतेही मॉड्यूल उघडण्यासाठी सांगू शकता',
  aiModeOn: 'एआय मोड सुरू केला',
  classicModeOn: 'क्लासिक मोड सुरू केला',
  autoModeOn: 'ऑटो मोड सुरू केला',
  aiSlowNotice: 'एआय प्रतिसाद सावकाश आहे, क्लासिक मोड वापरला गेला',
  deviceVoiceCheck: 'डिव्हाइस आवाज पडताळणी',
  testVoice: 'आवाज तपासा',
  testPhrase: 'नमस्कार, आवाज चालू आहे',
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

// ── Guest page (Apni Bhasha): hi + en only ──────────────────────────────────
export interface GuestStrings {
  title: string;
  linkNotFound: string;
  linkExpired: string;
  linkLoadFailed: string;
  askOwner: string;
  retry: string;
  item: string;
  total: string;
  advance: string;
  balance: string;
  deliveryDate: string;
  voiceStart: string;
  speakingSummary: string;
  listening: string;
  sayYesNo: string;
  submitting: string;
  yesBtn: string;
  noBtn: string;
  prevAnswer: string;
  changeAnswer: string;
  consent: string;
  micDenied: string;
  saveFailed: string;
  saveFailedRetry: string;
  thanksYes: string;
  thanksNo: string;
  doneYes: string;
  doneNo: string;
  statusBoth: string;
  statusDispute: string;
  noAudioSaved: string;
  auditHash: string;
  loading: string;
  noVoiceForLang: string;
  translationUnavailable: string;
  automaticTranslation: string;
}

const guestHi: GuestStrings = {
  title: 'ग्राहक लिंक',
  linkNotFound: 'लिंक नहीं मिला',
  linkExpired: 'लिंक पुराना हो गया',
  linkLoadFailed: 'लिंक लोड नहीं हुआ',
  askOwner: 'मालिक से नया लिंक मांगिए।',
  retry: 'फिर कोशिश करें',
  item: 'वस्तु:',
  total: 'कुल रकम (Total):',
  advance: 'एडवांस जमा:',
  balance: 'बाकी (Balance):',
  deliveryDate: 'डिलीवरी / देय तारीख:',
  voiceStart: 'आवाज़ से सुनें और जवाब दें',
  speakingSummary: 'सारांश बोल रहे हैं... कृपया सुनें।',
  listening: 'आपकी आवाज़ सुन रहे हैं...',
  sayYesNo: 'बोलिए: "हाँ" (सही है) या "नहीं" (गलत है)',
  submitting: 'जवाब दर्ज हो रहा है...',
  yesBtn: 'हाँ, सही है',
  noBtn: 'नहीं, गलत है',
  prevAnswer: 'आपका पिछला जवाब:',
  changeAnswer: 'बदलना हो तो dubara चुन सकते हैं',
  consent: 'आपकी आवाज़ या पुष्टि इस रिकॉर्ड में दर्ज होगी (timestamped record that supports a claim).',
  micDenied: 'माइक्रोफ़ोन की अनुमति नहीं मिली। आप नीचे दिए गए बटन से सीधा जवाब दे सकते हैं।',
  saveFailed: 'जवाब सेव नहीं हो पाया',
  saveFailedRetry: 'फिर कोशिश करें',
  thanksYes: 'धन्यवाद! आपकी पुष्टि रिकॉर्ड में दर्ज हो गई है।',
  thanksNo: 'धन्यवाद! आपका आपत्तिजनक विवरण नोट कर लिया गया है।',
  doneYes: 'पुष्टि दर्ज हो गई',
  doneNo: 'आपत्तिजनक विवरण नोट कर लिया गया',
  statusBoth: 'स्थिति: दोनों ने माना (ग्राहक ने माना)',
  statusDispute: 'स्थिति: विवाद (ग्राहक ने मना किया)',
  noAudioSaved: 'आवाज़ सेव नहीं हुई (बिना audio clip के जवाब सेव हुआ)',
  auditHash: 'ऑडिट हैश:',
  loading: 'ऑर्डर का विवरण लोड हो रहा है...',
  noVoiceForLang: 'इस डिवाइस पर {lang} आवाज़ नहीं है — निचे टेक्स्ट पढ़ें',
  translationUnavailable: 'अनुवाद उपलब्ध नहीं',
  automaticTranslation: 'अनुवाद (automatic)',
};

const guestEn: GuestStrings = {
  title: 'Customer Link',
  linkNotFound: 'Link not found',
  linkExpired: 'This link has expired',
  linkLoadFailed: 'Link failed to load',
  askOwner: 'Please ask the owner for a new link.',
  retry: 'Try again',
  item: 'Item:',
  total: 'Total:',
  advance: 'Advance paid:',
  balance: 'Balance:',
  deliveryDate: 'Delivery / due date:',
  voiceStart: 'Listen and reply by voice',
  speakingSummary: 'Reading the summary... please listen.',
  listening: 'Listening to you...',
  sayYesNo: 'Say: "yes" (correct) or "no" (wrong)',
  submitting: 'Saving your reply...',
  yesBtn: 'Yes, that is correct',
  noBtn: 'No, that is wrong',
  prevAnswer: 'Your previous reply:',
  changeAnswer: 'You can choose again to change it',
  consent: 'Your voice or confirmation will be recorded (timestamped record that supports a claim).',
  micDenied: 'Microphone permission was not granted. You can reply using the buttons below.',
  saveFailed: 'Could not save your reply',
  saveFailedRetry: 'Try again',
  thanksYes: 'Thank you! Your confirmation was recorded.',
  thanksNo: 'Thank you! Your objection was noted.',
  doneYes: 'Confirmation recorded',
  doneNo: 'Objection noted',
  statusBoth: 'Status: both parties agree (customer confirmed)',
  statusDispute: 'Status: dispute (customer objected)',
  noAudioSaved: 'Voice was not saved (reply saved without audio clip)',
  auditHash: 'Audit hash:',
  loading: 'Loading order details...',
  noVoiceForLang: 'No {lang} voice on this device — please read the text below',
  translationUnavailable: 'Translation not available',
  automaticTranslation: 'Translation (automatic)',
};

const guestStrings: Record<'hi' | 'en', GuestStrings> = { hi: guestHi, en: guestEn };

export function guestT(lang: string | null | undefined): GuestStrings {
  return lang && lang.toLowerCase().startsWith('en') ? guestEn : guestHi;
}

// ─────────────────────────────────────────────────────────────
// Voice acknowledgments — spoken BEFORE an action runs.
// Fixed templates (never LLM text). Max 5 words. Banned words: proof,
// legally binding, guaranteed, will. kn/mr lines are unreviewed by
// native speakers (see VOICE_ACK_UNREVIEWED).
// ─────────────────────────────────────────────────────────────
export type VoiceAckKey =
  | 'open' | 'back' | 'home' | 'scrollDown' | 'scrollUp' | 'scrollTop'
  | 'filter' | 'search' | 'openOrder' | 'press' | 'readOut' | 'checking'
  | 'draftReady' | 'waitHaan' | 'notUnderstood' | 'notUnderstoodHint'
  | 'brainFallback' | 'stopped' | 'stepsSkipped' | 'noHistory' | 'notFound'
  | 'riskCount' | 'toCollect' | 'whichOne';

export type VoiceAckLang = 'hi' | 'en' | 'kn' | 'mr';

export const VOICE_ACK_UNREVIEWED: VoiceAckLang[] = ['kn', 'mr'];

const VOICE_ACK: Record<VoiceAckLang, Record<VoiceAckKey, string>> = {
  hi: {
    open: '{name} khol raha hoon',
    back: 'Peeche ja raha hoon',
    home: 'Home khol raha hoon',
    scrollDown: 'Neeche kar raha hoon',
    scrollUp: 'Upar kar raha hoon',
    scrollTop: 'Sabse upar',
    filter: 'Filter laga raha hoon',
    search: '{name} dhoondh raha hoon',
    openOrder: '{name} ka order',
    press: '{name}',
    readOut: 'Padh raha hoon',
    checking: 'Dekh raha hoon',
    draftReady: 'Draft taiyaar, haan bolein',
    waitHaan: 'Haan bolein to save',
    notUnderstood: 'Samajh nahi aaya, dobara bolein',
    notUnderstoodHint: 'Jaise: Promise Ledger kholo',
    brainFallback: 'Gemini nahi chala, Classic chalu',
    stopped: 'Ruk gaya',
    stepsSkipped: 'Baaki kaam haan ke baad',
    noHistory: 'Peeche kuch nahi',
    notFound: '{name} nahi mila',
    riskCount: '{n} order risk mein (anumaan)',
    toCollect: 'Kul {n} rupaye baaki',
    whichOne: 'Kaun sa {name}?',
  },
  en: {
    open: 'Opening {name}',
    back: 'Going back',
    home: 'Going home',
    scrollDown: 'Scrolling down',
    scrollUp: 'Scrolling up',
    scrollTop: 'Back to top',
    filter: 'Applying filter',
    search: 'Searching {name}',
    openOrder: "{name}'s order",
    press: '{name}',
    readOut: 'Reading it out',
    checking: 'Checking',
    draftReady: 'Draft ready, say haan',
    waitHaan: 'Say haan to save',
    notUnderstood: "Didn't get that, again please",
    notUnderstoodHint: 'Try: open Promise Ledger',
    brainFallback: 'Gemini failed, using Classic',
    stopped: 'Stopped',
    stepsSkipped: 'Rest after your haan',
    noHistory: 'Nothing to go back to',
    notFound: '{name} not found',
    riskCount: '{n} orders may slip',
    toCollect: '{n} rupees to collect',
    whichOne: 'Which {name}?',
  },
  kn: {
    open: '{name} ತೆರೆಯುತ್ತಿದ್ದೇನೆ',
    back: 'ಹಿಂದೆ ಹೋಗುತ್ತಿದ್ದೇನೆ',
    home: 'ಹೋಮ್ ತೆರೆಯುತ್ತಿದ್ದೇನೆ',
    scrollDown: 'ಕೆಳಗೆ',
    scrollUp: 'ಮೇಲೆ',
    scrollTop: 'ಮೇಲ್ಭಾಗಕ್ಕೆ',
    filter: 'ಫಿಲ್ಟರ್ ಹಾಕುತ್ತಿದ್ದೇನೆ',
    search: '{name} ಹುಡುಕುತ್ತಿದ್ದೇನೆ',
    openOrder: '{name} ಆರ್ಡರ್',
    press: '{name}',
    readOut: 'ಓದುತ್ತಿದ್ದೇನೆ',
    checking: 'ನೋಡುತ್ತಿದ್ದೇನೆ',
    draftReady: 'ಡ್ರಾಫ್ಟ್ ಸಿದ್ಧ, ಹೌದು ಹೇಳಿ',
    waitHaan: 'ಉಳಿಸಲು ಹೌದು ಹೇಳಿ',
    notUnderstood: 'ಅರ್ಥವಾಗಲಿಲ್ಲ, ಮತ್ತೆ ಹೇಳಿ',
    notUnderstoodHint: 'ಉದಾ: Promise Ledger ತೆರೆಯಿರಿ',
    brainFallback: 'Gemini ಆಗಲಿಲ್ಲ, Classic',
    stopped: 'ನಿಲ್ಲಿಸಿದೆ',
    stepsSkipped: 'ಉಳಿದದ್ದು ಹೌದು ನಂತರ',
    noHistory: 'ಹಿಂದೆ ಏನೂ ಇಲ್ಲ',
    notFound: '{name} ಸಿಗಲಿಲ್ಲ',
    riskCount: '{n} ಆರ್ಡರ್ ಅಪಾಯದಲ್ಲಿ (ಅಂದಾಜು)',
    toCollect: 'ಒಟ್ಟು {n} ರೂಪಾಯಿ ಬಾಕಿ',
    whichOne: 'ಯಾವ {name}?',
  },
  mr: {
    open: '{name} उघडत आहे',
    back: 'मागे जात आहे',
    home: 'होम उघडत आहे',
    scrollDown: 'खाली करत आहे',
    scrollUp: 'वर करत आहे',
    scrollTop: 'सर्वात वर',
    filter: 'फिल्टर लावत आहे',
    search: '{name} शोधत आहे',
    openOrder: '{name} ची ऑर्डर',
    press: '{name}',
    readOut: 'वाचत आहे',
    checking: 'पाहत आहे',
    draftReady: 'ड्राफ्ट तयार, हो म्हणा',
    waitHaan: 'सेव्हसाठी हो म्हणा',
    notUnderstood: 'समजले नाही, पुन्हा बोला',
    notUnderstoodHint: 'उदा: Promise Ledger उघडा',
    brainFallback: 'Gemini चालले नाही, Classic',
    stopped: 'थांबवले',
    stepsSkipped: 'बाकी काम हो नंतर',
    noHistory: 'मागे काही नाही',
    notFound: '{name} सापडले नाही',
    riskCount: '{n} ऑर्डर धोक्यात (अंदाज)',
    toCollect: 'एकूण {n} रुपये बाकी',
    whichOne: 'कोणता {name}?',
  },
};

export function voiceAckLang(lang: string | null | undefined): VoiceAckLang {
  const l = (lang || 'hi').toLowerCase();
  if (l.startsWith('en')) return 'en';
  if (l.startsWith('kn')) return 'kn';
  if (l.startsWith('mr')) return 'mr';
  return 'hi';
}

/** Spoken acknowledgment from a fixed template. */
export function voiceAck(lang: string | null | undefined, key: VoiceAckKey, vars: { name?: string; n?: number | string } = {}): string {
  const tpl = VOICE_ACK[voiceAckLang(lang)][key] || VOICE_ACK.hi[key];
  const n = typeof vars.n === 'number' ? vars.n.toLocaleString('en-IN') : (vars.n ?? '');
  return tpl.replace('{name}', vars.name || '').replace('{n}', String(n)).replace(/\s+/g, ' ').trim();
}

export function allVoiceAckTemplates(): Array<{ lang: VoiceAckLang; key: VoiceAckKey; text: string }> {
  const out: Array<{ lang: VoiceAckLang; key: VoiceAckKey; text: string }> = [];
  for (const lang of Object.keys(VOICE_ACK) as VoiceAckLang[]) {
    for (const key of Object.keys(VOICE_ACK[lang]) as VoiceAckKey[]) {
      out.push({ lang, key, text: VOICE_ACK[lang][key] });
    }
  }
  return out;
}

// ─────────────────────────────────────────────────────────────
// Brain / Gemini UI labels (new strings live here, not in components).
// kn/mr unreviewed by native speakers.
// ─────────────────────────────────────────────────────────────
export type BrainUiKey =
  | 'modeGemini' | 'modeClassic' | 'modeAuto' | 'modeAi'
  | 'modeHelp' | 'fallbackTitle' | 'notUnderstoodTitle' | 'geminiModeOn' | 'geminiKeyMissing'
  | 'stepsTitle' | 'stepSkipped';

const BRAIN_UI: Record<VoiceAckLang, Record<BrainUiKey, string>> = {
  hi: {
    modeGemini: 'Gemini (AI voice brain)',
    modeClassic: 'Classic (fixed rules, bina network)',
    modeAuto: 'Auto (Gemini pehle, phir Classic)',
    modeAi: 'AI (koi bhi configured provider)',
    modeHelp: 'Bolo: "Gemini mode karo", "Classic mode karo" ya "Auto mode karo". Gemini sirf tool chunta hai; save hamesha aapke "haan" se hota hai.',
    fallbackTitle: 'Classic par chal raha hai',
    notUnderstoodTitle: 'Samajh nahi aaya',
    geminiModeOn: 'Gemini mode chalu',
    geminiKeyMissing: 'Gemini key server par nahi hai',
    stepsTitle: 'Kadam',
    stepSkipped: 'haan ke baad',
  },
  en: {
    modeGemini: 'Gemini (AI voice brain)',
    modeClassic: 'Classic (fixed rules, no network)',
    modeAuto: 'Auto (Gemini first, then Classic)',
    modeAi: 'AI (any configured provider)',
    modeHelp: 'Say "Gemini mode karo", "Classic mode karo" or "Auto mode karo". Gemini only picks tools; saving always needs your "haan".',
    fallbackTitle: 'Running on Classic',
    notUnderstoodTitle: "Didn't understand",
    geminiModeOn: 'Gemini mode on',
    geminiKeyMissing: 'Gemini key not set on server',
    stepsTitle: 'Steps',
    stepSkipped: 'after haan',
  },
  kn: {
    modeGemini: 'Gemini (AI ಧ್ವನಿ)',
    modeClassic: 'Classic (ನಿಯಮ, ನೆಟ್‌ವರ್ಕ್ ಇಲ್ಲದೆ)',
    modeAuto: 'Auto (ಮೊದಲು Gemini, ನಂತರ Classic)',
    modeAi: 'AI (ಯಾವುದೇ provider)',
    modeHelp: '"Gemini mode karo", "Classic mode karo" ಅಥವಾ "Auto mode karo" ಹೇಳಿ. ಉಳಿಸಲು ನಿಮ್ಮ "ಹೌದು" ಬೇಕು.',
    fallbackTitle: 'Classic ನಲ್ಲಿ ನಡೆಯುತ್ತಿದೆ',
    notUnderstoodTitle: 'ಅರ್ಥವಾಗಲಿಲ್ಲ',
    geminiModeOn: 'Gemini mode ಆನ್',
    geminiKeyMissing: 'Gemini key ಇಲ್ಲ',
    stepsTitle: 'ಹಂತಗಳು',
    stepSkipped: 'ಹೌದು ನಂತರ',
  },
  mr: {
    modeGemini: 'Gemini (AI आवाज)',
    modeClassic: 'Classic (नियम, नेटवर्कशिवाय)',
    modeAuto: 'Auto (आधी Gemini, मग Classic)',
    modeAi: 'AI (कोणताही provider)',
    modeHelp: '"Gemini mode karo", "Classic mode karo" किंवा "Auto mode karo" म्हणा. सेव्हसाठी तुमचे "हो" लागते.',
    fallbackTitle: 'Classic वर चालू आहे',
    notUnderstoodTitle: 'समजले नाही',
    geminiModeOn: 'Gemini mode चालू',
    geminiKeyMissing: 'Gemini key सर्व्हरवर नाही',
    stepsTitle: 'टप्पे',
    stepSkipped: 'हो नंतर',
  },
};

export function brainUi(lang: string | null | undefined, key: BrainUiKey): string {
  return BRAIN_UI[voiceAckLang(lang)][key] || BRAIN_UI.hi[key];
}
// ─────────────────────────────────────────────────────────────
// "Read this out" templates. Values always come from the database.
// Wording rule: forecasts say "anumaan"/"may". kn/mr unreviewed.
// ─────────────────────────────────────────────────────────────
export type ReadOutKind = 'order' | 'home' | 'screen';

const READ_OUT: Record<VoiceAckLang, Record<ReadOutKind, string>> = {
  hi: {
    order: '{name}. Total {total}. Advance {advance}. Baaqi {balance}.',
    home: '{open} khule order. {collect} rupaye baaqi. {risk} order risk mein, anumaan.',
    screen: 'Yeh {name} hai.',
  },
  en: {
    order: '{name}. Total {total}. Advance {advance}. Balance {balance}.',
    home: '{open} open orders. {collect} rupees to collect. {risk} orders may slip.',
    screen: 'This is {name}.',
  },
  kn: {
    order: '{name}. ಒಟ್ಟು {total}. ಮುಂಗಡ {advance}. ಬಾಕಿ {balance}.',
    home: '{open} ಆರ್ಡರ್. {collect} ರೂಪಾಯಿ ಬಾಕಿ. {risk} ಅಪಾಯದಲ್ಲಿ (ಅಂದಾಜು).',
    screen: 'ಇದು {name}.',
  },
  mr: {
    order: '{name}. एकूण {total}. आगाऊ {advance}. बाकी {balance}.',
    home: '{open} ऑर्डर उघड्या. {collect} रुपये बाकी. {risk} धोक्यात (अंदाज).',
    screen: 'हे {name} आहे.',
  },
};

export function readOutText(lang: string | null | undefined, kind: ReadOutKind, vars: Record<string, string | number>): string {
  let s = READ_OUT[voiceAckLang(lang)][kind] || READ_OUT.hi[kind];
  for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
  return s.replace(/\{[a-z]+\}/g, '').replace(/\s+/g, ' ').trim();
}