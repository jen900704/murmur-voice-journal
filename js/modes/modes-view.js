// 一起玩 (relationship modes): the sheet. Loaded only when the door is opened or an exchange
// link arrives (dynamic import from js/app.js). A quiet page: plain paper, one flat card
// block per screen.
//
//   same phone        pass-the-phone play and the games (js/modes/games.js). Nothing is
//                     typed, nothing is stored, nothing is sent.
//   sealed exchange   two people, each on their own phone, no server (js/modes/exchange.js).
//                     Every answer and nickname passes the risk screen before it is sealed;
//                     text the screen stops is never put in a link. What arrives from the
//                     other person is checked before it is drawn.
//   for me only       a few reflection cards in couple mode, never sent, with a way to help.
//
// Couple safety, by what is absent: no location, no phone or message checks, no read
// receipts, no view of the other person's activity, no streaks, no counts of passes. Leaving
// is silent. Nothing from here goes to a model, the language mirror, search or a postcard.
import { lkey, htmlLang } from '../locale.js';
import { checkRisk, holdsBack, softLine, helpList } from '../safety.js';
import { MODES, LEVELS, FOR_ME, cardById, cardText, pairText, cardsFor, ceiling, gentler } from './decks.js';
import { GAMES, LADDER_SETS, createTable, shuffle } from './games.js';
import { ANSWER_MAX, NAME_MAX, QR_MAX, ExchangeError, seal, parse, reply, readReply, readKey, linkFor, payloadOf } from './exchange.js';
import * as store from './store.js';
import { qrSvg } from './qr.js';
import { MODES_TEXT } from './text.js';

function ensureCss() {
  if (typeof document === 'undefined' || document.querySelector('link[data-modes-css]')) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = new URL('../../css/modes.css', import.meta.url).href;
  link.setAttribute('data-modes-css', '');
  document.head.appendChild(link);
}

// kept while the app stays open, never saved: the last mode and the nickname just typed
const mem = { mode: 'couple', from: '' };

const count = (s) => [...String(s || '')].length;

export function modesSheet({ h, getLang, toast, close, incoming = null }) {
  ensureCss();
  const lang = () => lkey(getLang());
  const T = () => MODES_TEXT[lang()];
  const say = (msg) => toast && toast(msg);
  const st = {
    screen: incoming ? 'loading' : 'home',
    mode: mem.mode,
    setup: { game: 'cards', a: 'light', b: 'light', kids: false, warm: false },
    table: null,
    x: null, // the exchange being written
    invite: null, // an invite that was opened and not yet answered
    reply: null, // the answer being written to that invite
    rec: null, // the exchange being looked at
    list: [],
    err: null,
    shown: new Set(), // incoming answers the person chose to see after a pause
    meHelp: false,
    paste: '',
    busy: false,
  };
  let redraw = null;
  const draw = () => redraw && redraw();
  const go = (screen) => {
    st.screen = screen;
    st.err = null;
    draw();
  };

  const loadList = () =>
    store
      .listExchanges()
      .then((list) => {
        st.list = list;
        if (st.screen === 'home') draw();
      })
      .catch(() => {});
  if (incoming) open(incoming);
  else loadList();

  // ---------- small pieces ----------
  const key = (k) => ({ 'data-key': k });
  const chipGroup = (label, name, options, value, onPick, { disabled = () => false } = {}) =>
    h(
      'div',
      { class: 'modes-group' },
      h('p', { class: 'modes-label', id: `modes-${name}-label` }, label),
      h(
        'div',
        { class: 'chips wrap', role: 'group', 'aria-labelledby': `modes-${name}-label` },
        options.map(([id, text]) =>
          h(
            'button',
            { type: 'button', class: 'chip' + (id === value ? ' on' : ''), 'aria-pressed': id === value ? 'true' : 'false', disabled: disabled(id), ...key(`${name}-${id}`), onclick: () => onPick(id) },
            text
          )
        )
      )
    );
  const check = (name, label, hint, checked, onChange) =>
    h(
      'label',
      { class: 'modes-check' },
      h('input', { type: 'checkbox', checked, ...key(name), onchange: (e) => onChange(e.target.checked) }),
      h('span', {}, h('span', { class: 'modes-check-label' }, label), hint ? h('span', { class: 'muted small modes-check-hint' }, hint) : null)
    );
  const cardBlock = (text, mode, tag) =>
    h('div', { class: `modes-card modes-card--${mode}`, ...key('modes-card') }, tag ? h('p', { class: 'modes-card-tag' }, tag) : null, h('p', { class: 'modes-card-text', lang: htmlLang(getLang()) }, text));
  const three = (...buttons) => h('div', { class: 'modes-three' }, buttons);
  const btn = (k, label, onclick, cls = '') => h('button', { type: 'button', class: 'btn' + cls, ...key(k), onclick }, label);
  const backLink = (to = 'home') => h('button', { type: 'button', class: 'link modes-back', ...key('modes-back'), onclick: () => (to === 'home' ? home() : go(to)) }, T().back);
  const sharedLine = () => h('p', { class: 'muted small modes-shared', ...key('modes-shared-line') }, T().sharedLine);
  function home() {
    st.table = null;
    st.x = null;
    st.invite = null;
    st.reply = null;
    st.rec = null;
    st.screen = 'home';
    st.err = null;
    loadList();
    draw();
  }

  // What the risk screen says about text that is about to leave: a pause with help lines, or
  // one quiet line when it only holds the text back. Empty when the text may go.
  function leaveCheck(...texts) {
    let held = false;
    for (const t of texts) {
      const found = checkRisk(t);
      if (found.risk) return { blocked: true, node: h('div', { class: 'll-help modes-help', role: 'note', ...key('modes-risk') }, h('h3', {}, T().riskTitle), h('p', {}, T().riskBody), helpList(h, getLang(), found)) };
      if (holdsBack(found)) held = true;
    }
    // the plain quiet line: nothing on a screen that leads to sharing says what was found
    if (held) return { blocked: true, node: h('div', { class: 'modes-held', role: 'note', ...key('modes-held') }, h('p', {}, T().heldTitle, ' ', T().heldBody), softLine(h, getLang())) };
    return { blocked: false, node: null };
  }

  // ---------- home ----------
  function homeScreen() {
    const L = T();
    const door = (k, title, hint, onclick) => h('button', { type: 'button', class: 'modes-door', ...key(k), onclick }, h('strong', {}, title), h('span', { class: 'small' }, hint));
    return [
      h('h2', {}, L.title),
      h('p', { class: 'modes-lead' }, L.lead),
      chipGroup(L.modeLabel, 'mode', MODES.map((m) => [m, L.modes[m]]), st.mode, (m) => {
        st.mode = mem.mode = m;
        draw();
      }),
      h(
        'div',
        { class: 'modes-doors' },
        door('modes-table', L.wayTable, L.wayTableHint, () => {
          // a family table never starts above closer, and deep is never the starting choice
          st.setup = { ...st.setup, a: 'light', b: 'light' };
          go('tableSetup');
        }),
        door('modes-exchange', L.wayExchange, L.wayExchangeHint, () => startCompose({}))
      ),
      h('p', { class: 'muted small' }, L.groupNote),
      h('div', { class: 'modes-links' }, h('button', { type: 'button', class: 'link', ...key('modes-paste'), onclick: () => go('paste') }, L.haveLink), st.mode === 'couple' ? h('button', { type: 'button', class: 'link', ...key('modes-forme'), onclick: () => go('forMe') }, L.forMeDoor) : null),
      st.list.length
        ? h(
            'div',
            { class: 'modes-ongoing', ...key('modes-ongoing') },
            h('h3', {}, L.ongoing),
            h(
              'ul',
              { class: 'modes-list' },
              st.list.map((r) => {
                const card = cardById(r.card);
                return h(
                  'li',
                  {},
                  h(
                    'button',
                    { type: 'button', class: 'modes-row', ...key(`x-row-${r.id}`), onclick: () => {
                      st.rec = r;
                      go('thread');
                    } },
                    h('span', { class: 'modes-row-who' }, L.with(shownName(r.label))),
                    h('span', { class: 'modes-row-card' }, cardText(card, lang())),
                    h('span', { class: 'modes-row-state small' }, L.states[r.state] || '')
                  )
                );
              })
            )
          )
        : null,
      h('details', { class: 'lens-more modes-about', ...key('modes-about') }, h('summary', {}, L.about), L.aboutBody.map((p) => h('p', { class: 'small' }, p))),
    ];
  }
  // a stored nickname is free text: it is drawn only when the risk screen lets it through
  const shownName = (name) => (name && !holdsBack(name) ? name : '');

  // ---------- same phone ----------
  function tableSetup() {
    const L = T();
    const s = st.setup;
    const top = ceiling({ mode: st.mode, table: true, kids: s.kids });
    const usesLevel = ['cards', 'truth', 'ladder'].includes(s.game);
    const levels = LEVELS.filter((lv) => LEVELS.indexOf(lv) <= LEVELS.indexOf(ceiling({ mode: st.mode, table: true }))).map((lv) => [lv, L.levels[lv]]);
    const off = (lv) => LEVELS.indexOf(lv) > LEVELS.indexOf(top);
    const set = (patch) => {
      Object.assign(s, patch);
      // a choice above what the setting allows falls back, so the screen never shows one
      s.a = gentler(s.a, ceiling({ mode: st.mode, table: true, kids: s.kids }));
      s.b = gentler(s.b, ceiling({ mode: st.mode, table: true, kids: s.kids }));
      draw();
    };
    return [
      backLink(),
      h('h2', {}, L.tableTitle),
      h('p', { class: 'modes-lead' }, L.tableLead),
      chipGroup(L.gameLabel, 'game', GAMES.map((g) => [g, L.games[g]]), s.game, (g) => set({ game: g })),
      h('p', { class: 'small modes-hint', ...key('game-hint') }, L.gameHint[s.game]),
      st.mode === 'family' ? check('table-kids', L.kids, L.kidsHint, s.kids, (v) => set({ kids: v })) : null,
      st.mode === 'family' && usesLevel ? check('table-warm', L.warm, L.warmHint, s.warm, (v) => set({ warm: v })) : null,
      usesLevel
        ? [
            chipGroup(L.levelA, 'level-a', levels, s.a, (lv) => set({ a: lv }), { disabled: off }),
            chipGroup(L.levelB, 'level-b', levels, s.b, (lv) => set({ b: lv }), { disabled: off }),
            h('p', { class: 'muted small' }, L.levelNote, st.mode === 'family' ? ' ' + L.levelFamily : ''),
          ]
        : null,
      h('div', { class: 'actions left' }, btn('table-start', L.start, () => {
        st.table = createTable({ mode: st.mode, game: s.game, a: s.a, b: s.b, kids: s.kids, warm: s.warm });
        go('table');
      }, ' primary')),
    ];
  }

  function tableScreen() {
    const L = T();
    const t = st.table;
    const s = t.state();
    const act = (fn) => () => {
      fn();
      draw();
    };
    const end = h('div', { class: 'modes-end' }, h('button', { type: 'button', class: 'link', ...key('table-end'), onclick: () => go('tableSetup') }, L.close));
    const title = h('h2', { class: 'modes-game-title' }, L.games[s.game]);
    const tag = (lv) => `${L.modes[s.mode]} · ${L.levels[lv]}`;
    if (s.step === 'turn' || s.step === 'pass') {
      const pass = s.step === 'pass';
      return [
        title,
        h('div', { class: 'modes-turn', ...key('table-turn') }, h('p', { class: 'modes-turn-line' }, pass ? L.passOther : L.passPhone), h('p', { class: 'muted' }, pass ? L.passHidden : L.passHint)),
        h('div', { class: 'actions' }, btn('table-take', L.take, act(t.take), ' primary')),
        end,
      ];
    }
    if (s.step === 'choose') {
      return [title, h('p', { class: 'modes-turn-line' }, L.chooseTitle), three(btn('table-truth', L.truth, act(() => t.choose('ask'))), btn('table-dare', L.dare, act(() => t.choose('dare'))), btn('table-notnow', L.notNow, act(t.notNow))), end];
    }
    if (s.step === 'pickA' || s.step === 'pickB') {
      const [a, b] = pairText(s.pair, lang());
      return [
        title,
        h('p', { class: 'modes-hint' }, L.pickOne),
        h('div', { class: 'modes-pair', ...key('table-pair') }, h('button', { type: 'button', class: 'modes-pick modes-pick--a', ...key('table-pick-0'), onclick: act(() => t.choose(0)) }, a), h('button', { type: 'button', class: 'modes-pick modes-pick--b', ...key('table-pick-1'), onclick: act(() => t.choose(1)) }, b)),
        h('div', { class: 'modes-two' }, s.step === 'pickA' ? btn('table-swap', L.swapPair, act(t.swap)) : null, btn('table-notnow', L.notNow, act(t.notNow))),
        end,
      ];
    }
    if (s.step === 'reveal') {
      const words = pairText(s.pair, lang());
      return [
        title,
        h(
          'div',
          { class: `modes-card modes-card--${s.mode}`, ...key('table-reveal'), role: 'status' },
          h('p', { class: 'modes-card-text' }, s.same ? L.same : L.different),
          s.same ? h('p', {}, L.bothPicked(words[s.picks[0]])) : [h('p', {}, L.onePicked(words[s.picks[0]])), h('p', {}, L.otherPicked(words[s.picks[1]]))]
        ),
        h('div', { class: 'actions' }, btn('table-next', L.nextPair, act(t.done), ' primary')),
        end,
      ];
    }
    if (s.step === 'end') {
      return [title, h('p', { class: 'modes-turn-line', ...key('table-ladder-end') }, L.ladderEnd), h('p', { class: 'muted' }, L.ladderEndNote), h('p', { class: 'muted small' }, L.gameHint.ladder), h('div', { class: 'actions' }, btn('table-end', L.done, () => go('tableSetup'), ' primary'))];
    }
    // a card: answer aloud, swap, or not now. Three equal buttons, no reason asked.
    const hint = s.step === 'guess' ? L.guessFirst : s.step === 'answer' ? L.guessThen : s.kind === 'dare' ? L.dareHint : s.kind === 'thanks' ? L.thanksHint : L.aloud;
    const first = s.step === 'guess' ? btn('table-guessed', L.guessed, act(t.said)) : btn('table-answered', L.answered, act(t.done));
    return [
      title,
      s.game === 'ladder' ? h('p', { class: 'muted small', ...key('table-ladder-pos') }, L.ladderPos(s.set, LADDER_SETS, s.pos + 1, s.total)) : null,
      cardBlock(cardText(s.card, lang()), s.mode, s.kind === 'dare' ? L.dare : s.kind === 'ask' ? tag(s.card.level) : L.games[s.game]),
      h('p', { class: 'modes-hint' }, hint),
      three(first, btn('table-swap', L.swap, act(t.swap)), btn('table-notnow', L.notNow, act(t.notNow))),
      end,
    ];
  }

  // ---------- sealed exchange: writing the first answer ----------
  function pickCard(x) {
    const pool = cardsFor({ mode: st.mode, level: x.level, exact: true, warm: x.warm, excluded: x.excluded }).filter((c) => c.id !== x.card);
    const next = shuffle(pool)[0];
    if (next) x.card = next.id;
    else if (x.excluded.has(x.card)) x.card = null;
  }
  function startCompose({ to = '', cap = 'deep' }) {
    st.x = { to, from: mem.from, level: 'light', cap, card: null, answer: '', adult: false, warm: false, excluded: new Set(), added: new Set(), excludedFor: null };
    pickCard(st.x);
    st.screen = 'compose';
    st.err = null;
    draw();
    if (to) loadExcluded();
  }
  function loadExcluded() {
    const x = st.x;
    if (!x) return;
    const name = x.to.trim();
    if (x.excludedFor === name) return;
    x.excludedFor = name;
    // cards left out during this sitting, before the stored list has been read
    x.added = new Set();
    if (!name) {
      x.excluded = new Set();
      return;
    }
    store
      .excludedFor(name)
      .then((set) => {
        if (st.x !== x || x.excludedFor !== name) return;
        x.excluded = new Set([...set, ...x.added]);
        if (x.card && set.has(x.card)) {
          pickCard(x);
          if (st.screen === 'compose') draw();
        }
      })
      .catch(() => {});
  }
  const field = (id, label, hint, value, max, onInput, onBlur) =>
    h(
      'div',
      { class: 'modes-field' },
      h('label', { for: id, class: 'modes-label' }, label),
      h('input', { id, type: 'text', class: 'modes-input', value, maxlength: max, autocomplete: 'off', 'aria-describedby': `${id}-hint`, ...key(id), oninput: (e) => onInput(e.target.value), onblur: onBlur }),
      h('p', { class: 'muted small', id: `${id}-hint` }, hint)
    );
  // the answer field with its counter and the risk note, both updated in place while typing
  function answerField(id, value, onInput, others = () => []) {
    const L = T();
    const left = h('p', { class: 'muted small modes-left', id: `${id}-left`, ...key(`${id}-left`) });
    const note = h('div', { class: 'modes-note', 'aria-live': 'polite' });
    const state = { blocked: false };
    const refresh = (text) => {
      const n = ANSWER_MAX - count(text);
      left.textContent = n >= 0 ? L.left(n) : L.tooLong;
      const res = leaveCheck(text, ...others());
      state.blocked = res.blocked || n < 0;
      // rebuilt only when what it says changes, so a tapped region chip stays
      const kind = res.node ? res.node.dataset.key : '';
      if ((note.firstChild ? note.firstChild.dataset.key : '') !== kind) note.replaceChildren(...(res.node ? [res.node] : []));
    };
    const area = h('textarea', { id, class: 'modes-area', rows: 4, maxlength: ANSWER_MAX * 2, 'aria-describedby': `${id}-left`, ...key(id), oninput: (e) => {
      onInput(e.target.value);
      refresh(e.target.value);
    } });
    area.value = value;
    refresh(value);
    return { nodes: [h('label', { for: id, class: 'modes-label' }, L.answerLabel), area, left, note], state, refresh: () => refresh(area.value) };
  }
  const howItWorks = (open) => h('details', { class: 'lens-more modes-how', open, ...key('x-how') }, h('summary', {}, T().xHow), h('ol', { class: 'modes-steps' }, T().xSteps.map((s) => h('li', {}, s))), h('p', { class: 'small' }, T().xNoServer));
  const limitNote = () => h('p', { class: 'modes-limit', role: 'note', ...key('x-limit') }, T().xLimit);

  function composeScreen() {
    const L = T();
    const x = st.x;
    const card = cardById(x.card);
    const levels = LEVELS.filter((lv) => LEVELS.indexOf(lv) <= LEVELS.indexOf(x.cap)).map((lv) => [lv, L.levels[lv]]);
    let ans = null;
    ans = answerField('x-answer', x.answer, (v) => (x.answer = v), () => [x.from, x.to]);
    const send = async () => {
      if (st.busy) return;
      ans.refresh();
      if (ans.state.blocked) return;
      if (!x.answer.trim() || !x.from.trim() || !x.card) return say(L.needAll);
      if (st.mode === 'family' && !x.adult) return say(L.adultNote);
      st.busy = true;
      try {
        const out = await seal({ mode: st.mode, card: x.card, level: x.level, from: x.from, to: x.to, answer: x.answer, adult: x.adult });
        const rec = { ...out.mine, out: out.payload };
        await store.saveExchange(rec);
        mem.from = x.from.trim();
        st.rec = rec;
        st.x = null;
        st.busy = false;
        go('thread');
      } catch (e) {
        st.busy = false;
        if (e instanceof ExchangeError) {
          if (e.code === 'held') return ans.refresh();
          return say(e.code === 'long' ? L.tooLong : e.code === 'adult' ? L.adultNote : L.needAll);
        }
        say(L.errStore);
      }
    };
    return [
      backLink(),
      h('h2', {}, L.xTitle),
      limitNote(),
      howItWorks(false),
      field('x-to', L.toLabel, L.toHint, x.to, NAME_MAX, (v) => {
        x.to = v;
        ans.refresh();
      }, loadExcluded),
      field('x-from', L.fromLabel, L.fromHint, x.from, NAME_MAX, (v) => {
        x.from = v;
        ans.refresh();
      }),
      chipGroup(L.levelLabel, 'x-level', levels, x.level, (lv) => {
        x.level = lv;
        x.card = null;
        pickCard(x);
        draw();
      }),
      h('p', { class: 'muted small' }, L.levelHint[x.level]),
      st.mode === 'family' ? check('x-warm', L.warm, L.warmHint, x.warm, (v) => {
        x.warm = v;
        if (!v && card && card.presumes) pickCard(x);
        draw();
      }) : null,
      card ? cardBlock(cardText(card, lang()), st.mode, `${L.modes[st.mode]} · ${L.levels[x.level]}`) : null,
      h(
        'div',
        { class: 'modes-two' },
        btn('x-swap', L.swap, () => {
          pickCard(x);
          draw();
        }),
        btn('x-exclude', L.excludeCard, () => {
          const name = x.to.trim();
          if (!name || leaveCheck(name).blocked) return say(L.excludeNeedsName);
          const id = x.card;
          loadExcluded();
          x.added.add(id);
          x.excluded.add(id);
          pickCard(x);
          draw();
          // silent: kept on this phone only, and the other person is never told
          store.exclude(name, id).then(() => say(L.excluded)).catch(() => say(L.errStore));
        })
      ),
      ans.nodes,
      st.mode === 'family' ? [check('x-adult', L.adult, L.adultNote, x.adult, (v) => (x.adult = v))] : null,
      sharedLine(),
      h('div', { class: 'actions left' }, btn('x-seal', L.seal, send, ' primary')),
    ];
  }

  // ---------- sealed exchange: a link came in ----------
  async function open(payload) {
    let msg;
    try {
      msg = parse(payload);
    } catch (_) {
      st.err = 'errBad';
      return go2('error');
    }
    try {
      const rec = await store.getExchange(msg.id).catch(() => null);
      if (msg.kind === 'invite') {
        // my own invite, or one already answered here: show where it stands
        if (rec) {
          st.rec = rec;
          return go2('thread');
        }
        st.invite = msg;
        st.mode = msg.mode;
        return go2('open');
      }
      if (!rec) throw new ExchangeError('other');
      if (msg.kind === 'reply') {
        if (rec.role !== 'a') throw new ExchangeError('other');
        if (rec.state === 'sent') {
          const r = await readReply(rec, msg);
          st.rec = { ...r.mine, out: r.payload };
          await store.saveExchange(st.rec);
        } else st.rec = rec;
        return go2('thread');
      }
      if (rec.role !== 'b') throw new ExchangeError('other');
      if (rec.state === 'answered') {
        const r = await readKey(rec, msg);
        st.rec = { ...r.mine, out: null };
        await store.saveExchange(st.rec);
      } else st.rec = rec;
      return go2('thread');
    } catch (e) {
      st.err = e instanceof ExchangeError ? (e.code === 'mismatch' ? 'errMismatch' : e.code === 'other' ? 'errOther' : 'errBad') : 'errStore';
      return go2('error');
    }
  }
  function go2(screen) {
    st.screen = screen;
    draw();
  }

  function openScreen() {
    const L = T();
    const inv = st.invite;
    const card = cardById(inv.card);
    return [
      h('h2', { ...key('x-open-title') }, L.openTitle(inv.from)),
      cardBlock(cardText(card, lang()), inv.mode, `${L.modes[inv.mode]} · ${L.levels[inv.level]}`),
      h('p', {}, L.openLead),
      inv.mode === 'family' ? h('p', { class: 'modes-limit', role: 'note', ...key('x-open-adult') }, L.openAdult) : null,
      h('p', { class: 'muted small' }, L.openChoice),
      three(
        btn('x-answer-go', L.answer, () => {
          st.reply = { answer: '', adult: false };
          go('openAnswer');
        }),
        // a swap starts a new exchange the other way with another card, no deeper than this one
        btn('x-open-swap', L.swap, () => {
          const from = inv.from;
          st.invite = null;
          startCompose({ to: from, cap: inv.level });
        }),
        btn('x-open-notnow', L.notNow, () => close && close())
      ),
      inv.from
        ? h('div', { class: 'modes-links' }, h('button', { type: 'button', class: 'link', ...key('x-open-exclude'), onclick: () => store.exclude(inv.from, inv.card).then(() => say(L.excluded)).catch(() => say(L.errStore)) }, L.excludeCard))
        : null,
      limitNote(),
      howItWorks(false),
    ];
  }

  function openAnswerScreen() {
    const L = T();
    const inv = st.invite;
    const r = st.reply;
    const ans = answerField('x-reply', r.answer, (v) => (r.answer = v));
    const send = async () => {
      if (st.busy) return;
      ans.refresh();
      if (ans.state.blocked) return;
      if (!r.answer.trim()) return say(L.needAll);
      if (inv.mode === 'family' && !r.adult) return say(L.adultNote);
      st.busy = true;
      try {
        const out = await reply(inv, { answer: r.answer, adult: r.adult });
        const rec = { ...out.mine, out: out.payload };
        await store.saveExchange(rec);
        st.rec = rec;
        st.invite = null;
        st.reply = null;
        st.busy = false;
        go('thread');
      } catch (e) {
        st.busy = false;
        if (e instanceof ExchangeError) return e.code === 'held' ? ans.refresh() : say(e.code === 'long' ? L.tooLong : e.code === 'adult' ? L.adultNote : L.errBad);
        say(L.errStore);
      }
    };
    return [
      backLink('open'),
      h('h2', {}, L.openTitle(inv.from)),
      cardBlock(cardText(cardById(inv.card), lang()), inv.mode, `${L.modes[inv.mode]} · ${L.levels[inv.level]}`),
      ans.nodes,
      inv.mode === 'family' ? check('x-adult', L.adult, L.adultNote, r.adult, (v) => (r.adult = v)) : null,
      sharedLine(),
      h('div', { class: 'actions left' }, btn('x-reply-send', L.seal, send, ' primary')),
    ];
  }

  // ---------- sealed exchange: one exchange, wherever it stands ----------
  function linkBox(payload, title, lead) {
    const L = T();
    const url = linkFor(payload, location.origin + location.pathname);
    const area = h('textarea', { class: 'modes-link', rows: 3, readonly: true, 'aria-label': L.linkLabel, ...key('x-link'), onfocus: (e) => e.target.select() });
    area.value = url;
    const copy = async () => {
      try {
        await navigator.clipboard.writeText(url);
        say(L.copied);
      } catch (_) {
        area.focus();
        area.select();
        say(L.copyFailed);
      }
    };
    let qr = null;
    if (url.length <= QR_MAX) {
      const box = h('div', { class: 'modes-qr', ...key('x-qr') });
      // numbers and path data only; the label is escaped inside qrSvg
      box.innerHTML = qrSvg(url, { label: L.qrAlt });
      qr = h('div', { class: 'modes-qr-wrap' }, h('h3', {}, L.qrTitle), h('p', { class: 'muted small' }, L.qrHint), box);
    } else qr = h('p', { class: 'muted small', ...key('x-qr-long') }, L.qrTooLong);
    return h(
      'div',
      { class: 'modes-send', ...key('x-send') },
      h('h3', {}, title),
      h('p', {}, lead),
      h(
        'div',
        { class: 'modes-two' },
        typeof navigator.share === 'function' ? btn('x-share', L.share, () => navigator.share({ url }).catch(() => {}), ' primary') : null,
        btn('x-copy', L.copy, copy, typeof navigator.share === 'function' ? '' : ' primary')
      ),
      area,
      qr
    );
  }

  // The other person's words: checked before they are drawn. A match pauses with the help
  // lines for someone worried about another person; the answer is one tap away, not deleted.
  function theirAnswer(rec) {
    const L = T();
    const text = rec.theirAnswer;
    const found = checkRisk(text);
    if (holdsBack(found) && !st.shown.has(rec.id)) {
      return h(
        'div',
        { class: 'll-help modes-help', role: 'note', ...key('x-incoming-help') },
        h('h3', {}, L.incomingTitle),
        h('p', {}, L.incomingBody),
        helpList(h, getLang(), found.risk ? found : ['others-support']),
        h('div', { class: 'actions left' }, btn('x-incoming-show', L.showAnswer, () => {
          st.shown.add(rec.id);
          draw();
        }))
      );
    }
    return h('blockquote', { class: 'modes-answer', ...key('x-their-answer') }, text);
  }

  function threadScreen() {
    const L = T();
    const rec = st.rec;
    const card = cardById(rec.card);
    const name = shownName(rec.label);
    const both = rec.state === 'replied' || rec.state === 'open';
    const theirs = both && typeof rec.theirAnswer === 'string' ? theirAnswer(rec) : h('p', { class: 'modes-pending', ...key('x-their-pending') }, rec.state === 'answered' ? L.notOpen : L.waiting);
    const out =
      rec.out && rec.state === 'sent'
        ? linkBox(rec.out, L.sentTitle, L.sentLead)
        : rec.out && rec.state === 'answered'
          ? linkBox(rec.out, L.replyTitle, L.replyLead)
          : rec.out && rec.state === 'replied'
            ? linkBox(rec.out, L.keyTitle, L.keyLead)
            : null;
    const forget = h(
      'details',
      { class: 'lens-more modes-forget', ...key('x-forget') },
      h('summary', {}, name ? L.unpair : L.deleteOne),
      h('p', { class: 'small' }, L.unpairNote),
      name ? check('x-unpair-answers', L.unpairAnswers, null, st.unpairAnswers !== false, (v) => (st.unpairAnswers = v)) : null,
      h(
        'div',
        { class: 'modes-two' },
        btn('x-delete', L.deleteOne, () => store.deleteExchange(rec.id).then(() => {
          say(L.unpaired);
          home();
        }).catch(() => say(L.errStore))),
        name
          ? btn('x-unpair', L.unpairGo, () => store.unpair(rec.label, { answers: st.unpairAnswers !== false }).then(() => {
              say(L.unpaired);
              home();
            }).catch(() => say(L.errStore)))
          : null
      )
    );
    return [
      backLink(),
      h('h2', { ...key('x-thread-title') }, both ? L.revealTitle : L.threadTitle),
      h('p', { class: 'muted small' }, L.with(name)),
      cardBlock(cardText(card, lang()), rec.mode, `${L.modes[rec.mode]} · ${L.levels[rec.level]}`),
      h(
        'div',
        { class: 'modes-answers', ...key('x-answers') },
        h('div', { class: 'modes-side' }, h('h3', {}, L.mine), h('blockquote', { class: 'modes-answer', ...key('x-my-answer') }, rec.myAnswer)),
        h('div', { class: 'modes-side' }, h('h3', {}, L.theirs), theirs)
      ),
      out,
      rec.state === 'replied' ? h('p', { class: 'muted small' }, L.keySent) : null,
      rec.state === 'answered' || rec.state === 'sent' ? limitNote() : null,
      sharedLine(),
      forget,
    ];
  }

  // ---------- paste a link, errors, for me only ----------
  function pasteScreen() {
    const L = T();
    const note = h('div', { class: 'modes-note', 'aria-live': 'polite' });
    const tryOpen = () => {
      // a pasted link is free text like any other field
      const found = checkRisk(st.paste);
      if (found.risk) return note.replaceChildren(h('div', { class: 'll-help modes-help', role: 'note', ...key('modes-risk') }, h('h3', {}, L.riskTitle), helpList(h, getLang(), found)));
      const payload = payloadOf(st.paste);
      if (!payload) return note.replaceChildren(h('p', { class: 'modes-limit', role: 'alert', ...key('paste-error') }, L.errBad));
      st.paste = '';
      st.screen = 'loading';
      draw();
      open(payload);
    };
    const area = h('textarea', { id: 'x-paste', class: 'modes-link', rows: 4, ...key('x-paste'), oninput: (e) => (st.paste = e.target.value) });
    area.value = st.paste;
    return [backLink(), h('h2', {}, L.pasteTitle), h('label', { for: 'x-paste', class: 'modes-label' }, L.pasteLabel), area, note, h('div', { class: 'actions left' }, btn('x-paste-open', L.pasteOpen, tryOpen, ' primary'))];
  }
  function errorScreen() {
    const L = T();
    return [h('h2', {}, L.xTitle), h('p', { class: 'modes-limit', role: 'alert', ...key('x-error') }, L[st.err] || L.errBad), h('div', { class: 'actions left' }, btn('modes-home', L.title, home, ' primary'))];
  }
  function forMeScreen() {
    const L = T();
    return [
      backLink(),
      h('h2', {}, L.meTitle),
      h('p', { class: 'modes-lead' }, L.meLead),
      h('ul', { class: 'modes-me', ...key('forme-list') }, FOR_ME.map((c) => h('li', {}, cardText(c, lang())))),
      h('div', { class: 'modes-links' }, h('button', { type: 'button', class: 'link', 'aria-expanded': st.meHelp ? 'true' : 'false', ...key('forme-help'), onclick: () => {
        st.meHelp = !st.meHelp;
        draw();
      } }, L.meHelp)),
      // the protection lines lead (113 in Taiwan, the domestic violence hotline in the US)
      st.meHelp ? h('div', { class: 'll-help modes-help', role: 'note', ...key('forme-help-list') }, h('p', {}, L.meHelpBody), helpList(h, getLang(), ['control'])) : null,
    ];
  }

  const screens = { home: homeScreen, tableSetup, table: tableScreen, compose: composeScreen, open: openScreen, openAnswer: openAnswerScreen, thread: threadScreen, paste: pasteScreen, error: errorScreen, forMe: forMeScreen };
  return (rerender) => {
    redraw = rerender;
    const body = st.screen === 'loading' ? [h('h2', {}, T().xTitle), h('p', { class: 'muted', role: 'status' }, '…')] : (screens[st.screen] || homeScreen)();
    return h('div', { class: 'modes', 'data-screen': st.screen, ...key('modes') }, body);
  };
}
