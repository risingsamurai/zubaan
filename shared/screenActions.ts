// shared/screenActions.ts — Screen-specific voice actions for each module
import type { VoiceAction } from './actionRegistry.js';

export const SCREEN_ACTIONS: VoiceAction[] = [
  // ═══ Promise Ledger ═══
  {
    id: 'promise-ledger.new-order',
    labels: { en: 'New Order', hi: 'नया ऑर्डर' },
    aliases: ['naya order', 'new order', 'order banao', 'नया ऑर्डर', 'ऑर्डर बनाओ'],
    category: 'screen', screen: 'promise-ledger', consequential: true,
    dataVoiceId: 'pl-new-order',
  },
  {
    id: 'promise-ledger.open-row',
    labels: { en: 'Open Order', hi: 'ऑर्डर खोलो' },
    aliases: ['order kholo', 'kholo', 'open order', 'ऑर्डर खोलो', 'wala kholo',
      'pehla kholo', 'doosra kholo', 'teesra kholo', 'last wala kholo',
      'pehla order kholo', 'doosra order', 'Sharma ji wala', 'Gupta ji wala'],
    category: 'screen', screen: 'promise-ledger', consequential: false,
    dataVoiceId: 'pl-open-row',
  },
  {
    id: 'promise-ledger.payment',
    labels: { en: 'Record Payment', hi: 'पेमेंट रिकॉर्ड करो' },
    aliases: ['payment record karo', 'payment', 'paisa aaya', 'ne diye', 'paid',
      'पेमेंट', 'पैसा आया', 'दिए'],
    category: 'screen', screen: 'promise-ledger', consequential: true,
    dataVoiceId: 'pl-payment',
  },
  {
    id: 'promise-ledger.history',
    labels: { en: 'Show History', hi: 'हिस्ट्री दिखाओ' },
    aliases: ['history dikhao', 'show history', 'ki history', 'ka history',
      'हिस्ट्री दिखाओ', 'हिस्ट्री'],
    category: 'screen', screen: 'promise-ledger', consequential: false,
    dataVoiceId: 'pl-history',
  },
  {
    id: 'promise-ledger.replay',
    labels: { en: 'Replay Recording', hi: 'रीप्ले सुनाओ' },
    aliases: ['replay sunao', 'kya bola tha', 'ne kya bola tha', 'replay', 'sunao',
      'रीप्ले', 'सुनाओ', 'क्या बोला था'],
    category: 'screen', screen: 'promise-ledger', consequential: false,
    dataVoiceId: 'pl-replay',
  },
  {
    id: 'promise-ledger.verify',
    labels: { en: 'Verify Record', hi: 'वेरिफ़ाई करो' },
    aliases: ['verify karo', 'verify', 'check karo', 'वेरिफ़ाई करो', 'वेरिफ़ाई'],
    category: 'screen', screen: 'promise-ledger', consequential: false,
    dataVoiceId: 'pl-verify',
  },
  {
    id: 'promise-ledger.send-link',
    labels: { en: 'Send Link', hi: 'लिंक भेजो' },
    aliases: ['link bhejo', 'whatsapp pe bhejo', 'send link', 'bhejo',
      'लिंक भेजो', 'व्हाट्सएप पे भेजो'],
    category: 'screen', screen: 'promise-ledger', consequential: true,
    dataVoiceId: 'pl-send',
  },
  {
    id: 'promise-ledger.filter',
    labels: { en: 'Filter Orders', hi: 'फ़िल्टर करो' },
    aliases: ['sirf pending dikhao', 'sirf at-risk dikhao', 'sab dikhao', 'filter',
      'pending wale', 'risk wale', 'all dikhao', 'सब दिखाओ'],
    category: 'screen', screen: 'promise-ledger', consequential: false,
    dataVoiceId: 'pl-filter',
  },
  {
    id: 'promise-ledger.close-card',
    labels: { en: 'Close Card', hi: 'कार्ड बंद करो' },
    aliases: ['card band karo', 'close', 'band karo card', 'close card', 'कार्ड बंद करो'],
    category: 'screen', screen: 'promise-ledger', consequential: false,
    dataVoiceId: 'pl-close',
  },
  {
    id: 'promise-ledger.date-change',
    labels: { en: 'Change Date', hi: 'तारीख बदलो' },
    aliases: ['delivery date badlo', 'tareekh badlo', 'date change karo',
      'तारीख बदलो', 'डिलीवरी डेट बदलो'],
    category: 'screen', screen: 'promise-ledger', consequential: true,
    dataVoiceId: 'pl-date',
  },

  // ═══ ChainMind ═══
  {
    id: 'chainmind.report-delay',
    labels: { en: 'Report Delay', hi: 'देरी रिपोर्ट करो' },
    aliases: ['nahi aaya', 'nahi aayi', 'delayed', 'not arrived', 'नहीं आया', 'देरी'],
    category: 'screen', screen: 'chainmind', consequential: true,
    dataVoiceId: 'cm-delay',
  },
  {
    id: 'chainmind.link-dep',
    labels: { en: 'Link Dependency', hi: 'डिपेंडेंसी जोड़ो' },
    aliases: ['chahiye', 'need', 'brake pad chahiye', 'part chahiye', 'चाहिए', 'add part'],
    category: 'screen', screen: 'chainmind', consequential: true,
    dataVoiceId: 'cm-link',
  },
  {
    id: 'chainmind.input-name',
    labels: { en: 'Part Name Input', hi: 'पार्ट का नाम लिखो' },
    aliases: ['part ka naam', 'material name'],
    category: 'screen', screen: 'chainmind', consequential: false,
    dataVoiceId: 'cm-input-name',
  },
  {
    id: 'chainmind.input-date',
    labels: { en: 'Part Date Input', hi: 'तारीख लिखो' },
    aliases: ['part date', 'expected date'],
    category: 'screen', screen: 'chainmind', consequential: false,
    dataVoiceId: 'cm-input-date',
  },
  {
    id: 'chainmind.send-whatsapp',
    labels: { en: 'WhatsApp Alert', hi: 'व्हाट्सएप अलर्ट भेजो' },
    aliases: ['whatsapp alert', 'whatsapp bhejo part delay'],
    category: 'screen', screen: 'chainmind', consequential: true,
    dataVoiceId: 'cm-send-whatsapp',
  },
  {
    id: 'chainmind.update',
    labels: { en: 'Update ETA', hi: 'अपडेट करो' },
    aliases: ['aayega', 'kal tak aayega', 'arrive', 'update', 'आएगा', 'mark arrived'],
    category: 'screen', screen: 'chainmind', consequential: true,
    dataVoiceId: 'cm-update',
  },
  {
    id: 'chainmind.open-row',
    labels: { en: 'Open Item', hi: 'आइटम खोलो' },
    aliases: ['kholo', 'open', 'pehla kholo', 'doosra kholo'],
    category: 'screen', screen: 'chainmind', consequential: false,
    dataVoiceId: 'cm-open-row',
  },
  {
    id: 'chainmind.filter',
    labels: { en: 'Filter Blocked', hi: 'सिर्फ ब्लॉक्ड दिखाओ' },
    aliases: ['sirf blocked dikhao', 'blocked wale', 'filter blocked'],
    category: 'screen', screen: 'chainmind', consequential: false,
    dataVoiceId: 'cm-filter',
  },

  // ═══ FutureSight ═══
  {
    id: 'futuresight.filter-risk',
    labels: { en: 'Filter At-Risk', hi: 'सिर्फ रिस्क वाले दिखाओ' },
    aliases: ['sirf at-risk dikhao', 'risk wale', 'at risk', 'filter risk',
      'sirf risk dikhao', 'risk dikhao'],
    category: 'screen', screen: 'futuresight', consequential: false,
    dataVoiceId: 'fs-filter',
  },
  {
    id: 'futuresight.open-row',
    labels: { en: 'Open Item', hi: 'आइटम खोलो' },
    aliases: ['kholo', 'open', 'pehla kholo', 'doosra kholo'],
    category: 'screen', screen: 'futuresight', consequential: false,
    dataVoiceId: 'fs-open-row',
  },
  {
    id: 'futuresight.notify',
    labels: { en: 'Notify Customer', hi: 'ग्राहक को सूचित करो' },
    aliases: ['customer ko batayein', 'notify customer', 'grahak ko suchit karo'],
    category: 'screen', screen: 'futuresight', consequential: true,
    dataVoiceId: 'fs-notify',
  },
  {
    id: 'futuresight.briefing',
    labels: { en: 'Morning Briefing', hi: 'सुबह का ब्रीफिंग' },
    aliases: ['briefing sunao', 'subah ka briefing', 'morning briefing', 'briefing'],
    category: 'screen', screen: 'futuresight', consequential: false,
    dataVoiceId: 'fs-briefing',
  },

  // ═══ VisualPromise ═══
  {
    id: 'visual-promise.create-spec',
    labels: { en: 'Create Spec', hi: 'नया स्पेक बनाओ' },
    aliases: ['naya spec', 'spec banao', 'create spec', 'new spec', 'नया स्पेक'],
    category: 'screen', screen: 'visual-promise', consequential: true,
    dataVoiceId: 'vp-create',
  },
  {
    id: 'visual-promise.revise',
    labels: { en: 'Revise Spec', hi: 'स्पेक बदलो' },
    aliases: ['colour change karo', 'color badlo', 'collar change', 'sleeve change',
      'revise spec', 'कलर बदलो'],
    category: 'screen', screen: 'visual-promise', consequential: true,
    dataVoiceId: 'vp-revise',
  },
  {
    id: 'visual-promise.share',
    labels: { en: 'Share Spec', hi: 'स्पेक भेजो' },
    aliases: ['spec bhejo', 'spec share', 'spec send', 'स्पेक भेजो'],
    category: 'screen', screen: 'visual-promise', consequential: true,
    dataVoiceId: 'vp-share',
  },

  // ═══ DisputeTwin ═══
  {
    id: 'dispute-twin.show',
    labels: { en: 'Show Dispute', hi: 'डिस्प्यूट दिखाओ' },
    aliases: ['dispute dikhao', 'vivaad dikhao', 'show dispute', 'विवाद दिखाओ', 'डिस्प्यूट दिखाओ'],
    category: 'screen', screen: 'dispute-twin', consequential: false,
    dataVoiceId: 'dt-show',
  },
  {
    id: 'dispute-twin.select-case',
    labels: { en: 'Select Dispute Case', hi: 'केस चुनो' },
    aliases: ['case chuno', 'yeh case dikhao', 'pehla case', 'doosra case'],
    category: 'screen', screen: 'dispute-twin', consequential: false,
    dataVoiceId: 'dt-select-case',
  },
  {
    id: 'dispute-twin.open-guest',
    labels: { en: 'Open Customer Link', hi: 'कस्टमर लिंक खोलो' },
    aliases: ['customer link kholo', 'guest link dekhein'],
    category: 'screen', screen: 'dispute-twin', consequential: false,
    dataVoiceId: 'dt-guest-link',
  },
  {
    id: 'dispute-twin.propose',
    labels: { en: 'Propose Resolution', hi: 'रिज़ॉल्यूशन प्रपोज़ करो' },
    aliases: ['resolution propose karo', 'propose resolution', 'resolve karo', 'रिज़ॉल्यूशन'],
    category: 'screen', screen: 'dispute-twin', consequential: true,
    dataVoiceId: 'dt-propose',
  },
  {
    id: 'dispute-twin.close',
    labels: { en: 'Close Dispute', hi: 'डिस्प्यूट बंद करो' },
    aliases: ['dispute band karo', 'close dispute', 'डिस्प्यूट बंद करो'],
    category: 'screen', screen: 'dispute-twin', consequential: true,
    dataVoiceId: 'dt-close',
  },

  // ═══ ServiceDNA ═══
  {
    id: 'service-dna.query',
    labels: { en: 'Query Service', hi: 'सर्विस हिस्ट्री' },
    aliases: ['bike ki history', 'service history', 'car ki history', 'सर्विस हिस्ट्री'],
    category: 'screen', screen: 'service-dna', consequential: false,
    dataVoiceId: 'sd-query',
  },
  {
    id: 'service-dna.search',
    labels: { en: 'Search Service Records', hi: 'सर्च करो' },
    aliases: ['service search karo', 'gaadi search karo'],
    category: 'screen', screen: 'service-dna', consequential: false,
    dataVoiceId: 'sd-search',
  },
  {
    id: 'service-dna.clear',
    labels: { en: 'Clear Filter', hi: 'फ़िल्टर हटाओ' },
    aliases: ['clear filter', 'filter hatao'],
    category: 'screen', screen: 'service-dna', consequential: false,
    dataVoiceId: 'sd-clear',
  },
  {
    id: 'service-dna.add',
    labels: { en: 'Add Record', hi: 'सर्विस रिकॉर्ड जोड़ो' },
    aliases: ['service record jodo', 'service add', 'add record', 'सर्विस रिकॉर्ड जोड़ो'],
    category: 'screen', screen: 'service-dna', consequential: true,
    dataVoiceId: 'sd-add',
  },

  // ═══ DailyHisaab ═══
  {
    id: 'daily-hisaab.view',
    labels: { en: 'View Hisaab', hi: 'हिसाब देखो' },
    aliases: ['aaj ka hisaab', 'hisaab dikhao', 'show hisaab', 'हिसाब दिखाओ'],
    category: 'screen', screen: 'daily-hisaab', consequential: false,
    dataVoiceId: 'dh-view',
  },

  // ═══ Settings ═══
  {
    id: 'settings.demo-reset',
    labels: { en: 'Reset Demo', hi: 'डेमो रीसेट करो' },
    aliases: ['demo reset karo', 'demo reset', 'reset', 'डेमो रीसेट'],
    category: 'screen', screen: 'settings', consequential: true,
    dataVoiceId: 'st-reset',
  },
  {
    id: 'settings.change-provider',
    labels: { en: 'Change Provider', hi: 'प्रोवाइडर बदलो' },
    aliases: ['provider change karo', 'change provider', 'प्रोवाइडर बदलो'],
    category: 'screen', screen: 'settings', consequential: false,
    dataVoiceId: 'st-provider',
  },
  {
    id: 'settings.input-url',
    labels: { en: 'Input Base URL', hi: 'बेस यूआरएल लिखो' },
    aliases: ['base url likho', 'enter base url'],
    category: 'screen', screen: 'settings', consequential: false,
    dataVoiceId: 'st-input-url',
  },
  {
    id: 'settings.set-base-url',
    labels: { en: 'Set Base URL', hi: 'बेस URL सेट करो' },
    aliases: ['base url set karo', 'public url', 'बेस यूआरएल', 'save url'],
    category: 'screen', screen: 'settings', consequential: false,
    dataVoiceId: 'st-url',
  },
  {
    id: 'settings.silence',
    labels: { en: 'Change Silence Threshold', hi: 'साइलेंस टाइमआउट बदलो' },
    aliases: ['silence timeout badlo', 'silence 2 second karo'],
    category: 'screen', screen: 'settings', consequential: false,
    dataVoiceId: 'st-silence',
  },

  // ═══ Checklist ═══
  {
    id: 'checklist.run-phrase',
    labels: { en: 'Run Phrase', hi: 'फ्रेज़ चलाओ' },
    aliases: ['yeh phrase chalao', 'run this', 'is phrase ko chalao'],
    category: 'screen', screen: 'checklist', consequential: false,
    dataVoiceId: 'ck-run',
  },
  {
    id: 'checklist.close',
    labels: { en: 'Close Result', hi: 'रिज़ल्ट बंद करो' },
    aliases: ['result band karo', 'close checklist result'],
    category: 'screen', screen: 'checklist', consequential: false,
    dataVoiceId: 'ck-close-result',
  },
  {
    id: 'checklist.filter',
    labels: { en: 'Filter Checklist', hi: 'कैटेगरी चुनो' },
    aliases: ['category chuno', 'checklist filter'],
    category: 'screen', screen: 'checklist', consequential: false,
    dataVoiceId: 'ck-filter-category',
  },
  {
    id: 'checklist.search',
    labels: { en: 'Search Checklist', hi: 'चेकलिस्ट सर्च' },
    aliases: ['search checklist', 'checklist mein dhoondo'],
    category: 'screen', screen: 'checklist', consequential: false,
    dataVoiceId: 'ck-search',
  },
  {
    id: 'checklist.toggle',
    labels: { en: 'Toggle Checkbox', hi: 'चेक/अनचेक करो' },
    aliases: ['check karo', 'uncheck karo', 'tick karo', 'untick'],
    category: 'screen', screen: 'checklist', consequential: false,
    dataVoiceId: 'ck-toggle',
  },
  {
    id: 'checklist.toggle-all',
    labels: { en: 'Toggle All Checks', hi: 'सब चेक/अनचेक करो' },
    aliases: ['toggle all', 'sab check karo', 'sab uncheck'],
    category: 'screen', screen: 'checklist', consequential: false,
    dataVoiceId: 'ck-toggle-all',
  },

  // ═══ Home ═══
  {
    id: 'home.open-module',
    labels: { en: 'Open Module', hi: 'मॉड्यूल खोलो' },
    aliases: ['kholo', 'open', 'pehla kholo', 'doosra kholo', 'sabhi dekhein'],
    category: 'screen', screen: 'home', consequential: false,
    dataVoiceId: 'home-open-row',
  },

  // ═══ Debug & Panels ═══
  {
    id: 'debug.close',
    labels: { en: 'Close Debug', hi: 'डीबग बंद करो' },
    aliases: ['debug band karo', 'close debug'],
    category: 'screen', screen: 'debug', consequential: false,
    dataVoiceId: 'debug-close',
  },
  {
    id: 'debug.input',
    labels: { en: 'Debug Input', hi: 'कमांड लिखो' },
    aliases: ['command type karo'],
    category: 'screen', screen: 'debug', consequential: false,
    dataVoiceId: 'debug-input',
  },
  {
    id: 'debug.send',
    labels: { en: 'Send Debug Command', hi: 'कमांड भेजो' },
    aliases: ['send command', 'bhejo command'],
    category: 'screen', screen: 'debug', consequential: false,
    dataVoiceId: 'debug-send',
  },

  // ═══ Voice Test ═══
  {
    id: 'voice-test.run',
    labels: { en: 'Run Diagnostics', hi: 'डायग्नोस्टिक्स चलाओ' },
    aliases: ['run diagnostics', 'test chalao'],
    category: 'screen', screen: 'voice-test', consequential: false,
    dataVoiceId: 'vt-run',
  },
  {
    id: 'voice-test.close',
    labels: { en: 'Close Voice Test', hi: 'टेस्ट बंद करो' },
    aliases: ['voice test band karo'],
    category: 'screen', screen: 'voice-test', consequential: false,
    dataVoiceId: 'vt-close',
  },

  // ═══ Trace Panel ═══
  {
    id: 'trace.clear',
    labels: { en: 'Clear Trace', hi: 'ट्रेस साफ़ करो' },
    aliases: ['clear trace', 'trace saaf karo'],
    category: 'screen', screen: 'trace', consequential: false,
    dataVoiceId: 'trace-clear',
  },
  {
    id: 'trace.close',
    labels: { en: 'Close Trace', hi: 'ट्रेस बंद करो' },
    aliases: ['close trace', 'trace band karo'],
    category: 'screen', screen: 'trace', consequential: false,
    dataVoiceId: 'trace-close',
  },
  {
    id: 'trace.export',
    labels: { en: 'Export Trace', hi: 'ट्रेस एक्सपोर्ट करो' },
    aliases: ['export trace', 'trace save karo'],
    category: 'screen', screen: 'trace', consequential: false,
    dataVoiceId: 'trace-export',
  },
  {
    id: 'trace.filter',
    labels: { en: 'Filter Trace', hi: 'ट्रेस फ़िल्टर' },
    aliases: ['filter trace'],
    category: 'screen', screen: 'trace', consequential: false,
    dataVoiceId: 'trace-filter',
  },
  {
    id: 'trace.pause',
    labels: { en: 'Pause/Resume Trace', hi: 'ट्रेस पॉज़ करो' },
    aliases: ['pause trace', 'resume trace'],
    category: 'screen', screen: 'trace', consequential: false,
    dataVoiceId: 'trace-pause',
  },
];
