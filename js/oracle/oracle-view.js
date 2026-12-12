// 五詞心籤 / Five-word card: the screen (2026-12-08). Five free-association words become one
// illustrated card with a short reading and one small step, in the manner of a paper slip
// drawn at a temple, but it tells no fortune: the card mirrors the five words and says so.
//
//   input    five word slips (js/inspire/word-input.js): type, shuffle, clear
//   pause    the words tripped the safety check: help lines, no card
//   result   the card (turned over once), the reading slip, save / another / a picture to
//            share, then a few ideas for the same words (js/inspire/recommend.js)
//   gallery  the saved cards, kept on this device
//
// 「直接抽一張」 on Today skips the input: five words are drawn from the hand-picked list in
// js/oracle/pool.js, the card is turned over as usual, and one line says the words were chosen
// for the person, with a way to put their own in (2026-12-09).
//
// The words stay on the device. They are kept only when the person saves a card (the setting
// `oracleCards`: words, seed, date and the language the card was drawn in, at most 60; they
// travel with the backup file, js/oracle/entry.js), and never go into a link. On the person's
// own screen the card carries them as a small colophon, leaving out any word that does not
// pass the stricter safety reading (holdsBack); on the picture to share they are printed only
// when the person ticks the box, which starts unticked each time. A card is rebuilt from its
// words in the language it was drawn in, so nothing else is stored.
import { loc, lkey, fmtDate, intlTag } from '../locale.js';
import { checkRisk, softOnly, softLine, helpList, holdsBack } from '../safety.js';
import { lineIcon, icon } from '../icons.js';
import { dataLink, bareName } from '../links.js';
import { still } from '../motion.js';
import { fold } from '../fold.js';
import { toSimplified } from '../zh-t2s.js';
import { loadLexicons, lexLang, langsFor, offerWords, themesFor, cleanWord } from '../inspire/words.js';
import { prepare, recommend, ideaTitle, ideaTerm, catLabel } from '../inspire/recommend.js';
import { ideaReason, CAT_ICON, QUOTES } from '../inspire/ideas-view.js';
import { wordSlots } from '../inspire/word-input.js';
import { cardSpec, cardText, loadBank, WORDS } from './card.js';
import { faceSvg, backSvg, shareSvg } from './art.js';
import { CARD_LANGS } from './entry.js';
import { autoWords, newAutoSeed } from './pool.js';

const S = {
  'zh-TW': {
    title: '五詞心籤',
    prompt: '現在腦海裡浮現哪五個詞？',
    help: '想到什麼就寫什麼。五個詞各畫一層：天色、地平線、主角、同伴和邊框上的小點綴。',
    group: '五個聯想到的詞',
    slot: (n) => `第 ${n} 個詞`,
    placeholders: ['月亮', '海', '貓', '茶', '風'],
    shuffle: '隨機五個詞',
    clear: '清除',
    go: '抽一張',
    need: (n) => `還差 ${n} 個詞。`,
    notFortune: '這是靈感，不是預言。',
    stays: '這五個詞只留在這台裝置上，按下儲存才會記住。',
    yourWords: '你的五個詞',
    again: '改詞',
    autoNote: '這五個詞是替你選的。',
    autoWords: '替你選的五個詞',
    swap: '換成我的詞',
    reading: '解籤',
    step: '今日小步',
    save: '儲存卡片',
    saved: '已儲存',
    redraw: '再抽一張',
    shareTitle: '存成圖片',
    shareTall: '直式 9:16',
    sharePost: '貼文 3:4',
    shareWords: '把這五個詞印在圖片上',
    shareNote: '圖片上只有卡片和解籤。你寫的詞要勾選才會印上去。',
    shareClose: '收起來',
    working: '正在做圖片……',
    shareSaved: '圖片存好了。',
    shareFailed: '圖片沒有做成功，請再試一次。',
    ideasTitle: '想做點什麼？',
    ideasLead: '同樣這五個詞，也可以變成幾件小事。挑一個有感覺的就好，都不做也可以。',
    gallery: (n) => `我的卡片（${n}）`,
    galleryTitle: '我的卡片',
    galleryLead: '存下的卡片只在這台裝置上。',
    galleryEmpty: '還沒有存下的卡片。',
    openCard: (name) => `打開「${name}」`,
    remove: '移除這張',
    back: '回到五個詞',
    backCard: '回到卡片',
    cardLabel: (no, name, line) => `第 ${no} 號卡片：${name}。${line}`,
    how: '這張怎麼來的',
    howBody: '第一個詞決定天色，第二個詞決定地平線，第三個詞是主角，第四個詞是旁邊的同伴，第五個詞是編號和邊框上小點綴的顏色。邊框跟著天色走：清晨是簾幕，白天是角框，黃昏是雙線，夜晚是四角的星。主角一定站在、掛在或長在某個東西上，所以地平線或同伴有時會讓一讓；卡片的名字只用畫面裡真的有的東西。同樣的五個詞永遠是同一張，「再抽一張」才會換。卡片不知道任何關於你的事，也不知道以後的事。',
    pauseTitle: '先停一下',
    pauseBody: '你寫的詞裡，有些可能代表你現在很辛苦。這裡先不抽卡片。如果想找人說話，這些地方隨時都在。',
    pauseBack: '回去改詞',
    failed: '卡片沒有載入成功，請連上網路後再試一次。',
    fileName: 'murmur-five-word-card',
  },
  en: {
    title: 'Five-word card',
    prompt: 'Which five words come to mind right now?',
    help: 'Whatever comes up. Each word draws one layer: the sky, the horizon, the main figure, its companion and the small details of the frame.',
    group: 'Five words that come to mind',
    slot: (n) => `Word ${n}`,
    placeholders: ['moon', 'sea', 'cat', 'tea', 'wind'],
    shuffle: 'Five random words',
    clear: 'Clear',
    go: 'Draw the card',
    need: (n) => `${n} more to go.`,
    notFortune: 'This is an idea, not a prediction.',
    stays: 'The five words stay on this device, and are kept only if you save the card.',
    yourWords: 'Your five words',
    again: 'Change the words',
    autoNote: 'These five words were chosen for you.',
    autoWords: 'Five words chosen for you',
    swap: 'Use my own words',
    reading: 'Reading',
    step: 'A small step today',
    save: 'Save card',
    saved: 'Saved',
    redraw: 'Draw another',
    shareTitle: 'Save as a picture',
    shareTall: 'Tall 9:16',
    sharePost: 'Post 3:4',
    shareWords: 'Print the five words on the picture',
    shareNote: 'The picture holds the card and its reading. Your words are printed only if you tick the box.',
    shareClose: 'Close',
    working: 'Making the picture…',
    shareSaved: 'The picture is saved.',
    shareFailed: 'The picture could not be made. Please try again.',
    ideasTitle: 'Feel like doing something?',
    ideasLead: 'The same five words also turn into a few small things. Pick one that pulls at you, or none.',
    gallery: (n) => `My cards (${n})`,
    galleryTitle: 'My cards',
    galleryLead: 'Saved cards are kept on this device only.',
    galleryEmpty: 'No saved cards yet.',
    openCard: (name) => `Open “${name}”`,
    remove: 'Remove this card',
    back: 'Back to the five words',
    backCard: 'Back to the card',
    cardLabel: (no, name, line) => `Card number ${no}: ${name}. ${line}`,
    how: 'How this card was made',
    howBody: 'The first word sets the sky, the second the horizon, the third is the main figure, the fourth its companion, and the fifth the number and the colour of the frame’s small details. The frame follows the sky: a canopy at dawn, corner brackets by day, a double line at dusk, a star in each corner at night. The main figure always stands on, hangs from or grows out of something, so the horizon or the companion sometimes gives way; the card’s name uses only what is really in the picture. The same five words always give the same card; only “Draw another” changes it. The card knows nothing about you, and nothing about what comes next.',
    pauseTitle: 'A pause first',
    pauseBody: 'Some of these words may mean things are very hard right now. No card here for the moment. If you want to talk to someone, these places are there at any hour.',
    pauseBack: 'Change the words',
    failed: 'The card did not load. Please try again when you are online.',
    fileName: 'murmur-five-word-card',
  },
};
loc('oracle', S);

// the two characters in the hanko; languages without such a pair get the sprout mark
const SEAL = { zh: '心籤', 'zh-CN': '心签', ja: '心札' };
// the app's name on the picture to share (a name, not a string for translators)
const BRAND = { zh: '低語日記', 'zh-CN': '低语日记' };
const MAX_SAVED = 60;
// the date on the card's header: month and day as two-digit numbers in the language's own
// order, set with a point between them (12.09; 09.12 in Spanish)
export const cardDate = (at, lang) => {
  try {
    return new Intl.DateTimeFormat(intlTag(lang), { month: '2-digit', day: '2-digit' })
      .formatToParts(new Date(at))
      .filter((p) => p.type === 'month' || p.type === 'day')
      .map((p) => p.value.replace(/\D/g, '').padStart(2, '0'))
      .join('.');
  } catch (_) {
    return '';
  }
};
const stamp = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

export function createOracleView({ h, getLang, db, openSheet, toast, setCount = () => {} }) {
  const st = { stage: 'input', words: [], card: null, saved: [], busy: false, need: 0, risk: null, soft: null, slots: null, failed: false, fresh: false, picks: [], sharing: false, from: 'input', shareOpen: false, shareWords: false, autoSeed: -1 };
  const lang = () => getLang();
  const L = () => S[lang()] || S.en;

  async function loadSaved() {
    const list = await db.getSetting('oracleCards', []).catch(() => []);
    st.saved = Array.isArray(list) ? list.filter((c) => c && Array.isArray(c.words) && c.words.length === WORDS && c.words.every((w) => typeof w === 'string')).slice(0, MAX_SAVED) : [];
    setCount(st.saved.length);
  }
  const keep = () => {
    setCount(st.saved.length);
    return db.setSetting('oracleCards', st.saved).catch(() => {});
  };
  const sameCard = (a, words, seed) => a.seed === seed && a.words.join('\n') === words.join('\n');
  const isSaved = (card) => st.saved.some((c) => sameCard(c, card.words, card.seed));

  // Everything a card needs: the word lists of its words' languages and the bank of the
  // language the card is drawn in (the app's language for a new card, the stored one for a
  // saved card). If the lists cannot be read, the card is still made from the characters alone.
  async function build(words, seed, { cardLang = lang(), at = Date.now() } = {}) {
    const cl = CARD_LANGS.includes(cardLang) ? cardLang : lang();
    const simp = (s) => (/^zh-CN$/i.test(cl) ? toSimplified(s) : s);
    await loadLexicons(langsFor(words, cl)).catch(() => {});
    let read = null;
    try {
      read = themesFor(words, cl);
    } catch (_) {
      read = null;
    }
    const bank = await loadBank(lexLang(cl));
    const spec = cardSpec(words, { read, seed });
    // the third word is named in the caption only when it passes the stricter reading
    const third = spec.words[2];
    const quote = !st.soft && third && !holdsBack(third) ? third : null;
    const raw = cardText(spec, bank, { quote, marks: QUOTES[lkey(cl)] || QUOTES.en, lang: lexLang(cl) });
    const text = { name: simp(raw.name), line: simp(raw.line), reading: simp(raw.reading), step: simp(raw.step), echo: quote ? raw.echo.split(quote).map(simp).join(quote) : '' };
    // the colophon: the words that may be shown, exactly as written
    const shown = st.soft ? [] : spec.words.filter((w) => w && w !== '·' && !holdsBack(w));
    return { words: spec.words, seed, spec, text, lang: cl, at, date: cardDate(at, cl), shown, seal: SEAL[lkey(cl)] || '' };
  }

  async function open(stage = 'input') {
    await loadSaved();
    st.need = 0;
    st.failed = false;
    st.fresh = false;
    if (stage === 'auto') return drawForMe();
    if (stage === 'gallery') {
      st.thumbs = await thumbs();
      st.stage = 'gallery';
      st.from = 'gallery';
    } else {
      st.stage = st.card && stage !== 'input' ? 'result' : 'input';
      st.from = 'input';
    }
    openSheet(body);
    loadLexicons([lexLang(lang())]).catch(() => {});
    loadBank(lexLang(lang())).catch(() => {});
  }

  // 「直接抽一張」: five words from the hand-picked list, read by the same safety check as typed
  // words, then the usual card. Each draw has its own seed, so the same seed gives the same
  // five words and the next draw gives others. If the card cannot be made, the input opens.
  async function drawForMe() {
    st.autoSeed = newAutoSeed(st.autoSeed);
    const words = autoWords(lang(), st.autoSeed);
    st.soft = null;
    st.risk = null;
    st.from = 'input';
    const ok = words.length === WORDS && !checkRisk(words.join('，')).risk && !words.some((w) => checkRisk(w).risk || holdsBack(w));
    if (ok) {
      st.words = words;
      await show(words, 0, () => openSheet(body), { auto: true });
      if (!st.failed) return;
    }
    st.card = null;
    st.stage = 'input';
    openSheet(body);
  }

  async function shuffle() {
    try {
      await loadLexicons([lexLang(lang())]);
    } catch (_) {
      return;
    }
    const words = offerWords(lang(), WORDS, `${Date.now()}-${Math.random()}`);
    st.words = words;
    st.need = 0;
    if (st.slots) st.slots.set(words);
    const status = document.getElementById('oc-status');
    if (status) status.textContent = '';
  }
  function clear() {
    st.words = [];
    st.need = 0;
    if (st.slots) {
      st.slots.set([], { shake: false });
      st.slots.focus();
    }
    const status = document.getElementById('oc-status');
    if (status) status.textContent = '';
  }

  async function ideasFor(card) {
    try {
      await prepare(card.words, lang());
      return recommend({ words: card.words, lang: lang(), round: card.seed, n: 4 }).picks;
    } catch (_) {
      return [];
    }
  }

  async function show(words, seed, rerender, { reveal = true, auto = false } = {}) {
    st.busy = true;
    st.failed = false;
    try {
      const card = await build(words, seed);
      if (auto) card.auto = true;
      st.card = card;
      st.shareOpen = false;
      st.shareWords = false;
      st.picks = [];
      st.ideasOpen = false;
      st.stage = 'result';
      st.fresh = reveal;
      st.busy = false;
      rerender();
      const sheet = document.getElementById('sheet');
      if (sheet) sheet.scrollTop = 0;
      // the ideas arrive under the card without holding it up
      ideasFor(card).then((picks) => {
        if (st.card !== card || !picks.length) return;
        st.picks = picks;
        const slot = document.getElementById('oc-ideas');
        if (slot && st.stage === 'result') slot.replaceChildren(...ideasBlock());
      });
    } catch (_) {
      st.busy = false;
      st.failed = true;
      if (!auto) rerender();
    }
  }

  async function submit(rerender) {
    if (st.busy) return;
    const words = st.slots ? st.slots.values() : st.words.map(cleanWord).filter(Boolean);
    st.words = st.slots ? st.slots.raw() : st.words;
    if (words.length < WORDS) {
      st.need = WORDS - words.length;
      const status = document.getElementById('oc-status');
      if (status) status.textContent = L().need(st.need);
      return;
    }
    // the same safety reading as every other field, on the words together and one by one
    const risk = checkRisk(words.join('，'));
    const each = words.map((w) => checkRisk(w)).find((r) => r.risk);
    if (risk.risk || each) {
      st.risk = risk.risk ? risk : each;
      st.card = null;
      st.stage = 'pause';
      return rerender();
    }
    st.soft = softOnly(risk) ? risk : words.map((w) => checkRisk(w)).find((r) => softOnly(r)) || null;
    st.from = 'input';
    await show(words, 0, rerender);
  }

  function toggleSave(rerender) {
    const c = st.card;
    if (!c) return;
    if (isSaved(c)) st.saved = st.saved.filter((x) => !sameCard(x, c.words, c.seed));
    else st.saved = [{ id: `${Date.now().toString(36)}-${c.seed}`, words: c.words, seed: c.seed, at: c.at || Date.now(), lang: c.lang, ...(c.auto ? { auto: true } : {}) }, ...st.saved].slice(0, MAX_SAVED);
    keep();
    st.fresh = false;
    rerender();
  }

  async function share(tall) {
    const c = st.card;
    if (!c || st.sharing) return;
    st.sharing = true;
    const status = document.getElementById('oc-share-status');
    if (status) status.textContent = L().working;
    try {
      const [{ svgToPng }, { sharePng }] = await Promise.all([import('../langlab/share.js'), import('../postcard.js')]);
      // the person's words go on the picture only when the box is ticked, and only those that may be shown
      const words = st.shareWords && c.shown.length ? c.shown : null;
      const svg = shareSvg(c.spec, { name: c.text.name, line: c.text.line, seal: c.seal, date: c.date, words }, { tall, reading: c.text.reading, readingLabel: L().reading, stepLabel: L().step, step: c.text.step, note: L().notFortune, footer: fmtDate(new Date(c.at || Date.now()), lang()), brand: BRAND[lkey(lang())] || '' });
      const png = await svgToPng(svg, 1080, tall ? 1920 : 1440, { bold: true });
      const res = await sharePng(png, `${L().fileName}-${stamp()}-${tall ? 'story' : 'post'}.png`, '');
      if (res === 'downloaded') toast(L().shareSaved);
    } catch (_) {
      toast(L().shareFailed);
    }
    st.sharing = false;
    if (status) status.textContent = '';
  }

  // ----- pieces -----
  const svgBox = (cls, svg, attrs = {}) => {
    const box = h('div', { class: cls, ...attrs });
    box.innerHTML = svg; // drawn by js/oracle/art.js, which escapes every word it sets
    return box;
  };
  const label = (c) => L().cardLabel(String(c.spec.no).padStart(3, '0'), c.text.name, c.text.line);
  const face = (c, width, { words = true } = {}) => faceSvg(c.spec, { name: c.text.name, line: c.text.line, seal: c.seal, label: label(c), date: c.date, words: words ? c.shown : null }, { width });

  function stage(c) {
    const reveal = st.fresh;
    const moving = reveal && !still();
    const inner = h('div', { class: 'oc-card-inner' }, svgBox('oc-face', face(c, 310)), moving ? svgBox('oc-back', backSvg({ width: 310 }), { 'aria-hidden': 'true' }) : null);
    // the five words gather behind one slip and are pressed like a stamp; only decoration, so
    // hidden from assistive technology (the words are listed above the card)
    const gather = moving
      ? h('div', { class: 'oc-gather', 'aria-hidden': 'true' }, c.words.map((w, i) => h('span', { class: 'oc-gchip', 'data-word': String(i), style: `--i:${i}` }, w)), h('span', { class: 'oc-gslip' }))
      : null;
    const slip = h(
      'div',
      { class: 'oc-slip', 'data-key': 'oc-slip' },
      h('h3', { class: 'oc-slip-label' }, L().reading),
      h('p', { class: 'oc-reading', 'data-key': 'oc-reading' }, c.text.reading),
      h('div', { class: 'oc-step' }, h('h3', { class: 'oc-step-label' }, lineIcon('self', { size: 16 }), L().step), h('p', { 'data-key': 'oc-step' }, c.text.step))
    );
    const wrap = h('div', { class: 'oc-result' + (reveal ? (moving ? ' is-revealing' : ' is-fading') : ''), 'data-key': 'oc-result', 'data-hero': c.spec.hero, 'data-time': c.spec.time, 'data-no': String(c.spec.no), 'data-seed': String(c.seed) }, h('div', { class: 'oc-stage' }, gather, inner), slip, c.text.echo ? h('p', { class: 'oc-echo', 'data-key': 'oc-echo' }, c.text.echo) : null);
    if (reveal) {
      // the choreography runs once; afterwards the page is plain again
      const done = () => wrap.classList.remove('is-revealing', 'is-fading');
      setTimeout(done, moving ? 1400 : 220);
    }
    st.fresh = false;
    return wrap;
  }

  function lookUp(item) {
    const term = ideaTerm(item, lang());
    if (!term) return null;
    // a checked page for this idea (data/ideas/links.json), or no link at all; the address is
    // fixed data and the name in its label is the idea's own, never the person's words
    return dataLink(h, item.links, bareName(term), lang(), { cls: 'slip-out', key: `oc-idea-out-${item.id}` });
  }
  function ideasBlock() {
    if (!st.picks.length) return [];
    const used = new Set();
    // the card and its small step are the thing to read; the ideas wait one tap away
    return [fold(h, { key: 'oc-ideas-open', cls: 'oc-ideas-fold', label: L().ideasTitle, open: !!st.ideasOpen, onToggle: (o) => (st.ideasOpen = o) },
      h('p', { class: 'muted small' }, L().ideasLead),
      h(
        'div',
        { class: 'rec-slips', 'data-key': 'oc-ideas-list' },
        st.picks.map((p) =>
          h(
            'article',
            { class: 'rec-slip', 'data-word': String(p.because[0].index % 5), 'data-idea': p.item.id },
            h('div', { class: 'slip-top' }, lineIcon(CAT_ICON[p.item.cat] || 'small', { size: 18, label: catLabel(p.item.cat, lang()) }), h('h4', {}, ideaTitle(p.item, lang())), lookUp(p.item)),
            h('p', { class: 'slip-why' }, h('span', { class: 'slip-dot', 'aria-hidden': 'true' }), ideaReason(p, lang(), used))
          )
        )
      )
    )];
  }

  // ----- screens -----
  function inputView(rerender) {
    st.slots = wordSlots(h, {
      values: st.words,
      count: WORDS,
      text: { group: L().group, slot: L().slot, placeholders: L().placeholders },
      onChange: (raw) => (st.words = raw),
      onEnter: () => submit(rerender),
    });
    st.slots.el.classList.add('oc-slots');
    return [
      h('h2', {}, L().title),
      h('p', { class: 'ideas-prompt' }, L().prompt),
      h('p', { class: 'muted small' }, L().help),
      st.slots.el,
      h('p', { class: 'small ideas-status', id: 'oc-status', role: 'status' }, st.failed ? L().failed : st.need ? L().need(st.need) : ''),
      h(
        'div',
        { class: 'ideas-actions oc-input-actions' },
        h('button', { type: 'button', class: 'btn oc-shuffle', 'data-key': 'oc-shuffle', onclick: shuffle }, icon('dice', { size: 18 }), h('span', {}, L().shuffle)),
        h('button', { type: 'button', class: 'btn oc-clear', 'data-key': 'oc-clear', onclick: clear }, L().clear)
      ),
      h('button', { type: 'button', class: 'btn primary oc-go-btn', 'data-key': 'oc-go', onclick: () => submit(rerender) }, L().go, ' →'),
      h('p', { class: 'small oc-not', 'data-key': 'oc-not' }, L().notFortune),
      h('p', { class: 'muted small ideas-stays' }, icon('lock', { size: 14 }), L().stays),
      st.saved.length ? h('button', { type: 'button', class: 'link oc-link', 'data-key': 'oc-gallery-open', onclick: () => openGallery(rerender) }, L().gallery(st.saved.length)) : null,
    ];
  }

  function resultView(rerender) {
    const c = st.card;
    const on = isSaved(c);
    return [
      h('h2', {}, L().title),
      h(
        'div',
        { class: 'ideas-receipt' },
        h('ul', { class: 'ideas-chips', 'aria-label': c.auto ? L().autoWords : L().yourWords }, c.words.map((w, i) => h('li', { class: 'ideas-chip', 'data-word': String(i % 5) }, w))),
        st.from === 'gallery'
          ? h('button', { type: 'button', class: 'link', 'data-key': 'oc-back-gallery', onclick: () => openGallery(rerender) }, L().galleryTitle)
          : c.auto
            ? h('button', { type: 'button', class: 'link', 'data-key': 'oc-swap', onclick: () => ((st.words = c.words.slice()), (st.stage = 'input'), rerender()) }, L().swap)
            : h('button', { type: 'button', class: 'link', 'data-key': 'oc-again', onclick: () => ((st.stage = 'input'), rerender()) }, L().again)
      ),
      // drawn for the person: say so plainly
      c.auto ? h('p', { class: 'muted small oc-auto-note', 'data-key': 'oc-auto-note' }, L().autoNote) : null,
      st.soft ? softLine(h, lang(), st.soft) : null,
      stage(c),
      h('p', { class: 'small oc-not', 'data-key': 'oc-not' }, L().notFortune),
      h(
        'div',
        { class: 'oc-actions' },
        h('button', { type: 'button', class: 'btn primary oc-save', 'data-key': 'oc-save', 'aria-pressed': on ? 'true' : 'false', onclick: () => toggleSave(rerender) }, on ? L().saved : L().save),
        h('button', { type: 'button', class: 'btn oc-redraw', 'data-key': 'oc-redraw', onclick: () => show(c.words, c.seed + 1, rerender, { auto: !!c.auto }) }, L().redraw)
      ),
      // one quiet action for the picture; the two sizes and the words' box open under it
      h('button', { type: 'button', class: 'link oc-share-open', 'data-key': 'oc-share-open', 'aria-expanded': st.shareOpen ? 'true' : 'false', 'aria-controls': 'oc-share-panel', onclick: () => ((st.shareOpen = !st.shareOpen), rerender()) }, L().shareTitle),
      st.shareOpen
        ? h(
            'div',
            { class: 'oc-share', id: 'oc-share-panel', role: 'group', 'aria-label': L().shareTitle },
            h('button', { type: 'button', class: 'btn oc-share-btn', 'data-key': 'oc-share-tall', onclick: () => share(true) }, L().shareTall),
            h('button', { type: 'button', class: 'btn oc-share-btn', 'data-key': 'oc-share-post', onclick: () => share(false) }, L().sharePost),
            c.shown.length ? h('label', { class: 'toggle oc-share-words' }, h('input', { type: 'checkbox', 'data-key': 'oc-share-words', checked: st.shareWords, onchange: (e) => (st.shareWords = e.target.checked) }), h('span', {}, L().shareWords)) : null,
            h('p', { class: 'muted small oc-share-note' }, L().shareNote)
          )
        : null,
      h('p', { class: 'small ideas-status', id: 'oc-share-status', role: 'status' }),
      h('div', { id: 'oc-ideas', class: 'oc-ideas' }, ideasBlock()),
      h('details', { class: 'mini-more oc-how', 'data-key': 'oc-how' }, h('summary', {}, L().how), h('p', {}, L().howBody)),
      st.saved.length && st.from !== 'gallery' ? h('button', { type: 'button', class: 'link oc-link', 'data-key': 'oc-gallery-open', onclick: () => openGallery(rerender) }, L().gallery(st.saved.length)) : null,
    ];
  }

  async function thumbs() {
    const out = [];
    for (const s of st.saved) {
      try {
        const card = await build(s.words, s.seed, { cardLang: s.lang, at: s.at });
        if (s.auto === true) card.auto = true;
        out.push({ saved: s, card });
      } catch (_) {
        /* a card that cannot be drawn now is left out of the grid, not deleted */
      }
    }
    return out;
  }
  async function openGallery(rerender) {
    st.thumbs = await thumbs();
    st.stage = 'gallery';
    st.fresh = false;
    rerender();
  }
  function galleryView(rerender) {
    const list = st.thumbs || [];
    return [
      h('h2', {}, L().galleryTitle),
      h('p', { class: 'muted small' }, L().galleryLead),
      list.length
        ? h(
            'ul',
            { class: 'oc-gallery', 'data-key': 'oc-gallery' },
            list.map(({ saved, card }) =>
              h(
                'li',
                {},
                h('button', { type: 'button', class: 'oc-thumb', 'data-key': `oc-thumb-${saved.id}`, title: L().openCard(card.text.name), onclick: () => {
                  st.card = card;
                  st.picks = [];
                  st.shareOpen = false;
                  st.shareWords = false;
                  st.from = 'gallery';
                  st.stage = 'result';
                  st.fresh = false;
                  rerender();
                  ideasFor(card).then((picks) => {
                    if (st.card !== card) return;
                    st.picks = picks;
                    const slot = document.getElementById('oc-ideas');
                    if (slot) slot.replaceChildren(...ideasBlock());
                  });
                } }, svgBox('oc-thumb-face', face(card, 155, { words: false }))),
                h('span', { class: 'muted small oc-thumb-date' }, fmtDate(saved.at, lang(), { month: 'short', day: 'numeric' })),
                h('button', { type: 'button', class: 'link small oc-thumb-remove', 'data-key': `oc-remove-${saved.id}`, onclick: async () => {
                  st.saved = st.saved.filter((x) => x !== saved);
                  keep();
                  st.thumbs = list.filter((x) => x.saved !== saved);
                  rerender();
                } }, L().remove)
              )
            )
          )
        : h('p', { class: 'empty', 'data-key': 'oc-gallery-empty' }, L().galleryEmpty),
      h('div', { class: 'ideas-actions' }, h('button', { type: 'button', class: 'btn', 'data-key': 'oc-back', onclick: () => ((st.stage = 'input'), (st.from = 'input'), rerender()) }, L().back)),
    ];
  }

  function pauseView(rerender) {
    return [
      h('h2', {}, L().pauseTitle),
      h('p', { 'data-key': 'oc-pause' }, L().pauseBody),
      helpList(h, lang(), st.risk),
      h('div', { class: 'ideas-actions' }, h('button', { type: 'button', class: 'btn', 'data-key': 'oc-pause-back', onclick: () => ((st.stage = 'input'), (st.risk = null), rerender()) }, L().pauseBack)),
    ];
  }

  function body(rerender) {
    const view = st.stage === 'result' && st.card ? resultView : st.stage === 'gallery' ? galleryView : st.stage === 'pause' ? pauseView : inputView;
    return h('div', { class: 'ideas oracle', 'data-stage': st.stage, 'data-testid': 'oracle' }, view(rerender));
  }

  return { open };
}
