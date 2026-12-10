// 五詞心籤 / Five-word card: the doors into it (2026-12-08). This small file is all the app
// loads up front: the entry card on 換角度, the quiet line on Today and the row in 紀錄. The
// screen itself, the drawing and the words (js/oracle/oracle-view.js, art.js, card.js and one
// bank-*.js) are fetched the first time a door is opened.
import { loc } from '../locale.js';
import { checkRisk } from '../safety.js';

const S = {
  'zh-TW': {
    title: '五詞心籤',
    entrySub: '寫下五個詞，抽一張由它們畫成的卡片',
    today: '五詞心籤：寫五個詞，抽一張卡片',
    journal: (n) => `我的心籤卡片（${n}）`,
    failed: '卡片沒有載入成功，請連上網路後再試一次。',
  },
  en: {
    title: 'Five-word card',
    entrySub: 'Write five words and draw the card they make',
    today: 'Five-word card: write five words, draw a card',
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
  // Today: one quiet line under the writing area
  function todayLink() {
    return h('button', { type: 'button', class: 'oc-today', 'data-key': 'today-oracle', onclick: () => open() }, lineIcon('deck', { size: 22 }), h('span', {}, L().today), h('span', { class: 'oc-go', 'aria-hidden': 'true' }, '›'));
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
  return { open, init, entryCard, todayLink, journalRow, count: () => count, exportForBackup, importFromBackup };
}
