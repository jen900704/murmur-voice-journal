// Today's composer: one small act (a line typed, or a few seconds spoken) and three ways of
// looking at it afterwards. The steps here:
//   grid   想說哪方面的事？ nine areas (九宮格); one tap on today's question skips it
//   write  one question from the deck, a text field whose counted words light up as they are
//          typed (the language mirror, live), a microphone, and 下一步
// What happens after 下一步 (the three doors, saving once) is in js/app.js. Text that matches
// the risk check is never lit, counted or drawn: help lines are shown and the words stay.
import { loc, pick, mirrorOk } from './locale.js';
import { checkRisk, holdsBack, softOnly, softLine, helpList } from './safety.js';
import { icon, lineIcon } from './icons.js';
import { AREAS, areaById, allQuestions, pickQuestion, DECK } from './questions.js';
import { canDictateLocally } from './dictate.js';
import { setMascot, restingState } from './mascot.js';
import { play } from './motion.js';

const S = {
  'zh-TW': {
    gridTitle: '想說哪方面的事？',
    gridLabel: '九個方面',
    startTag: '今天的一題',
    skipGo: '寫一句就好',
    areaChange: '換一個方面',
    shuffle: '換一題',
    placeholder: '想到什麼就寫，一句也可以',
    fieldLabel: '你的回答',
    litLabel: '你打的字，數到的字會亮起來',
    next: '下一步',
    needText: '先寫一句，或按麥克風用說的。',
    speak: '用說的',
    speakLocal: '用說的（在這台裝置上轉成文字）',
    how: '寫一句或說一段，就可以換角度看、看字裡的線索、看聲音。都留在這支手機。',
    riskTitle: '先停一下',
    riskBody: '你寫的內容裡，有些字讓我們想先把這些電話放在這裡。你寫的字都還在，沒有被刪掉。',
    riskGo: '繼續下一步',
    back: () => '回頭問一句，引用的是你自己寫過的字',
    notToday: '今天不要回頭問',
    aiAsk: '請 AI 依我最近寫的出一題',
    aiTagDevice: 'AI 出的題目（在這台裝置上產生）',
    aiTagCloud: 'AI 出的題目（用你的金鑰，最近寫的幾句會送到 Anthropic）',
    aiNone: '這次沒有合適的題目，先用原本的。',
    aiWorking: '想一題中…',
  },
  en: {
    gridTitle: 'What would you like to talk about?',
    gridLabel: 'Nine areas',
    startTag: "Today's question",
    skipGo: 'Write one line',
    areaChange: 'Change area',
    shuffle: 'Another question',
    placeholder: 'Whatever comes to mind. One line is enough',
    fieldLabel: 'Your answer',
    litLabel: 'What you typed, with the counted words lit',
    next: 'Next',
    needText: 'Write a line first, or tap the microphone and say it.',
    speak: 'Say it',
    speakLocal: 'Say it (turned into text on this device)',
    how: 'Write a line or say a few words. Then look from another angle, see the clues in your words, or see your voice. It all stays on this phone.',
    riskTitle: 'One moment',
    riskBody: 'Some of what you wrote made us want to put these lines here first. Your words are still there; nothing was deleted.',
    riskGo: 'Go on to the next step',
    back: () => 'A follow-up, quoting your own earlier words',
    notToday: 'Not today',
    aiAsk: 'Ask the AI for a question from my recent writing',
    aiTagDevice: 'Question written by AI (made on this device)',
    aiTagCloud: 'Question written by AI (with your key; a few recent lines are sent to Anthropic)',
    aiNone: 'No suitable question this time. Keeping this one.',
    aiWorking: 'Thinking of one…',
  },
};

export const RECENT_KEY = 'recentQuestions';

export function createComposer({ h, add, getLang, render, toast, getState, recStage, onNext, exchangeBox, db, aiQuestion }) {
  const L = () => S[getLang()] || S['zh-TW'];
  const c = { noBack: '', stage: 'grid', text: '', area: null, q: null, riskPause: false, riskOk: '', recent: null, local: null, flip: 0, lit: 0, ai: '', fromTile: null };
  let clues = null;
  let cluesWait = null;
  const loadClues = () => (cluesWait = cluesWait || import('./langlab/clues.js').then((m) => (clues = m)).catch(() => (cluesWait = null)));

  // which question is on the card: one chosen here, else the shared link's, else the day's
  function question() {
    const st = getState();
    if (c.q) return c.q;
    const all = allQuestions(getLang());
    return all[(st.askIndex ?? st.promptIndex) % all.length];
  }

  // earlier answers that may be quoted back: the person's own, short, and clear of the risk check
  function pastAnswers() {
    return getState()
      .entries.filter((e) => !e.demo && !e.noQuote && e.qid && e.note && DECK.some((q) => q.id === e.qid) && !holdsBack(e.note))
      .slice(-12)
      .map((e) => ({ qid: e.qid, text: e.note }));
  }
  function areaCounts() {
    const since = Date.now() - 30 * 86400000;
    const counts = {};
    for (const e of getState().entries) if (!e.demo && e.topic && e.createdAt >= since) counts[e.topic] = (counts[e.topic] || 0) + 1;
    return counts;
  }
  // the latest mood rating: 'low' (2 or under), 'ok', or 'unknown' when there is none in the
  // last 36 hours. Not knowing is not the same as fine.
  function mood() {
    const rated = getState().entries.filter((e) => !e.demo && Number.isFinite(e.mood));
    const last = rated[rated.length - 1];
    if (!last || Date.now() - last.createdAt > 36 * 3600 * 1000) return 'unknown';
    return last.mood <= 2 ? 'low' : 'ok';
  }
  function remember(q) {
    c.recent = [...(c.recent || []), q.id].slice(-24);
    db.setSetting(RECENT_KEY, c.recent).catch(() => {});
  }
  function draw(area) {
    // a follow-up is held back for the rest of a day it was declined on; the mood decides the rest
    const hold = c.noBack === new Date().toDateString();
    const q = pickQuestion({ lang: getLang(), area, recent: c.recent || [], counts: areaCounts(), answers: hold ? [] : pastAnswers(), mood: mood() });
    c.q = q;
    c.ai = '';
    remember(q);
    const st = getState();
    st.askIndex = null;
    if (Number.isInteger(q.index)) st.promptIndex = q.index;
    return q;
  }

  const heroMumu = () => document.querySelector('.view.today .lens-hero .mumu');
  function mumu(state, cls) {
    const m = heroMumu();
    if (!m) return;
    if (state) setMascot(m, state);
    if (cls) play(m, cls);
  }

  // ---------- the lit line under the field ----------
  function light(lit, text) {
    const t = text.trim();
    if (!t) {
      lit.hidden = true;
      lit.replaceChildren();
      c.lit = 0;
      return;
    }
    lit.hidden = false;
    const found = checkRisk(text);
    if (found.risk) {
      // nothing is lit or counted from text that matches; the words stay in the field
      c.lit = 0;
      // the list is rebuilt only when what was found changes, so a tapped region chip stays
      const kinds = found.kinds.join(' ');
      const shown = lit.querySelector('[data-key="composer-live-help"]');
      if (!shown || shown.dataset.kinds !== kinds) lit.replaceChildren(h('div', { class: 'll-help', role: 'note', 'data-key': 'composer-live-help', 'data-kinds': kinds }, h('h3', {}, L().riskTitle), h('p', {}, L().riskBody), helpList(h, getLang(), found)));
      return;
    }
    // a phrase that was denied or is in the past: no pause, one quiet line under the marks
    const quiet = softOnly(found) ? softLine(h, getLang(), found) : null;
    // no word lists for Japanese or Spanish yet: the words are shown plain, with no marks
    if (!mirrorOk(getLang())) {
      lit.replaceChildren(h('p', { class: 'composer-lit-text' }, text.slice(0, 600)), ...(quiet ? [quiet] : []));
      return;
    }
    if (!clues) {
      // one redraw when the word lists arrive, however many keys were pressed while waiting:
      // a second redraw would find nothing new and take the pop away from the first marks
      if (!c.waiting) {
        c.waiting = true;
        loadClues().then(() => {
          c.waiting = false;
          if (clues && lit.isConnected) light(lit, c.text);
        });
      }
      lit.replaceChildren(h('p', { class: 'composer-lit-text' }, text.slice(0, 600)), ...(quiet ? [quiet] : []));
      return;
    }
    const marks = clues.findClues(text, { max: 600 });
    const nodes = clues.litNodes(h, text.slice(0, 600), marks.spans);
    // marks that are new since the last keystroke pop in, one after another
    let n = 0;
    let fresh = 0;
    for (const node of nodes) {
      if (node.nodeType !== 1) continue;
      if (n >= c.lit) {
        node.classList.add('is-new');
        node.style.setProperty('--i', String(fresh++));
      }
      n++;
    }
    if (n > c.lit) mumu(null, 'mumu-nod');
    c.lit = n;
    lit.replaceChildren(h('p', { class: 'composer-lit-text' }, nodes), ...(quiet ? [quiet] : []));
  }

  // ---------- the first screen: one question, one way forward ----------
  // Today opens on the day's question and one button (寫一句就好). Everything else (the
  // nine areas, the microphone) waits in Today's 更多方式 fold, built in js/app.js from
  // areas() and mic() below.
  function start() {
    const s = L();
    const q = question();
    return [
      h('p', { class: 'start-tag', id: 'composer-start-tag' }, s.startTag),
      h('h2', { class: 'hero-title prompt-text start-q', id: 'composer-start-q', 'data-key': 'start-q' }, q.text),
      // one tap straight to typing, on today's question
      h(
        'button',
        {
          type: 'button',
          class: 'btn primary hero-btn composer-skip',
          'data-key': 'composer-skip',
          'aria-describedby': 'composer-start-q',
          onclick: () => {
            c.stage = 'write';
            c.fromTile = null;
            render();
            toTop();
            focusField();
          },
        },
        s.skipGo
      ),
    ];
  }

  // ---------- the nine areas (inside 更多方式) ----------
  function areas() {
    const s = L();
    return [
      h('h3', { class: 'more-head composer-grid-title', id: 'composer-grid-title' }, s.gridTitle),
      h(
        'div',
        { class: 'nine', role: 'group', 'aria-labelledby': 'composer-grid-title', 'data-key': 'nine-grid' },
        AREAS.map((a, i) =>
          h(
            'button',
            {
              type: 'button',
              class: `nine-tile nine-${a.id}`,
              style: `--i:${i}`,
              'data-key': `area-${a.id}`,
              onclick: () => {
                c.area = a.id;
                c.fromTile = i;
                c.stage = 'write';
                draw(a.id);
                render();
                toTop();
                focusField();
              },
            },
            h('span', { class: 'nine-icon', 'aria-hidden': 'true' }, lineIcon(a.id, { size: 28 })),
            h('span', { class: 'nine-name' }, pick(a, getLang()))
          )
        )
      ),
    ];
  }

  // The grid is taller than the question card, so a tap on a lower tile can leave the page
  // scrolled past the new card. Start the card from the top; focusing then scrolls only if the
  // field is still out of view.
  function toTop() {
    if (typeof window !== 'undefined' && window.scrollTo) window.scrollTo(0, 0);
  }

  function focusField() {
    const ta = document.querySelector('#composer-text');
    if (ta) ta.focus({ preventScroll: false });
  }

  // ---------- the question card and the field ----------
  function write(idle) {
    const s = L();
    const q = question();
    const area = areaById(c.area);
    const st = getState();
    const lit = h('div', { class: 'composer-lit', 'data-key': 'composer-lit', role: 'group', 'aria-label': s.litLabel, hidden: true });
    const ta = h('textarea', {
      id: 'composer-text',
      class: 'composer-text',
      rows: '3',
      maxlength: '2000',
      placeholder: s.placeholder,
      'aria-label': s.fieldLabel,
      'data-key': 'composer-text',
      onfocus: () => {
        loadClues();
        mumu('listen');
      },
      onblur: () => mumu(restingState()),
      oninput: (e) => {
        c.text = e.target.value;
        if (c.riskPause && !checkRisk(c.text).risk) {
          c.riskPause = false;
          return render();
        }
        light(lit, c.text);
      },
    });
    ta.value = c.text;
    c.lit = Infinity; // a redraw shows the marks at rest; only new ones pop
    light(lit, c.text);
    if (!Number.isFinite(c.lit)) c.lit = 0;
    const flip = c.flip;
    c.flip = 0;
    const from = c.fromTile;
    c.fromTile = null;
    return [
      h(
        'div',
        { class: 'q-card' + (flip ? ' is-flipping' : '') + (from !== null ? ' from-tile' : ''), 'data-key': 'q-card', style: from !== null ? `--fx:${(from % 3) - 1};--fy:${Math.floor(from / 3) - 1}` : null },
        area
          ? h(
              'p',
              { class: 'q-area' },
              h('span', { class: 'q-area-name', 'data-key': 'q-area' }, h('span', { 'aria-hidden': 'true' }, icon(area.icon, { size: 18 })), pick(area, getLang())),
              idle ? h('button', { type: 'button', class: 'link q-area-change', 'data-key': 'composer-area-clear', onclick: () => ((c.stage = 'grid'), (c.area = null), (c.q = null), render()) }, s.areaChange) : null
            )
          : null,
        // a follow-up is labelled as one, and can be turned away for today
        q.quote
          ? h(
              'p',
              { class: 'q-tag', 'data-key': 'q-back-tag' },
              s.back(),
              idle
                ? h('button', { type: 'button', class: 'link q-notoday', 'data-key': 'q-not-today', onclick: () => {
                    c.noBack = new Date().toDateString();
                    draw(c.area);
                    c.flip = 1;
                    render();
                  } }, s.notToday)
                : null
            )
          : null,
        c.ai ? h('p', { class: 'q-tag', 'data-key': 'q-ai-tag' }, c.ai === 'device' ? s.aiTagDevice : s.aiTagCloud) : null,
        // a follow-up: their earlier answer, whole and exact, then one open question
        q.lead ? h('p', { class: 'q-lead', 'data-key': 'q-lead' }, q.lead) : null,
        h('h2', { class: 'prompt-text q-text', 'data-key': 'q-text', 'aria-live': 'polite' }, q.text),
        idle
          ? h(
              'button',
              {
                type: 'button',
                class: 'q-dice',
                'data-key': 'new-prompt',
                'aria-label': s.shuffle,
                title: s.shuffle,
                onclick: () => {
                  draw(c.area);
                  c.flip = 1;
                  render();
                },
              },
              icon('dice', { size: 24 })
            )
          : null
      ),
      idle
        ? h(
            'div',
            { class: 'composer-links' },
            Number.isInteger(q.index) && !c.ai ? exchangeBox(q.text, q.index, st.askIndex !== null) : null,
            aiQuestion && aiQuestion.available() ? h('button', { type: 'button', class: 'link q-ai', 'data-key': 'q-ai', onclick: askAi }, s.aiAsk) : null
          )
        : null,
      idle ? ta : null,
      idle ? lit : null,
      idle && c.riskPause
        ? h(
            'div',
            { class: 'll-help composer-pause', role: 'alert', 'data-key': 'composer-pause' },
            h('h3', {}, s.riskTitle),
            h('p', {}, s.riskBody),
            helpList(h, getLang(), checkRisk(c.text)),
            h('button', { type: 'button', class: 'btn', 'data-key': 'composer-continue', onclick: () => ((c.riskOk = c.text), next()) }, s.riskGo)
          )
        : null,
    ];
  }

  async function askAi() {
    const s = L();
    toast(s.aiWorking);
    const out = await aiQuestion.ask().catch(() => null);
    if (!out) return toast(s.aiNone);
    c.q = { id: 'ai', area: c.area, level: 'light', text: out.question };
    c.ai = out.source;
    c.flip = 1;
    render();
  }

  function next() {
    const text = c.text.trim();
    if (!text) {
      toast(L().needText);
      return focusField();
    }
    // help comes first; the person decides whether to go on, and nothing is deleted
    if (checkRisk(text).risk && c.riskOk !== c.text) {
      c.riskPause = true;
      render();
      const p = document.querySelector('[data-key="composer-pause"]');
      if (p) p.scrollIntoView({ block: 'center' });
      return;
    }
    mumu('happy', 'mumu-hop');
    onNext(draft());
  }

  // what the composer holds now, for the entry that will be saved once
  function draft() {
    const q = question();
    return { text: c.text.trim(), topic: c.area, qid: q.id, prompt: q.lead ? `${q.lead} ${q.text}` : q.text };
  }

  function view() {
    const st = getState();
    const s = L();
    const idle = st.phase === 'idle' || st.phase === 'error';
    const wrap = h('div', { class: `composer composer--${idle ? c.stage : 'busy'}`, 'data-key': 'composer', 'data-stage': idle ? c.stage : st.phase });
    if (c.recent === null) {
      c.recent = [];
      db.getSetting(RECENT_KEY, []).then((r) => (c.recent = Array.isArray(r) ? r.filter((x) => typeof x === 'string').slice(-24) : [])).catch(() => {});
    }
    const starting = idle && c.stage === 'grid';
    add(wrap, starting ? start() : write(idle));
    if (st.phase === 'error') add(wrap, h('p', { class: 'error', role: 'alert' }, st.error));
    // the microphone and the way on. On the first screen the microphone waits in 更多方式.
    if (!starting) {
      add(
        wrap,
        h('div', { class: 'composer-actions' }, micBox(idle), idle ? h('button', { type: 'button', class: 'btn primary hero-btn composer-next', 'data-key': 'composer-next', onclick: next }, s.next) : null)
      );
    }
    return wrap;
  }

  // Ask the browser about on-device speech only once the person reaches for the microphone,
  // not on every visit: the check is not needed until then.
  function probeLocal() {
    if (c.local !== null || getState().localSpeech !== true) return;
    c.local = false;
    canDictateLocally(getLang()).then((ok) => {
      c.local = ok;
      if (ok && getState().phase === 'idle') render();
    });
  }
  function micBox(idle) {
    const s = L();
    return h('div', { class: 'composer-mic', onpointerdown: probeLocal, onfocusin: probeLocal }, recStage(), idle ? h('span', { class: 'composer-mic-label', 'data-key': 'mic-label' }, c.local ? s.speakLocal : s.speak) : null);
  }
  // the microphone as a row of its own, for Today's 更多方式 fold
  function mic() {
    return [h('div', { class: 'composer composer--grid more-mic' }, h('div', { class: 'composer-actions' }, micBox(true)))];
  }

  return {
    view,
    areas,
    mic,
    // 'grid' is the first screen (the day's question and one button), 'write' the field
    stage: () => c.stage,
    how: () => L().how,
    draft,
    hasText: () => !!c.text.trim(),
    localDictation: () => c.local === true,
    // back to the field with the words kept (改一下)
    edit(text) {
      c.text = text;
      c.stage = 'write';
    },
    setText(text) {
      c.text = text;
    },
    // after saving: an empty field, the grid again, and the day's question
    reset() {
      c.text = '';
      c.area = null;
      c.q = null;
      c.ai = '';
      c.stage = 'grid';
      c.riskPause = false;
      c.riskOk = '';
      c.lit = 0;
    },
    // a shared #ask link or a new day: show that question
    follow() {
      c.q = null;
      c.ai = '';
    },
    write() {
      c.stage = 'write';
    },
  };
}

loc('composer', S);
