// 下一步卡 / Next-step cards: a small deck drawn at random, as play.
// A card is a flat 圓方 picture, one word, one open question and one small step that leads to
// a path. It never says anything about the person or about what will happen: a card cannot
// know either (docs/design-modes.md, section 2). Drawing again is unlimited, and all cards can
// be turned face up and chosen, so no draw is fated. Pure data and functions; runs in Node.

// Pictures: circles, half circles and square blocks only, in the four spot colours, on a
// 100 x 100 field. Classes are coloured in css/paths.css (j 玉, r 朱, s 黃, p 粉, i 墨, w 紙).
import { loc } from '../locale.js';
const ART = {
  door: '<rect class="i" x="30" y="18" width="40" height="64"/><path class="s" d="M36 82V44a14 14 0 0 1 28 0v38z"/><circle class="r" cx="58" cy="60" r="4"/>',
  bridge: '<path class="j" d="M10 66a40 40 0 0 1 80 0z"/><path class="w" d="M30 66a20 20 0 0 1 40 0z"/><rect class="i" x="10" y="66" width="80" height="10"/><circle class="r" cx="50" cy="20" r="6"/>',
  seed: '<rect class="i" x="16" y="62" width="68" height="20"/><path class="j" d="M50 62a20 20 0 0 1 20-20v20z"/><path class="j" d="M50 62a20 20 0 0 0-20-20v20z"/><circle class="s" cx="50" cy="26" r="8"/>',
  umbrella: '<path class="p" d="M14 52a36 36 0 0 1 72 0z"/><rect class="i" x="47" y="52" width="6" height="28"/><path class="i" d="M53 80a9 9 0 0 1-18 0h6a3 3 0 0 0 6 0z"/><circle class="r" cx="50" cy="14" r="4"/>',
  lamp: '<circle class="s" cx="50" cy="42" r="24"/><rect class="i" x="40" y="62" width="20" height="12"/><rect class="i" x="28" y="78" width="44" height="8"/><circle class="r" cx="50" cy="42" r="6"/>',
  window: '<rect class="i" x="20" y="16" width="60" height="68"/><rect class="j" x="26" y="22" width="22" height="26"/><rect class="p" x="52" y="22" width="22" height="26"/><rect class="p" x="26" y="52" width="22" height="26"/><rect class="j" x="52" y="52" width="22" height="26"/><circle class="s" cx="63" cy="35" r="7"/>',
  cup: '<rect class="i" x="24" y="40" width="44" height="40"/><path class="i" d="M68 46a13 13 0 0 1 0 26v-7a6 6 0 0 0 0-12z"/><path class="w" d="M30 40a16 16 0 0 0 32 0z"/><circle class="r" cx="46" cy="22" r="5"/><rect class="j" x="16" y="80" width="60" height="6"/>',
  stone: '<path class="i" d="M14 78a36 36 0 0 1 72 0z"/><path class="j" d="M34 78a16 16 0 0 1 32 0z"/><circle class="s" cx="72" cy="26" r="9"/>',
  leaf: '<path class="j" d="M24 76a52 52 0 0 1 52-52v52z"/><path class="p" d="M24 76a26 26 0 0 1 26-26v26z"/><circle class="r" cx="30" cy="30" r="5"/>',
  key: '<circle class="s" cx="34" cy="40" r="20"/><circle class="w" cx="34" cy="40" r="7"/><rect class="i" x="50" y="36" width="38" height="8"/><rect class="i" x="72" y="44" width="8" height="14"/><rect class="i" x="60" y="44" width="6" height="9"/><circle class="r" cx="24" cy="74" r="5"/>',
  boat: '<path class="i" d="M16 58h68a34 34 0 0 1-68 0z"/><rect class="i" x="47" y="18" width="6" height="40"/><path class="r" d="M53 22a26 26 0 0 1 26 26H53z"/><rect class="j" x="10" y="84" width="80" height="6"/>',
  compass: '<circle class="i" cx="50" cy="50" r="34"/><circle class="w" cx="50" cy="50" r="24"/><path class="r" d="M50 50a16 16 0 0 1 16-16v16z"/><path class="j" d="M50 50a16 16 0 0 1-16 16V50z"/><circle class="s" cx="50" cy="50" r="5"/>',
  chair: '<rect class="i" x="28" y="16" width="10" height="68"/><rect class="p" x="28" y="48" width="44" height="12"/><rect class="i" x="62" y="60" width="10" height="24"/><circle class="s" cx="60" cy="32" r="9"/>',
  steps: '<rect class="i" x="14" y="68" width="72" height="16"/><rect class="j" x="38" y="52" width="48" height="16"/><rect class="p" x="62" y="36" width="24" height="16"/><circle class="s" cx="74" cy="22" r="8"/>',
  kite: '<rect class="r" x="46" y="16" width="26" height="26"/><rect class="s" x="46" y="16" width="13" height="13"/><rect class="s" x="59" y="29" width="13" height="13"/><circle class="i" cx="40" cy="52" r="4"/><circle class="i" cx="32" cy="64" r="4"/><circle class="i" cx="26" cy="78" r="4"/>',
  moon: '<rect class="i" x="14" y="14" width="72" height="72"/><circle class="s" cx="50" cy="50" r="22"/><circle class="i" cx="60" cy="42" r="18"/><circle class="p" cx="28" cy="28" r="4"/>',
  shoes: '<path class="i" d="M16 60h34a14 14 0 0 1 14 14H16z"/><path class="j" d="M40 34h30a14 14 0 0 1 14 14H40z"/><rect class="p" x="16" y="78" width="68" height="6"/><circle class="r" cx="26" cy="48" r="5"/>',
  mirror: '<circle class="p" cx="50" cy="40" r="26"/><path class="w" d="M50 14a26 26 0 0 1 0 52z"/><rect class="i" x="46" y="66" width="8" height="12"/><rect class="i" x="32" y="78" width="36" height="8"/><circle class="r" cx="60" cy="32" r="5"/>',
};

// [id, art, 字, word, 問題, question, 小步驟, small step, where the step leads, sensory]
// `sensory` cards ask only about what is here right now; they are the whole deck in quiet
// mode (after a low mood rating or a pause on the risk screen).
const ROWS = [
  ['door', 'door', '門', 'Door', '如果現在有一扇門可以打開，你希望它通到哪裡？', 'If one door could open right now, where would you want it to lead?', '寫下門後的第一件小事。', 'Write down the first small thing behind it.', 'wish', false],
  ['bridge', 'bridge', '橋', 'Bridge', '從這裡到想去的地方，最近的一塊踏腳石是什麼？', 'Between here and where you want to be, what is the nearest stepping stone?', '把那一步寫成一句話。', 'Put that one step into a sentence.', 'solve', false],
  ['seed', 'seed', '種子', 'Seed', '有什麼小事，今天做五分鐘就算數？', 'What small thing would count if it got five minutes today?', '選一件，給它一個時間。', 'Choose one and give it a time.', 'small', false],
  ['umbrella', 'umbrella', '傘', 'Umbrella', '最近有沒有誰，或是什麼，替你擋過一點雨？', 'Has anyone or anything kept a little rain off you lately?', '想到的話，把它放上身邊的地圖。', 'If one comes to mind, place it on your map.', 'map', false],
  ['lamp', 'lamp', '燈', 'Lamp', '這件事裡，哪一小塊其實看得很清楚？', 'Which small part of this can be seen clearly?', '從看得清楚的那一塊開始寫。', 'Start writing from the part that is clear.', 'solve', false],
  ['window', 'window', '窗', 'Window', '現在往窗外看，最先看到什麼？', 'Looking out of a window now, what comes into view first?', '看十秒，說出三樣東西。', 'Look for ten seconds and name three things.', 'calm', true],
  ['cup', 'cup', '杯子', 'Cup', '手邊有沒有一杯水？', 'Is there a glass of water within reach?', '慢慢喝一口，感覺它的溫度。', 'Take one slow sip and notice how warm or cool it is.', 'calm', true],
  ['stone', 'stone', '石頭', 'Stone', '現在腳底下踩著的是什麼？', 'What is under your feet right now?', '兩腳踩穩，數三次呼吸。', 'Press both feet down and count three breaths.', 'calm', true],
  ['leaf', 'leaf', '葉子', 'Leaf', '今天有哪個聲音或顏色，讓人多停了一秒？', 'Which sound or colour was worth one more second today?', '用一句話把它記下來。', 'Note it down in one sentence.', 'write', true],
  ['shoes', 'shoes', '鞋', 'Shoes', '如果現在站起來走幾步，想走到哪裡？', 'If you stood up and took a few steps now, where would you go?', '先站起來，走到窗邊或門口，再決定。', 'Stand up first, walk to a window or the door, then decide.', 'small', true],
  ['key', 'key', '鑰匙', 'Key', '這件事裡，有沒有哪一部分是自己動得了的？', 'Is any part of this yours to move?', '有的話，只寫那一部分。', 'If there is, write about that part only.', 'solve', false],
  ['boat', 'boat', '船', 'Boat', '如果船上只放得下三樣在乎的事，要帶哪三樣？', 'If the boat holds only three things you care about, which three go in?', '排一排在乎的事。', 'Sort what matters.', 'values', false],
  ['compass', 'compass', '指南針', 'Compass', '這一週，想讓哪件在乎的事多一點位置？', 'This week, which thing you care about could use more room?', '為它想一件小事。', 'Think of one small thing for it.', 'values', false],
  ['chair', 'chair', '椅子', 'Chair', '如果對面坐著一個聽得懂的人，想先說哪一句？', 'If someone who listens well sat across from you, what would you say first?', '把那一句寫下來，只給自己看。', 'Write that sentence down, for your eyes only.', 'write', false],
  ['steps', 'steps', '階梯', 'Steps', '下一階要多矮，才跨得上去？', 'How low would the next step need to be to take it?', '把它再切小一半。', 'Cut it in half once more.', 'small', false],
  ['kite', 'kite', '風箏', 'Kite', '有哪個願望，是這幾週有機會做到的？', 'Which wish has a chance in the next few weeks?', '寫下它，再想想最好的結果。', 'Write it down, then picture the best outcome.', 'wish', false],
  ['moon', 'moon', '月亮', 'Moon', '今天有什麼，可以先放到明天？', 'What from today can wait until tomorrow?', '寫下來，然後把這一頁闔上。', 'Write it down, then close the page.', 'write', false],
  ['mirror', 'mirror', '鏡子', 'Mirror', '同一件事，換一個人來看，會先注意到什麼？', 'If someone else looked at this same thing, what would they notice first?', '用一個角度再看一次。', 'Look at it once more through one angle.', 'lens', false],
];

export const CARDS = ROWS.map(([id, art, zh, en, qZh, qEn, stepZh, stepEn, to, sensory]) => ({ id, art, word: { zh, en }, q: { zh: qZh, en: qEn }, step: { zh: stepZh, en: stepEn }, to, sensory }));
export const cardById = (id) => CARDS.find((c) => c.id === id) || null;

// The cards that can come up: all of them, or only the sensory ones in quiet mode.
export function deckFor({ quiet = false } = {}) {
  return quiet ? CARDS.filter((c) => c.sensory) : CARDS.slice();
}

// A whole number in [0, n) from the browser's own random source, without modulo bias.
export function randomIndex(n, source = globalThis.crypto) {
  if (!(n > 0)) return 0;
  const limit = Math.floor(0x100000000 / n) * n;
  const buf = new Uint32Array(1);
  for (let tries = 0; tries < 64; tries++) {
    source.getRandomValues(buf);
    if (buf[0] < limit) return buf[0] % n;
  }
  return buf[0] % n;
}

// One card at random. `not` is the card on the table, so "draw again" shows another one.
export function drawCard({ quiet = false, not = null, source } = {}) {
  let deck = deckFor({ quiet });
  if (not && deck.length > 1) deck = deck.filter((c) => c.id !== not);
  return deck[randomIndex(deck.length, source)];
}

// What a card must never contain. The unit tests run every card through these.
// Statements about the person or the future (a question may still say "you would").
export const STATEMENT = /你是|你就是|你一定|你總是|你會(?!想|先|帶|怎|往|說|選|注)|你將|將會|註定|命運|命中|很快就|即將|you are\b|you're\b|you will\b|you'll\b|will happen|is going to|destined|\bfate\b|meant to be|\bsoon\b|always been|your future/i;
// Words that would make the draw read as fortune telling, praise or a verdict.
export const BANNED = /塔羅|算命|占卜|運勢|預言|吉|凶|宇宙|能量|靈性指引|tarot|oracle|fortune|horoscope|predict|the universe|the card says|牌說|牌告訴|你好棒|很棒|真棒|勇敢|堅強|proud of you|well done|good job|amazing|brave|診斷|症狀|憂鬱症|焦慮症|diagnos|symptom|disorder|[—–]/i;

export function cardSvg(card, { size = 120 } = {}) {
  const art = ART[card && card.art] || '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" class="pcard-art" aria-hidden="true" focusable="false">${art}</svg>`;
}

// The back: the same for every card, so nothing can be read from it.
export function cardBackSvg({ size = 120 } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" class="pcard-art pcard-back-art" aria-hidden="true" focusable="false"><circle class="s" cx="50" cy="50" r="26"/><rect class="p" x="14" y="14" width="14" height="14"/><rect class="p" x="72" y="72" width="14" height="14"/><circle class="r" cx="50" cy="50" r="6"/></svg>`;
}

export const CARD_TEXT = {
  zh: {
    title: '下一步卡',
    lead: '像抽牌一樣玩，不算命。',
    note: '這些卡片是給自己想一想的提示，不是預測。',
    first: '卡片不知道任何關於你的事。它只是隨機的一張圖和一個問題，看到什麼是你自己的。',
    draw: '抽一張',
    again: '再抽一張',
    faceUp: '全部翻開，自己選',
    faceDown: '收回去，用抽的',
    step: '小步驟',
    go: (name) => `往「${name}」`,
    how: '這張怎麼來的',
    howBody: '隨機抽的，用的是瀏覽器內建的亂數。沒有看你寫過的任何東西。',
    quiet: '現在只放幾張安靜的卡。',
    letGo: '放回去',
    deckLabel: '牌堆，點一下抽一張',
    pick: (w) => `選「${w}」`,
  },
  en: {
    title: 'Next-step cards',
    lead: 'Play it like drawing a card. It tells no fortunes.',
    note: 'These cards are prompts for reflection, not prediction.',
    first: 'A card cannot know anything about you. It is a random picture and a question. What you see in it is yours.',
    draw: 'Draw a card',
    again: 'Draw again',
    faceUp: 'Turn them all face up and choose',
    faceDown: 'Turn them back and draw',
    step: 'Small step',
    go: (name) => `Go to "${name}"`,
    how: 'How this card was picked',
    howBody: "At random, using the browser's built-in random numbers. Nothing you have written was read.",
    quiet: 'Only a few quiet cards are out for now.',
    letGo: 'Put it back',
    deckLabel: 'The deck. Tap to draw a card',
    pick: (w) => `Choose "${w}"`,
  },
};

loc('paths.cards', { cards: CARDS, text: CARD_TEXT });
