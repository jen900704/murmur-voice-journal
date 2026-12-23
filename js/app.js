import { icon, lineIcon } from './icons.js';
import { world, worldFront, timeOfDay, SKY } from './world.js';
import { t, setLang, getLang, detectLang, offersNewLanguage, STRINGS, IMPORTED, STORAGE_DOWN, STAGE } from './i18n.js';
import { lkey, pick as pickText, marks, LOCALES, htmlLang, intlTag, loadLocale, fmtList, mirrorOk } from './locale.js';
import { Recorder, decodeToMono16k, isSupported, TARGET_SR } from './recorder.js';
import { FEATURE_INFO, FEATURE_VERSION, median } from './features.js';
import { personalBaseline, baselineK, spearman, fmtR, mad, distinctCount } from './stats.js';
import { glyph, ringPath, lineChart } from './viz.js';
import * as db from './db.js';
import { createNightView, isEvening } from './night-view.js';
import { createExtras } from './extras.js';
import { createIdeas } from './inspire/ideas-view.js';
import { createOracle } from './oracle/entry.js';
import { checkRisk, softOnly, softLine, helpList } from './safety.js';
import { MODELS as AI_MODELS } from './ai-models.js';
import { DAILY, promptOfDay } from './prompts.js';
import { breatheSheet } from './breathe.js';
import { cleanEntry, cleanNight, cleanSession } from './validate.js';
import { LENSES } from './lenses.js';
import { calmSheet } from './calm.js';
import { mascot, setMascot, restingState } from './mascot.js';
import { createComposer } from './composer.js';
import { fold } from './fold.js';
import { allQuestions, AREAS, areaById } from './questions.js';
import { startLocalDictation } from './dictate.js';

const MIN_SECONDS = 5;
const MAX_SECONDS = 90;
const TARGET_SECONDS = 30; // the arc on the record button closes here; it is a guide, not a rule
const BASELINE_MIN = 10;
const LINKS_MIN = 20;
const MIN_DISTINCT = 5; // distinct feature values needed for a correlation
const MIN_DISTINCT_RATINGS = 3;
const RING_SIZE = 260;

const state = {
  tab: 'today',
  phase: 'idle',
  promptIndex: 0,
  recorder: null,
  maxTimer: null,
  levels: new Array(72).fill(0),
  pending: null, // { features, blob, mood, energy, note, capture }
  error: '',
  entries: [],
  keepAudio: true,
  metric: 'f0MedianHz',
  detailId: null,
  detailOpener: null,
  detailUrl: null,
  sheetFn: null,
  journalMode: 'voice',
  askIndex: null,
  storageDown: false, // storage did not answer at launch; nothing can be saved
  clockDay: '', // the date and evening state Today was last drawn for
  clockEvening: false,
};

const $ = (sel, root = document) => root.querySelector(sel);

function h(tag, attrs = {}, ...children) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') n.className = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    n.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return n;
}

// Element.append prints null as text; skip empty children instead.
function add(parent, ...kids) {
  parent.append(...kids.flat(Infinity).filter((k) => k !== null && k !== undefined && k !== false));
  return parent;
}

function uid() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return 'id-' + Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function fmtFeature(key, v) {
  const info = FEATURE_INFO.find((f) => f.key === key);
  if (!Number.isFinite(v) || !info) return '–';
  const val = v * (info.scale || 1);
  const unit = (t('units') || {})[info.unit] ?? info.unit;
  return `${val.toFixed(info.digits)} ${unit}`.replace(' %', '%');
}

function fmtDate(ts, opts) {
  return new Intl.DateTimeFormat(intlTag(getLang()), opts).format(new Date(ts));
}

function toast(msg) {
  const tEl = $('#toast');
  tEl.textContent = msg;
  tEl.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => tEl.classList.remove('show'), 2800);
}

// ---------- which entries are compared with which ----------
// Demo entries are used only while there are no real ones. Entries from an older
// feature version, or with recording-quality problems, are not pooled.
function usable(e) {
  return e.features && e.features.ok && e.featureVersion === FEATURE_VERSION;
}
function hasReal() {
  return state.entries.some((e) => !e.demo && usable(e));
}
// The entries a value is compared with. A real recording is only ever compared with real
// ones, and a demo entry only with demo ones; Trends shows demo data until real data exists.
function pool({ before, demo } = {}) {
  const useDemo = demo === undefined ? !hasReal() : demo;
  return state.entries.filter(
    (e) =>
      usable(e) &&
      !!e.demo === useDemo &&
      !(e.features.quality && e.features.quality.flags && e.features.quality.flags.length) &&
      (before === undefined || e.createdAt < before)
  );
}

// ---------- analysis ----------
let worker = null;
function getWorker() {
  if (worker !== null) return worker;
  try {
    worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
  } catch (_) {
    worker = false;
  }
  return worker;
}

async function runAnalysis(samples) {
  const w = getWorker();
  if (w) {
    try {
      return await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('timeout')), 20000);
        w.onmessage = (ev) => {
          clearTimeout(timer);
          ev.data.ok ? resolve(ev.data.features) : reject(new Error(ev.data.error));
        };
        w.onerror = (e) => {
          clearTimeout(timer);
          reject(e);
        };
        w.postMessage({ samples, sampleRate: TARGET_SR });
      });
    } catch (_) {
      // stop the worker so it does not keep running next to the fallback below
      try {
        w.terminate();
      } catch (e) {
        /* already gone */
      }
      worker = false;
    }
  }
  const { analyze } = await import('./features.js');
  await new Promise((r) => setTimeout(r, 30));
  return analyze(samples, TARGET_SR);
}

// ---------- recording flow ----------
async function startRecording() {
  if (state.phase === 'recording' || state.phase === 'analyzing' || startRecording.busy) return;
  if (!isSupported()) {
    state.phase = 'error';
    state.error = t('micUnsupported');
    return render();
  }
  startRecording.busy = true;
  state.recorder = new Recorder();
  try {
    await state.recorder.start();
  } catch (err) {
    startRecording.busy = false;
    state.recorder.cleanup();
    state.recorder = null;
    state.phase = 'error';
    const name = err && err.name;
    state.error =
      name === 'NotAllowedError' || name === 'SecurityError'
        ? t('micDenied')
        : name === 'NotFoundError' || name === 'OverconstrainedError'
        ? t('micMissing')
        : name === 'NotReadableError'
        ? t('micBusy')
        : t('micFailed') + (err && err.message ? ` (${err.message})` : '');
    return render();
  }
  startRecording.busy = false;
  // the person may have left this screen while the permission prompt was open
  if (state.tab !== 'today' || (state.phase !== 'idle' && state.phase !== 'error')) {
    state.recorder.cancel();
    state.recorder = null;
    return;
  }
  state.levels.fill(0);
  state.phase = 'recording';
  // words from speech only where the browser recognises speech on this device (js/dictate.js)
  state.dictation = null;
  const track = state.recorder.stream && state.recorder.stream.getAudioTracks()[0];
  // only when the person has turned it on in About: asking the browser about on-device speech is
  // still new, and some builds of Chrome stop the page when it is asked
  (state.localSpeech ? startLocalDictation(getLang(), track) : Promise.resolve(null)).then((d) => {
    if (state.recorder === rec && state.phase === 'recording') state.dictation = d;
    else if (d) d.cancel();
  });
  // If the microphone is taken away (a call, another app, the phone locked), end here: a
  // silent tail would otherwise be measured as pauses.
  const rec = state.recorder;
  rec.onInterrupt(() => {
    if (state.recorder !== rec || state.phase !== 'recording') return;
    rec.elapsed() >= MIN_SECONDS ? stopRecording(true) : cancelRecording();
  });
  // The time limit runs on a timer, not on animation frames, which pause in background tabs.
  state.maxTimer = setTimeout(() => stopRecording(true), MAX_SECONDS * 1000);
  render();
  tick();
}

function tick() {
  if (state.phase !== 'recording' || !state.recorder) return;
  const lvl = state.recorder.level();
  state.levels.push(lvl);
  state.levels.shift();
  const ring = $('#ring-path');
  if (ring) ring.setAttribute('d', ringPath(state.levels, RING_SIZE));
  const secs = state.recorder.elapsed();
  const timer = $('#timer');
  if (timer) timer.textContent = `${Math.floor(secs / 60)}:${String(Math.floor(secs % 60)).padStart(2, '0')}`;
  const fill = $('#rec-arc-fill');
  if (fill) fill.style.strokeDashoffset = String(289 * (1 - Math.min(1, secs / TARGET_SECONDS)));
  const hint = $('#rec-hint');
  if (hint) hint.textContent = secs < MIN_SECONDS ? t('tooShortHint') : secs > MAX_SECONDS - 10 ? t('autoStopSoon', Math.ceil(MAX_SECONDS - secs)) : t('tapToStop');
  requestAnimationFrame(tick);
}

async function stopRecording(force = false) {
  if (state.phase !== 'recording' || !state.recorder) return;
  const secs = state.recorder.elapsed();
  if (!force && secs < MIN_SECONDS) {
    toast(t('tooShortHint'));
    return;
  }
  clearTimeout(state.maxTimer);
  const rec = state.recorder;
  state.recorder = null;
  state.phase = 'analyzing';
  render();
  const capture = rec.settings;
  const dictation = state.dictation;
  state.dictation = null;
  const heard = dictation ? await dictation.stop().catch(() => '') : '';
  const blob = await rec.stop();
  try {
    if (!blob) throw new Error('empty');
    const samples = await decodeToMono16k(blob);
    if (samples.length < MIN_SECONDS * TARGET_SR * 0.9) throw new Error('short');
    const features = await runAnalysis(samples);
    if (!features.ok) {
      state.phase = 'error';
      state.error = features.reason === 'too_short' ? t('tooShort') : t('noSpeech');
    } else {
      // what was typed before speaking, then the words heard on this device, if any
      const d = composer.draft();
      state.pending = { features, blob, mood: null, energy: null, note: [d.text, heard].filter(Boolean).join(' ').slice(0, 2000), capture, topic: d.topic, qid: d.qid, prompt: d.prompt, heard: !!heard };
      state.phase = 'result';
    }
  } catch (err) {
    state.phase = 'error';
    const msg = (err && err.message) || String(err);
    state.error = msg === 'short' ? t('tooShort') : t('analysisFailed') + msg;
  } finally {
    render();
  }
}

function cancelRecording() {
  clearTimeout(state.maxTimer);
  if (state.recorder) state.recorder.cancel();
  if (state.dictation) state.dictation.cancel();
  state.dictation = null;
  state.recorder = null;
  state.phase = 'idle';
  render();
}

async function savePending({ quiet = false } = {}) {
  if (state.phase !== 'result' || !state.pending || savePending.busy) return false;
  savePending.busy = true;
  const p = state.pending;
  const prompts = allQuestions(getLang());
  // a note that suggests risk is kept (it is the person's own journal), and help is shown
  const noteFound = checkRisk(p.note);
  const noteRisk = noteFound.risk;
  const entry = {
    id: uid(),
    createdAt: Date.now(),
    // a silent check-in does not answer the day's prompt, so it neither stores nor uses it up
    prompt: p.prompt || (p.silent ? '' : prompts[(state.askIndex ?? state.promptIndex) % prompts.length].text),
    topic: p.topic || null,
    // words that came from speech recognised on this device, not typed
    noteSource: p.heard && p.note.trim() ? 'speech' : undefined,
    qid: p.prompt ? p.qid || null : null,
    lang: getLang(),
    mood: p.mood,
    energy: p.energy,
    note: p.note.trim(),
    features: p.features,
    featureVersion: p.silent ? 0 : FEATURE_VERSION,
    capture: p.capture || null,
    hasAudio: p.silent ? false : state.keepAudio,
    silent: p.silent || undefined,
  };
  // a silent check-in with nothing filled in is not worth keeping
  if (p.silent && entry.mood === null && entry.energy === null && !entry.note) {
    savePending.busy = false;
    state.pending = null;
    state.phase = 'idle';
    toast(t('silentEmpty'));
    render();
    return false;
  }
  let message = t('saved');
  try {
    try {
      await db.saveEntry(entry, entry.hasAudio ? p.blob : null);
    } catch (err) {
      if (!state.keepAudio) throw err;
      // most often storage is full: keep the measurements without the audio
      entry.hasAudio = false;
      await db.saveEntry(entry, null);
      message = t('savedWithoutAudio');
    }
  } catch (_) {
    savePending.busy = false;
    toast(t('saveFailed'));
    return false;
  }
  savePending.busy = false;
  if (!p.silent) {
    state.askIndex = null;
    state.promptIndex = (state.promptIndex + 1) % DAILY[getLang()].length;
  }
  // an answered question is used up; a mood-only check-in leaves the composer as it was
  if (p.prompt) {
    if (p.silent) {
      state.askIndex = null;
      state.promptIndex = promptOfDay(getLang()).index;
    }
    composer.reset();
  }
  state.entries.push(entry);
  journalSearch.entrySaved(entry);
  db.requestPersistence();
  state.pending = null;
  state.phase = 'idle';
  toast(message);
  if (quiet) return !noteRisk || (render(), extras.showHelp({ found: noteFound }), false);
  render();
  if (noteRisk) extras.showHelp({ found: noteFound });
  // a heavy entry is met quietly: no hop
  else if (!(Number.isFinite(entry.mood) && entry.mood <= 2)) celebrate();
  return true;
}

// A small moment when something is done: Mumu hops under the toast for about two seconds.
// No words, no counts. With reduced motion it simply appears and goes (css "Today, Mumu").
function celebrate() {
  // on Today, the hero's own Mumu reacts, so there is never a second one on screen
  const hero = $('#sheet').hidden ? document.querySelector('.lens-hero .mumu') : null;
  if (hero) {
    setMascot(hero, 'happy');
    setTimeout(() => hero.isConnected && setMascot(hero, restingState()), 2000);
    return;
  }
  const old = document.querySelector('.mumu-pop');
  if (old) old.remove();
  const pop = h('div', { class: 'mumu-pop', 'aria-hidden': 'true' }, mascot('happy', { size: 64 }));
  document.body.appendChild(pop);
  setTimeout(() => pop.classList.add('out'), 1800);
  setTimeout(() => pop.remove(), 2300);
}

// ---------- demo data ----------
async function loadDemo() {
  try {
    const res = await fetch('./demo/demo-data.json');
    const data = await res.json();
    const midnight = new Date();
    midnight.setHours(0, 0, 0, 0);
    const entries = data.entries.map((e) => ({
      ...e,
      createdAt: midnight.getTime() - e.dayOffset * 86400000 + Math.round(e.hour * 3600000),
      demo: true,
      hasAudio: false,
    }));
    await db.importEntries(entries);
    state.entries = await db.listEntries();
    // the charts are the Trends segment of the Journal
    state.journalMode = 'trends';
    if (state.tab !== 'journal') location.hash = '#journal';
    else {
      render();
      window.scrollTo(0, 0);
    }
  } catch (_) {
    toast(t('demoFailed'));
  }
}

async function clearDemo() {
  for (const e of state.entries.filter((x) => x.demo)) await db.deleteEntry(e.id);
  state.entries = await db.listEntries();
  toast(t('demoCleared'));
  render();
}

function demoBanner() {
  if (!state.entries.some((e) => e.demo)) return null;
  return h(
    'div',
    { class: 'demo-banner', role: 'note' },
    h('span', {}, t(hasReal() ? 'demoBannerMixed' : 'demoBanner')),
    h('button', { type: 'button', class: 'link', onclick: clearDemo }, t('clearDemo'))
  );
}

// ---------- views ----------
function scale7(name, value, lowLabel, highLabel, onPick) {
  const group = h('div', { class: 'scale', role: 'radiogroup', 'aria-label': t(name), 'data-roving': '1' });
  for (let i = 1; i <= 7; i++) {
    const checked = value === i;
    group.appendChild(
      h('button', {
        type: 'button',
        role: 'radio',
        'aria-checked': checked ? 'true' : 'false',
        'aria-label': `${t(name)} ${i}/7`,
        tabindex: checked || (value === null && i === 4) ? '0' : '-1',
        'data-key': `${name}-${i}`,
        class: 'scale-dot' + (checked ? ' on' : ''),
        onclick: () => onPick(i, false),
        onkeydown: (e) => {
          const next = { ArrowRight: i + 1, ArrowUp: i + 1, ArrowLeft: i - 1, ArrowDown: i - 1, Home: 1, End: 7 }[e.key];
          if (next >= 1 && next <= 7) {
            e.preventDefault();
            onPick(next, true);
            focusKey(`${name}-${next}`);
          }
        },
      })
    );
  }
  return h(
    'div',
    { class: 'scale-row' },
    h('div', { class: 'scale-name', 'aria-hidden': 'true' }, t(name)),
    group,
    h('div', { class: 'scale-ends', 'aria-hidden': 'true' }, h('span', {}, lowLabel), h('span', {}, highLabel))
  );
}

// Radio groups get one tab stop and arrow keys, as the ARIA radio pattern expects.
// Groups that handle this themselves carry data-roving.
function enhanceRadios(root) {
  for (const g of root.querySelectorAll('[role="radiogroup"]:not([data-roving])')) {
    const radios = [...g.querySelectorAll('[role="radio"]')];
    if (!radios.length) continue;
    g.dataset.roving = '1';
    const current = radios.find((r) => r.getAttribute('aria-checked') === 'true') || radios[0];
    for (const r of radios) r.tabIndex = r === current ? 0 : -1;
    g.addEventListener('keydown', (e) => {
      const i = radios.indexOf(document.activeElement);
      if (i < 0) return;
      const n = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: radios.length - 1 }[e.key];
      if (n === undefined) return;
      e.preventDefault();
      const target = radios[(n + radios.length) % radios.length];
      target.focus();
      // some chips toggle off when clicked again, so only click one that is not already chosen
      if (target.getAttribute('aria-checked') !== 'true') target.click();
    });
  }
}

function focusKey(key) {
  const n = document.querySelector(`[data-key="${CSS.escape(key)}"]`);
  if (n) n.focus();
}

function baselineFor(key, value, before, demo = false) {
  const hist = pool({ before, demo }).map((e) => e.features[key]);
  return personalBaseline(hist, value, BASELINE_MIN);
}

function featureRow(key, features, before, demo = false) {
  const b = baselineFor(key, features[key], before, demo);
  return h(
    'div',
    { class: 'row' },
    h('div', { class: 'row-name' }, t('feat')[key][0]),
    h('div', { class: 'row-val' }, fmtFeature(key, features[key])),
    b ? h('div', { class: `row-band band-${b.band}` }, t(b.band)) : null
  );
}

function qualityNote(features) {
  const flags = (features.quality && features.quality.flags) || [];
  if (!flags.length) return null;
  return h('p', { class: 'quality-note', role: 'note' }, flags.map((f) => t('quality_' + f)).join(' '), ' ', t('qualityExcluded'));
}

function latestMood() {
  for (let i = state.entries.length - 1; i >= 0; i--) {
    const e = state.entries[i];
    if (!e.demo && Number.isFinite(e.mood)) return Date.now() - e.createdAt < 36 * 3600 * 1000 ? e.mood : null;
  }
  return null;
}

function latestRated() {
  for (let i = state.entries.length - 1; i >= 0; i--) if (!state.entries[i].demo && Number.isFinite(state.entries[i].mood)) return state.entries[i];
  return null;
}

function viewToday() {
  if (nightView.active()) return nightView.view();
  const wrap = h('section', { class: 'view today' });

  if (state.phase === 'result' && state.pending) {
    const p = state.pending;
    const f = p.features;
    const n = pool({ demo: false }).length;
    const early = n < BASELINE_MIN;
    const numbers = () => [
      h('div', { class: 'rows' }, ['f0MedianHz', 'f0SdSt', 'speechRate', 'pauseRatio', 'periodicityDb'].map((k) => featureRow(k, f))),
      early ? h('p', { class: 'muted small' }, t('needMoreForBaseline', BASELINE_MIN - n)) : h('p', { class: 'muted small' }, t('chanceNote')),
    ];
    const pick = (field) => (v, fromKey) => {
      p[field] = !fromKey && p[field] === v ? null : v;
      render();
    };
    add(wrap, 
      // a silent check-in has no voice to show: just the check-in itself. Words from the
      // composer come with their doors: the same line, looked at in more than one way.
      p.silent ? h('h2', { tabindex: '-1', 'data-key': 'silent-title' }, p.prompt ? doorsTitleFor(doorCount(p)) : t('silentTitle')) : null,
      p.silent && !p.prompt ? h('p', { class: 'muted small' }, t('silentBody')) : null,
      p.silent && p.prompt ? doorsQuote(p) : null,
      p.silent ? null : h('div', { class: 'result-head' }, glyph(f, 200, { width: 120, label: t('shapeLabel') }), h('h2', {}, t('yourVoiceToday'))),
      p.silent ? null : qualityNote(f),
      // once there is a usual range the numbers say something, so they come first; before that they
      // are raw values, folded below the check-in so a tired first visit ends in two taps
      p.silent || early ? null : numbers(),
      // spoken with no words yet: one line here opens the other two doors
      p.silent || !p.prompt
        ? null
        : h(
            'div',
            { class: 'voice-line' },
            h('label', { class: 'note-label', for: 'note' }, p.note ? t('noteVoice') : t('noteVoiceAsk')),
            h('input', {
              id: 'note',
              type: 'text',
              maxlength: '2000',
              value: p.note,
              'data-key': 'note',
              'aria-describedby': 'note-how',
              oninput: (e) => {
                p.note = e.target.value;
                p.heard = false; // edited by hand from here on
                for (const d of document.querySelectorAll('.door-lens, .door-clues')) {
                  d.classList.toggle('is-locked', !p.note.trim());
                  if (p.note.trim()) d.removeAttribute('aria-disabled');
                  else d.setAttribute('aria-disabled', 'true');
                }
              },
            }),
            h('p', { class: 'muted small', id: 'note-how', 'data-key': 'note-how' }, p.heard ? t('heardLocal') : t('notHeard'))
          ),
      p.prompt ? doors(p) : null,
      // after words, the doors are the thing to look at: the optional check-in waits in a fold
      // (open again once something in it is chosen). A mood-only check-in shows it plainly.
      ((box) => (p.prompt && p.silent ? fold(h, { cls: 'checkin-fold', key: 'checkin-fold', label: t('checkInFold'), open: p.checkOpen || Number.isFinite(p.mood) || Number.isFinite(p.energy), onToggle: (open) => (p.checkOpen = open) }, box) : box))(h(
        'div',
        { class: 'checkin' },
        p.silent ? null : h('h3', {}, t('checkIn')),
        p.silent ? null : h('p', { class: 'muted small' }, t('checkInOptional')),
        scale7('mood', p.mood, t('moodLow'), t('moodHigh'), pick('mood')),
        scale7('energy', p.energy, t('energyLow'), t('energyHigh'), pick('energy')),
        // a mood-only check-in keeps its one optional line; words from the composer are above
        p.prompt ? null : h('label', { class: 'note-label', for: 'note' }, t('note')),
        p.prompt
          ? null
          : h('input', {
              id: 'note',
              type: 'text',
              maxlength: '140',
              value: p.note,
              'data-key': 'note',
              oninput: (e) => (p.note = e.target.value),
            })
      )),
      h(
        'div',
        { class: 'actions result-actions' },
        h('button', { class: 'btn primary', type: 'button', 'data-key': 'save', onclick: savePending }, t('save')),
        h(
          'button',
          {
            class: 'btn ghost',
            type: 'button',
            onclick: () => {
              state.pending = null;
              state.phase = 'idle';
              render();
            },
          },
          t('discard')
        )
      ),
      p.silent || !early ? null : h('details', { class: 'about-more result-numbers', open: p.numbersOpen ? '' : null, ontoggle: (e) => (p.numbersOpen = e.currentTarget.open) }, h('summary', { 'data-key': 'result-numbers' }, t('numbersTitle')), numbers())
    );
    return wrap;
  }

  const idle = state.phase === 'idle' || state.phase === 'error';
  // the composer is the first screen for a new person too; one line says what matters
  const firstVisit = idle && !state.welcomed && !state.entries.length;
  // in the evening the bedtime card comes first, and a low check-in adds a short note under it
  const evening = idle && isEvening();
  // at the lowest rating the note, with help first, stays on top even in the evening
  const lowest = latestRated();
  const helpFirst = lowest && lowest.mood <= 1;
  // In the evening the night scene stays on top as by day, with Mumu asleep in it; the bedtime
  // card opens the sheet under the scene, and a low check-in follows it
  const onSheet = [];
  if (evening && !helpFirst) onSheet.push(nightView.card());
  // the low-mood card offers breathing, writing and (by day) the ritual itself; the tool row
  // then leaves those out, so each action appears once on the screen
  const lowCard = idle ? extras.lowMoodCard(lowest, { evening }) : null;
  if (lowCard && evening && !helpFirst) onSheet.push(lowCard);
  else if (lowCard) add(wrap, lowCard);
  if (evening && helpFirst) onSheet.push(nightView.card());
  if (idle) add(wrap, iosInstallNote());
  // One composer is the heart of Today: a line typed or spoken, then three ways of looking
  // at it. One Mumu per screen: the one in the scene, asleep in the evening.
  // The first screen has one way forward (寫一句就好) and one door that needs no writing
  // (直接抽一張, not beside the low-mood card); everything else waits in 更多方式.
  const starting = idle && composer.stage() === 'grid';
  add(wrap, composerHero(true, firstVisit, onSheet, starting && !lowCard ? oracle.drawDoor() : null));
  if (idle) add(wrap, todayMore(starting, lowCard));
  // one quiet line for a new person: where the words stay, and where help is
  if (firstVisit) add(wrap, h('p', { class: 'small composer-first', 'data-key': 'first-note' }, t('welcomeNote')));
  return wrap;
}

// 更多方式: every other way in, folded under the first screen's two doors. Closed on a first
// visit; once a person opens it, it stays open on later visits (their fast paths), until
// they close it.
function todayMore(starting, lowCard) {
  const tools = toolRow(lowCard);
  return fold(
    h,
    {
      cls: 'today-more',
      key: 'today-more',
      label: t('moreWays'),
      open: state.todayMore,
      onToggle: (open) => {
        if (state.todayMore === open) return;
        state.todayMore = open;
        db.setSetting('todayMore', open).catch(() => {});
      },
    },
    starting ? composer.mic() : null,
    starting ? composer.areas() : null,
    tools || !lowCard ? h('h3', { class: 'more-head' }, t('moreOther')) : null,
    tools,
    // the five-word card with your own words (and, past the first screen, the drawn one too)
    lowCard ? null : oracle.todayCard({ draw: !starting }),
    // for nights when speaking aloud is not possible, and days with no words: mood alone
    h('button', { type: 'button', class: 'link center', 'data-key': 'silent-checkin', onclick: () => {
      state.pending = { silent: true, features: null, mood: null, energy: null, note: '' };
      state.phase = 'result';
      // choosing a way in counts as having seen the welcome
      state.welcomed = true;
      db.setSetting('welcomed', true).catch(() => {});
      render();
      window.scrollTo(0, 0);
      focusKey('silent-title');
    } }, t('silentLink')),
    h('p', { class: 'muted small composer-how' }, composer.how())
  );
}

// The hero: the hill scene, then the date and the composer (js/composer.js) on plain paper.
function composerHero(withMumu, firstVisit = false, onSheet = [], door = null) {
  const idle = state.phase === 'idle' || state.phase === 'error';
  const now = new Date();
  const tod = timeOfDay(now);
  // Mumu peeks over the near hill: greeting by day, asleep at night, listening while a voice
  // is recorded. The pose follows the hour and what is happening, never a mood.
  const mood = state.phase === 'recording' ? 'listen' : state.phase === 'analyzing' ? 'think' : tod === 'night' || restingState() === 'sleepy' ? 'sleepy' : 'greet';
  const heroMumu = () => {
    const m = mascot('greet', { size: 116, prop: false });
    setMascot(m, mood);
    // the signature: the paw waves once when Today first appears, at most once per session
    // (the CSS runs it only without reduced motion)
    const nowMs = Date.now();
    if (mood === 'greet' && !composerHero.waveAt) composerHero.waveAt = nowMs;
    // a redraw inside that first second carries on from where the wave was, it does not start again
    if (mood === 'greet' && nowMs - composerHero.waveAt < 1000) {
      m.classList.add('mumu-waves');
      m.style.setProperty('--wave-at', `${composerHero.waveAt - nowMs}ms`);
    }
    return m;
  };
  const dateLine = (extra = '') =>
    h('p', { class: 'ticket-date' + extra }, h('span', { class: 'ticket-num' }, fmtDate(now, { month: 'numeric', day: 'numeric' })), h('span', { class: 'ticket-day' }, h('b', {}, t('tabToday')), now.toLocaleDateString(intlTag(getLang()), { weekday: 'long' })));
  // round 6 preview: the hills rise one after another when Today first appears, once per
  // session, like Mumu's wave (a redraw inside that first moment carries on, it does not restart)
  const nowMs = Date.now();
  if (withMumu && !composerHero.riseAt) composerHero.riseAt = nowMs;
  const rising = withMumu && nowMs - composerHero.riseAt < 1600;
  const block = withMumu
    ? h(
        'div',
        { class: `cblock cblock--${SKY[tod]} hero-block sky-${tod}` + (rising ? ' is-rising' : ''), style: rising ? `--rise-at:${composerHero.riseAt - nowMs}ms` : null },
        world('today', { time: tod }),
        // the date is set in the sky (round 6 preview); without the hill it stays on the paper
        dateLine(' sky-date'),
        heroMumu(),
        worldFront('today', { time: tod })
      )
    : null;
  return h(
    'div',
    { class: 'lens-hero composer-hero' + (withMumu ? '' : ' no-mumu') },
    block,
    h('div', { class: 'ticket hero-ticket' }, withMumu ? null : dateLine(), onSheet, composer.view(), door),
    firstVisit && state.langAsk ? langFirstRun() : null
  );
}

// The microphone: the record button, and while recording the timer and the way out.
function recStage() {
  const recording = state.phase === 'recording';
  const analyzing = state.phase === 'analyzing';
  const stage = h('div', { class: 'stage' + (recording ? ' is-recording' : '') + (analyzing ? ' is-analyzing' : '') });
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `0 0 ${RING_SIZE} ${RING_SIZE}`);
  svg.setAttribute('class', 'ring');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('id', 'ring-path');
  path.setAttribute('d', ringPath(state.levels.map(() => 0), RING_SIZE));
  svg.appendChild(path);
  stage.appendChild(svg);
  stage.appendChild(
    h(
      'button',
      {
        type: 'button',
        class: 'rec-btn',
        'data-key': 'rec',
        disabled: analyzing,
        'aria-label': recording ? t('tapToStop') : t('tapToRecord'),
        onclick: () => (recording ? stopRecording() : startRecording()),
      },
      h('span', { class: 'rec-icon' })
    )
  );
  if (recording) {
    // a quiet target: the arc closes at 30 seconds; shorter and longer are both fine
    const arc = document.createElementNS(ns, 'svg');
    arc.setAttribute('viewBox', '0 0 100 100');
    arc.setAttribute('class', 'rec-arc');
    arc.setAttribute('aria-hidden', 'true');
    for (const cls of ['rec-arc-track', 'rec-arc-fill']) {
      const c = document.createElementNS(ns, 'circle');
      c.setAttribute('cx', '50');
      c.setAttribute('cy', '50');
      c.setAttribute('r', '46');
      c.setAttribute('class', cls);
      if (cls === 'rec-arc-fill') c.setAttribute('id', 'rec-arc-fill');
      arc.appendChild(c);
    }
    stage.appendChild(arc);
    return [
      stage,
      h('div', { class: 'timer', id: 'timer', 'aria-live': 'off' }, '0:00'),
      h('p', { class: 'hint', id: 'rec-hint' }, t('tooShortHint')),
      h('button', { type: 'button', class: 'link center', onclick: cancelRecording }, t('discard')),
    ];
  }
  if (analyzing) return [stage, h('p', { class: 'hint', role: 'status' }, t('analyzing'))];
  return stage;
}

// 下一步 from the composer with typed words: the doors, the optional check-in, and one save.
function composeNext(d) {
  state.pending = { silent: true, features: null, mood: null, energy: null, note: d.text, topic: d.topic, qid: d.qid, prompt: d.prompt };
  state.phase = 'result';
  state.welcomed = true;
  db.setSetting('welcomed', true).catch(() => {});
  render();
  window.scrollTo(0, 0);
  focusKey('silent-title');
}

// The person's own words, quoted exactly, with the counted words marked. Text that matches the
// risk check is shown plain: nothing is lit or counted from it.
function litQuote(text, cls = 'doors-quote') {
  const box = h('blockquote', { class: cls, 'data-key': 'doors-quote' }, h('p', {}, text));
  if (checkRisk(text).risk) return box;
  const fill = () => box.firstChild.replaceChildren(...cluesMod.litNodes(h, text, cluesMod.findClues(text).spans));
  if (cluesMod) fill();
  else loadClues().then(() => cluesMod && fill());
  return box;
}
function doorsQuote(p) {
  const area = areaById(p.topic);
  return [
    h('p', { class: 'muted small doors-q', 'data-key': 'doors-question' }, area ? h('span', { class: 'doors-area' }, pickText(area, getLang())) : null, p.prompt),
    litQuote(p.note),
    h('button', { type: 'button', class: 'link doors-edit', 'data-key': 'doors-edit', onclick: () => {
      composer.edit(p.note);
      state.pending = null;
      state.phase = 'idle';
      render();
      focusKey('composer-text');
    } }, t('doorsEdit')),
  ];
}

// the doors use the same illustrated line icons as the tab bar and the panel beside it
const DOOR_ICON = { lens: 'tabLens', clues: 'tabWords', voice: 'tabToday' };

// How many doors show: 換角度 always, 字裡的線索 where the word lists exist, 聲音 when the person spoke.
// The heading counts them, so it never promises three when two are there.
function doorCount(p) {
  return 1 + (mirrorOk(getLang()) ? 1 : 0) + (p.features ? 1 : 0);
}
function doorsTitleFor(n) {
  return n >= 3 ? t('doorsTitle') : n === 2 ? t('doorsTitleTwo') : t('doorsTitleOne');
}
function doorsLabelFor(n) {
  return n >= 3 ? t('doorsLabel') : n === 2 ? t('doorsLabelTwo') : t('doorsLabelOne');
}

// Three doors on the same content: 換角度, 字裡的線索 and, when the person spoke, 聲音.
function doors(p) {
  const words = () => (p.note || '').trim();
  const needWords = () => {
    toast(t('doorsNeedWords'));
    focusKey('note');
  };
  // after a recording with no words, the two word doors wait for one line
  const locked = (key) => key !== 'voice' && !words();
  const voiceDoor = () =>
    door('voice', 'mic', t('doorVoice'), t('doorVoiceBody'), () => {
      const more = document.querySelector('.result-numbers');
      if (more) more.open = true;
      const rows = document.querySelector('.view.today .rows');
      if (rows) {
        rows.setAttribute('tabindex', '-1');
        rows.scrollIntoView({ block: 'center' });
        rows.focus({ preventScroll: true });
      }
    }, 0);
  const door = (key, name, title, body, onclick, i) =>
    h('button', { type: 'button', class: `door door-${key}` + (locked(key) ? ' is-locked' : ''), 'data-key': `door-${key}`, 'aria-disabled': locked(key) ? 'true' : null, style: `--i:${i}`, onclick }, h('span', { class: 'door-icon', 'aria-hidden': 'true' }, lineIcon(DOOR_ICON[key] || TAB_ICON.today, { size: 24 })), h('span', { class: 'door-text' }, h('span', { class: 'door-title' }, title), h('span', { class: 'door-body' }, body)));
  // the doors slide up once, when they first appear, not each time the check-in redraws
  const arriving = !p.doorsShown;
  p.doorsShown = true;
  return h(
    'div',
    { class: 'doors' + (arriving ? ' is-arriving' : ''), role: 'group', 'aria-label': doorsLabelFor(doorCount(p)), 'data-key': 'doors' },
    p.silent ? null : h('h3', { class: 'doors-head' }, doorsTitleFor(doorCount(p))),
    // the voice door leads when the person spoke
    p.features ? voiceDoor() : null,
    door('lens', 'lens', t('doorLens'), t('doorLensBody'), async () => {
      const text = words();
      if (!text) return needWords();
      const area = areaById(p.topic);
      // stored once, here; the exercise then starts from the same words
      if (!(await savePending({ quiet: true }))) return;
      const lv = await loadLens().catch(() => null);
      if (!lv) return render();
      lv.begin({ concern: text, topics: area ? area.topics : [], fromToday: true });
      if (location.hash !== '#lens') location.hash = '#lens';
      else render();
    }, 0),
    // 字裡的線索 needs word lists, which Japanese and Spanish do not have yet
    mirrorOk(getLang()) ? door('clues', 'mirror', t('wordsDoorTitle'), t('doorCluesBody'), () => (words() ? openSheet(cluesSheet(words())) : needWords()), 1) : null,
    null
  );
}

// 字裡的線索 for one piece of text: the words lit, each kind with its count and the exact
// words behind it, and what this cannot tell. The full mirror is one tap away.
function cluesSheet(text) {
  return () => {
    const out = [h('h2', { 'data-key': 'clues-title' }, t('wordsDoorTitle'))];
    const found = checkRisk(text);
    if (found.risk) {
      out.push(h('div', { class: 'll-help', role: 'note', 'data-key': 'clues-help' }, h('p', {}, t('cluesRisk')), helpList(h, getLang(), found)));
      return out;
    }
    if (softOnly(found)) out.push(softLine(h, getLang()));
    if (!cluesMod) {
      loadClues().then(() => cluesMod && state.sheetFn && renderSheet());
      out.push(h('p', { class: 'muted', role: 'status' }, t('loading')));
      return out;
    }
    const c = cluesMod.findClues(text);
    const F = cluesMod.FAMILY_TEXT[lkey(getLang())];
    out.push(
      litQuote(text, 'doors-quote clues-quote'),
      c.total
        ? h(
            'ul',
            { class: 'plain-list clues-list', 'data-key': 'clues-list' },
            cluesMod.FAMILIES.filter((f) => c.counts[f]).map((f, i) =>
              h('li', { style: `--i:${i}` }, h('span', { class: `ll-m ll-m-${f}` }, F[f].name), h('span', { class: 'clues-n' }, String(c.counts[f])), h('span', { class: 'clues-words' }, cluesMod.topWords(c.words[f], 6).map(([w, n]) => (n > 1 ? `${w} ×${n}` : w)).join(marks(getLang()).comma)), h('span', { class: 'muted small clues-note' }, F[f].note))
            )
          )
        : h('p', { class: 'muted', 'data-key': 'clues-none' }, t('cluesNone')),
      h('p', { class: 'muted small' }, t('cluesHonest')),
      h('a', { class: 'link', href: '#words', 'data-key': 'clues-more', onclick: () => closeDetailUI() }, t('cluesMore'))
    );
    return out;
  };
}
let cluesMod = null;
let cluesWait = null;
function loadClues() {
  cluesWait = cluesWait || import('./langlab/clues.js').then((m) => (cluesMod = m)).catch(() => (cluesWait = null));
  return cluesWait;
}

// Breathe, write and bedtime as a row of tiles. 找資源 is not here: it is in the header's help
// sheet, at the end of 換角度 summaries and paths, on the support map and in About.
function toolRow(lowCard) {
  const tile = (key, icon, label, onclick, extra = '') =>
    h('button', { type: 'button', class: 'tool-tile' + extra, 'data-key': key, onclick }, h('span', { class: 'tool-icon', 'aria-hidden': 'true' }, icon), h('span', { class: 'tool-label' }, label));
  // the low-mood card already offers these, and 好慌 is one tap away behind the header's icon
  if (lowCard) return null;
  return h(
    'div',
    { class: 'tool-row', role: 'group', 'aria-label': t('toolsLabel') },
    lowCard ? null : tile('breathe-link', icon('breathe', { size: 26 }), t('toolBreathe'), () => openSheet(breatheSheet({ h, getLang }))),
    lowCard ? null : tile('writing-link', icon('write', { size: 26 }), t('toolWrite'), openWriting),
    lowCard || isEvening() ? null : tile('night-link', icon('moon', { size: 26 }), t('toolNight'), () => nightView.begin(), ' night-link')
  );
}

// Safari on iPhone may clear a site's data after about a week without a visit; a home-screen
// app is kept. After a couple of real entries, say so once, with the steps.
function iosInstallNote() {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  // shown early, before there is much to move, but not on top of the first-visit welcome
  if (!ios || standalone || state.installNoted || (!state.welcomed && !state.entries.length)) return null;
  const dismiss = () => {
    state.installNoted = true;
    db.setSetting('installNoted', true).catch(() => {});
    render();
  };
  return h('div', { class: 'demo-banner', role: 'note' }, h('span', {}, t('iosInstall')), h('button', { type: 'button', class: 'link', 'data-key': 'ios-install-ok', onclick: dismiss }, t('gotIt')));
}

function viewJournal() {
  const wrap = h('section', { class: 'view journal' });
  // search comes first; while a query is typed, its results replace the rest of the page
  journalSearch.view(wrap);
  // one compact field: the label stays for screen readers and doubles as the placeholder
  const searchInput = wrap.querySelector('#journal-search-input');
  const searchLabel = wrap.querySelector('label[for="journal-search-input"]');
  if (searchInput && searchLabel) searchInput.placeholder = searchLabel.textContent;
  add(wrap, backupNote(), extras.weekCard(), oracle.journalRow());
  add(wrap, extras.modeChips(state.journalMode, (m) => {
    state.journalMode = m;
    render();
  }));
  if (state.journalMode === 'nights') return add(wrap, extras.nightsSection());
  if (state.journalMode === 'jar') return add(wrap, extras.jarSection());
  // the voice charts, once a tab of their own, are a segment here
  if (state.journalMode === 'trends') {
    wrap.classList.add('trends');
    return viewTrends(wrap);
  }
  const entries = state.entries.filter((e) => e.features && e.features.ok);
  if (!entries.length) {
    const silentOnly = state.entries.some((e) => e.silent);
    // Mumu, one short line, one action; the demo stays a quiet link for a first look
    add(
      wrap,
      h(
        'div',
        { class: 'empty-state' },
        mascot('idle', { size: 48 }),
        h('p', { class: 'empty' }, t('journalEmptyVoice')),
        h('button', { type: 'button', class: 'btn primary', 'data-key': 'journal-record', onclick: () => goRecord() }, t('journalRecordFirst')),
        silentOnly ? null : h('button', { type: 'button', class: 'link', 'data-key': 'journal-demo', onclick: loadDemo }, t('journalDemo'))
      ),
      silentSection()
    );
    return wrap;
  }
  add(wrap, demoBanner(), h('p', { class: 'muted' }, t('entries', entries.length)));
  const byMonth = new Map();
  for (const e of [...entries].reverse()) {
    const k = fmtDate(e.createdAt, { year: 'numeric', month: 'long' });
    if (!byMonth.has(k)) byMonth.set(k, []);
    byMonth.get(k).push(e);
  }
  for (const [month, list] of byMonth) {
    add(wrap, 
      h('h2', { class: 'month' }, month),
      h(
        'div',
        { class: 'grid' },
        list.map((e) =>
          h(
            'button',
            {
              type: 'button',
              // each voice shape takes the colours of the hour it was recorded in, as Today's sky does
              class: 'tile' + (e.demo ? ' is-demo' : '') + ` tod-${timeOfDay(new Date(e.createdAt))}`,
              'data-key': `tile-${e.id}`,
              // the name is the date and time shown on the tile, so voice control can say what it sees
              onclick: (ev) => openDetail(e.id, ev.currentTarget),
            },
            glyph(e.features, 120, { width: '100%' }),
            h('span', { class: 'tile-date' }, fmtDate(e.createdAt, { month: 'numeric', day: 'numeric' })),
            ' ',
            h('span', { class: 'tile-time' }, fmtDate(e.createdAt, { hour: 'numeric', minute: '2-digit' }))
          )
        )
      )
    );
  }
  add(wrap, silentSection());
  return wrap;
}

// From another tab to Today, with the record button in view and focused.
function goRecord() {
  const focusRec = () => {
    const rec = document.querySelector('[data-key="rec"]');
    if (!rec) return;
    rec.scrollIntoView({ block: 'center' });
    rec.focus({ preventScroll: true });
  };
  if (location.hash === '#today') return focusRec();
  // runs after the app's own hashchange handler has drawn Today
  window.addEventListener('hashchange', () => setTimeout(focusRec, 0), { once: true });
  location.hash = '#today';
}

// Check-ins saved without a recording, newest first, each removable on its own.
function silentSection() {
  const list = state.entries.filter((e) => e.silent).reverse();
  if (!list.length) return null;
  const rating = (label, v) => (Number.isFinite(v) ? `${label} ${v}/7` : null);
  return [
    h('h2', { class: 'month' }, list.some((e) => e.prompt && e.note) ? t('answersTitle') : t('silentEntries')),
    h(
      'ul',
      { class: 'plain-list silent-list' },
      list.map((e) =>
        h(
          'li',
          {},
          // the date, and the check-in numbers only when there are some (no dot left hanging)
          ((rated) => h('span', { class: 'muted small answer-date' }, fmtDate(e.createdAt, { dateStyle: 'medium', timeStyle: 'short' }), rated ? ` · ${rated}` : null))([rating(t('mood'), e.mood), rating(t('energy'), e.energy)].filter(Boolean).join(' · ')),
          // an answer from Today's composer shows the question it answered and its area
          e.prompt && e.note ? h('span', { class: 'answer-q muted small', 'data-key': `answer-q-${e.id}` }, areaById(e.topic) ? h('span', { class: 'doors-area' }, pickText(areaById(e.topic), getLang())) : null, e.prompt) : null,
          e.note ? h('span', { class: 'answer-text' }, e.note) : null,
          // the two small actions sit on their own row under the words
          h('span', { class: 'answer-actions' },
          // any answer can be kept out of the follow-up questions that quote earlier words
          e.qid && e.note
            ? h('button', { type: 'button', class: 'link small-link', 'data-key': `answer-noquote-${e.id}`, 'aria-pressed': e.noQuote ? 'true' : 'false', onclick: async () => {
                e.noQuote = e.noQuote ? undefined : true;
                await db.updateEntry(e).catch(() => {});
                render();
              } }, e.noQuote ? t('quoteOff') : t('quoteOn'))
            : null,
          ' ',
          h('button', { type: 'button', class: 'link small-link', 'data-key': `silent-del-${e.id}`, onclick: async () => {
            if (!confirm(t('confirmDelete'))) return;
            await db.deleteEntry(e.id);
            state.entries = state.entries.filter((x) => x.id !== e.id);
            journalSearch.entryDeleted(e.id);
            render();
          } }, t('deleteEntry')))
        )
      )
    ),
  ];
}

function openSheet(fn) {
  state.sheetFn = fn;
  state.detailId = null;
  const a = document.activeElement;
  state.detailOpener = a && a.dataset ? a.dataset.key || null : null;
  if (location.hash !== '#entry') location.hash = '#entry';
  renderSheet();
  $('#sheet').scrollTop = 0; // a new sheet starts at its top, not where the last one was left
}

function closeSheet() {
  if (location.hash === '#entry') history.back();
  else closeDetailUI();
}

function renderSheet() {
  const sheet = $('#sheet');
  if (!state.sheetFn) return;
  // a rerender inside the sheet keeps focus on the same control
  const a = document.activeElement;
  const keepKey = !sheet.hidden && a && sheet.contains(a) && a.dataset ? a.dataset.key : null;
  sheet.hidden = false;
  sheet.innerHTML = '';
  setBackgroundInert(true);
  const body = h('div', { class: 'sheet-body', role: 'dialog', 'aria-modal': 'true' }, h('button', { type: 'button', class: 'link back', onclick: closeSheet }, t('back')));
  add(body, state.sheetFn(renderSheet));
  // name the dialog after its first heading
  const head = body.querySelector('h2');
  if (head) {
    head.id = head.id || 'sheet-title';
    body.setAttribute('aria-labelledby', head.id);
  }
  sheet.appendChild(body);
  enhanceRadios(body);
  const again = keepKey && body.querySelector(`[data-key="${CSS.escape(keepKey)}"]`);
  (again || body.querySelector('.back')).focus();
  sheet.onkeydown = null;
}

function openDetail(id, opener) {
  state.sheetFn = null;
  state.detailId = id;
  state.detailOpener = opener && opener.dataset ? opener.dataset.key || null : null;
  location.hash = '#entry';
  renderDetail();
}

function setBackgroundInert(on) {
  for (const sel of ['#main', '#tabs', '.brand']) {
    const n = $(sel);
    if (!n) continue;
    if (on) n.setAttribute('inert', '');
    else n.removeAttribute('inert');
  }
}

function closeDetailUI() {
  const sheet = $('#sheet');
  if (sheet.hidden) return;
  state.sheetFn = null;
  sheet.hidden = true;
  sheet.innerHTML = '';
  setBackgroundInert(false);
  if (state.detailUrl) {
    URL.revokeObjectURL(state.detailUrl);
    state.detailUrl = null;
  }
  if (state.detailOpener) focusKey(state.detailOpener);
}

async function renderDetail() {
  const sheet = $('#sheet');
  const e = state.entries.find((x) => x.id === state.detailId);
  if (!e) {
    closeDetailUI();
    return;
  }
  sheet.hidden = false;
  sheet.innerHTML = '';
  setBackgroundInert(true);
  const close = () => {
    if (location.hash === '#entry') history.back();
    else closeDetailUI();
  };
  const f = e.features;
  const audioSlot = h('div', { class: 'audio-slot' });
  const title = fmtDate(e.createdAt, { month: 'long', day: 'numeric', weekday: 'short' });
  const body = h(
    'div',
    { class: 'sheet-body', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'detail-title' },
    h('button', { type: 'button', class: 'link back', onclick: close }, t('back')),
    h(
      'div',
      { class: 'detail-head' },
      glyph(f, 200, { width: 150, label: t('shapeLabel') }),
      h('div', {}, h('h2', { id: 'detail-title' }, title), h('p', { class: 'muted' }, fmtDate(e.createdAt, { year: 'numeric', hour: 'numeric', minute: '2-digit' })))
    ),
    e.demo ? h('p', { class: 'demo-banner' }, t('demoEntry')) : null,
    qualityNote(f),
    e.prompt ? h('p', { class: 'detail-prompt' }, e.prompt) : null,
    e.note ? h('blockquote', { class: 'detail-note' }, e.note) : null,
    e.mood || e.energy
      ? h('p', { class: 'muted' }, [e.mood ? `${t('mood')} ${e.mood}/7` : null, e.energy ? `${t('energy')} ${e.energy}/7` : null].filter(Boolean).join('　'))
      : null,
    audioSlot,
    h('div', { class: 'rows' }, FEATURE_INFO.map((info) => featureRow(info.key, f, e.createdAt, !!e.demo))),
    h(
      'button',
      {
        type: 'button',
        class: 'btn danger',
        onclick: async (ev) => {
          // a double tap must not delete twice or step back through history twice
          const btn = ev.currentTarget;
          if (btn.dataset.busy) return;
          btn.dataset.busy = '1';
          if (!confirm(t('confirmDelete'))) return void delete btn.dataset.busy;
          await db.deleteEntry(e.id);
          state.entries = state.entries.filter((x) => x.id !== e.id);
          journalSearch.entryDeleted(e.id);
          state.detailOpener = null;
          close();
          render();
        },
      },
      t('deleteEntry')
    )
  );
  sheet.appendChild(body);
  body.querySelector('.back').focus();
  // keep keyboard focus inside the dialog
  sheet.onkeydown = (ev) => {
    if (ev.key !== 'Tab') return;
    const items = [...body.querySelectorAll('button, audio, a[href], input')].filter((n) => !n.disabled);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (ev.shiftKey && document.activeElement === first) {
      ev.preventDefault();
      last.focus();
    } else if (!ev.shiftKey && document.activeElement === last) {
      ev.preventDefault();
      first.focus();
    }
  };
  if (e.hasAudio) {
    const blob = await db.getAudio(e.id).catch(() => null);
    if (blob && !sheet.hidden && state.detailId === e.id) {
      state.detailUrl = URL.createObjectURL(blob);
      audioSlot.appendChild(h('audio', { controls: true, src: state.detailUrl, preload: 'metadata', 'aria-label': t('play') }));
      return;
    }
  }
  audioSlot.appendChild(h('p', { class: 'muted small' }, t('noAudio')));
}

// The voice trend charts, drawn into the Journal under its Trends segment.
function viewTrends(wrap) {
  const entries = pool();
  const real = hasReal();
  const flagged = state.entries.filter((e) => usable(e) && (real ? !e.demo : true) && e.features.quality && e.features.quality.flags && e.features.quality.flags.length).length;
  const flaggedNote = flagged ? h('p', { class: 'muted small' }, t('flaggedLeftOut', flagged)) : null;
  if (entries.length < 3) {
    add(wrap, demoBanner(), h('p', { class: 'empty' }, t('trendsEmpty')), flaggedNote, state.entries.length ? null : h('button', { type: 'button', class: 'btn', onclick: loadDemo }, t('loadDemo')));
    // with no usable recordings (not even demo ones) there is nothing to report
    if (entries.length) add(wrap, voiceReportBlock(!real));
    return wrap;
  }
  add(wrap, demoBanner());
  const info = FEATURE_INFO.find((f) => f.key === state.metric) || FEATURE_INFO[0];
  const chips = h('div', { class: 'chips', role: 'tablist', 'aria-label': t('metricPicker') });
  FEATURE_INFO.forEach((f, idx) => {
    const on = f.key === info.key;
    chips.appendChild(
      h(
        'button',
        {
          type: 'button',
          role: 'tab',
          'aria-selected': on ? 'true' : 'false',
          tabindex: on ? '0' : '-1',
          'data-key': `chip-${f.key}`,
          class: 'chip' + (on ? ' on' : ''),
          onclick: () => {
            state.metric = f.key;
            render();
          },
          onkeydown: (e) => {
            const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
            if (!d) return;
            e.preventDefault();
            const nextKey = FEATURE_INFO[(idx + d + FEATURE_INFO.length) % FEATURE_INFO.length].key;
            state.metric = nextKey;
            render();
            focusKey(`chip-${nextKey}`);
          },
        },
        t('feat')[f.key][0]
      )
    );
  });
  add(wrap, chips);

  const recent = entries.slice(-30);
  const all = entries.map((e) => e.features[info.key]).filter(Number.isFinite);
  // a missing value stays missing (null * 1 would plot as 0)
  const scaleV = (v) => (Number.isFinite(v) ? v * (info.scale || 1) : null);
  const med = median(all);
  let spread = mad(all);
  if (!(spread > 0) && all.length > 1) {
    // same fallback as the daily comparison: SD when most values are identical
    const mean = all.reduce((a, b) => a + b, 0) / all.length;
    spread = Math.sqrt(all.reduce((a, b) => a + (b - mean) ** 2, 0) / (all.length - 1));
  }
  const kBand = baselineK(all.length);
  const band = all.length >= BASELINE_MIN && spread > 0 ? [scaleV(med - kBand * spread), scaleV(med + kBand * spread)] : null;
  const name = t('feat')[info.key][0];
  add(wrap, 
    h('h2', { class: 'metric-title' }, name),
    h('p', { class: 'conf-line' }, h('span', { class: `conf conf-${info.confidence}` }, t('confidence')[info.confidence])),
    h('p', { class: 'muted small' }, t('feat')[info.key][1], ' ', t('confidenceWhy')[info.key]),
    h(
      'div',
      { class: 'chart-wrap' },
      lineChart({
        values: recent.map((e) => scaleV(e.features[info.key])),
        times: recent.map((e) => e.createdAt),
        labels: [fmtDate(recent[0].createdAt, { month: 'numeric', day: 'numeric' }), fmtDate(recent[recent.length - 1].createdAt, { month: 'numeric', day: 'numeric' })],
        band,
        format: (v) => v.toFixed(info.digits),
        selfReport: recent.map((e) => e.mood),
        minSpan: info.minSpan * (info.scale || 1),
        label: t('chartLabel', name, recent.length, fmtFeature(info.key, recent[recent.length - 1].features[info.key])),
      })
    ),
    h(
      'p',
      { class: 'legend small muted' },
      h('span', {}, t('lastN', recent.length)),
      band ? h('span', { class: 'legend-band' }, t('usualRange')) : null,
      recent.some((e) => Number.isFinite(e.mood)) ? h('span', { class: 'legend-mood' }, t('moodMarks')) : null
    ),
    flaggedNote
  );

  // links between voice and self-report
  const rated = entries.filter((e) => Number.isFinite(e.mood) && Number.isFinite(e.energy));
  const links = h('div', { class: 'links' }, h('h2', {}, t('links')));
  const moods = rated.map((e) => e.mood);
  const energies = rated.map((e) => e.energy);
  if (rated.length < LINKS_MIN) {
    add(links, h('p', { class: 'muted' }, t('linksNeedMore', LINKS_MIN, rated.length)));
  } else {
    add(links, h('p', { class: 'small' }, t('linksPlain')), h('details', { class: 'lens-more' }, h('summary', {}, t('linksHow')), h('p', { class: 'muted small' }, t('linksIntro'))));
    const table = h('table', { class: 'links-table' });
    add(table, 
      h(
        'thead',
        {},
        h('tr', {}, h('th', { scope: 'col' }, h('span', { class: 'sr-only' }, t('featureCol'))), h('th', { scope: 'col' }, t('withMood')), h('th', { scope: 'col' }, t('withEnergy')))
      )
    );
    const tbody = h('tbody');
    const none = { r: NaN, lo: NaN, hi: NaN };
    const moodOk = distinctCount(moods) >= MIN_DISTINCT_RATINGS;
    const energyOk = distinctCount(energies) >= MIN_DISTINCT_RATINGS;
    for (const f of FEATURE_INFO) {
      const xs = rated.map((e) => e.features[f.key]);
      const featOk = distinctCount(xs) >= MIN_DISTINCT;
      const m = featOk && moodOk ? spearman(xs, moods) : none;
      const en = featOk && energyOk ? spearman(xs, energies) : none;
      const cell = (r, ratingOk) => {
        if (!Number.isFinite(r.r)) {
          return h('td', { class: 'na' }, h('span', { class: 'r' }, '–'), h('span', { class: 'ci' }, t(!featOk ? 'tooLittleVariation' : ratingOk ? 'tooLittleVariation' : 'ratingsTooSimilar')));
        }
        const spansZero = r.lo <= 0 && r.hi >= 0;
        return h('td', { class: spansZero ? 'weak' : '' }, h('span', { class: 'r' }, fmtR(r.r)), h('span', { class: 'ci' }, `[${fmtR(r.lo)}, ${fmtR(r.hi)}]`));
      };
      add(tbody, h('tr', {}, h('th', { scope: 'row' }, t('feat')[f.key][0]), cell(m, moodOk), cell(en, energyOk)));
    }
    add(table, tbody);
    add(links, table, h('p', { class: 'muted small' }, `n = ${rated.length}`, marks(getLang()).stop, t('linksCaveat')));
  }
  add(wrap, links, voiceReportBlock(!real));
  return wrap;
}

// The voice evidence report: an HTML page and a JSON file made on the device from the same
// entries as this view. Notes go in only when the box is ticked; audio never does.
async function saveVoiceReport(kind, includeNotes) {
  let m;
  try {
    m = await import('./voice-report.js');
  } catch (_) {
    toast(t('loadFailed'));
    return;
  }
  const lang = getLang();
  const data = m.buildVoiceReportData(state.entries, { uiLang: lang, strings: { ...STRINGS.en, ...STRINGS[lang] }, includeNotes: includeNotes === true });
  const names = m.voiceReportFileNames(localDate(), data.synthetic);
  if (kind === 'json') saveFile(names.json, JSON.stringify(data, null, 2), 'application/json');
  else saveFile(names.html, m.buildVoiceReportHtml(data), 'text/html');
}

function voiceReportBlock(synthetic) {
  const notes = h('input', { type: 'checkbox', 'data-key': 'voice-report-notes' });
  return h(
    'div',
    { class: 'voice-report' },
    h('h2', {}, t('voiceReportTitle')),
    h('p', { class: 'small' }, t('voiceReportAbout')),
    synthetic ? h('p', { class: 'muted small', 'data-key': 'voice-report-demo' }, t('voiceReportDemo')) : null,
    h('label', { class: 'toggle' }, notes, h('span', {}, t('voiceReportNotes'))),
    h(
      'div',
      { class: 'voice-report-actions' },
      h('button', { type: 'button', class: 'btn', 'data-key': 'voice-report-html', onclick: () => saveVoiceReport('html', notes.checked) }, t('voiceReportHtml')),
      h('button', { type: 'button', class: 'btn ghost', 'data-key': 'voice-report-json', onclick: () => saveVoiceReport('json', notes.checked) }, t('voiceReportJson'))
    )
  );
}

// A daily calendar reminder for the bedtime ritual. There is no server for notifications,
// so the person adds a recurring event to their own calendar.
function reminderIcs(time) {
  const [hh, mm] = time.split(':').map((v) => String(Number(v)).padStart(2, '0'));
  const now = new Date();
  const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const url = `${location.origin}${location.pathname}#today`;
  const esc = (x) => x.replace(/[\\;,]/g, (c) => '\\' + c).replace(/\n/g, '\\n');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Murmur//Bedtime reminder//EN',
    'BEGIN:VEVENT',
    `UID:murmur-bedtime-${stamp}@murmur`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${ymd}T${hh}${mm}00`,
    'DURATION:PT10M',
    'RRULE:FREQ=DAILY',
    `SUMMARY:${esc(t('reminderTitle'))}`,
    `DESCRIPTION:${esc(t('reminderBody') + ' ' + url)}`,
    `URL:${url}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${esc(t('reminderTitle'))}`,
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = h('a', { href: URL.createObjectURL(blob), download: name });
  document.body.appendChild(a);
  a.click();
  // iOS can take a while to hand the file over; revoking too early loses it
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 60000);
}

// On phones, the share sheet is the reliable way to keep a file (Save to Files, Drive, mail);
// a download link often does nothing in an iPhone Home Screen app. Returns false if cancelled.
async function saveFile(name, text, type) {
  const file = typeof File === 'function' ? new File([text], name, { type }) : null;
  if (file && matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return true;
    } catch (_) {
      return false;
    }
  }
  download(name, text, type);
  return true;
}

const localDate = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

function csvEscape(v) {
  if (v === null || v === undefined) return '';
  let s = String(v);
  // keep spreadsheets from treating text as a formula
  if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function exportCsv() {
  const keys = FEATURE_INFO.map((f) => f.key).concat(['durationS', 'speechS', 'spanS', 'pauseCount', 'syllables', 'voicedFraction']);
  const head = ['id', 'datetime', 'demo', 'mood', 'energy', 'note', 'prompt', ...keys, 'clipFraction', 'snrDb', 'qualityFlags', 'mimeType', 'autoGainControl', 'noiseSuppression', 'echoCancellation', 'featureVersion'];
  const lines = [head.join(',')];
  for (const e of state.entries) {
    if (!e.features) continue; // silent check-ins have no measurements to export as CSV rows
    const q = e.features.quality || {};
    const c = e.capture || {};
    lines.push(
      [
        e.id,
        new Date(e.createdAt).toISOString(),
        e.demo ? 1 : 0,
        e.mood,
        e.energy,
        e.note,
        e.prompt,
        ...keys.map((k) => e.features[k]),
        q.clipFraction,
        q.snrDb,
        (q.flags || []).join(' '),
        c.mimeType,
        c.autoGainControl,
        c.noiseSuppression,
        c.echoCancellation,
        e.featureVersion,
      ]
        .map(csvEscape)
        .join(',')
    );
  }
  saveFile(`murmur-${localDate()}.csv`, '﻿' + lines.join('\n'), 'text/csv');
}

async function exportJson() {
  const [nights, lensSessions, lensStats] = await Promise.all([db.listNights().catch(() => []), db.listLensSessions().catch(() => []), db.getSetting('lensStats', {}).catch(() => ({}))]);
  // the learner's decision log and state travel with the backup when the feature has been used
  const policy = await import('./policy.js').then((m) => m.createPolicyStore(db).exportForBackup()).catch(() => null);
  // finished next-step paths, and the support map only when the person switched that on (js/paths/store.js)
  const steps = await import('./paths/store.js').then((m) => m.exportForBackup(db)).catch(() => null);
  // saved five-word cards: their words, seed, date and language (js/oracle/entry.js)
  const cards = await oracle.exportForBackup();
  // schemaVersion is the IndexedDB version the file was written from (MIGRATIONS in js/db.js)
  const data = { app: 'murmur', version: 1, schemaVersion: db.SCHEMA_VERSION, exportedAt: new Date().toISOString(), entries: state.entries, nights, lensSessions, lensStats: cleanLensStats(lensStats) || {}, ...(policy || {}), ...(steps || {}), ...(cards || {}) };
  if (!(await saveFile(`murmur-backup-${localDate()}.json`, JSON.stringify(data), 'application/json'))) return false;
  state.lastBackup = Date.now();
  db.setSetting('lastBackup', state.lastBackup).catch(() => {});
  return true;
}

// Everything lives on this one phone, and Safari can clear it. After some real entries, and
// then once a month, a quiet note offers a backup. Dismissing it waits another month.
function backupNote() {
  const real = state.entries.filter((e) => !e.demo).length + (state.writtenCount || 0);
  const month = 30 * 24 * 3600 * 1000;
  if (real < 10 || Date.now() - (state.lastBackup || 0) < month) return null;
  const later = () => {
    state.lastBackup = Date.now();
    db.setSetting('lastBackup', state.lastBackup).catch(() => {});
    render();
  };
  return h(
    'div',
    { class: 'demo-banner', role: 'note' },
    h('span', {}, t('backupNote')),
    h('button', { type: 'button', class: 'link', 'data-key': 'backup-now', onclick: () => exportJson().then(render) }, t('backupNow')),
    h('button', { type: 'button', class: 'link', onclick: later }, t('backupLater'))
  );
}

// Which lenses were used and how they were rated ("which lens fits"). Only known lens ids
// and numbers in range are kept from a backup; anything else is dropped.
const MAX_LENS_USED = 100000;
const MAX_LENS_RATINGS = 500;
function cleanLensStats(raw) {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const out = {};
  for (const { id } of LENSES) {
    const s = Object.prototype.hasOwnProperty.call(raw, id) ? raw[id] : null;
    if (s === null || typeof s !== 'object' || Array.isArray(s)) continue;
    const used = Number.isInteger(s.used) && s.used > 0 ? Math.min(s.used, MAX_LENS_USED) : 0;
    const ratings = (Array.isArray(s.ratings) ? s.ratings : []).filter((r) => Number.isInteger(r) && r >= 1 && r <= 5).slice(-MAX_LENS_RATINGS);
    if (used || ratings.length) out[id] = { used, ratings };
  }
  return Object.keys(out).length ? out : null;
}

// counts add up and ratings are joined, so a restore keeps what this device already has
async function mergeLensStats(incoming) {
  const mine = cleanLensStats(await db.getSetting('lensStats', {})) || {};
  for (const [id, s] of Object.entries(incoming)) {
    const m = mine[id] || { used: 0, ratings: [] };
    mine[id] = { used: Math.min(m.used + s.used, MAX_LENS_USED), ratings: [...m.ratings, ...s.ratings].slice(-MAX_LENS_RATINGS) };
  }
  await db.setSetting('lensStats', mine);
}

// An exercise in progress is never reset by an import: the lens view reads the imported
// sessions and stats once the exercise is over (see render).
let lensImport = null; // imported stats waiting for the exercise to end
let lensStale = false; // the lens view should read storage again
function settleLensImport() {
  if (!lensView || lensView.active()) return;
  if (lensImport) {
    const incoming = lensImport;
    lensImport = null;
    mergeLensStats(incoming)
      .catch(() => {})
      .then(() => {
        lensStale = true;
        render();
      });
    return;
  }
  if (lensStale) {
    lensStale = false;
    lensView.reload();
  }
}

function importedText(n, nights, sessions) {
  if (!nights && !sessions) return t('imported', n);
  const T = IMPORTED[lkey(getLang())];
  const parts = [];
  if (n) parts.push(T.voice(n));
  if (nights) parts.push(T.nights(nights));
  if (sessions) parts.push(T.sessions(sessions));
  return T.done(fmtList(parts, getLang()));
}

async function importJson(file) {
  try {
    if (file.size > 50 * 1024 * 1024) throw new Error('too big');
    const data = JSON.parse(await file.text());
    if (!data || data.app !== 'murmur' || !Array.isArray(data.entries)) throw new Error('bad');
    // every record is checked and trimmed first: one bad record must not break a screen
    const n = await db.importEntries(data.entries.map(cleanEntry).filter(Boolean));
    // bedtime notes and saved lens exercises come back too; ids keep a second import from duplicating them.
    // Like voice entries, only records this device did not have yet are counted.
    const putNew = async (records, have, save) => {
      const seen = new Set(have.map((r) => r.id));
      let added = 0;
      for (const r of records) {
        const ok = await save(r).then(
          () => true,
          () => false
        );
        if (ok && !seen.has(r.id)) added++;
        seen.add(r.id);
      }
      return added;
    };
    const nights = await putNew((Array.isArray(data.nights) ? data.nights : []).map(cleanNight).filter(Boolean), await db.listNights().catch(() => []), db.saveNight);
    const sessions = await putNew((Array.isArray(data.lensSessions) ? data.lensSessions : []).map(cleanSession).filter(Boolean), await db.listLensSessions().catch(() => []), db.saveLensSession);
    const stats = cleanLensStats(data.lensStats);
    if (data.policyLog || data.policyState) await import('./policy.js').then((m) => m.createPolicyStore(db).importFromBackup(data)).catch(() => {});
    if (data.paths || data.supportMap) await import('./paths/store.js').then((m) => m.importFromBackup(db, data)).catch(() => {});
    if (data.oracleCards) await oracle.importFromBackup(data).catch(() => {});
    if (lensView && lensView.active()) {
      // an exercise is in progress: leave it alone and bring the lens view up to date afterwards
      if (stats) lensImport = stats;
      lensStale = true;
    } else {
      if (stats) await mergeLensStats(stats).catch(() => {});
      if (lensView) lensView.reload();
    }
    await extras.loadNights();
    state.entries = await db.listEntries();
    toast(importedText(n, nights, sessions));
    render();
  } catch (_) {
    toast(t('importFailed'));
  }
}

// 我身邊有什麼 (the support map, js/support-map-view.js) opens inside the 換角度 tab; this is
// its row in About. The row's text lives in js/paths/entry.js and loads with it.
function supportMapRow() {
  const holder = h('div', { class: 'paths-about-holder' });
  const onMap = () =>
    loadLens().then((lv) => {
      lv.reset();
      lv.openMap();
      if (location.hash !== '#lens') location.hash = '#lens';
    }, () => {});
  import('./paths/entry.js').then((m) => holder.replaceChildren(m.aboutRow({ h, lang: getLang(), onMap }))).catch(() => {});
  return holder;
}

// 找資源 (js/resources/): the finder opens as a sheet and is given only where it was opened
// from (a fixed id), never text. Opened from inside the help sheet it takes that sheet's place,
// and focus still returns to whatever opened the first one.
async function openResources(from = 'about') {
  try {
    const { resourcesSheet } = await import('./resources/view.js');
    const opener = state.sheetFn && !$('#sheet').hidden ? state.detailOpener : undefined;
    openSheet(resourcesSheet({ h, getLang, close: closeSheet, from }));
    if (opener !== undefined) state.detailOpener = opener;
  } catch (_) {
    toast(t('loadFailed'));
  }
}
// 求助: the header's icon (and the quiet line's link) opens the help sheet in place, on every
// screen: 好慌 first, then lines to call, then the door to the finder and 家裡不安全. If the sheet cannot
// be loaded, About has the same lines.
async function openHelp() {
  try {
    const { helpSheet } = await import('./resources/view.js');
    openSheet(helpSheet({ h, getLang, openResources, openCalm }));
  } catch (_) {
    location.hash = '#about';
  }
}
function onHelpLink(e) {
  // a modified click (new tab) keeps the link's own address
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  openHelp();
}
// the quiet line (softLine in js/safety.js) keeps href="#about"; on a page its link opens the
// help sheet instead. Inside a sheet it goes to About as before: a sheet does not replace a sheet.
document.addEventListener('click', (e) => {
  const a = e.target && e.target.closest ? e.target.closest('a[data-key="soft-line-link"]') : null;
  if (!a || a.closest('#sheet')) return;
  onHelpLink(e);
});
// About: the lines to call are drawn at once; when the finder's module has loaded, the compact
// layout takes their place (pills, the door to the finder, every line and 家裡不安全 folded).
function aboutHelpBlock() {
  const holder = h('div', { class: 'about-help-holder' }, h('p', { class: 'help-title' }, t('helpTitle')), helpList(h, getLang()));
  import('./resources/view.js').then((m) => holder.replaceChildren(m.aboutHelp({ h, getLang, openResources }))).catch(() => {});
  return holder;
}

function viewAbout() {
  const wrap = h('section', { class: 'view about' });
  const fileInput = h('input', {
    type: 'file',
    accept: 'application/json,.json',
    hidden: true,
    onchange: (e) => {
      const file = e.target.files[0];
      // cleared every time, so picking the same file again (after a refusal, say) is noticed
      e.target.value = '';
      if (file) importJson(file);
    },
  });
  const hasDemo = state.entries.some((e) => e.demo);
  // a small fold for long explanations; the heading of the section stays visible
  const more = (key, label, ...kids) => h('details', { class: 'mini-more' }, h('summary', { 'data-key': key }, label), ...kids);
  add(wrap, 
    h('div', { class: 'about-intro' }, mascot('idle', { size: 48 }), h('div', {}, h('h2', {}, t('aboutTitle')), h('p', {}, t('aboutShort')))),
    h('p', { class: 'muted small' }, t('notMedicalShort')),
    // help lines near the top: the welcome card and other screens point here
    h('div', { class: 'help', id: 'help' }, aboutHelpBlock()),
    h('h2', {}, t('privacyTitle')),
    h('p', {}, t('privacyBody')),
    more('about-storage', t('storageTitle'), h('ul', { class: 'plain-list' }, t('storageNotes').map((s) => h('li', {}, s)))),
    supportMapRow(),
    h('h2', {}, t('settingsTitle')),
    h(
      'div',
      { class: 'reminder' },
      h('label', { for: 'reminder-time' }, t('reminderLabel')),
      h('input', { id: 'reminder-time', type: 'time', value: state.reminderTime || '22:30', onchange: (e) => (state.reminderTime = e.target.value) }),
      h('button', { type: 'button', class: 'btn', 'data-key': 'reminder-ics', onclick: () => download('murmur-bedtime.ics', reminderIcs(state.reminderTime || '22:30'), 'text/calendar') }, t('reminderAdd'))
    ),
    h('p', { class: 'muted small' }, t('reminderHelp')),
    h(
      'label',
      { class: 'toggle' },
      h('input', {
        type: 'checkbox',
        checked: state.keepAudio,
        'data-key': 'keep-audio',
        onchange: async (e) => {
          state.keepAudio = e.target.checked;
          await db.setSetting('keepAudio', state.keepAudio);
        },
      }),
      h('span', {}, t('keepAudio'))
    ),
    h(
      'div',
      { class: 'lang lang-all' },
      h('span', { id: 'lang-label' }, t('language')),
      h(
        'div',
        { class: 'chips wrap lang-chips', role: 'group', 'aria-labelledby': 'lang-label' },
        LOCALES.map((l) => [l.code, l.name]).map(([code, label]) =>
          h(
            'button',
            {
              type: 'button',
              class: 'chip small' + (getLang() === code ? ' on' : ''),
              'aria-pressed': getLang() === code ? 'true' : 'false',
              'data-key': `lang-${code}`,
              lang: htmlLang(code),
              onclick: () => chooseLang(code),
            },
            label
          )
        )
      )
    ),
    h(
      'div',
      { class: 'data-actions' },
      h('button', { type: 'button', class: 'btn', onclick: exportCsv, disabled: !state.entries.some((e) => e.features) }, t('exportCsv')),
      h('button', { type: 'button', class: 'btn', onclick: exportJson }, t('exportJson')),
      h('button', { type: 'button', class: 'btn', onclick: () => fileInput.click() }, t('importJson')),
      fileInput,
      hasDemo
        ? h('button', { type: 'button', class: 'btn', onclick: clearDemo }, t('clearDemo'))
        : hasReal()
        ? null
        : h('button', { type: 'button', class: 'btn', onclick: loadDemo }, t('loadDemo')),
      h(
        'button',
        {
          type: 'button',
          class: 'btn danger',
          onclick: async () => {
            if (!confirm(t('confirmDeleteAll'))) return;
            await db.clearAll();
            // texts kept in the language mirror live in their own small database
            await import('./langlab/store.js').then((m) => m.clearLanguageData()).catch(() => {});
            // exchanges from 一起玩 hold another person's words; they go too
            await import('./modes/store.js').then((m) => m.clearModesData()).catch(() => {});
            state.entries = [];
            journalSearch.reset();
            state.aiKeySet = false;
            state.aiEnabled = false;
            lensImport = null;
            lensStale = false;
            if (lensView) {
              lensView.setAiEnabled(false);
              lensView.reload();
            }
            nightView.stopAll(true);
            state.welcomed = false;
            state.lastBackup = 0;
            try {
              for (const k of Object.keys(localStorage)) if (k.startsWith('murmur-')) localStorage.removeItem(k);
            } catch (_) {
              /* storage unavailable */
            }
            await extras.loadNights();
            toast(t('deletedAll'));
            render();
          },
        },
        t('deleteAll')
      )
    ),
    h('h2', {}, t('experimentalTitle')),
    h('p', { class: 'small' }, t('aiShort')),
    ['zh-TW', 'en'].includes(getLang()) ? null : h('p', { class: 'small', role: 'note', 'data-key': 'ai-lang-note' }, t('aiLangNote')),
    more('about-ai', t('aiMore'), h('p', { class: 'small' }, t('aiAbout'))),
    h(
      'label',
      { class: 'toggle' },
      h('input', {
        type: 'checkbox',
        checked: state.aiEnabled,
        'data-key': 'ai-enabled',
        onchange: async (e) => {
          state.aiEnabled = e.target.checked;
          await db.setSetting('aiEnabled', state.aiEnabled);
          if (lensView) lensView.setAiEnabled(state.aiEnabled);
          render();
        },
      }),
      h('span', {}, t('aiEnable'))
    ),
    h(
      'label',
      { class: 'toggle' },
      h('input', {
        type: 'checkbox',
        checked: state.localSpeech === true,
        'data-key': 'local-speech',
        onchange: async (e) => {
          state.localSpeech = e.target.checked;
          await db.setSetting('localSpeech', state.localSpeech);
          render();
        },
      }),
      h('span', {}, t('localSpeech'))
    ),
    h('p', { class: 'small' }, t('localSpeechNote')),
    state.aiEnabled
      ? h(
          'div',
          { class: 'ai-settings' },
          h('label', { for: 'ai-key' }, t('aiKeyLabel')),
          h('input', {
            id: 'ai-key',
            type: 'password',
            spellcheck: 'false',
            autocomplete: 'new-password',
            placeholder: state.aiKeySet ? t('aiKeySaved') : 'sk-ant-…',
            onchange: async (e) => {
              const v = e.target.value.trim();
              if (!v) return;
              await db.setSetting('aiKey', v);
              state.aiKeySet = true;
              e.target.value = '';
              toast(t('aiKeyStored'));
              render();
            },
          }),
          h('label', { for: 'ai-model' }, t('aiModelLabel')),
          h(
            'select',
            {
              id: 'ai-model',
              onchange: (e) => {
                state.aiModel = e.target.value;
                db.setSetting('aiModel', e.target.value);
              },
            },
            AI_MODELS.map((m) => h('option', { value: m.id, selected: m.id === state.aiModel ? 'selected' : null }, m.label))
          ),
          state.aiKeySet
            ? h(
                'button',
                {
                  type: 'button',
                  class: 'btn danger small-btn',
                  onclick: async () => {
                    await db.setSetting('aiKey', '');
                    state.aiKeySet = false;
                    render();
                  },
                },
                t('aiKeyClear')
              )
            : null
        )
      : null,
    // a separate choice: whether a question on Today may be written from recent notes, which
    // sends those notes to Anthropic. Off unless the person turns it on.
    state.aiEnabled
      ? h(
          'label',
          { class: 'toggle' },
          h('input', {
            type: 'checkbox',
            checked: state.aiUseNotes,
            'data-key': 'ai-use-notes',
            onchange: async (e) => {
              state.aiUseNotes = e.target.checked;
              await db.setSetting('aiUseNotes', state.aiUseNotes);
              render();
            },
          }),
          h('span', {}, t('aiUseNotes'))
        )
      : null,
    h(
      'details',
      { class: 'about-more' },
      h('summary', {}, h('h2', { class: 'inline' }, t('aboutMore'))),
      h('p', {}, t('aboutBody')),
      h('h3', { class: 'sub' }, t('notMedicalTitle')),
      h('p', {}, t('notMedicalBody'))
    ),
    h(
      'details',
      { class: 'about-more' },
      h('summary', {}, h('h2', { class: 'inline' }, t('featuresTitle'))),
      h(
        'dl',
        { class: 'feature-list' },
        FEATURE_INFO.map((f) => [h('dt', {}, t('feat')[f.key][0], ' ', h('span', { class: `conf conf-${f.confidence}` }, t('confidence')[f.confidence])), h('dd', {}, t('feat')[f.key][1], ' ', h('span', { class: 'conf-why' }, t('confidenceWhy')[f.key]))])
      )
    ),
    // how the app is checked, for anyone curious; every link goes to the public repository
    h(
      'details',
      { class: 'about-more' },
      h('summary', {}, h('h2', { class: 'inline' }, t('testedTitle'))),
      h('ul', { class: 'plain-list' }, t('testedItems').map(([text, path]) => h('li', {}, h('a', { href: `https://github.com/jen900704/murmur-voice-journal/blob/main/${path}`, rel: 'noopener noreferrer' }, text))))
    ),
    h(
      'details',
      { class: 'about-more' },
      h('summary', {}, h('h2', { class: 'inline' }, t('installTitle'))),
      h('p', { class: 'small' }, t('installHint'))
    ),
    h('p', { class: 'muted small' }, h('a', { href: 'https://github.com/jen900704/murmur-voice-journal', rel: 'noopener noreferrer' }, t('sourceCode')), marks(getLang()).stop, t('methodsNote'))
  );
  return wrap;
}

// ---------- shell ----------
function lensLoading() {
  loadLens().catch(() => {});
  return h('section', { class: 'view' }, h('p', { class: 'muted', role: 'status' }, t('loading')));
}
// The two headline features sit next to Today; the voice charts live inside the Journal.
const TABS = ['today', 'lens', 'words', 'journal', 'about'];
const TAB_ICON = { today: 'tabToday', lens: 'tabLens', words: 'tabWords', journal: 'tabJournal', about: 'tabAbout' };
// 語言鏡: the language mirror and its word lists load on first use
function viewWords() {
  if (languageView) return languageView.view();
  if (!viewWords.p) {
    viewWords.p = import('./language-view.js').then(({ createLanguageView }) => {
      languageView = createLanguageView({
        h,
        add,
        getLang,
        toast,
        openSheet,
        // everything already written in Murmur, for "all your words" (js/langlab/written.js)
        getWritten: async () => {
          const [sessions, nights] = await Promise.all([db.listLensSessions().catch(() => []), db.listNights().catch(() => [])]);
          return { entries: state.entries, sessions, nights };
        },
      });
      if (state.tab === 'words') render();
    });
    viewWords.p.catch(() => {
      viewWords.p = null;
      toast(t('loadFailed'));
    });
  }
  return h('section', { class: 'view language' }, h('p', { class: 'muted', role: 'status' }, t('loading')));
}
let lensView = null;
// the theory lens (and the AI conversation inside it) loads on first use
function loadLens() {
  if (!loadLens.p) {
    loadLens.p = import('./lens-view.js').then(({ createLensView }) => {
      lensView = createLensView({ h, add, getLang, rerender: render, toast, db, openGentle: () => extras.openGentle(), openCalm, openWriting, openResources, openHelp, ideasEntry: () => [oracle.entryCard(), ideas.entryCard()] });
      if (state.tab === 'lens') render();
      return lensView;
    });
    loadLens.p.catch(() => {
      loadLens.p = null;
      toast(t('loadFailed'));
    });
  }
  return loadLens.p;
}
function goLens(stage) {
  loadLens().then((lv) => {
    // coming from another tab starts fresh, so Back on the help page goes to the lens home
    lv.reset();
    lv.go(stage);
    if (location.hash !== '#lens') location.hash = '#lens';
  }, () => {});
}
// Today's hero: straight into a new 換角度 exercise. One already under way is kept, not reset.
function startLens() {
  if (lensView && lensView.active()) {
    location.hash = '#lens';
    return;
  }
  // the tab opens at once, even while the lens is still loading
  if (location.hash !== '#lens') location.hash = '#lens';
  goLens('concern');
}
const extras = createExtras({
  h,
  add,
  getLang,
  render: () => render(),
  toast,
  db,
  getState: () => state,
  openSheet,
  closeSheet,
  goLens,
  startRitual: () => {
    if (state.tab !== 'today') location.hash = '#today';
    nightView.begin();
  },
  openBreathe: () => openCalm(),
  openWriting: () => openWriting(),
});
// three words to a few small ideas (js/inspire/): its own sheet, opened from 換角度
const ideas = createIdeas({ h, getLang, db, openSheet, closeSheet, toast, openGentle: () => extras.openGentle() });
// 五詞心籤 (js/oracle/): five words to one illustrated card; its screen loads when first opened
const oracle = createOracle({ h, getLang, db, openSheet, closeSheet, toast, lineIcon });
oracle.init(() => {
  if (state.tab === 'journal' && !state.sheetFn) render();
});
// whether the browser's own model is ready (asked once; Chrome's Prompt API, guarded)
function deviceModelReady() {
  if (deviceModelReady.v === undefined) {
    deviceModelReady.v = false;
    const LM = globalThis.LanguageModel;
    if (LM && typeof LM.availability === 'function') {
      const languages = [htmlLang(getLang()).slice(0, 2)];
      Promise.resolve(LM.availability({ expectedInputs: [{ type: 'text', languages }], expectedOutputs: [{ type: 'text', languages }] }))
        .then((a) => (deviceModelReady.v = a === 'available'))
        .catch(() => {});
    }
  }
  return deviceModelReady.v;
}
const composer = createComposer({
  h,
  add,
  getLang,
  render: () => render(),
  toast,
  db,
  getState: () => state,
  recStage,
  onNext: composeNext,
  exchangeBox: (...a) => extras.exchangeBox(...a),
  // a question written by a language model from recent writing: only on the person's own tap,
  // only with the on-device model or their own key, and checked in js/lens-llm.js
  aiQuestion: {
    // offered once there is some writing to draw on, and a model the person has allowed
    // The on-device model sends nothing anywhere. With the person's own key the recent notes
    // would go to Anthropic, so that path needs its own switch (About), off by default.
    available: () => ['zh-TW', 'en'].includes(getLang()) && state.entries.filter((e) => !e.demo && e.note).length >= 2 && (deviceModelReady() || (state.aiEnabled && state.aiKeySet && state.aiUseNotes === true)),
    ask: async () => {
      const [{ pickProvider, personalQuestion }, { callModel }] = await Promise.all([import('./lens-llm.js'), import('./ai-chat.js')]);
      const [key, model] = await Promise.all([db.getSetting('aiKey', ''), db.getSetting('aiModel', AI_MODELS[0].id)]);
      const provider = await pickProvider({ lang: getLang(), aiEnabled: state.aiEnabled && state.aiUseNotes === true, key, model, callModel });
      const writing = state.entries.filter((e) => !e.demo && e.note).slice(-6).map((e) => e.note);
      return personalQuestion({ provider, lang: getLang(), writing });
    },
  },
});
// "I'm panicking": breathing, then grounding, then self-compassion phrases (js/calm.js)
function openCalm() {
  // opened from the help sheet, closing it returns focus to what opened that sheet (the header icon)
  const opener = state.sheetFn && !$('#sheet').hidden ? state.detailOpener : undefined;
  openSheet(calmSheet({ h, getLang }));
  if (opener !== undefined) state.detailOpener = opener;
}
// 一起玩 (js/modes/): cards and small games for a couple, friends or family, as a sheet. The
// door is on the 換角度 home (#play); an exchange link arrives as #x=... and its payload is
// taken out of the address bar before anything else happens. Loaded on first use.
const PLAY_HASH = /^(?:play$|x=)/;
async function openModes(incoming = null) {
  try {
    const { modesSheet } = await import('./modes/modes-view.js');
    openSheet(modesSheet({ h, getLang, toast, close: closeSheet, incoming }));
  } catch (_) {
    toast(t('loadFailed'));
  }
}
// Writing by weight, with Pennebaker-style deep prompts and a closing (js/writing.js)
// loaded on first use, so the first visit stays light
async function openWriting() {
  const { writingSheet } = await import('./writing.js');
  openSheet(
    writingSheet({
      h,
      getLang,
      db,
      toast,
      onSaved: (entry) => {
        state.entries.push(entry);
        journalSearch.entrySaved(entry);
        render();
        // not after hard writing, and not when the text needed the help lines
        if (!(entry.writing && entry.writing.weight === 'deep') && !checkRisk(entry.note || '').risk) celebrate();
      },
      onUpdated: (entry) => journalSearch.entrySaved(entry),
    })
  );
}
// The language mirror: on-device analysis of the person's own writing (js/langlab)
let languageView = null;
// Search over the person's own writing. The index is held in memory only (js/search.js).
// js/search.js loads after the first screen (or when the Journal opens); until then the hooks
// are no-ops, which is safe because the index is built from IndexedDB when it first shows.
let searchImpl = null;
function loadSearch() {
  if (!loadSearch.p) {
    loadSearch.p = import('./search.js')
      .then(({ createJournalSearch }) => {
        searchImpl = createJournalSearch({
          h,
          getLang,
          db,
          getEntries: () => state.entries,
          openEntry: (id, opener) => openDetail(id, opener),
          openSheet,
          closeSheet,
        });
        if (state.tab === 'journal' && !state.sheetFn) render();
      })
      .catch(() => {});
  }
  return loadSearch.p;
}
const journalSearch = {
  view: (wrap) => (searchImpl ? searchImpl.view(wrap) : void loadSearch()),
  entrySaved: (entry) => searchImpl && searchImpl.entrySaved(entry),
  entryDeleted: (id) => searchImpl && searchImpl.entryDeleted(id),
  reset: () => searchImpl && searchImpl.reset(),
};
const nightView = createNightView({
  h,
  add,
  getLang,
  rerender: () => render(),
  toast,
  db,
  onExit: () => {
    extras.loadNights().then(() => render());
  },
  latestMood,
  openGentle: () => extras.openGentle(),
  // the finished card says where the postcard is kept; this goes there
  openNights: () => {
    state.journalMode = 'nights';
    if (location.hash === '#journal') render();
    else location.hash = '#journal';
  },
});

// The language switch: the locale file is read first (ja, es and zh-CN have one), then every
// screen is drawn again. The switch shows at once also when the choice cannot be stored.
async function chooseLang(code) {
  // stored first, so a reload in the middle of the switch still comes back in this language
  db.setSetting('lang', code).catch(() => {});
  await loadLocale(code);
  setLang(code);
  state.langAsk = false;
  state.promptIndex = promptOfDay(getLang()).index;
  deviceModelReady.v = undefined;
  render();
}
// 語言: a small button at the top of every screen, left of the help icon. It shows a globe and
// the short name of the language in use, and opens a small list of the five languages, each
// under its own name. Choosing one goes through chooseLang, the same switch About uses, so the
// two stay in step. Escape, a tap outside or moving on closes the list.
function langMenuOpen() {
  const menu = $('#brand-lang-menu');
  return !!menu && !menu.hidden;
}
function closeLangMenu(refocus = false) {
  const btn = $('#brand-lang');
  const menu = $('#brand-lang-menu');
  if (!btn || !menu) return;
  menu.hidden = true;
  menu.replaceChildren();
  btn.setAttribute('aria-expanded', 'false');
  btn.closest('.brand')?.classList.remove('lang-open');
  if (refocus) btn.focus();
}
function openLangMenu(focusLast = false) {
  const btn = $('#brand-lang');
  const menu = $('#brand-lang-menu');
  if (!btn || !menu) return;
  menu.setAttribute('aria-label', t('langButton'));
  menu.replaceChildren(
    ...LOCALES.map((l) => {
      const on = getLang() === l.code;
      return h(
        'button',
        {
          type: 'button',
          class: 'brand-lang-item' + (on ? ' on' : ''),
          role: 'menuitemradio',
          'aria-checked': on ? 'true' : 'false',
          'aria-current': on ? 'true' : null,
          'data-key': `brand-lang-${l.code}`,
          lang: l.html,
          tabindex: '-1',
          onclick: async () => {
            closeLangMenu(true);
            if (getLang() !== l.code) await chooseLang(l.code);
            const again = $('#brand-lang');
            if (again && !$('.brand').hasAttribute('inert')) again.focus();
          },
        },
        h('span', { class: 'brand-lang-name' }, l.name),
        on ? lineIcon('check', { size: 15 }) : null
      );
    })
  );
  menu.hidden = false;
  btn.setAttribute('aria-expanded', 'true');
  // while the list is open the header sits above the page's own layers (the date, Mumu, the card)
  btn.closest('.brand')?.classList.add('lang-open');
  const items = [...menu.querySelectorAll('.brand-lang-item')];
  (focusLast ? items[items.length - 1] : menu.querySelector('.brand-lang-item.on') || items[0]).focus();
}
function onLangMenuKey(e) {
  const items = [...$('#brand-lang-menu').querySelectorAll('.brand-lang-item')];
  const at = items.indexOf(document.activeElement);
  if (e.key === 'Escape') {
    e.preventDefault();
    e.stopPropagation();
    closeLangMenu(true);
  } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    items[(at + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length].focus();
  } else if (e.key === 'Home' || e.key === 'End') {
    e.preventDefault();
    items[e.key === 'Home' ? 0 : items.length - 1].focus();
  } else if (e.key === 'Tab') {
    // the list is not a stop on the way through the page: Tab closes it and moves on from the button
    closeLangMenu(true);
  }
}
function renderLangButton() {
  const btn = $('#brand-lang');
  if (!btn) return;
  const cur = LOCALES.find((l) => l.code === getLang()) || LOCALES[0];
  // read aloud: the short name on the button, then what the button does
  btn.replaceChildren(lineIcon('globe', { size: 18 }), h('span', { class: 'brand-lang-label', lang: cur.html }, cur.short), h('span', { class: 'sr-only' }, ` ${t('langButton')}`));
  btn.title = t('langButton');
  btn.onclick = () => (langMenuOpen() ? closeLangMenu(true) : openLangMenu());
  btn.onkeydown = (e) => {
    if (langMenuOpen() || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
    e.preventDefault();
    openLangMenu(e.key === 'ArrowUp');
  };
  const menu = $('#brand-lang-menu');
  menu.onkeydown = onLangMenuKey;
  // a redraw (a new language, another tab) closes the list rather than leave old names in it
  if (langMenuOpen()) closeLangMenu(menu.contains(document.activeElement));
}
if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', (e) => {
    if (langMenuOpen() && !(e.target && e.target.closest && e.target.closest('.brand-lang-wrap'))) closeLangMenu();
  });
  document.addEventListener('focusin', (e) => {
    if (langMenuOpen() && !(e.target && e.target.closest && e.target.closest('.brand-lang-wrap'))) closeLangMenu();
  });
}

// Each language under its own name, for About and for the first screen.
function langFirstRun() {
  return h(
    'div',
    { class: 'lang lang-first', 'data-key': 'lang-first', role: 'group', 'aria-label': 'Language / 語言 / 语言 / 言語 / Idioma' },
    LOCALES.map((l) =>
      h('button', { type: 'button', class: 'chip small' + (getLang() === l.code ? ' on' : ''), 'aria-pressed': getLang() === l.code ? 'true' : 'false', 'data-key': `first-lang-${l.code}`, lang: l.html, onclick: () => chooseLang(l.code) }, l.name)
    )
  );
}

// shown on every page while this browser's storage does not answer

// Today depends on the clock: the bedtime card comes in the evening and the prompt changes with
// the date. Returns true when either changed since the last look.
function clockChanged() {
  const day = localDate();
  const evening = isEvening();
  if (day === state.clockDay && evening === state.clockEvening) return false;
  if (state.clockDay && day !== state.clockDay) state.promptIndex = promptOfDay(getLang()).index;
  state.clockDay = day;
  state.clockEvening = evening;
  return true;
}

// An app left open is brought up to date only while nothing is going on: never while
// recording, with a sheet open, with text typed, or in the middle of a ritual or exercise.
function refreshWithClock() {
  if (document.visibilityState === 'hidden' || !isIdle()) return;
  if (state.storageDown) {
    // storage may answer again later; a reload then brings the saved entries back
    db.getSetting('lang', null).then(
      () => isIdle() && location.reload(),
      () => {}
    );
  }
  if (clockChanged()) render();
}

// Round 6 preview: the panel beside the app on a wide screen (css/round6.css shows it from
// 1024px). The same landscape as Today, larger, with the date in its sky; under it, on the
// paper, one line about Murmur and the three ways of looking, in the home page's order. Mumu
// sits on the hill only while Today is open, because Today's own band is not drawn there:
// one Mumu per screen. It is rebuilt only when what it shows changes, so the hills rise once.
function renderStage() {
  const el = $('#r6-stage');
  if (!el) return;
  const now = new Date();
  const tod = timeOfDay(now);
  const onToday = state.tab === 'today' && !nightView.active();
  const key = [getLang(), tod, onToday, now.toDateString(), state.tab].join('|');
  if (el.dataset.key === key) return;
  const first = !el.dataset.key;
  el.dataset.key = key;
  const S = STAGE[lkey(getLang())] || STAGE.en;
  el.setAttribute('aria-label', S.label);
  const feat = (tab, icn, name, body) =>
    h('a', { href: `#${tab}`, class: `r6-stage-feat r6-stage-feat--${tab}` + (state.tab === tab ? ' on' : ''), 'aria-current': state.tab === tab ? 'page' : null }, h('span', { class: 'r6-stage-feat-icon', 'aria-hidden': 'true' }, lineIcon(icn, { size: 24 })), h('b', { class: 'r6-stage-feat-name' }, name), h('span', { class: 'r6-stage-feat-body' }, body));
  let m = null;
  if (onToday) {
    m = mascot('greet', { size: 168, prop: false });
    setMascot(m, tod === 'night' || restingState() === 'sleepy' ? 'sleepy' : 'greet');
  }
  el.replaceChildren(
    h(
      'div',
      { class: `r6-stage-sky cblock cblock--${SKY[tod]} sky-${tod}` + (first ? ' is-rising' : '') },
      world('today', { time: tod }),
      h('p', { class: 'sky-date r6-stage-date' }, h('span', { class: 'r6-stage-num' }, fmtDate(now, { month: 'numeric', day: 'numeric' })), h('span', { class: 'r6-stage-day' }, h('b', {}, t('tabToday')), now.toLocaleDateString(intlTag(getLang()), { weekday: 'long' }))),
      m
    ),
    h(
      'div',
      { class: 'r6-stage-sheet' },
      h('p', { class: 'r6-stage-head' }, S.head),
      h('p', { class: 'r6-stage-lede' }, S.lede),
      h('nav', { class: 'r6-stage-feats', 'aria-label': S.label }, feat('lens', TAB_ICON.lens, t('tabLens'), S.lens), feat('words', TAB_ICON.words, t('tabWords'), S.words), feat('today', TAB_ICON.today, S.voiceName, S.voice))
    )
  );
}

function render() {
  // keep keyboard focus on the same control across re-renders
  const active = document.activeElement;
  const focusedKey = active && active.dataset ? active.dataset.key : null;

  document.title = t('appName');
  // the wordmark: the sprout mark and "Murmur" are fixed (index.html); the local name follows
  $('#brand-zh').textContent = t('appName').replace(/^Murmur\s*/, '');
  $('#brand-tag').textContent = t('tagline');
  // one quiet round button on every screen: it opens the sheet with 好慌 first, then the help lines
  const help = $('#brand-help');
  if (help) {
    help.replaceChildren(lineIcon('help', { size: 24 }));
    help.setAttribute('aria-label', t('helpIcon'));
    help.title = t('helpIcon');
    help.onclick = onHelpLink;
  }
  renderLangButton();
  $('.skip').textContent = t('skip');
  const main = $('#main');
  main.innerHTML = '';
  settleLensImport();
  const views = { today: viewToday, journal: viewJournal, words: viewWords, lens: lensView ? lensView.view : lensLoading, about: viewAbout };
  const section = views[state.tab]();
  if (state.storageDown) section.prepend(h('p', { class: 'demo-banner', role: 'note', 'data-key': 'storage-down' }, STORAGE_DOWN[getLang()] || STORAGE_DOWN['zh-TW']));
  main.appendChild(section);
  // the bedtime ritual dims the whole screen, header and tabs included, whatever the system theme
  const night = state.tab === 'today' && nightView.active();
  document.documentElement.classList.toggle('night-mode', night);
  const nav = $('#tabs');
  nav.setAttribute('aria-label', t('sections'));
  nav.innerHTML = '';
  for (const tab of TABS) {
    nav.appendChild(
      h(
        'a',
        {
          href: `#${tab}`,
          // the bounce plays once, when the tab is chosen, not on every redraw
          class: 'tab' + (state.tab === tab ? ' on' : '') + (state.tab === tab && render.lastTab !== tab ? ' just-on' : ''),
          // tapping the tab you are on goes back to its top page, as phone apps do
          onclick: (e) => {
            if (state.tab !== tab) return;
            e.preventDefault();
            if (tab === 'lens' && lensView && !lensView.active()) lensView.reset();
            render();
            window.scrollTo(0, 0);
          },
          'aria-current': state.tab === tab ? 'page' : null,
        },
        h('span', { class: 'tab-icon', 'aria-hidden': 'true' }, lineIcon(TAB_ICON[tab], { size: 24 })),
        h('span', { class: 'tab-label' }, t('tab' + tab[0].toUpperCase() + tab.slice(1)))
      )
    );
  }
  render.lastTab = state.tab;
  renderStage();
  enhanceRadios(main);
  if (focusedKey) focusKey(focusedKey);
}

// A shared prompt link carries only the prompt's number, never free text.
function parseAsk(tab) {
  const n = Number.parseInt(tab.slice(4), 10);
  const len = allQuestions(getLang()).length;
  return Number.isInteger(n) && n >= 0 && n < len ? n : null;
}

function onHash() {
  const tab = location.hash.replace('#', '');
  if (tab.startsWith('ask=')) {
    state.askIndex = parseAsk(tab);
    history.replaceState(null, '', '#today');
    state.tab = 'today';
    // a shared question opens ready to answer
    if (state.askIndex !== null) {
      composer.follow();
      composer.write();
    }
    render();
    return;
  }
  if (PLAY_HASH.test(tab)) {
    history.replaceState(null, '', '#' + state.tab);
    openModes(tab.startsWith('x=') ? tab.slice(2) : null);
    return;
  }
  if (tab === 'entry') {
    // reached with the Forward button after closing a detail view
    if ($('#sheet').hidden) {
      if (state.sheetFn) renderSheet();
      else if (state.detailId && state.entries.some((e) => e.id === state.detailId)) renderDetail();
      else history.replaceState(null, '', '#' + state.tab);
    }
    return;
  }
  closeDetailUI();
  // #trends was a tab; old links and bookmarks land on the Journal's Trends segment
  if (tab === 'trends') {
    if (state.phase === 'recording') cancelRecording();
    if (state.tab === 'today' && nightView.busy()) nightView.stopAll();
    state.tab = 'journal';
    state.journalMode = 'trends';
    history.replaceState(null, '', '#journal');
    render();
    window.scrollTo(0, 0);
    return;
  }
  if (TABS.includes(tab) && tab !== state.tab) {
    if (state.phase === 'recording') cancelRecording();
    if (state.tab === 'today' && nightView.busy()) nightView.stopAll();
    state.tab = tab;
    if (isIdle()) clockChanged();
    render();
    window.scrollTo(0, 0);
  } else if (TABS.includes(tab)) {
    render();
  }
}

async function init() {
  // read everything at once rather than one setting after another, so Today appears sooner
  const get = (k, d) => db.getSetting(k, d).catch(() => d);
  db.getSetting('aiUseNotes', false).then((v) => (state.aiUseNotes = v === true)).catch(() => {});
  const [savedLang, keepAudio, welcomed, todayMoreOpen, lastBackup, installNoted, aiEnabled, aiKey, aiModel, entries, localSpeech] = await Promise.all([
    get('lang', null),
    get('keepAudio', true),
    get('welcomed', false),
    get('todayMore', false),
    get('lastBackup', 0),
    get('installNoted', false),
    get('aiEnabled', false),
    get('aiKey', ''),
    get('aiModel', AI_MODELS[0].id),
    db.listEntries().catch((e) => {
      if (e && e.message === 'blocked') setTimeout(() => toast(t('dbBlocked')), 300);
      // storage never answered: go on with what is in memory and say so on the page
      if (e && e.message === 'timeout') state.storageDown = true;
      return [];
    }),
    get('localSpeech', false),
  ]);
  // a new person whose browser speaks Japanese, Spanish or Simplified Chinese sees the
  // language choice on the first screen; everyone else finds it in About
  state.langAsk = !savedLang && offersNewLanguage();
  const firstLang = savedLang || detectLang();
  await loadLocale(firstLang);
  setLang(firstLang);
  state.localSpeech = localSpeech === true;
  state.keepAudio = keepAudio;
  state.welcomed = welcomed === true;
  state.todayMore = todayMoreOpen === true;
  state.lastBackup = lastBackup;
  state.installNoted = installNoted === true;
  state.aiEnabled = aiEnabled === true;
  state.aiKeySet = !!aiKey;
  state.aiModel = aiModel;
  state.entries = entries;
  // 換角度 sessions and nights hold the person's own words too, so they count toward the
  // backup note; read in the background and picked up on the next render
  Promise.all([db.listLensSessions(), db.listNights()])
    .then(([sessions, nights]) => (state.writtenCount = sessions.length + nights.length))
    .catch(() => {});
  state.promptIndex = promptOfDay(getLang()).index;
  clockChanged();
  const tab = location.hash.replace('#', '');
  state.tab = TABS.includes(tab) ? tab : 'today';
  if (tab === 'trends') {
    state.tab = 'journal';
    state.journalMode = 'trends';
    history.replaceState(null, '', '#journal');
  }
  if (tab === 'entry') history.replaceState(null, '', '#today');
  if (PLAY_HASH.test(tab)) {
    history.replaceState(null, '', '#today');
    setTimeout(() => openModes(tab.startsWith('x=') ? tab.slice(2) : null), 0);
  }
  if (tab.startsWith('ask=')) {
    state.askIndex = parseAsk(tab);
    state.tab = 'today';
    history.replaceState(null, '', '#today');
    if (state.askIndex !== null) composer.write();
  }
  window.addEventListener('hashchange', onHash);
  // leaving the app mid-recording ends the recording (iOS silences the microphone in the background)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'hidden') return refreshWithClock();
    if (state.phase !== 'recording' || !state.recorder) return;
    state.recorder.elapsed() >= MIN_SECONDS ? stopRecording(true) : cancelRecording();
  });
  setInterval(refreshWithClock, 60 * 1000);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('#sheet').hidden) {
      if (location.hash === '#entry') history.back();
      else closeDetailUI();
    }
  });
  render();
  // on localhost the worker is off unless a test asks for it (?sw), so development reloads stay fresh
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || new URLSearchParams(location.search).has('sw'))) setupUpdates();
  // search is not needed for the first screen; fetch it when the browser is idle
  (window.requestIdleCallback || ((f) => setTimeout(f, 1500)))(() => {
    loadSearch();
    loadLens().catch(() => {});
  });
}

// A new release waits until the app is reopened and idle, then reloads once, so a page never
// mixes files from two releases and nothing being typed or played is interrupted.
function isIdle() {
  const typed = [...document.querySelectorAll('textarea, input[type="text"], input[type="search"], input[type="password"]')].some((el) => el.value.trim());
  return state.phase === 'idle' && !nightView.busy() && !(lensView && lensView.active()) && $('#sheet').hidden && !typed;
}

async function setupUpdates() {
  let reg;
  try {
    reg = await navigator.serviceWorker.register('./sw.js');
  } catch (_) {
    return;
  }
  const hadController = !!navigator.serviceWorker.controller;
  let reloading = false;
  let pending = false;
  const reloadIfIdle = () => {
    if (!pending || reloading || !isIdle()) return;
    reloading = true;
    location.reload();
  };
  // Another tab may have applied the update; this tab reloads only once it is idle too.
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController) return; // first install: nothing to reload
    pending = true;
    reloadIfIdle();
  });
  const applyIfIdle = () => {
    if (reg.waiting && navigator.serviceWorker.controller && isIdle()) reg.waiting.postMessage('skip-waiting');
  };
  // a newly installed worker can be applied right away if the page is idle
  reg.addEventListener('updatefound', () => {
    const w = reg.installing;
    if (w) w.addEventListener('statechange', () => w.state === 'installed' && applyIfIdle());
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    reloadIfIdle();
    reg.update().catch(() => {}).finally(applyIfIdle);
  });
  window.addEventListener('hashchange', () => setTimeout(reloadIfIdle, 0));
  applyIfIdle();
}

init();
