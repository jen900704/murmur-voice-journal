// "What do you want right now?" Two or three taps, then one suggested place to go with the
// reason written out, and every other place listed under it. The mapping is the fixed table
// below (docs/design-modes.md, section 2). Nothing is learned and nothing is inferred from
// what the person has written. Pure functions: this file also runs in Node for the tests.

// Every place the quiz can point to. `kind: 'path'` ones are the short sittings in js/paths/;
// the others already exist in the app (or are the card draw and the support map).
import { loc, lkey, pick } from '../locale.js';
export const DESTS = [
  { id: 'solve', kind: 'path', zh: '解一個問題', en: 'Solve one problem', lineZh: '把一件卡住的事拆開，選一個做法。', lineEn: 'Take one stuck thing apart and choose one way forward.' },
  { id: 'small', kind: 'path', zh: '一個小行動', en: 'One small action', lineZh: '選一件小到做得到的事，排進這幾天。', lineEn: 'Choose one thing small enough to do, and give it a time.' },
  { id: 'wish', kind: 'path', zh: '願望到計畫', en: 'Wish to plan', lineZh: '願望、最好的結果、阻礙、如果…就…。', lineEn: 'A wish, the best outcome, the obstacle, and an if-then plan.' },
  { id: 'values', kind: 'path', zh: '我在乎什麼', en: 'What matters to me', lineZh: '排一排卡片，看看現在什麼比較重要。', lineEn: 'Sort some cards and see what matters most for now.' },
  { id: 'lookback', kind: 'path', zh: '回頭看', en: 'Looking back', lineZh: '替一段日子分章節，看看它留下了什麼。', lineEn: 'Give a stretch of time its chapters and see what it left.' },
  { id: 'cards', kind: 'tool', zh: '下一步卡', en: 'Next-step cards', lineZh: '隨機抽一張：一個問題，一個小步驟。', lineEn: 'Draw one at random: a question and a small step.' },
  { id: 'lens', kind: 'app', zh: '換角度', en: 'Change the angle', lineZh: '用一個諮商取向的問題重新看這件事。', lineEn: "Look at it again through one approach's questions." },
  { id: 'calm', kind: 'app', zh: '好慌', en: 'Too much', lineZh: '先呼吸，再把注意力放回身邊。', lineEn: 'Breathe first, then come back to what is around you.' },
  { id: 'write', kind: 'app', zh: '寫下來', en: 'Write it out', lineZh: '不用整理，先寫幾行。', lineEn: 'No need to tidy it. Write a few lines first.' },
  { id: 'map', kind: 'tool', zh: '我身邊有什麼', en: 'Who and what is around me', lineZh: '把身邊的人和地方放上三個圈。', lineEn: 'Place the people and places around you on three rings.' },
  { id: 'help', kind: 'app', zh: '專線和資源', en: 'Help lines and resources', lineZh: '現在就能聯絡的地方。', lineEn: 'Places you can reach right now.' },
];
export const DEST_IDS = DESTS.map((d) => d.id);
export const destById = (id) => DESTS.find((d) => d.id === id) || null;

// First tap.
export const WANTS = [
  { id: 'act', zh: '動一動', en: 'Do something', subZh: '想做點什麼', subEn: 'I want to act on it' },
  { id: 'understand', zh: '弄懂', en: 'Understand it', subZh: '想看清楚一點', subEn: 'I want to see it more clearly' },
  { id: 'feel', zh: '感受', en: 'Feel it', subZh: '想先穩一穩', subEn: 'I want to steady myself first' },
  { id: 'lookback', zh: '回頭看', en: 'Look back', subZh: '想整理一段日子', subEn: 'I want to make sense of a stretch of time' },
  { id: 'connect', zh: '找個人', en: 'Reach someone', subZh: '不想一個人扛', subEn: 'I do not want to carry it alone' },
];
export const WANT_IDS = WANTS.map((w) => w.id);

// Second tap, only after "do something".
export const ACT_KINDS = [
  { id: 'problem', zh: '有一個明確的問題', en: 'One clear problem' },
  { id: 'wish', zh: '有一個願望或目標', en: 'A wish or a goal' },
  { id: 'stuck', zh: '悶悶的，動不起來', en: 'Low and stuck' },
];
export const ACT_KIND_IDS = ACT_KINDS.map((k) => k.id);

// The table. key: the want, or "act:<kind>". suggested: shown first. also: shown next.
export const TABLE = {
  'act:problem': { suggested: ['solve'], also: ['small', 'wish'] },
  'act:wish': { suggested: ['wish'], also: ['small'] },
  'act:stuck': { suggested: ['small'], also: ['solve'] },
  understand: { suggested: ['lens'], also: ['values'] },
  feel: { suggested: ['calm', 'write'], also: ['cards'] },
  lookback: { suggested: ['lookback'], also: ['write'] },
  connect: { suggested: ['map'], also: ['help'] },
};

const HOUR = 3600 * 1000;
export const HOLD_HOURS = 36;

// Looking back is held for a while after a low mood rating (2 or lower) or a pause on the
// risk screen, and late at night (20:00 to 04:00, the same hours as the bedtime ritual).
// Returns why, or null: 'risk', 'low' or 'night'.
export function lookBackHeld({ now = Date.now(), lowMoodAt = 0, riskAt = 0, hour = new Date(now).getHours() } = {}) {
  if (Number.isFinite(riskAt) && riskAt > 0 && now - riskAt >= 0 && now - riskAt < HOLD_HOURS * HOUR) return 'risk';
  if (Number.isFinite(lowMoodAt) && lowMoodAt > 0 && now - lowMoodAt >= 0 && now - lowMoodAt < HOLD_HOURS * HOUR) return 'low';
  if (hour >= 20 || hour < 4) return 'night';
  return null;
}

// The latest low rating among check-ins: mood 2 or lower on the 1 to 5 scale.
export function lastLowMoodAt(entries = []) {
  let at = 0;
  for (const e of entries) if (e && !e.demo && Number.isFinite(e.mood) && e.mood <= 2 && Number.isFinite(e.createdAt) && e.createdAt > at) at = e.createdAt;
  return at;
}

export const HELD_TEXT = {
  zh: {
    risk: '「回頭看」這兩天先收著。這兩天寫到比較重的內容，先用穩一點的方式。',
    low: '「回頭看」這兩天先收著。最近心情比較低的時候，回頭看有時會越想越沉。',
    night: '「回頭看」晚上先收著，白天再打開。現在比較適合睡前的放鬆。',
  },
  en: {
    risk: 'Looking back is put away for a couple of days. Something heavy came up recently, so steadier options come first.',
    low: 'Looking back is put away for a couple of days. When mood has been low, going over the past can get heavier.',
    night: 'Looking back is put away at night and opens again in the daytime. Winding down fits this hour better.',
  },
};

// The order of the first five choices. With a hold, the steadier ones lead.
export function wantOrder(held = null) {
  return held ? ['feel', 'connect', 'act', 'understand', 'lookback'] : WANT_IDS.slice();
}

const label = (list, id, lang) => {
  const x = list.find((y) => y.id === id);
  return x ? pick(x, lang) : '';
};

// { suggested, also, others, reason, held }: ids in display order. `others` is every place
// the table did not name, so the whole list is always on the screen.
export function suggest({ want, kind = null, held = null, lang = 'zh-TW' } = {}) {
  if (!WANT_IDS.includes(want)) return null;
  if (want === 'act' && !ACT_KIND_IDS.includes(kind)) return null;
  const row = TABLE[want === 'act' ? `act:${kind}` : want];
  let suggested = row.suggested.slice();
  let also = row.also.slice();
  if (held) {
    // Looking back is never suggested while it is held; the steadier choices lead
    if (want === 'lookback') {
      suggested = held === 'night' ? ['calm'] : ['write'];
      also = held === 'night' ? ['write'] : ['calm'];
    }
    also = also.filter((id) => id !== 'lookback');
  }
  const named = new Set([...suggested, ...also]);
  const others = DEST_IDS.filter((id) => !named.has(id));
  const w = label(WANTS, want, lang);
  const k = want === 'act' ? label(ACT_KINDS, kind, lang) : '';
  const R = REASON[lkey(lang)];
  let reason = k ? R.two(w, k) : R.one(w);
  if (held && want === 'lookback') reason += ' ' + HELD_TEXT[lkey(lang)][held];
  return { suggested, also, others, reason, held: held || null };
}

// why this was suggested, in the words the person tapped
const REASON = {
  zh: { one: (w) => `你選了「${w}」。`, two: (w, k) => `你選了「${w}」和「${k}」。` },
  en: { one: (w) => `You picked "${w}".`, two: (w, k) => `You picked "${w}" and "${k}".` },
};

export const QUIZ_TEXT = {
  zh: {
    title: '想往下一步走？',
    ask: '現在比較想要什麼？',
    askKind: '是哪一種？',
    suggested: '建議先試',
    also: '也可以',
    others: '其他的也都在這裡',
    why: '這是照一張寫好的對照表排的，不是替你判斷。換一個也可以。',
    again: '重選',
    heldTag: '先收著',
    drawInstead: '不想選？抽一張下一步卡',
  },
  en: {
    title: 'Want a next step?',
    ask: 'What do you want right now?',
    askKind: 'Which kind?',
    suggested: 'Suggested first',
    also: 'Also fits',
    others: 'Everything else is here too',
    why: 'This order comes from a fixed written table, not from a judgement about you. Choosing another is fine.',
    again: 'Choose again',
    heldTag: 'Put away for now',
    drawInstead: 'Rather not choose? Draw a next-step card',
  },
};

loc('paths.quiz', { dests: DESTS, wants: WANTS, kinds: ACT_KINDS, held: HELD_TEXT, reason: REASON, text: QUIZ_TEXT });
