// Next-step tools (js/paths/): the quiz table, the card deck, the fixed text of every path,
// when Looking back is held, what a saved path may hold, and the schema steps in js/db.js.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { DESTS, DEST_IDS, WANTS, WANT_IDS, ACT_KIND_IDS, TABLE, QUIZ_TEXT, HELD_TEXT, HOLD_HOURS, suggest, wantOrder, lookBackHeld, lastLowMoodAt } from '../js/paths/quiz.js';
import { CARDS, CARD_TEXT, STATEMENT, BANNED, deckFor, drawCard, randomIndex, cardSvg, cardBackSvg } from '../js/paths/cards.js';
import { PATHS, PATH_IDS, pathById, fixedText, nextOf, freeText, NEXT_LABELS } from '../js/paths/index.js';
import { VALUE_CARDS, PILES, FITS } from '../js/paths/values.js';
import { cleanPath, exportForBackup, importFromBackup } from '../js/paths/store.js';
import { ENTRY_TEXT } from '../js/paths/entry.js';
import { deniedAdvice } from '../js/lens-llm.js';
import { NEVER_ASK } from '../js/questions.js';
import { checkRisk } from '../js/safety.js';
import { MIGRATIONS, SCHEMA_VERSION, migrate } from '../js/db.js';

let passed = 0;
const test = (name, fn) => {
  const out = fn();
  const ok = () => {
    passed++;
    console.log('ok   ', name);
  };
  return out && out.then ? out.then(ok) : ok();
};
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const HAN = /[一-鿿]/;
const DASH = /[—–]/;
// service words and claims that no screen may use (docs/wording-and-law.md, design-modes.md)
const SERVICE = /評估|篩檢|個案|諮商服務|assessment|intake|screening|recommended for you|the right path|最適合你|為你推薦|保證|一定會好|will improve|reduces? (?:your )?(?:anxiety|depression|stress)|治好|療效/i;
const PRAISE = /你好棒|很棒|真棒|好厲害|proud of you|well done|good job|great job|amazing/i;
const combos = () => [...WANT_IDS.filter((w) => w !== 'act').map((want) => ({ want })), ...ACT_KIND_IDS.map((kind) => ({ want: 'act', kind }))];

test('quiz: five wants, a written row for every choice, and every row names known places', () => {
  assert.deepEqual(WANT_IDS, ['act', 'understand', 'feel', 'lookback', 'connect']);
  assert.equal(Object.keys(TABLE).length, 7);
  for (const c of combos()) {
    const row = TABLE[c.want === 'act' ? `act:${c.kind}` : c.want];
    assert.ok(row, JSON.stringify(c));
    for (const id of [...row.suggested, ...row.also]) assert.ok(DEST_IDS.includes(id), id);
  }
  // the table as written in docs/design-modes.md, section 2
  assert.deepEqual(TABLE['act:problem'], { suggested: ['solve'], also: ['small', 'wish'] });
  assert.deepEqual(TABLE['act:wish'], { suggested: ['wish'], also: ['small'] });
  assert.deepEqual(TABLE['act:stuck'], { suggested: ['small'], also: ['solve'] });
  assert.deepEqual(TABLE.understand, { suggested: ['lens'], also: ['values'] });
  assert.deepEqual(TABLE.lookback.suggested, ['lookback']);
  assert.deepEqual(TABLE.connect.suggested, ['map']);
});

test('quiz: every result lists every other place, once, and shows its reason in the words chosen', () => {
  for (const held of [null, 'low', 'risk', 'night']) {
    for (const c of combos()) {
      for (const lang of ['zh-TW', 'en']) {
        const r = suggest({ ...c, held, lang });
        const all = [...r.suggested, ...r.also, ...r.others];
        assert.deepEqual([...all].sort(), [...DEST_IDS].sort(), `${JSON.stringify(c)} ${held}`);
        assert.equal(new Set(all).size, all.length);
        assert.ok(r.suggested.length >= 1);
        const w = WANTS.find((x) => x.id === c.want);
        assert.ok(r.reason.includes(lang === 'en' ? w.en : w.zh), r.reason);
        assert.ok(!SERVICE.test(r.reason) && !DASH.test(r.reason));
      }
    }
  }
  assert.equal(suggest({ want: 'act', kind: 'problem', lang: 'zh-TW' }).reason, '你選了「動一動」和「有一個明確的問題」。');
  assert.equal(suggest({ want: 'feel', lang: 'en' }).reason, 'You picked "Feel it".');
  // an unknown or unfinished choice gives nothing rather than a guess
  assert.equal(suggest({ want: 'act' }), null);
  assert.equal(suggest({ want: 'nope' }), null);
});

test('quiz: the mapping is fixed (the same choice always gives the same answer)', () => {
  for (const c of combos()) assert.deepEqual(suggest({ ...c }), suggest({ ...c }));
  const src = read('js/paths/quiz.js');
  assert.ok(!/Math\.random|getRandomValues/.test(src), 'the quiz uses no randomness');
  assert.deepEqual([...src.matchAll(/^import .* from '([^']+)';$/gm)].map((m) => m[1]), ['../locale.js'], 'the quiz imports only the language helper');
});

test('looking back is held after a low rating or a risk pause for 36 hours, and late at night', () => {
  const noon = new Date(2026, 10, 24, 12, 0).getTime();
  const H = 3600 * 1000;
  assert.equal(HOLD_HOURS, 36);
  assert.equal(lookBackHeld({ now: noon }), null);
  assert.equal(lookBackHeld({ now: noon, lowMoodAt: noon - 35 * H }), 'low');
  assert.equal(lookBackHeld({ now: noon, lowMoodAt: noon - 37 * H }), null);
  assert.equal(lookBackHeld({ now: noon, riskAt: noon - 1 * H }), 'risk');
  assert.equal(lookBackHeld({ now: noon, riskAt: noon - 36 * H }), null);
  assert.equal(lookBackHeld({ now: noon, riskAt: noon - H, lowMoodAt: noon - H }), 'risk');
  for (const hr of [20, 21, 23, 0, 3]) assert.equal(lookBackHeld({ now: new Date(2026, 10, 24, hr, 30).getTime() }), 'night', String(hr));
  for (const hr of [4, 9, 15, 19]) assert.equal(lookBackHeld({ now: new Date(2026, 10, 24, hr, 30).getTime() }), null, String(hr));
  // a time in the future (a clock that was set back) does not hold it for ever
  assert.equal(lookBackHeld({ now: noon, riskAt: noon + 5 * H }), null);
  assert.equal(lastLowMoodAt([{ mood: 2, createdAt: 5 }, { mood: 1, createdAt: 9 }, { mood: 4, createdAt: 12 }, { mood: 1, createdAt: 20, demo: true }, { createdAt: 30 }]), 9);
  assert.equal(lastLowMoodAt([]), 0);
});

test('while it is held, looking back is never suggested and the steadier choices lead', () => {
  for (const held of ['low', 'risk', 'night']) {
    for (const c of combos()) {
      const r = suggest({ ...c, held });
      assert.ok(!r.suggested.includes('lookback') && !r.also.includes('lookback'), `${held} ${JSON.stringify(c)}`);
    }
    const r = suggest({ want: 'lookback', held, lang: 'zh-TW' });
    assert.ok(r.suggested.every((id) => ['calm', 'write'].includes(id)));
    assert.ok(r.reason.includes(HELD_TEXT.zh[held]));
    assert.equal(wantOrder(held)[0], 'feel');
    assert.equal(wantOrder(held).at(-1), 'lookback');
  }
  assert.deepEqual(wantOrder(null), WANT_IDS);
});

test('card deck: every card has a picture, a word, a question and a small step in both languages', () => {
  assert.ok(CARDS.length >= 16);
  assert.equal(new Set(CARDS.map((c) => c.id)).size, CARDS.length);
  for (const c of CARDS) {
    assert.ok(HAN.test(c.word.zh) && HAN.test(c.q.zh) && HAN.test(c.step.zh), c.id);
    assert.ok(/^[A-Z]/.test(c.word.en) && !HAN.test(c.word.en + c.q.en + c.step.en), c.id);
    assert.ok(/？$/.test(c.q.zh), `${c.id}: the Chinese text is a question`);
    assert.ok(/\?$/.test(c.q.en), `${c.id}: the English text is a question`);
    assert.ok(c.q.zh.length <= 40 && c.q.en.length <= 90 && c.step.zh.length <= 24 && c.step.en.length <= 60, `${c.id}: short`);
    assert.ok(DEST_IDS.includes(c.to), `${c.id} leads to ${c.to}`);
    assert.ok(/<(circle|rect|path) /.test(cardSvg(c)) && !/<text|gradient|filter|opacity|rotate/.test(cardSvg(c)), `${c.id}: flat 圓方 picture`);
  }
  assert.ok(!/<text/.test(cardBackSvg()), 'the back is the same for every card and carries no text');
});

test('card deck: no statement about the person or the future, and no banned words', () => {
  for (const c of CARDS) {
    for (const lang of ['zh', 'en']) {
      for (const [part, text] of [['word', c.word[lang]], ['q', c.q[lang]], ['step', c.step[lang]]]) {
        assert.ok(!STATEMENT.test(text), `${c.id}.${part}.${lang} reads as a statement: ${text}`);
        assert.ok(!BANNED.test(text), `${c.id}.${part}.${lang} has a banned word: ${text}`);
        assert.ok(!deniedAdvice(text), `${c.id}.${part}.${lang} is on the advice deny list: ${text}`);
        assert.ok(!NEVER_ASK.test(text), `${c.id}.${part}.${lang} asks for too much: ${text}`);
        assert.ok(!checkRisk(text).mentions.length, `${c.id}.${part}.${lang} trips the risk screen`);
      }
    }
  }
  // the checks do catch what they are for
  for (const bad of ['你會遇到一個重要的人。', '你是一個容易想太多的人。', 'You will find what you are looking for.', 'You are stronger than you think.', 'Something good is going to happen soon.']) assert.ok(STATEMENT.test(bad), bad);
  for (const bad of ['塔羅牌說', '你的運勢', 'the universe has a plan', 'Your fortune today', '你好棒', 'a sign of depression — maybe']) assert.ok(BANNED.test(bad), bad);
  // 塔羅 never appears in the app; fortune telling is named once, to say this is not it
  const all = JSON.stringify(CARD_TEXT);
  assert.ok(!/塔羅|tarot/i.test(all));
  assert.equal((all.match(/算命/g) || []).length, 1);
  for (const k of ['zh', 'en']) assert.ok(/不是預測|not prediction/.test(CARD_TEXT[k].note));
});

test('card draw: from the browser random source, every card can come up, redraw gives another, quiet mode is sensory only', () => {
  assert.ok(/getRandomValues/.test(read('js/paths/cards.js')) && !/Math\.random/.test(read('js/paths/cards.js')));
  const seen = new Set();
  for (let i = 0; i < 2000; i++) seen.add(drawCard().id);
  assert.equal(seen.size, CARDS.length);
  for (let i = 0; i < 200; i++) assert.notEqual(drawCard({ not: 'door' }).id, 'door');
  const quiet = deckFor({ quiet: true });
  assert.ok(quiet.length >= 4 && quiet.every((c) => c.sensory));
  for (let i = 0; i < 200; i++) assert.ok(drawCard({ quiet: true }).sensory);
  // a fixed source gives a fixed card, and a value past the even range is drawn again
  const fixed = (...vals) => ({ getRandomValues: (b) => (b[0] = vals.shift()) });
  assert.equal(randomIndex(18, fixed(0)), 0);
  assert.equal(randomIndex(18, fixed(19)), 1);
  assert.equal(randomIndex(18, fixed(0xffffffff, 5)), 5);
});

test('paths: five short paths, each with steps, an ending, and two notes in both languages', () => {
  assert.deepEqual(PATH_IDS, ['solve', 'small', 'wish', 'values', 'lookback']);
  for (const p of PATHS) {
    assert.ok(DESTS.find((d) => d.id === p.id && d.kind === 'path'), p.id);
    assert.ok(p.steps.length >= 4 && p.steps.length <= 7, `${p.id}: short`);
    assert.ok(p.minutes >= 5 && p.minutes <= 15);
    assert.equal(new Set(p.steps.map((s) => s.id)).size, p.steps.length);
    assert.ok(p.steps.some((s) => s.id === p.next.from), `${p.id}: ends with a next step`);
    for (const lang of ['zh', 'en']) {
      for (const s of p.steps) assert.ok(s.q[lang] && s.short[lang], `${p.id}.${s.id}.${lang}`);
      assert.ok(p.borrows[lang].length > 40 && p.limit[lang].length > 30, `${p.id}.${lang} notes`);
      assert.ok(/\d{4}/.test(p.borrows[lang]), `${p.id}.${lang}: the note names its sources`);
    }
    assert.ok(HAN.test(p.borrows.zh) && !HAN.test(p.borrows.en) && !HAN.test(p.limit.en));
  }
  assert.ok(pathById('lookback').optIn, 'Looking back asks first');
  assert.ok(pathById('lookback').steps.find((s) => s.id === 'hard').optional);
  assert.ok(pathById('wish').steps.find((s) => s.letGo), 'a wish can be put down');
  assert.equal(pathById('solve').steps.find((s) => s.id === 'change').branch.when, 'none');
});

test('paths: every fixed sentence passes the deny list, the never-ask list, the risk screen and the wording rules', () => {
  for (const p of PATHS) {
    for (const lang of ['zh', 'en']) {
      const steps = fixedText({ steps: p.steps }, lang);
      const all = [...fixedText(p, lang), p.borrows[lang], p.limit[lang]];
      assert.ok(steps.length >= p.steps.length * 2);
      for (const t of all) {
        assert.ok(typeof t === 'string' && t.trim(), `${p.id}.${lang}: empty text`);
        assert.ok(!DASH.test(t), `${p.id}.${lang} has a dash: ${t}`);
        assert.ok(!deniedAdvice(t), `${p.id}.${lang} is on the advice deny list: ${t}`);
        assert.ok(!PRAISE.test(t) && !SERVICE.test(t), `${p.id}.${lang} wording: ${t}`);
        assert.ok(!checkRisk(t).mentions.length, `${p.id}.${lang} trips the risk screen: ${t}`);
        if (lang === 'en') assert.ok(!HAN.test(t), `${p.id}.en has Chinese: ${t}`);
      }
      // what a step asks for (the opt-in notice and the notes may name trauma to point elsewhere)
      for (const t of steps) assert.ok(!NEVER_ASK.test(t), `${p.id}.${lang} asks for too much: ${t}`);
      // no step asks "why"
      for (const s of p.steps) assert.ok(!/為什麼會|為何|^why\b|\bwhy did\b|\bwhy do\b|\bwhy me\b/i.test(s.q[lang]), `${p.id}.${s.id}.${lang} asks why`);
    }
  }
  // path names are plain verbs; the names of therapies appear only in the borrows-from notes
  for (const d of DESTS) for (const t of [d.zh, d.en, d.lineZh, d.lineEn]) assert.ok(!/治療|therapy|activation|\bACT\b|WOOP|行為活化/i.test(t) && !DASH.test(t) && !deniedAdvice(t), t);
  for (const p of PATHS) for (const lang of ['zh', 'en']) assert.ok(!/WOOP/.test(JSON.stringify(fixedText(p, lang)) + p.borrows[lang] + p.limit[lang]), 'the WOOP label is not used');
  const wish = pathById('wish');
  assert.deepEqual(wish.steps.map((s) => s.tag.zh), ['願望', '最好的結果', '阻礙', '如果…就…']);
});

test('interface text of the tools: both languages, the same keys, no dashes, "suggested" not "recommended"', () => {
  for (const [name, T] of [['quiz', QUIZ_TEXT], ['cards', CARD_TEXT], ['entry', ENTRY_TEXT], ['held', HELD_TEXT], ['next', NEXT_LABELS]]) {
    assert.deepEqual(Object.keys(T.zh).sort(), Object.keys(T.en).sort(), name);
    for (const lang of ['zh', 'en']) {
      for (const [k, v] of Object.entries(T[lang])) {
        const text = typeof v === 'function' ? v('x', 2) : v;
        assert.ok(typeof text === 'string' && text && !DASH.test(text) && !SERVICE.test(text) && !PRAISE.test(text), `${name}.${lang}.${k}`);
        if (lang === 'en') assert.ok(!HAN.test(text.replace(/「|」/g, '')), `${name}.en.${k}`);
      }
    }
  }
  // the view's own strings
  const view = read('js/paths/paths-view.js');
  const zh = view.slice(view.indexOf('const TEXT = {'), view.indexOf('  en: {'));
  const en = view.slice(view.indexOf('  en: {'), view.indexOf('const HALF_DAY'));
  const keys = (s) => [...s.matchAll(/^    (\w+):/gm)].map((m) => m[1]).sort();
  assert.deepEqual(keys(zh), keys(en));
  assert.ok(!DASH.test(zh + en) && !SERVICE.test(zh + en) && !HAN.test(en));
});

test('value cards: Murmur’s own, twenty, three piles, and a fit in words only', () => {
  assert.equal(VALUE_CARDS.length, 20);
  assert.equal(new Set(VALUE_CARDS.map((v) => v.id)).size, 20);
  assert.equal(PILES.length, 3);
  assert.equal(FITS.length, 3);
  for (const x of [...VALUE_CARDS, ...PILES, ...FITS]) assert.ok(HAN.test(x.zh) && x.en && !/\d/.test(x.zh + x.en), x.id);
  const src = read('js/paths/values.js') + read('js/paths/paths-view.js');
  assert.ok(!/reduce\(|\bsum\b|\btotal\b|\bmean\b|\baverage\b|percent/i.test(src.replace(/\/\/.*$/gm, '')), 'nothing is added up');
});

test('the next step is the person’s own words, labelled and never joined into a sentence', () => {
  const solve = pathById('solve');
  assert.deepEqual(nextOf(solve, { first: { step: ' 打開檔案 ', when: '晚餐後' } }), [{ k: 'step', text: '打開檔案' }, { k: 'when', text: '晚餐後' }]);
  assert.deepEqual(nextOf(solve, { first: { step: '打開檔案', when: '  ' } }), [{ k: 'step', text: '打開檔案' }]);
  assert.deepEqual(nextOf(pathById('small'), { pick: '關燈', when: '今晚' }), [{ k: 'step', text: '關燈' }, { k: 'when', text: '今晚' }]);
  assert.deepEqual(nextOf(pathById('wish'), { plan: { if: '想躺著', then: '換鞋' } }), [{ k: 'if', text: '想躺著' }, { k: 'then', text: '換鞋' }]);
  assert.deepEqual(nextOf(pathById('values'), { action: '吃早餐' }), [{ k: 'step', text: '吃早餐' }]);
  assert.deepEqual(nextOf(pathById('lookback'), {}), []);
  for (const lang of ['zh', 'en']) for (const k of ['step', 'when', 'if', 'then']) assert.ok(NEXT_LABELS[lang][k]);
  // the view quotes; it never fills a template with what was typed
  const view = read('js/paths/paths-view.js');
  assert.ok(!/innerHTML = [^;]*ps\.a|\$\{[^}]*ps\.a\b/.test(view), 'answers are never put into markup or a template string');
  assert.equal((view.match(/\.innerHTML\s*=/g) || []).length, 1, 'one innerHTML, for the fixed card drawings');
});

test('free text of a step is gathered for the risk screen, whatever the kind of step', () => {
  const solve = pathById('solve');
  const a = { problem: ' p ', change: 'some', options: ['a', '', 'b'], weigh: [{ good: 'g', cost: '' }, null, { good: '', cost: 'c' }], pick: 'a', first: { step: 's', when: 'w' } };
  assert.deepEqual(freeText(solve, a), ['p', 'a', 'b', 'g', 'c', 'a', 's', 'w']);
  assert.deepEqual(freeText(solve, a, 'options'), ['a', 'b']);
  assert.deepEqual(freeText(solve, a, 'change'), []);
  // every step that takes typing is of a kind freeText knows
  for (const p of PATHS) for (const s of p.steps) assert.ok(['text', 'line', 'list', 'pros', 'pickOwn', 'pair', 'chips', 'sort', 'top', 'fit', 'pickValue'].includes(s.type), `${p.id}.${s.id}: ${s.type}`);
  const view = read('js/paths/paths-view.js');
  assert.ok(/guardText\(freeText\(path, ps\.a, s\.id\), onward\)/.test(view), 'advancing a step goes through the risk pause');
  assert.ok(/ctx\.guard\(text, after\)/.test(view));
});

test('a saved path is checked field by field, also when it comes back from a backup', () => {
  const ok = { id: 'p1', createdAt: 1.7e12, pathId: 'solve', contentVersion: 1, ended: 'done', answers: { problem: 'x'.repeat(900), options: ['a', 3, 'b'], weigh: [{ good: 'g', cost: 'c', evil: { deep: 1 } }], first: { step: 's', when: 'w' }, 'bad key': 'x', __proto__: { polluted: 1 } }, next: [{ k: 'step', text: 's' }, { k: 'x y', text: 'no' }, { k: 'when', text: '   ' }, 'junk'], followUp: { answer: 'tried', at: 1.7e12 } };
  const r = cleanPath(ok);
  assert.equal(r.answers.problem.length, 600);
  assert.deepEqual(r.answers.options, ['a', '', 'b']);
  assert.deepEqual(r.answers.weigh, [{ good: 'g', cost: 'c' }]);
  assert.equal(r.answers['bad key'], undefined);
  assert.deepEqual(r.next, [{ k: 'step', text: 's' }]);
  assert.deepEqual(r.followUp, { answer: 'tried', at: 1.7e12 });
  assert.equal(({}).polluted, undefined);
  assert.equal(cleanPath({ ...ok, pathId: 'other' }), null);
  assert.equal(cleanPath({ ...ok, createdAt: 9e15 }), null);
  assert.equal(cleanPath({ ...ok, id: '' }), null);
  assert.equal(cleanPath(null), null);
  assert.equal(cleanPath({ ...ok, ended: 'weird', followUp: { answer: 'yes', at: 1 } }).ended, 'done');
  assert.equal(cleanPath({ ...ok, followUp: { answer: 'yes', at: 1 } }).followUp, null);
  assert.equal(cleanPath({ ...ok, contentVersion: 'two' }).contentVersion, 1);
});

// a small stand-in for js/db.js: two stores and the settings
function fakeDb(settings = {}) {
  const stores = { paths: new Map(), supportMap: new Map() };
  return {
    stores,
    putRecord: async (s, r) => void stores[s].set(r.id, r),
    listRecords: async (s) => [...stores[s].values()].sort((a, b) => a.createdAt - b.createdAt),
    deleteRecord: async (s, id) => void stores[s].delete(id),
    getSetting: async (k, f) => (k in settings ? settings[k] : f),
  };
}

await test('backup: finished paths always travel; the map only when switched on; a round trip restores both once', async () => {
  const db = fakeDb();
  await db.putRecord('paths', { id: 'p1', createdAt: 5, pathId: 'wish', answers: { wish: 'w' }, next: [{ k: 'if', text: 'a' }, { k: 'then', text: 'b' }] });
  await db.putRecord('supportMap', { id: 'n1', createdAt: 6, name: '阿哲', shape: 'person', ring: 1, helps: ['listen'] });
  const off = await exportForBackup(db);
  assert.equal(off.paths.length, 1);
  assert.ok(!('supportMap' in off), 'the map stays out of a backup by default');
  assert.ok(!JSON.stringify(off).includes('阿哲'));
  const on = await exportForBackup(Object.assign(db, { getSetting: async (k, f) => (k === 'mapInBackup' ? true : f) }));
  assert.equal(on.supportMap.length, 1);
  const file = JSON.parse(JSON.stringify({ app: 'murmur', schemaVersion: SCHEMA_VERSION, ...on }));
  const fresh = fakeDb();
  assert.deepEqual(await importFromBackup(fresh, file), { paths: 1, supportMap: 1 });
  assert.deepEqual(await importFromBackup(fresh, file), { paths: 0, supportMap: 0 }, 'a second import adds nothing');
  assert.deepEqual((await fresh.listRecords('paths'))[0].next, [{ k: 'if', text: 'a' }, { k: 'then', text: 'b' }]);
  assert.equal((await fresh.listRecords('supportMap'))[0].name, '阿哲');
  // bad records are left out, and a file without these fields changes nothing
  assert.deepEqual(await importFromBackup(fakeDb(), { paths: [{ id: 'x' }, null, 4], supportMap: [{ id: 'y' }, 'z'] }), { paths: 0, supportMap: 0 });
  assert.deepEqual(await importFromBackup(fakeDb(), { app: 'murmur', entries: [] }), { paths: 0, supportMap: 0 });
  assert.deepEqual(await importFromBackup(fakeDb(), null), { paths: 0, supportMap: 0 });
});

test('schema steps: one entry per version, run in order from whatever version the device has', () => {
  const steps = Object.keys(MIGRATIONS).map(Number).sort((a, b) => a - b);
  assert.equal(steps.at(-1), SCHEMA_VERSION, 'the latest step is the current version');
  for (let v = 4; v <= SCHEMA_VERSION; v++) assert.equal(typeof MIGRATIONS[v], 'function', `step ${v}`);
  const fake = (have = []) => {
    const names = new Set(have);
    return { names, objectStoreNames: { contains: (n) => names.has(n) }, createObjectStore: (n) => (names.add(n), { createIndex() {} }) };
  };
  const base = ['audio', 'entries', 'lensSessions', 'nights', 'settings'];
  // a new device: every store
  const a = fake();
  migrate(a, 0, 4);
  assert.deepEqual([...a.names].sort(), [...base, 'paths', 'supportMap'].sort());
  // a device on version 3 keeps its stores and gains the two new ones
  const b = fake(base);
  migrate(b, 3, 4);
  assert.deepEqual([...b.names].sort(), [...base, 'paths', 'supportMap'].sort());
  // a device on version 1 or 2 runs step 3 and then step 4
  const c = fake(['entries', 'audio']);
  migrate(c, 1, 4);
  assert.deepEqual([...c.names].sort(), [...base, 'paths', 'supportMap'].sort());
  // already current: nothing to do
  const d = fake(['x']);
  migrate(d, 4, 4);
  assert.deepEqual([...d.names], ['x']);
  // the backup file carries the number, and delete-all clears the new stores and their settings
  assert.ok(/schemaVersion: db\.SCHEMA_VERSION/.test(read('js/app.js')));
  const dbSrc = read('js/db.js');
  const clear = dbSrc.slice(dbSrc.indexOf('export async function clearAll'), dbSrc.indexOf('// Theory-lens exercises'));
  for (const s of ['paths', 'supportMap']) assert.ok(clear.includes(`t.objectStore('${s}').clear()`), s);
  for (const k of ['mapHidden', 'mapInBackup', 'mapPromptOff']) assert.ok(clear.includes(`'${k}'`), k);
});

test('the tools are loaded on demand and are in the service worker list', () => {
  const lens = read('js/lens-view.js');
  const app = read('js/app.js');
  for (const src of [lens, app]) assert.ok(!/^import .*(paths\/|support-map)/m.test(src), 'no static import of the tools');
  assert.ok(/import\('\.\/paths\/paths-view\.js'\)/.test(lens) && /import\('\.\/support-map-view\.js'\)/.test(lens) && /import\('\.\/paths\/entry\.js'\)/.test(lens));
  assert.ok(!/paths\.css|support-map|paths\//.test(read('index.html')), 'nothing of the tools is loaded with the first page');
  const sw = read('sw.js');
  for (const f of readdirSync(new URL('../js/paths/', import.meta.url))) assert.ok(sw.includes(`'./js/paths/${f}'`), f);
  for (const f of ['js/support-map.js', 'js/support-map-view.js', 'css/paths.css']) assert.ok(sw.includes(`'./${f}'`), f);
  // no regex lookbehind (older Safari cannot parse the file)
  for (const f of [...readdirSync(new URL('../js/paths/', import.meta.url)).map((x) => `js/paths/${x}`), 'js/support-map.js', 'js/support-map-view.js']) assert.ok(!/\(\?<[=!]/.test(read(f)), f);
  // the stylesheet keeps to the flat rules
  const css = read('css/paths.css').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(!/gradient|box-shadow|text-shadow|blur\(|backdrop-filter|rotate\(|skew|opacity\s*:|rgba\(|border-radius: (?!0|var\(--pill\))/.test(css), 'flat: no gradient, shadow, blur, translucency or tilt; corners square or full circle');
  assert.ok(/prefers-reduced-motion/.test(css));
});

console.log(`\n${passed} passed`);
