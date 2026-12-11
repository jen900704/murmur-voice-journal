// Five languages over two hand-written ones.
//
// Every string in the app is written by hand in Traditional Chinese (zh) and English (en), in
// tables that sit next to the code that uses them. This module adds the other languages on top
// without touching those tables:
//
//   loc('modes', MODES_TEXT)   registers a table (any object or array) under a namespace and
//                              walks it. Every place that holds a zh and an en value gets a
//                              stable id (namespace + path) and three more read-only keys:
//                              ja, es and zh-CN. Reading one looks the id up in the locale file
//                              (locales/ja.json and so on) and falls back when it is not there:
//                              ja and es fall back to English, zh-CN to the Traditional text put
//                              through the character map in js/zh-t2s.js.
//   lkey(lang)                 the table key for a language code: zh-TW reads `zh`, the others
//                              read their own key. `TABLE[lkey(lang)]` works for all five.
//   pick(node, lang)           the value of a { zh, en } node in a language.
//   pickS(obj, 'row', lang)    the same for suffix pairs (rowZh / rowEn).
//
// tools/i18n-extract.mjs imports the same modules, reads the same registry through `entries()`,
// and writes locales/_source.json, so the ids at run time and in the locale files cannot drift.
// No DOM here: the module runs in Node for the tests and the extractor.

// `name` is the language in its own script; `short` is the compact label on the header's language button.
export const LOCALES = [
  { code: 'zh-TW', key: 'zh', base: 'zh', html: 'zh-Hant-TW', name: '繁體中文', short: '繁中', wide: true, speech: 'zh-TW' },
  { code: 'zh-CN', key: 'zh-CN', base: 'zh', html: 'zh-Hans-CN', name: '简体中文', short: '简中', wide: true, speech: 'zh-CN' },
  { code: 'en', key: 'en', base: 'en', html: 'en', name: 'English', short: 'EN', wide: false, speech: 'en-US' },
  { code: 'ja', key: 'ja', base: 'en', html: 'ja', name: '日本語', short: '日本語', wide: true, speech: 'ja-JP' },
  { code: 'es', key: 'es', base: 'en', html: 'es', name: 'Español', short: 'ES', wide: false, speech: 'es' },
];
export const LOCALE_CODES = LOCALES.map((l) => l.code);
// the languages that live in locale files, by table key
export const EXTRA_KEYS = ['zh-CN', 'ja', 'es'];
const BASE_OF = { 'zh-CN': 'zh', ja: 'en', es: 'en' };
const BY_ANY = new Map();
for (const l of LOCALES) {
  BY_ANY.set(l.code, l);
  BY_ANY.set(l.key, l);
}

export const localeOf = (lang) => BY_ANY.get(lang) || BY_ANY.get('en');
export const isLocale = (lang) => LOCALE_CODES.includes(lang);
// zh | en | ja | es | zh-CN: the key a table is read with
export const lkey = (lang) => (BY_ANY.has(lang) ? BY_ANY.get(lang).key : 'en');
// zh | en: the hand-written language a locale falls back to. For logic that only knows two
// (which of two regexes, which word list), never for picking text to show.
export const baseKey = (lang) => (BY_ANY.has(lang) ? BY_ANY.get(lang).base : 'en');
// full-width punctuation and no spaces between sentences (Chinese and Japanese)
export const isWide = (lang) => !!(BY_ANY.has(lang) && BY_ANY.get(lang).wide);
export const htmlLang = (lang) => localeOf(lang).html;
// the tag handed to Intl (dates, numbers, lists): the html tag is a valid BCP 47 tag
export const intlTag = (lang) => localeOf(lang).html;

// The small joins code makes itself. Sentences are never built from pieces; these are for
// lists of names and "label: value".
const MARKS = {
  wide: { comma: '、', colon: '：', stop: '。', semi: '；', gap: '', open: '（', close: '）' },
  narrow: { comma: ', ', colon: ': ', stop: '. ', semi: '; ', gap: ' ', open: ' (', close: ')' },
};
export const marks = (lang) => (isWide(lang) ? MARKS.wide : MARKS.narrow);

// Browser language to a locale code, or null when it is none of ours.
// zh-Hans, zh-CN, zh-SG and zh-MY read Simplified; every other zh reads Traditional.
export function matchLocale(tag) {
  const s = String(tag || '').toLowerCase().replace(/_/g, '-');
  if (!s) return null;
  if (/^zh\b/.test(s) || /^cmn\b/.test(s)) {
    if (/-hans\b/.test(s)) return 'zh-CN';
    if (/-hant\b/.test(s)) return 'zh-TW';
    return /-(cn|sg|my)\b/.test(s) ? 'zh-CN' : 'zh-TW';
  }
  if (/^ja\b/.test(s)) return 'ja';
  if (/^es\b/.test(s)) return 'es';
  if (/^en\b/.test(s)) return 'en';
  return null;
}
// The first of the browser's languages that Murmur has; English when none is.
export function detectLocale(languages) {
  for (const tag of languages || []) {
    const m = matchLocale(tag);
    if (m) return m;
  }
  return 'en';
}

// ---------- the walk: one definition of where strings are and what they are called ----------

const isPlain = (x) => x !== null && typeof x === 'object' && (Object.getPrototypeOf(x) === Object.prototype || Object.getPrototypeOf(x) === null);
const ZH_KEYS = ['zh', 'zh-TW'];
const zhKeyOf = (node) => (Object.prototype.hasOwnProperty.call(node, 'zh') ? 'zh' : Object.prototype.hasOwnProperty.call(node, 'zh-TW') ? 'zh-TW' : null);
const isPair = (node) => isPlain(node) && Object.prototype.hasOwnProperty.call(node, 'en') && zhKeyOf(node) !== null;
const SUFFIX = { 'zh-CN': 'ZhCN', ja: 'Ja', es: 'Es', zh: 'Zh', en: 'En' };

// How one array element is named in an id: its own `id` when every sibling has a different
// one, otherwise its position. Ids built from positions move when a row is inserted, so
// lists that grow should carry ids.
function segments(arr) {
  const ids = arr.map((x) => (isPlain(x) && typeof x.id === 'string' && /^[\w.~-]+$/.test(x.id) ? x.id : null));
  const ok = ids.every(Boolean) && new Set(ids).size === ids.length;
  return arr.map((_, i) => (ok ? ids[i] : String(i)));
}

// The parameter names of a string function, so `(n) => ...` is stored as a "{n}" template.
export function paramsOf(fn) {
  const src = Function.prototype.toString.call(fn);
  const m = src.match(/^\s*(?:async\s+)?(?:function\b[^(]*)?\(([^)]*)\)/) || src.match(/^\s*([A-Za-z_$][\w$]*)\s*=>/);
  if (!m) return null;
  const names = m[1].split(',').map((s) => s.trim()).filter(Boolean);
  return names.every((n) => /^[A-Za-z_$][\w$]*$/.test(n)) ? names : null;
}
// A string function as a template: called with "{n}" for each parameter. Null when the
// function does more than place its arguments (arithmetic, a list join, a date).
export function templateOf(fn) {
  const names = paramsOf(fn);
  if (!names) return null;
  let out;
  try {
    out = fn(...names.map((n) => `{${n}}`));
  } catch (_) {
    return null;
  }
  const bad = (x) => typeof x !== 'string' || /NaN|undefined|\[object |Invalid Date/.test(x);
  // a function may also give a list of paragraphs: each one is a template of its own
  if (Array.isArray(out)) return out.length && !out.some(bad) ? { list: out.map((text) => ({ text, params: names.filter((n) => text.includes(`{${n}}`)) })), names } : null;
  if (bad(out)) return null;
  return { text: out, params: names.filter((n) => out.includes(`{${n}}`)), names };
}
export const placeholders = (s) => [...new Set(String(s).match(/\{[A-Za-z_$0-9][\w$]*\}/g) || [])].sort();

const REGISTRY = new Map(); // namespace -> root
const PAIRS = new WeakMap(); // pair node -> { id, zhKey }
let generation = 0;

// Every leaf under one side of a pair, with the id it has in the locale files.
function leaves(value, id, out) {
  if (typeof value === 'string' || typeof value === 'function') out.push([id, value]);
  else if (Array.isArray(value)) {
    const segs = segments(value);
    value.forEach((v, i) => leaves(v, `${id}.${segs[i]}`, out));
  } else if (isPlain(value)) for (const k of Object.keys(value)) leaves(value[k], `${id}.${k}`, out);
  return out;
}

function decorate(node, id, zhKey) {
  if (PAIRS.has(node)) return;
  PAIRS.set(node, { id, zhKey });
  if (!Object.isExtensible(node)) return; // pick() still works through the registry
  for (const key of EXTRA_KEYS) {
    if (Object.prototype.hasOwnProperty.call(node, key)) continue;
    Object.defineProperty(node, key, { enumerable: false, configurable: true, get: () => localized(node, key) });
  }
}

function walk(node, id, seen) {
  if (node === null || typeof node !== 'object' || seen.has(node)) return;
  if (Array.isArray(node)) {
    seen.add(node);
    const segs = segments(node);
    node.forEach((v, i) => walk(v, `${id}.${segs[i]}`, seen));
    return;
  }
  if (!isPlain(node)) return;
  seen.add(node);
  const zhKey = zhKeyOf(node);
  const pair = zhKey !== null && Object.prototype.hasOwnProperty.call(node, 'en');
  if (pair) decorate(node, id, zhKey);
  for (const k of Object.keys(node)) {
    if (pair && (k === 'en' || k === zhKey)) continue;
    const m = /^(.+)Zh$/.exec(k);
    if (m && Object.prototype.hasOwnProperty.call(node, `${m[1]}En`)) {
      // a suffix pair: rowZh / rowEn
      const stem = m[1];
      for (const key of EXTRA_KEYS) {
        const prop = stem + SUFFIX[key];
        if (Object.prototype.hasOwnProperty.call(node, prop) || !Object.isExtensible(node)) continue;
        Object.defineProperty(node, prop, { enumerable: false, configurable: true, get: () => leafFor(key, `${id}.${stem}`, node[`${stem}Zh`], node[`${stem}En`]) });
      }
      continue;
    }
    if (/En$/.test(k) && Object.prototype.hasOwnProperty.call(node, `${k.slice(0, -2)}Zh`)) continue;
    walk(node[k], `${id}.${k}`, seen);
  }
}

// Register a table and give its pairs the extra language keys. Returns the table.
export function loc(ns, root) {
  if (!/^[a-z][\w-]*(?:\.[\w-]+)*$/i.test(ns)) throw new Error(`locale namespace "${ns}"`);
  if (REGISTRY.has(ns) && REGISTRY.get(ns) !== root && !ns.startsWith('data.')) throw new Error(`locale namespace "${ns}" used twice`);
  REGISTRY.set(ns, root);
  walk(root, ns, new WeakSet());
  return root;
}

// Every string with its id, for the extractor and the tests:
//   { id, zh, en, params?, complex? }
// A function is listed as a template with its parameters as {name}; `complex: true` marks one
// that cannot be a template (it stays in code and falls back).
export function entries() {
  const out = [];
  // a language written in the code itself (help lines carry ja and es) needs no locale entry
  const written = (node, prop) => {
    const d = Object.getOwnPropertyDescriptor(node, prop);
    return !!d && 'value' in d;
  };
  const add = (id, zh, en, inline = []) => {
    const extra = inline.length ? { inline } : {};
    const zl = new Map(leaves(zh, id, []));
    const el = new Map(leaves(en, id, []));
    for (const key of new Set([...zl.keys(), ...el.keys()])) {
      const z = zl.get(key);
      const e = el.get(key);
      if (typeof z === 'function' || typeof e === 'function') {
        const tz = typeof z === 'function' ? templateOf(z) : typeof z === 'string' ? { text: z, params: placeholders(z).map((p) => p.slice(1, -1)) } : null;
        const te = typeof e === 'function' ? templateOf(e) : typeof e === 'string' ? { text: e, params: placeholders(e).map((p) => p.slice(1, -1)) } : null;
        if (tz && te && tz.list && te.list && tz.list.length === te.list.length) {
          tz.list.forEach((z1, i) => out.push({ id: `${key}.${i}`, zh: z1.text, en: te.list[i].text, params: [...new Set([...z1.params, ...te.list[i].params])], ...extra }));
        } else if (tz && te && !tz.list && !te.list) out.push({ id: key, zh: tz.text, en: te.text, params: [...new Set([...tz.params, ...te.params])], ...extra });
        else out.push({ id: key, zh: tz ? tz.text : null, en: te ? te.text : null, complex: true, ...extra });
      } else out.push({ id: key, zh: z === undefined ? null : z, en: e === undefined ? null : e, ...extra });
    }
  };
  const seen = new WeakSet();
  const visit = (node, id) => {
    if (node === null || typeof node !== 'object' || seen.has(node)) return;
    seen.add(node);
    if (Array.isArray(node)) {
      const segs = segments(node);
      node.forEach((v, i) => visit(v, `${id}.${segs[i]}`));
      return;
    }
    if (!isPlain(node)) return;
    const zhKey = zhKeyOf(node);
    const pair = zhKey !== null && Object.prototype.hasOwnProperty.call(node, 'en');
    if (pair) add(id, node[zhKey], node.en, EXTRA_KEYS.filter((k) => written(node, k)));
    for (const k of Object.keys(node)) {
      if (pair && (k === 'en' || k === zhKey)) continue;
      const m = /^(.+)Zh$/.exec(k);
      if (m && Object.prototype.hasOwnProperty.call(node, `${m[1]}En`)) {
        add(`${id}.${m[1]}`, node[k], node[`${m[1]}En`], EXTRA_KEYS.filter((x) => written(node, m[1] + SUFFIX[x])));
        continue;
      }
      if (/En$/.test(k) && Object.prototype.hasOwnProperty.call(node, `${k.slice(0, -2)}Zh`)) continue;
      visit(node[k], `${id}.${k}`);
    }
  };
  for (const [ns, root] of REGISTRY) visit(root, ns);
  return out;
}
export const namespaces = () => [...REGISTRY.keys()];

// ---------- locale data and fallbacks ----------

const DICT = { 'zh-CN': null, ja: null, es: null };
let t2s = null; // set when zh-CN is loaded

export function setLocaleData(key, dict) {
  if (!Object.prototype.hasOwnProperty.call(DICT, key)) return;
  DICT[key] = dict || null;
  generation++;
}
export function setSimplifier(fn) {
  t2s = typeof fn === 'function' ? fn : null;
  generation++;
}
export const simplify = (text) => (t2s ? t2s(text) : text);
export const localeLoaded = (lang) => {
  const k = lkey(lang);
  return !Object.prototype.hasOwnProperty.call(DICT, k) || !!DICT[k];
};

const LOCALE_URL = (key) => new URL(`../locales/${key}.json`, import.meta.url);

// Loads what a language needs before the first screen is drawn: its locale file, and for
// zh-CN the Traditional to Simplified map. zh-TW and en need nothing. A file that cannot be
// read leaves the fallbacks in place (English, or converted Traditional), so the app still runs.
export async function loadLocale(lang) {
  const key = lkey(lang);
  if (!Object.prototype.hasOwnProperty.call(DICT, key)) return true;
  let ok = true;
  if (key === 'zh-CN' && !t2s) {
    try {
      const m = await import('./zh-t2s.js');
      setSimplifier(m.toSimplified);
    } catch (_) {
      ok = false;
    }
  }
  if (!DICT[key]) {
    try {
      const url = LOCALE_URL(key);
      let data;
      if (url.protocol === 'file:') {
        const fs = await import('node:fs/promises');
        data = JSON.parse(await fs.readFile(url, 'utf8'));
      } else {
        const res = await fetch(url);
        if (!res.ok) throw new Error(String(res.status));
        data = await res.json();
      }
      setLocaleData(key, data);
    } catch (_) {
      ok = false;
    }
  }
  return ok;
}

// Converts the fixed text of a Traditional function to Simplified and leaves its arguments
// as they are: an argument can be the person's own words, and those are never changed.
function simplifyAround(out, args) {
  if (typeof out !== 'string') return deepSimplify(out);
  const keep = args.filter((a) => typeof a === 'string' && a.length > 0).sort((a, b) => b.length - a.length);
  if (!keep.length) return simplify(out);
  const cut = (s, i) => {
    if (i >= keep.length) return simplify(s);
    return s.split(keep[i]).map((piece) => cut(piece, i + 1)).join(keep[i]);
  };
  return cut(out, 0);
}
function deepSimplify(v) {
  if (typeof v === 'string') return simplify(v);
  if (Array.isArray(v)) return v.map(deepSimplify);
  if (isPlain(v)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deepSimplify(x)]));
  return v;
}

const fillTemplate = (tpl, names, args) => tpl.replace(/\{([A-Za-z_$][\w$]*)\}/g, (m, name) => {
  const i = names.indexOf(name);
  return i < 0 || args[i] === undefined || args[i] === null ? m : String(args[i]);
});

// One leaf in one extra language.
function leafFor(key, id, zh, en) {
  const dict = DICT[key];
  const hit = dict && typeof dict[id] === 'string' && dict[id] !== '' ? dict[id] : null;
  const src = BASE_OF[key] === 'zh' ? zh : en;
  if (typeof src === 'function') {
    // a function that gives a list of paragraphs: each paragraph has its own id (id.0, id.1)
    if (hit === null && dict && Object.prototype.hasOwnProperty.call(dict, `${id}.0`)) {
      const names = paramsOf(src) || [];
      return (...args) => {
        const base = key === 'zh-CN' ? simplifyAround(src(...args), args) : src(...args);
        return Array.isArray(base) ? base.map((b, i) => (typeof dict[`${id}.${i}`] === 'string' && dict[`${id}.${i}`] !== '' ? fillTemplate(dict[`${id}.${i}`], names, args) : b)) : base;
      };
    }
    if (hit !== null) {
      const names = paramsOf(src) || [];
      return (...args) => fillTemplate(hit, names, args);
    }
    return key === 'zh-CN' ? (...args) => simplifyAround(src(...args), args) : src;
  }
  if (typeof src !== 'string') return src;
  if (hit !== null) return hit;
  return key === 'zh-CN' ? simplify(src) : src;
}

function build(key, id, zh, en) {
  const src = BASE_OF[key] === 'zh' ? zh : en;
  if (Array.isArray(src)) {
    const segs = segments(src);
    const zs = Array.isArray(zh) ? zh : [];
    const es = Array.isArray(en) ? en : [];
    return src.map((_, i) => build(key, `${id}.${segs[i]}`, zs[i], es[i]));
  }
  if (isPlain(src)) {
    const out = {};
    for (const k of Object.keys(src)) out[k] = build(key, `${id}.${k}`, isPlain(zh) ? zh[k] : undefined, isPlain(en) ? en[k] : undefined);
    return out;
  }
  return leafFor(key, id, zh, en);
}

const CACHE = new WeakMap(); // pair node -> { generation, values: { key: built } }
function localized(node, key) {
  const info = PAIRS.get(node);
  if (!info) return node[BASE_OF[key]];
  let c = CACHE.get(node);
  if (!c || c.generation !== generation) {
    c = { generation, values: {} };
    CACHE.set(node, c);
  }
  if (!(key in c.values)) c.values[key] = build(key, info.id, node[info.zhKey], node.en);
  return c.values[key];
}

// The value of a { zh, en } node in a language. Works on registered nodes (through the
// locale files) and on plain ones (falls back to zh or en).
export function pick(node, lang) {
  if (node === null || node === undefined) return node;
  if (typeof node !== 'object') return node;
  const key = lkey(lang);
  if (key === 'en') return node.en;
  if (key === 'zh') return node.zh !== undefined ? node.zh : node['zh-TW'];
  // a registered node has the key (from the locale file); a node may also carry its own
  if (node[key] !== undefined) return node[key];
  if (PAIRS.has(node)) return localized(node, key);
  const base = BASE_OF[key];
  const v = base === 'zh' ? (node.zh !== undefined ? node.zh : node['zh-TW']) : node.en;
  return key === 'zh-CN' ? deepSimplify(v) : v;
}
// The same for suffix pairs: pickS(k, 'row', lang) reads rowZh, rowEn, rowJa, rowEs or rowZhCN.
export function pickS(obj, stem, lang) {
  if (!obj) return undefined;
  const key = lkey(lang);
  const v = obj[stem + SUFFIX[key]];
  if (v !== undefined) return v;
  const base = BASE_OF[key] || key;
  const b = obj[stem + SUFFIX[base]];
  return key === 'zh-CN' && typeof b === 'string' ? simplify(b) : b;
}

// ---------- Intl: dates, numbers and lists follow the language ----------

export const fmtDate = (date, lang, options = { year: 'numeric', month: 'long', day: 'numeric' }) => {
  try {
    return new Intl.DateTimeFormat(intlTag(lang), options).format(date instanceof Date ? date : new Date(date));
  } catch (_) {
    return new Date(date).toISOString().slice(0, 10);
  }
};
export const fmtNumber = (n, lang, options) => {
  try {
    return new Intl.NumberFormat(intlTag(lang), options).format(n);
  } catch (_) {
    return String(n);
  }
};
// A list of names joined the way the language joins them ("a, b and c", "a、b、c", "a, b y c").
export const fmtList = (items, lang, type = 'conjunction') => {
  const list = items.map(String);
  try {
    return new Intl.ListFormat(intlTag(lang), { style: 'long', type }).format(list);
  } catch (_) {
    return list.join(marks(lang).comma);
  }
};

// Data files that carry { zh, en } text. The view that loads one registers it under this
// namespace (loc(DATA_NS.tw, json)); tools/i18n-extract.mjs reads the same files under the
// same names, so their ids match. Place names in the gazetteers are not listed: a place is
// shown under the name the person can search for.
export const DATA_NS = { tw: 'data.tw', us: 'data.us', counties: 'data.counties', recs: 'data.recs' };
export const DATA_FILES = {
  'data/resources/tw.json': DATA_NS.tw,
  'data/resources/us.json': DATA_NS.us,
  'data/resources/tw-counties.json': DATA_NS.counties,
  'data/recs.json': DATA_NS.recs,
};

// The language mirror (語言鏡) counts words from hand-written Chinese and English lists, and
// Japanese would also need word segmentation. Until those lists exist it is switched off for
// ja and es: one clear line says so, and the playground keeps its sample lines in their own
// language. zh-CN uses the Chinese lists (Simplified text is folded to Traditional to match).
export const mirrorOk = (lang) => ['zh', 'en', 'zh-CN'].includes(lkey(lang));
