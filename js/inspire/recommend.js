// Three to five words to a short list of things to do or enjoy (2026-12-08). The words become
// themes (js/inspire/words.js); every idea in data/ideas/items.json carries a few themes; this
// file scores and picks. It is a fixed, readable rule, worked out on the device:
//
//   - an idea scores, for each word, the best overlap between the word's themes and its own
//     (its own particular themes count in full, its group's general ones for less, and a theme
//     that few ideas carry counts for more than one that many do);
//   - an idea whose own name contains the word scores extra ("bread" finds baking bread);
//   - an idea that connects two or three of the words gets a bonus for each word after the first;
//   - ties are broken by a number drawn from the words and the round, so the same words give
//     the same list, another round ("more ideas") gives another, and different words that
//     share a theme still get different lists;
//   - the list is picked one at a time: every word gets an idea of its own first, and an idea
//     from a kind already picked is marked down, so the list is not six of one kind.
//
// Every pick carries its reason: which word, through which theme. Nothing uses journal text,
// mood or history, and nothing is learned or stored by picking.
import { toSimplified } from '../zh-t2s.js';
import { themesFor, cleanWord, hash, lexLang, loadLexicons, langsFor, scriptOf } from './words.js';

let fetchJson = (path) => fetch(path).then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))));
export function setFetcher(fn) {
  fetchJson = fn;
}
let DATA = null;

// items.json rows are [group index, number in group, en, zh, ja, es, "extra themes"]
export async function loadIdeas() {
  if (DATA) return DATA;
  const raw = await fetchJson('./data/ideas/items.json');
  // checked pages for some ideas (data/ideas/links.json); without the file no idea has a link
  const out = await Promise.resolve().then(() => fetchJson('./data/ideas/links.json')).then((j) => j.links || {}).catch(() => ({}));
  const count = new Map();
  const items = raw.items.map(([g, n, en, zh, ja, es, extra]) => {
    const group = raw.groups[g];
    const own = extra.split(' ').filter(Boolean);
    const term = { en, zh, ja, es };
    const title = {};
    for (const k of ['en', 'zh', 'ja', 'es']) title[k] = group.frame ? group.frame[k].replace('{x}', term[k]) : term[k];
    for (const t of new Set([...own, ...group.themes])) count.set(t, (count.get(t) || 0) + 1);
    return { id: `${group.id}-${n}`, group: group.id, cat: group.cat, set: group.set, energy: group.energy, link: !!group.link, links: out[`${group.id}-${n}`] || null, own, base: group.themes.filter((t) => !own.includes(t)), title, term: group.link ? term : null };
  });
  // a theme few ideas carry says more than one many carry: between 0.75 and 1.35
  const max = Math.max(...count.values());
  const rarity = new Map([...count].map(([t, c]) => [t, 0.75 + 0.6 * (1 - Math.log(c) / Math.log(max))]));
  DATA = { items, cats: raw.cats, rarity, byId: new Map(items.map((it) => [it.id, it])) };
  return DATA;
}
export const ideasReady = () => !!DATA;
export const ideaById = (id) => (DATA ? DATA.byId.get(id) : null);
export const ideaCount = () => (DATA ? DATA.items.length : 0);

export function ideaTitle(item, lang) {
  const k = lexLang(lang);
  const s = item.title[k] || item.title.en;
  return /^zh-CN$/i.test(lang) ? toSimplified(s) : s;
}
export function ideaTerm(item, lang) {
  if (!item.term) return null;
  const k = lexLang(lang);
  const s = item.term[k] || item.term.en;
  return /^zh-CN$/i.test(lang) ? toSimplified(s) : s;
}
export function catLabel(cat, lang) {
  const c = DATA && DATA.cats[cat];
  if (!c) return cat;
  const s = c[lexLang(lang)] || c.en;
  return /^zh-CN$/i.test(lang) ? toSimplified(s) : s;
}

// does the idea's own name contain the word? (Latin words must stand alone)
function named(item, word) {
  const s = scriptOf(word);
  if (s === 'latin') {
    if (word.length < 3) return false;
    const re = new RegExp(`(^|[^a-z\\u00c0-\\u024f])${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:e?s)?($|[^a-z\\u00c0-\\u024f])`, 'i');
    return re.test(item.title.en) || re.test(item.title.es);
  }
  if (s === 'han' || s === 'kana') {
    const simp = toSimplified(word);
    return item.title.zh.includes(word) || toSimplified(item.title.zh).includes(simp) || item.title.ja.includes(word);
  }
  return false;
}

const rand = (seed) => (hash(seed) % 100000) / 100000;

// words: what the person typed (3 to 5). round: 0 for the first list, 1, 2... for "more ideas".
// Returns { picks: [{ item, score, because: [{ word, index, theme, how, direct }] }], words: [lookup...], themes }.
export function recommend({ words, lang, round = 0, n = 6, exclude = [] }) {
  if (!DATA) throw new Error('loadIdeas() first');
  const read = themesFor(words, lang);
  const rows = read.words;
  const seed = rows.map((r) => r.word).sort().join('|') + '#' + round;
  const skip = new Set(exclude);
  const scored = [];
  for (const item of DATA.items) {
    if (skip.has(item.id)) continue;
    const per = rows.map((r, index) => {
      let best = 0;
      let theme = null;
      for (const t of r.themes) {
        const fit = item.own.includes(t.id) ? 1 : item.base.includes(t.id) ? 0.6 : 0;
        const s = fit * t.w * (DATA.rarity.get(t.id) || 1);
        if (s > best) {
          best = s;
          theme = t.id;
        }
      }
      const direct = named(item, r.word);
      if (direct) best += [...r.word].length > 1 ? 1.1 : 0.5;
      return { word: r.word, index, theme, how: r.how, direct, s: best };
    });
    const hits = per.filter((p) => p.s > 0);
    if (!hits.length) continue;
    const total = hits.reduce((a, p) => a + p.s, 0) + 0.6 * (hits.length - 1) + 0.9 * rand(seed + item.id);
    scored.push({ item, per, hits, total });
  }
  const picks = [];
  const usedCat = new Map();
  const usedGroup = new Map();
  const taken = new Set();
  const marked = (c) => c.total - 0.7 * (usedCat.get(c.item.cat) || 0) - 0.5 * (usedGroup.get(c.item.group) || 0);
  const take = (c) => {
    taken.add(c.item.id);
    usedCat.set(c.item.cat, (usedCat.get(c.item.cat) || 0) + 1);
    usedGroup.set(c.item.group, (usedGroup.get(c.item.group) || 0) + 1);
    const because = [...c.hits].sort((a, b) => b.s - a.s).map(({ word, index, theme, how, direct }) => ({ word, index, theme, how, direct }));
    picks.push({ item: c.item, score: c.total, because });
  };
  // one for each word first, so no word is left without an idea of its own
  // (in the words' own alphabetical order, so the order they were typed in changes nothing)
  const turn = rows.map((r, index) => index).sort((a, b) => (rows[a].word < rows[b].word ? -1 : rows[a].word > rows[b].word ? 1 : a - b));
  turn.forEach((index) => {
    if (picks.length >= n) return;
    let best = null;
    let bestV = -Infinity;
    for (const c of scored) {
      if (taken.has(c.item.id) || !(c.per[index].s > 0)) continue;
      const v = c.per[index].s * 1.5 + marked(c);
      if (v > bestV) {
        bestV = v;
        best = c;
      }
    }
    if (best) take(best);
  });
  while (picks.length < n) {
    let best = null;
    let bestV = -Infinity;
    for (const c of scored) {
      if (taken.has(c.item.id)) continue;
      const v = marked(c);
      if (v > bestV) {
        bestV = v;
        best = c;
      }
    }
    if (!best) break;
    take(best);
  }
  // the ideas that join the most words lead; the order inside a tie is the pick order
  picks.sort((a, b) => b.because.length - a.because.length || b.score - a.score || (a.item.id < b.item.id ? -1 : 1));
  return { picks, words: rows, themes: read.themes };
}

// Everything the list needs, loaded together.
export async function prepare(words, lang) {
  await Promise.all([loadIdeas(), loadLexicons(langsFor(words, lang))]);
}
export { cleanWord };
