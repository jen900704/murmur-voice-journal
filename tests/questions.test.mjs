// The question deck: wording rules, no repeats, area filtering, and follow-ups that quote exactly.
import assert from 'node:assert/strict';
import { DECK, AREAS, AREA_IDS, NEVER_ASK, BACK_LEAD, CLOSED_BACK, allQuestions, pickQuestion, followUpFor, quotePiece } from '../js/questions.js';
import { findClues } from '../js/langlab/clues.js';
import { DAILY } from '../js/prompts.js';
import { TOPICS } from '../js/lenses.js';
import { ICON_NAMES } from '../js/icons.js';
import { checkRisk } from '../js/safety.js';

let passed = 0;
const test = (name, fn) => {
  fn();
  passed++;
  console.log('ok   ', name);
};
// a fixed sequence of "random" numbers
const seq = (...xs) => {
  let i = 0;
  return () => xs[i++ % xs.length];
};
const lcg = (seed) => () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);

const BANNED = /(你很棒|好棒|太棒了|真勇敢|我好想你|想你了|憂鬱症|焦慮症|障礙|診斷|great job|well done|proud of you|miss you|disorder|diagnos)/i;

test('the deck has 60 to 80 questions, seven or more in every area, both levels, unique ids', () => {
  assert.ok(DECK.length >= 60 && DECK.length <= 80, String(DECK.length));
  assert.equal(new Set(DECK.map((q) => q.id)).size, DECK.length);
  assert.equal(AREAS.length, 9);
  for (const a of AREAS) {
    const mine = DECK.filter((q) => q.area === a.id);
    assert.ok(mine.length >= 7, a.id);
    assert.ok(mine.some((q) => q.level === 'light') && mine.some((q) => q.level === 'deep'), a.id);
    assert.ok(ICON_NAMES.includes(a.icon), a.icon);
    assert.ok(a.zh && a.en);
    for (const t of a.topics) assert.ok(TOPICS.includes(t), t);
  }
  for (const q of DECK) assert.ok(AREA_IDS.includes(q.area) && ['light', 'deep'].includes(q.level), q.id);
});

test('every question is in both languages, ends as a question or an invitation, and keeps to the wording rules', () => {
  for (const q of DECK) {
    for (const text of [q.zh, q.en, q.back && q.back.zh, q.back && q.back.en].filter(Boolean)) {
      assert.ok(text.trim().length > 5, q.id);
      assert.ok(!/[—–]/.test(text), `${q.id}: dash`);
      assert.ok(!BANNED.test(text), `${q.id}: banned word`);
      assert.ok(!NEVER_ASK.test(text), `${q.id}: asks for too much`);
      assert.ok(!checkRisk(text).risk, `${q.id}: matches the risk screen`);
    }
    assert.ok(/[？。]$/.test(q.zh), q.id);
    assert.ok(/[?.]$/.test(q.en), q.id);
    assert.ok(/[㐀-鿿]/.test(q.zh) && !/[㐀-鿿]/.test(q.en), q.id);
    // a follow-up is one open question on a light item, with no slot for their words in it
    if (q.back) {
      assert.equal(q.level, 'light', q.id);
      for (const t of [q.back.zh, q.back.en]) {
        assert.ok(!t.includes('{q}') && /[?？]$/.test(t), q.id);
        assert.ok(!CLOSED_BACK.test(t), `${q.id}: a closed follow-up`);
      }
    }
    assert.ok([null, 'positive', 'family-warm'].includes(q.presumes), q.id);
    if (q.sensory) assert.ok(!q.presumes && q.level === 'light', q.id);
  }
  assert.ok(BACK_LEAD.zh.includes('「{q}」') && BACK_LEAD.en.includes('"{q}"'));
  assert.ok(DECK.filter((q) => q.sensory).length >= 6);
  assert.equal(DECK.find((q) => q.id === 'f2').en, 'What is a place you liked as a child?');
});

test('the full list keeps the daily prompts at their old numbers, then the deck', () => {
  for (const lang of ['zh-TW', 'en']) {
    const all = allQuestions(lang);
    assert.equal(all.length, DAILY[lang === 'en' ? 'en' : 'zh-TW'].length + DECK.length);
    assert.equal(all[0].text, DAILY[lang === 'en' ? 'en' : 'zh-TW'][0]);
    assert.equal(all[0].id, 'd0');
    all.forEach((q, i) => assert.equal(q.index, i));
  }
});

test('no question repeats within the last twelve asked', () => {
  const rand = lcg(7);
  const recent = [];
  for (let i = 0; i < 300; i++) {
    const q = pickQuestion({ recent, rand });
    assert.ok(!recent.slice(-12).includes(q.id), `repeat of ${q.id} at draw ${i}`);
    recent.push(q.id);
  }
});

test('with an area chosen, every draw comes from that area, without repeats until it runs out', () => {
  for (const a of AREA_IDS) {
    const rand = lcg(3);
    const recent = [];
    for (let i = 0; i < 7; i++) {
      const q = pickQuestion({ area: a, recent, rand });
      assert.equal(q.area, a);
      assert.ok(!recent.includes(q.id));
      recent.push(q.id);
    }
    // the area is used up: it starts again instead of leaving the area
    assert.equal(pickQuestion({ area: a, recent, rand, avoid: 100 }).area, a);
  }
});

test('areas the person has not touched lately are drawn more often', () => {
  const rand = lcg(11);
  const counts = Object.fromEntries(AREA_IDS.map((a) => [a, a === 'money' ? 0 : 9]));
  let money = 0;
  for (let i = 0; i < 900; i++) if (pickQuestion({ counts, rand, avoid: 0 }).area === 'money') money++;
  assert.ok(money > 300, String(money)); // 1/9 of the draws would be 100
});

test('a follow-up shows the whole earlier answer, then one open question; long answers are never cut', () => {
  const answers = [{ qid: 'm1', text: '一台二手的腳踏車' }];
  const q = pickQuestion({ lang: 'zh-TW', answers, mood: 'ok', rand: seq(0.01, 0), backChance: 0.2 });
  assert.equal(q.id, 'm1~back');
  assert.equal(q.lead, '你寫過：「一台二手的腳踏車」');
  assert.equal(q.text, '現在想到它，是什麼感覺？');
  assert.equal(q.quote, answers[0].text);
  const en = followUpFor({ qid: 'm1', text: 'a second-hand bike' }, 'en');
  assert.equal(en.lead, 'You wrote: "a second-hand bike"');
  assert.equal(en.text, 'How do you feel about it now?');
  // a longer answer is not shortened to a piece that could mean something else
  assert.equal(followUpFor({ qid: 'm1', text: 'a second-hand bike, maybe a blue one. Not sure yet' }, 'en'), null);
  assert.equal(followUpFor({ qid: 'm1', text: '我不想買了，太貴，而且家裡也放不下，想想還是算了吧' }, 'zh-TW'), null);
  assert.equal(quotePiece('我不想買了，太貴'), '我不想買了，太貴');
  assert.equal(quotePiece(''), '');
  // only light questions with a written follow-up are followed up
  assert.equal(followUpFor({ qid: 'w5', text: '陪朋友搬家' }, 'zh-TW'), null); // deeper
  assert.equal(followUpFor({ qid: 'b1', text: '滷肉飯' }, 'zh-TW'), null); // no follow-up written
  assert.equal(followUpFor({ qid: 'nope', text: '滷肉飯' }, 'zh-TW'), null);
  const again = pickQuestion({ answers, mood: 'ok', rand: seq(0.01, 0), recent: ['m1~back'] });
  assert.ok(!String(again.id).endsWith('~back'));
  assert.ok(!String(pickQuestion({ answers, mood: 'ok', rand: seq(0.9, 0.5) }).id).endsWith('~back'));
});

test('no follow-up on a low day or when the mood is not known', () => {
  const answers = [{ qid: 'm1', text: '一台二手的腳踏車' }];
  for (const mood of ['low', 'unknown', undefined]) {
    for (let i = 0; i < 40; i++) assert.ok(!String(pickQuestion({ answers, mood, rand: seq(0.01, i / 40) }).id).endsWith('~back'), String(mood));
  }
});

test('a low day draws only neutral, sensory, light questions; an unknown mood asks presuming ones less often', () => {
  const rand = lcg(5);
  const recent = [];
  for (let i = 0; i < 60; i++) {
    const q = pickQuestion({ mood: 'low', recent, rand });
    assert.ok(q.sensory && !q.presumes && q.level === 'light', q.id);
    recent.push(q.id);
  }
  // an area with no such question falls back to the gentle ones from the whole deck
  assert.ok(pickQuestion({ mood: 'low', area: 'family', rand }).sensory);
  const share = (mood) => {
    const r = lcg(9);
    let n = 0;
    for (let i = 0; i < 1500; i++) if (pickQuestion({ mood, rand: r, avoid: 0 }).presumes) n++;
    return n / 1500;
  };
  assert.ok(share('unknown') < share('ok') * 0.6, `${share('unknown')} vs ${share('ok')}`);
});

test('應該 is marked as a should only when it is an obligation, not a guess', () => {
  const n = (t) => findClues(t).counts.should;
  for (const t of ['我應該先存錢', '你應該早點睡', '我不應該這樣', '我應該要更努力', '我必須去']) assert.equal(n(t), 1, t);
  for (const t of ['他應該已經到了', '明天應該會下雨', '她應該很忙吧', '我覺得應該沒問題', '這應該不難', '應該是吧']) assert.equal(n(t), 0, t);
  // both readings in one line
  assert.equal(n('他應該已經到了，我應該去接他'), 1);
});

console.log(`\n${passed} passed`);
