// 五詞心籤 / Five-word card: the doors into it (2026-12-08). This small file is all the app
// loads up front: the entry card on 換角度, the card tile on Today and the row in 紀錄. The
// screen itself, the drawing and the words (js/oracle/oracle-view.js, art.js, card.js and one
// bank-*.js) are fetched the first time a door is opened.
import { loc } from '../locale.js';
import { checkRisk } from '../safety.js';

const S = {
  'zh-TW': {
    title: '五詞心籤',
    entrySub: '寫下五個詞，抽一張由它們畫成的卡片',
    todaySub: '不用想，先抽一張看看。',
    todayDraw: '直接抽一張',
    todayWrite: '我來寫五個詞',
    doorSub: '不用寫，抽一張五詞心籤',
    writeSub: '寫下五個詞，抽一張由它們畫成的卡片。',
    journal: (n) => `我的心籤卡片（${n}）`,
    failed: '卡片沒有載入成功，請連上網路後再試一次。',
  },
  en: {
    title: 'Five-word card',
    entrySub: 'Write five words and draw the card they make',
    todaySub: 'No need to think. Draw one and see.',
    todayDraw: 'Draw one for me',
    todayWrite: 'Write five words',
    doorSub: 'No writing. Draw a five-word card',
    writeSub: 'Write five words and draw the card they make.',
    journal: (n) => `My five-word cards (${n})`,
    failed: 'The card did not load. Please try again when you are online.',
  },
};
loc('oracleEntry', S);

// ----- saved cards: what is kept, and what a backup may bring back -----
// A saved card is its five words, the seed, the date and the language it was drawn in; the
// picture and the text are rebuilt from those. `cleanSavedCards` keeps only well-formed cards
// whose words pass the same safety check as when they were typed, so a file from elsewhere
// cannot put anything on a card that the screen itself would have paused on.
export const CARD_LANGS = ['zh-TW', 'zh-CN', 'en', 'ja', 'es'];
export const MAX_SAVED_CARDS = 60;
const cardKey = (c) => `${c.seed}\n${c.words.join('\n')}`;
export function cleanSavedCards(raw, { max = MAX_SAVED_CARDS } = {}) {
  const out = [];
  const seen = new Set();
  for (const c of Array.isArray(raw) ? raw : []) {
    if (!c || typeof c !== 'object' || !Array.isArray(c.words) || c.words.length !== 5) continue;
    if (!c.words.every((w) => typeof w === 'string' && w.trim() && [...w].length <= 24)) continue;
    const words = c.words.map((w) => w.trim());
    if (checkRisk(words.join('，')).risk || words.some((w) => checkRisk(w).risk)) continue;
    const seed = Number.isInteger(c.seed) && c.seed >= 0 && c.seed < 100000 ? c.seed : 0;
    const at = Number.isFinite(c.at) && c.at > 0 ? c.at : Date.now();
    const card = { id: typeof c.id === 'string' && /^[\w-]{1,40}$/.test(c.id) ? c.id : `${at.toString(36)}-${seed}`, words, seed, at };
    if (CARD_LANGS.includes(c.lang)) card.lang = c.lang;
    // its words were drawn for the person (「直接抽一張」), so the card can keep saying so
    if (c.auto === true) card.auto = true;
    if (seen.has(cardKey(card))) continue;
    seen.add(cardKey(card));
    out.push(card);
    if (out.length >= max) break;
  }
  return out;
}
// the cards already here stay first; a card the device already has is not added twice
export const mergeSavedCards = (have, more) => cleanSavedCards([...(Array.isArray(have) ? have : []), ...(Array.isArray(more) ? more : [])]);

// Two small cards for the entry: the printed card in miniature (its paper keeps its colours in
// the dark theme, like the card itself). Flat, one 1.75px line, a marigold moon.
const MINI =
  '<svg viewBox="0 0 92 72" width="92" height="72" aria-hidden="true" focusable="false">' +
  '<g fill="none" stroke="#252B28" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round">' +
  '<path fill="#DFE9E0" d="M12 15.5l29-6.2 11.4 53.6-29 6.2z"/>' +
  '<rect fill="#FFFCF7" x="38" y="5" width="44" height="62" rx="3"/>' +
  '<rect fill="#F3E1E2" x="43" y="10" width="34" height="36"/>' +
  '<path fill="#356B59" d="M43 37c8-5 22-5 34 0v9H43z"/>' +
  '<path fill="#EDC04D" d="M63 16a8 8 0 1 0 7 12a6.4 6.4 0 0 1-7-12z"/>' +
  '<path d="M50 53h20M54 59h12"/></g>' +
  '<rect x="71" y="56" width="7" height="7" rx="1" fill="#FFFCF7" stroke="#E36B50" stroke-width="1.4"/></svg>';

// The back of the card in miniature, for Today's tile: sage with one jade sprout in a ring
// (backSvg in js/oracle/art.js, redrawn small so the tile does not load the drawing code).
// It is paper, so its colours are written in and stay the same in the dark theme.
const BACK =
  '<svg viewBox="0 0 60 84" width="60" height="84" aria-hidden="true" focusable="false">' +
  '<rect x="0.9" y="0.9" width="58.2" height="82.2" rx="4" fill="#DFE9E0" stroke="#252B28" stroke-width="1.75"/>' +
  '<rect x="5.5" y="5.5" width="49" height="73" rx="1.5" fill="none" stroke="#356B59" stroke-width="1"/>' +
  '<g fill="none" stroke="#356B59" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' +
  '<circle cx="30" cy="42" r="15"/>' +
  '<path d="M30 51.5V40.5M30 43c-5 .3-8.4-2.6-9-7.5c5-.3 8.4 2.6 9 7.5zM30 40.5c.3-4.3 3.6-7.2 8.2-6.9c-.3 4.3-3.6 7.2-8.2 6.9zM23.5 51.5h13"/></g>' +
  '<path fill="#356B59" d="M30 11.2l1 2.3 2.3 1-2.3 1-1 2.3-1-2.3-2.3-1 2.3-1zM30 66.2l1 2.3 2.3 1-2.3 1-1 2.3-1-2.3-2.3-1 2.3-1z"/></svg>';
// the tile's card settles into place once a session, and only when motion is allowed
let tileShown = false;

export function createOracle({ h, getLang, db, openSheet, closeSheet, toast, lineIcon, openGentle = null }) {
  const L = () => S[getLang()] || S.en;
  let view = null;
  let loading = null;
  let count = 0;
  let onCount = null;
  const ctx = { h, getLang, db, openSheet, closeSheet, toast, openGentle, setCount: (n) => {
    count = n;
    if (onCount) onCount(n);
  } };
  const load = () => {
    if (view) return Promise.resolve(view);
    if (!loading) {
      loading = import('./oracle-view.js')
        .then((m) => (view = m.createOracleView(ctx)))
        .finally(() => (loading = null));
    }
    return loading;
  };
  const open = (stage = 'input') => load().then((v) => v.open(stage)).catch(() => toast(L().failed));

  // how many cards are saved, for the row in 紀錄 (read once at start, then kept in step)
  function init(cb) {
    onCount = cb;
    return db
      .getSetting('oracleCards', [])
      .then((list) => {
        count = Array.isArray(list) ? list.length : 0;
        if (cb && count) cb(count);
      })
      .catch(() => {});
  }

  // 換角度: a wide card beside the three-word ideas
  function entryCard() {
    const art = h('span', { class: 'ideas-entry-art oc-entry-art', 'aria-hidden': 'true' });
    art.innerHTML = MINI; // a fixed drawing
    return h('button', { type: 'button', class: 'ideas-entry oc-entry', 'data-testid': 'lens-tile-oracle', 'data-key': 'lens-tile-oracle', onclick: () => open() }, h('span', { class: 'ideas-entry-text' }, h('strong', {}, L().title), h('span', { class: 'muted small' }, L().entrySub)), art);
  }
  // Today: a small tile under the writing area with the card's back and two ways in.
  // 「直接抽一張」 draws five words for a person too tired to think of any (js/oracle/pool.js);
  // 「我來寫五個詞」 opens the five slips.
  // Today's second door, right under the one way forward: one tap, no writing.
  function drawDoor() {
    const b = h('button', { type: 'button', class: 'btn start-draw', 'data-key': 'today-oracle-draw' }, h('span', { class: 'start-draw-main' }, L().todayDraw), h('span', { class: 'start-draw-sub' }, L().doorSub));
    b.onclick = () => {
      if (b.getAttribute('aria-busy') === 'true') return;
      b.setAttribute('aria-busy', 'true');
      open('auto').finally(() => b.removeAttribute('aria-busy'));
    };
    return b;
  }
  // The tile inside 更多方式. `draw: false` when the door above already offers 「直接抽一張」.
  function todayCard({ draw: withDraw = true } = {}) {
    const art = h('span', { class: 'oc-tile-art' + (tileShown ? '' : ' is-new'), 'aria-hidden': 'true' });
    art.innerHTML = BACK; // a fixed drawing
    tileShown = true;
    const draw = h('button', { type: 'button', class: 'btn primary oc-tile-draw', 'data-key': 'today-oracle-draw' }, L().todayDraw);
    draw.onclick = () => {
      if (draw.getAttribute('aria-busy') === 'true') return;
      draw.setAttribute('aria-busy', 'true');
      open('auto').finally(() => draw.removeAttribute('aria-busy'));
    };
    return h(
      'div',
      { class: 'oc-tile', 'data-key': 'today-oracle-card', role: 'group', 'aria-labelledby': 'oc-tile-title' },
      art,
      h('div', { class: 'oc-tile-text' }, h('h3', { id: 'oc-tile-title', class: 'oc-tile-title' }, L().title), h('p', { class: 'muted small oc-tile-sub' }, withDraw ? L().todaySub : L().writeSub)),
      h('div', { class: 'oc-tile-actions' }, withDraw ? draw : null, h('button', { type: 'button', class: 'btn oc-tile-write', 'data-key': 'today-oracle', onclick: () => open() }, L().todayWrite))
    );
  }
  // 紀錄: a row to the saved cards, only when there are some
  function journalRow() {
    if (!count) return null;
    return h('button', { type: 'button', class: 'oc-today oc-journal', 'data-key': 'journal-oracle', onclick: () => open('gallery') }, lineIcon('deck', { size: 22 }), h('span', {}, L().journal(count)), h('span', { class: 'oc-go', 'aria-hidden': 'true' }, '›'));
  }
  // the backup file carries the saved cards (js/app.js exportJson and its import)
  const exportForBackup = () =>
    db
      .getSetting('oracleCards', [])
      .then((list) => {
        const cards = cleanSavedCards(list);
        return cards.length ? { oracleCards: cards } : null;
      })
      .catch(() => null);
  async function importFromBackup(data) {
    if (!data || !Array.isArray(data.oracleCards)) return 0;
    const have = cleanSavedCards(await db.getSetting('oracleCards', []).catch(() => []));
    const merged = mergeSavedCards(have, data.oracleCards);
    await db.setSetting('oracleCards', merged);
    ctx.setCount(merged.length);
    return merged.length - have.length;
  }
  return { open, init, entryCard, todayCard, drawDoor, journalRow, count: () => count, exportForBackup, importFromBackup };
}
