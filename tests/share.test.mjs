// Sharing the language mirror: what the card and the report may hold (js/langlab/share.js).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildCardContent, cardTexts, shareCardSvg, wordChoices, phraseChoices, buildReportContent, reportTexts, reportHtml, reportSvg, rangeText, SHARE_TEXT, MAX_WORDS, CARD_W, CARD_H } from '../js/langlab/share.js';
import { findClues, tallyAnalysis, FAMILIES, FAMILY_TEXT } from '../js/langlab/clues.js';
import { summarise } from '../js/langlab/written.js';
import { analyze } from '../js/langlab/score.js';
import { checkRisk, holdsBack } from '../js/safety.js';

let passed = 0;
const test = (name, fn) => {
  fn();
  passed++;
  console.log('ok   ', name);
};

const RAW = ['我應該先存錢，也許下個月再買腳踏車。我總是覺得不夠。', '我們昨天一起算了帳，我有點擔心，但也許沒那麼糟。', '我媽媽以前總是說我應該多回家，我明天會打給她。'];
const sum = summarise(RAW.map((text) => ({ text })), { findClues, checkRisk, families: FAMILIES });
const base = { counts: sum.counts, words: sum.words, rangeKey: 30, n: 3, date: '2026.11.28' };
// pieces of the raw entries that are not counted words
const RAW_ONLY = ['腳踏車', '算了帳', '媽媽', '存錢', '回家'];

test('default card: kinds and counts only, no words, no raw text, disclaimer and app name', () => {
  const c = buildCardContent({ ...base, uiLang: 'zh-TW' });
  assert.deepEqual(c.words, []);
  assert.equal(c.phrase, '');
  assert.equal(c.held, false);
  assert.equal(c.marks.length, 7);
  assert.deepEqual(c.marks.map((m) => m.n), FAMILIES.map((f) => sum.counts[f]));
  assert.equal(c.disclaimer, '這不是診斷，只是用字的鏡子');
  assert.ok(c.brand.startsWith('Murmur 低語日記'));
  assert.ok(c.sub.includes('最近 30 天') && c.sub.includes('3 段文字'));
  const svg = shareCardSvg(c);
  assert.ok(svg.includes(`viewBox="0 0 ${CARD_W} ${CARD_H}"`) && CARD_W === 1080 && CARD_H === 1350);
  assert.ok(svg.includes('這不是診斷，只是用字的鏡子') && svg.includes("'Murmur Black'") && svg.includes('mc-mumu'));
  const all = cardTexts(c).join('\n');
  for (const x of [...RAW, ...RAW_ONLY]) assert.ok(!all.includes(x) && !svg.includes(x), x);
  // no counted word either until one is picked
  // (a word that is also the name of its kind, 應該, is on the card as that name)
  const names = FAMILIES.map((f) => FAMILY_TEXT.zh[f].name);
  for (const ch of wordChoices(sum.words)) if (!names.includes(ch.w)) assert.ok(!svg.includes(`>${ch.w}<`), ch.w);
  const en = buildCardContent({ ...base, uiLang: 'en' });
  assert.equal(en.disclaimer, 'Not a diagnosis, just a mirror of word use');
  assert.equal(en.brand, 'Murmur · 2026.11.28');
  assert.ok(shareCardSvg(en).includes('Not a diagnosis, just a mirror of word use'));
});

test('picked words only: a picked counted word shows, an unpicked one does not, free text is never taken as a word', () => {
  const choices = wordChoices(sum.words);
  assert.ok(choices.length >= 4);
  assert.ok(choices.every((x) => sum.words[x.f].has(x.w)));
  const names = FAMILIES.map((f) => FAMILY_TEXT.zh[f].name);
  const [a, b] = choices.filter((x) => !names.includes(x.w));
  const c = buildCardContent({ ...base, picked: [a.key, 'self|腳踏車', '腳踏車', 'nope|我'], uiLang: 'zh-TW' });
  assert.deepEqual(c.words.map((w) => w.w), [a.w]);
  const svg = shareCardSvg(c);
  assert.ok(svg.includes(`>${a.w}</text>`));
  if (b.w !== a.w) assert.ok(!svg.includes(`>${b.w}</text>`));
  assert.ok(!svg.includes('腳踏車'));
  // with words on the card, only the kinds counted most are listed, none of them empty
  assert.ok(c.marks.length <= 4 && c.marks.every((m) => m.n > 0));
  const many = buildCardContent({ ...base, picked: choices.map((x) => x.key), uiLang: 'zh-TW' });
  assert.ok(many.words.length <= MAX_WORDS);
});

test('a line of their own goes on the card only when picked, and is escaped', () => {
  const lines = phraseChoices(RAW, 'zh-TW');
  assert.ok(lines.includes('我總是覺得不夠'));
  assert.ok(lines.every((l) => [...l].length <= 24));
  const c = buildCardContent({ ...base, phrase: '我總是覺得不夠', uiLang: 'zh-TW' });
  assert.equal(c.phrase, '我總是覺得不夠');
  assert.ok(shareCardSvg(c).includes('「我總是覺得不夠」'));
  const x = shareCardSvg(buildCardContent({ ...base, phrase: '<b>&"hi"</b> 我', uiLang: 'zh-TW' }));
  assert.ok(!x.includes('<b>') && x.includes('&lt;b&gt;'));
  const long = buildCardContent({ ...base, phrase: '字'.repeat(60), uiLang: 'zh-TW' });
  assert.ok([...long.phrase].length <= 24 && long.phrase.endsWith('…'));
});

test('risk: a phrase or word the stricter reading stops is not put on the card, and the card says it held something', () => {
  for (const bad of ['我想死', '我不想死', '我以前想死，現在不會了', 'I want to kill myself']) {
    assert.ok(holdsBack(bad), bad);
    const c = buildCardContent({ ...base, phrase: bad, uiLang: 'zh-TW' });
    assert.equal(c.phrase, '', bad);
    assert.equal(c.held, true, bad);
    assert.ok(!shareCardSvg(c).includes(bad) && !cardTexts(c).join('\n').includes(bad));
  }
  // never offered as a line to add, whether the whole piece or one sentence of it trips
  const offered = phraseChoices([...RAW, '今天還好。我不想活了。', '我想死'], 'zh-TW');
  assert.ok(offered.length > 0);
  assert.ok(offered.every((l) => !holdsBack(l)) && !offered.includes('今天還好'));
  // a counted word that trips is dropped from the choices and from the card
  const words = Object.fromEntries(FAMILIES.map((f) => [f, new Map()]));
  words.feel.set('想死', 3);
  words.feel.set('開心', 2);
  assert.deepEqual(wordChoices(words).map((x) => x.w), ['開心']);
  const c = buildCardContent({ counts: { ...sum.counts }, words, picked: ['feel|想死', 'feel|開心'], uiLang: 'zh-TW' });
  assert.deepEqual(c.words.map((w) => w.w), ['開心']);
  assert.equal(c.held, true);
});

test('report: range, texts and words, rates with 90% intervals, the gate note, counted words, the 應該 note, limits; no raw text', () => {
  const long = Array.from({ length: 24 }, (_, i) => `我今天和朋友一起去吃飯，我覺得很開心。可是我最近工作壓力很大，我沒有睡好，也許明天我們再聊。第${i + 1}天。`);
  const analysis = analyze(long.map((text, i) => ({ text, timestamp: Date.UTC(2026, 10, 1 + i) })), {});
  const r = buildReportContent({ analysis, clues: tallyAnalysis(analysis), rangeKey: 30, from: Date.UTC(2026, 10, 1, 4), to: Date.UTC(2026, 10, 24, 4), uiLang: 'zh-TW', date: '2026.11.28' });
  const all = reportTexts(r).join('\n');
  assert.ok(all.includes('最近 30 天') && all.includes('2026.11.01') && all.includes('24 段'));
  assert.ok(all.includes(`${analysis.byLang.zh.words} 個中文字`));
  const i = r.langs[0].rows.find((x) => x.id === 'i');
  assert.ok(/^\d+\.\d\d$/.test(i.rate) && /^\d+\.\d\d 到 \d+\.\d\d$/.test(i.interval) && !i.note);
  assert.ok(r.langs[0].cols.includes('90% 區間'));
  // a category under its minimum amount of text gets the count and a note, never a rate
  const gated = r.langs[0].rows.filter((x) => x.note);
  assert.ok(gated.length > 0 && gated.every((x) => !x.rate && !x.interval));
  assert.ok(gated.some((x) => /約需 \d+ 個單位/.test(x.note)));
  assert.ok(r.gate.includes('50') && r.gate.includes('300') && r.gate.includes('1000') && r.gate.includes('至少數到 5 次'));
  assert.ok(r.top.length > 0 && r.top[0].text.includes('×'));
  assert.ok(all.includes('說推測的時候') && all.includes('不會數進去'));
  assert.ok(all.includes('中文詞表的效度還沒有建立') && all.includes('lab/langval/RESULTS.md'));
  assert.ok(all.includes('這不是診斷，只是用字的鏡子'));
  const html = reportHtml(r);
  const pic = reportSvg(r);
  assert.ok(html.includes('@media print') && html.includes('@page') && !html.includes('<script'));
  assert.ok(pic.width === 1080 && pic.height > 1000 && pic.svg.includes(`height="${pic.height}"`));
  for (const out of [all, html, pic.svg]) {
    for (const t of long) assert.ok(!out.includes(t));
    for (const x of ['去吃飯', '工作壓力很大', '沒有睡好']) assert.ok(!out.includes(x), x);
  }
  const en = buildReportContent({ analysis, clues: tallyAnalysis(analysis), rangeKey: 'all', uiLang: 'en', date: '2026.11.28' });
  const enAll = reportTexts(en).join('\n');
  assert.ok(enAll.includes('90% interval') && enAll.includes('not yet established') && enAll.includes('is not counted') && enAll.includes('All time'));
  assert.ok(enAll.includes('Not a diagnosis, just a mirror of word use'));
  // nothing to count: the report says so and still carries its notes
  const none = buildReportContent({ analysis: analyze([], {}), clues: null, rangeKey: 7, uiLang: 'zh-TW', held: 1 });
  assert.ok(none.empty && none.held === 1 && reportHtml(none).includes('限制'));
});

test('copy: both languages have the same strings, no em dash, no praise, and the file has no lookbehind', () => {
  const keys = (o) => Object.keys(o).sort().join(',');
  assert.equal(keys(SHARE_TEXT.zh), keys(SHARE_TEXT.en));
  const src = readFileSync(new URL('../js/langlab/share.js', import.meta.url), 'utf8');
  assert.ok(!/[—–]/.test(src));
  assert.ok(!/\(\?<[=!]/.test(src));
  assert.ok(!/太棒|很棒|做得好|厲害|Great job|Well done|Awesome/i.test(src));
  assert.equal(rangeText('en', 7), 'Last 7 days');
  for (const k of ['zh', 'en']) for (const f of FAMILIES) assert.ok(FAMILY_TEXT[k][f].name);
});

console.log(`\n${passed} share tests passed`);
