// Why an idea was picked, in words (2026-12-09). Each reason names the person's word and how
// the idea follows from it, and no phrasing is used twice in one list of ideas.
//
// A reason is made from the relation between the word and the idea:
//   theme   the word belongs to a theme the idea belongs to ("sea" to an idea about water)
//   plain   the same, when naming the theme would only repeat the word
//   name    the word itself is in the idea's name
//   many    the idea joins two or more of the words
//   fresh   the word is not in the lists, so it was pointed at a theme by its characters
// and from the kind of idea (something to hear, make, go out for, sit down with, or share),
// which adds one more phrasing to the first three. Each relation has six phrasings or more;
// which one is used follows the idea and the word, then moves on to the next free one, so a
// list of six never repeats itself. The sentences only say where an idea came from: they do
// not promise anything about it, and they never build a sentence around the word beyond
// naming it. Pure; runs in Node (tests/ideas.test.mjs).
import { loc, lkey, fmtList } from '../locale.js';
import { themeLabel, hash } from './words.js';

const R = {
  'zh-TW': {
    theme: [
      (word, theme) => `從「${word}」聯想到${theme}`,
      (word, theme) => `「${word}」讓人想到${theme}`,
      (word, theme) => `順著「${word}」，走到${theme}這一邊`,
      (word, theme) => `「${word}」和${theme}靠得很近`,
      (word, theme) => `由「${word}」起頭，接到${theme}`,
      (word, theme) => `${theme}這一類，是「${word}」帶來的`,
    ],
    plain: [
      (word) => `從「${word}」出發的一件小事`,
      (word) => `順著「${word}」再多走一步`,
      (word) => `「${word}」的另一種過法`,
      (word) => `想到「${word}」，也想到這個`,
      (word) => `和「${word}」放在一起剛剛好`,
      (word) => `「${word}」旁邊的一條小路`,
    ],
    name: [
      (word) => `「${word}」就在這件事的名字裡`,
      (word) => `直接從「${word}」來的`,
      (word) => `你寫了「${word}」，這裡正好有它`,
      (word) => `不用繞路，就是「${word}」`,
      (word) => `和「${word}」同名的一件小事`,
      (word) => `「${word}」原原本本地出現在這裡`,
    ],
    many: [
      (words) => `把${words}連在一起`,
      (words) => `${words}在這裡碰面`,
      (words) => `${words}都指向這裡`,
      (words) => `一次接住${words}`,
      (words) => `${words}剛好湊成這一件`,
      (words) => `從${words}之間長出來的`,
    ],
    fresh: [
      (word, theme) => `「${word}」是我不認識的詞，先隨機指向${theme}`,
      (word, theme) => `還不認識「${word}」，這次先往${theme}猜`,
      (word, theme) => `「${word}」對我是新詞，暫時放在${theme}旁邊`,
      (word, theme) => `沒見過「${word}」，先借${theme}的方向`,
      (word, theme) => `「${word}」我讀不懂，隨機接到${theme}`,
      (word, theme) => `猜不出「${word}」，所以碰運氣地選了${theme}`,
    ],
    kind: {
      hear: (word) => `「${word}」也有它的聲音`,
      make: (word) => `把「${word}」拿在手上做做看`,
      go: (word) => `帶著「${word}」出去走走`,
      sit: (word) => `坐下來，和「${word}」待一會兒`,
      share: (word) => `用「${word}」陪自己或誰一下`,
    },
  },
  en: {
    theme: [
      (word, theme) => `From “${word}” to ${theme}`,
      (word, theme) => `“${word}” brings ${theme} to mind`,
      (word, theme) => `Following “${word}” over to ${theme}`,
      (word, theme) => `“${word}” sits close to ${theme}`,
      (word, theme) => `Starts at “${word}” and lands on ${theme}`,
      (word, theme) => `${theme}, by way of “${word}”`,
    ],
    plain: [
      (word) => `A small thing that starts from “${word}”`,
      (word) => `One step further along “${word}”`,
      (word) => `Another way to spend “${word}”`,
      (word) => `Thinking of “${word}”, this came up too`,
      (word) => `Goes well beside “${word}”`,
      (word) => `A side path off “${word}”`,
    ],
    name: [
      (word) => `“${word}” is right there in its name`,
      (word) => `Straight from “${word}”`,
      (word) => `You wrote “${word}”, and here it is`,
      (word) => `No detour: simply “${word}”`,
      (word) => `A small thing that shares its name with “${word}”`,
      (word) => `“${word}”, just as you wrote it`,
    ],
    many: [
      (words) => `Joins ${words}`,
      (words) => `${words} meet here`,
      (words) => `${words} all point this way`,
      (words) => `Holds ${words} at once`,
      (words) => `${words} add up to this one`,
      (words) => `Grew in between ${words}`,
    ],
    fresh: [
      (word, theme) => `“${word}” is new to me, so I pointed it at ${theme}`,
      (word, theme) => `I do not know “${word}” yet, so this is a guess toward ${theme}`,
      (word, theme) => `“${word}” is a new word here; for now it sits beside ${theme}`,
      (word, theme) => `Never met “${word}”, so it borrows the direction of ${theme}`,
      (word, theme) => `I cannot read “${word}”, so it went to ${theme} at random`,
      (word, theme) => `No idea what “${word}” is, so ${theme} was picked by chance`,
    ],
    kind: {
      hear: (word) => `“${word}” has a sound of its own`,
      make: (word) => `Something to make with “${word}” in hand`,
      go: (word) => `Take “${word}” outside for a while`,
      sit: (word) => `Sit down with “${word}” for a while`,
      share: (word) => `A little company, by way of “${word}”`,
    },
  },
};
loc('reasons', R);

// the kind of idea, from its category (data/ideas/items.json)
const KIND = { music: 'hear', sense: 'hear', craft: 'make', cook: 'make', write: 'make', tech: 'make', outing: 'go', move: 'go', nature: 'go', look: 'go', read: 'sit', watch: 'sit', learn: 'sit', social: 'share', care: 'share', animal: 'share', home: 'share', play: 'share' };
export const REASON_KINDS = ['theme', 'plain', 'name', 'many', 'fresh'];
// how each language quotes a word (punctuation only, so it is not a string for translators)
export const QUOTES = { zh: ['「', '」'], 'zh-CN': ['“', '”'], ja: ['「', '」'], en: ['“', '”'], es: ['«', '»'] };
const quoteWords = (words, lang) => fmtList(words.map((w) => { const [a, b] = QUOTES[lkey(lang)] || QUOTES.en; return a + w + b; }), lang);
export { quoteWords };

// pick: one entry of recommend().picks. used: a Set shared by one list of ideas; the phrasing
// chosen is added to it (as 'relation.index'), and one already in it is not chosen again.
export function ideaReason(pick, lang, used = new Set()) {
  const T = R[lang] || R.en;
  const b = pick.because;
  const first = b[0];
  const label = first.theme ? themeLabel(first.theme, lang) : '';
  let rel = 'theme';
  if (b.length > 1) rel = 'many';
  else if (first.how === 'new') rel = label ? 'fresh' : 'plain';
  else if (first.direct) rel = 'name';
  // the theme is named unless it would only repeat the word ("sea" to "the sea")
  else if (!label || label.toLowerCase().includes(String(first.word).toLowerCase())) rel = 'plain';
  const kind = KIND[pick.item && pick.item.cat];
  const pool = T[rel].map((fn, i) => ({ key: `${rel}.${i}`, fn }));
  if (kind && rel !== 'many' && rel !== 'fresh' && T.kind[kind]) pool.push({ key: `kind.${kind}`, fn: T.kind[kind] });
  const start = hash(`${(pick.item && pick.item.id) || ''}|${first.word}`) % pool.length;
  let chosen = pool[start];
  for (let i = 0; i < pool.length; i++) {
    const c = pool[(start + i) % pool.length];
    if (!used.has(c.key)) {
      chosen = c;
      break;
    }
  }
  used.add(chosen.key);
  const arg = rel === 'many' ? quoteWords(b.map((x) => x.word), lang) : first.word;
  return chosen.fn(arg, label);
}
