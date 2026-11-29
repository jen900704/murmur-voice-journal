// The next-step paths, in the order they are listed. Each is one short sitting kept on the
// device, with two fixed notes at the end: what it borrows from and what it cannot do.
// "One complete sitting" from the design brief is deferred (docs/design-modes.md).
import { loc } from '../locale.js';
import { SOLVE } from './solve.js';
import { SMALL } from './small-action.js';
import { WISH } from './wish-plan.js';
import { VALUES, VALUE_CARDS, PILES, FITS } from './values.js';
import { LOOKBACK } from './look-back.js';

export const PATHS = [SOLVE, SMALL, WISH, VALUES, LOOKBACK];
export const PATH_IDS = PATHS.map((p) => p.id);
export const pathById = (id) => PATHS.find((p) => p.id === id) || null;

// Every fixed sentence of a path in one language, for the content tests and the review list.
export function fixedText(path, lang = 'zh') {
  const out = [];
  const take = (x) => {
    if (!x) return;
    if (typeof x === 'string') out.push(x);
    else if (Array.isArray(x)) x.forEach(take);
    else if (typeof x[lang] === 'string') out.push(x[lang]);
    else if (Array.isArray(x[lang])) x[lang].forEach(take);
    else if (typeof x[lang] === 'function') for (let n = 1; n <= 5; n++) out.push(x[lang](n));
  };
  if (path.optIn) [path.optIn.title, path.optIn.body, path.optIn.yes, path.optIn.no].forEach(take);
  for (const s of path.steps) {
    [s.q, s.hint, s.short, s.tag, s.ph, s.item, s.good, s.cost].forEach(take);
    for (const o of s.options || []) take(o);
    if (s.branch) [s.branch.text, s.branch.stay].forEach(take);
    if (s.letGo) [s.letGo.label, s.letGo.text].forEach(take);
    for (const part of [s.a, s.b]) {
      if (!part) continue;
      take({ zh: part.zh, en: part.en });
      if (part.phZh) take({ zh: part.phZh, en: part.phEn });
    }
  }
  return out;
}

// The two notes shown at the end of every path.
export const notesOf = (path, lang = 'zh') => ({ borrows: path.borrows[lang], limit: path.limit[lang] });

// The one concrete next step a finished path ends with, as labelled pieces of the person's own
// words (never joined into a sentence). k is a label key: step, when, if, then.
export function nextOf(path, answers) {
  const out = [];
  const src = path.steps.find((s) => s.id === path.next.from);
  const v = answers[path.next.from];
  if (typeof v === 'string') out.push({ k: 'step', text: v });
  else if (v && src && src.type === 'pair') for (const part of [src.a, src.b]) if (typeof v[part.key] === 'string') out.push({ k: part.key, text: v[part.key] });
  if (path.next.when && typeof answers[path.next.when] === 'string') out.push({ k: 'when', text: answers[path.next.when] });
  return out.map((x) => ({ k: x.k, text: x.text.trim() })).filter((x) => x.text);
}
export const NEXT_LABELS = {
  zh: { step: '要做的事', when: '什麼時候', if: '如果', then: '就' },
  en: { step: 'The step', when: 'When', if: 'If', then: 'Then' },
};

// Every piece of free text in a set of answers, for the risk screen.
export function freeText(path, answers, onlyStep = null) {
  const out = [];
  for (const s of path.steps) {
    if (onlyStep && s.id !== onlyStep) continue;
    const v = answers[s.id];
    if (['text', 'line', 'pickOwn'].includes(s.type) && typeof v === 'string') out.push(v);
    else if (s.type === 'list' && Array.isArray(v)) out.push(...v.filter((x) => typeof x === 'string'));
    else if (s.type === 'pros' && Array.isArray(v)) {
      for (const x of v) if (x) out.push(x.good || '', x.cost || '');
    } else if (s.type === 'pair' && v) out.push(...Object.values(v).filter((x) => typeof x === 'string'));
  }
  return out.map((x) => x.trim()).filter(Boolean);
}

loc('paths', { paths: PATHS, next: NEXT_LABELS, values: { cards: VALUE_CARDS, piles: PILES, fits: FITS } });
