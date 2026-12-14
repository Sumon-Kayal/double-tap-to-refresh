/* Copyright (C) 2026 Sumon Kayal
 * SPDX-License-Identifier: GPL-3.0-only */
/* Browser UI locale, with small content-script labels; full settings translations load only in options. */
(() => {
  'use strict';
  const labels = {
  "en": [
    "Refresh page",
    "Double-tap to refresh"
  ],
  "bn": [
    "পৃষ্ঠা রিফ্রেশ করুন",
    "রিফ্রেশ করতে দুবার ট্যাপ করুন"
  ],
  "hi": [
    "पृष्ठ रीफ़्रेश करें",
    "रीफ़्रेश करने के लिए दो बार टैप करें"
  ],
  "as": [
    "পৃষ্ঠা ৰিফ্ৰেছ কৰক",
    "ৰিফ্ৰেছ কৰিবলৈ দুবাৰ টেপ কৰক"
  ],
  "gu": [
    "પૃષ્ઠ રિફ્રેશ કરો",
    "રિફ્રેશ કરવા બે વાર ટેપ કરો"
  ],
  "kn": [
    "ಪುಟ ರಿಫ್ರೆಶ್ ಮಾಡಿ",
    "ರಿಫ್ರೆಶ್ ಮಾಡಲು ಎರಡು ಬಾರಿ ಟ್ಯಾಪ್ ಮಾಡಿ"
  ],
  "ml": [
    "പേജ് പുതുക്കുക",
    "പുതുക്കാൻ രണ്ടുതവണ ടാപ്പ് ചെയ്യുക"
  ],
  "mr": [
    "पृष्ठ रीफ्रेश करा",
    "रीफ्रेश करण्यासाठी दोनदा टॅप करा"
  ],
  "ne": [
    "पृष्ठ रिफ्रेस गर्नुहोस्",
    "रिफ्रेस गर्न दुई पटक ट्याप गर्नुहोस्"
  ],
  "or": [
    "ପୃଷ୍ଠା ରିଫ୍ରେସ୍ କରନ୍ତୁ",
    "ରିଫ୍ରେସ୍ ପାଇଁ ଦୁଇଥର ଟ୍ୟାପ୍ କରନ୍ତୁ"
  ],
  "pa-Guru": [
    "ਪੰਨਾ ਰਿਫ੍ਰੈਸ਼ ਕਰੋ",
    "ਰਿਫ੍ਰੈਸ਼ ਕਰਨ ਲਈ ਦੋ ਵਾਰ ਟੈਪ ਕਰੋ"
  ],
  "ta": [
    "பக்கத்தைப் புதுப்பிக்கவும்",
    "புதுப்பிக்க இருமுறை தட்டவும்"
  ],
  "te": [
    "పేజీని రిఫ్రెష్ చేయండి",
    "రిఫ్రెష్ చేయడానికి రెండుసార్లు ట్యాప్ చేయండి"
  ],
  "ur": [
    "صفحہ تازہ کریں",
    "تازہ کرنے کے لیے دو بار ٹیپ کریں"
  ],
  "mai": [
    "पृष्ठ रिफ्रेश करू",
    "रिफ्रेश करबाक लेल दू बेर टैप करू"
  ],
  "doi": [
    "सफे गी रिफ्रेश करो",
    "रिफ्रेश करने आस्तै दो बारी टैप करो"
  ],
  "kok": [
    "पान रिफ्रेश करात",
    "रिफ्रेश करपाक दोन फावटी टॅप करात"
  ],
  "sa": [
    "पृष्ठं पुनर्भरयतु",
    "पुनर्भरणाय द्विवारं स्पृशतु"
  ],
  "es": [
    "Actualizar página",
    "Toca dos veces para actualizar"
  ],
  "fr": [
    "Actualiser la page",
    "Touchez deux fois pour actualiser"
  ],
  "de": [
    "Seite aktualisieren",
    "Zum Aktualisieren doppelt tippen"
  ],
  "pt": [
    "Atualizar página",
    "Toque duas vezes para atualizar"
  ],
  "ru": [
    "Обновить страницу",
    "Нажмите дважды для обновления"
  ],
  "ar": [
    "تحديث الصفحة",
    "انقر مرتين للتحديث"
  ],
  "zh-Hans": [
    "刷新页面",
    "双击刷新"
  ],
  "zh-Hant": [
    "重新整理頁面",
    "輕觸兩次重新整理"
  ],
  "ja": [
    "ページを再読み込み",
    "ダブルタップで再読み込み"
  ],
  "ko": [
    "페이지 새로고침",
    "두 번 탭하여 새로고침"
  ],
  "id": [
    "Muat ulang halaman",
    "Ketuk dua kali untuk memuat ulang"
  ],
  "tr": [
    "Sayfayı yenile",
    "Yenilemek için çift dokun"
  ],
  "it": [
    "Aggiorna pagina",
    "Tocca due volte per aggiornare"
  ],
  "vi": [
    "Làm mới trang",
    "Chạm hai lần để làm mới"
  ],
  "th": [
    "รีเฟรชหน้า",
    "แตะสองครั้งเพื่อรีเฟรช"
  ],
  "fa": [
    "تازه‌سازی صفحه",
    "برای تازه‌سازی دو بار ضربه بزنید"
  ],
  "brx": [
    "बिलाइखौ रिफ्रेस खालाम",
    "रिफ्रेस खालामनो खेबनै टेप खालाम"
  ],
  "ks-Arab": [
    "صفحہ رِفرٛیش کٔرِو",
    "رِفرٛیش کرنہٕ خٲطرٕ زٕ لٹہِ ٹیپ کٔرِو"
  ],
  "mni-Beng": [
    "পেজ রিফ্রেশ তৌ",
    "রিফ্রেশ তৌনবা অনীরক টেপ তৌ"
  ],
  "sat-Latn": [
    "Page refresh me",
    "Refresh lagi bar dhao tap me"
  ],
  "sd-Arab": [
    "صفحو ريفريش ڪريو",
    "ريفريش ڪرڻ لاءِ ٻه ڀيرا ٽيپ ڪريو"
  ]
};
  const aliases = Object.freeze({ in: 'id', od: 'or', pa: 'pa-Guru', ks: 'ks-Arab', sd: 'sd-Arab', mni: 'mni-Beng', sat: 'sat-Latn' });
  const available = new Map(Object.keys(labels).map(tag => [tag.toLowerCase(), tag]));
  function resolve(language) {
    const tag = String(language || '').replace(/_/g, '-').toLowerCase();
    const parts = tag.split('-');
    if (parts[0] === 'zh') return parts.includes('hant') || (!parts.includes('hans') && parts.some(part => ['tw', 'hk', 'mo'].includes(part))) ? 'zh-Hant' : 'zh-Hans';
    // Punjabi has only a Gurmukhi catalog; do not substitute it for Shahmukhi.
    if (parts[0] === 'pa' && (/^[a-z]{4}$/.test(parts[1] || '') ? parts[1] !== 'guru' : parts[1] === 'pk')) return 'en';
    const alias = Object.hasOwn(aliases, parts[0]) ? aliases[parts[0]] : '';
    const script = /^[a-z]{4}$/.test(parts[1] || '') ? parts[1] : '';
    if (script && alias.includes('-') && alias.split('-')[1].toLowerCase() !== script) return 'en';
    return available.get(tag) || available.get(parts.slice(0, 2).join('-')) ||
      available.get(alias.toLowerCase()) || available.get(parts[0]) || 'en';
  }
  function browserLocale() {
    try {
      const api = globalThis.browser ?? globalThis.chrome;
      const language = api?.i18n?.getUILanguage?.();
      if (language) return language;
    } catch (_) { /* fallback for browsers lacking the API */ }
    return globalThis.navigator?.language || 'en';
  }
  let preference = 'auto';
  let language = resolve(browserLocale());
  const direction = () => /^(ar|fa|ur|ks|sd)(-|$)/.test(language) ? 'rtl' : 'ltr';
  function setPreference(value) {
    preference = typeof value === 'string' && available.has(value.toLowerCase()) ? available.get(value.toLowerCase()) : 'auto';
    language = preference === 'auto' ? resolve(browserLocale()) : preference;
    return preference;
  }
  function label(key, fallback) {
    const index = key === 'refreshPage' ? 0 : key === 'refreshTitle' ? 1 : -1;
    return labels[language]?.[index] || fallback;
  }
  function lookup(catalog, key) {
    return catalog && Object.hasOwn(catalog, key) ? catalog[key] : undefined;
  }
  function translate(key, fallback, values = {}) {
    const catalogs = globalThis.DTRMessages;
    const message = lookup(catalogs?.[language], key) ?? lookup(catalogs?.en, key) ?? fallback;
    return String(message).replace(/\{(\w+)\}/g, (match, name) => Object.hasOwn(values, name) ? String(values[name]) : match);
  }
  function apply(doc) {
    doc.documentElement.lang = language;
    doc.documentElement.dir = direction();
    for (const el of doc.querySelectorAll('[data-i18n]')) {
      const key = el.dataset.i18n;
      const translated = lookup(globalThis.DTRMessages?.[language], key);
      el.textContent = translate(key, el.textContent);
      if (!translated && language !== 'en') { el.lang = 'en'; el.dir = 'ltr'; }
      else { el.removeAttribute?.('lang'); el.removeAttribute?.('dir'); }
    }
    for (const el of doc.querySelectorAll('[data-i18n-aria]')) {
      el.setAttribute('aria-label', translate(el.dataset.i18nAria, el.getAttribute('aria-label')));
    }
    const notice = doc.getElementById('license-text');
    if (notice) { notice.lang = 'en'; notice.dir = 'ltr'; }
    const link = doc.querySelector?.('[data-i18n="viewLicense"]');
    if (link && globalThis.DTRMessages?.[language]?.viewLicense) { link.lang = language; link.dir = direction(); }
  }
  globalThis.DTRLocale = Object.freeze({ resolve, setPreference, get preference() { return preference; }, get language() { return language; }, get direction() { return direction(); }, label, translate, apply, supported: Object.freeze(Object.keys(labels)) });
})();
