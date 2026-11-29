// 我身邊有什麼 / the support map: who and what is around a person, drawn on three rings.
//   three rings        closest, closer, close (the convoy model, Kahn & Antonucci, 1980)
//   circle and square  a circle is a person, a square is a place, group or service (the
//                      ecomap convention, Hartman, 1978, which is also the app's 圓方)
//   four kinds of help someone to talk to, practical help, advice, good company
//                      (Cohen & Wills, 1985; Sherbourne & Stewart, 1991)
// It is a picture and a list. Nothing is counted or added up, there is no questionnaire and no
// family tree (docs/design-modes.md, section 3, decision 5). The map holds other people's
// names, so it stays in its own IndexedDB store on this device: this file imports nothing that
// talks to a language model, and nothing in the donation export, the AI conversation or the
// relationship modes imports this file (tests/egress.test.mjs checks the import graph).
// Pure data and functions; runs in Node for the tests.

import { loc } from './locale.js';
export const RINGS = [
  { id: 1, zh: '最靠近', en: 'Closest' },
  { id: 2, zh: '靠近', en: 'Closer' },
  { id: 3, zh: '再外面一點', en: 'A little further out' },
];
export const SHAPES = [
  { id: 'person', zh: '人', en: 'A person' },
  { id: 'place', zh: '地方、團體或服務', en: 'A place, group or service' },
];
export const HELPS = [
  { id: 'listen', zh: '聽我說', en: 'Listens', rowZh: '想說話的時候', rowEn: 'When I need to talk' },
  { id: 'practical', zh: '實際幫忙', en: 'Practical help', rowZh: '需要實際幫忙的時候', rowEn: 'When I need practical help' },
  { id: 'advice', zh: '給建議', en: 'Advice', rowZh: '想聽建議的時候', rowEn: 'When I want advice' },
  { id: 'company', zh: '陪伴', en: 'Good company', rowZh: '只是想有人陪的時候', rowEn: 'When I just want company' },
];
export const HELP_IDS = HELPS.map((x) => x.id);
export const NAME_MAX = 20;
export const PER_RING = 8;
export const MAX_NODES = PER_RING * RINGS.length;

// One prompt at a time, each optional, each with "skip" and "don't ask about this". Every
// prompt is answered by adding someone or somewhere; none asks about health, safety at home or
// substance use, and the meaning prompt does not assume religion.
export const PROMPTS = [
  { id: 'notice', zh: '如果這週過得很糟，誰會發現？', en: 'Who would notice if you had a rough week?', shape: 'person' },
  { id: 'talk', zh: '想說話的時候，你會找誰？', en: 'Who do you go to when you need to talk?', shape: 'person', help: 'listen' },
  { id: 'practical', zh: '實際的事情，誰幫得上忙？', en: 'Who helps with practical things?', shape: 'person', help: 'practical' },
  { id: 'company', zh: '和誰在一起，什麼都不做也很自在？', en: 'Who can you be at ease with, even doing nothing?', shape: 'person', help: 'company' },
  { id: 'leans', zh: '誰有事的時候會來找你？', en: 'Who leans on you?', shape: 'person', mutual: true },
  { id: 'place', zh: '在哪裡，你比較像自己？', en: 'Where do you feel a bit more like yourself?', shape: 'place' },
  { id: 'service', zh: '有沒有一個可以去問的地方，像是診所、辦公室、老師或團體？', en: 'Is there a clinic, an office, a teacher or a group you can turn to?', shape: 'place', help: 'advice' },
  { id: 'meaning', zh: '有沒有一個地方或一群人，讓你覺得生活有個寄託？', en: 'Is there a place or a group that gives you a sense of belonging to something larger?', shape: 'place' },
  { id: 'language', zh: '在哪裡，你可以用自己最習慣的語言說話？', en: 'Where can you speak in the language you think in?', shape: 'place' },
];

const str = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max) : '');

// A record as it is stored and as it comes back from a backup file. Anything else is dropped.
export function cleanNode(n) {
  if (!n || typeof n !== 'object' || Array.isArray(n)) return null;
  if (typeof n.id !== 'string' || !n.id) return null;
  const name = str(n.name, NAME_MAX);
  if (!name) return null;
  const at = Number.isFinite(n.createdAt) && n.createdAt > 0 && n.createdAt < 4e12 ? n.createdAt : null;
  if (at === null) return null;
  return {
    id: n.id.slice(0, 80),
    createdAt: at,
    shape: n.shape === 'place' ? 'place' : 'person',
    name,
    ring: [1, 2, 3].includes(n.ring) ? n.ring : 2,
    helps: [...new Set((Array.isArray(n.helps) ? n.helps : []).filter((x) => HELP_IDS.includes(x)))],
    mutual: n.mutual === true,
    heavy: n.heavy === true,
  };
}

export function newNode({ id, name, shape = 'person', ring = 2, helps = [], mutual = false, heavy = false, now = Date.now() }) {
  return cleanNode({ id, createdAt: now, name, shape, ring, helps, mutual, heavy });
}

export const ringFull = (nodes, ring, exceptId = null) => nodes.filter((n) => n.ring === ring && n.id !== exceptId).length >= PER_RING;

// Who helps with what: four rows of names, in the order they were added. A row can be empty.
export function byHelp(nodes) {
  const out = {};
  for (const k of HELP_IDS) out[k] = nodes.filter((n) => n.helps.includes(k)).map((n) => ({ id: n.id, name: n.name, shape: n.shape }));
  return out;
}

// ---------- the drawing ----------
export const MAP_SIZE = 400;
const C = MAP_SIZE / 2;
const RING_R = [0, 73, 121, 169]; // where the marks of each ring sit
const BAND_R = [56, 104, 152, 200]; // the edges of the three flat bands
const START = [0, -90, -64, -38]; // each ring starts at another angle, so names do not line up

// Where each record is drawn: evenly around its ring, in the order added.
export function layout(nodes) {
  const out = [];
  for (const ring of [1, 2, 3]) {
    const list = nodes.filter((n) => n.ring === ring).slice(0, PER_RING);
    list.forEach((n, i) => {
      const a = ((START[ring] + (360 / list.length) * i) * Math.PI) / 180;
      out.push({ node: n, x: Math.round((C + RING_R[ring] * Math.cos(a)) * 10) / 10, y: Math.round((C + RING_R[ring] * Math.sin(a)) * 10) / 10 });
    });
  }
  return out;
}

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

// A name short enough to sit under its mark: about four Han characters or eight Latin letters.
export function shortName(name) {
  let w = 0;
  let out = '';
  for (const ch of String(name)) {
    const cw = /[⺀-鿿豈-﫿＀-￯]/.test(ch) ? 2 : 1;
    if (w + cw > 8) return out + '…';
    w += cw;
    out += ch;
  }
  return out;
}

export const PALETTE = {
  // the three bands keep their colours in both themes, so every name is ink on a light field
  light: { paper: '#f6f3ec', band: '#ece7db', ink: '#151515', sun: '#f2b91d', pink: '#f4a7b9', red: '#ea4b2d' },
  dark: { paper: '#12173a', band: '#ece7db', ink: '#151515', sun: '#f2b91d', pink: '#f4a7b9', red: '#ea4b2d' },
};

// The map as one SVG string: three flat bands (紙, 粉, 黃 from the outside in), a place for
// Mumu in the middle (`center`, an SVG fragment drawn 64 units wide), a circle for each person
// and a square for each place, the first character inside the mark and a short name under it,
// and one 朱 dot on a tie that also takes a lot. `hide(name)` returns true for a name that must
// not be drawn (the saved picture leaves out names the stricter risk reading stops).
export function mapSvg(nodes, { theme = 'light', center = '', title = '', hide = null, size = MAP_SIZE } = {}) {
  const p = PALETTE[theme] || PALETTE.light;
  const parts = [];
  parts.push(`<rect width="${MAP_SIZE}" height="${MAP_SIZE}" fill="${p.paper}"/>`);
  parts.push(`<circle cx="${C}" cy="${C}" r="${BAND_R[3]}" fill="${p.band}"/>`);
  parts.push(`<circle cx="${C}" cy="${C}" r="${BAND_R[2]}" fill="${p.pink}"/>`);
  parts.push(`<circle cx="${C}" cy="${C}" r="${BAND_R[1]}" fill="${p.sun}"/>`);
  if (center) parts.push(`<g transform="translate(${C - 32} ${C - 32})">${center}</g>`);
  for (const { node, x, y } of layout(nodes)) {
    const hidden = hide ? !!hide(node.name) : false;
    parts.push(node.shape === 'place' ? `<rect x="${x - 12}" y="${y - 12}" width="24" height="24" fill="${p.ink}"/>` : `<circle cx="${x}" cy="${y}" r="13" fill="${p.ink}"/>`);
    if (node.heavy) parts.push(`<circle cx="${x + 12}" cy="${y - 12}" r="5" fill="${p.red}"/>`);
    if (!hidden) {
      const first = [...node.name][0] || '';
      parts.push(`<text x="${x}" y="${y + 4.5}" text-anchor="middle" font-size="12.5" font-weight="900" font-family="'Murmur Black','PingFang TC','Noto Sans TC',sans-serif" fill="#ffffff">${esc(first)}</text>`);
      parts.push(`<text x="${x}" y="${y + 26}" text-anchor="middle" font-size="11.5" font-family="'Murmur Round','PingFang TC','Noto Sans TC',sans-serif" fill="${p.ink}">${esc(shortName(node.name))}</text>`);
    }
  }
  const label = title ? ` role="img" aria-label="${esc(title)}"` : ' aria-hidden="true"';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MAP_SIZE} ${MAP_SIZE}" width="${size}" height="${size}" class="smap-svg"${label}>${parts.join('')}</svg>`;
}

export const MAP_TEXT = {
  zh: {
    title: '我身邊有什麼',
    lead: '把身邊的人和地方放上三個圈。圓的是人，方的是地方、團體或服務。',
    stays: '只存在這台裝置上。不會進 AI、資料捐贈或任何分享。用暱稱就好。',
    empty: '還沒有放任何人或地方。先放一個就好。',
    add: '放一個上去',
    addTitle: '放一個上去',
    editTitle: '修改',
    shape: '這是',
    name: '怎麼稱呼',
    nameHint: '暱稱就好，不用寫真名。',
    ring: '放在哪一圈',
    helps: '會幫上什麼（可以不選，也可以選好幾個）',
    mutual: '我也會幫這個人或這個地方',
    heavy: '有時候也讓我很累',
    save: '放上去',
    update: '存好',
    remove: '拿掉',
    cancel: '取消',
    removed: '拿掉了。',
    saved: '放上去了。',
    full: '這一圈放滿了，換一圈，或先拿掉一個。',
    fullAll: '地圖放滿了。',
    failed: '沒有存成功，請再試一次。',
    mapLabel: '三個圈的地圖。下面的清單有上面每一個的名字。',
    listTitle: '地圖上的',
    whoTitle: '誰幫得上什麼',
    nobody: '這裡還沒有人。有些人會找專線或團體。',
    nobodyLink: '看專線和資源',
    edit: '修改：',
    ringOf: (r) => `在「${r}」這一圈`,
    alsoMutual: '我也會幫忙',
    alsoHeavy: '有時候很累',
    prompt: '想不到的話，可以從一個問題開始：',
    promptUse: '放一個上去',
    promptSkip: '換一題',
    promptOff: '不要問這題',
    promptsDone: '問題都看過了。',
    picture: '存成圖片',
    pictureDone: '圖片存好了。',
    pictureFailed: '圖片沒有做成功。',
    pictureNote: '圖片會離開這個畫面。上面有別人的名字，要傳給誰由你決定。',
    hide: '收起來',
    hiddenTitle: '地圖收起來了',
    hiddenBody: '想看的時候再打開。',
    show: '打開地圖',
    backup: '把地圖放進備份檔',
    backupNote: '備份檔沒有加密。勾選之後，檔案裡會有這些名字的明文。',
    about: '這張圖借用了什麼',
    aboutBody: '三個圈來自「護航模型」（Kahn 與 Antonucci，1980）。圓形是人、方形是地方的畫法來自生態圖（Hartman，1978）。四種幫忙來自社會支持的研究（Cohen 與 Wills，1985；Sherbourne 與 Stewart，1991）。這裡不算分數，也不比較，只是讓你自己看看。',
    back: '上一步',
  },
  en: {
    title: 'Who and what is around me',
    lead: 'Place the people and places around you on three rings. A circle is a person. A square is a place, a group or a service.',
    stays: 'Kept on this device only. It never goes to AI features, data donation or anything shared. Nicknames are enough.',
    empty: 'Nobody and nowhere is on the map yet. One is enough to start.',
    add: 'Add one',
    addTitle: 'Add one',
    editTitle: 'Edit',
    shape: 'This is',
    name: 'What to call it',
    nameHint: 'A nickname is enough. No real name needed.',
    ring: 'Which ring',
    helps: 'What it helps with (none, one or several)',
    mutual: 'I help them too',
    heavy: 'This one also takes a lot out of me',
    save: 'Add to the map',
    update: 'Save',
    remove: 'Remove',
    cancel: 'Cancel',
    removed: 'Removed.',
    saved: 'Added.',
    full: 'That ring is full. Choose another ring or remove one first.',
    fullAll: 'The map is full.',
    failed: 'That could not be saved. Please try again.',
    mapLabel: 'A map of three rings. The list below names everyone and everything on it.',
    listTitle: 'On the map',
    whoTitle: 'Who helps with what',
    nobody: 'Nobody here yet for this. Some people use a line or a group.',
    nobodyLink: 'See help lines and resources',
    edit: 'Edit: ',
    ringOf: (r) => `On the ring "${r}"`,
    alsoMutual: 'I help too',
    alsoHeavy: 'Sometimes tiring',
    prompt: 'If nothing comes to mind, one question can start it:',
    promptUse: 'Add one',
    promptSkip: 'Another question',
    promptOff: "Don't ask this one",
    promptsDone: 'That was every question.',
    picture: 'Save as a picture',
    pictureDone: 'Picture saved.',
    pictureFailed: 'The picture could not be made.',
    pictureNote: "A picture leaves this screen. It shows other people's names, and who sees it is up to you.",
    hide: 'Put it away',
    hiddenTitle: 'The map is put away',
    hiddenBody: 'Open it again whenever you want.',
    show: 'Open the map',
    backup: 'Include the map in backup files',
    backupNote: 'A backup file is not encrypted. With this on, the file holds these names in plain text.',
    about: 'What this picture borrows from',
    aboutBody: 'The three rings come from the convoy model (Kahn & Antonucci, 1980). Circles for people and squares for places follow the ecomap (Hartman, 1978). The four kinds of help come from research on social support (Cohen & Wills, 1985; Sherbourne & Stewart, 1991). Nothing is scored or compared here. It is for your own eyes.',
    back: 'Back',
  },
};

loc('supportMap', { rings: RINGS, shapes: SHAPES, helps: HELPS, prompts: PROMPTS, text: MAP_TEXT });
