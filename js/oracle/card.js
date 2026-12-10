// 五詞心籤 / Five-word card: from five words to one card (2026-12-08). A fixed, readable rule,
// worked out on the device; nothing is learned or sent.
//
//   word 1  the time of day and its palette      (dawn, day, dusk, night)
//   word 2  the shape of the ground              (hill, peaks, water, arch, terrace)
//   word 3  the main motif                       (sixteen of them)
//   word 4  a small companion motif, or a tiny Mumu when the word is about company or rest
//   word 5  the colour of the frame's small details, and with all five the number (No. 001
//           to 365); the frame's own style follows the time of day (js/oracle/art.js)
//
// The picture is then composed as one scene (compose in js/oracle/art.js): the motif stands
// on, hangs from or grows out of something, and the horizon or the companion gives way when
// they could not be drawn together (a kite needs open sky, a boat needs water). What compose
// returns is what the card says it is: the horizon, the companion and the list of everything
// in the picture (`tags`).
//
// Each word is read through the themes of js/inspire/words.js (`themesFor`), in any of the
// app's languages. A word the lists do not know still gets two themes drawn from its own
// characters there; and when the lists themselves are not loaded, this file falls back to the
// characters alone, so a card can always be made. The same five words in the same order give
// the same card. `seed` (0 for the first card, 1, 2... for "another card") moves every layer on
// by a different stride, so another card for the same words is a different picture and text.
//
// The words on the card come from a bank written for each motif (js/oracle/bank-*.js). The
// name is chosen from what is drawn: every place, thing, weather or time of day a name
// mentions (window, branch, bridge, river, eaves, mountain, moon, rain, dusk...) has to be in
// the picture, or that name is not used (nameTags, cardText). The line follows the same rule
// where it can. The reading and the small step follow the motif. Nothing here says what will happen: tests/oracle.test.mjs reads every template.
import { hash, cleanWord } from '../inspire/words.js';
import { TIMES, HORIZONS, HERO_NAMES, compose, frameOf } from './art.js';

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
  // round 3: a picture seen through an arch is the rare one (one in ten of the cards whose second word asks for it)
  if (horizon === 'arch' && h(`arch${s}`) % 10 !== 0) horizon = horizons[((s * 2) % horizons.length + 1) % horizons.length];

  const first = (HERO_OF[th[2].ids[0]] || 'sprout').split(' ');
  const named3 = namedMotif(words[2]);
  const start = named3 && HERO_NAMES.includes(named3) ? named3 : first[hash(words[2]) % first.length];
  const heroes = uniq([start, ...first, ...th[2].ids.flatMap((id) => HERO_OF[id].split(' ')), ...HERO_NAMES.map((_, i) => HERO_NAMES[(i + hash(words[2] + '!')) % HERO_NAMES.length])]);
  // a window is drawn a third as often (round 3), unless the word says window
  const pool = named3 !== 'window' && h('win') % 3 ? heroes.filter((x) => x !== 'window') : heroes;
  const hero = pool[s % pool.length];

  let comp;
  const named4 = namedMotif(words[3]);
  if (!named4 && MUMU_THEMES.has(th[3].ids[0]) && s % 3 !== 2) comp = 'mumu';
  else {
    const mine = uniq([...(named4 ? [named4] : []), ...th[3].ids.flatMap((id) => (COMP_OF[id] || '').split(' '))]).filter(Boolean);
    const spare = COMP_SPARE.map((_, i) => COMP_SPARE[(i + hash(words[3])) % COMP_SPARE.length]);
    const ok = (m) => m !== hero && !(m === 'boat' && horizon !== 'water') && !(m === 'mountain' && horizon === 'peaks') && !(m === 'moon' && time !== 'night' && hero === 'lantern');
    const list = uniq([...mine, ...spare]).filter(ok);
    const at = named4 && list[0] === named4 ? 0 : mine.length ? hash(words[3]) % Math.min(mine.length, list.length || 1) : 0;
    // the first of them that the scene can hold (a small bridge or a door cannot stand beside
    // the motif; a cup needs a sill): compose gives another small thing when none can
    const turnOf = list.map((_, i) => list[(at + s + i) % list.length]);
    const base = { time, horizon, hero, v: h(`v${s}`) };
    comp = turnOf.find((m) => compose({ ...base, comp: m }).comp === m) || turnOf[0] || null;
    // the picture has room for one small accent: about half the cards keep the sun or the
    // moon instead of a companion, unless the fourth word names the companion outright
    if (!named4 && h(`acc${s}`) % 2) comp = null;
  }

  const draft = { time, horizon, hero, comp, v: h(`v${s}`), accent: (hash(words[4]) + s) % 4, sunSide: h('side') % 2, low: h('low') % 3 !== 0 };
  // the scene settles what can stand together; the card reports what was drawn
  const scene = compose(draft);
  return {
    words,
    seed: s,
    ...draft,
    horizon: scene.horizon,
    comp: scene.comp,
    frame: frameOf(time),
    tags: scene.tags,
    no: 1 + (h(`no${s}`) % 365),
    dots: words.map((w) => hash(w + '.') % 6),
    pick: h(`name${s}`),
    line: h(`line${s}`) % 4,
    reading: h(`read${s}`) % 4,
    step: h(`step${s}`) % 5,
    echo: h(`echo${s}`) % 3,
    heroKnown: th[2].known,
  };
}

// What makes two cards look different, and what makes them read differently (for the tests).
export const faceKey = (sp) => [sp.time, sp.horizon, sp.hero, sp.comp, sp.v, sp.accent, sp.no].join('/');
export const textKey = (sp) => [sp.hero, sp.time, sp.pick % 7, sp.line, sp.reading, sp.step].join('/');

// ----- names that match the picture -----
// What a name or a line mentions, as tags of the picture. Each row: a pattern and the tag it
// needs ('a|b': either). The motif's own noun needs the motif. A word for a place that cannot
// be drawn (a pocket, a pillow, a nest), or for something the card never draws (a hook to
// hang a thing on, a post), has a tag no picture carries, so such a name is never
// chosen. Patterns are tried in order and each match is taken out before the next.
const NOUNS = {
  zh: [
    [/窗台上的光/, 'window sill sunbeam'], [/推開一點|微風/, 'open'], [/溫水/, 'cup'], [/綠意/, 'plant'], [/窗影/, 'window shadow'], [/玻璃/, 'glass'], [/歇腳/, 'seat'], [/白日/, 'day'], [/關著|關上|緊閉/, 'shut'],
    [/亮著|留燈/, 'lit'], [/睡著/, 'asleep'], [/半開/, 'open'],
    [/日出/, 'dawn sun'], [/夕陽/, 'dusk sun'], [/晚霞|黃昏|傍晚/, 'dusk'], [/星空/, 'night stars'], [/月下|月光/, 'night moon'], [/清晨|早晨|晨|早起/, 'dawn'], [/白天|午後|晴天/, 'day'], [/夜|睡前/, 'night'],
    [/太陽|向陽/, 'sun'], [/霧/, 'mist'], [/雨/, 'rain'], [/星/, 'stars'],
    [/屋簷|簷/, 'eave'], [/窗/, 'window'], [/枝/, 'branch'], [/橋/, 'bridge'], [/河|溪/, 'river'], [/山/, 'mountain'], [/石階|階梯|台階/, 'steps'], [/石/, 'stone'], [/岸/, 'shore'], [/海/, 'sea'], [/水/, 'water'], [/路/, 'path'],
    [/門/, 'door'], [/家|屋/, 'home'], [/桌/, 'table'], [/樹/, 'tree'], [/枕/, 'pillow'], [/掛|鉤/, 'hook'], [/口袋/, 'pocket'], [/巢/, 'nest'], [/床/, 'bed'],
    [/月/, 'moon'], [/船|舟/, 'boat'], [/鑰匙/, 'key'], [/鳥/, 'bird'], [/燈/, 'lantern'], [/芽/, 'sprout'], [/茶/, 'teacup'], [/風箏/, 'kite'], [/傘/, 'umbrella'], [/貓/, 'cat'],
  ],
  en: [
    [/light on the sill/i, 'sill sunbeam'], [/pushed ajar|breeze/i, 'open'], [/warm water/i, 'cup'], [/\bgreen\b/i, 'plant'], [/shadow/i, 'shadow'], [/glass/i, 'glass'], [/\bseat\b/i, 'seat'], [/\bdesk\b/i, 'table'], [/closed|\bshut\b/i, 'shut'],
    [/\blit\b|light on/i, 'lit'], [/sleeping|asleep/i, 'asleep'], [/half-open/i, 'open'],
    [/sunrise/i, 'dawn sun'], [/sunset|sundown/i, 'dusk sun'], [/dusk|evening/i, 'dusk'], [/moonlight/i, 'night moon'], [/morning|dawn|daybreak|first light|early/i, 'dawn'], [/daytime|daylight|afternoon|clear day/i, 'day'], [/night|before bed/i, 'night'],
    [/\bsun\b|sunny/i, 'sun'], [/mist|fog/i, 'mist'], [/rain/i, 'rain'], [/stars?\b/i, 'stars'],
    [/eaves?\b/i, 'eave'], [/window/i, 'window'], [/branch/i, 'branch'], [/bridge/i, 'bridge'], [/river|stream/i, 'river'], [/mountains?|hills?\b/i, 'mountain'], [/\bsteps?\b|stairs/i, 'steps'], [/stones?\b|rocks?\b/i, 'stone'], [/shore|bank\b/i, 'shore'], [/\bsea\b|ocean/i, 'sea'], [/water|afloat/i, 'water'], [/road|path\b/i, 'path'],
    [/door/i, 'door'], [/home|house/i, 'home'], [/table/i, 'table'], [/tree/i, 'tree'], [/pillow/i, 'pillow'], [/\bhook\b|hanging|\bpost\b/i, 'hook'], [/pocket/i, 'pocket'], [/nest/i, 'nest'], [/\bbed\b/i, 'bed'],
    [/moon/i, 'moon'], [/boat/i, 'boat'], [/\bkey\b/i, 'key'], [/bird/i, 'bird'], [/lamp|lantern/i, 'lantern'], [/sprout/i, 'sprout'], [/\btea\b|\bcup\b/i, 'teacup'], [/kite/i, 'kite'], [/umbrella/i, 'umbrella'], [/\bcat\b/i, 'cat'],
  ],
  ja: [
    [/日だまり/, 'sill sunbeam'], [/押し開け|そよ風/, 'open'], [/白湯/, 'cup'], [/緑/, 'plant'], [/影/, 'shadow'], [/ガラス/, 'glass'], [/ひと休み/, 'seat'], [/閉め|閉じ/, 'shut'],
    [/灯りのついた|灯りを残した|まだ灯る|灯したて/, 'lit'], [/眠る/, 'asleep'], [/半分開いた/, 'open'],
    [/日の出/, 'dawn sun'], [/夕日/, 'dusk sun'], [/夕焼け|夕暮れ|夕方/, 'dusk'], [/星空/, 'night stars'], [/月明かり|月の下/, 'night moon'], [/朝|夜明け|早起き/, 'dawn'], [/昼|午後|晴れた日/, 'day'], [/夜|寝る前/, 'night'],
    [/日なた|太陽/, 'sun'], [/霧|もや/, 'mist'], [/雨/, 'rain'], [/星/, 'stars'],
    [/軒/, 'eave'], [/窓/, 'window'], [/枝/, 'branch'], [/橋/, 'bridge'], [/川/, 'river'], [/山|ふもと/, 'mountain'], [/石段|階段/, 'steps'], [/石/, 'stone'], [/岸/, 'shore'], [/海/, 'sea'], [/水/, 'water'], [/道/, 'path'],
    [/扉|戸口|ドア/, 'door'], [/家/, 'home'], [/机|テーブル/, 'table'], [/木/, 'tree'], [/枕/, 'pillow'], [/掛け|吊/, 'hook'], [/ポケット/, 'pocket'], [/巣/, 'nest'], [/床|ベッド/, 'bed'],
    [/月/, 'moon'], [/舟|船/, 'boat'], [/鍵/, 'key'], [/鳥/, 'bird'], [/灯|明かり/, 'lantern'], [/芽/, 'sprout'], [/茶/, 'teacup'], [/凧/, 'kite'], [/傘/, 'umbrella'], [/猫/, 'cat'],
  ],
  es: [
    [/luz en el alféizar/i, 'sill sunbeam'], [/apenas abierta|brisa/i, 'open'], [/agua tibia/i, 'cup'], [/\bverde\b/i, 'plant'], [/sombra/i, 'shadow'], [/cristal/i, 'glass'], [/asiento/i, 'seat'], [/cerrad/i, 'shut'],
    [/encendid|con luz/i, 'lit'], [/dormid/i, 'asleep'], [/entreabiert/i, 'open'],
    [/atardecer|ocaso/i, 'dusk'], [/\balba\b|amanecer|mañana|madrugador/i, 'dawn'], [/de la tarde|de día|día claro/i, 'day'], [/noche|antes de dormir/i, 'night'],
    [/\bsol\b/i, 'sun'], [/bruma|niebla/i, 'mist'], [/lluvia/i, 'rain'], [/estrellas?/i, 'stars'],
    [/paraguas/i, 'umbrella'], [/alero/i, 'eave'], [/ventana/i, 'window'], [/\brama\b/i, 'branch'], [/puente/i, 'bridge'], [/\brío\b|arroyo/i, 'river'], [/monte|montaña/i, 'mountain'], [/escalón|escalera|peldaño/i, 'steps'], [/piedras?/i, 'stone'], [/orilla/i, 'shore'], [/\bmar\b/i, 'sea'], [/agua/i, 'water'], [/camino/i, 'path'],
    [/puerta|umbral/i, 'door'], [/casa/i, 'home'], [/mesa/i, 'table'], [/árbol/i, 'tree'], [/almohada/i, 'pillow'], [/gancho|colgad|poste/i, 'hook'], [/bolsillo/i, 'pocket'], [/nido/i, 'nest'], [/cama/i, 'bed'],
    [/luna/i, 'moon'], [/barc|barqu/i, 'boat'], [/llave/i, 'key'], [/pájaro/i, 'bird'], [/farol|lámpara/i, 'lantern'], [/brote/i, 'sprout'], [/\bté\b|taza/i, 'teacup'], [/cometa/i, 'kite'], [/gato/i, 'cat'],
  ],
};
// The tags a name (or a line) needs, in one language (zh, en, ja or es).
export function nameTags(text, lang) {
  let rest = String(text || '');
  const need = new Set();
  for (const [re, tags] of NOUNS[lang] || NOUNS.en) {
    if (!re.test(rest)) continue;
    rest = rest.replace(new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g'), ' ');
    tags.split(' ').forEach((t) => need.add(t));
  }
  return [...need];
}
// what only says when or in what weather, as against where and beside what
const WHEN = new Set(['dawn', 'day', 'dusk', 'night', 'sun', 'moon', 'stars', 'mist', 'rain', 'lit', 'asleep', 'open', 'shut']);
const fitsPicture = (text, lang, have) => nameTags(text, lang).every((t) => have.has(t));
const fitsWhen = (text, lang, have) => nameTags(text, lang).every((t) => !WHEN.has(t) || have.has(t));

// The card's words in one language. bank: the module for that language (js/oracle/bank-*.js),
// lang: its key (zh, en, ja, es). The name is one whose every noun is in the picture
// (sp.tags); among those that fit, the choice follows the five words. The line is one that
// fits the picture too, or at least does not speak of a time or weather that is not drawn.
// `quote` is the person's third word, given only when it may be shown (it passed the stricter
// safety reading): the caption then says plainly which word became the picture.
export function cardText(sp, bank, { quote = null, marks = ['“', '”'], lang = bank.lang || 'en' } = {}) {
  const m = bank.motifs[sp.hero];
  const have = new Set(sp.tags || compose(sp).tags);
  const names = m.n.filter((x) => fitsPicture(x, lang, have));
  // every motif keeps one name that asks for nothing but itself, so this list is never empty
  const name = names.length ? names[(sp.pick || 0) % names.length] : m.n[TIMES.indexOf(sp.time)];
  const order = m.l.map((_, i) => m.l[(i + sp.line) % m.l.length]);
  // a name that was written with its own line keeps it (the daytime windows, `nl` in the bank)
  const line = (m.nl && m.nl[name]) || order.find((x) => fitsPicture(x, lang, have)) || order.find((x) => fitsWhen(x, lang, have)) || order[0];
  let echo = '';
  if (quote) {
    const q = marks[0] + quote + marks[1];
    const t = sp.heroKnown ? bank.echo[sp.echo % bank.echo.length] : bank.echoNew;
    echo = t.replace('{w}', q).replace('{m}', m.a);
  }
  return { name, line, reading: m.r[sp.reading], step: m.s[sp.step], echo };
}

const BANK_FILES = { zh: './bank-zh.js', en: './bank-en.js', ja: './bank-ja.js', es: './bank-es.js' };
const banks = new Map();
// key: zh, en, ja or es (Simplified Chinese reads the zh bank through the character map)
export async function loadBank(key) {
  const k = BANK_FILES[key] ? key : 'en';
  if (!banks.has(k)) banks.set(k, { ...(await import(BANK_FILES[k])).default, lang: k });
  return banks.get(k);
}
