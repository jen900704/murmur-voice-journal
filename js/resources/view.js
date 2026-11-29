// 找資源: the resource finder, as a sheet. Help lines first, then official places to ask, in
// the fixed written order of js/resources/rules.js. Loaded on first use.
//
// What this module is given: the element helper, the language, a way to close, and where it
// was opened from (one of a fixed list of ids). It is never given journal, lens or voice text
// and imports nothing that holds any (a test walks the import graph).
//
// What it keeps: the need, the typed place and the two choices live in memory while the sheet
// is open. The typed place is matched on the device against the bundled gazetteer; it is
// written to localStorage only when the person ticks "remember", and never in 家裡不安全.
// Nothing goes to IndexedDB. Moving between needs does not touch the browser history.
//
// The data (data/resources/*.json) is same-origin and precached by sw.js; typing a place
// makes no request at all.
import { lkey, loc, pick, marks, htmlLang, DATA_NS } from '../locale.js';
import { checkRisk, helpList, getRegion, setRegion, REGIONS, FINDER_REGIONS, regionLabel, resourcesFor } from '../safety.js';
import { icon, lineIcon } from '../icons.js';
import { CATEGORIES, FROM, plan, crisisRow, prefillUrl, caption, captionParts } from './rules.js';
import { matchPlace, MAX_PLACE } from './places.js';
import { TEXT, SCRIPTS, SCRIPT_GLOSS } from './text.js';

const FILES = { manifest: 'manifest.json', tw: 'tw.json', us: 'us.json', counties: 'tw-counties.json', twPlaces: 'tw-places.json', usPlaces: 'us-places.json' };
const PLACE_KEY = 'murmur-resource-place';
const CAT_ICON = { talk: 'other', clinician: 'help', money: 'money', housing: 'family', unsafe: 'lock', care: 'people', substances: 'dice', unsure: 'compass' };
// where "quick exit" goes: the weather service of the region
const NEUTRAL = { TW: 'https://www.cwa.gov.tw/', US: 'https://www.weather.gov/', other: 'https://www.weather.gov/' };

function ensureCss() {
  if (typeof document === 'undefined' || document.querySelector('link[data-resources-css]')) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = new URL('../../css/resources.css', import.meta.url).href;
  link.setAttribute('data-resources-css', '');
  document.head.appendChild(link);
}

let dataPromise = null;
function loadData() {
  if (!dataPromise) {
    const get = (f) =>
      fetch(new URL(`../../data/resources/${f}`, import.meta.url)).then((r) => {
        if (!r.ok) throw new Error(f);
        return r.json();
      });
    dataPromise = Promise.all(Object.values(FILES).map(get)).then((list) => {
      const d = Object.fromEntries(Object.keys(FILES).map((k, i) => [k, list[i]]));
      // the cards' text gets its ids for the other languages (js/locale.js)
      loc(DATA_NS.tw, d.tw);
      loc(DATA_NS.us, d.us);
      loc(DATA_NS.counties, d.counties);
      return { manifest: d.manifest, tw: d.tw, us: d.us, counties: d.counties, gaz: { tw: d.twPlaces, us: d.usPlaces } };
    });
    dataPromise.catch(() => (dataPromise = null));
  }
  return dataPromise;
}

const savedPlace = () => {
  try {
    return String(localStorage.getItem(PLACE_KEY) || '').slice(0, MAX_PLACE);
  } catch (_) {
    return '';
  }
};
const savePlace = (v) => {
  try {
    if (v) localStorage.setItem(PLACE_KEY, v);
    else localStorage.removeItem(PLACE_KEY);
  } catch (_) {
    /* the place just will not be remembered */
  }
};

const callLink = (h, number, label, key) => h('a', { class: 'btn call', href: `tel:${number}`, 'data-key': key }, label);
const textLink = (h, href, label, key) => h('a', { class: 'btn call text-route', href, 'data-key': key }, label);

// The pinned crisis block: one flat 黃 field, a row of one-tap pills (js/resources/rules.js
// crisisRow), then every line of the region folded under 全部專線. The finder, the help sheet
// and About all draw it here, so the lines look the same wherever they are met.
//   title  the block's heading (the finder's own by default)
//   full   a node for the fold (the help sheet passes the whole helpList, with every region);
//          without it the fold lists the region's lines
//   compact  the help sheet and About: two pills to a row, the number large and what the line
//          is under it, and the fold's summary on the title's row, so the block stays short
function crisisBlock({ h, lang, region, cat = null, title = null, full = null, compact = false }) {
  const T = TEXT[lkey(lang)];
  const row = crisisRow(lang, region, cat);
  const two = (r) => {
    const { all, num, name } = captionParts(r);
    return num && name ? [h('span', { class: 'res-pill-num' + (num.length > 9 ? ' res-pill-num--long' : '') }, num), ' ', h('span', { class: 'res-pill-name' }, name)] : h('span', { class: 'res-pill-num' }, r.number || /^sms:/.test(r.href || '') ? all : r.display || all);
  };
  const pill = (r, i) => {
    const label = compact ? two(r) : caption(r);
    if (r.number) return callLink(h, r.number, label, `res-crisis-${i}`);
    if (r.href && /^sms:/.test(r.href)) return textLink(h, r.href, label, `res-crisis-${i}`);
    // a website is not a number to call: a full-width rectangle, not a pill
    if (r.href) return h('a', { class: 'btn call res-web', href: r.href, target: '_blank', rel: 'noopener noreferrer', 'data-key': `res-crisis-${i}` }, compact ? label : r.display || label);
    return h('span', { class: 'res-crisis-note' }, r.label);
  };
  const isWeb = (r) => !r.number && !!r.href && !/^sms:/.test(r.href);
  const all = resourcesFor(lang, region, cat === 'unsafe' ? ['abuse'] : undefined);
  const line = (r) =>
    h('li', {}, h('span', {}, r.label), r.number ? callLink(h, r.number, r.display || r.number) : r.href && /^sms:/.test(r.href) ? textLink(h, r.href, r.display || r.href) : r.href ? h('a', { class: 'btn call', href: r.href, target: '_blank', rel: 'noopener noreferrer' }, r.display || r.href) : null);
  const fold = full
    ? h('details', { class: 'mini-more res-crisis-all res-crisis-full', 'data-key': 'res-crisis-all' }, h('summary', {}, T.crisisAll), full)
    : all.length > row.length
      ? h('details', { class: 'mini-more res-crisis-all', 'data-key': 'res-crisis-all' }, h('summary', {}, T.crisisAll), h('ul', { class: 'res-all-lines' }, all.map(line)))
      : null;
  const name = title || T.crisisTitle;
  // (a named region, as a div: About's page is itself the one <section> of #main)
  return h(
    'div',
    { class: 'res-crisis' + (compact ? ' res-crisis--compact' : ''), role: 'region', 'data-key': 'res-crisis', 'aria-label': name },
    h('p', { class: 'res-crisis-title' }, name),
    h('ul', { class: 'resource-list res-crisis-row' }, row.map((r, i) => h('li', isWeb(r) ? { class: 'res-crisis-web' } : {}, pill(r, i)))),
    fold
  );
}

// The region switch. `regions` is every region by default; the help sheet passes a short row.
function regionRow({ h, lang, region, regions = REGIONS, onPick }) {
  return h(
    'div',
    { class: 'chips wrap region-chips res-region', role: 'group', 'aria-label': TEXT[lkey(lang)].regionTitle },
    regions.map((r) =>
      h('button', { type: 'button', class: 'chip small' + (r === region ? ' on' : ''), 'aria-pressed': r === region ? 'true' : 'false', 'data-key': `res-region-${r}`, onclick: () => {
        setRegion(r);
        onPick(r);
      } }, regionLabel(r, lang))
    )
  );
}

export function resourcesSheet({ h, getLang, close, from = null }) {
  ensureCss();
  const k = () => lkey(getLang());
  const T = () => TEXT[k()];
  const tr = (o) => (o ? pick(o, getLang()) || o.zh || '' : '');
  // Taiwan and the US have data; every other region shows its help lines and says so
  const noFinder = () => !FINDER_REGIONS.includes(st.region);
  const noFinderNote = () => h('p', { class: 'res-note', 'data-key': 'res-no-finder' }, st.region === 'other' ? T().other : T().finderOnly(regionLabel(st.region, getLang())));
  const start = Object.prototype.hasOwnProperty.call(FROM, from) ? FROM[from] : null;
  const st = { cat: start, text: '', place: null, who: 'self', cost: false, remember: false, region: getRegion(getLang()), data: null, failed: false, risk: null };
  const remembered = savedPlace();
  if (remembered && st.cat !== 'unsafe') {
    st.text = remembered;
    st.remember = true;
  }
  const root = h('div', { class: 'res', 'data-key': 'resources' });
  let results = null; // the part redrawn while typing; the field itself is left alone

  loadData().then(
    (d) => {
      st.data = d;
      rematch();
      draw();
    },
    () => {
      st.failed = true;
      draw();
    }
  );

  function rematch() {
    st.risk = null;
    st.place = null;
    if (!st.text.trim()) return;
    // the place field is free text, so it goes through the risk screen before it is used
    const r = checkRisk(st.text);
    if (r.risk) {
      st.risk = r;
      return;
    }
    if (!st.data) return;
    st.place = matchPlace(st.text, st.region, st.data.gaz);
    // a place in the other country shows that country's list (the saved region is not changed)
    if (st.place && st.place.region && st.place.region !== st.region) st.region = st.place.region;
    if (st.cat !== 'unsafe' && st.remember) savePlace(st.place && !st.place.ambiguous && !st.place.unsupported ? st.text.trim() : '');
  }

  function setCat(cat) {
    const wasSafe = st.cat === 'unsafe';
    st.cat = cat;
    if (cat === 'unsafe' || wasSafe) {
      // 家裡不安全 starts and ends empty: nothing typed before is carried in, nothing typed
      // there is carried out, and nothing is written anywhere
      st.text = '';
      st.place = null;
      st.remember = false;
      st.risk = null;
      st.region = getRegion(getLang());
    }
    draw();
    const head = root.querySelector('h2');
    if (head) head.focus();
    const sheet = root.closest('.sheet');
    if (sheet) sheet.scrollTop = 0;
  }

  function quickExit() {
    const to = NEUTRAL[st.region] || NEUTRAL.other;
    st.cat = null;
    st.text = '';
    st.place = null;
    root.replaceChildren();
    try {
      // the sheet's own history entry becomes the plain Today address before leaving
      history.replaceState(null, '', location.pathname + location.search + '#today');
    } catch (_) {
      /* leaving matters more */
    }
    location.replace(to);
  }

  // ----- pieces -----
  const callBtn = (number, label, key) => callLink(h, number, label, key);
  const textBtn = (href, label, key) => textLink(h, href, label, key);
  const outLink = (url, label, key) => h('a', { class: 'btn res-out', href: url, target: '_blank', rel: 'noopener noreferrer', referrerpolicy: 'no-referrer', 'data-key': key }, label);

  const crisis = () => crisisBlock({ h, lang: getLang(), region: st.region, cat: st.cat });

  const regionChips = () =>
    regionRow({ h, lang: getLang(), region: st.region, onPick: (r) => {
      st.region = r;
      st.place = null;
      if (st.text) rematch();
      draw();
    } });

  function foot(item) {
    const src = item.source || {};
    return h(
      'p',
      { class: 'res-foot' },
      T().foot,
      ' ',
      h('span', { class: 'res-src' }, `${T().source}${marks(getLang()).colon}`, src.name || '', item.basis === 'secondary' ? `（${T().secondary}）` : '', ' · ', `${T().checked} ${item.checked || ''}`)
    );
  }

  function beforePanel(e) {
    const keys = ['cost', 'who', 'ready', 'answers', 'anon', 'langs', 'cannot'];
    const b = e.before || {};
    return h(
      'details',
      { class: 'mini-more res-before', 'data-key': `res-before-${e.id}` },
      h('summary', {}, T().before),
      h('dl', { class: 'res-dl' }, keys.map((key) => [h('dt', {}, T().beforeKeys[key]), h('dd', b[key] ? {} : { class: 'res-unknown' }, b[key] ? tr(b[key]) : T().unknown)])),
      e.tel || e.sms ? h('p', { class: 'res-small' }, T().callNote) : null
    );
  }

  function sayPanel(id) {
    const cat = st.cat;
    const first = st.region === 'US' ? 1 : 0; // the language the call is made in comes first
    // under it, what the line means: in Japanese or Spanish when that is the app's language,
    // otherwise the other of the two written languages
    const own = ['ja', 'es'].includes(k());
    const line = (pair) =>
      h('li', {}, h('span', { class: 'res-say-main', lang: first ? 'en' : 'zh-Hant' }, pair[first]), h('span', { class: 'res-say-gloss', lang: own ? htmlLang(getLang()) : first ? 'zh-Hant' : 'en' }, own ? pick(SCRIPT_GLOSS.get(pair), getLang()) : pair[1 - first]));
    const block = (title, pairs) => [h('p', { class: 'res-say-title' }, title), h('ul', { class: 'res-say' }, pairs.map(line))];
    const self = block(T().saySelf, [SCRIPTS.self[cat]]);
    const other = block(T().sayOther, [SCRIPTS.other[cat]]);
    return h(
      'details',
      { class: 'mini-more res-saybox', 'data-key': `res-say-${id}` },
      h('summary', {}, T().say),
      h('p', { class: 'res-small' }, T().sayNote),
      st.who === 'other' ? [other, self] : [self, other],
      block(T().sayLang, SCRIPTS.lang[st.region] || SCRIPTS.lang.TW)
    );
  }

  function card(e) {
    const pre = e.canLink ? prefillUrl(e, st.place) : null;
    return h(
      'article',
      { class: 'res-card' + (e.verified ? '' : ' res-card--unverified'), 'data-key': `res-card-${e.id}` },
      h('h4', {}, tr(e.name)),
      h('p', { class: 'res-what' }, tr(e.what)),
      e.hours ? h('p', { class: 'res-hours' }, `${T().hours}${marks(getLang()).colon}`, tr(e.hours)) : null,
      e.note ? h('p', { class: 'res-small' }, tr(e.note)) : null,
      h(
        'div',
        { class: 'res-actions' },
        e.canCall ? callBtn(e.tel, `${T().call} ${e.display || e.tel}`, `res-call-${e.id}`) : null,
        e.canText ? textBtn(e.sms, tr(e.smsLabel) || T().text, `res-text-${e.id}`) : null,
        e.canLink ? outLink(e.url, tr(e.urlLabel) || e.url, `res-link-${e.id}`) : null,
        !e.verified ? h('span', { class: 'res-tag', 'data-key': `res-confirm-${e.id}` }, T().confirmSite) : null
      ),
      e.canLink ? h('p', { class: 'res-small' }, T().linkNote) : null,
      pre ? [h('p', { class: 'res-small res-prefill-note', role: 'note' }, T().prefillNote), outLink(pre, T().prefillOpen, `res-prefill-${e.id}`)] : null,
      !e.verified ? h('p', { class: 'res-small' }, T().unverified) : null,
      e.tel || e.sms || e.before ? beforePanel(e) : null,
      e.tel || e.sms ? sayPanel(e.id) : null,
      foot(e)
    );
  }

  function localCard(l) {
    const d = st.data;
    const name = l.kind === 'state' ? null : tr(l.name);
    if (l.kind === 'dv') {
      return h(
        'article',
        { class: 'res-card', 'data-key': `res-card-${l.id}` },
        h('h4', {}, name),
        h('p', { class: 'res-what' }, T().dvLocal),
        h('div', { class: 'res-actions' }, l.canCall ? callBtn(l.tel, `${T().call} ${l.display}`.replace('轉', k() === 'zh' ? '轉' : k() === 'zh-CN' ? '转' : T().dvExt), `res-call-${l.id}`) : h('span', { class: 'res-tag' }, T().confirmSite)),
        sayPanel(l.id),
        foot(l)
      );
    }
    if (l.kind === 'social') {
      const line = d.tw.entries.find((e) => e.id === 'tw-1957' && e.verified);
      return h(
        'article',
        { class: 'res-card res-card--unverified', 'data-key': `res-card-${l.id}` },
        h('h4', {}, name),
        h('p', { class: 'res-what' }, T().socialLocal),
        h('div', { class: 'res-actions' }, h('span', { class: 'res-tag', 'data-key': `res-confirm-${l.id}` }, T().confirmSite), line ? callBtn(line.tel, `${T().call} 1957`, `res-call-${l.id}-1957`) : null),
        foot({ ...l, source: { name: 'docs/data-sources.md' } })
      );
    }
    const stateName = st.place && st.place.label ? tr(st.place.label).split(/[,，]\s*/).pop() : l.state;
    const line = d.us.entries.find((e) => e.id === 'us-211' && e.verified);
    return h(
      'article',
      { class: 'res-card', 'data-key': `res-card-${l.id}` },
      h('h4', {}, stateName),
      h('p', { class: 'res-what' }, T().stateLocal(stateName)),
      h('p', { class: 'res-small' }, tr(l.note)),
      h('div', { class: 'res-actions' }, outLink(l.source.url, T().stateOpen, `res-link-${l.id}`), line ? callBtn('211', T().state211, `res-call-${l.id}-211`) : null),
      h('p', { class: 'res-small' }, T().linkNote),
      foot(l)
    );
  }

  function explainer(x) {
    return h(
      'details',
      { class: 'res-card res-explainer', 'data-key': `res-explainer-${x.kind}`, open: x.kind === 'cost' ? st.cost : true },
      h('summary', {}, tr(x.title)),
      h('ul', { class: 'res-items' }, x.items.map((i) => h('li', {}, tr(i)))),
      foot(x)
    );
  }

  function audience(a) {
    return h(
      'details',
      { class: 'res-card res-audience', 'data-key': 'res-audience' },
      h('summary', {}, tr(a.title)),
      h('ul', { class: 'res-items' }, a.items.map((i) => h('li', {}, tr(i)))),
      h(
        'ul',
        { class: 'res-all-lines' },
        a.entries.map((e) => h('li', {}, h('span', {}, tr(e.name)), e.canCall ? callBtn(e.tel, e.display || e.tel, `res-aud-call-${e.id}`) : e.canLink ? outLink(e.url, tr(e.urlLabel), `res-aud-link-${e.id}`) : null))
      ),
      a.entries.length ? foot(a.entries[0]) : null
    );
  }

  function resultNodes() {
    if (st.failed) return [h('p', { class: 'res-note', role: 'status' }, T().broken)];
    if (!st.data) return [h('p', { class: 'muted', role: 'status' }, T().loading)];
    if (noFinder()) return [noFinderNote()];
    const p = plan({ lang: getLang(), region: st.region, category: st.cat, place: st.place && st.place.id ? st.place : null, cost: st.cost, data: st.data });
    const out = [];
    const status = [];
    if (st.risk) status.push(h('div', { class: 'res-risk', role: 'note', 'data-key': 'res-place-risk' }, h('p', {}, T().placeRisk), helpList(h, getLang(), st.risk)));
    else if (st.place && st.place.ambiguous) {
      status.push(
        h('div', { class: 'res-pick', 'data-key': 'res-place-pick' }, h('p', {}, T().placePick), h('div', { class: 'chips wrap' }, st.place.ambiguous.map((c, i) => h('button', { type: 'button', class: 'chip small', 'data-key': `res-place-pick-${i}`, onclick: () => {
          st.place = c;
          drawResults();
        } }, tr(c.label)))))
      );
    } else if (st.place && st.place.unsupported) status.push(h('p', { class: 'res-note', 'data-key': 'res-place-zip' }, T().placeZip));
    else if (st.place) status.push(h('p', { class: 'res-using', 'data-key': 'res-place-using' }, T().placeUsing, h('strong', {}, tr(st.place.label))));
    else if (st.text.trim()) status.push(h('p', { class: 'res-note', 'data-key': 'res-place-none' }, T().placeNone));
    out.push(h('div', { class: 'res-status', role: 'status', 'aria-live': 'polite' }, status));
    if (st.cost) out.push(h('p', { class: 'res-small', 'data-key': 'res-cost-note' }, T().costOn));
    for (const s of p.sections) out.push(h('section', { class: 'res-section', 'data-key': `res-section-${s.id}` }, h('h3', {}, T().tier[s.id]), s.entries.map(card)));
    out.push(
      h('section', { class: 'res-section', 'data-key': 'res-section-local' }, h('h3', {}, T().tier.local), p.local.length ? p.local.map(localCard) : h('p', { class: 'res-small', 'data-key': 'res-local-empty' }, T().localEmpty))
    );
    if (p.audience) out.push(audience(p.audience));
    if (p.explainers.length) out.push(h('section', { class: 'res-section', 'data-key': 'res-section-explainer' }, h('h3', {}, T().tier.explainer), p.explainers.map(explainer)));
    if (p.hidden) out.push(h('p', { class: 'res-small', 'data-key': 'res-hidden' }, T().hidden(p.hidden)));
    return out;
  }
  function drawResults() {
    if (results) results.replaceChildren(...resultNodes().flat(Infinity).filter(Boolean));
  }

  function refine() {
    const safe = st.cat === 'unsafe';
    const us = st.region === 'US';
    const chip = (key, on, label, onclick) => h('button', { type: 'button', class: 'chip' + (on ? ' on' : ''), 'aria-pressed': on ? 'true' : 'false', 'data-key': key, onclick }, label);
    const field = h('input', {
      type: 'text',
      id: 'res-place',
      class: 'res-place',
      'data-key': 'res-place',
      maxlength: MAX_PLACE,
      autocomplete: 'off',
      autocapitalize: 'off',
      spellcheck: 'false',
      placeholder: us ? T().placeHintUS : T().placeHint,
      value: st.text,
      'aria-describedby': 'res-place-note',
      oninput: (e) => {
        st.text = e.target.value.slice(0, MAX_PLACE);
        const before = st.region;
        rematch();
        if (before !== st.region) draw(true);
        else drawResults();
      },
    });
    return h(
      'div',
      { class: 'res-refine' },
      h('label', { for: 'res-place', class: 'res-label' }, us ? T().placeLabelUS : T().placeLabel),
      field,
      h('p', { class: 'res-small', id: 'res-place-note' }, T().placeNote),
      safe
        ? null
        : h('label', { class: 'res-remember' }, h('input', { type: 'checkbox', 'data-key': 'res-remember', checked: st.remember, onchange: (e) => {
            st.remember = e.target.checked;
            savePlace(st.remember && st.place && st.place.id ? st.text.trim() : '');
          } }), h('span', {}, T().remember)),
      h(
        'div',
        { class: 'chips wrap res-taps', role: 'group', 'aria-label': T().who },
        chip('res-who-self', st.who === 'self', T().whoSelf, () => {
          st.who = 'self';
          draw();
        }),
        chip('res-who-other', st.who === 'other', T().whoOther, () => {
          st.who = 'other';
          draw();
        }),
        safe
          ? null
          : chip('res-cost', st.cost, T().cost, () => {
              st.cost = !st.cost;
              draw();
            })
      )
    );
  }

  function home() {
    const d = st.data;
    return [
      h('h2', { tabindex: '-1' }, T().title),
      h('p', { class: 'res-lead' }, T().lead),
      crisis(),
      regionChips(),
      noFinder()
        ? noFinderNote()
        : [
            h('p', { class: 'res-pick-title', id: 'res-pick-title' }, T().pick),
            h(
              'div',
              { class: 'res-cats', role: 'group', 'aria-labelledby': 'res-pick-title' },
              CATEGORIES.map((c) =>
                h('button', { type: 'button', class: 'res-cat', 'data-key': `res-cat-${c}`, onclick: () => setCat(c) }, icon(CAT_ICON[c], { size: 26 }), h('span', { class: 'res-cat-name' }, T().cats[c]), c === 'unsure' ? h('span', { class: 'res-cat-hint' }, T().unsureHint[st.region] || '') : null)
              )
            ),
          ],
      h('p', { class: 'res-foot res-foot--page' }, T().foot),
      h('details', { class: 'mini-more', 'data-key': 'res-order' }, h('summary', {}, T().orderTitle), h('ol', { class: 'res-items' }, T().order.map((s) => h('li', {}, s)))),
      d ? h('p', { class: 'res-small', 'data-key': 'res-data-date' }, `${T().dataDate} ${d.manifest.checked}`) : null,
      st.failed ? h('p', { class: 'res-note', role: 'status' }, T().broken) : null,
    ];
  }

  function category() {
    const safe = st.cat === 'unsafe';
    results = h('div', { class: 'res-results', 'data-key': 'res-results' });
    drawResults();
    return [
      safe
        ? h('div', { class: 'res-exit-bar' }, h('button', { type: 'button', class: 'btn primary res-exit', 'data-key': 'res-exit', onclick: quickExit }, T().exit), h('span', { class: 'res-small' }, T().exitNote))
        : null,
      h('div', { class: 'res-head' }, h('h2', { tabindex: '-1' }, T().cats[st.cat]), h('button', { type: 'button', class: 'link', 'data-key': 'res-cats-back', onclick: () => setCat(null) }, T().backToCats)),
      crisis(),
      safe ? h('ul', { class: 'res-items res-safe-notes', 'data-key': 'res-safe-notes' }, T().safeNotes.map((s) => h('li', {}, s))) : null,
      noFinder() ? regionChips() : null,
      noFinder() ? null : refine(),
      results,
      h('p', { class: 'res-foot res-foot--page' }, T().foot),
    ];
  }

  function draw(keepFocus) {
    root.classList.toggle('res--safe', st.cat === 'unsafe');
    root.replaceChildren(...(st.cat ? category() : home()).flat(Infinity).filter(Boolean));
    if (keepFocus) {
      const f = root.querySelector('#res-place');
      if (f) {
        f.focus();
        f.setSelectionRange(f.value.length, f.value.length);
      }
    }
  }

  // the app calls this again when it redraws the sheet (a language change, say)
  return () => {
    draw();
    return root;
  };
}

// The one chevron of the help pages: 20px, a 2px line, the same on every row that opens
// something. Drawn by css/resources.css (.res-chev), so this file writes no markup.
function chevron() {
  const el = document.createElement('span');
  el.className = 'res-chev';
  el.setAttribute('aria-hidden', 'true');
  return el;
}

// The door to the finder: the one large block of the help sheet and of About. A flat 玉 field
// with white text, a quarter circle holding the compass, and the whole block is one button.
export function finderCard({ h, lang, onOpen }) {
  ensureCss();
  const t = TEXT[lkey(lang)];
  return h(
    'button',
    { type: 'button', class: 'res-door', 'data-key': 'resources-open', onclick: onOpen },
    h('span', { class: 'res-door-mark', 'aria-hidden': 'true' }, icon('compass', { size: 30 })),
    h('span', { class: 'res-door-title' }, t.more),
    h('span', { class: 'res-door-body' }, t.doorBody),
    h('span', { class: 'res-door-go' }, h('span', { class: 'sr-only' }, t.doorOpen), chevron())
  );
}

// 家裡不安全: one outlined row straight into the finder's safe mode (lines only, quick exit).
function unsafeRow({ h, lang, onOpen, id }) {
  const t = TEXT[lkey(lang)];
  return h(
    'div',
    { class: 'res-unsafe' },
    h('button', { type: 'button', class: 'res-unsafe-row', 'data-key': 'help-unsafe', 'aria-describedby': id, onclick: onOpen }, lineIcon('lock', { size: 24 }), h('span', { class: 'res-unsafe-name' }, t.cats.unsafe), h('span', { class: 'res-unsafe-go' }, chevron())),
    h('p', { class: 'res-small', id }, t.unsafeNote)
  );
}

// The sheet's short region row: Taiwan, the US and elsewhere, led by the region in use when
// it is another one. Every region is in the switch inside 全部專線.
const shortRegions = (region) => (['TW', 'US', 'other'].includes(region) ? ['TW', 'US', 'other'] : [region, 'TW', 'US', 'other']);

// The three parts shared by the help sheet and About: the 黃 crisis block (pills first, every
// line folded), the 玉 door to the finder, and the 家裡不安全 row. `st` holds the region and
// whether the fold is open, so a redraw (a region tap) keeps both.
function helpParts({ h, lang, st, redraw, openResources, from }) {
  const t = TEXT[lkey(lang)];
  // the full list has its own switch with every region; a tap there moves this block too
  const full = h('div', { class: 'res-full', onclick: () => {
    const now = getRegion(lang);
    if (now === st.region) return;
    st.region = now;
    st.open = true;
    redraw('region-' + now);
  } }, helpList(h, lang));
  const block = crisisBlock({ h, lang, region: st.region, title: t.helpNow, full, compact: true });
  const fold = block.querySelector('details');
  if (fold) {
    fold.open = !!st.open;
    fold.addEventListener('toggle', () => (st.open = fold.open));
  }
  return [block, finderCard({ h, lang, onOpen: () => openResources(from) }), unsafeRow({ h, lang, onOpen: () => openResources('unsafe'), id: `${from}-unsafe-note` })];
}

// 求助: the help sheet the header link opens in place, on every screen. Region, the lines to
// call now, the door to the finder and 家裡不安全, all above the fold on a small phone. It is
// given nothing but the element helper and the language, and holds no text of the person's.
export function helpSheet({ h, getLang, openResources, openCalm = null }) {
  ensureCss();
  const st = { region: getRegion(getLang()), open: false };
  const root = h('div', { class: 'res help-sheet', 'data-key': 'help-sheet' });
  function draw(focus) {
    const lang = getLang();
    const t = TEXT[lkey(lang)];
    root.replaceChildren(
      h('h2', { tabindex: '-1' }, t.helpTitle),
      // 好慌 first: one tap from the header's icon to a way of slowing down. It is an offer beside
      // the lines below, never a step to finish before reaching a person.
      openCalm
        ? h('button', { type: 'button', class: 'res-calm-row', 'data-key': 'calm-link', onclick: openCalm }, lineIcon('calm', { size: 24 }), h('span', { class: 'res-calm-text' }, h('span', { class: 'res-calm-name' }, t.calmNow), h('span', { class: 'res-calm-body' }, t.calmNowBody)), chevron())
        : null,
      // the place decides which lines the panel below shows, so the question sits right above it
      h('p', { class: 'res-where' }, t.whereAsk),
      regionRow({ h, lang, region: st.region, regions: shortRegions(st.region), onPick: (r) => {
        st.region = r;
        draw('res-region-' + r);
      } }),
      ...helpParts({ h, lang, st, redraw: draw, openResources, from: 'help' })
    );
    const again = focus && root.querySelector(`[data-key="${focus}"]`);
    if (again) again.focus();
  }
  // the app calls this again when it redraws the sheet (a language change, say)
  return () => {
    draw();
    return root;
  };
}

// About's compact help: the same three parts under the page's own heading, so the door to
// the finder sits near the top of the page instead of under every line.
export function aboutHelp({ h, getLang, openResources }) {
  ensureCss();
  const st = { region: getRegion(getLang()), open: false };
  const root = h('div', { class: 'res res-about', 'data-key': 'about-help' });
  function draw(focus) {
    root.replaceChildren(...helpParts({ h, lang: getLang(), st, redraw: draw, openResources, from: 'about' }));
    const again = focus && root.querySelector(`[data-key="${focus}"]`);
    if (again) again.focus();
  }
  draw();
  return root;
}
