// Links that leave the app (2026-12-08; destinations changed 2026-12-11). One place builds them,
// so every one opens in a new tab without handing this page to the other site (noopener
// noreferrer), says where it goes, and carries the small external-link mark from the line-icon
// family.
//
// Nothing a person wrote is ever put into a link, and no link is built from a name any more:
// every address is written out in the app's own data (data/recs-links.json for the gentle works,
// data/ideas/links.json for the word ideas), was opened and read on the date in that file, and
// leads to something to watch, read, listen to or do: an official site, a trailer on the
// studio's own channel, a publisher's or a bookshop's page, a recipe, a how-to. There are no
// encyclopedia links and no search-result links. An idea without a page worth opening has no
// link. tests/links.test.mjs holds these lines; tools/check-links.mjs lists and fetches them.
import { lineIconSvg } from './icons.js';
import { lkey } from './locale.js';

// One destination: [address, kind, the site's name]. An entry holds one for everyone ("all")
// and, where a good page exists in that language, one for "zh", "ja" or "es".
export const LINK_KINDS = ['watch', 'listen', 'read', 'howto', 'play', 'official', 'publisher', 'bookstore'];
export function pickLink(entry, lang) {
  if (!entry) return null;
  const k = lkey(lang);
  const row = entry[k] || (k === 'zh-CN' ? entry.zh : null) || entry.all;
  if (!Array.isArray(row) || !/^https:\/\//.test(row[0]) || !LINK_KINDS.includes(row[1]) || !row[2]) return null;
  return { href: row[0], kind: row[1], site: row[2] };
}

// a leading article is not part of a name ("a library", "el origami")
export const bareName = (term) => String(term).replace(/^(?:an?|the|some|el|la|los|las|un|una|unos|unas)\s+/i, '').trim();

// The accessible name says what opens, where, and that it is a new tab. `to(kind, name, site)`
// is the whole name; `short(kind)` is the few words shown when the link has no title of its own.
const OUT_LABEL = {
  zh: {
    kinds: {
      watch: [(n, s) => `在 ${s} 觀看「${n}」`, '觀看'],
      listen: [(n, s) => `在 ${s} 聆聽「${n}」`, '聆聽'],
      read: [(n, s) => `在 ${s} 閱讀「${n}」`, '閱讀'],
      howto: [(n, s) => `在 ${s} 看「${n}」的教學`, '教學'],
      play: [(n, s) => `在 ${s} 玩「${n}」`, '來玩'],
      official: [(n, s) => `「${n}」的官方網站（${s}）`, '官方網站'],
      publisher: [(n, s) => `「${n}」的出版社頁面（${s}）`, '出版社頁面'],
      bookstore: [(n, s) => `「${n}」的書店頁面（${s}）`, '書店頁面'],
    },
    tab: '，會開新分頁',
    site: (name) => `${name}，會開新分頁`,
  },
  en: {
    kinds: {
      watch: [(n, s) => `Watch ${n} on ${s}`, 'Watch'],
      listen: [(n, s) => `Listen to ${n} on ${s}`, 'Listen'],
      read: [(n, s) => `Read about ${n} on ${s}`, 'Read'],
      howto: [(n, s) => `A how-to for ${n} on ${s}`, 'How-to'],
      play: [(n, s) => `Play ${n} on ${s}`, 'Play'],
      official: [(n, s) => `Official site for ${n} (${s})`, 'Official site'],
      publisher: [(n, s) => `Publisher's page for ${n} (${s})`, 'Publisher\'s page'],
      bookstore: [(n, s) => `Bookshop page for ${n} (${s})`, 'Bookshop page'],
    },
    tab: ', opens in a new tab',
    site: (name) => `${name}, opens in a new tab`,
  },
  ja: {
    kinds: {
      watch: [(n, s) => `${s}で「${n}」を見る`, '見る'],
      listen: [(n, s) => `${s}で「${n}」を聴く`, '聴く'],
      read: [(n, s) => `${s}で「${n}」について読む`, '読む'],
      howto: [(n, s) => `${s}で「${n}」のやり方を見る`, 'やり方'],
      play: [(n, s) => `${s}で「${n}」を遊ぶ`, '遊ぶ'],
      official: [(n, s) => `「${n}」の公式サイト（${s}）`, '公式サイト'],
      publisher: [(n, s) => `「${n}」の出版社のページ（${s}）`, '出版社のページ'],
      bookstore: [(n, s) => `「${n}」の書店のページ（${s}）`, '書店のページ'],
    },
    tab: '。新しいタブで開きます',
    site: (name) => `${name}。新しいタブで開きます`,
  },
  es: {
    kinds: {
      watch: [(n, s) => `Ver ${n} en ${s}`, 'Ver'],
      listen: [(n, s) => `Escuchar ${n} en ${s}`, 'Escuchar'],
      read: [(n, s) => `Leer sobre ${n} en ${s}`, 'Leer'],
      howto: [(n, s) => `Cómo se hace ${n}, en ${s}`, 'Cómo se hace'],
      play: [(n, s) => `Jugar a ${n} en ${s}`, 'Jugar'],
      official: [(n, s) => `Sitio oficial de ${n} (${s})`, 'Sitio oficial'],
      publisher: [(n, s) => `Página de la editorial de ${n} (${s})`, 'Página de la editorial'],
      bookstore: [(n, s) => `Página de librería de ${n} (${s})`, 'Página de librería'],
    },
    tab: ', se abre en una pestaña nueva',
    site: (name) => `${name}, se abre en una pestaña nueva`,
  },
  'zh-CN': {
    kinds: {
      watch: [(n, s) => `在 ${s} 观看“${n}”`, '观看'],
      listen: [(n, s) => `在 ${s} 聆听“${n}”`, '聆听'],
      read: [(n, s) => `在 ${s} 阅读“${n}”`, '阅读'],
      howto: [(n, s) => `在 ${s} 看“${n}”的教学`, '教学'],
      play: [(n, s) => `在 ${s} 玩“${n}”`, '来玩'],
      official: [(n, s) => `“${n}”的官方网站（${s}）`, '官方网站'],
      publisher: [(n, s) => `“${n}”的出版社页面（${s}）`, '出版社页面'],
      bookstore: [(n, s) => `“${n}”的书店页面（${s}）`, '书店页面'],
    },
    tab: '，会开新标签页',
    site: (name) => `${name}，会开新标签页`,
  },
};
export function outLabel(lang) {
  const t = OUT_LABEL[lkey(lang)] || OUT_LABEL.en;
  return {
    to: (kind, name, site) => (t.kinds[kind] || t.kinds.official)[0](name, site) + t.tab,
    short: (kind) => (t.kinds[kind] || t.kinds.official)[1],
    site: t.site,
  };
}

// The link for one thing in the app's data: null when there is no checked page for it.
export function dataLink(h, entry, name, lang, { text = null, cls = '', key = null } = {}) {
  const l = pickLink(entry, lang);
  if (!l) return null;
  return outLink(h, { href: l.href, label: outLabel(lang).to(l.kind, name, l.site), text, cls, key });
}

// <a> to an outside page. `text` is what is shown (omit it for the mark alone); `label` is the
// accessible name and must say where the link goes.
export function outLink(h, { href, label, text = null, cls = '', key = null }) {
  if (!/^https:\/\//.test(href)) throw new Error('outside links are https only');
  const mark = h('span', { class: 'out-mark', 'aria-hidden': 'true' });
  mark.innerHTML = lineIconSvg('out', 16);
  return h('a', { class: 'out-link' + (cls ? ' ' + cls : ''), href, target: '_blank', rel: 'noopener noreferrer', 'aria-label': label, title: label, 'data-key': key }, text ? h('span', { class: 'out-text' }, text) : null, mark);
}
