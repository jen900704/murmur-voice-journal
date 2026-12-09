// 三個詞，抽一張小靈感 (2026-12-08): type or shuffle three to five free-association words and
// get six small things to do or enjoy, each with the word it came from. Opens as a sheet from
// 換角度. The words stay on this device, are never saved, and never go into a link; journal
// text is not used. The words pass the same safety check as every other field: a match shows
// help lines and no ideas.
//
// This file is only the screen. The parts under it are reusable on their own:
//   js/inspire/words.js        words to themes (themesFor), the lexicon, words to offer
//   js/inspire/word-input.js   the slip-shaped word fields
//   js/inspire/recommend.js    themes to a diverse, explained list of ideas
import { loc, lkey, fmtList } from '../locale.js';
import { checkRisk, softOnly, softLine, helpList } from '../safety.js';
import { lineIcon, icon } from '../icons.js';
import { outLink, outLabel, wikiSearchUrl, bareName } from '../links.js';
import { loadLexicons, lexLang, offerWords, themeLabel, MIN_WORDS, MAX_WORDS } from './words.js';
import { prepare, recommend, ideaTitle, ideaTerm, catLabel, loadIdeas, ideaById } from './recommend.js';
import { wordSlots } from './word-input.js';

const S = {
  'zh-TW': {
    entryTitle: '三個詞，抽一張小靈感',
    entrySub: '輸入或隨機搖出三個詞，看看今天適合做什麼',
    title: '三個詞，抽一張小靈感',
    prompt: '腦海裡浮現哪三個詞？',
    help: '想到什麼就寫什麼，名詞、心情、顏色都可以。',
    group: '三到五個聯想到的詞',
    slot: (n) => `第 ${n} 個詞`,
    placeholders: ['海', '貓', '雨', '麵包', '火車'],
    shuffle: '隨機三個詞',
    go: '看看靈感',
    add: '再加一個詞',
    need: (n) => `再給我 ${n} 個詞就可以了。`,
    stays: '這些詞只留在這台裝置上，不會存下來，也不會放進任何連結。',
    loading: '正在翻紙條……',
    failed: '靈感清單沒有載入成功，請連上網路後再試一次。',
    yourWords: '你的詞',
    again: '重新抽詞',
    more: '再推薦一次',
    note: '這是靈感，不是處方。挑一個有感覺的就好，都不做也可以。',
    linkNote: '有連結記號的項目會開維基百科，只帶那個項目的名稱。',
    becauseOne: (word, theme) => `因為「${word}」：想到${theme}`,
    becauseName: (word) => `因為「${word}」：名字裡就有它`,
    becauseMany: (words) => `把${words}連在一起`,
    becauseNew: (word, theme) => `「${word}」是我不認識的詞，先隨機指向${theme}`,
    newNote: (words) => `${words}我還不認識，所以先各給一個隨機的方向。換個說法會更準。`,
    save: '存起來',
    saved: '已存下',
    savedTitle: '存下的靈感',
    savedOpen: (n) => `存下的靈感（${n}）`,
    savedEmpty: '還沒有存下的靈感。',
    remove: '移除',
    back: '回到三個詞',
    pauseTitle: '先停一下',
    pauseBody: '你寫的詞裡，有些可能代表你現在很辛苦。這裡先不抽靈感。如果想找人說話，這些地方隨時都在。',
    pauseBack: '回去改詞',
    gentle: '也可以看看溫柔的作品推薦',
  },
  en: {
    entryTitle: 'Three words, one small idea',
    entrySub: 'Type or shuffle three words and see what might suit today',
    title: 'Three words, one small idea',
    prompt: 'Which three words come to mind?',
    help: 'Whatever comes up: a thing, a mood, a colour.',
    group: 'Three to five words that come to mind',
    slot: (n) => `Word ${n}`,
    placeholders: ['sea', 'cat', 'rain', 'bread', 'train'],
    shuffle: 'Three random words',
    go: 'See ideas',
    add: 'Add one more word',
    need: (n) => `${n} more will do.`,
    stays: 'These words stay on this device. They are not saved and never go into a link.',
    loading: 'Turning over the slips…',
    failed: 'The ideas did not load. Please try again when you are online.',
    yourWords: 'Your words',
    again: 'Change the words',
    more: 'More ideas',
    note: 'These are ideas, not a prescription. Pick one that pulls at you, or none.',
    linkNote: 'An idea with an arrow opens Wikipedia, with only that idea\'s name.',
    becauseOne: (word, theme) => `Because of “${word}”: ${theme}`,
    becauseName: (word) => `Because of “${word}”: it is in the name`,
    becauseMany: (words) => `Joins ${words}`,
    becauseNew: (word, theme) => `“${word}” is new to me, so I pointed it at ${theme}`,
    newNote: (words) => `${words} is new to me, so it got a direction at random. Another word for it would be closer.`,
    save: 'Save',
    saved: 'Saved',
    savedTitle: 'Saved ideas',
    savedOpen: (n) => `Saved ideas (${n})`,
    savedEmpty: 'No saved ideas yet.',
    remove: 'Remove',
    back: 'Back to the three words',
    pauseTitle: 'A pause first',
    pauseBody: 'Some of these words may mean things are very hard right now. No ideas here for the moment. If you want to talk to someone, these places are there at any hour.',
    pauseBack: 'Change the words',
    gentle: 'Or look at the gentle recommendations',
  },
};
loc('ideas', S);

// how each language quotes a word (punctuation only, so it is not a string for translators)
export const QUOTES = { zh: ['「', '」'], 'zh-CN': ['“', '”'], ja: ['「', '」'], en: ['“', '”'], es: ['«', '»'] };
const quoteWords = (words, lang) => fmtList(words.map((w) => { const [a, b] = QUOTES[lkey(lang)] || QUOTES.en; return a + w + b; }), lang);
// Why an idea was picked, in words: which of the person's words, through which theme. Shared
// with the five-word card (js/oracle/), which lists a few ideas under its reading.
export function ideaReason(pick, lang) {
  const T = S[lang] || S.en;
  const b = pick.because;
  const first = b[0];
  if (b.length > 1) return T.becauseMany(quoteWords(b.map((x) => x.word), lang));
  if (first.how === 'new') return T.becauseNew(first.word, themeLabel(first.theme, lang));
  // the theme is named unless it would only repeat the word ("sea" to "the sea")
  const label = first.theme ? themeLabel(first.theme, lang) : '';
  if (!label || label.toLowerCase().includes(first.word)) return first.direct ? T.becauseName(first.word) : T.becauseOne(first.word, label);
  return T.becauseOne(first.word, label);
}
// the mark for each kind of idea, from the line-icon family
export const CAT_ICON = { music: 'note', craft: 'scissors', cook: 'cup', learn: 'fit', outing: 'trail', move: 'trail', play: 'play', read: 'gentle', watch: 'eye', nature: 'self', write: 'gentle', social: 'heart', care: 'heart', home: 'house', sense: 'house', look: 'eye', tech: 'small', animal: 'paw' };

// Three paper slips for the entry card: flat, jade outlines, one marigold sparkle. No Mumu
// here: 換角度's own scene already has one.
const SLIPS_ART =
  '<svg viewBox="0 0 92 64" width="92" height="64" aria-hidden="true" focusable="false">' +
  '<g fill="none" stroke="var(--jade-line)" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round">' +
  '<path fill="var(--surface)" transform="rotate(-9 26 58)" d="M14 58V16a6 6 0 0 1 6-6h12a6 6 0 0 1 6 6v42z"/>' +
  '<path fill="var(--pink-soft)" transform="rotate(9 66 58)" d="M54 58V16a6 6 0 0 1 6-6h12a6 6 0 0 1 6 6v42z"/>' +
  '<path fill="var(--jade-soft)" d="M33 60V12a6 6 0 0 1 6-6h14a6 6 0 0 1 6 6v48z"/>' +
  '<path d="M41 28h10M41 36h10M41 44h6"/></g>' +
  '<circle cx="46" cy="14" r="2" fill="var(--surface)" stroke="var(--jade-line)" stroke-width="1.5"/>' +
  '<path fill="var(--marigold)" d="M82 6l1.6 4.4L88 12l-4.4 1.6L82 18l-1.6-4.4L76 12l4.4-1.6z"/></svg>';

export function createIdeas({ h, getLang, db, openSheet, closeSheet, toast, openGentle = null }) {
  const st = { stage: 'input', words: [], count: MIN_WORDS, round: 0, shown: [], result: null, saved: [], busy: false, need: 0, risk: null, soft: null, slots: null, failed: false };
  const L = () => S[getLang()] || S.en;
  const lang = () => getLang();

  async function loadSaved() {
    const ids = await db.getSetting('ideasSaved', []).catch(() => []);
    st.saved = Array.isArray(ids) ? ids.filter((x) => typeof x === 'string') : [];
  }
  const keep = () => db.setSetting('ideasSaved', st.saved).catch(() => {});

  async function open() {
    st.stage = 'input';
    st.need = 0;
    st.failed = false;
    await loadSaved();
    openSheet(body);
    // the word list for shuffling and the ideas, fetched once the sheet is up
    Promise.all([loadLexicons([lexLang(lang())]), loadIdeas()]).catch(() => {});
  }

  function entryCard() {
    const art = h('span', { class: 'ideas-entry-art', 'aria-hidden': 'true' });
    art.innerHTML = SLIPS_ART;
    return h('button', { type: 'button', class: 'ideas-entry', 'data-testid': 'lens-tile-ideas', 'data-key': 'lens-tile-ideas', onclick: open }, h('span', { class: 'ideas-entry-text' }, h('strong', {}, L().entryTitle), h('span', { class: 'muted small' }, L().entrySub)), art);
  }

  async function shuffle(rerender) {
    try {
      await loadLexicons([lexLang(lang())]);
    } catch (_) {
      st.failed = true;
      return rerender();
    }
    const n = st.slots ? st.slots.count() : MIN_WORDS;
    const words = offerWords(lang(), n, `${Date.now()}-${Math.random()}`);
    st.words = words;
    st.need = 0;
    if (st.slots) st.slots.set(words);
    const status = document.getElementById('ideas-status');
    if (status) status.textContent = '';
  }

  async function submit(rerender) {
    if (st.busy) return;
    const words = st.slots ? st.slots.values() : st.words;
    st.words = st.slots ? st.slots.raw() : st.words;
    if (words.length < MIN_WORDS) {
      st.need = MIN_WORDS - words.length;
      const status = document.getElementById('ideas-status');
      if (status) status.textContent = L().need(st.need);
      return;
    }
    // the same safety reading as every other field, on the words together and one by one
    const risk = checkRisk(words.join('，'));
    const each = words.map((w) => checkRisk(w)).find((r) => r.risk);
    if (risk.risk || each) {
      st.risk = risk.risk ? risk : each;
      st.stage = 'pause';
      return rerender();
    }
    st.soft = softOnly(risk) ? risk : null;
    st.busy = true;
    st.failed = false;
    rerender();
    try {
      await prepare(words, lang());
      st.round = 0;
      st.shown = [];
      st.result = recommend({ words, lang: lang(), round: 0 });
      st.shown.push(...st.result.picks.map((p) => p.item.id));
      st.stage = 'results';
      st.fresh = true;
    } catch (_) {
      st.failed = true;
    }
    st.busy = false;
    rerender();
  }

  function more(rerender) {
    const words = st.result.words.map((w) => w.word);
    st.round++;
    let next = recommend({ words, lang: lang(), round: st.round, exclude: st.shown });
    if (next.picks.length < 3) {
      // every idea for these words has been shown: start over from the top
      st.shown = [];
      next = recommend({ words, lang: lang(), round: st.round });
    }
    st.result = next;
    st.shown.push(...next.picks.map((p) => p.item.id));
    st.fresh = true;
    rerender();
  }

  async function openSaved(rerender) {
    // the saved list shows names, so the ideas have to be loaded first
    try {
      await loadIdeas();
    } catch (_) {
      return toast(L().failed);
    }
    st.stage = 'saved';
    rerender();
  }

  function toggleSave(id, rerender) {
    st.saved = st.saved.includes(id) ? st.saved.filter((x) => x !== id) : [...st.saved, id];
    keep();
    rerender();
  }

  const quoteList = (words) => quoteWords(words, lang());

  const reason = (pick) => ideaReason(pick, lang());

  function lookUp(item) {
    const term = ideaTerm(item, lang());
    if (!term) return null;
    const name = bareName(term);
    // the link is made from the idea's own name only, never from the person's words
    return outLink(h, { href: wikiSearchUrl(name, lang()), label: outLabel(lang()).wiki(name), cls: 'slip-out', key: `idea-out-${item.id}` });
  }

  function slip(pick, i, rerender) {
    const { item } = pick;
    const on = st.saved.includes(item.id);
    return h(
      'article',
      { class: 'rec-slip' + (st.fresh ? ' is-new' : ''), 'data-word': String(pick.because[0].index % 5), 'data-idea': item.id, style: `--i:${i}` },
      h('div', { class: 'slip-top' }, lineIcon(CAT_ICON[item.cat] || 'small', { size: 18, label: catLabel(item.cat, lang()) }), h('h3', {}, ideaTitle(item, lang())), lookUp(item)),
      h('p', { class: 'slip-why' }, h('span', { class: 'slip-dot', 'aria-hidden': 'true' }), reason(pick)),
      h('button', { type: 'button', class: 'link slip-save', 'aria-pressed': on ? 'true' : 'false', 'data-key': `idea-save-${item.id}`, onclick: () => toggleSave(item.id, rerender) }, on ? L().saved : L().save)
    );
  }

  function inputView(rerender) {
    st.slots = wordSlots(h, {
      values: st.words,
      count: Math.max(st.count, st.words.filter((w) => String(w || '').trim()).length),
      text: { group: L().group, slot: L().slot, placeholders: L().placeholders },
      onChange: (raw) => (st.words = raw),
      onEnter: () => submit(rerender),
    });
    st.count = st.slots.count();
    const addBtn = h('button', { type: 'button', class: 'link ideas-add', 'data-key': 'ideas-add', onclick: () => {
      st.slots.add();
      st.count = st.slots.count();
      if (st.count >= MAX_WORDS) addBtn.hidden = true;
    } }, L().add);
    addBtn.hidden = st.count >= MAX_WORDS;
    const dice = icon('dice', { size: 18 });
    return [
      h('h2', {}, L().title),
      h('p', { class: 'ideas-prompt' }, L().prompt),
      h('p', { class: 'muted small' }, L().help),
      st.slots.el,
      addBtn,
      h('p', { class: 'small ideas-status', id: 'ideas-status', role: 'status' }, st.busy ? L().loading : st.failed ? L().failed : st.need ? L().need(st.need) : ''),
      h('div', { class: 'ideas-actions' }, h('button', { type: 'button', class: 'btn ideas-shuffle', 'data-key': 'ideas-shuffle', onclick: () => shuffle(rerender) }, dice, h('span', {}, L().shuffle)), h('button', { type: 'button', class: 'btn primary ideas-go', 'data-key': 'ideas-go', disabled: st.busy ? '' : null, onclick: () => submit(rerender) }, L().go, ' →')),
      h('p', { class: 'muted small ideas-stays' }, icon('lock', { size: 14 }), L().stays),
      h(
        'div',
        { class: 'ideas-links' },
        st.saved.length ? h('button', { type: 'button', class: 'link', 'data-key': 'ideas-saved-open', onclick: () => openSaved(rerender) }, L().savedOpen(st.saved.length)) : null,
        openGentle ? h('button', { type: 'button', class: 'link', 'data-key': 'ideas-gentle', onclick: () => openGentle() }, L().gentle) : null
      ),
    ];
  }

  function resultsView(rerender) {
    const r = st.result;
    const fresh = r.words.filter((w) => w.how === 'new').map((w) => w.word);
    const out = [
      h('h2', {}, L().title),
      h(
        'div',
        { class: 'ideas-receipt' },
        h('ul', { class: 'ideas-chips', 'aria-label': L().yourWords }, r.words.map((w, i) => h('li', { class: 'ideas-chip', 'data-word': String(i % 5) }, w.word))),
        h('button', { type: 'button', class: 'link', 'data-key': 'ideas-again', onclick: () => ((st.stage = 'input'), rerender()) }, L().again)
      ),
      fresh.length ? h('p', { class: 'muted small', 'data-key': 'ideas-new-note' }, L().newNote(quoteList(fresh))) : null,
      st.soft ? softLine(h, lang(), st.soft) : null,
      h('div', { class: 'rec-slips', 'data-round': String(st.round) }, r.picks.map((p, i) => slip(p, i, rerender))),
      h('div', { class: 'ideas-actions' }, h('button', { type: 'button', class: 'btn primary', 'data-key': 'ideas-more', onclick: () => more(rerender) }, L().more)),
      h('p', { class: 'small ideas-note' }, L().note),
      h('p', { class: 'muted small' }, L().linkNote, ' ', L().stays),
      st.saved.length ? h('button', { type: 'button', class: 'link', 'data-key': 'ideas-saved-open', onclick: () => openSaved(rerender) }, L().savedOpen(st.saved.length)) : null,
    ];
    st.fresh = false;
    return out;
  }

  function savedView(rerender) {
    const items = st.saved.map((id) => ideaById(id)).filter(Boolean);
    return [
      h('h2', {}, L().savedTitle),
      items.length
        ? h(
            'div',
            { class: 'rec-slips' },
            items.map((item) =>
              h(
                'article',
                { class: 'rec-slip', 'data-word': '0', 'data-idea': item.id },
                h('div', { class: 'slip-top' }, lineIcon(CAT_ICON[item.cat] || 'small', { size: 18, label: catLabel(item.cat, lang()) }), h('h3', {}, ideaTitle(item, lang())), lookUp(item)),
                h('button', { type: 'button', class: 'link slip-save', 'data-key': `idea-remove-${item.id}`, onclick: () => toggleSave(item.id, rerender) }, L().remove)
              )
            )
          )
        : h('p', { class: 'empty' }, L().savedEmpty),
      h('p', { class: 'small ideas-note' }, L().note),
      h('div', { class: 'ideas-actions' }, h('button', { type: 'button', class: 'btn', 'data-key': 'ideas-back', onclick: () => ((st.stage = st.result ? 'results' : 'input'), rerender()) }, L().back)),
    ];
  }

  function pauseView(rerender) {
    return [
      h('h2', {}, L().pauseTitle),
      h('p', {}, L().pauseBody),
      helpList(h, lang(), st.risk),
      h('div', { class: 'ideas-actions' }, h('button', { type: 'button', class: 'btn', 'data-key': 'ideas-pause-back', onclick: () => ((st.stage = 'input'), (st.risk = null), rerender()) }, L().pauseBack)),
    ];
  }

  function body(rerender) {
    const view = st.stage === 'results' && st.result ? resultsView : st.stage === 'saved' ? savedView : st.stage === 'pause' ? pauseView : inputView;
    return h('div', { class: 'ideas', 'data-stage': st.stage, 'data-testid': 'ideas' }, view(rerender));
  }

  return { open, entryCard };
}
