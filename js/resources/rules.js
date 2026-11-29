// The resource finder's fixed written order. No scores, no learning, no ranking by quality:
// this file decides what is listed for a need and in which order, and every rule is a line
// below. It reads only the bundled data (data/resources/) and the help lines in js/safety.js.
// It never sees journal, lens or voice text: the only inputs are a need picked from a fixed
// list, a matched county or state, and two yes/no choices.
//
// THE ORDER (the same for every need and every place):
//   0. crisis     one compact row from js/safety.js, always first, shown before any place is
//                 typed. No choice, filter or stale date can remove it.
//   1. free24     lines that are free and answer 24 hours
//   2. line       other lines (limited hours, or cost not confirmed)
//   3. official   official locators and programmes (link-outs)
//   4. local      the entry point for the typed county or state
//   5. audience   lines for migrant workers and new immigrants (Taiwan); uninsured,
//                 undocumented and international students (US)
//   6. explainer  the cost explainer, then residential care
// Inside a group the order is the written order of the data file.
//
// WHAT IS LEFT OUT:
//   - an entry or note whose `checked` date is older than the manifest's staleAfterDays
//   - with "cost matters": entries marked free: false (self-pay)
//   - 家裡不安全 (safe mode): everything except phone and text lines. No link-outs, no
//     addresses, no explainers, and the county's office line is the only local row.
// An unverified entry stays listed but never as a phone or web link (canCall and canLink are
// false); the card says to confirm on the official site.
import { resourcesFor, REGIONS } from '../safety.js';

export const CATEGORIES = ['talk', 'clinician', 'money', 'housing', 'unsafe', 'care', 'substances', 'unsure'];
export const ORDER = ['free24', 'line', 'official'];
export const STALE_DAYS = 180;
// where a caller may open the finder from, and the need it starts on (null: the need list)
// 'unsafe' is the 家裡不安全 row of the help sheet: straight into safe mode
export const FROM = { listen: 'talk', company: 'talk', practical: 'money', advice: 'unsure', help: null, about: null, today: null, unsafe: 'unsafe' };

const DAY = 86400000;
export function ageDays(checked, today = new Date()) {
  const t = Date.parse(`${checked}T00:00:00Z`);
  if (!Number.isFinite(t)) return Infinity;
  return Math.floor((today.getTime() - t) / DAY);
}
export function isStale(checked, today = new Date(), limit = STALE_DAYS) {
  return ageDays(checked, today) > limit;
}

// The compact crisis row: the first line with a number of each group ('self', 'abuse', 'now')
// in the order js/safety.js gives for this need, then the first route that needs no speaking.
// 家裡不安全 leads with the protection line.
export function crisisRow(lang, region, category) {
  // only a known region is passed on: a stray string must still get a crisis row
  const where = REGIONS.includes(region) ? region : 'other';
  const all = resourcesFor(lang, where, category === 'unsafe' ? ['abuse'] : undefined);
  const row = [];
  const seen = new Set();
  for (const r of all) {
    if (r.text || seen.has(r.for) || !(r.number || r.href)) continue;
    seen.add(r.for);
    row.push(r);
  }
  const text = all.find((r) => r.text);
  if (text) row.push(text);
  // a region with no number at all still gets its first line (the local emergency number note)
  return row.length ? row : all.slice(0, 1);
}

const usable = (e, today, limit) => e && !isStale(e.checked, today, limit);
const dress = (e, safe) => ({
  ...e,
  canCall: !!(e.verified && e.tel),
  canText: !!(e.verified && e.sms),
  // no link-outs in safe mode: an opened site stays in the browser's history
  canLink: !!(e.verified && e.url && !safe),
});

export function plan({ lang = 'zh-TW', region = 'TW', category = null, place = null, cost = false, today = new Date(), data = {} } = {}) {
  const cat = CATEGORIES.includes(category) ? category : null;
  const safe = cat === 'unsafe';
  const limit = (data.manifest && data.manifest.staleAfterDays) || STALE_DAYS;
  const out = { region, category: cat, safe, crisis: crisisRow(lang, region, cat), sections: [], local: [], audience: null, explainers: [], hidden: 0 };
  const doc = region === 'TW' ? data.tw : region === 'US' ? data.us : null;
  if (!cat || !doc) return out;
  const byId = Object.fromEntries(doc.entries.map((e) => [e.id, e]));
  let pool = doc.entries.filter((e) => e.cats.includes(cat) && !e.audience);
  out.hidden = pool.filter((e) => isStale(e.checked, today, limit)).length;
  pool = pool.filter((e) => usable(e, today, limit));
  if (cost) pool = pool.filter((e) => e.free !== false);
  if (safe) pool = pool.filter((e) => e.tel || e.sms);
  for (const tier of ORDER) {
    if (safe && tier === 'official') continue;
    const entries = pool.filter((e) => e.tier === tier).map((e) => dress(e, safe));
    if (entries.length) out.sections.push({ id: tier, entries });
  }
  // the local entry point, only for a place in this region
  if (place && place.region === region && !place.ambiguous) {
    if (region === 'TW' && data.counties && usable(data.counties, today, limit)) {
      const c = data.counties.counties.find((x) => x.id === place.id);
      const meta = { source: data.counties.source, checked: data.counties.checked };
      if (c && safe) out.local.push({ id: `tw-dv-${c.id}`, kind: 'dv', name: c.dv, tel: c.dv.tel, display: c.dv.display, ext: c.dv.ext || '', verified: c.dv.verified, canCall: !!(c.dv.verified && c.dv.tel), ...meta });
      else if (c) out.local.push({ id: `tw-social-${c.id}`, kind: 'social', name: c.social, verified: c.social.verified, canCall: false, ...meta });
    }
    if (region === 'US' && !safe && doc.local && usable(doc.local, today, limit)) {
      out.local.push({ ...doc.local, id: `us-state-${place.id}`, kind: 'state', state: place.id, canLink: true });
    }
  }
  const notes = doc.notes || {};
  if (notes.audience) {
    const entries = (notes.audience.entries || []).map((id) => byId[id]).filter((e) => usable(e, today, limit)).map((e) => dress(e, safe)).filter((e) => !safe || e.canCall || e.canText);
    if (entries.length) out.audience = { ...notes.audience, entries };
  }
  if (!safe) {
    if (notes.cost && usable(notes.cost, today, limit) && cat !== 'housing') out.explainers.push({ ...notes.cost, kind: 'cost' });
    if (notes.residential && usable(notes.residential, today, limit) && ['housing', 'clinician', 'care'].includes(cat)) out.explainers.push({ ...notes.residential, kind: 'residential' });
  }
  return out;
}

// A link-out with the typed place filled in. Only for an entry that carries a `prefill`
// template, and only as a separate second button under a notice: the plain link is the
// default. No entry in the v1 data carries a template, because no deep-link pattern could be
// verified; the function is here, tested, for when one is.
export function prefillUrl(entry, place) {
  if (!entry || !entry.prefill || !place || !place.label) return null;
  const q = encodeURIComponent(place.label.en || place.label.zh || '');
  return q ? String(entry.prefill).replace('{place}', q) : null;
}

// The short name of a help line for the compact row: "安心專線（24 小時，免付費）" is 安心專線,
// "有立即危險：報警" is 報警, a text route keeps its own short label.
export function caption(r) {
  if (r.text) return r.display || r.label;
  let s = String(r.label || '');
  if (r.for === 'now' && /[:：]/.test(s)) s = s.split(/[:：]/).pop();
  s = s.split(/[（(:：]/)[0].trim();
  const num = r.display || r.number || '';
  return num && !s.includes(num) ? `${s} ${num}` : s || num;
}

// The same caption in two parts for the compact pill: the number, and what the line is. Labels
// join the two differently by language ("1925 安心專線", "024, línea de atención", "113：保護專線"),
// so whatever joined them is trimmed from the name's edges.
const JOIN_EDGE = /^[\s,，、;；:：.·・\-–]+|[\s,，、;；:：·・\-–]+$/g;
export function captionParts(r) {
  const all = caption(r);
  const num = r.text ? '' : r.display || r.number || '';
  const name = num ? all.replace(num, ' ').replace(/\s+/g, ' ').replace(JOIN_EDGE, '') : '';
  return { all, num, name };
}
