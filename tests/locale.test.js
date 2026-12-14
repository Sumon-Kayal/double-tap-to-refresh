'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname, '..', 'src', name), 'utf8');
function load(language, navigatorLanguage = 'en', exposeAPI = true) {
  const ctx = vm.createContext({
    chrome: exposeAPI ? { i18n: { getUILanguage: () => language } } : {},
    navigator: { language: navigatorLanguage }
  });
  vm.runInContext(read('locale.js'), ctx);
  vm.runInContext(read('locales.js'), ctx);
  return ctx;
}

test('all 22 Indian languages and international catalogs resolve from browser UI locale', () => {
  const indian = ['as', 'bn', 'brx', 'doi', 'gu', 'hi', 'kn', 'ks', 'kok', 'mai', 'ml', 'mni', 'mr', 'ne', 'or', 'pa', 'sa', 'sat', 'sd', 'ta', 'te', 'ur'];
  const { DTRLocale: locale, DTRMessages: messages } = load('bn-IN', 'en-US');
  assert.equal(locale.language, 'bn');
  assert.equal(locale.label('refreshPage', 'Refresh page'), messages.bn.refreshPage);
  assert.equal(locale.supported.length, 39);
  assert.deepEqual(new Set(locale.supported), new Set(Object.keys(messages)));
  for (const lang of indian) assert.notEqual(locale.resolve(lang + '-IN'), 'en', lang);
  for (const [input, expected] of [
    ['en-US', 'en'], ['pt-BR', 'pt'], ['ZH_hant_TW', 'zh-Hant'], ['zh-CN', 'zh-Hans'],
    ['zh-HK', 'zh-Hant'], ['zh-Hans-TW', 'zh-Hans'], ['pa-IN', 'pa-Guru'],
    ['ks-IN', 'ks-Arab'], ['sd-PK', 'sd-Arab'], ['mni-IN', 'mni-Beng'],
    ['sat-IN', 'sat-Latn'], ['xx-ZZ', 'en'], ['__proto__', 'en'], ['constructor', 'en'], ['', 'en'],
  ]) assert.equal(locale.resolve(input), expected, input);
  assert.equal(load(undefined, 'fr-CA', false).DTRLocale.language, 'fr');
  assert.equal(load('xx-ZZ', 'hi-IN').DTRLocale.language, 'en');
  assert.equal(load('ur-PK').DTRLocale.direction, 'rtl');
  assert.equal(load('ar-EG').DTRLocale.direction, 'rtl');
  assert.equal(load('fa-IR').DTRLocale.direction, 'rtl');
  assert.equal(load('bn-IN').DTRLocale.direction, 'ltr');
});

test('Punjabi automatic locale selection respects the requested script', () => {
  for (const tag of ['pa-PK', 'pa-Arab', 'pa-Arab-PK', 'pa-Arab-IN', 'PA_arab_PK', 'pa-Latn', 'pa-PK-u-nu-arab']) {
    const { DTRLocale: locale, DTRMessages: messages } = load(tag);
    assert.equal(locale.language, 'en', tag);
    assert.equal(locale.direction, 'ltr', tag);
    assert.equal(locale.label('refreshPage', ''), messages.en.refreshPage, tag);
    assert.equal(locale.translate('appearance', ''), messages.en.appearance, tag);
    assert.equal(locale.setPreference('pa-Guru'), 'pa-Guru', tag);
    assert.equal(locale.setPreference('auto'), 'auto', tag);
    assert.equal(locale.language, 'en', tag);
  }
  for (const tag of ['pa', 'pa-IN', 'pa-Guru', 'pa-Guru-IN', 'pa-Guru-PK']) {
    assert.equal(load(tag).DTRLocale.language, 'pa-Guru', tag);
  }
});

test('script-specific aliases do not substitute another writing system', () => {
  for (const tag of ['ks-Deva', 'KS_deva_IN', 'mni-Mtei', 'sd-Deva-IN', 'sat-Olck-IN']) {
    const { DTRLocale: locale, DTRMessages: messages } = load(tag);
    assert.equal(locale.language, 'en', tag);
    assert.equal(locale.direction, 'ltr', tag);
    assert.equal(locale.label('refreshPage', ''), messages.en.refreshPage, tag);
  }
  for (const tag of ['ks-Arab', 'mni-Beng-IN', 'sd-Arab-PK', 'sat-Latn-IN']) {
    assert.notEqual(load(tag).DTRLocale.language, 'en', tag);
  }
});

test('every catalog has all messages and preserves placeholders', () => {
  const { DTRMessages: messages, DTRLocale: locale } = load('sat-IN');
  const baseline = Object.keys(messages.en).sort();
  assert.equal(baseline.length, 41);
  const placeholders = value => [...value.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort();
  for (const [tag, catalog] of Object.entries(messages)) {
    assert.ok(catalog.refreshPage && catalog.refreshTitle, tag);
    assert.equal(catalog.glass, 'Liquid Glass', tag);
    assert.deepEqual(Object.keys(catalog).sort(), baseline, tag);
    for (const [key, value] of Object.entries(catalog)) {
      assert.ok(baseline.includes(key), tag + ':' + key);
      assert.ok(typeof value === 'string' && value.trim(), tag + ':' + key);
      assert.deepEqual(placeholders(value), placeholders(messages.en[key]), tag + ':' + key);
    }
  }
  assert.equal(locale.translate('appearance', 'Appearance'), messages['sat-Latn'].appearance);
  assert.equal(load('xx-ZZ').DTRLocale.translate('appearance', 'Appearance'), 'Appearance');
  assert.equal(locale.translate('constructor', 'Unknown'), 'Unknown');
  assert.equal(locale.translate('timingMiss', '', { gap: 500, limit: 350 }), messages['sat-Latn'].timingMiss.replace('{gap}', '500').replace('{limit}', '350'));
  // Simulate a missing translation in a future catalog without shipping an incomplete one.
  const incomplete = load('sat-IN');
  incomplete.DTRMessages = { ...incomplete.DTRMessages, 'sat-Latn': {} };
  assert.equal(incomplete.DTRLocale.translate('appearance', ''), messages.en.appearance);
  assert.match(load('bn').DTRLocale.translate('timingOk', '', { gap: 200 }), /200/);
  for (const match of read('options.html').matchAll(/data-i18n(?:-aria)?="([^"]+)"/g)) assert.ok(baseline.includes(match[1]), match[1]);
});

test('manual language override and browser default are reversible, validated and RTL aware', () => {
  const { DTRLocale: locale, DTRMessages: messages } = load('bn-IN');
  assert.equal(locale.preference, 'auto');
  assert.equal(locale.setPreference('ar'), 'ar');
  assert.equal(locale.direction, 'rtl');
  assert.equal(locale.translate('language', ''), messages.ar.language);
  assert.equal(locale.label('refreshPage', ''), messages.ar.refreshPage);
  assert.equal(locale.setPreference('en'), 'en');
  assert.equal(locale.direction, 'ltr');
  assert.equal(locale.setPreference('auto'), 'auto');
  assert.equal(locale.language, 'bn');
  assert.equal(locale.setPreference('constructor'), 'auto');
  assert.equal(locale.language, 'bn');
  const options = [...read('options.html').matchAll(/<option value="([^"]+)"/g)].map(m => m[1]);
  assert.equal(options[0], 'auto');
  assert.deepEqual(options.slice(1).sort(), [...locale.supported].sort());
});

test('localization updates text and accessibility attributes without changing the legal text', () => {
  const { DTRLocale: locale, DTRMessages: messages } = load('ar-EG');
  const element = { dataset: { i18n: 'appearance' }, textContent: 'Appearance' };
  const heading = { dataset: { i18n: 'extensionName' }, textContent: 'Double Tap to Refresh' };
  const title = { dataset: { i18n: 'extensionName' }, textContent: 'Double Tap to Refresh' };
  const label = { dataset: { i18nAria: 'previewLabel' }, getAttribute: () => 'Preview', setAttribute(key, value) { this[key] = value; } };
  const notice = { textContent: 'English GPL legal text' };
  const doc = {
    documentElement: {}, querySelectorAll: selector => selector === '[data-i18n]' ? [element, heading, title] : [label],
    getElementById: () => notice, querySelector: () => null
  };
  locale.apply(doc);
  assert.equal(doc.documentElement.lang, 'ar');
  assert.equal(doc.documentElement.dir, 'rtl');
  assert.equal(element.textContent, messages.ar.appearance);
  assert.equal(heading.textContent, messages.ar.extensionName);
  assert.equal(title.textContent, messages.ar.extensionName);
  locale.setPreference('bn');
  locale.apply(doc);
  assert.equal(heading.textContent, messages.bn.extensionName);
  assert.equal(title.textContent, messages.bn.extensionName);
  locale.setPreference('en');
  locale.apply(doc);
  assert.equal(heading.textContent, 'Double Tap to Refresh');
  assert.equal(title.textContent, 'Double Tap to Refresh');
  locale.setPreference('ar');
  locale.apply(doc);
  assert.equal(label['aria-label'], messages.ar.previewLabel);
  assert.equal(notice.lang, 'en');
  assert.equal(notice.dir, 'ltr');
  assert.equal(notice.textContent, 'English GPL legal text');
  assert.match(read('options.html'), /<script src="locale\.js"><\/script>\s*<script src="locales\.js"><\/script>\s*<script src="shared\.js"><\/script>/);
  assert.match(read('shared.js'), /locale\?\.label\('refreshPage'/);
  assert.doesNotMatch(read('locales.js') + read('locale.js'), /\bfetch\(|\bXMLHttpRequest\b|innerHTML/);
});


test('the language selector precedes the unchanged appearance and behavior controls', () => {
  const html = read('options.html');
  const groups = [...html.matchAll(/<section class="group" aria-labelledby="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(groups, ['language-title', 'appearance-title', 'behavior-title']);
  assert.ok(html.indexOf('class="preview"') < html.indexOf('aria-labelledby="language-title"'));
  const appearance = html.match(/<section class="group" aria-labelledby="appearance-title">[\s\S]*?<\/section>/)[0];
  const controls = [...appearance.matchAll(/<input\b[^>]*\bid="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(controls, ['look-dark', 'look-light', 'look-glass', 'size', 'transparency']);
  assert.doesNotMatch(appearance, /<select/);
});


test('native extension names agree with the custom catalog for supported browser locales', () => {
  const { DTRMessages: messages } = load('en');
  const native = {"ar":"ar","bn":"bn","de":"de","en":"en","es":"es","fa":"fa","fr":"fr","gu":"gu","hi":"hi","id":"id","it":"it","ja":"ja","kn":"kn","ko":"ko","ml":"ml","mr":"mr","pt_BR":"pt","pt_PT":"pt","ru":"ru","ta":"ta","te":"te","th":"th","tr":"tr","vi":"vi","zh_CN":"zh-Hans","zh_TW":"zh-Hant"};
  const directory = path.join(__dirname, '..', 'src', '_locales');
  assert.deepEqual(fs.readdirSync(directory).sort(), Object.keys(native).sort());
  for (const [tag, source] of Object.entries(native)) {
    const value = JSON.parse(read('_locales/' + tag + '/messages.json'));
    assert.equal(value.extensionName.message, messages[source].extensionName, tag);
  }
  assert.match(read('options.html'), /<title data-i18n="extensionName">/);
  assert.match(read('options.html'), /<h1 data-i18n="extensionName">/);
});
