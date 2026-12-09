// 五詞心籤 / Five-word card: from five words to one card (2026-12-08). A fixed, readable rule,
// worked out on the device; nothing is learned or sent.
//
//   word 1  the time of day and its palette      (dawn, day, dusk, night)
//   word 2  the shape of the ground              (hill, peaks, water, arch, terrace)
//   word 3  the main motif                       (sixteen of them)
//   word 4  a small companion motif, or a tiny Mumu when the word is about company or rest
//   word 5  the frame's ornament, and with all five the number (No. 001 to 365)
//
// Each word is read through the themes of js/inspire/words.js (`themesFor`), in any of the
// app's languages. A word the lists do not know still gets two themes drawn from its own
// characters there; and when the lists themselves are not loaded, this file falls back to the
// characters alone, so a card can always be made. The same five words in the same order give
// the same card. `seed` (0 for the first card, 1, 2... for "another card") moves every layer on
// by a different stride, so another card for the same words is a different picture and text.
//
// The words on the card come from a bank written for each motif (js/oracle/bank-*.js): the
// name follows the motif and the time of day, the line, the reading and the small step follow
// the motif. Nothing here says what will happen: tests/oracle.test.mjs reads every template.
import { hash, cleanWord } from '../inspire/words.js';
import { TIMES, HORIZONS, FRAMES, HERO_NAMES, isFloat } from './art.js';

export const WORDS = 5;

const TIME_OF = {
  dawn: 'plants birds learn tidy cold scent bugs body joy',
  day: 'light sky sea water play city travel work animals mountain trees art making tech',
  dusk: 'warm food sweet drink cook home family old music company care pets',
  night: 'night space quiet comfort rain words sound',
};
const HORIZON_OF = {
  hill: 'plants trees animals pets play joy body bugs birds',
  peaks: 'mountain cold sky travel learn work space',
  water: 'water sea rain quiet sound music night comfort',
  arch: 'home city words art tidy tech old light cook',
  terrace: 'food sweet drink making family company care warm scent',
};
const HERO_OF = {
  water: 'river boat bridge', sea: 'boat bird', rain: 'umbrella window', sky: 'kite bird', night: 'moon lantern', light: 'lantern window moon',
  plants: 'sprout', trees: 'sprout mountain', mountain: 'mountain stairs', animals: 'cat bird', pets: 'cat', birds: 'bird', bugs: 'sprout lantern',
  food: 'teacup door', sweet: 'teacup', drink: 'teacup', cook: 'teacup window', home: 'door window key', city: 'bridge stairs door',
  travel: 'boat bridge key kite', music: 'bird kite', words: 'key window lantern', art: 'kite window', making: 'key kite', body: 'stairs bridge',
  play: 'kite cat', quiet: 'moon teacup river', company: 'door bridge lantern', family: 'door teacup lantern', care: 'umbrella teacup',
  learn: 'key stairs', space: 'moon', tidy: 'door window', warm: 'lantern teacup', cold: 'mountain umbrella', scent: 'teacup sprout',
  sound: 'bird river', old: 'key lantern bridge', tech: 'key window', work: 'stairs key', comfort: 'umbrella lantern teacup', joy: 'kite sprout',
};
// a tiny Mumu keeps the motif company when the fourth word is about people, rest or care
const MUMU_THEMES = new Set(['company', 'family', 'quiet', 'care', 'comfort', 'warm']);
const COMP_OF = {
  water: 'stone bridge', sea: 'boat bird', rain: 'umbrella', sky: 'kite bird', night: 'moon lantern', light: 'lantern mirror', plants: 'sprout leaf',
  trees: 'leaf sprout', mountain: 'mountain stone', animals: 'cat bird', pets: 'cat', birds: 'bird', bugs: 'leaf sprout', food: 'teacup', sweet: 'teacup',
  drink: 'teacup', cook: 'teacup', home: 'door window chair', city: 'bridge stairs', travel: 'shoes compass boat', music: 'bird', words: 'key lantern',
  art: 'kite mirror', making: 'key', body: 'shoes stairs', play: 'kite', learn: 'compass key', space: 'moon', tidy: 'chair mirror', cold: 'mountain umbrella',
  scent: 'leaf teacup', sound: 'bird', old: 'key chair', tech: 'compass key', work: 'chair stairs', joy: 'kite sprout',
};
// a word that names a motif outright gets that motif ("cat" draws the cat)
const NAMED = {
  moon: '月 moon luna lune', boat: '船 舟 boat ship barco barca', window: '窗 窓 window ventana', key: '鑰匙 钥匙 鍵 かぎ key llave',
  bird: '鳥 鸟 とり bird pájaro pajaro ave', lantern: '燈 灯 ランプ lamp lantern farol lámpara lampara', sprout: '芽 種子 种子 sprout seed brote semilla',
  bridge: '橋 桥 bridge puente', stairs: '階梯 樓梯 楼梯 階段 台階 stairs steps escalera', teacup: '茶 tea té te cup taza', kite: '風箏 风筝 凧 kite cometa',
  umbrella: '傘 伞 かさ umbrella paraguas', door: '門 门 扉 ドア door puerta', mountain: '山 mountain montaña monte', river: '河 川 溪 river río rio',
  cat: '貓 猫 ねこ cat gato', stone: '石 stone rock piedra', leaf: '葉 叶 leaf hoja', compass: '指南針 指南针 羅盤 compass brújula', chair: '椅 chair silla',
  shoes: '鞋 靴 shoe shoes zapato zapatos', mirror: '鏡 镜 mirror espejo',
};
const NAMED_LIST = Object.entries(NAMED).map(([id, v]) => [id, v.split(' ')]);
function namedMotif(word) {
  const latin = /^[a-zÀ-ɏ' -]+$/i.test(word);
  for (const [id, keys] of NAMED_LIST) {
    for (const k of keys) {
      if (/^[a-zÀ-ɏ]+$/i.test(k) ? latin && (word === k || word === k + 's') : !latin && word.includes(k)) return id;
    }
  }
  return null;
}
const COMP_SPARE = ['leaf', 'stone', 'bird', 'sprout', 'lantern', 'teacup', 'shoes', 'kite'];
export const THEME_IDS = Object.keys(HERO_OF);

const invert = (table) => {
  const out = {};
  for (const [k, v] of Object.entries(table)) for (const t of v.split(' ')) out[t] = k;
  return out;
};
const TIME_BY = invert(TIME_OF);
const HORIZON_BY = invert(HORIZON_OF);
const uniq = (a) => [...new Set(a)];

// The themes of each of the five words, strongest first. `read` is themesFor()'s answer for
// the same words; without it (the word lists did not load) two themes come from the characters.
function themesOf(words, read) {
  return words.map((w, i) => {
    const row = read && read.words && read.words[i] && read.words[i].word === w ? read.words[i] : null;
    if (row && row.themes && row.themes.length) {
      return { known: row.how !== 'new', ids: [...row.themes].sort((a, b) => b.w - a.w || (a.id < b.id ? -1 : 1)).map((t) => t.id).filter((id) => HERO_OF[id]) };
    }
    const a = hash(w) % THEME_IDS.length;
    const b = (a + 1 + (hash(w + '#') % (THEME_IDS.length - 1))) % THEME_IDS.length;
    return { known: false, ids: [THEME_IDS[a], THEME_IDS[b]] };
  });
}

// words: five cleaned words, in the order they were written.
export function cardSpec(rawWords, { read = null, seed = 0 } = {}) {
  const words = rawWords.map(cleanWord).filter(Boolean).slice(0, WORDS);
  while (words.length < WORDS) words.push(words[words.length - 1] || '·');
  const s = Math.max(0, seed | 0);
  const th = themesOf(words, read);
  const all = words.join('|');
  const h = (tag) => hash(`${all}#${tag}`);

  const times = uniq([...th[0].ids.map((id) => TIME_BY[id]), ...TIMES.map((_, i) => TIMES[(i + hash(words[0])) % 4])]);
  const time = times[(s * 3) % times.length];

  const horizons = uniq([...th[1].ids.map((id) => HORIZON_BY[id]), ...HORIZONS.map((_, i) => HORIZONS[(i + hash(words[1])) % 5])]);
  let horizon = horizons[(s * 2) % horizons.length];

  const first = (HERO_OF[th[2].ids[0]] || 'sprout').split(' ');
  const named3 = namedMotif(words[2]);
  const start = named3 && HERO_NAMES.includes(named3) ? named3 : first[hash(words[2]) % first.length];
  const heroes = uniq([start, ...first, ...th[2].ids.flatMap((id) => HERO_OF[id].split(' ')), ...HERO_NAMES.map((_, i) => HERO_NAMES[(i + hash(words[2] + '!')) % HERO_NAMES.length])]);
  const hero = heroes[s % heroes.length];
  // a boat needs water under it (the arch's floor reads as water too)
  if (hero === 'boat' && horizon !== 'arch') horizon = 'water';

  let comp;
  const named4 = namedMotif(words[3]);
  if (!named4 && MUMU_THEMES.has(th[3].ids[0]) && s % 3 !== 2) comp = 'mumu';
  else {
    const mine = uniq([...(named4 ? [named4] : []), ...th[3].ids.flatMap((id) => (COMP_OF[id] || '').split(' '))]).filter(Boolean);
    const spare = COMP_SPARE.map((_, i) => COMP_SPARE[(i + hash(words[3])) % COMP_SPARE.length]);
    const ok = (m) => m !== hero && !(m === 'boat' && horizon !== 'water') && !(m === 'mountain' && horizon === 'peaks') && !(m === 'moon' && time !== 'night' && hero === 'lantern');
    const list = uniq([...mine, ...spare]).filter(ok);
    const at = named4 && list[0] === named4 ? 0 : mine.length ? hash(words[3]) % Math.min(mine.length, list.length || 1) : 0;
    comp = list.length ? list[(at + s) % list.length] : null;
  }

  return {
    words,
    seed: s,
    time,
    horizon,
    hero,
    comp,
    frame: FRAMES[(hash(words[4]) + s) % FRAMES.length],
    no: 1 + (h(`no${s}`) % 365),
    dots: words.map((w) => hash(w + '.') % 6),
    sunSide: h('side') % 2,
    low: h('low') % 3 !== 0,
    line: h(`line${s}`) % 4,
    reading: h(`read${s}`) % 4,
    step: h(`step${s}`) % 5,
    echo: h(`echo${s}`) % 3,
    heroKnown: th[2].known,
    floats: isFloat(hero),
  };
}

// What makes two cards look different, and what makes them read differently (for the tests).
export const faceKey = (sp) => [sp.time, sp.horizon, sp.hero, sp.comp, sp.frame, sp.no].join('/');
export const textKey = (sp) => [sp.hero, sp.time, sp.line, sp.reading, sp.step].join('/');

// The card's words in one language. bank: the module for that language (js/oracle/bank-*.js).
// `quote` is the person's third word, given only when it may be shown (it passed the stricter
// safety reading): the slip then says plainly which word became the picture.
export function cardText(sp, bank, { quote = null, marks = ['“', '”'] } = {}) {
  const m = bank.motifs[sp.hero];
  const name = m.n[TIMES.indexOf(sp.time)];
  let echo = '';
  if (quote) {
    const q = marks[0] + quote + marks[1];
    const t = sp.heroKnown ? bank.echo[sp.echo % bank.echo.length] : bank.echoNew;
    echo = t.replace('{w}', q).replace('{m}', m.a);
  }
  return { name, line: m.l[sp.line], reading: m.r[sp.reading], step: m.s[sp.step], echo };
}

const BANK_FILES = { zh: './bank-zh.js', en: './bank-en.js', ja: './bank-ja.js', es: './bank-es.js' };
const banks = new Map();
// key: zh, en, ja or es (Simplified Chinese reads the zh bank through the character map)
export async function loadBank(key) {
  const k = BANK_FILES[key] ? key : 'en';
  if (!banks.has(k)) banks.set(k, (await import(BANK_FILES[k])).default);
  return banks.get(k);
}
