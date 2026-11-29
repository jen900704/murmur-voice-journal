// The two small doors into the next-step tools: a row on the 換角度 home and one line after a
// 換角度 summary ("想往下一步走？"). Loaded by dynamic import from js/lens-view.js, so the
// lens still works if this file cannot be fetched. It also loads css/paths.css.
import { lkey, loc } from '../locale.js';
import { icon, lineIcon } from '../icons.js';

export function ensureCss() {
  if (typeof document === 'undefined' || document.querySelector('link[data-paths-css]')) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = new URL('../../css/paths.css', import.meta.url).href;
  link.setAttribute('data-paths-css', '');
  document.head.appendChild(link);
}

export const ENTRY_TEXT = {
  zh: {
    ask: '想往下一步走？',
    paths: '下一步',
    pathsMeta: '選一條路，或抽一張卡',
    map: '我身邊有什麼',
    mapMeta: '人和地方，放上三個圈',
    after: '想往下一步走？',
    afterMeta: '解一個問題、一個小行動、抽一張卡',
    aboutMap: '我身邊有什麼',
    aboutMapBody: '把身邊的人和地方放上三個圈，只存在這台裝置上。',
    aboutMapOpen: '打開',
  },
  en: {
    ask: 'Want a next step?',
    paths: 'Next step',
    pathsMeta: 'Choose a path or draw a card',
    map: 'Who and what is around me',
    mapMeta: 'People and places on three rings',
    after: 'Want a next step?',
    afterMeta: 'Solve one problem, one small action, or draw a card',
    aboutMap: 'Who and what is around me',
    aboutMapBody: 'Place the people and places around you on three rings. Kept on this device only.',
    aboutMapOpen: 'Open',
  },
};
const T = (lang) => ENTRY_TEXT[lkey(lang)];

// On the 換角度 home, under its own tiles.
export function homeRow({ h, lang, onPaths, onMap }) {
  ensureCss();
  const t = T(lang);
  const door = (key, ic, label, meta, onclick) =>
    h('button', { type: 'button', class: 'paths-door', 'data-key': key, onclick }, h('span', { class: 'paths-door-icon', 'aria-hidden': 'true' }, lineIcon(ic, { size: 28 })), h('span', { class: 'paths-door-text' }, h('strong', {}, label), h('span', { class: 'paths-door-meta' }, meta)));
  return h('div', { class: 'paths-doors', 'data-key': 'paths-doors' }, door('paths-open', 'next', t.paths, t.pathsMeta, onPaths), door('map-open', 'around', t.map, t.mapMeta, onMap));
}

// After a 換角度 summary, under its buttons.
export function afterSummary({ h, lang, onPaths }) {
  ensureCss();
  const t = T(lang);
  return h('div', { class: 'paths-after', 'data-key': 'paths-after' }, h('button', { type: 'button', class: 'paths-door', 'data-key': 'paths-after-open', onclick: onPaths }, h('span', { class: 'paths-door-icon', 'aria-hidden': 'true' }, icon('arrow', { size: 24 })), h('span', { class: 'paths-door-text' }, h('strong', {}, t.after), h('span', { class: 'paths-door-meta' }, t.afterMeta))));
}

// In About: one quiet row that opens the map.
export function aboutRow({ h, lang, onMap }) {
  ensureCss();
  const t = T(lang);
  return h('div', { class: 'paths-about', 'data-key': 'map-about' }, h('h2', {}, t.aboutMap), h('p', {}, t.aboutMapBody), h('button', { type: 'button', class: 'btn', 'data-key': 'map-about-open', onclick: onMap }, t.aboutMapOpen));
}

loc('paths.entry', ENTRY_TEXT);
