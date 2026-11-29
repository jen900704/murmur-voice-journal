// Matching a typed place against the bundled gazetteer (data/resources/tw-places.json and
// us-places.json). Pure functions, no imports, no network, nothing stored: the typed text is
// read here and only the matched county or state comes back.
//
//   Taiwan  a 縣市 name with or without 市/縣 (台 or 臺), an English county name, a 鄉鎮市區
//           name, or a 3-digit postal code. A district name that exists in more than one county
//           (東區, 信義區) comes back as choices.
//   US      a state name, a two-letter code alone or after a comma ("Nashville, TN"), a common
//           Chinese state name, or one of a short list of large cities. ZIP codes are not
//           matched in this version.

const norm = (s) =>
  String(s || '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/台/g, '臺')
    .replace(/[\s.'’,，、。]+/g, ' ')
    .trim();
const tight = (s) => norm(s).replace(/ /g, '');
const SUFFIX = /[市縣]$/;
const D_SUFFIX = /[區鄉鎮市]$/;
const enStem = (s) => norm(s).replace(/ (?:city|county|dist|district|township)$/g, '');

export const MAX_PLACE = 40;

function twCounty(c) {
  return { region: 'TW', level: 'county', id: c.id, label: { zh: c.zh, en: c.en } };
}
function twDistrict(d, c) {
  return { region: 'TW', level: 'district', id: c.id, district: d[0], label: { zh: c.zh + d[0], en: `${d[1]}, ${c.en}` } };
}

export function matchTW(text, gaz) {
  const t = tight(text);
  const sp = norm(text);
  if (!t || !gaz) return null;
  const byId = Object.fromEntries(gaz.counties.map((c) => [c.id, c]));
  // a 3-digit postal code, or the first three digits of a longer one
  const zip = /^\d{3}(?:\d{2,3})?$/.test(t) ? t.slice(0, 3) : null;
  if (zip) {
    const hits = gaz.districts.filter((d) => d[2] === zip);
    if (!hits.length) return null;
    const ids = [...new Set(hits.map((d) => d[3]))];
    if (hits.length === 1) return twDistrict(hits[0], byId[hits[0][3]]);
    if (ids.length === 1) return twCounty(byId[ids[0]]);
    return { ambiguous: ids.map((id) => twCounty(byId[id])) };
  }
  // a full county name anywhere in the text
  let county = gaz.counties.find((c) => t.includes(tight(c.zh)));
  if (!county) {
    // English: the longest name first, so "New Taipei" is not read as "Taipei"
    const en = gaz.counties
      .map((c) => ({ c, full: norm(c.en), stem: enStem(c.en) }))
      .sort((a, b) => b.stem.length - a.stem.length);
    const full = en.find((x) => sp.includes(x.full));
    if (full) county = full.c;
    else {
      const stems = en.filter((x) => new RegExp(`(?:^| )${x.stem}(?: |$)`).test(sp));
      // "hsinchu" and "chiayi" name a city and a county; a longer stem that holds a shorter one wins
      const top = stems.filter((x) => !stems.some((y) => y !== x && y.stem.includes(x.stem) && y.stem !== x.stem));
      if (top.length === 1) county = top[0].c;
      else if (top.length > 1) return { ambiguous: top.map((x) => twCounty(x.c)) };
    }
  }
  if (!county) county = gaz.counties.find((c) => (c.alias || []).some((a) => t.includes(tight(a))));
  // districts: the full name, or the name without its last character when two or more remain
  const dHits = gaz.districts.filter((d) => {
    const full = tight(d[0]);
    const stem = full.replace(D_SUFFIX, '');
    if (t.includes(full)) return true;
    if (stem.length >= 2 && t.includes(stem)) return true;
    const en = enStem(d[1]);
    return en.length >= 4 && new RegExp(`(?:^| )${en.replace(/[^a-z ]/g, '')}(?: |$)`).test(sp.replace(/[^a-z ]/g, ''));
  });
  if (county) {
    const inside = dHits.filter((d) => d[3] === county.id && tight(d[0]) !== tight(county.zh));
    // the longest district name wins ("中西區" over "西區")
    inside.sort((a, b) => b[0].length - a[0].length);
    return inside.length ? twDistrict(inside[0], county) : twCounty(county);
  }
  // a county name without 市 or 縣 comes before a district stem ("桃園" is the city, not its
  // 桃園區); 新竹 and 嘉義 each name two counties
  const stems = gaz.counties.filter((c) => t.includes(tight(c.zh).replace(SUFFIX, '')));
  const fullD = dHits.filter((d) => t.includes(tight(d[0])));
  if (!fullD.length && stems.length === 1) {
    const inside = dHits.filter((d) => d[3] === stems[0].id && !tight(d[0]).startsWith(tight(stems[0].zh).replace(SUFFIX, '')));
    inside.sort((a, b) => b[0].length - a[0].length);
    return inside.length ? twDistrict(inside[0], stems[0]) : twCounty(stems[0]);
  }
  if (!fullD.length && stems.length > 1) return { ambiguous: stems.map(twCounty) };
  if (dHits.length) {
    // full-name matches before stem matches, then the longest name
    const pool = fullD.length ? fullD : dHits;
    const longest = Math.max(...pool.map((d) => d[0].length));
    const best = pool.filter((d) => d[0].length === longest);
    if (best.length === 1) return twDistrict(best[0], byId[best[0][3]]);
    return { ambiguous: best.slice(0, 6).map((d) => twDistrict(d, byId[d[3]])) };
  }
  return null;
}

// two-letter words that are also state codes: read as a code only in capitals
const WORDS = new Set(['in', 'or', 'me', 'hi', 'ok', 'oh', 'pa', 'la', 'ma', 'id', 'de', 'al', 'co', 'mo', 'ms']);

function usState(s, city) {
  return { region: 'US', level: city ? 'city' : 'state', id: s.id, label: { zh: (city && city[2] ? city[2] + '，' : '') + s.zh, en: (city ? city[0] + ', ' : '') + s.en } };
}

export function matchUS(text, gaz) {
  const raw = String(text || '').normalize('NFKC').trim();
  const sp = norm(text);
  const t = tight(text);
  if (!t || !gaz) return null;
  if (/^\d{5}(?:-?\d{4})?$/.test(t)) return { unsupported: 'zip' };
  const byId = Object.fromEntries(gaz.states.map((s) => [s.id, s]));
  // a listed city first when the text is only that city ("Washington DC" before Washington)
  const cityHit = gaz.cities
    .slice()
    .sort((a, b) => b[0].length - a[0].length)
    .find((c) => new RegExp(`(?:^| )${norm(c[0])}(?: |$)`).test(sp) || (c[2] && t.includes(tight(c[2]))));
  // a two-letter code alone, or at the end after a comma or a space, in capitals or after a comma
  const alone = raw.match(/^([A-Za-z]{2})$/);
  const code = (alone && !WORDS.has(alone[1]) ? alone : null) || raw.match(/,\s*([A-Za-z]{2})\.?$/) || raw.match(/\s([A-Z]{2})$/);
  if (code && byId[code[1].toUpperCase()]) {
    const s = byId[code[1].toUpperCase()];
    return usState(s, cityHit && cityHit[1] === s.id ? cityHit : null);
  }
  const named = gaz.states
    .slice()
    .sort((a, b) => b.en.length - a.en.length)
    .find((s) => new RegExp(`(?:^| )${norm(s.en)}(?: |$)`).test(sp));
  const zhNamed = gaz.states.find((s) => [s.zh, ...(s.alias || [])].some((z) => t.includes(tight(z))));
  // "New York City" is the city; "Kansas City" is not in the list, so "Kansas" would win there
  if (cityHit && (!named || norm(cityHit[0]).includes(norm(named.en)) || named.id === cityHit[1])) return usState(byId[cityHit[1]], cityHit);
  if (named) return usState(named, null);
  if (zhNamed) return usState(zhNamed, null);
  if (cityHit) return usState(byId[cityHit[1]], cityHit);
  return null;
}

// The place for a region, falling back to the other country's gazetteer: someone whose help
// lines are set to Taiwan may still type "Tennessee". Returns null, a match, { ambiguous } or
// { unsupported }.
export function matchPlace(text, region, gaz) {
  const s = String(text || '').slice(0, MAX_PLACE);
  if (!s.trim() || !gaz) return null;
  const order = region === 'US' ? ['US', 'TW'] : ['TW', 'US'];
  let soft = null;
  for (const r of order) {
    const m = r === 'TW' ? matchTW(s, gaz.tw) : matchUS(s, gaz.us);
    if (m && !m.unsupported) return m;
    if (m && !soft && r === region) soft = m;
  }
  return soft;
}
