// Five languages over two written ones (js/locale.js, locales/*.json).
// Run with: node tests/i18n.test.mjs
//
// What fails the run: a locale file out of step with the code (run node tools/i18n-extract.mjs),
// a translation whose {placeholders} differ from its source, an em dash in a translation, an
// id the code does not have, and the pinned behaviour of detection, fallback and the
// Traditional to Simplified map. What is only reported: how much of each locale is filled.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as L from '../js/locale.js';
import { STRINGS, t, setLang, getLang } from '../js/i18n.js';
import { LENSES, lensForTopics, rewriteText, fill } from '../js/lenses.js';
import { MODES_TEXT } from '../js/modes/text.js';
import { TEXT as RES_TEXT } from '../js/resources/text.js';
import { resourcesFor, REGIONS, FINDER_REGIONS, regionForZone, regionLabel, LINES_CHECKED } from '../js/safety.js';
import { toSimplified, T2S_WORDS } from '../js/zh-t2s.js';
import { famousLines } from '../js/langlab/clues.js';
import { findClues } from '../js/langlab/clues.js';
import { themeLine } from '../js/bedtime.js';
import { aiLangOk } from '../js/lens-llm.js';

let passed = 0;
const tests = [];
const test = (name, fn) => tests.push([name, fn]);
const root = fileURLToPath(new URL('..', import.meta.url));
const readJson = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const SOURCE = readJson('locales/_source.json');
const FILES = { ja: readJson('locales/ja.json'), es: readJson('locales/es.json'), 'zh-CN': readJson('locales/zh-CN.json') };
const BASE = { ja: 'en', es: 'en', 'zh-CN': 'zh' };
const holders = (s) => [...new Set(String(s).match(/\{[A-Za-z_$0-9][\w$]*\}/g) || [])].sort();

test('locale codes, table keys, html lang and names in their own language', () => {
  assert.deepEqual(L.LOCALE_CODES, ['zh-TW', 'zh-CN', 'en', 'ja', 'es']);
  assert.deepEqual(L.LOCALE_CODES.map(L.lkey), ['zh', 'zh-CN', 'en', 'ja', 'es']);
  assert.deepEqual(L.LOCALE_CODES.map(L.htmlLang), ['zh-Hant-TW', 'zh-Hans-CN', 'en', 'ja', 'es']);
  assert.deepEqual(L.LOCALES.map((l) => l.name), ['繁體中文', '简体中文', 'English', '日本語', 'Español']);
  assert.deepEqual(L.LOCALE_CODES.map(L.baseKey), ['zh', 'zh', 'en', 'en', 'en']);
  // the short names on the header's language button
  assert.deepEqual(L.LOCALES.map((l) => l.short), ['繁中', '简中', 'EN', '日本語', 'ES']);
  assert.deepEqual(L.LOCALE_CODES.map(L.isWide), [true, true, false, true, false]);
  assert.equal(L.lkey('zh'), 'zh');
  assert.equal(L.lkey('fr'), 'en');
});

test('detection: the saved choice is the caller\'s; then the browser list; then English', () => {
  const cases = { 'zh-Hans': 'zh-CN', 'zh-Hans-CN': 'zh-CN', 'zh-CN': 'zh-CN', 'zh-SG': 'zh-CN', 'zh-Hant': 'zh-TW', 'zh-TW': 'zh-TW', 'zh-HK': 'zh-TW', 'zh-Hant-HK': 'zh-TW', zh: 'zh-TW', 'zh-Hans-TW': 'zh-CN', 'zh-Hant-CN': 'zh-TW', ja: 'ja', 'ja-JP': 'ja', es: 'es', 'es-MX': 'es', 'es-419': 'es', 'es-US': 'es', en: 'en', 'en-GB': 'en', zh_CN: 'zh-CN' };
  for (const [tag, want] of Object.entries(cases)) assert.equal(L.matchLocale(tag), want, tag);
  for (const tag of ['fr', 'de-DE', 'ko', 'pt-BR', '', 'esperanto', 'jam']) assert.equal(L.matchLocale(tag), null, tag);
  assert.equal(L.detectLocale(['fr-FR', 'es-MX', 'en']), 'es');
  assert.equal(L.detectLocale(['ko', 'de']), 'en');
  assert.equal(L.detectLocale([]), 'en');
  assert.equal(L.detectLocale(['zh-Hans-CN', 'zh-TW']), 'zh-CN');
});

test('the locale files are in step with the code (node tools/i18n-extract.mjs --check)', () => {
  try {
    execFileSync(process.execPath, ['tools/i18n-extract.mjs', '--check', '--quiet'], { cwd: root, stdio: 'pipe' });
  } catch (e) {
    assert.fail(`run node tools/i18n-extract.mjs\n${e.stderr}`);
  }
});

test('every string has an id, both written languages, and no function is left in code', () => {
  const rows = Object.entries(SOURCE);
  assert.ok(rows.length > 3000, `only ${rows.length} strings`);
  for (const [id, r] of rows) {
    assert.ok(/^[A-Za-z][\w-]*(?:\.[^.]+)+$/.test(id), id);
    assert.ok(!r.complex, `${id}: a string function that is more than a template; make it one (js/locale.js templateOf)`);
    assert.equal(typeof r.zh, 'string', `${id}: no zh`);
    assert.equal(typeof r.en, 'string', `${id}: no en`);
  }
  // the namespaces every part of the app registers
  const ns = new Set(rows.map(([id]) => id.split('.')[0]));
  for (const want of ['i18n', 'app', 'lenses', 'lensView', 'bedtime', 'night', 'extras', 'composer', 'questions', 'prompts', 'writing', 'calm', 'breathe', 'search', 'policy', 'voiceReport', 'scene', 'aiChat', 'safety', 'modes', 'decks', 'paths', 'supportMap', 'resources', 'data', 'languageView', 'langMeta', 'langReport', 'share', 'clues']) assert.ok(ns.has(want), `namespace ${want}`);
  // data files: resource cards and the gentle list
  for (const p of ['data.tw.entries.tw-1925.name', 'data.us.', 'data.counties.', 'data.recs.items.totoro.why']) assert.ok(rows.some(([id]) => id.startsWith(p)), p);
  // every module that calls loc() was loaded by the extractor (it exits 1 otherwise), and
  // nothing with strings hides in a browser-only module
  assert.ok(!/\bloc\(/.test(readFileSync(new URL('../js/app.js', import.meta.url), 'utf8')));
});

test('a locale file holds exactly the ids a translator can fill', () => {
  for (const [key, file] of Object.entries(FILES)) {
    for (const id of Object.keys(file)) {
      const r = SOURCE[id];
      assert.ok(r, `${key}: unknown id ${id}`);
      assert.ok(!r.same && !r.keep && !(r.inline || []).includes(key), `${key}: ${id} is not for translation`);
      assert.ok(file[id] === null || (typeof file[id] === 'string' && file[id].trim() !== ''), `${key}: ${id} must be a string or null`);
    }
    assert.deepEqual(Object.keys(file), Object.keys(file).slice().sort(), `${key}: keys are sorted`);
  }
  // help lines are written in the code in ja and es, so they are not in those files
  assert.ok(!('safety.lines.JP.jpsos' in FILES.ja) && !('safety.lines.ES.es024' in FILES.es));
  assert.ok('safety.lines.JP.jpsos' in FILES['zh-CN']);
  // sample lines for the word lists stay in their own language
  assert.ok(Object.entries(SOURCE).some(([id, r]) => r.keep && /samples/.test(id)));
});

test('translations: placeholders match the source, no em dashes, no leftover braces', () => {
  const dash = /[—–―]|--/;
  let checked = 0;
  for (const [key, file] of Object.entries(FILES)) {
    for (const [id, text] of Object.entries(file)) {
      if (text === null) continue;
      checked++;
      const src = SOURCE[id][BASE[key]];
      assert.deepEqual(holders(text), holders(src), `${key}: ${id} placeholders ${holders(text).join(' ')} but the source has ${holders(src).join(' ')}`);
      assert.ok(!dash.test(text), `${key}: ${id} has a dash: ${text}`);
      assert.ok(!/\$\{/.test(text), `${key}: ${id} has code in it`);
      if (key === 'ja') assert.ok(/[぀-ヿ一-鿿]/.test(text) || !/[a-z]{4}/i.test(src), `${key}: ${id} does not look Japanese`);
    }
  }
  assert.ok(checked >= 80, 'the safety strings are translated');
});

test('safety copy is translated in ja and es: pause screens, the help button, the mirror and finder notes', () => {
  const must = ['i18n.helpIcon', 'resources.text.calmNow', 'i18n.helpTitle', 'i18n.cluesRisk', 'i18n.aiLangNote', 'composer.riskTitle', 'composer.riskBody', 'lensView.text.crisisTitle', 'lensView.text.crisisBody', 'lensView.text.crisisKept', 'lensView.text.crisisContinue', 'night.crisisTitle', 'night.crisisBody', 'modes.riskTitle', 'modes.riskBody', 'languageView.riskTitle', 'languageView.riskBody', 'languageView.notYet', 'resources.text.crisisTitle', 'resources.text.finderOnly', 'resources.text.other', 'resources.text.placeRisk', 'aiChat.pauseBody', 'writing.text.helpTitle'];
  for (const key of ['ja', 'es']) for (const id of must) assert.equal(typeof FILES[key][id], 'string', `${key}: ${id}`);
});

test('lookup: t() and tables read all five languages, with fallback (ja and es to en, zh-CN to converted zh)', async () => {
  L.setLocaleData('ja', { 'i18n.tabToday': 'きょう', 'i18n.entries': '録音 {n} 件', 'modes.title': 'いっしょに' });
  L.setLocaleData('es', {});
  L.setLocaleData('zh-CN', { 'i18n.tabJournal': '记录本' });
  L.setSimplifier(toSimplified);
  setLang('ja');
  assert.equal(getLang(), 'ja');
  assert.equal(t('tabToday'), 'きょう');
  assert.equal(t('tabJournal'), STRINGS.en.tabJournal, 'missing in ja: English');
  assert.equal(t('entries', 3), '録音 3 件', 'a function string is a template in the locale file');
  assert.equal(t('lastN', 5), STRINGS.en.lastN(5), 'a function with no translation is the English function');
  assert.equal(MODES_TEXT.ja.title, 'いっしょに');
  assert.equal(MODES_TEXT.ja.lead, MODES_TEXT.en.lead);
  assert.equal(MODES_TEXT.ja.modes.couple, MODES_TEXT.en.modes.couple);
  setLang('es');
  assert.equal(t('tabToday'), STRINGS.en.tabToday);
  setLang('zh-CN');
  assert.equal(t('tabJournal'), '记录本');
  assert.equal(t('tabToday'), toSimplified(STRINGS['zh-TW'].tabToday));
  assert.equal(t('entries', 3), toSimplified(STRINGS['zh-TW'].entries(3)));
  assert.ok(!/[錄這個歡樣]/.test(JSON.stringify(MODES_TEXT['zh-CN'])), 'no Traditional-only characters left');
  setLang('zh-TW');
  assert.equal(t('tabToday'), STRINGS['zh-TW'].tabToday);
  setLang('xx');
  assert.equal(getLang(), 'en');
  // the written tables are untouched: the extra keys are not enumerable
  assert.deepEqual(Object.keys(MODES_TEXT), ['zh', 'en']);
  assert.deepEqual(Object.keys(STRINGS), ['zh-TW', 'en']);
  // pick and pickS
  const area = { zh: '工作課業', en: 'Work, study' };
  assert.equal(L.pick(area, 'ja'), 'Work, study');
  assert.equal(L.pick(area, 'zh-CN'), '工作课业');
  assert.equal(L.pick(area, 'zh-TW'), '工作課業');
  assert.equal(L.pickS({ rowZh: '想說話的時候', rowEn: 'When I need to talk' }, 'row', 'es'), 'When I need to talk');
  assert.equal(L.pickS({ rowZh: '想說話的時候', rowEn: 'When I need to talk' }, 'row', 'zh-CN'), '想说话的时候');
  // lenses made from other lenses follow the locale data at the time they are read
  const loss = lensForTopics(LENSES.find((l) => l.id === 'person-centered'), ['loss']);
  assert.equal(loss.ja.steps.length, loss.en.steps.length);
  L.setLocaleData('ja', { 'lenses.lenses.person-centered.name': '来談者中心' });
  assert.equal(loss.ja.name, '来談者中心');
  assert.equal(LENSES.find((l) => l.id === 'person-centered').ja.name, '来談者中心');
  L.setLocaleData('ja', null);
  L.setLocaleData('es', null);
  L.setLocaleData('zh-CN', null);
  assert.equal(await L.loadLocale('ja'), true, 'locales/ja.json loads in Node');
  assert.equal(await L.loadLocale('es'), true);
  assert.equal(await L.loadLocale('zh-CN'), true);
  assert.equal(await L.loadLocale('en'), true);
  setLang('ja');
  assert.equal(t('helpLink'), FILES.ja['i18n.helpLink']);
  assert.equal(RES_TEXT.es.finderOnly('México'), FILES.es['resources.text.finderOnly'].replace('{place}', 'México'));
  setLang('en');
});

test("the person's own words are never converted or translated", () => {
  L.setSimplifier(toSimplified);
  // an argument is the person's text: the fixed part is converted around it, the words are not
  assert.equal(rewriteText('defuse', '這個軟體讓我覺得沒用', 'zh-CN'), '我注意到我有一个想法：“這個軟體讓我覺得沒用”。');
  assert.equal(rewriteText('choose', '我必须去上班', 'zh-CN'), '我选择去上班');
  assert.equal(rewriteText('choose', 'tengo que ir', 'es').endsWith('ir'), true);
  assert.equal(fill('你寫到：「{1}」', ['這裡的影片'], { lang: 'zh-CN' }), '你寫到：「這裡的影片」', 'fill never touches the answer');
  assert.equal(fill('{1}', [''], { inQuestion: true, lang: 'zh-TW' }), '它');
  assert.equal(fill('{1}', [''], { inQuestion: true, lang: 'en' }), 'it');
  // no table of the person's writing is registered: only fixed copy has ids
  for (const id of Object.keys(SOURCE)) assert.ok(!/^(?:entries|journal|answers|notes)\./.test(id), id);
});

test('Traditional to Simplified: characters, Taiwan to mainland words, and the exceptions', () => {
  const pairs = { '軟體': '软件', '影片': '视频', '資訊': '信息', '網路': '网络', '品質': '质量', '預設': '默认', '簡訊': '短信', '儲存': '保存', '檔案': '文件', '諮商': '咨询' };
  for (const [a, b] of Object.entries(pairs)) {
    assert.equal(T2S_WORDS[a], b);
    assert.equal(toSimplified(`這個${a}`), `这个${b}`);
  }
  assert.equal(toSimplified('他看著我，說這是著名的計畫'), '他看着我，说这是著名的计划');
  assert.equal(toSimplified('「回覆」彷彿很難'), '“回复”仿佛很难');
  assert.equal(toSimplified('Murmur 低語日記 abc 123'), 'Murmur 低语日记 abc 123');
  assert.equal(toSimplified(''), '');
  // every Traditional string of the app converts to text OpenCC would call Simplified: the
  // characters the map knows are all gone
  const src = readFileSync(new URL('../js/zh-t2s.js', import.meta.url), 'utf8');
  const all = [...src.match(/T2S_CHARS = '([^']*)'/)[1]];
  const made = new Set(all.filter((_, i) => i % 2 === 1));
  // (a few characters are both: 么 is what 麼 becomes and is itself a Traditional character)
  const trad = new Set(all.filter((ch, i) => i % 2 === 0 && !made.has(ch)));
  let n = 0;
  for (const r of Object.values(SOURCE)) {
    const out = toSimplified(r.zh);
    for (const ch of out) assert.ok(!trad.has(ch) || '著乾瞭藉'.includes(ch), `${ch} left in ${out}`);
    n++;
  }
  assert.ok(n > 3000);
});

test('help lines: seven regions, every label in five languages, links only from checked sources', async () => {
  await L.loadLocale('zh-CN');
  assert.deepEqual(REGIONS, ['TW', 'US', 'JP', 'ES', 'MX', 'CN', 'other']);
  assert.deepEqual(FINDER_REGIONS, ['TW', 'US']);
  for (const region of REGIONS) {
    assert.ok(/^2026-\d\d-\d\d$/.test(LINES_CHECKED[region]), region);
    for (const lang of L.LOCALE_CODES) {
      const list = resourcesFor(lang, region);
      assert.ok(list.length >= 2, `${lang} ${region}`);
      assert.ok(list.some((r) => r.for === 'now'), `${lang} ${region}: an immediate danger line`);
      assert.ok(regionLabel(region, lang));
      for (const r of list) {
        assert.ok(typeof r.label === 'string' && r.label.length > 3, `${lang} ${region} ${r.id}`);
        if (lang === 'ja') assert.ok(/[぀-ヿ一-鿿]/.test(r.label), `${r.id}: Japanese label`);
        if (lang === 'es') assert.ok(!/[぀-ヿ一-鿿]/.test(r.label.replace(/#いのちSOS|よりそい|いのちの電話|DV相談＋/g, '')), `${r.id}: Spanish label ${r.label}`);
        if (lang === 'zh-CN') assert.ok(!/[專線報護]/.test(r.label), `${r.id}: Simplified label ${r.label}`);
        if (lang === 'en') assert.ok(/[a-z]{3}/i.test(r.label));
        assert.ok(!/[—–]/.test(r.label));
      }
    }
  }
  const nums = (lang, region) => resourcesFor(lang, region).map((r) => r.number || r.href || '');
  assert.deepEqual(nums('ja', 'JP'), ['0120061338', '0120279338', '0120783556', '0120078310', '0120279889', '110', '119']);
  assert.deepEqual(nums('es', 'ES'), ['024', '016', '', '112']);
  assert.deepEqual(nums('es', 'MX'), ['8009112000', '911']);
  assert.deepEqual(nums('zh-CN', 'CN'), ['12356', '4001619995', '110', '120']);
  // 988 in Spanish: press 2, and the text route asks for Ayuda
  const us = resourcesFor('es', 'US');
  assert.ok(/oprime 2/.test(us[0].label) && us[0].number === '988');
  assert.ok(us.some((r) => /Ayuda/.test(r.label) && r.href === 'sms:988'));
  assert.ok(!resourcesFor('en', 'US').some((r) => /press 2/.test(r.label)));
  assert.equal(resourcesFor('en', 'US').length, resourcesFor('es', 'US').length);
  // the WhatsApp route was not tried as a link: it is text only
  const wa = resourcesFor('es', 'ES').find((r) => /WhatsApp/.test(r.label));
  assert.ok(wa && !wa.number && !wa.href);
  // abuse leads with the protection line where one was verified
  assert.equal(resourcesFor('ja', 'JP', ['abuse'])[0].number, '0120279889');
  assert.equal(resourcesFor('es', 'ES', ['abuse'])[0].number, '016');
  assert.equal(resourcesFor('es', 'MX', ['abuse'])[0].number, '911', 'no verified protection line for Mexico: immediate danger leads');
});

test('region from the time zone; no country is guessed from a language when the zone is known', () => {
  const zones = { 'Asia/Taipei': 'TW', 'America/New_York': 'US', 'Asia/Tokyo': 'JP', 'Europe/Madrid': 'ES', 'Atlantic/Canary': 'ES', 'America/Mexico_City': 'MX', 'America/Tijuana': 'MX', 'Asia/Shanghai': 'CN', 'Asia/Urumqi': 'CN' };
  for (const [tz, want] of Object.entries(zones)) assert.equal(regionForZone(tz), want, tz);
  for (const tz of ['America/Bogota', 'America/Argentina/Buenos_Aires', 'Europe/Paris', 'Asia/Hong_Kong', 'Asia/Seoul', 'Asia/Singapore']) assert.equal(regionForZone(tz), null, tz);
});

test('the language mirror: off for ja and es, the Chinese lists for zh-CN, sample lines in their own language', () => {
  assert.deepEqual(L.LOCALE_CODES.map(L.mirrorOk), [true, true, true, false, false]);
  assert.deepEqual(famousLines('ja'), famousLines('en'));
  assert.deepEqual(famousLines('zh-CN'), famousLines('zh-TW'));
  for (const l of famousLines('es')) assert.ok(/[a-z]{3}|[一-鿿]/i.test(l.text));
  // Simplified text is read by the Chinese lists
  const trad = findClues('我覺得很難過，應該不會好了');
  const simp = findClues('我觉得很难过，应该不会好了');
  assert.deepEqual(simp.counts, trad.counts);
  assert.ok(trad.total > 0);
});

test('AI wording is asked for in Traditional Chinese and English only', () => {
  assert.deepEqual(L.LOCALE_CODES.map(aiLangOk), [true, false, true, false, false]);
});

test('Intl: dates, numbers and lists follow the language', () => {
  const d = new Date(2026, 10, 29, 12);
  assert.equal(L.fmtDate(d, 'en'), 'November 29, 2026');
  assert.equal(L.fmtDate(d, 'ja'), '2026年11月29日');
  assert.equal(L.fmtDate(d, 'es'), '29 de noviembre de 2026');
  assert.equal(L.fmtDate(d, 'zh-TW'), '2026年11月29日');
  assert.equal(L.fmtDate(d, 'zh-CN'), '2026年11月29日');
  assert.equal(L.fmtNumber(1234.5, 'es', { maximumFractionDigits: 1 }).replace(/\s/g, ''), '1234,5');
  assert.equal(L.fmtNumber(1234.5, 'en'), '1,234.5');
  assert.equal(L.fmtList(['a', 'b', 'c'], 'en'), 'a, b, and c');
  assert.equal(L.fmtList(['a', 'b', 'c'], 'es'), 'a, b y c');
  assert.equal(L.fmtList(['a', 'b', 'c'], 'ja'), 'a、b、c');
  assert.equal(L.marks('ja').comma, '、');
  assert.equal(L.marks('es').colon, ': ');
  // the bedtime line names what is on the person's mind without building plurals
  assert.ok(themeLine(['work'], 'ja').length > 5);
  assert.equal(themeLine(['work', 'family'], 'en'), 'Tonight, work or school is on your mind, and family too.');
  assert.equal(themeLine(['work'], 'zh-TW'), '今晚心上有工作或學業的事。');
});

test('string functions are templates: parameters become {name}, lists of paragraphs get one id each', () => {
  assert.deepEqual(L.templateOf((n) => `${n} entries`), { text: '{n} entries', params: ['n'], names: ['n'] });
  assert.equal(L.templateOf((n) => `${n.toFixed(1)} x`), null);
  assert.equal(L.templateOf((a) => `${a.b.c}`), null);
  assert.deepEqual(L.templateOf((min, n) => [`at least ${min}`, `last ${n}`]).list.map((x) => x.text), ['at least {min}', 'last {n}']);
  assert.ok(SOURCE['voiceReport.text.methodText.1'].params.includes('min'));
  assert.deepEqual(SOURCE['i18n.entries'].params, ['n']);
});

test('docs and rules: AGENTS.md and the architecture page say how strings and translations work', () => {
  const agents = readFileSync(new URL('../AGENTS.md', import.meta.url), 'utf8');
  assert.ok(/five languages/i.test(agents) && /i18n-extract/.test(agents) && /own words/.test(agents));
  const arch = readFileSync(new URL('../docs/architecture.md', import.meta.url), 'utf8');
  for (const w of ['js/locale.js', 'locales/_source.json', 'zh-t2s', 'i18n-extract', 'mirrorOk', 'JP', 'unicode-range']) assert.ok(arch.includes(w), `docs/architecture.md: ${w}`);
});

test('the header language button: its label in all five languages, the globe and the tick, and the markup', async () => {
  const before = getLang();
  const want = { 'zh-TW': '選擇語言', 'zh-CN': '选择语言', en: 'Choose language', ja: '言語を選ぶ', es: 'Elegir idioma' };
  for (const [code, text] of Object.entries(want)) {
    if (FILES[code]) assert.equal(FILES[code]['i18n.langButton'], text, `locales/${code}.json`);
    else {
      setLang(code);
      assert.equal(t('langButton'), text, code);
    }
  }
  setLang(before);
  const { LINE_ICON_NAMES, lineIconSvg } = await import('../js/icons.js');
  for (const name of ['globe', 'check']) {
    assert.ok(LINE_ICON_NAMES.includes(name), name);
    // 玉 only: lines of the family, no coloured detail
    assert.ok(/class="ln"/.test(lineIconSvg(name)) && !/class="[^"]*\ba\b/.test(lineIconSvg(name)), name);
  }
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const lang = html.indexOf('id="brand-lang"');
  assert.ok(lang > 0 && lang < html.indexOf('id="brand-help"'), 'the language button comes before the help icon');
  assert.ok(/<button id="brand-lang"[^>]*aria-haspopup="menu"[^>]*aria-expanded="false"[^>]*aria-controls="brand-lang-menu"/.test(html));
  assert.ok(/<div id="brand-lang-menu"[^>]*role="menu"[^>]*hidden/.test(html));
});

// coverage, reported and never failed on: translators fill the files after this change
const rowsOut = [];
for (const [key, file] of Object.entries(FILES)) {
  const ids = Object.keys(file).length;
  const filled = Object.values(file).filter((v) => v !== null).length;
  rowsOut.push(`${key.padEnd(6)} ${String(filled).padStart(5)} / ${ids} filled  (${((100 * filled) / ids).toFixed(1)}%)${key === 'zh-CN' ? '  the rest is converted from Traditional' : '  the rest falls back to English'}`);
}

for (const [name, fn] of tests) {
  try {
    await fn();
    passed++;
    console.log('ok   ', name);
  } catch (e) {
    console.log('FAIL ', name, '\n     ', e.message);
    process.exitCode = 1;
  }
}
console.log('\ntranslation coverage');
for (const r of rowsOut) console.log(r);
console.log(`\n${passed} passed`);
