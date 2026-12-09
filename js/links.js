// Links that leave the app (2026-12-08). One place builds them, so every one opens in a new
// tab without handing this page to the other site (noopener noreferrer), says where it goes,
// and carries the small external-link mark from the line-icon family.
//
// Nothing a person wrote is ever put into a link. A look-up link is made only from a fixed
// name in the app's own data (a film's title, the name of a craft), never from journal text,
// answers or the words typed into a field. tests/links.test.mjs holds that line.
//
// Destinations: Wikipedia in the person's language. An item with a checked article links to it;
// anything else opens Wikipedia's own search for the item's name. Checked 2026-12-08 (see
// docs/data-sources.md and tools/check-links.mjs, which lists every outside address).
import { lineIconSvg } from './icons.js';
import { lkey } from './locale.js';

// the Wikipedia edition for each interface language, and the Chinese script variant
const WIKI = { zh: ['zh', 'zh-tw'], 'zh-CN': ['zh', 'zh-cn'], en: ['en', ''], ja: ['ja', ''], es: ['es', ''] };
export const wikiHost = (lang) => `${(WIKI[lkey(lang)] || WIKI.en)[0]}.wikipedia.org`;

// Wikipedia's search for a fixed name. An exact title opens the article itself.
export function wikiSearchUrl(name, lang) {
  const [, variant] = WIKI[lkey(lang)] || WIKI.en;
  return `https://${wikiHost(lang)}/w/index.php?search=${encodeURIComponent(String(name).trim())}${variant ? `&variant=${variant}` : ''}`;
}
// A checked article, by its exact title in that edition.
export function wikiArticleUrl(title, edition, variant = '') {
  const path = encodeURIComponent(String(title).trim().replace(/ /g, '_')).replace(/%2F/g, '/').replace(/%3A/g, ':').replace(/%2C/g, ',').replace(/%28/g, '(').replace(/%29/g, ')').replace(/%27/g, "'").replace(/%21/g, '!');
  return variant ? `https://${edition}.wikipedia.org/${variant}/${path}` : `https://${edition}.wikipedia.org/wiki/${path}`;
}

// a leading article is not part of a name ("a library", "el origami")
export const bareName = (term) => String(term).replace(/^(?:an?|the|some|el|la|los|las|un|una|unos|unas)\s+/i, '').trim();

const OUT_LABEL = {
  zh: { wiki: (name) => `在維基百科查「${name}」，會開新分頁`, site: (name) => `${name}，會開新分頁`, short: '維基百科' },
  en: { wiki: (name) => `Look up ${name} on Wikipedia, opens in a new tab`, site: (name) => `${name}, opens in a new tab`, short: 'Wikipedia' },
  ja: { wiki: (name) => `ウィキペディアで「${name}」を調べる。新しいタブで開きます`, site: (name) => `${name}。新しいタブで開きます`, short: 'ウィキペディア' },
  es: { wiki: (name) => `Buscar ${name} en Wikipedia, se abre en una pestaña nueva`, site: (name) => `${name}, se abre en una pestaña nueva`, short: 'Wikipedia' },
  'zh-CN': { wiki: (name) => `在维基百科查“${name}”，会开新标签页`, site: (name) => `${name}，会开新标签页`, short: '维基百科' },
};
export const outLabel = (lang) => OUT_LABEL[lkey(lang)] || OUT_LABEL.en;

// <a> to an outside page. `text` is what is shown (omit it for the mark alone); `label` is the
// accessible name and must say where the link goes.
export function outLink(h, { href, label, text = null, cls = '', key = null }) {
  if (!/^https:\/\//.test(href)) throw new Error('outside links are https only');
  const mark = h('span', { class: 'out-mark', 'aria-hidden': 'true' });
  mark.innerHTML = lineIconSvg('out', 16);
  return h('a', { class: 'out-link' + (cls ? ' ' + cls : ''), href, target: '_blank', rel: 'noopener noreferrer', 'aria-label': label, title: label, 'data-key': key }, text ? h('span', { class: 'out-text' }, text) : null, mark);
}
