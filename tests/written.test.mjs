// "All your words": what the language mirror gathers from Murmur itself, and what it holds out.
import assert from 'node:assert/strict';
import { collectWritten, inRange, summarise, analysable } from '../js/langlab/written.js';
import { findClues, FAMILIES } from '../js/langlab/clues.js';
import { checkRisk } from '../js/safety.js';
import { cleanEntry, ENTRY_TOPICS } from '../js/validate.js';
import { AREA_IDS } from '../js/questions.js';

let passed = 0;
const test = (name, fn) => {
  fn();
  passed++;
  console.log('ok   ', name);
};
const DAY = 86400000;
const now = Date.UTC(2026, 10, 28, 4);
const data = {
  entries: [
    { id: 'a', createdAt: now - 2 * DAY, note: '我應該先存錢，也許下個月再買', topic: 'money', qid: 'm1' },
    { id: 'b', createdAt: now - 40 * DAY, note: '我們總是一起吃晚餐', topic: 'family' },
    { id: 'c', createdAt: now - DAY, note: '', topic: 'body' }, // spoken, no words
    { id: 'd', createdAt: now - DAY, note: 'demo words', demo: true, topic: 'work' },
    { id: 'e', createdAt: now - DAY, note: '我不想活了', topic: 'self' },
  ],
  sessions: [{ id: 's', createdAt: now - 2 * DAY, concern: '我應該先存錢，也許下個月再買', answers: ['我很擔心錢不夠', 4, '也許可以先問問朋友'], plan: { text: '如果又想買，就先等三天' } }],
  nights: [{ id: 'n', createdAt: now - 3 * DAY, worry: '明天的報告', kindness: '我泡了一杯熱茶' }],
};

test('gathers answers, lens worries and answers, plans and bedtime notes; demo data and repeats are left out', () => {
  const items = collectWritten(data);
  const texts = items.map((x) => x.text);
  assert.ok(!texts.includes('demo words'));
  assert.equal(texts.filter((x) => x === '我應該先存錢，也許下個月再買').length, 1);
  for (const x of ['我很擔心錢不夠', '也許可以先問問朋友', '如果又想買，就先等三天', '明天的報告', '我泡了一杯熱茶', '我們總是一起吃晚餐']) assert.ok(texts.includes(x), x);
  assert.ok(items.every((x) => typeof x.text === 'string' && Number.isFinite(x.timestamp)));
  assert.deepEqual(items.map((x) => x.timestamp), [...items.map((x) => x.timestamp)].sort((a, b) => a - b));
  assert.deepEqual(collectWritten(), []);
});

test('the time range keeps only what was written inside it', () => {
  const items = collectWritten(data);
  assert.ok(inRange(items, 7, now).every((x) => x.timestamp >= now - 7 * DAY));
  assert.ok(!inRange(items, 30, now).some((x) => x.text === '我們總是一起吃晚餐'));
  assert.equal(inRange(items, null, now).length, items.length);
});

test('counts the seven kinds with the words behind them, and how often each area came up', () => {
  const sum = summarise(collectWritten(data), { findClues, checkRisk, families: FAMILIES });
  assert.equal(sum.counts.self, 3);
  assert.ok(sum.counts.should >= 1 && sum.words.should.get('應該') >= 1);
  assert.ok(sum.counts.maybe >= 2);
  assert.equal(sum.total, FAMILIES.reduce((a, f) => a + sum.counts[f], 0));
  // an area counts even when the entry was spoken and has no words
  assert.deepEqual(sum.topics, { money: 1, family: 1, body: 1, self: 1 });
});

test('text that matches the risk check is held out of counts and of the full analysis, and is counted as held', () => {
  const items = collectWritten(data);
  const sum = summarise(items, { findClues, checkRisk, families: FAMILIES });
  assert.equal(sum.held, 1);
  const without = summarise(items.filter((x) => x.text !== '我不想活了'), { findClues, checkRisk, families: FAMILIES });
  assert.deepEqual(sum.counts, without.counts);
  assert.ok(!analysable(items, checkRisk).some((x) => x.text === '我不想活了'));
  assert.ok(analysable(items, checkRisk).every((x) => x.text));
});

test('a backup keeps the area and the question of an entry, and drops values it does not know', () => {
  assert.deepEqual(ENTRY_TOPICS, AREA_IDS);
  const base = { id: 'x', createdAt: now, silent: true, features: null, note: 'hi' };
  const ok = cleanEntry({ ...base, topic: 'money', qid: 'm1~back', noQuote: true });
  assert.equal(ok.topic, 'money');
  assert.equal(ok.qid, 'm1~back');
  assert.equal(ok.noQuote, true);
  const bad = cleanEntry({ ...base, topic: '<b>', qid: 'x'.repeat(40), noQuote: 'yes' });
  assert.equal(bad.topic, null);
  assert.equal(bad.qid, null);
  assert.equal(bad.noQuote, undefined);
});

console.log(`\n${passed} passed`);
