// Free-association words to themes (2026-12-08). A person gives three to five everyday words
// ("sea, cat, rain"); this module says which themes each word points to and how it knew, so a
// feature built on it (the ideas list, a card) can show its reasons. Everything runs on the
// device: the lexicon is a few small JSON files (data/ideas/lex-*.json), fetched from this
// app's own folder the first time the feature opens. No word is ever sent anywhere.
//
//   await loadLexicons(langs)            fetch and index the word lists (cached)
//   langsFor(words, lang)                which lists these words need (by script and UI language)
//   lookup(word, lang)                   { word, how, themes: [{ id, w }], part? }
//   themesFor(words, lang)               { words: [lookup...], themes: [{ id, weight, words }] }
//   offerWords(lang, n, seed)            n pleasant everyday words to offer as a starting set
//
// how: 'exact' (in the list), 'stem' (plural or verb ending removed), 'part' (a shorter word
// inside a Chinese or Japanese one), 'new' (not known: two themes picked from the word itself,
// so the same unknown word always gives the same direction, and the caller can say so).
// The lists: hand-written everyday words (weight 1) and WordNet words (0.7); see
// tools/ideas/themes.txt, tools/ideas/build_lexicon.py and data/ideas/NOTICE.txt.
import { toSimplified } from '../zh-t2s.js';

export const MIN_WORDS = 3;
export const MAX_WORDS = 5;
export const WORD_MAX = 24;
const LEX_LANGS = ['zh', 'en', 'ja', 'es'];
// the list that belongs to an interface language
export const lexLang = (lang) => (/^zh/i.test(lang) ? 'zh' : /^ja/i.test(lang) ? 'ja' : /^es/i.test(lang) ? 'es' : 'en');

const store = { themes: null, lex: new Map(), pending: new Map() };
let fetchJson = (path) => fetch(path).then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))));
// tests and tools read the files from disk instead
export function setFetcher(fn) {
  fetchJson = fn;
}

const HAN = /[㐀-鿿]/;
const KANA = /[぀-ヿ]/;
const LATIN = /[a-zÀ-ɏ]/i;
export const scriptOf = (w) => (KANA.test(w) ? 'kana' : HAN.test(w) ? 'han' : LATIN.test(w) ? 'latin' : 'other');

// One typed word, cleaned: no punctuation or spaces at the ends, lower case, a sane length.
export function cleanWord(raw) {
  let s = String(raw === null || raw === undefined ? '' : raw);
  try {
    s = s.normalize('NFKC');
  } catch (_) {
    /* older engines */
  }
  s = s.replace(/[\s　]+/g, ' ').trim().toLowerCase();
  s = s.replace(/^[\p{P}\p{S}]+|[\p{P}\p{S}]+$/gu, '');
  return [...s].slice(0, WORD_MAX).join('');
}
const deaccent = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
// the key a word is stored and looked up under, per list
const keyFor = (lexId, w) => (lexId === 'zh' ? toSimplified(w) : lexId === 'es' ? deaccent(w) : w);

function index(lexId, json) {
  const map = new Map();
  const put = (table, weight) => {
    for (const [theme, words] of Object.entries(table || {})) {
      for (const w of words.split(' ')) {
        if (!w) continue;
        const k = keyFor(lexId, w);
        let row = map.get(k);
        if (!row) map.set(k, (row = []));
        if (!row.some((x) => x.id === theme)) row.push({ id: theme, w: weight });
      }
    }
  };
  put(json.hand, 1);
  put(json.wordnet, 0.7);
  return { id: lexId, map, hand: json.hand || {} };
}

export async function loadThemes() {
  if (!store.themes) store.themes = (await fetchJson('./data/ideas/themes.json')).themes;
  return store.themes;
}
export const themeList = () => store.themes || [];
export const themeLabel = (id, lang) => {
  const t = themeList().find((x) => x.id === id);
  if (!t) return id;
  const k = lexLang(lang);
  return /^zh-CN$/i.test(lang) ? toSimplified(t.zh) : t[k] || t.en;
};

export async function loadLexicons(langs = LEX_LANGS) {
  await loadThemes();
  await Promise.all(
    [...new Set(langs)].filter((l) => LEX_LANGS.includes(l) && !store.lex.has(l)).map((l) => {
      if (!store.pending.has(l)) {
        store.pending.set(
          l,
          fetchJson(`./data/ideas/lex-${l}.json`)
            .then((json) => store.lex.set(l, index(l, json)))
            .finally(() => store.pending.delete(l))
        );
      }
      return store.pending.get(l);
    })
  );
  return store.lex;
}
export const lexiconReady = (l) => store.lex.has(l);

// Which lists a set of words needs: the interface language's own, and the ones for the scripts
// actually typed (someone using the Chinese interface may still type "rain").
export function langsFor(words, lang) {
  const out = [lexLang(lang)];
  for (const w of words.map(cleanWord)) {
    const s = scriptOf(w);
    if (s === 'latin') out.push('en', 'es');
    else if (s === 'kana') out.push('ja');
    else if (s === 'han') out.push('zh', 'ja');
  }
  return [...new Set(out)];
}
// the order lists are tried in for one word
function order(word, lang) {
  const ui = lexLang(lang);
  const s = scriptOf(word);
  const fit = s === 'latin' ? ['en', 'es'] : s === 'kana' ? ['ja'] : s === 'han' ? ['zh', 'ja'] : LEX_LANGS;
  return [...new Set([...(fit.includes(ui) ? [ui] : []), ...fit])].filter((l) => store.lex.has(l));
}

// endings to try when a Latin-script word is not in the list as typed
const STEMS = {
  en: [[/ies$/, 'y'], [/sses$/, 'ss'], [/s$/, ''], [/es$/, ''], [/ing$/, ''], [/ing$/, 'e'], [/(.)\1ing$/, '$1'], [/ed$/, ''], [/ed$/, 'e'], [/ly$/, ''], [/er$/, ''], [/er$/, 'e'], [/y$/, ''], [/'s$/, '']],
  es: [[/s$/, ''], [/es$/, ''], [/ces$/, 'z'], [/(?:itos?|itas?)$/, 'o'], [/(?:itos?|itas?)$/, 'a'], [/as?$/, 'o'], [/os?$/, 'a'], [/(?:ando|iendo)$/, 'ar'], [/(?:ando|iendo)$/, 'er'], [/(?:ando|iendo)$/, 'ir'], [/(?:é|e|o|a|as|an|amos)$/, 'ar']],
};
function stemHit(lex, word) {
  for (const [re, to] of STEMS[lex.id] || []) {
    if (!re.test(word)) continue;
    const k = keyFor(lex.id, word.replace(re, to));
    if (k.length >= 3 && lex.map.has(k)) return lex.map.get(k);
  }
  return null;
}
// the longest known words inside a Chinese or Japanese word, left to right, without overlap
function parts(lex, word) {
  const chars = [...keyFor(lex.id, word)];
  const found = [];
  let i = 0;
  while (i < chars.length) {
    let hit = null;
    for (let len = Math.min(4, chars.length - i); len >= 1 && !hit; len--) {
      if (len === chars.length) continue; // the whole word was already tried
      const k = chars.slice(i, i + len).join('');
      if (lex.map.has(k)) hit = { k, len, row: lex.map.get(k) };
    }
    if (hit) {
      found.push(hit);
      i += hit.len;
    } else i++;
  }
  return found;
}
export function hash(str) {
  let x = 2166136261;
  for (const c of String(str)) {
    x ^= c.codePointAt(0);
    x = Math.imul(x, 16777619) >>> 0;
  }
  return x >>> 0;
}

export function lookup(raw, lang) {
  const word = cleanWord(raw);
  if (!word) return { word, how: 'empty', themes: [] };
  const lists = order(word, lang).map((l) => store.lex.get(l));
  for (const lex of lists) {
    const row = lex.map.get(keyFor(lex.id, word));
    if (row) return { word, how: 'exact', lex: lex.id, themes: row.map((x) => ({ ...x })) };
  }
  // several words typed in one slot ("hot tea"): each known one counts
  if (word.includes(' ')) {
    const merged = new Map();
    for (const piece of word.split(' ')) {
      const r = lookup(piece, lang);
      if (r.how === 'new' || r.how === 'empty') continue;
      for (const t of r.themes) merged.set(t.id, Math.max(merged.get(t.id) || 0, t.w * 0.9));
    }
    if (merged.size) return { word, how: 'part', themes: [...merged].map(([id, w]) => ({ id, w })) };
  }
  for (const lex of lists) {
    if (lex.id !== 'en' && lex.id !== 'es') continue;
    const row = stemHit(lex, word);
    if (row) return { word, how: 'stem', lex: lex.id, themes: row.map((x) => ({ id: x.id, w: x.w * 0.9 })) };
  }
  for (const lex of lists) {
    if (lex.id !== 'zh' && lex.id !== 'ja') continue;
    const found = parts(lex, word);
    if (!found.length) continue;
    const merged = new Map();
    for (const f of found) for (const t of f.row) merged.set(t.id, Math.max(merged.get(t.id) || 0, t.w * (f.len > 1 ? 0.85 : 0.6)));
    return { word, how: 'part', lex: lex.id, part: found.map((f) => f.k), themes: [...merged].map(([id, w]) => ({ id, w })) };
  }
  // not known: two directions drawn from the word itself, so it is stable and says so
  const ids = themeList().map((t) => t.id).filter((id) => id !== 'comfort' && id !== 'work');
  if (!ids.length) return { word, how: 'new', themes: [] };
  const a = hash(word) % ids.length;
  const b = (a + 1 + (hash(word + '#') % (ids.length - 1))) % ids.length;
  return { word, how: 'new', themes: [{ id: ids[a], w: 0.45 }, { id: ids[b], w: 0.35 }] };
}

// The themes a set of words points to, heaviest first, each with the words that produced it.
export function themesFor(words, lang) {
  const rows = words.map((w) => lookup(w, lang)).filter((r) => r.how !== 'empty');
  const by = new Map();
  for (const r of rows) {
    for (const t of r.themes) {
      let e = by.get(t.id);
      if (!e) by.set(t.id, (e = { id: t.id, weight: 0, words: [] }));
      e.weight += t.w;
      e.words.push({ word: r.word, w: t.w, how: r.how });
    }
  }
  const themes = [...by.values()].sort((a, b) => b.weight - a.weight || (a.id < b.id ? -1 : 1));
  return { words: rows, themes };
}

// A starting set to offer: concrete, pleasant everyday words from the hand-written list of the
// interface language, each from a different theme. Heavy feelings and work are never offered.
const NO_OFFER = new Set(['comfort', 'work', 'tech', 'tidy', 'care', 'learn', 'company', 'family', 'quiet', 'joy', 'body']);
export function offerWords(lang, n = 3, seed = Date.now()) {
  const lex = store.lex.get(lexLang(lang));
  if (!lex) return [];
  const themes = Object.keys(lex.hand).filter((t) => !NO_OFFER.has(t));
  let x = hash(String(seed)) || 1;
  const rnd = () => {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    return x / 4294967296;
  };
  const out = [];
  const used = new Set();
  let guard = 0;
  while (out.length < n && guard++ < 200) {
    const t = themes[Math.floor(rnd() * themes.length)];
    if (used.has(t)) continue;
    // the first words of each list are the plainest ones
    const pool = lex.hand[t].split(' ').slice(0, 14).filter((w) => [...w].length <= (lex.id === 'zh' || lex.id === 'ja' ? 3 : 9));
    if (!pool.length) continue;
    const w = pool[Math.floor(rnd() * pool.length)];
    used.add(t);
    out.push(/^zh-CN$/i.test(lang) ? toSimplified(w) : w);
  }
  return out;
}
