// Next-step tools: the quiz, the card draw and the five short paths (docs/design-modes.md,
// section 2). Drawn inside the 換角度 tab as its `paths` stage; js/lens-view.js loads this file
// on first use and hands it what it needs, so it imports no storage and no model code.
//   every free-text field goes through the lens's risk pause (ctx.guard) before the next step
//   the person's words are quoted under a label, never built into a sentence
//   nothing here is sent anywhere; a finished path is saved only when the person presses save
import { lkey, loc, pick, pickS, marks } from '../locale.js';
import { checkRisk, softOnly, softLine } from '../safety.js';
import { mascot } from '../mascot.js';
import { play } from '../motion.js';
import { PATHS, pathById, nextOf, freeText, NEXT_LABELS } from './index.js';
import { DESTS, destById, WANTS, ACT_KINDS, QUIZ_TEXT, HELD_TEXT, suggest, wantOrder, lookBackHeld, lastLowMoodAt } from './quiz.js';
import { CARDS, CARD_TEXT, cardSvg, cardFaceSvg, cardBackSvg, drawCard, deckFor } from './cards.js';
import { VALUE_CARDS, valueById, PILES, FITS } from './values.js';
import { listPaths, savePath, deletePath } from './store.js';
import { ensureCss } from './entry.js';

const TEXT = {
  zh: {
    back: '上一步',
    next: '下一步',
    skip: '跳過這題',
    finish: '看整理',
    stepOf: (i, n) => `第 ${i} 步，共 ${n} 步`,
    minutes: (n) => `約 ${n} 分鐘`,
    wrote: '這次寫下的',
    nextStep: '接下來的一步',
    noNext: '這次沒有寫下一步，也可以。',
    borrows: '這個做法借用了什麼',
    limit: '它做不到什麼',
    save: '存到這個裝置',
    saved: '存好了。',
    savedLine: '已經存在這台裝置上。',
    saveFailed: '沒有存成功，請再試一次。',
    end: '不存，結束',
    done: '回到下一步',
    handTitle: '還想接著做什麼？',
    toLens: '用換角度看這件事',
    toMap: '打開我身邊有什麼',
    stays: '寫的內容只留在這台裝置上，不會傳給 AI。',
    savedList: '存下的路',
    savedCount: (n) => `${n} 個`,
    none: '還沒有存下任何一條路。',
    del: '刪除',
    delConfirm: '要刪除這一筆嗎？',
    check: '上次寫下的一步：',
    answers: { tried: '試了', notYet: '還沒', notForMe: '不適合我' },
    thanks: { tried: '記下來了。', notYet: '沒關係，記下來了。', notForMe: '知道了，不適合也很常見。' },
    add: '再加一個',
    pile: (i, n) => `第 ${i} 張，共 ${n} 張`,
    topNote: '最多三個。',
    stoppedTitle: '先停在這裡',
    stoppedBody: '剛才寫到比較重的內容。回頭看先收起來，寫下的東西沒有被刪掉，也沒有存起來。',
    heldTitle: '回頭看先收著',
    bedtime: '到「今天」做睡前的放鬆',
    piles: '排出來的',
    allPaths: '全部的路',
    loadFailed: '這一頁沒有載入成功，請再試一次。',
    chapterLine: '這段日子的章節',
    optional: '可不填',
  },
  en: {
    back: 'Back',
    next: 'Next',
    skip: 'Skip this one',
    finish: 'See it together',
    stepOf: (i, n) => `Step ${i} of ${n}`,
    minutes: (n) => `About ${n} minutes`,
    wrote: 'What you wrote',
    nextStep: 'One next step',
    noNext: 'No next step was written this time. That is fine too.',
    borrows: 'What this borrows from',
    limit: 'What it cannot do',
    save: 'Save on this device',
    saved: 'Saved.',
    savedLine: 'Saved on this device.',
    saveFailed: 'That could not be saved. Please try again.',
    end: 'Finish without saving',
    done: 'Back to next steps',
    handTitle: 'Something to do next?',
    toLens: 'Look at this through another angle',
    toMap: 'Open who and what is around me',
    stays: 'What you write stays on this device and is never sent to AI.',
    savedList: 'Saved paths',
    savedCount: (n) => `${n}`,
    none: 'No path has been saved yet.',
    del: 'Delete',
    delConfirm: 'Delete this one?',
    check: 'The step you wrote last time:',
    answers: { tried: 'Tried it', notYet: 'Not yet', notForMe: 'Not for me' },
    thanks: { tried: 'Noted.', notYet: 'No problem. Noted.', notForMe: 'Got it. Not fitting is common.' },
    add: 'Add one more',
    pile: (i, n) => `Card ${i} of ${n}`,
    topNote: 'Three at most.',
    stoppedTitle: 'Stopping here for now',
    stoppedBody: 'Something heavy came up just now. Looking back is put away. What you wrote was not deleted and was not saved.',
    heldTitle: 'Looking back is put away',
    bedtime: 'Go to Today for the bedtime wind-down',
    piles: 'The sort',
    allPaths: 'All paths',
    loadFailed: 'This page did not load. Please try again.',
    chapterLine: 'The chapters of this time',
    optional: 'optional',
  },
};

loc('paths.view', TEXT);

const HALF_DAY = 12 * 3600 * 1000;

export function createPathsView(ctx) {
  const { h, add, getLang, rerender, toast, db } = ctx;
  ensureCss();
  const lk = () => lkey(getLang());
  const T = () => TEXT[lk()];
  const Q = () => QUIZ_TEXT[lk()];
  const CT = () => CARD_TEXT[lk()];
  const tx = (o) => (o ? o[lk()] : '');
  const destName = (d) => pick(d, getLang());
  const destLine = (d) => pickS(d, 'line', getLang());

  const ps = {
    screen: 'home', // home, kind, result, cards, optin, step, branch, done, saved, stopped
    want: null,
    kind: null,
    pathId: null,
    i: 0,
    a: {},
    sub: 0, // which value card the sort is on
    ended: 'done',
    savedId: null,
    saving: false,
    soft: false,
    card: null,
    faceUp: false,
    fresh: false,
    records: [],
    lowMoodAt: 0,
    riskAt: 0,
    loaded: false,
  };

  async function load() {
    if (ps.loaded) return;
    ps.loaded = true;
    const [entries, riskAt, records] = await Promise.all([db.listEntries().catch(() => []), db.getSetting('policyRiskAt', 0).catch(() => 0), listPaths(db).catch(() => [])]);
    ps.lowMoodAt = lastLowMoodAt(entries);
    ps.riskAt = Math.max(ps.riskAt, Number.isFinite(riskAt) ? riskAt : 0);
    ps.records = records;
    rerender();
  }

  const held = () => lookBackHeld({ now: Date.now(), lowMoodAt: ps.lowMoodAt, riskAt: ps.riskAt });
  // quiet mode: after a low rating or a risk pause the cards are the sensory ones, with no flip
  const quiet = () => ['low', 'risk'].includes(held());

  function show(screen) {
    ps.screen = screen;
    rerender();
    window.scrollTo(0, 0);
    const hd = document.querySelector('.paths h2');
    if (hd) {
      hd.setAttribute('tabindex', '-1');
      hd.focus({ preventScroll: true });
    }
  }

  function clearPath() {
    ps.pathId = null;
    ps.i = 0;
    ps.sub = 0;
    ps.a = {};
    ps.ended = 'done';
    ps.savedId = null;
    ps.saving = false;
    ps.soft = false;
  }

  // The risk pause is the lens's own (js/lens-view.js `guard`): help lines first, nothing
  // deleted, and the person can go on. A pause is also noted with its time, because Looking
  // back is held for a while after one.
  function guardText(texts, cont) {
    const text = texts.join('\n');
    if (!text.trim()) return cont();
    const found = checkRisk(text);
    if (softOnly(found)) ps.soft = true;
    const after = () => {
      if (ps.pathId === 'lookback') return show('stopped');
      cont();
    };
    if (ctx.guard(text, after)) return cont();
    ps.riskAt = Date.now();
    db.setSetting('policyRiskAt', ps.riskAt).catch(() => {});
  }

  function openDest(id) {
    const d = destById(id);
    if (!d) return;
    if (d.kind === 'path') return startPath(id);
    if (id === 'cards') {
      ps.card = null;
      ps.faceUp = false;
      return show('cards');
    }
    if (id === 'lens') return ctx.toLens('');
    if (id === 'map') return ctx.toMap();
    if (id === 'help') return ctx.toHelp();
    if (id === 'calm' && ctx.openCalm) return ctx.openCalm();
    if (id === 'write' && ctx.openWriting) return ctx.openWriting();
  }

  function startPath(id) {
    const path = pathById(id);
    if (!path) return;
    if (id === 'lookback' && held()) return show('result');
    clearPath();
    ps.pathId = id;
    show(path.optIn ? 'optin' : 'step');
  }

  // ----- small pieces -----
  const quote = (text) => h('blockquote', { class: 'lens-answer paths-quote' }, text);
  const labelled = (label, text) => h('div', { class: 'paths-pair' }, h('p', { class: 'paths-pair-label' }, label), quote(text));
  const nav = (primary, onBack) => h('div', { class: 'actions lens-nav paths-nav' }, h('button', { type: 'button', class: 'btn ghost', 'data-key': 'paths-back', onclick: onBack }, T().back), primary);

  function destRow(id, { lead = false } = {}) {
    const d = destById(id);
    const why = id === 'lookback' ? held() : null;
    const noteId = `dest-note-${id}`;
    return h(
      'li',
      {},
      h(
        'button',
        { type: 'button', class: 'paths-row' + (lead ? ' lead' : ''), 'data-key': `dest-${id}`, disabled: !!why, 'aria-describedby': why ? noteId : null, onclick: () => openDest(id) },
        h('strong', {}, destName(d)),
        h('span', { class: 'paths-row-line' }, destLine(d)),
        why ? h('span', { class: 'paths-tag' }, Q().heldTag) : null
      ),
      why ? h('p', { class: 'muted small paths-held', id: noteId, 'data-key': 'lookback-held', 'data-held': why }, HELD_TEXT[lk()][why]) : null,
      why === 'night' ? h('p', { class: 'small' }, h('a', { href: '#today', 'data-key': 'lookback-bedtime' }, T().bedtime)) : null
    );
  }

  // The latest saved next step nobody has answered yet, at least half a day old.
  function pending() {
    const now = Date.now();
    return [...ps.records].reverse().find((r) => r.next.length && !r.followUp && now - r.createdAt > HALF_DAY && !checkRisk(r.next.map((x) => x.text).join('\n')).risk) || null;
  }
  function followUp() {
    const r = pending();
    if (!r) return null;
    const answer = async (v) => {
      try {
        await savePath(db, { ...r, followUp: { answer: v, at: Date.now() } });
        ps.records = await listPaths(db);
      } catch (_) {
        /* not saved; the question comes back next time */
      }
      toast(T().thanks[v]);
      rerender();
    };
    return h(
      'section',
      { class: 'paths-check', 'data-key': 'paths-check', 'aria-labelledby': 'paths-check-title' },
      h('h3', { id: 'paths-check-title' }, T().check),
      r.next.map((x) => labelled(NEXT_LABELS[lk()][x.k] || '', x.text)),
      h('div', { class: 'chips wrap' }, ['tried', 'notYet', 'notForMe'].map((v) => h('button', { type: 'button', class: 'chip', 'data-key': `paths-follow-${v}`, onclick: () => answer(v) }, T().answers[v])))
    );
  }

  // ----- the quiz -----
  function home() {
    const why = held();
    const order = wantOrder(why);
    return [
      h('div', { class: 'lens-ask paths-ask' }, mascot('idle', { size: 48 }), h('h2', { id: 'paths-title' }, Q().title)),
      followUp(),
      h('p', { class: 'paths-q', id: 'paths-want-q' }, Q().ask),
      h(
        'div',
        { class: 'paths-wants', role: 'group', 'aria-labelledby': 'paths-want-q' },
        order.map((id, n) => {
          const w = WANTS.find((x) => x.id === id);
          return h(
            'button',
            { type: 'button', class: `paths-want paths-want--${n % 5}`, 'data-key': `want-${id}`, onclick: () => {
              ps.want = id;
              ps.kind = null;
              show(id === 'act' ? 'kind' : 'result');
            } },
            h('strong', {}, pick(w, getLang())),
            h('span', {}, pickS(w, 'sub', getLang()))
          );
        })
      ),
      h('div', { class: 'paths-home-links' },
        h('button', { type: 'button', class: 'link', 'data-key': 'paths-cards', onclick: () => openDest('cards') }, Q().drawInstead),
        h('button', { type: 'button', class: 'link', 'data-key': 'paths-all', onclick: () => {
          ps.want = null;
          show('result');
        } }, T().allPaths),
        ps.records.length ? h('button', { type: 'button', class: 'link', 'data-key': 'paths-saved', onclick: () => show('saved') }, `${T().savedList} (${T().savedCount(ps.records.length)})`) : null
      ),
      h('p', { class: 'muted small' }, T().stays),
      h('div', { class: 'actions left' }, h('button', { type: 'button', class: 'btn ghost', 'data-key': 'paths-exit', onclick: () => ctx.exit() }, T().back)),
    ];
  }

  function kind() {
    return [
      h('h2', { id: 'paths-kind-q' }, Q().askKind),
      h(
        'div',
        { class: 'paths-wants', role: 'group', 'aria-labelledby': 'paths-kind-q' },
        ACT_KINDS.map((k, n) =>
          h('button', { type: 'button', class: `paths-want paths-want--${n}`, 'data-key': `kind-${k.id}`, onclick: () => {
            ps.kind = k.id;
            show('result');
          } }, h('strong', {}, pick(k, getLang())))
        )
      ),
      h('div', { class: 'actions left' }, h('button', { type: 'button', class: 'btn ghost', 'data-key': 'paths-back', onclick: () => show('home') }, T().back)),
    ];
  }

  function result() {
    const r = ps.want ? suggest({ want: ps.want, kind: ps.kind, held: held(), lang: getLang() }) : null;
    const list = (ids, lead) => h('ul', { class: 'paths-rows' }, ids.map((id) => destRow(id, { lead })));
    if (!r) {
      // "all paths": the whole list, in its fixed order, with nothing suggested
      return [
        h('h2', {}, T().allPaths),
        h('ul', { class: 'paths-rows', 'data-key': 'paths-everything' }, DESTS.map((d) => destRow(d.id))),
        h('div', { class: 'actions left' }, h('button', { type: 'button', class: 'btn ghost', 'data-key': 'paths-back', onclick: () => show('home') }, T().back)),
      ];
    }
    return [
      h('h2', {}, Q().suggested),
      h('p', { class: 'paths-reason', 'data-key': 'quiz-reason' }, r.reason),
      h('div', { 'data-key': 'quiz-suggested' }, list(r.suggested, true)),
      h('h3', {}, Q().also),
      h('div', { 'data-key': 'quiz-also' }, list(r.also, false)),
      h('h3', {}, Q().others),
      h('div', { 'data-key': 'quiz-others' }, list(r.others, false)),
      h('p', { class: 'muted small' }, Q().why),
      h('div', { class: 'actions left' }, h('button', { type: 'button', class: 'btn ghost', 'data-key': 'paths-back', onclick: () => show(ps.want === 'act' ? 'kind' : 'home') }, Q().again)),
    ];
  }

  // ----- the card draw -----
  const svgBox = (cls, svg) => {
    const box = h('span', { class: cls, 'aria-hidden': 'true' });
    box.innerHTML = svg; // fixed drawings from js/paths/cards.js, no text of the person's
    return box;
  };

  // the hanko's two characters; languages without such a pair get the sprout mark
  const SEAL = { zh: '小步', 'zh-CN': '小步', ja: '一歩' };
  function cardFace(card) {
    const d = destById(card.to);
    // the card itself is one drawing (js/oracle/art.js): the word is its name, the question
    // its line. The same words follow as text for screen readers, and the step is the slip.
    const face = h(
      'article',
      { class: 'pcard pcard-face', 'data-key': 'card-face', 'data-card': card.id, 'aria-live': 'polite' },
      h('div', { class: 'oc-pcard-inner' }, svgBox('pcard-pic pcard-whole', cardFaceSvg(card, { name: tx(card.word), line: tx(card.q), seal: SEAL[lkey(getLang())] || '' })), svgBox('pcard-turn-back', cardBackSvg({ size: 310 }))),
      h('h3', { class: 'pcard-word sr-only' }, tx(card.word)),
      h('p', { class: 'pcard-q sr-only' }, tx(card.q)),
      h('p', { class: 'pcard-step oc-slip' }, h('span', { class: 'pcard-step-label' }, CT().step), ' ', tx(card.step))
    );
    if (ps.fresh && !quiet()) {
      // one flat flip, the first time this card is shown; nothing moves with reduced motion
      ps.fresh = false;
      requestAnimationFrame(() => play(face, 'pcard-flip'));
    }
    ps.fresh = false;
    return [
      face,
      h(
        'div',
        { class: 'actions wrap paths-card-actions' },
        h('button', { type: 'button', class: 'btn primary', 'data-key': 'card-go', onclick: () => openDest(card.to) }, CT().go(destName(d))),
        h('button', { type: 'button', class: 'btn', 'data-key': 'card-again', onclick: draw }, CT().again),
        h('button', { type: 'button', class: 'btn ghost', 'data-key': 'card-letgo', onclick: () => {
          ps.card = null;
          show('cards');
        } }, CT().letGo)
      ),
      h('details', { class: 'mini-more', 'data-key': 'card-how' }, h('summary', {}, CT().how), h('p', {}, CT().howBody)),
    ];
  }

  function draw() {
    ps.card = drawCard({ quiet: quiet(), not: ps.card ? ps.card.id : null });
    ps.faceUp = false;
    ps.fresh = true;
    rerender();
    const f = document.querySelector('[data-key="card-face"]');
    if (f) f.scrollIntoView({ block: 'nearest' });
  }

  function cards() {
    const q = quiet();
    const deck = deckFor({ quiet: q });
    const top = [
      h('h2', {}, CT().title),
      h('p', {}, CT().lead),
      h('p', { class: 'paths-card-note', role: 'note', 'data-key': 'card-note' }, CT().note),
      q ? h('p', { class: 'muted small', 'data-key': 'card-quiet' }, CT().quiet) : null,
    ];
    const exit = h('div', { class: 'actions left' }, h('button', { type: 'button', class: 'btn ghost', 'data-key': 'paths-back', onclick: () => show('home') }, T().back));
    if (ps.faceUp) {
      return [
        ...top,
        h(
          'ul',
          { class: 'pcard-grid', 'data-key': 'card-grid' },
          deck.map((c) =>
            h('li', {}, h('button', { type: 'button', class: 'pcard pcard-mini', 'data-key': `card-pick-${c.id}`, 'aria-label': CT().pick(tx(c.word)), onclick: () => {
              ps.card = c;
              ps.faceUp = false;
              ps.fresh = false;
              show('cards');
            } }, svgBox('pcard-pic', cardSvg(c, { size: 72 })), h('span', { class: 'pcard-mini-word' }, tx(c.word))))
          )
        ),
        h('div', { class: 'actions left' }, h('button', { type: 'button', class: 'btn', 'data-key': 'card-facedown', onclick: () => {
          ps.faceUp = false;
          rerender();
        } }, CT().faceDown)),
        exit,
      ];
    }
    return [
      ...top,
      ps.card
        ? cardFace(ps.card)
        : [
            h('p', { class: 'muted small', 'data-key': 'card-first' }, CT().first),
            h('button', { type: 'button', class: 'pcard pcard-back', 'data-key': 'card-deck', 'aria-label': CT().deckLabel, onclick: draw }, svgBox('pcard-pic', cardBackSvg({ size: 132 })), h('span', { class: 'pcard-back-word' }, CT().draw)),
          ],
      h('div', { class: 'actions left' }, h('button', { type: 'button', class: 'btn', 'data-key': 'card-faceup', onclick: () => {
        ps.faceUp = true;
        rerender();
      } }, CT().faceUp)),
      exit,
    ];
  }

  // ----- a path, one step per screen -----
  function optIn() {
    const path = pathById(ps.pathId);
    const o = path.optIn;
    return [
      h('h2', {}, tx(o.title)),
      o.body[lk()].map((line) => h('p', {}, line)),
      nav(h('button', { type: 'button', class: 'btn primary', 'data-key': 'paths-optin-yes', onclick: () => show('step') }, tx(o.yes)), () => {
        clearPath();
        show('home');
      }),
    ];
  }

  const ownItems = (id) => (Array.isArray(ps.a[id]) ? ps.a[id] : []).map((x) => (typeof x === 'string' ? x.trim() : '')).filter(Boolean);
  const pileOf = (pile) => VALUE_CARDS.filter((v) => (ps.a.sort || {})[v.id] === pile);
  // the cards the "top three" can be chosen from: the "very" pile, else "somewhat", else all
  const topPool = () => (pileOf('very').length ? pileOf('very') : pileOf('some').length ? pileOf('some') : VALUE_CARDS);
  const topValues = () => (Array.isArray(ps.a.top) ? ps.a.top : []).map(valueById).filter(Boolean);

  function fieldsFor(path, s) {
    const a = ps.a;
    const syncNext = () => {
      const b = document.querySelector('[data-key="paths-next"]');
      if (b) b.disabled = !validStep(s);
    };
    if (s.type === 'text' || s.type === 'line') {
      const input = h(s.type === 'text' ? 'textarea' : 'input', {
        id: 'paths-input',
        'data-key': `paths-input-${s.id}`,
        maxlength: String(s.max),
        rows: s.type === 'text' ? '4' : null,
        type: s.type === 'line' ? 'text' : null,
        placeholder: s.ph ? tx(s.ph) : null,
        'aria-labelledby': 'paths-q',
        oninput: (e) => {
          a[s.id] = e.target.value;
          syncNext();
        },
      });
      input.value = typeof a[s.id] === 'string' ? a[s.id] : '';
      return [input];
    }
    if (s.type === 'chips') {
      return [
        h('div', { class: 'chips wrap', role: 'group', 'aria-labelledby': 'paths-q' }, s.options.map((o) => {
          const on = a[s.id] === o.id;
          return h('button', { type: 'button', class: 'chip' + (on ? ' on' : ''), 'aria-pressed': on ? 'true' : 'false', 'data-key': `paths-opt-${o.id}`, onclick: () => {
            a[s.id] = o.id;
            rerender();
          } }, tx(o));
        })),
      ];
    }
    if (s.type === 'list') {
      if (!Array.isArray(a[s.id])) a[s.id] = Array.from({ length: Math.max(s.min, 1) }, () => '');
      const list = a[s.id];
      return [
        h('ol', { class: 'paths-list' }, list.map((v, i) => {
          const id = `paths-item-${i}`;
          const input = h('input', { type: 'text', id, 'data-key': `paths-item-${i}`, maxlength: String(s.max), oninput: (e) => {
            list[i] = e.target.value;
            syncNext();
          } });
          input.value = v;
          return h('li', {}, h('label', { for: id, class: 'paths-item-label' }, s.item[lk()](i + 1)), input);
        })),
        list.length < s.maxItems
          ? h('button', { type: 'button', class: 'link', 'data-key': 'paths-add-item', onclick: () => {
              list.push('');
              rerender();
              const el = document.querySelector(`[data-key="paths-item-${list.length - 1}"]`);
              if (el) el.focus();
            } }, T().add)
          : null,
      ];
    }
    if (s.type === 'pros') {
      const items = ownItems(s.of);
      if (!Array.isArray(a[s.id])) a[s.id] = [];
      const rows = a[s.id];
      return [
        h('ol', { class: 'paths-pros' }, items.map((item, i) => {
          rows[i] = rows[i] || { good: '', cost: '' };
          const field = (k, label) => {
            const id = `paths-${k}-${i}`;
            const input = h('input', { type: 'text', id, 'data-key': id, maxlength: String(s.max), oninput: (e) => (rows[i][k] = e.target.value) });
            input.value = rows[i][k] || '';
            return h('div', { class: 'paths-field' }, h('label', { for: id, class: 'paths-item-label' }, label), input);
          };
          return h('li', {}, quote(item), field('good', tx(s.good)), field('cost', tx(s.cost)));
        })),
      ];
    }
    if (s.type === 'pickOwn') {
      const items = ownItems(s.of);
      if (!items.includes(a[s.id])) a[s.id] = items.length === 1 ? items[0] : null;
      return [
        h('div', { class: 'paths-own', role: 'radiogroup', 'aria-labelledby': 'paths-q' }, items.map((item, i) => {
          const on = a[s.id] === item;
          return h('button', { type: 'button', role: 'radio', 'aria-checked': on ? 'true' : 'false', class: 'paths-own-item' + (on ? ' on' : ''), 'data-key': `paths-own-${i}`, onclick: () => {
            a[s.id] = item;
            rerender();
          } }, item);
        })),
      ];
    }
    if (s.type === 'pair') {
      a[s.id] = a[s.id] && typeof a[s.id] === 'object' ? a[s.id] : {};
      const v = a[s.id];
      return [s.a, s.b].map((part) => {
        const id = `paths-pair-${part.key}`;
        const input = h('input', { type: 'text', id, 'data-key': id, maxlength: String(s.max), placeholder: part.phZh ? (pickS(part, 'ph', getLang())) : null, oninput: (e) => {
          v[part.key] = e.target.value;
          syncNext();
        } });
        input.value = v[part.key] || '';
        return h('div', { class: 'paths-field' }, h('label', { for: id, class: 'paths-item-label' }, pick(part, getLang()), part.optional && !s.optional ? h('span', { class: 'muted small' }, ` (${T().optional})`) : null), input);
      });
    }
    if (s.type === 'sort') {
      a.sort = a.sort && typeof a.sort === 'object' ? a.sort : {};
      const n = VALUE_CARDS.length;
      const k = Math.min(ps.sub, n - 1);
      const card = VALUE_CARDS[k];
      return [
        h('p', { class: 'muted small paths-pile-count', 'data-key': 'values-count' }, T().pile(k + 1, n)),
        h('div', { class: `pcard paths-value paths-value--${k % 4}`, 'data-key': 'values-card', 'data-value': card.id }, h('strong', {}, pick(card, getLang()))),
        h('div', { class: 'chips wrap paths-piles', role: 'group', 'aria-labelledby': 'paths-q' }, PILES.map((p) => {
          const on = a.sort[card.id] === p.id;
          return h('button', { type: 'button', class: 'chip' + (on ? ' on' : ''), 'aria-pressed': on ? 'true' : 'false', 'data-key': `pile-${p.id}`, onclick: () => {
            a.sort[card.id] = p.id;
            if (k < n - 1) {
              ps.sub = k + 1;
              rerender();
            } else advance();
          } }, tx(p));
        })),
      ];
    }
    if (s.type === 'top') {
      const pool = topPool();
      a.top = (Array.isArray(a.top) ? a.top : []).filter((id) => pool.some((v) => v.id === id));
      return [
        h('p', { class: 'muted small' }, T().topNote),
        h('div', { class: 'chips wrap', role: 'group', 'aria-labelledby': 'paths-q' }, pool.map((v) => {
          const on = a.top.includes(v.id);
          return h('button', { type: 'button', class: 'chip' + (on ? ' on' : ''), 'aria-pressed': on ? 'true' : 'false', disabled: !on && a.top.length >= s.maxItems, 'data-key': `top-${v.id}`, onclick: () => {
            a.top = on ? a.top.filter((x) => x !== v.id) : [...a.top, v.id];
            rerender();
          } }, pick(v, getLang()));
        })),
      ];
    }
    if (s.type === 'fit') {
      a.fit = a.fit && typeof a.fit === 'object' ? a.fit : {};
      return topValues().map((v) =>
        h('div', { class: 'paths-fit' }, h('p', { class: 'paths-pair-label', id: `fit-${v.id}` }, pick(v, getLang())), h('div', { class: 'chips wrap', role: 'group', 'aria-labelledby': `fit-${v.id}` }, FITS.map((f) => {
          const on = a.fit[v.id] === f.id;
          return h('button', { type: 'button', class: 'chip small' + (on ? ' on' : ''), 'aria-pressed': on ? 'true' : 'false', 'data-key': `fit-${v.id}-${f.id}`, onclick: () => {
            a.fit[v.id] = f.id;
            rerender();
          } }, tx(f));
        })))
      );
    }
    if (s.type === 'pickValue') {
      const tops = topValues();
      if (!tops.some((v) => v.id === a[s.id])) a[s.id] = tops.length === 1 ? tops[0].id : null;
      return [
        h('div', { class: 'chips wrap', role: 'group', 'aria-labelledby': 'paths-q' }, tops.map((v) => {
          const on = a[s.id] === v.id;
          return h('button', { type: 'button', class: 'chip' + (on ? ' on' : ''), 'aria-pressed': on ? 'true' : 'false', 'data-key': `gap-${v.id}`, onclick: () => {
            a[s.id] = v.id;
            rerender();
          } }, pick(v, getLang()));
        })),
      ];
    }
    return [];
  }

  function validStep(s) {
    const v = ps.a[s.id];
    if (s.optional) return true;
    if (s.type === 'text' || s.type === 'line') return typeof v === 'string' && !!v.trim();
    if (s.type === 'chips' || s.type === 'pickOwn' || s.type === 'pickValue') return !!v;
    if (s.type === 'list') return ownItems(s.id).length >= s.min;
    if (s.type === 'pair') return [s.a, s.b].every((part) => part.optional || (v && typeof v[part.key] === 'string' && v[part.key].trim()));
    if (s.type === 'sort') return VALUE_CARDS.every((c) => (ps.a.sort || {})[c.id]);
    if (s.type === 'top') return Array.isArray(v) && v.length >= 1;
    return true;
  }

  function advance() {
    const path = pathById(ps.pathId);
    const s = path.steps[ps.i];
    if (!validStep(s)) return;
    const onward = () => {
      if (s.branch && ps.a[s.id] === s.branch.when) return show('branch');
      toNext();
    };
    guardText(freeText(path, ps.a, s.id), onward);
  }
  function toNext() {
    const path = pathById(ps.pathId);
    if (ps.i >= path.steps.length - 1) return show('done');
    ps.i++;
    ps.sub = 0;
    show('step');
  }
  function stepBack() {
    const path = pathById(ps.pathId);
    const s = path.steps[ps.i];
    if (s.type === 'sort' && ps.sub > 0) {
      ps.sub--;
      return show('step');
    }
    if (ps.i === 0) {
      if (path.optIn) return show('optin');
      clearPath();
      return show('home');
    }
    ps.i--;
    ps.sub = path.steps[ps.i].type === 'sort' ? VALUE_CARDS.length - 1 : 0;
    show('step');
  }

  function step() {
    const path = pathById(ps.pathId);
    const n = path.steps.length;
    const s = path.steps[ps.i];
    const d = destById(path.id);
    const last = ps.i === n - 1;
    const skip = () => {
      // a skipped question keeps no answer
      delete ps.a[s.id];
      toNext();
    };
    return [
      h('p', { class: 'paths-crumb' }, h('span', { class: 'paths-crumb-name' }, destName(d)), h('span', { class: 'paths-crumb-step', role: 'progressbar', 'aria-valuemin': '1', 'aria-valuemax': String(n), 'aria-valuenow': String(ps.i + 1), 'aria-label': T().stepOf(ps.i + 1, n) }, `${ps.i + 1} / ${n}`)),
      s.tag ? h('p', { class: 'paths-tagline' }, h('span', { class: 'paths-tag' }, tx(s.tag))) : null,
      h('h2', { id: 'paths-q', class: 'paths-step-q' }, tx(s.q)),
      s.hint ? h('p', { class: 'muted paths-hint' }, tx(s.hint)) : null,
      // the hard stretch is offered with its skip first, so passing is as easy as answering
      s.skipFirst ? h('div', { class: 'actions left' }, h('button', { type: 'button', class: 'btn', 'data-key': 'paths-skip', onclick: skip }, T().skip)) : null,
      fieldsFor(path, s),
      s.letGo ? h('div', { class: 'paths-letgo' }, h('button', { type: 'button', class: 'link', 'data-key': 'paths-letgo', onclick: () => guardText(freeText(path, ps.a, s.id), () => {
        ps.ended = 'letgo';
        delete ps.a.plan;
        show('done');
      }) }, tx(s.letGo.label))) : null,
      s.optional && !s.skipFirst && s.type !== 'pair' && s.type !== 'pros' ? h('div', { class: 'lens-skip-row' }, h('button', { type: 'button', class: 'link', 'data-key': 'paths-skip', onclick: skip }, T().skip)) : null,
      s.type === 'sort' ? nav(null, stepBack) : nav(h('button', { type: 'button', class: 'btn primary', 'data-key': 'paths-next', disabled: !validStep(s), onclick: (e) => {
        if (e.detail > 1) return; // the second tap of a double tap must not answer the next screen
        advance();
      } }, last ? T().finish : T().next), stepBack),
    ];
  }

  function branch() {
    const path = pathById(ps.pathId);
    const s = path.steps[ps.i];
    return [
      h('h2', {}, tx(s.q)),
      h('p', { 'data-key': 'paths-branch' }, tx(s.branch.text)),
      h('ul', { class: 'paths-rows' }, s.branch.go.map((id) => h('li', {}, h('button', { type: 'button', class: 'paths-row', 'data-key': `branch-${id}`, onclick: () => (id === 'lens' ? ctx.toLens(typeof ps.a.problem === 'string' ? ps.a.problem : '') : openDest(id)) }, h('strong', {}, destName(destById(id))), h('span', { class: 'paths-row-line' }, destLine(destById(id))))))),
      nav(h('button', { type: 'button', class: 'btn', 'data-key': 'branch-stay', onclick: toNext }, tx(s.branch.stay)), () => show('step')),
    ];
  }

  // What was answered, under each step's short label. Fixed choices are shown as they are;
  // the person's own words are quoted.
  function answerBlocks(path, a) {
    const out = [];
    const head = (s) => h('h3', { class: 'paths-answer-head' }, tx(s.short));
    for (const s of path.steps) {
      const v = a[s.id];
      if (s.type === 'text' || s.type === 'line' || s.type === 'pickOwn') {
        if (typeof v === 'string' && v.trim()) out.push(head(s), quote(v.trim()));
      } else if (s.type === 'chips') {
        const o = s.options.find((x) => x.id === v);
        if (o) out.push(head(s), h('p', { class: 'paths-fixed' }, tx(o)));
      } else if (s.type === 'list') {
        const items = (Array.isArray(v) ? v : []).map((x) => (typeof x === 'string' ? x.trim() : '')).filter(Boolean);
        if (!items.length) continue;
        out.push(head(s));
        // the chapters of Looking back are drawn as one line of marks
        if (path.id === 'lookback' && s.id === 'chapters') out.push(h('ol', { class: 'paths-chapters', 'aria-label': T().chapterLine, 'data-key': 'chapter-line' }, items.map((x) => h('li', {}, h('span', { class: 'paths-chapter-mark', 'aria-hidden': 'true' }), h('span', { class: 'paths-chapter-name' }, x)))));
        else out.push(h('ul', { class: 'paths-quotes' }, items.map((x) => h('li', {}, quote(x)))));
      } else if (s.type === 'pros') {
        const src = (Array.isArray(a[s.of]) ? a[s.of] : []).map((x) => (typeof x === 'string' ? x.trim() : '')).filter(Boolean);
        const rows = (Array.isArray(v) ? v : []).map((r, i) => ({ item: src[i], good: r && r.good ? r.good.trim() : '', cost: r && r.cost ? r.cost.trim() : '' })).filter((r) => r.item && (r.good || r.cost));
        if (!rows.length) continue;
        out.push(head(s));
        for (const r of rows) out.push(h('div', { class: 'paths-weigh' }, quote(r.item), r.good ? labelled(tx(s.good), r.good) : null, r.cost ? labelled(tx(s.cost), r.cost) : null));
      } else if (s.type === 'pair') {
        const parts = [s.a, s.b].filter((part) => v && typeof v[part.key] === 'string' && v[part.key].trim());
        if (!parts.length) continue;
        out.push(head(s));
        for (const part of parts) out.push(labelled(pick(part, getLang()), v[part.key].trim()));
      } else if (s.type === 'sort') {
        const very = VALUE_CARDS.filter((c) => v && v[c.id] === 'very');
        if (very.length) out.push(h('h3', { class: 'paths-answer-head' }, tx(PILES[0])), h('p', { class: 'paths-fixed' }, very.map((c) => (pick(c, getLang()))).join(marks(getLang()).comma)));
      } else if (s.type === 'fit') {
        const tops = (Array.isArray(a.top) ? a.top : []).map(valueById).filter(Boolean);
        const rows = tops.filter((t) => v && FITS.some((f) => f.id === v[t.id]));
        if (!rows.length) continue;
        out.push(head(s));
        for (const t of rows) out.push(h('p', { class: 'paths-fixed' }, `${pick(t, getLang())}${marks(getLang()).colon}${tx(FITS.find((f) => f.id === v[t.id]))}`));
      } else if (s.type === 'pickValue') {
        const t = valueById(v);
        if (t) out.push(head(s), h('p', { class: 'paths-fixed' }, pick(t, getLang())));
      }
    }
    return out;
  }

  function nextBlock(next) {
    return h('section', { class: 'paths-next-step', 'data-key': 'paths-next-step' }, h('h3', {}, T().nextStep), next.length ? next.map((x) => labelled(NEXT_LABELS[lk()][x.k] || '', x.text)) : h('p', { class: 'muted' }, T().noNext));
  }

  function done() {
    const path = pathById(ps.pathId);
    const d = destById(path.id);
    const next = ps.ended === 'letgo' ? [] : nextOf(path, ps.a);
    const letGoStep = path.steps.find((s) => s.letGo);
    const save = async () => {
      if (ps.saving || ps.savedId) return;
      ps.saving = true;
      const id = crypto.randomUUID ? crypto.randomUUID() : String(Date.now());
      const answers = {};
      for (const s of path.steps) if (ps.a[s.id] !== undefined && ps.a[s.id] !== null) answers[s.id] = ps.a[s.id];
      try {
        await savePath(db, { id, createdAt: Date.now(), pathId: path.id, contentVersion: path.contentVersion, ended: ps.ended, answers, next });
        ps.records = await listPaths(db);
        ps.savedId = id;
        toast(T().saved);
      } catch (_) {
        toast(T().saveFailed);
      }
      ps.saving = false;
      rerender();
    };
    const hand = (key, label, fn) => h('li', {}, h('button', { type: 'button', class: 'paths-row', 'data-key': key, onclick: fn }, h('strong', {}, label)));
    return [
      h('p', { class: 'paths-crumb' }, h('span', { class: 'paths-crumb-name' }, destName(d))),
      h('h2', {}, T().wrote),
      ps.ended === 'letgo' && letGoStep ? h('p', { class: 'paths-letgo-note', 'data-key': 'paths-letgo-note' }, tx(letGoStep.letGo.text)) : null,
      h('article', { class: 'paths-summary', 'data-key': 'paths-summary' }, answerBlocks(path, ps.a)),
      ps.ended === 'letgo' ? null : nextBlock(next),
      ps.soft ? softLine(h, getLang()) : null,
      h('section', { class: 'paths-notes' }, h('h3', {}, T().borrows), h('p', { 'data-key': 'paths-borrows' }, tx(path.borrows)), h('h3', {}, T().limit), h('p', { 'data-key': 'paths-limit' }, tx(path.limit))),
      ps.savedId
        ? h('p', { class: 'paths-saved-line', role: 'status', 'data-key': 'paths-saved-line' }, T().savedLine)
        : h('div', { class: 'actions' }, h('button', { type: 'button', class: 'btn primary', 'data-key': 'paths-save', disabled: ps.saving, onclick: save }, T().save)),
      h('h3', {}, T().handTitle),
      h(
        'ul',
        { class: 'paths-rows' },
        hand('hand-lens', T().toLens, () => {
          const first = path.steps[0] && typeof ps.a[path.steps[0].id] === 'string' ? ps.a[path.steps[0].id] : '';
          ctx.toLens(first);
        }),
        hand('hand-map', T().toMap, () => ctx.toMap())
      ),
      h('div', { class: 'actions left' }, h('button', { type: 'button', class: 'btn ghost', 'data-key': 'paths-end', onclick: () => {
        clearPath();
        show('home');
      } }, ps.savedId ? T().done : T().end)),
    ];
  }

  // Looking back stops after a pause on the risk screen: steadier choices, nothing saved.
  function stopped() {
    return [
      h('h2', {}, T().stoppedTitle),
      h('p', { 'data-key': 'lookback-stopped' }, T().stoppedBody),
      h('ul', { class: 'paths-rows' }, ['calm', 'write', 'help'].map((id) => destRow(id))),
      h('div', { class: 'actions left' }, h('button', { type: 'button', class: 'btn ghost', 'data-key': 'paths-end', onclick: () => {
        clearPath();
        show('home');
      } }, T().done)),
    ];
  }

  function saved() {
    const fmt = (t) => new Intl.DateTimeFormat(getLang(), { dateStyle: 'medium' }).format(new Date(t));
    return [
      h('h2', {}, T().savedList),
      ps.records.length
        ? h(
            'ul',
            { class: 'paths-saved-list' },
            [...ps.records].reverse().map((r) => {
              const path = pathById(r.pathId);
              return h(
                'li',
                { 'data-key': 'paths-record' },
                h('p', { class: 'paths-record-head' }, h('strong', {}, destName(destById(r.pathId))), ' ', h('span', { class: 'muted small' }, fmt(r.createdAt))),
                r.next.map((x) => labelled(NEXT_LABELS[lk()][x.k] || '', x.text)),
                h('details', { class: 'mini-more' }, h('summary', {}, T().wrote), answerBlocks(path, r.answers)),
                h('button', { type: 'button', class: 'link danger', 'data-key': 'paths-delete', onclick: async () => {
                  if (!confirm(T().delConfirm)) return;
                  await deletePath(db, r.id).catch(() => {});
                  ps.records = await listPaths(db).catch(() => []);
                  rerender();
                } }, T().del)
              );
            })
          )
        : h('p', { class: 'muted' }, T().none),
      h('div', { class: 'actions left' }, h('button', { type: 'button', class: 'btn ghost', 'data-key': 'paths-back', onclick: () => show('home') }, T().back)),
    ];
  }

  function view() {
    load();
    const screens = { home, kind, result, cards, optin: optIn, step, branch, done, saved, stopped };
    const needsPath = ['optin', 'step', 'branch', 'done'];
    if (needsPath.includes(ps.screen) && !pathById(ps.pathId)) ps.screen = 'home';
    if (ps.screen === 'kind' && ps.want !== 'act') ps.screen = 'home';
    const wrap = h('div', { class: 'paths paths--' + ps.screen, 'data-motion': quiet() ? 'quiet' : null });
    add(wrap, (screens[ps.screen] || home)());
    return [wrap];
  }

  // The phone's Back button. Returns false at the first page, so the caller leaves the stage.
  function back() {
    const s = ps.screen;
    if (s === 'home') return false;
    if (s === 'step') stepBack();
    else if (s === 'branch') show('step');
    else if (s === 'done') {
      if (ps.savedId || ps.ended === 'letgo') {
        clearPath();
        show('home');
      } else show('step');
    } else if (s === 'optin' || s === 'stopped') {
      clearPath();
      show('home');
    } else if (s === 'result' && ps.want === 'act') show('kind');
    else if (s === 'cards' && ps.faceUp) {
      ps.faceUp = false;
      rerender();
    } else show('home');
    return true;
  }

  return {
    view,
    back,
    // the end of a path: the page under it asks 還想找人或找資源？ (js/lens-view.js helpBar)
    atEnd: () => ps.screen === 'done',
    // from a door: a path under way is kept; anything else starts at the first question
    enter: () => {
      if (!['optin', 'step', 'branch', 'done'].includes(ps.screen)) ps.screen = 'home';
      ps.loaded = false; // read the latest mood rating and saved paths again
    },
    // after "delete all data": forget what was loaded
    reload: () => {
      clearPath();
      ps.screen = 'home';
      ps.records = [];
      ps.lowMoodAt = 0;
      ps.riskAt = 0;
      ps.card = null;
      ps.loaded = false;
    },
    busy: () => ['optin', 'step', 'branch', 'done'].includes(ps.screen),
  };
}

export { PATHS, CARDS };
