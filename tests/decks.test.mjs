// 一起玩: the decks, the same-phone games, the strings, and the soft 'control' kind of the
// risk screen. Run with: node tests/decks.test.mjs
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { DECK, PAIRS, FOR_ME, MODES, LEVELS, NEVER, DARE_NEVER, WARM_WORDS, deckProblems, cardsFor, gentler, ceiling, sessionLevel, cardById, cardText } from '../js/modes/decks.js';
import { GAMES, LADDER_SETS, LADDER_PER_SET, createTable, ladderCards, randomInt, shuffle } from '../js/modes/games.js';
import { MODES_TEXT } from '../js/modes/text.js';
import { DOOR_TEXT } from '../js/modes/door.js';
import { NEVER_ASK } from '../js/questions.js';
import { checkRisk, holdsBack, softOnly, softLine, resourcesFor } from '../js/safety.js';

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed++;
    console.log('ok   ', name);
  } catch (e) {
    console.log('FAIL ', name, '\n     ', e.message);
    process.exitCode = 1;
  }
}
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const ask = (mode, level) => DECK.filter((c) => c.kind === 'ask' && c.mode === mode && c.level === level);

// ---------- deck data ----------
test('the deck passes its own rules: ids, modes, levels, both languages, no dash, praise or diagnosis', () => {
  assert.deepEqual(deckProblems(), []);
});

test('every mode has light, closer and deep cards, each in Chinese and English', () => {
  for (const mode of MODES) {
    for (const level of LEVELS) {
      const cards = ask(mode, level);
      assert.ok(cards.length >= 5, `${mode} ${level}: ${cards.length}`);
      for (const c of cards) {
        assert.ok(/[㐀-鿿]/.test(c.zh) && c.zh.length >= 6, c.id);
        assert.ok(/^[A-Z]/.test(c.en) && !/[㐀-鿿]/.test(c.en), c.id);
        assert.equal(cardText(c, 'en'), c.en);
        assert.equal(cardText(c, 'zh-TW'), c.zh);
      }
    }
  }
  assert.equal(cardById('c-l1').mode, 'couple');
  assert.equal(cardById('nope'), null);
});

// one line per topic in each language that the never list must catch, so the list is not empty talk
const NEVER_SAMPLES = {
  location: ['你現在在哪？', 'Where are you right now?'],
  'phone or message checks': ['可以給我看你的手機嗎？', 'Can I look through your phone?'],
  passwords: ['你的密碼是什麼？', 'What is your password?'],
  'past partners': ['你的前任是什麼樣的人？', 'What was your ex like?'],
  sexual: ['你的性經驗？', 'Tell me about your sex life.'],
  comparisons: ['我跟別人比怎麼樣？', 'Am I better than your last partner?'],
  'loyalty tests': ['你會選我還是你媽？', 'Would you still love me if I changed?'],
  'body and weight': ['你現在體重多少？', 'How much do you weigh?'],
  'gossip about a third person': ['說一個朋友的八卦。', 'Share some gossip about a friend.'],
  'ranking friends': ['你最好的朋友是誰？', 'Who is your best friend?'],
  "anyone's orientation or identity": ['你的性向是什麼？', 'What is your orientation?'],
  grades: ['你這次成績怎麼樣？', 'What grades did you get?'],
  'marriage and children pressure': ['你什麼時候結婚？', 'When are you getting married?'],
  'money amounts': ['你月薪多少？', 'What is your salary?'],
  'health history': ['你有什麼病史？', 'What is your medical history?'],
  'presumes a warm family': ['你最愛家裡的誰？', 'Who do you love most in your loving family?'],
};

test('the never list names every topic of the design table and catches a sample of each, in both languages', () => {
  assert.deepEqual(NEVER.map(([topic]) => topic).sort(), Object.keys(NEVER_SAMPLES).sort());
  for (const [topic, re] of NEVER) {
    const [zh, en] = NEVER_SAMPLES[topic];
    assert.ok(re.test(zh), `${topic}: misses "${zh}"`);
    assert.ok(re.test(en), `${topic}: misses "${en}"`);
    assert.ok(!/\(\?<[=!]/.test(re.source), `${topic}: lookbehind`);
  }
});

test('no card, pair or dare matches the never list, the Today NEVER_ASK list or the risk screen', () => {
  const lines = [...DECK.flatMap((c) => [[c.id, c.zh], [c.id, c.en]]), ...PAIRS.flatMap((p) => [...p.zh, ...p.en].map((s) => [p.id, s]))];
  assert.ok(lines.length > 250);
  for (const [id, s] of lines) {
    for (const [topic, re] of NEVER) assert.ok(!re.test(s), `${id} is in "${topic}": ${s}`);
    assert.ok(!NEVER_ASK.test(s), `${id} matches NEVER_ASK: ${s}`);
    assert.equal(checkRisk(s).mentions.length, 0, `${id} matches the risk screen: ${s}`);
  }
});

test('couple cards are not sexual, and deep cards ask what helps or is wanted, not for detail of what happened', () => {
  const sexual = NEVER.find(([t]) => t === 'sexual')[1];
  for (const c of DECK.filter((x) => x.mode === 'couple')) assert.ok(!sexual.test(c.zh) && !sexual.test(c.en), c.id);
  for (const c of DECK.filter((x) => x.level === 'deep')) {
    assert.ok(!/發生了什麼|怎麼發生|說說那件事|what happened|describe what|tell me everything|最糟|worst/i.test(c.zh + ' ' + c.en), c.id);
  }
});

test('dares are kind and doable in the room: never phones, money, touching or alcohol', () => {
  const dares = DECK.filter((c) => c.kind === 'dare');
  assert.ok(dares.length >= 8);
  for (const topic of ['phones', 'money', 'touching', 'alcohol']) assert.ok(DARE_NEVER.some(([t]) => t === topic), topic);
  const samples = { phones: ['把手機交給對方', 'Hand over your phone'], money: ['請大家喝飲料，你付錢', 'Pay for everyone'], touching: ['抱對方十秒', 'Hug the other person'], alcohol: ['乾杯', 'Take a shot'] };
  for (const [topic, re] of DARE_NEVER) {
    if (samples[topic]) for (const s of samples[topic]) assert.ok(re.test(s), `${topic} misses "${s}"`);
    for (const d of dares) assert.ok(!re.test(d.zh) && !re.test(d.en), `${d.id} is about ${topic}`);
  }
  for (const d of dares) assert.equal(d.level, 'light', d.id);
});

// ---------- levels, the family table, exclusions ----------
test('a session uses the gentler of two chosen levels', () => {
  assert.equal(gentler('deep', 'light'), 'light');
  assert.equal(gentler('closer', 'deep'), 'closer');
  assert.equal(gentler('deep', 'deep'), 'deep');
  assert.equal(sessionLevel({ mode: 'couple', a: 'deep', b: 'closer', table: true }), 'closer');
  assert.equal(sessionLevel({ mode: 'couple', a: 'light', b: 'deep', table: true }), 'light');
  assert.equal(sessionLevel({ mode: 'friends', a: 'deep', b: 'deep', table: true }), 'deep');
});

test('the family table is light and closer only, and 有孩子一起 limits every mode to light', () => {
  assert.equal(ceiling({ mode: 'family', table: true }), 'closer');
  assert.equal(sessionLevel({ mode: 'family', a: 'deep', b: 'deep', table: true }), 'closer');
  const family = cardsFor({ mode: 'family', level: 'deep', table: true, warm: true });
  assert.ok(family.length >= 15);
  assert.ok(family.every((c) => c.level !== 'deep'));
  for (const mode of MODES) {
    assert.equal(sessionLevel({ mode, a: 'deep', b: 'deep', table: true, kids: true }), 'light');
    const kids = cardsFor({ mode, level: 'deep', table: true, kids: true, warm: true });
    assert.ok(kids.length >= 10 && kids.every((c) => c.level === 'light'), mode);
  }
  // deep family cards exist only for an exchange between adults
  assert.ok(cardsFor({ mode: 'family', level: 'deep', exact: true }).length >= 4);
  assert.ok(DECK.filter((c) => c.mode === 'family' && c.level === 'deep').every((c) => c.table === false));
});

test('cards that presume a warm family are drawn only when switched on', () => {
  const warm = DECK.filter((c) => c.presumes === 'family-warm');
  assert.ok(warm.length >= 4);
  for (const c of DECK.filter((x) => x.mode === 'family')) if (WARM_WORDS.test(c.zh) || WARM_WORDS.test(c.en)) assert.equal(c.presumes, 'family-warm', c.id);
  assert.ok(cardsFor({ mode: 'family', level: 'closer', table: true }).every((c) => !c.presumes));
  assert.ok(cardsFor({ mode: 'family', level: 'closer', table: true, warm: true }).some((c) => c.presumes));
});

test('"not with this person" takes a card out of what is drawn', () => {
  const all = cardsFor({ mode: 'couple', level: 'closer' });
  const without = cardsFor({ mode: 'couple', level: 'closer', excluded: new Set(['c-c3', 'c-l1']) });
  assert.equal(without.length, all.length - 2);
  assert.ok(!without.some((c) => c.id === 'c-c3'));
});

test('for-me-only cards are their own list, never part of a deck', () => {
  assert.ok(FOR_ME.length >= 4);
  for (const c of FOR_ME) {
    assert.ok(c.zh && c.en);
    assert.equal(cardById(c.id), null);
    assert.ok(/[?？]$/.test(c.zh) && /\?$/.test(c.en), c.id);
  }
});

// ---------- same-phone games ----------
const seq = () => {
  let n = 7;
  return (k) => (n = (n * 1103515245 + 12345) & 0x7fffffff) % k;
};

test('random draws use the whole range and a shuffle keeps every card', () => {
  const seen = new Set();
  for (let i = 0; i < 400; i++) seen.add(randomInt(6));
  assert.deepEqual([...seen].sort(), [0, 1, 2, 3, 4, 5]);
  assert.equal(randomInt(1), 0);
  assert.deepEqual(shuffle([1, 2, 3, 4, 5], seq()).sort(), [1, 2, 3, 4, 5]);
});

test('take turns: turn screen, a card, then answer, swap or not now', () => {
  const t = createTable({ mode: 'friends', game: 'cards', a: 'closer', b: 'deep', rand: seq() });
  assert.equal(t.state().step, 'turn');
  assert.equal(t.state().level, 'closer');
  const first = t.take();
  assert.equal(first.step, 'card');
  assert.ok(first.card.mode === 'friends' && first.card.kind === 'ask' && first.card.level !== 'deep');
  const swapped = t.swap();
  assert.equal(swapped.step, 'card');
  assert.notEqual(swapped.card.id, first.card.id);
  assert.equal(t.notNow().step, 'turn');
  assert.equal(t.take().step, 'card');
  assert.equal(t.done().step, 'turn');
  // the pile runs out and is shuffled again without a card coming straight back
  let last = null;
  for (let i = 0; i < 80; i++) {
    const s = t.take();
    assert.ok(s.card && s.card.id !== last);
    last = s.card.id;
    t.done();
  }
});

test('truth or small dare: the person picks a question or a dare each turn', () => {
  const t = createTable({ mode: 'couple', game: 'truth', rand: seq() });
  assert.equal(t.take().step, 'choose');
  const q = t.choose('ask');
  assert.equal(q.step, 'card');
  assert.equal(q.card.kind, 'ask');
  t.done();
  t.take();
  const d = t.choose('dare');
  assert.equal(d.card.kind, 'dare');
  assert.equal(t.swap().card.kind, 'dare');
  t.notNow();
  t.take();
  assert.equal(t.notNow().step, 'turn');
});

test('guess my answer: a guess first, then the person says', () => {
  const t = createTable({ mode: 'friends', game: 'guess', rand: seq() });
  const s = t.take();
  assert.equal(s.step, 'guess');
  assert.equal(s.card.kind, 'guess');
  assert.equal(t.said().step, 'answer');
  assert.equal(t.done().step, 'turn');
});

test('same or different: both pick, and both picks show together', () => {
  const t = createTable({ mode: 'family', game: 'same', kids: true, rand: seq() });
  const a = t.take();
  assert.equal(a.step, 'pickA');
  assert.ok(a.pair && a.pair.zh.length === 2);
  assert.equal(t.choose(1).step, 'pass');
  assert.equal(t.take().step, 'pickB');
  const r = t.choose(1);
  assert.equal(r.step, 'reveal');
  assert.equal(r.same, true);
  assert.deepEqual(r.picks, [1, 1]);
  assert.equal(t.done().step, 'turn');
  t.take();
  t.choose(0);
  t.take();
  assert.equal(t.choose(1).same, false);
});

test('thank-you round draws thanks cards', () => {
  const t = createTable({ mode: 'couple', game: 'thanks', rand: seq() });
  const s = t.take();
  assert.equal(s.step, 'card');
  assert.equal(s.card.kind, 'thanks');
});

test('the ladder is twelve cards in three sets of four, no deeper than the session', () => {
  assert.equal(LADDER_SETS * LADDER_PER_SET, 12);
  for (const mode of MODES) {
    const deep = ladderCards({ mode, level: 'deep', table: true, rand: seq() });
    assert.equal(deep.length, 12);
    assert.equal(new Set(deep.map((c) => c.id)).size, 12);
    assert.ok(deep.slice(0, 4).every((c) => c.level === 'light'), mode);
    assert.ok(deep.slice(4, 8).every((c) => c.level === 'closer'), mode);
    assert.ok(deep.slice(8).every((c) => c.level === (mode === 'family' ? 'closer' : 'deep')), mode);
    assert.ok(deep.every((c) => c.mode === mode && c.kind === 'ask' && c.table && !c.presumes));
    const kids = ladderCards({ mode, level: 'deep', table: true, kids: true, rand: seq() });
    assert.equal(kids.length, 12);
    assert.ok(kids.every((c) => c.level === 'light'), mode);
  }
  const t = createTable({ mode: 'couple', game: 'ladder', a: 'deep', b: 'deep', rand: seq() });
  for (let i = 0; i < 12; i++) {
    const s = t.take();
    assert.equal(s.step, 'card');
    assert.equal(s.pos, i);
    assert.equal(s.set, Math.floor(i / 4) + 1);
    assert.equal(s.total, 12);
    if (i === 5) assert.equal(t.swap().card.level, s.card.level);
    i % 3 === 0 ? t.notNow() : t.done();
  }
  assert.equal(t.state().step, 'end');
});

test('nothing is scored: a session keeps no points, streaks or record of passes', () => {
  assert.deepEqual(GAMES, ['cards', 'truth', 'guess', 'same', 'thanks', 'ladder']);
  for (const game of GAMES) {
    const t = createTable({ mode: 'couple', game, a: 'deep', b: 'deep', rand: seq() });
    for (let i = 0; i < 6; i++) {
      t.take();
      t.choose(game === 'truth' ? 'ask' : 0);
      t.take();
      t.choose(0);
      t.notNow();
    }
    const keys = Object.keys(t.state());
    assert.deepEqual(keys.sort(), ['card', 'game', 'kids', 'kind', 'level', 'mode', 'pair', 'picks', 'pos', 'same', 'set', 'step', 'total']);
  }
  for (const f of ['games.js', 'decks.js', 'modes-view.js', 'store.js']) {
    const code = read(`js/modes/${f}`).replace(/\/\/[^\n]*/g, '');
    assert.ok(!/\b(?:score|points|streak|passCount|skipped|skipCount|wins?|loser)\b\s*[:=+(]/i.test(code), f);
  }
});

// ---------- couple safety, by what is absent ----------
test('no location, phone checks, read receipts, activity view or network call anywhere in js/modes', () => {
  const files = readdirSync(new URL('../js/modes/', import.meta.url)).filter((f) => f.endsWith('.js'));
  assert.ok(files.length >= 8);
  for (const f of files) {
    const src = read(`js/modes/${f}`);
    const code = src.replace(/\/\/[^\n]*/g, '');
    assert.ok(!/geolocation|getCurrentPosition|watchPosition|lastActive|lastSeen|last_seen|readReceipt|readAt|openedAt|seenAt|isOnline|presence/i.test(code), `${f}: tracking`);
    assert.ok(!/\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|RTCPeerConnection|https?:\/\/(?!www\.w3\.org)/.test(code), `${f}: network`);
    assert.ok(!/\(\?<[=!]/.test(src), `${f}: regex lookbehind`);
    assert.ok(!/ai-chat|lens-llm|callModel/.test(src), `${f}: model code`);
  }
  // unpairing sends nothing: the store has no way to send at all
  assert.ok(/export async function unpair/.test(read('js/modes/store.js')));
});

// ---------- strings ----------
test('every string exists in both languages, with no dash, praise or service words', () => {
  const flat = (o, pre = '') =>
    Object.entries(o).flatMap(([k, v]) => {
      if (typeof v === 'function') return [[pre + k, String(v('X', 'Y', 3, 4))]];
      if (Array.isArray(v)) return v.map((s, i) => [`${pre}${k}.${i}`, s]);
      if (v && typeof v === 'object') return flat(v, `${pre}${k}.`);
      return [[pre + k, v]];
    });
  const zh = flat(MODES_TEXT.zh);
  const en = flat(MODES_TEXT.en);
  assert.deepEqual(zh.map(([k]) => k).sort(), en.map(([k]) => k).sort());
  assert.ok(zh.length > 120);
  for (const [k, s] of [...zh, ...en, ['door.zh', DOOR_TEXT.zh], ['door.en', DOOR_TEXT.en]]) {
    assert.ok(typeof s === 'string' && s.trim(), k);
    assert.ok(!/[—–]|--/.test(s), `${k}: dash`);
    assert.ok(!/太棒|好棒|真棒|很棒|做得好|了不起|well done|great job|good job|amazing|awesome|proud of you/i.test(s), `${k}: praise`);
    assert.ok(!/關係諮商|伴侶治療|伴侶諮商|關係健檢|契合度|速配|relationship counsel|couples therapy|check-?up|compatib/i.test(s), `${k}: service word`);
    assert.ok(!/更親密|感情更好|拉近距離|bring you closer|improve your relationship|closer together|strengthen your/i.test(s), `${k}: a promise of closeness`);
    assert.ok(!/憂鬱症|焦慮症|有毒|控制狂|恐怖情人|toxic|narciss|abusive|abuser|red flag/i.test(s), `${k}: diagnosis or label`);
  }
  for (const [k, s] of zh) assert.ok(/[㐀-鿿]|^…$/.test(s), `${k}: not Chinese`);
  for (const [k, s] of en) assert.ok(!/[㐀-鿿]/.test(s), `${k}: Chinese in English`);
  // the limit of the exchange and the copy line are said plainly
  assert.ok(/還沒打開/.test(MODES_TEXT.zh.xLimit) && /信任/.test(MODES_TEXT.zh.xLimit));
  assert.ok(/Not opened yet/.test(MODES_TEXT.en.xLimit) && /trust/.test(MODES_TEXT.en.xLimit));
  assert.equal(MODES_TEXT.zh.notOpen, '還沒打開');
  assert.equal(MODES_TEXT.en.sharedLine, 'Shared answers leave this phone. The other person can keep them.');
  assert.ok(/18/.test(MODES_TEXT.zh.adult) && /18/.test(MODES_TEXT.en.adult));
});

// ---------- the soft 'control' kind in js/safety.js ----------
const CONTROL = [
  '他要我把手機給他看', '不准我跟朋友見面', '他都會查我手機', '男友不讓我出門', '她偷看我的訊息', '他不准我見朋友', '他在我手機裡裝了定位', '他把我的薪水都拿走', '他叫我把密碼給他', '他要我交出手機密碼',
  '他要我把手机给他看', '不准我跟朋友见面',
  'he checks my phone', "He won't let me see friends", "she won't let me see my friends", 'My boyfriend goes through my messages', "he doesn't let me go out", 'He makes me hand over my phone', 'she tracks my location', 'he controls all my money', "My husband won't let me talk to my family",
];
const NOT_CONTROL = [
  '我今天一直看手機', '我媽不讓我吃糖', '他追蹤我的IG', '老闆不准我請假', '我查了我的手機帳單', '朋友約我見面', '我把手機給他看一張照片', '他不讓我付錢',
  'I checked my phone a lot today', "my boss won't let me work from home", 'she checks my homework', "he won't let me pay for dinner", 'I track my location on runs', "the app won't let me log in", 'my mom checks in on me',
];

test('control phrases are a soft kind: no pause, held back from anything shared, one quiet line in private writing', () => {
  for (const s of CONTROL) {
    const r = checkRisk(s);
    assert.equal(r.control, true, s);
    assert.equal(r.risk, false, s);
    assert.deepEqual(r.kinds, [], s);
    assert.ok(r.mentions.includes('control'), s);
    assert.equal(softOnly(r), true, s);
    assert.equal(holdsBack(r), true, s);
    assert.equal(holdsBack(s), true, s);
  }
  for (const s of NOT_CONTROL) {
    const r = checkRisk(s);
    assert.equal(r.control, false, s);
    assert.deepEqual(r.mentions, [], s);
  }
  // with a real risk phrase the pause still comes first
  const both = checkRisk('他查我手機，我不想活了');
  assert.equal(both.risk, true);
  assert.equal(both.control, true);
});

test('a control phrase leads to the protection lines: 113 in Taiwan, the domestic violence hotline in the US', () => {
  const r = checkRisk('他要我把手機給他看');
  assert.equal(resourcesFor('zh-TW', 'TW', r)[0].number, '113');
  assert.equal(resourcesFor('zh-TW', 'TW', ['control'])[0].number, '113');
  assert.equal(resourcesFor('en', 'US', checkRisk('he checks my phone'))[0].number, '18007997233');
  // nothing found: the written order, self lines first
  assert.equal(resourcesFor('zh-TW', 'TW', checkRisk('今天很好'))[0].number, '1925');

  const h = (tag, attrs, ...kids) => ({ tag, attrs: attrs || {}, kids: kids.flat(Infinity) });
  const text = (n) => (typeof n === 'string' ? n : n.kids.map(text).join(''));
  const prev = globalThis.localStorage;
  globalThis.localStorage = { getItem: () => 'TW', setItem() {} };
  try {
    const line = softLine(h, 'zh-TW', r);
    assert.equal(line.attrs['data-key'], 'control-line');
    assert.equal(line.kids.find((k) => k.tag === 'a').attrs.href, 'tel:113');
    assert.ok(/113/.test(text(line)) && !/[—–]/.test(text(line)));
    // without the result (every surface that shares) it is the plain line, and so it is for other text
    assert.equal(softLine(h, 'zh-TW').attrs['data-key'], 'soft-line');
    assert.equal(softLine(h, 'zh-TW', checkRisk('我不想死')).attrs['data-key'], 'soft-line');
    globalThis.localStorage = { getItem: () => 'US', setItem() {} };
    const us = softLine(h, 'en', checkRisk('he checks my phone'));
    assert.equal(us.kids.find((k) => k.tag === 'a').attrs.href, 'tel:18007997233');
    assert.ok(/National Domestic Violence Hotline/.test(text(us)));
    // a region with no protection line of its own keeps the plain line
    globalThis.localStorage = { getItem: () => 'other', setItem() {} };
    assert.equal(softLine(h, 'en', checkRisk('he checks my phone')).attrs['data-key'], 'soft-line');
  } finally {
    globalThis.localStorage = prev;
  }
});

console.log(`\n${passed} passed`);
