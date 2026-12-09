// Sharing the language mirror (語言鏡): a card to share (1080 x 1350, 圓方) and a short report
// to print or keep. Loaded only when asked for (dynamic import from js/language-view.js).
//
// What may leave the private page is decided here, in pure functions that the unit tests read:
//   buildCardContent    the card holds kinds and counts; counted words only when picked; one
//                       short phrase of the person's own only when picked; nothing that the
//                       stricter risk reading (holdsBack) stops
//   buildReportContent  the report holds counts, rates, intervals and counted words; never text
// Everything is made on this device. The only fetches are the app's own bundled fonts, so the
// PNG is drawn in the same faces as the page.
import { lkey, loc, isWide, htmlLang, marks as punct } from '../locale.js';
import { holdsBack, softLine } from '../safety.js';
import { FAMILIES, FAMILY_TEXT, topWords } from './clues.js';
import { esc } from './fingerprint.js';
import { scoreMeta } from './meta.js';
import { mascotSvg } from '../mascot.js';
import { wrap, sharePng } from '../postcard.js';

export const CARD_W = 1080;
export const CARD_H = 1350;
export const MAX_WORDS = 8;
export const PHRASE_MAX = { zh: 24, en: 80 };
const REPORT_W = 1080;

const PAPER = '#F7F4ED';
const INK = '#252b28';
const MUTED = '#626B64';
const C = { sun: '#DFB552', pink: '#E9C2C5', jade: '#356B59', red: '#C65D46' };
const F_BLACK = "'Murmur Black', 'PingFang TC', 'Noto Sans TC', 'Noto Sans CJK TC', 'Microsoft JhengHei', sans-serif";
const F_ROUND = "'Murmur Round', 'PingFang TC', 'Noto Sans TC', 'Noto Sans CJK TC', 'Microsoft JhengHei', sans-serif";
const F_NUM = "'Bricolage', 'Murmur Black', sans-serif";
const F_OWN = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', 'Noto Sans CJK TC', 'Microsoft JhengHei', sans-serif";

export const SHARE_TEXT = {
  zh: {
    back: '回到語言鏡',
    shareTitle: '分享用字卡片',
    shareLead: '卡片上只有類別名稱和次數。你寫的原文不會放上去，除非你在下面自己選一句。',
    cardAlt: (parts) => `用字卡片：${parts}`,
    wordsTitle: '要放哪些字',
    wordsHint: (n) => `點一下放到卡片上，再點一下拿掉。最多 ${n} 個。`,
    wordsNone: '沒有數到可以放的字。',
    wordChip: (w, kind, n) => `${w}（${kind}，${n} 次）`,
    wordsFull: (n) => `最多放 ${n} 個字。`,
    phraseTitle: '加一句自己寫的話（可以不加）',
    phraseHint: '只列出短句。選了才會出現在卡片上。',
    phraseOff: '不加',
    phraseNone: '沒有夠短的句子可以選。',
    held: (n) => `有 ${n} 段文字沒有放進來。`,
    heldPick: '這一項沒有放到卡片上。',
    nothing: '這次沒有可以放進卡片的文字。',
    go: '分享',
    download: '下載圖片',
    working: '正在做圖片。',
    saved: '圖片存好了。',
    failed: '圖片沒有做成功。',
    title: '語言鏡',
    marksLabel: '各類數到幾個',
    wordsLabel: '數到的字',
    disclaimer: '這不是診斷，只是用字的鏡子',
    brand: 'Murmur 低語日記',
    ranges: { 7: '最近 7 天', 30: '最近 30 天', all: '全部時間', one: '一段文字' },
    pieces: (n) => `${n} 段文字`,
    span: (a, b) => (a === b ? a : `${a} 到 ${b}`),
    paren: (x) => `（${x}）`,
    sep: '、',
    // the report
    reportTitle: '語言鏡報告',
    reportOpen: '用字報告',
    made: (d) => `${d} 由 Murmur 在這個裝置上產生`,
    noText: '這份報告裡沒有你寫的原文，只有數到的詞和次數。',
    print: '列印或存成 PDF',
    printHint: '在列印畫面選「存成 PDF」就可以存檔。',
    saveHtml: '下載 HTML',
    savePng: '存成圖片',
    factsTitle: '看了什麼',
    range: '時間範圍',
    texts: '文字',
    units: { zh: (n) => `${n} 個中文字`, en: (n) => `${n} 個英文單字` },
    langName: { zh: '中文', en: '英文' },
    langSum: (name, items, units) => `${name}：${items} 段，${units}`,
    ratesTitle: (name) => `各類的比率（${name}）`,
    cols: { zh: ['類別', '次數', '每 100 個中文字', '90% 區間'], en: ['類別', '次數', '每 100 個單字', '90% 區間'] },
    to: (lo, hi) => `${lo} 到 ${hi}`,
    approx: '（近似）',
    notEnough: (need) => `文字還不夠，約需 ${need} 個單位`,
    few: '次數太少，不算比率',
    zero: '沒有數到的類別',
    gate: (minA, minB, minC, hits, per) => `比率要有足夠的文字才列出：人稱和否定詞約 ${minA} 個單位，其他類別約 ${minB} 或 ${minC} 個單位，而且至少數到 ${hits} 次。英文一個單字算一個單位，中文每 ${per} 個字算一個單位。不夠的時候只列次數。`,
    topTitle: '最常數到的字',
    topRow: (w, n, kind) => `${w} ×${n}（${kind}）`,
    topNone: '沒有數到七種記號裡的字。',
    shouldTitle: '關於「應該」',
    should: '「應該」有兩種意思。說義務的時候（「我應該早點睡」）會數進「應該」這一類；說推測的時候（「他應該已經到了」）不會數進去。這是照前後文的簡單規則分的，有時候會分錯。',
    howTitle: '這是怎麼數的',
    how: '語言鏡照著事先寫好的詞表，數你用了哪幾類詞，不讀句子的意思。比率是每 100 個字裡數到幾個；區間是 90% 的範圍，文字夠多時用重複抽樣來算，不夠時用近似公式。',
    limitsTitle: '限制',
    limits: [
      '中文詞表的效度還沒有建立。在實驗室結果（lab/langval/RESULTS.md）裡，中文只有「感謝」一類用少量電視劇對白比對過。',
      '英文只有幾個感受類別和人工情緒標註比對過。',
      '數詞看不懂前後文、反話和引用，也分不出是在說誰。',
      '區間只反映寫作內容的隨機變動，不包含漏數和誤數。',
      '這不是診斷，也不是測驗，不能用來評估任何人。',
    ],
    empty: '這段時間沒有可以數的文字。',
  },
  en: {
    back: 'Back to the language mirror',
    shareTitle: 'Share a word card',
    shareLead: 'The card holds the names of the kinds and their counts. None of your writing goes on it unless you pick a line yourself below.',
    cardAlt: (parts) => `Word card: ${parts}`,
    wordsTitle: 'Which words to show',
    wordsHint: (n) => `Tap a word to put it on the card, tap again to take it off. Up to ${n}.`,
    wordsNone: 'No counted words to show.',
    wordChip: (w, kind, n) => `${w} (${kind}, ${n})`,
    wordsFull: (n) => `Up to ${n} words fit on the card.`,
    phraseTitle: 'Add a line you wrote (optional)',
    phraseHint: 'Only short lines are listed. A line goes on the card only if you pick it.',
    phraseOff: 'None',
    phraseNone: 'There is no line short enough to pick.',
    held: (n) => `${n} ${n === 1 ? 'piece was' : 'pieces were'} left out.`,
    heldPick: 'This one was not put on the card.',
    nothing: 'There is no writing to put on a card this time.',
    go: 'Share',
    download: 'Download picture',
    working: 'Making the picture.',
    saved: 'Picture saved.',
    failed: 'The picture could not be made.',
    title: 'Language mirror',
    marksLabel: 'COUNTED, BY KIND',
    wordsLabel: 'COUNTED WORDS',
    disclaimer: 'Not a diagnosis, just a mirror of word use',
    brand: 'Murmur',
    ranges: { 7: 'Last 7 days', 30: 'Last 30 days', all: 'All time', one: 'One piece of writing' },
    pieces: (n) => `${n} ${n === 1 ? 'piece' : 'pieces'} of writing`,
    span: (a, b) => (a === b ? a : `${a} to ${b}`),
    paren: (x) => ` (${x})`,
    sep: ', ',
    reportTitle: 'Language mirror report',
    reportOpen: 'Word report',
    made: (d) => `Made on this device by Murmur, ${d}`,
    noText: 'This report holds none of your writing, only the counted words and their counts.',
    print: 'Print or save as PDF',
    printHint: 'Choose "Save as PDF" in the print dialog to keep a file.',
    saveHtml: 'Download HTML',
    savePng: 'Save as picture',
    factsTitle: 'What was read',
    range: 'Time range',
    texts: 'Writing',
    units: { zh: (n) => `${n} Chinese characters`, en: (n) => `${n} words` },
    langName: { zh: 'Chinese', en: 'English' },
    langSum: (name, items, units) => `${name}: ${items} ${items === 1 ? 'piece' : 'pieces'}, ${units}`,
    ratesTitle: (name) => `Rate of each category (${name})`,
    cols: { zh: ['Category', 'Count', 'Per 100 characters', '90% interval'], en: ['Category', 'Count', 'Per 100 words', '90% interval'] },
    to: (lo, hi) => `${lo} to ${hi}`,
    approx: ' (approximate)',
    notEnough: (need) => `Not enough text yet, about ${need} units needed`,
    few: 'Too few hits for a rate',
    zero: 'Categories with no hits',
    gate: (minA, minB, minC, hits, per) => `A rate is listed only above a minimum amount of text: about ${minA} units for pronouns and negations, about ${minB} or ${minC} units for the other categories, and at least ${hits} hits. One English word is one unit; ${per} Chinese characters are one unit. Below that, only the count is listed.`,
    topTitle: 'Counted words that came up most',
    topRow: (w, n, kind) => `${w} ×${n} (${kind})`,
    topNone: 'No words of the seven marks were counted.',
    shouldTitle: 'About 應該',
    should: 'In Chinese, 應該 has two readings. As an obligation ("我應該早點睡", I should sleep earlier) it is counted as a should; as a guess ("他應該已經到了", he has probably arrived) it is not counted. The rule is a simple one based on the nearby words, and it is sometimes wrong.',
    howTitle: 'How the counting works',
    how: 'The language mirror counts which kinds of words you used, from word lists written in advance, and it does not read the meaning of a sentence. A rate is the number counted per 100 words (per 100 characters in Chinese); the interval is a 90% range, from resampling when there is enough text and from an approximate formula when there is not.',
    limitsTitle: 'Limits',
    limits: [
      'The validity of the Chinese word lists is not yet established. In the lab results (lab/langval/RESULTS.md), only the Chinese thanks category was checked, on a small set of TV dialogue.',
      'In English, only a few feeling categories were checked against human emotion labels.',
      'Counting cannot read context, irony or quotation, or tell who is being talked about.',
      'The interval covers chance variation in the writing only. It does not cover missed or wrong matches.',
      'This is not a diagnosis and not a test, and it cannot be used to assess anyone.',
    ],
    empty: 'There is no writing to count in this period.',
  },
};

const lk = (uiLang) => lkey(uiLang);
const isCjk = (s) => /[　-鿿＀-￯]/.test(s);
export const dateText = (t) => {
  const d = new Date(t);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())}`;
};
const num2 = (x) => (Number.isFinite(x) ? x.toFixed(2) : '');

// the time range in words: the range chosen, and the first and last day that were read
export function rangeText(uiLang, key, from = null, to = null) {
  const T = SHARE_TEXT[lk(uiLang)];
  const name = T.ranges[key] || T.ranges.all;
  if (!Number.isFinite(from) || !Number.isFinite(to)) return name;
  return name + T.paren(T.span(dateText(from), dateText(to)));
}

// ---------- what may go on the card ----------
const wordKey = (f, w) => `${f}|${w}`;

// The counted words a person may put on the card: the most used of each kind, most used first.
// These are words from the word lists, never free text. A word the risk reading stops is left out.
export function wordChoices(words, perKind = 4, most = 16) {
  const out = [];
  for (const f of FAMILIES) for (const [w, n] of topWords(words[f] || new Map(), perKind)) if (!holdsBack(w)) out.push({ key: wordKey(f, w), f, w, n });
  return out.sort((a, b) => b.n - a.n).slice(0, most);
}

// Short lines of the person's own that they may choose to add: whole sentences only, newest
// first, and none that the stricter risk reading stops.
export function phraseChoices(texts, uiLang = 'zh-TW', most = 6) {
  const out = [];
  const seen = new Set();
  for (const text of [...(texts || [])].reverse()) {
    if (holdsBack(text)) continue;
    for (const raw of String(text).split(/[。！？!?\n；;]+|\.(?:\s|$)/)) {
      const s = raw.trim();
      const max = isCjk(s) ? PHRASE_MAX.zh : PHRASE_MAX.en;
      if ([...s].length < 4 || [...s].length > max || seen.has(s) || holdsBack(s)) continue;
      seen.add(s);
      out.push(s);
      if (out.length >= most) return out;
    }
  }
  return out;
}

// The card's content. Default: the kinds and their counts, nothing else.
//   picked  keys from wordChoices(); anything that is not a counted word is ignored
//   phrase  one short line the person picked from their own writing, or ''
// A word or phrase that holdsBack() stops is dropped, and `held` says so, so the screen can
// show the quiet help line.
export function buildCardContent({ counts, words, picked = [], phrase = '', rangeKey = 'all', n = 0, uiLang = 'zh-TW', date = '' }) {
  const k = lk(uiLang);
  const T = SHARE_TEXT[k];
  const F = FAMILY_TEXT[k];
  let held = false;
  const want = new Set(picked || []);
  const shown = [];
  for (const f of FAMILIES) {
    for (const [w, c] of (words && words[f]) || []) {
      if (!want.has(wordKey(f, w))) continue;
      if (holdsBack(w)) held = true;
      else shown.push({ f, w, n: c });
    }
  }
  shown.sort((a, b) => b.n - a.n);
  let line = String(phrase || '').replace(/\s+/g, ' ').trim();
  if (line) {
    const max = isCjk(line) ? PHRASE_MAX.zh : PHRASE_MAX.en;
    if (holdsBack(line)) {
      held = true;
      line = '';
    } else if ([...line].length > max) line = [...line].slice(0, max - 1).join('').trimEnd() + '…';
  }
  const all = FAMILIES.map((f) => ({ f, name: F[f].name, n: (counts && counts[f]) || 0 }));
  const some = shown.length > 0 || !!line;
  // with words on the card there is room for the four kinds counted most; alone, all seven
  const marks = some ? [...all].sort((a, b) => b.n - a.n).filter((m) => m.n > 0).slice(0, 4) : all;
  return {
    lang: k,
    title: T.title,
    sub: [T.ranges[rangeKey] || T.ranges.all, n && rangeKey !== 'one' ? T.pieces(n) : ''].filter(Boolean).join(' · '),
    marksLabel: T.marksLabel,
    marks,
    wordsLabel: T.wordsLabel,
    words: shown.slice(0, MAX_WORDS),
    phrase: line,
    disclaimer: T.disclaimer,
    brand: [T.brand, date].filter(Boolean).join(' · '),
    held,
  };
}

// every piece of text on the card, for the picture's description and for the tests
export function cardTexts(c) {
  return [c.title, c.sub, c.marksLabel, ...c.marks.map((m) => `${m.name} ${m.n}`), ...(c.words.length ? [c.wordsLabel] : []), ...c.words.map((w) => w.w), c.phrase, c.disclaimer, c.brand].filter(Boolean);
}

// ---------- the card as SVG ----------
// rough width in ems at the heavy weight (a CJK character is one em)
function ems(str) {
  let sum = 0;
  for (const ch of String(str)) sum += /[　-鿿＀-￯]/.test(ch) ? 1 : /[MW@%mw]/.test(ch) ? 0.95 : /[A-Z0-9]/.test(ch) ? 0.68 : /[\s.,:;'|!iljtf]/.test(ch) ? 0.34 : 0.6;
  return sum;
}

// the seven marks as bars, the same shapes as the playground and the fingerprint
function bar(f, x, y, len, hgt) {
  const u = hgt / 18;
  if (f === 'self') return `<rect x="${x}" y="${y}" width="${len}" height="${hgt}" fill="${C.sun}"/>`;
  if (f === 'others') return `<rect x="${x}" y="${y}" width="${len}" height="${hgt}" fill="${C.pink}"/>`;
  if (f === 'absolute') return `<rect x="${x}" y="${y}" width="${len}" height="${hgt}" fill="${INK}"/>`;
  if (f === 'feel') return `<rect x="${x}" y="${y}" width="${Math.max(hgt, len)}" height="${hgt}" rx="${hgt / 2}" fill="${C.jade}"/>`;
  if (f === 'should') return `<rect x="${x}" y="${y + hgt - 6 * u}" width="${len}" height="${6 * u}" fill="${C.red}"/>`;
  if (f === 'maybe') return `<rect x="${x}" y="${y + hgt - 3 * u}" width="${len}" height="${3 * u}" fill="${INK}"/>`;
  const sw = 2.5 * u;
  return `<rect x="${x + sw / 2}" y="${y + sw / 2}" width="${Math.max(hgt, len) - sw}" height="${hgt - sw}" rx="${(hgt - sw) / 2}" fill="none" stroke="${INK}" stroke-width="${sw}"/>`;
}

// one counted word wearing its mark; returns the SVG and the width it took
function markedWord(f, x, base, word, fs) {
  const tw = Math.ceil(ems(word) * fs);
  const pad = f === 'feel' || f === 'time' ? 26 : f === 'should' || f === 'maybe' ? 4 : 16;
  const w = tw + pad * 2;
  const top = base - fs * 0.92;
  const hgt = fs * 1.3;
  let ground = '';
  let fill = INK;
  if (f === 'self') ground = `<rect x="${x}" y="${top}" width="${w}" height="${hgt}" fill="${C.sun}"/>`;
  else if (f === 'others') ground = `<rect x="${x}" y="${top}" width="${w}" height="${hgt}" fill="${C.pink}"/>`;
  else if (f === 'absolute') (ground = `<rect x="${x}" y="${top}" width="${w}" height="${hgt}" fill="${INK}"/>`), (fill = PAPER);
  else if (f === 'feel') (ground = `<rect x="${x}" y="${top}" width="${w}" height="${hgt}" rx="${hgt / 2}" fill="${C.jade}"/>`), (fill = '#FFFFFF');
  else if (f === 'should') ground = `<rect x="${x}" y="${top + hgt - 10}" width="${w}" height="10" fill="${C.red}"/>`;
  else if (f === 'maybe') ground = `<rect x="${x}" y="${top + hgt - 5}" width="${w}" height="5" fill="${INK}"/>`;
  else ground = `<rect x="${x + 2.5}" y="${top + 2.5}" width="${w - 5}" height="${hgt - 5}" rx="${(hgt - 5) / 2}" fill="none" stroke="${INK}" stroke-width="5"/>`;
  // the width is an estimate, so the text is set to exactly that width and stays inside its mark
  return { w, svg: `${ground}<text x="${x + pad}" y="${base}" font-size="${fs}" font-weight="900" fill="${fill}" textLength="${tw}" lengthAdjust="spacingAndGlyphs">${esc(word)}</text>` };
}

// Mumu's line drawing (js/mascot.js), with its page styles written out so it also draws in a
// picture; the rules are scoped to this group, so nothing else on the page changes.
const MUMU_CSS =
  `.mc-mumu *{animation:none}.mc-mumu .mm-stroke{fill:none;stroke:${INK};stroke-width:2;stroke-linecap:round;stroke-linejoin:round}` +
  `.mc-mumu .mm-body{fill:${PAPER}}.mc-mumu .mumu-leaf{fill:${PAPER};stroke:${INK};stroke-width:2;stroke-linejoin:round}` +
  `.mc-mumu .mm-ink{fill:${INK}}.mc-mumu .mumu-eyes{fill:${INK};stroke:none}.mc-mumu .mumu-eyes.mm-stroke{fill:none;stroke:${INK};stroke-width:2}.mc-mumu .mm-cheek{fill:${C.red}}`;
function mumuLine(x, y, scale) {
  const inner = mascotSvg('idle', 'line').replace(/^\s*<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  return `<g class="mc-mumu" transform="translate(${x} ${y}) scale(${scale})">${inner}</g>`;
}

// The share card: Murmur Black title, the kinds with their counts, the words and the line
// that were picked, Mumu's line drawing on paper, the "not a diagnosis" line and the app's
// name on an ink block. Every piece of text is escaped.
export function shareCardSvg(c) {
  const zh = isWide(c.lang);
  const X = 72;
  const out = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CARD_W} ${CARD_H}" width="${CARD_W}" height="${CARD_H}" font-family="${F_BLACK}">`];
  out.push(`<style>${MUMU_CSS}</style>`);
  out.push(`<rect width="${CARD_W}" height="${CARD_H}" fill="${PAPER}"/>`);
  // 圓方: a 黃 quarter circle on a 朱 block at the right edge, and an ink block along the foot
  out.push(`<rect x="0" y="1200" width="${CARD_W}" height="150" fill="${INK}"/>`);
  out.push(`<path d="M${CARD_W} 1200H930A150 150 0 0 1 ${CARD_W} 1050z" fill="${C.sun}"/>`);
  out.push(`<rect x="990" y="1200" width="90" height="150" fill="${C.red}"/>`);
  out.push(mumuLine(770, 96, 2.1));
  out.push(`<text x="${X}" y="${zh ? 212 : 196}" font-size="${zh ? 128 : 76}" font-weight="900" fill="${INK}">${esc(c.title)}</text>`);
  out.push(`<text x="${X}" y="290" font-size="36" font-family="${F_ROUND}" fill="${INK}">${esc(c.sub)}</text>`);
  out.push(`<text x="${X}" y="392" font-size="28" font-weight="900" letter-spacing="${zh ? 4 : 2}" fill="${MUTED}">${esc(c.marksLabel)}</text>`);
  // the kinds: name, bar in the kind's own mark, count
  const nameSize = zh ? 54 : 42;
  const barX = zh ? 232 : 336;
  const barMax = 880 - barX;
  const top = Math.max(1, ...c.marks.map((m) => m.n));
  let y = 424;
  for (const m of c.marks) {
    const len = m.n ? Math.max(24, Math.round((barMax * m.n) / top)) : 0;
    out.push(`<text x="${X}" y="${y + 58}" font-size="${nameSize}" font-weight="900" fill="${INK}">${esc(m.name)}</text>`);
    if (m.n) out.push(bar(m.f, barX, y + 14, len, 54));
    out.push(`<text x="${barX + (m.n ? Math.max(54, len) + 22 : 0)}" y="${y + 60}" font-size="54" font-weight="800" font-family="${F_NUM}" fill="${m.n ? INK : MUTED}">${m.n}</text>`);
    y += 92;
  }
  // the words that were picked, each wearing its mark; rows that do not fit are left off
  if (c.words.length) {
    y += 62;
    out.push(`<text x="${X}" y="${y}" font-size="28" font-weight="900" letter-spacing="${zh ? 4 : 2}" fill="${MUTED}">${esc(c.wordsLabel)}</text>`);
    const fs = 48;
    const rows = c.phrase ? 2 : 3;
    let row = 0;
    let x = X;
    let base = y + 78;
    for (const w of c.words) {
      const word = [...w.w].length > 12 ? [...w.w].slice(0, 11).join('') + '…' : w.w;
      const width = markedWord(w.f, 0, 0, word, fs).w;
      if (x > X && x + width > 900) {
        row++;
        x = X;
        base += 84;
      }
      if (row >= rows) break;
      out.push(markedWord(w.f, x, base, word, fs).svg);
      x += width + 22;
    }
    y = base + 20;
  }
  // the person's own line, only when they picked one: in the system face, as on the page
  if (c.phrase) {
    const lines = wrap(`「${c.phrase}」`, isCjk(c.phrase) ? 20 : 34).slice(0, 2);
    let base = Math.min(y + 70, 1168 - (lines.length - 1) * 50);
    for (const l of lines) {
      out.push(`<text x="${X}" y="${base}" font-size="38" font-family="${F_OWN}" fill="${INK}">${esc(l)}</text>`);
      base += 50;
    }
  }
  out.push(`<text x="${X}" y="1272" font-size="${zh ? 44 : 36}" font-weight="900" fill="#FFFFFF">${esc(c.disclaimer)}</text>`);
  out.push(`<text x="${X}" y="1318" font-size="26" font-family="${F_ROUND}" fill="#FFFFFF">${esc(c.brand)}</text>`);
  out.push('</svg>');
  return out.join('');
}

// ---------- the report ----------
// analysis: the full analysis (js/langlab/score.js) of the writing that was let in.
// clues: { counts, words } of the seven marks over the same writing (tallyAnalysis).
// The result holds labels, counts, rates, intervals and counted words. It never holds text.
export function buildReportContent({ analysis, clues = null, rangeKey = 'all', from = null, to = null, uiLang = 'zh-TW', date = '', held = 0 }) {
  const k = lk(uiLang);
  const T = SHARE_TEXT[k];
  const F = FAMILY_TEXT[k];
  const langs = (analysis ? analysis.langs : []).map((l) => {
    const res = analysis.byLang[l];
    const rows = [];
    const zero = [];
    for (const sc of res.scores) {
      const label = scoreMeta(sc.id, uiLang).label;
      if (!sc.count) {
        zero.push(label);
        continue;
      }
      const row = { id: sc.id, label, count: sc.count, rate: '', interval: '', note: '' };
      if (!sc.enough) row.note = T.notEnough(sc.minWords);
      else if (!sc.rateShown) row.note = T.few;
      else {
        row.rate = num2(sc.value);
        row.interval = sc.ci ? T.to(num2(sc.ci[0]), num2(sc.ci[1])) + (sc.ciMethod === 'wilson' ? T.approx : '') : '';
      }
      rows.push(row);
    }
    return { lang: l, name: T.langName[l], items: res.nItems, words: res.words, sum: T.langSum(T.langName[l], res.nItems, T.units[l](res.words)), title: T.ratesTitle(T.langName[l]), cols: T.cols[l], rows, zero };
  });
  const top = [];
  if (clues) {
    for (const f of FAMILIES) for (const [w, n] of topWords(clues.words[f] || new Map(), 4)) if (!holdsBack(w)) top.push({ f, w, n, kind: F[f].name, text: T.topRow(w, n, F[f].name) });
    top.sort((a, b) => b.n - a.n);
  }
  return {
    lang: k,
    title: T.reportTitle,
    made: T.made(date),
    disclaimer: T.disclaimer,
    noText: T.noText,
    factsTitle: T.factsTitle,
    facts: [[T.range, rangeText(uiLang, rangeKey, from, to)], ...langs.map((l) => [T.texts, l.sum])],
    empty: langs.length ? '' : T.empty,
    langs,
    zeroLabel: T.zero,
    sep: T.sep,
    gate: analysis ? T.gate(analysis.settings.minWords.A, analysis.settings.minWords.B, analysis.settings.minWords.openC, analysis.settings.minHitsForRate, analysis.settings.zhCharsPerUnit) : '',
    topTitle: T.topTitle,
    top: top.slice(0, 12),
    topNone: T.topNone,
    notes: [
      { title: T.shouldTitle, paras: [T.should] },
      { title: T.howTitle, paras: [T.how] },
    ],
    limitsTitle: T.limitsTitle,
    limits: T.limits,
    held,
    brand: T.brand,
  };
}

// every piece of text in the report, in reading order (the tests search this for raw text)
export function reportTexts(r) {
  const out = [r.title, r.made, r.disclaimer, r.noText, r.factsTitle, ...r.facts.flat(), r.empty];
  for (const l of r.langs) {
    out.push(l.title, ...l.cols);
    for (const row of l.rows) out.push(row.label, String(row.count), row.rate, row.interval, row.note);
    if (l.zero.length) out.push(r.zeroLabel, l.zero.join(r.sep));
  }
  out.push(r.gate, r.topTitle, ...(r.top.length ? r.top.map((t) => t.text) : [r.topNone]));
  for (const n of r.notes) out.push(n.title, ...n.paras);
  out.push(r.limitsTitle, ...r.limits, r.brand);
  return out.filter(Boolean);
}

// The printable page: one self-contained HTML file, inline styles, no scripts. The print
// rules keep it to one or two pages of A4 or Letter, so "Save as PDF" gives a clean file.
export const REPORT_PRINT_CSS =
  '@page{margin:14mm}@media print{html,body{background:#fff}body{padding:0;max-width:none;font-size:10.5pt}h1{font-size:20pt}h2{font-size:12pt;margin-top:14pt}' +
  'table{font-size:9.5pt}tr,li,p{break-inside:avoid}h2{break-after:avoid}.lead{background:none;padding:0}}';
export function reportHtml(r) {
  const e = esc;
  const css =
    `body{margin:0 auto;padding:24px 20px 40px;max-width:760px;background:${PAPER};color:${INK};font:16px/1.6 system-ui,-apple-system,'PingFang TC','Noto Sans TC','Microsoft JhengHei',sans-serif}` +
    `h1{margin:0 0 4px;font-size:32px;line-height:1.2;font-weight:900}h2{margin:28px 0 8px;font-size:19px;font-weight:900}p{margin:6px 0}.small{font-size:14px;color:${MUTED}}` +
    `.lead{margin:14px 0;padding:10px 14px;background:${C.sun};font-weight:700}table{width:100%;border-collapse:collapse;font-size:15px}th,td{padding:5px 8px 5px 0;text-align:left;vertical-align:top;border-bottom:1px solid #d3d4cc}` +
    `thead th{border-bottom:2.5px solid ${INK};font-weight:900}td.n,th.n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}td.note{color:${MUTED}}ul{margin:6px 0;padding-left:20px}dl{margin:6px 0}dt{font-weight:900;float:left;margin-right:10px}dd{margin:0 0 4px}` +
    REPORT_PRINT_CSS;
  const out = [`<!doctype html><html lang="${htmlLang(r.lang)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${e(r.title)}</title><style>${css}</style></head><body>`];
  out.push(`<h1>${e(r.title)}</h1><p class="small">${e(r.made)}</p><p class="lead">${e(r.disclaimer)}</p><p>${e(r.noText)}</p>`);
  out.push(`<h2>${e(r.factsTitle)}</h2><dl>${r.facts.map(([a, b]) => `<dt>${e(a)}</dt><dd>${e(b)}</dd>`).join('')}</dl>`);
  if (r.empty) out.push(`<p>${e(r.empty)}</p>`);
  for (const l of r.langs) {
    out.push(`<h2>${e(l.title)}</h2><table><thead><tr><th scope="col">${e(l.cols[0])}</th><th scope="col" class="n">${e(l.cols[1])}</th><th scope="col" class="n">${e(l.cols[2])}</th><th scope="col">${e(l.cols[3])}</th></tr></thead><tbody>`);
    for (const row of l.rows) {
      out.push(`<tr><th scope="row">${e(row.label)}</th><td class="n">${row.count}</td>` + (row.note ? `<td class="note" colspan="2">${e(row.note)}</td>` : `<td class="n">${e(row.rate)}</td><td>${e(row.interval)}</td>`) + '</tr>');
    }
    out.push('</tbody></table>');
    if (l.zero.length) out.push(`<p class="small">${e(r.zeroLabel)}${punct(r.lang).colon}${e(l.zero.join(r.sep))}</p>`);
  }
  if (r.gate) out.push(`<p class="small">${e(r.gate)}</p>`);
  out.push(`<h2>${e(r.topTitle)}</h2>` + (r.top.length ? `<p>${e(r.top.map((t) => t.text).join(r.sep))}</p>` : `<p>${e(r.topNone)}</p>`));
  for (const n of r.notes) out.push(`<h2>${e(n.title)}</h2>${n.paras.map((p) => `<p>${e(p)}</p>`).join('')}`);
  out.push(`<h2>${e(r.limitsTitle)}</h2><ul>${r.limits.map((x) => `<li>${e(x)}</li>`).join('')}</ul><p class="small">${e(r.brand)}</p></body></html>`);
  return out.join('');
}

// Greedy line filling for the report picture: a CJK character may end a line, a run of Latin
// letters or digits stays whole, and a comma or full stop never starts a line. `pieces` are
// kept whole as well (one counted word with its count and kind).
const NO_START = '，。、；：？！）」』〉》,.;:?!)';
function flow(text, maxEm, pieces = null) {
  const toks = pieces || String(text).match(/[A-Za-z0-9×.,:;'"()%/+\-]+\s*|\s+|[^]/g) || [];
  const lines = [];
  let line = '';
  let w = 0;
  for (const t of toks) {
    const tw = ems(t);
    if (line && w + ems(t.trimEnd()) > maxEm && !NO_START.includes(t[0])) {
      lines.push(line.trimEnd());
      line = '';
      w = 0;
    }
    if (!line && !t.trim()) continue;
    line += t;
    w += tw;
  }
  if (line.trim()) lines.push(line.trimEnd());
  return lines;
}

// The same report as one tall picture, for phones where printing to PDF is not at hand.
export function reportSvg(r) {
  const zh = isWide(r.lang);
  const X = 60;
  const W = REPORT_W - 2 * X;
  const body = [];
  let y = 0;
  const text = (s, { size = 26, font = F_ROUND, weight = 400, fill = INK, x = X, anchor = null, gap = 0 } = {}) => {
    y += gap;
    body.push(`<text x="${x}" y="${y}" font-size="${size}" font-family="${font}" font-weight="${weight}" fill="${fill}"${anchor ? ` text-anchor="${anchor}"` : ''}>${esc(s)}</text>`);
  };
  const para = (s, { size = 26, fill = INK, font = F_ROUND, weight = 400, indent = 0, pieces = null } = {}) => {
    // the width estimate is made for the heavy face; the round face sets Latin a little narrower
    for (const l of flow(s, ((W - indent) / size) * (isCjk(s || (pieces || []).join('')) ? 1 : 1.12), pieces)) {
      y += Math.round(size * 1.5);
      body.push(`<text x="${X + indent}" y="${y}" font-size="${size}" font-family="${font}" font-weight="${weight}" fill="${fill}">${esc(l)}</text>`);
    }
  };
  const h2 = (s) => {
    y += 76;
    body.push(`<text x="${X}" y="${y}" font-size="32" font-family="${F_BLACK}" font-weight="900" fill="${INK}">${esc(s)}</text>`);
    y += 8;
  };
  y = 120;
  body.push(`<text x="${X}" y="${y}" font-size="${zh ? 72 : 60}" font-family="${F_BLACK}" font-weight="900" fill="${INK}">${esc(r.title)}</text>`);
  para(r.made, { size: 22, fill: MUTED });
  y += 34;
  body.push(`<rect x="${X}" y="${y}" width="${W}" height="64" fill="${C.sun}"/>`);
  body.push(`<text x="${X + 20}" y="${y + 43}" font-size="${zh ? 30 : 28}" font-family="${F_BLACK}" font-weight="900" fill="${INK}">${esc(r.disclaimer)}</text>`);
  y += 74;
  para(r.noText);
  h2(r.factsTitle);
  for (const [a, b] of r.facts) para(`${a}${zh ? '：' : ': '}${b}`);
  if (r.empty) para(r.empty);
  for (const l of r.langs) {
    h2(l.title);
    y += 44;
    const cx = [X, 520, 760, 784];
    body.push(`<text x="${cx[0]}" y="${y}" font-size="22" font-family="${F_BLACK}" font-weight="900" fill="${INK}">${esc(l.cols[0])}</text>`);
    body.push(`<text x="${cx[1]}" y="${y}" font-size="22" font-family="${F_BLACK}" font-weight="900" fill="${INK}" text-anchor="end">${esc(l.cols[1])}</text>`);
    body.push(`<text x="${cx[2]}" y="${y}" font-size="22" font-family="${F_BLACK}" font-weight="900" fill="${INK}" text-anchor="end">${esc(l.cols[2])}</text>`);
    body.push(`<text x="${cx[3]}" y="${y}" font-size="22" font-family="${F_BLACK}" font-weight="900" fill="${INK}">${esc(l.cols[3])}</text>`);
    y += 12;
    body.push(`<rect x="${X}" y="${y}" width="${W}" height="2.5" fill="${INK}"/>`);
    for (const row of l.rows) {
      y += 40;
      body.push(`<text x="${cx[0]}" y="${y}" font-size="24" font-family="${F_ROUND}" fill="${INK}">${esc(row.label)}</text>`);
      body.push(`<text x="${cx[1]}" y="${y}" font-size="24" font-family="${F_NUM}" font-weight="600" fill="${INK}" text-anchor="end">${row.count}</text>`);
      if (row.note) body.push(`<text x="${cx[1] + 36}" y="${y}" font-size="22" font-family="${F_ROUND}" fill="${MUTED}">${esc(row.note)}</text>`);
      else {
        body.push(`<text x="${cx[2]}" y="${y}" font-size="24" font-family="${F_NUM}" font-weight="600" fill="${INK}" text-anchor="end">${esc(row.rate)}</text>`);
        body.push(`<text x="${cx[3]}" y="${y}" font-size="21" font-family="${F_ROUND}" fill="${INK}">${esc(row.interval)}</text>`);
      }
    }
    y += 10;
    if (l.zero.length) para(`${r.zeroLabel}${zh ? '：' : ': '}${l.zero.join(r.sep)}`, { size: 22, fill: MUTED });
  }
  if (r.gate) {
    y += 8;
    para(r.gate, { size: 22, fill: MUTED });
  }
  h2(r.topTitle);
  if (r.top.length) para('', { pieces: r.top.map((t, i) => t.text + (i < r.top.length - 1 ? r.sep : '')) });
  else para(r.topNone);
  for (const n of r.notes) {
    h2(n.title);
    for (const p of n.paras) para(p);
  }
  h2(r.limitsTitle);
  for (const x of r.limits) {
    const at = y;
    para(x, { indent: 30 });
    body.push(`<rect x="${X}" y="${at + 22}" width="12" height="12" fill="${INK}"/>`);
    y += 8;
  }
  y += 60;
  text(r.brand, { size: 22, fill: MUTED });
  const H = y + 60;
  return { width: REPORT_W, height: H, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${REPORT_W} ${H}" width="${REPORT_W}" height="${H}" font-family="${F_ROUND}"><rect width="${REPORT_W}" height="${H}" fill="${PAPER}"/>${body.join('')}</svg>` };
}

// ---------- pictures (browser only) ----------
// An SVG drawn as an image cannot see the page's fonts, so the app's own bundled woff2 files
// are read once (from this app's folder, already in the offline cache) and written into the
// picture as data. If they cannot be read, the picture falls back to the system faces.
let fontCssPromise = null;
function fontCss() {
  if (!fontCssPromise) {
    const b64 = (buf) => {
      const bytes = new Uint8Array(buf);
      let s = '';
      for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
      return btoa(s);
    };
    const face = (family, file, weight) =>
      fetch(new URL(`../../fonts/${file}`, import.meta.url))
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error('font'))))
        .then((buf) => `@font-face{font-family:'${family}';font-weight:${weight};src:url(data:font/woff2;base64,${b64(buf)}) format('woff2')}`);
    fontCssPromise = Promise.all([face('Murmur Black', 'murmur-black.woff2', '900'), face('Murmur Round', 'murmur-round.woff2', '400'), face('Bricolage', 'bricolage-grotesque-latin-wght-normal.woff2', '400 800')])
      .then((faces) => faces.join(''))
      .catch(() => {
        fontCssPromise = null;
        return '';
      });
  }
  return fontCssPromise;
}

// Murmur Bold, for a picture whose titles are set in it (the five-word card); read only then.
let boldCssPromise = null;
function boldCss() {
  if (!boldCssPromise) {
    boldCssPromise = fetch(new URL('../../fonts/murmur-bold.woff2', import.meta.url))
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error('font'))))
      .then((buf) => {
        const bytes = new Uint8Array(buf);
        let s = '';
        for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
        return `@font-face{font-family:'Murmur Bold';font-weight:700;src:url(data:font/woff2;base64,${btoa(s)}) format('woff2')}`;
      })
      .catch(() => {
        boldCssPromise = null;
        return '';
      });
  }
  return boldCssPromise;
}

// SVG string -> PNG blob at the SVG's own size (the same canvas route as postcardPng).
export async function svgToPng(svg, width, height, { bold = false } = {}) {
  const css = (await fontCss()) + (bold ? await boldCss() : '');
  const withFonts = css ? svg.replace(/^(<svg[^>]*>)/, `$1<style>${css}</style>`) : svg;
  const url = URL.createObjectURL(new Blob([withFonts], { type: 'image/svg+xml' }));
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = url;
    });
    if (img.decode) await img.decode().catch(() => {});
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, width, height);
    // some engines draw an image once before its own fonts are ready: draw it again a moment later
    await new Promise((r) => setTimeout(r, 60));
    ctx.drawImage(img, 0, 0, width, height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('png');
    return blob;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function saveBlob(blob, filename) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 1000);
}

const stamp = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

// ---------- the share screen ----------
// model: { counts, words, n, rangeKey, texts (the writing that was let in, kept in memory for
// the optional line), held (how many pieces the risk reading kept out) }
// h is the app's element helper. Returns the nodes of the screen.
export function shareScreen({ h, getLang, model, toast, onBack }) {
  const uiLang = getLang();
  const k = lk(uiLang);
  const T = SHARE_TEXT[k];
  const F = FAMILY_TEXT[k];
  const date = dateText(Date.now());
  const picked = new Set();
  let phrase = '';
  let busy = false;
  const total = FAMILIES.reduce((a, f) => a + (model.counts[f] || 0), 0);
  const back = h('button', { type: 'button', class: 'link back', 'data-key': 'll-share-back', onclick: onBack }, T.back);
  const head = h('h2', {}, T.shareTitle);
  const heldNote = model.held ? h('div', { class: 'll-share-held', role: 'note', 'data-key': 'll-share-held' }, h('p', {}, T.held(model.held)), softLine(h, uiLang)) : null;
  if (!total) return [back, head, h('p', { 'data-key': 'll-share-nothing' }, T.nothing), heldNote];

  const art = h('div', { class: 'll-share-art', role: 'img', 'data-key': 'll-share-art' });
  const pickNote = h('div', { class: 'll-share-held', role: 'note', 'data-key': 'll-share-pick-held', hidden: true }, h('p', {}, T.heldPick), softLine(h, uiLang));
  const status = h('p', { class: 'll-status', role: 'status', 'aria-live': 'polite', 'data-key': 'll-share-status' });
  let content = null;
  const paint = () => {
    content = buildCardContent({ counts: model.counts, words: model.words, picked: [...picked], phrase, rangeKey: model.rangeKey, n: model.n, uiLang, date });
    art.setAttribute('aria-label', T.cardAlt(cardTexts(content).join(T.sep)));
    // built by shareCardSvg from counts, counted words and the one picked line, every text escaped
    art.innerHTML = shareCardSvg(content);
    art.dataset.words = String(content.words.length);
    pickNote.hidden = !content.held;
  };
  const press = (btn, on) => {
    btn.classList.toggle('on', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  };
  const choices = wordChoices(model.words);
  const wordChips = choices.map((c) =>
    h(
      'button',
      {
        type: 'button',
        class: 'chip',
        'aria-pressed': 'false',
        'aria-label': T.wordChip(c.w, F[c.f].name, c.n),
        'data-key': `ll-share-word-${c.key}`,
        onclick: (e) => {
          if (picked.has(c.key)) picked.delete(c.key);
          else if (picked.size >= MAX_WORDS) return toast(T.wordsFull(MAX_WORDS));
          else picked.add(c.key);
          press(e.currentTarget, picked.has(c.key));
          paint();
        },
      },
      h('span', { class: `ll-m ll-m-${c.f}` }, c.w),
      h('span', { class: 'll-share-n', 'aria-hidden': 'true' }, String(c.n))
    )
  );
  const lines = phraseChoices(model.texts, uiLang);
  const phraseChips = [];
  const setPhrase = (value) => {
    phrase = value;
    for (const [btn, v] of phraseChips) press(btn, v === phrase);
    paint();
  };
  for (const v of ['', ...lines]) {
    const btn = h('button', { type: 'button', class: 'chip' + (v ? ' ll-share-own' : ''), 'aria-pressed': v ? 'false' : 'true', 'data-key': v ? `ll-share-phrase-${phraseChips.length}` : 'll-share-phrase-off', onclick: () => setPhrase(v) }, v || T.phraseOff);
    if (!v) btn.classList.add('on');
    phraseChips.push([btn, v]);
  }
  const make = async (how) => {
    if (busy) return;
    busy = true;
    status.textContent = T.working;
    try {
      const png = await svgToPng(shareCardSvg(content), CARD_W, CARD_H);
      const name = `murmur-word-mirror-${stamp()}.png`;
      let res = 'downloaded';
      if (how === 'share') res = await sharePng(png, name, content.disclaimer);
      else saveBlob(png, name);
      status.textContent = '';
      if (res === 'downloaded') toast(T.saved);
    } catch (_) {
      status.textContent = '';
      toast(T.failed);
    }
    busy = false;
  };
  paint();
  return [
    back,
    head,
    h('p', { class: 'll-lead' }, T.shareLead),
    heldNote,
    art,
    h('h3', { id: 'll-share-words-title' }, T.wordsTitle),
    choices.length ? [h('p', { class: 'muted small' }, T.wordsHint(MAX_WORDS)), h('div', { class: 'chips wrap ll-share-words', role: 'group', 'aria-labelledby': 'll-share-words-title', 'data-key': 'll-share-words' }, wordChips)] : h('p', { class: 'muted' }, T.wordsNone),
    h(
      'details',
      { class: 'll-share-phrase', 'data-key': 'll-share-phrase' },
      h('summary', {}, T.phraseTitle),
      h('p', { class: 'muted small' }, lines.length ? T.phraseHint : T.phraseNone),
      lines.length ? h('div', { class: 'chips wrap', role: 'group', 'aria-label': T.phraseTitle }, phraseChips.map(([btn]) => btn)) : null
    ),
    pickNote,
    status,
    h('div', { class: 'll-share-actions' }, h('button', { type: 'button', class: 'btn primary', 'data-key': 'll-share-go', onclick: () => make('share') }, T.go), h('button', { type: 'button', class: 'btn', 'data-key': 'll-share-download', onclick: () => make('download') }, T.download)),
  ];
}

// ---------- the report screen ----------
// The report as a page in the app (built with h(), so no text goes through innerHTML). The
// print rules in css/language.css show this article alone while html.ll-printing is set.
export function reportScreen({ h, getLang, report: r, toast, onBack }) {
  const T = SHARE_TEXT[lk(getLang())];
  const en = !isWide(r.lang);
  const status = h('p', { class: 'll-status', role: 'status', 'aria-live': 'polite', 'data-key': 'll-mreport-status' });
  const print = () => {
    const rootEl = document.documentElement;
    const done = () => rootEl.classList.remove('ll-printing');
    rootEl.classList.add('ll-printing');
    window.addEventListener('afterprint', done, { once: true });
    try {
      window.print();
    } catch (_) {
      done();
    }
    // a browser with no afterprint event still gets its page back
    setTimeout(done, 60000);
  };
  const html = () => saveBlob(new Blob([reportHtml(r)], { type: 'text/html;charset=utf-8' }), `murmur-word-report-${stamp()}.html`);
  let busy = false;
  const png = async () => {
    if (busy) return;
    busy = true;
    status.textContent = T.working;
    try {
      const pic = reportSvg(r);
      saveBlob(await svgToPng(pic.svg, pic.width, pic.height), `murmur-word-report-${stamp()}.png`);
      toast(T.saved);
    } catch (_) {
      toast(T.failed);
    }
    status.textContent = '';
    busy = false;
  };
  const table = (l) =>
    h(
      'table',
      { class: 'll-table ll-report-table' },
      h('thead', {}, h('tr', {}, l.cols.map((c, i) => h('th', { scope: 'col', class: i === 1 || i === 2 ? 'n' : null }, c)))),
      h(
        'tbody',
        {},
        l.rows.map((row) => h('tr', { 'data-key': `ll-mreport-row-${l.lang}-${row.id}` }, h('th', { scope: 'row' }, row.label), h('td', { class: 'n' }, String(row.count)), row.note ? h('td', { class: 'note', colspan: '2' }, row.note) : [h('td', { class: 'n' }, row.rate), h('td', {}, row.interval)]))
      )
    );
  return [
    h('button', { type: 'button', class: 'link back', 'data-key': 'll-mreport-back', onclick: onBack }, T.back),
    h(
      'article',
      { class: 'll-report', 'data-key': 'll-mreport' },
      h('h2', {}, r.title),
      h('p', { class: 'muted small' }, r.made),
      h('p', { class: 'll-report-lead', 'data-key': 'll-mreport-disclaimer' }, r.disclaimer),
      h('p', {}, r.noText),
      r.held ? h('div', { class: 'll-share-held', role: 'note', 'data-key': 'll-mreport-held' }, h('p', {}, T.held(r.held)), softLine(h, getLang())) : null,
      h('h3', {}, r.factsTitle),
      h('dl', { class: 'll-report-facts', 'data-key': 'll-mreport-facts' }, r.facts.map(([a, b]) => [h('dt', {}, a), h('dd', {}, b)])),
      r.empty ? h('p', {}, r.empty) : null,
      r.langs.map((l) => [h('h3', {}, l.title), table(l), l.zero.length ? h('p', { class: 'muted small' }, `${r.zeroLabel}${en ? ': ' : '：'}${l.zero.join(r.sep)}`) : null]),
      r.gate ? h('p', { class: 'muted small', 'data-key': 'll-mreport-gate' }, r.gate) : null,
      h('h3', {}, r.topTitle),
      h('p', { 'data-key': 'll-mreport-top' }, r.top.length ? r.top.map((t) => t.text).join(r.sep) : r.topNone),
      r.notes.map((n) => [h('h3', {}, n.title), n.paras.map((p) => h('p', {}, p))]),
      h('h3', {}, r.limitsTitle),
      h('ul', { 'data-key': 'll-mreport-limits' }, r.limits.map((x) => h('li', {}, x))),
      h('p', { class: 'muted small' }, r.brand)
    ),
    status,
    h(
      'div',
      { class: 'll-share-actions ll-report-actions' },
      h('button', { type: 'button', class: 'btn primary', 'data-key': 'll-mreport-print', onclick: print }, T.print),
      h('p', { class: 'muted small' }, T.printHint),
      h('button', { type: 'button', class: 'btn', 'data-key': 'll-mreport-html', onclick: html }, T.saveHtml),
      h('button', { type: 'button', class: 'btn', 'data-key': 'll-mreport-png', onclick: png }, T.savePng)
    ),
  ];
}

loc('share', SHARE_TEXT);
