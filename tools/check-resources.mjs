// Checks the resource finder's data (data/resources/): the schema of every file, that each
// entry carries a source and a last-checked date, that nothing unverified could become a
// phone or web link by mistake, and how old each entry is.
//   node tools/check-resources.mjs            schema errors fail; old entries are listed
//   node tools/check-resources.mjs --strict   entries past staleAfterDays fail too
//   node tools/check-resources.mjs --today 2027-06-01   check as if on another day
// The app hides an entry past staleAfterDays on its own; this tool is how a person finds out
// which ones to check again (warnAfterDays gives a head start).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../data/resources/', import.meta.url);
const read = (f) => JSON.parse(readFileSync(new URL(f, root), 'utf8'));
const CATS = ['talk', 'clinician', 'money', 'housing', 'unsafe', 'care', 'substances', 'unsure'];
const TIERS = ['free24', 'line', 'official'];
const BEFORE = ['cost', 'who', 'ready', 'answers', 'anon', 'langs', 'cannot'];
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const age = (d, today) => Math.floor((today.getTime() - Date.parse(`${d}T00:00:00Z`)) / 86400000);
const both = (o) => o && typeof o.zh === 'string' && o.zh.trim() && typeof o.en === 'string' && o.en.trim();

export function checkResources({ today = new Date(), files = null } = {}) {
  const errors = [];
  const warnings = [];
  const stale = [];
  const load = files || ((f) => read(f));
  const m = load('manifest.json');
  const need = (ok, msg) => {
    if (!ok) errors.push(msg);
  };
  need(Number.isInteger(m.staleAfterDays) && m.staleAfterDays > 0, 'manifest: staleAfterDays');
  need(Number.isInteger(m.warnAfterDays) && m.warnAfterDays < m.staleAfterDays, 'manifest: warnAfterDays');
  need(Array.isArray(m.files) && m.files.length >= 5, 'manifest: files');
  for (const s of m.sources || []) need(s.id && s.name && s.licence && typeof s.attribution === 'string', `manifest: source ${s.id || '?'} needs name, licence and attribution`);
  const dated = (id, checked) => {
    if (!DATE.test(String(checked))) return errors.push(`${id}: checked must be YYYY-MM-DD`);
    const a = age(checked, today);
    if (a < 0) errors.push(`${id}: checked is in the future`);
    else if (a > m.staleAfterDays) stale.push(`${id}: checked ${checked}, ${a} days ago (hidden in the app)`);
    else if (a > m.warnAfterDays) warnings.push(`${id}: checked ${checked}, ${a} days ago (check again soon)`);
  };
  const ids = new Set();
  for (const f of ['tw.json', 'us.json']) {
    const doc = load(f);
    need(doc.region === (f === 'tw.json' ? 'TW' : 'US'), `${f}: region`);
    for (const e of doc.entries || []) {
      const id = e.id || `${f}:?`;
      need(typeof e.id === 'string' && !ids.has(e.id), `${id}: id missing or repeated`);
      ids.add(e.id);
      need(Array.isArray(e.cats) && e.cats.length && e.cats.every((c) => CATS.includes(c)), `${id}: cats`);
      need(TIERS.includes(e.tier), `${id}: tier`);
      need(both(e.name) && both(e.what), `${id}: name and what in both languages`);
      need(typeof e.verified === 'boolean', `${id}: verified must be true or false`);
      need(e.source && typeof e.source.name === 'string' && e.source.name, `${id}: source`);
      need(['official', 'secondary', 'unverified'].includes(e.basis), `${id}: basis`);
      dated(id, e.checked);
      if (e.verified) {
        need(e.basis !== 'unverified', `${id}: verified with basis unverified`);
        need(/^https:\/\//.test(e.source.url || ''), `${id}: a verified entry needs the https page it was checked on`);
        need(e.tel || e.sms || e.url, `${id}: a verified entry needs a phone, a text route or a link`);
      } else {
        // an unverified number or link must not be in the file at all
        need(!e.tel && !e.sms && !e.url, `${id}: unverified entries carry no tel, sms or url`);
      }
      if (e.tel) need(/^\d{3,11}$/.test(e.tel) && e.display, `${id}: tel is digits only, with a display form`);
      if (e.sms) need(/^sms:\d{3,11}(\?&body=[A-Z]+)?$/.test(e.sms) && both(e.smsLabel), `${id}: sms`);
      if (e.url) need(/^https:\/\//.test(e.url) && both(e.urlLabel), `${id}: url is https with a label`);
      if (e.prefill) need(/^https:\/\/.+\{place\}/.test(e.prefill), `${id}: prefill template`);
      if (e.tier === 'free24') need(e.free === true && e.hours && /24/.test(e.hours.en), `${id}: free24 needs free: true and 24-hour hours`);
      if (e.tier === 'official') need(!e.tel, `${id}: an official locator is a link, not a line`);
      if (e.hours) need(both(e.hours), `${id}: hours in both languages`);
      for (const [k, v] of Object.entries(e.before || {})) need(BEFORE.includes(k) && both(v), `${id}: before.${k}`);
      for (const s of [e.name, e.what, e.hours, e.note, ...Object.values(e.before || {})]) {
        if (s) need(!/推薦|—|recommended\b/.test(`${s.zh}${s.en}`.replace(/不代表推薦|not a recommendation/g, '')), `${id}: wording (列出, never 推薦; no em dashes)`);
      }
    }
    const notes = doc.notes || {};
    for (const k of ['cost', 'residential', 'audience']) {
      const n = notes[k];
      need(n && both(n.title) && Array.isArray(n.items) && n.items.every(both), `${f}: notes.${k}`);
      if (n && k !== 'audience') {
        dated(n.id, n.checked);
        need(n.source && n.source.name, `${n.id}: source`);
      }
      if (n && k === 'audience') for (const id of n.entries || []) need(ids.has(id), `${f}: audience entry ${id} not found`);
    }
    if (doc.local) dated(doc.local.id, doc.local.checked);
  }
  const counties = load('tw-counties.json');
  const places = load('tw-places.json');
  dated('tw-counties', counties.checked);
  need(counties.counties.length === 22, 'tw-counties: 22 rows');
  need(places.counties.length === 22 && places.districts.length === 368, 'tw-places: 22 counties and 368 districts');
  const cids = new Set(places.counties.map((c) => c.id));
  for (const c of counties.counties) {
    need(cids.has(c.id), `tw-counties: ${c.id} not in the gazetteer`);
    need(c.social && c.social.verified === false && !c.social.tel && !c.social.url, `tw-counties ${c.id}: social is unverified and carries no number or link`);
    need(c.dv && /^0\d{7,9}$/.test(c.dv.tel) && c.dv.display && !('addr' in c.dv) && !('url' in c.dv), `tw-counties ${c.id}: dv has a phone and no address or link`);
  }
  for (const d of places.districts) need(d.length === 4 && /^\d{3}$/.test(d[2]) && cids.has(d[3]), `tw-places: ${d[0]}`);
  const us = load('us-places.json');
  need(us.states.length === 51 && us.states.every((s) => /^[A-Z]{2}$/.test(s.id) && s.en && s.zh), 'us-places: 51 states');
  const sids = new Set(us.states.map((s) => s.id));
  for (const c of us.cities) need(sids.has(c[1]), `us-places: ${c[0]}`);
  // no street address anywhere in the bundle
  for (const f of ['tw.json', 'us.json', 'tw-counties.json']) need(!/"addr|"address|\d+號|\d+ (?:Street|St\.|Ave)/.test(JSON.stringify(load(f))), `${f}: holds an address`);
  return { errors, warnings, stale, counts: { entries: ids.size, counties: counties.counties.length } };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const at = process.argv.indexOf('--today');
  const today = at > 0 ? new Date(`${process.argv[at + 1]}T00:00:00Z`) : new Date();
  const strict = process.argv.includes('--strict');
  const r = checkResources({ today });
  for (const w of r.warnings) console.log('soon  ', w);
  for (const s of r.stale) console.log('stale ', s);
  for (const e of r.errors) console.log('error ', e);
  console.log(`${r.counts.entries} entries, ${r.counts.counties} counties: ${r.errors.length} errors, ${r.stale.length} stale, ${r.warnings.length} to check soon`);
  if (r.errors.length || (strict && r.stale.length)) process.exit(1);
}
