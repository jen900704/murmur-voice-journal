// The resource finder (js/resources/, data/resources/): data schema and freshness, the fixed
// order with a crisis line first for every query and for fuzzed input, the place matcher,
// 家裡不安全, and the import graph (journal and lens text never reaches the module).
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { checkResources } from '../tools/check-resources.mjs';
import { CATEGORIES, FROM, ORDER, plan, crisisRow, isStale, prefillUrl, caption, captionParts } from '../js/resources/rules.js';
import { matchPlace, matchTW, matchUS, MAX_PLACE } from '../js/resources/places.js';
import { TEXT, SCRIPTS } from '../js/resources/text.js';
import { shellFiles } from '../tools/bump-cache.mjs';
import { resourcesFor, REGIONS } from '../js/safety.js';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const j = (f) => JSON.parse(read(`data/resources/${f}`));
const data = { manifest: j('manifest.json'), tw: j('tw.json'), us: j('us.json'), counties: j('tw-counties.json') };
const gaz = { tw: j('tw-places.json'), us: j('us-places.json') };
// the day the newest entry was read (the Medicaid entry, 2026-12-09)
const BUILT = new Date('2026-12-09T00:00:00Z');
let passed = 0;
const test = (name, fn) => {
  fn();
  passed++;
  console.log('ok   ', name);
};
const ids = (p) => p.sections.flatMap((s) => s.entries.map((e) => e.id));

test('the data passes its schema, and is fresh on the day it was checked', () => {
  const r = checkResources({ today: BUILT });
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.stale, []);
  assert.ok(r.counts.entries >= 30);
  // today: schema errors fail the build; age is reported by the tool and hidden by the app
  assert.deepEqual(checkResources().errors, []);
});

test('the checker flags entries past the set age, and the app hides them', () => {
  const later = new Date('2027-08-01T00:00:00Z');
  const r = checkResources({ today: later });
  assert.ok(r.stale.length >= 30);
  assert.ok(checkResources({ today: new Date('2027-04-10T00:00:00Z') }).warnings.length >= 30);
  assert.ok(isStale('2026-11-29', later) && !isStale('2026-11-29', BUILT));
  for (const region of ['TW', 'US']) {
    const p = plan({ region, category: 'unsure', today: later, data, place: region === 'TW' ? matchTW('台北', gaz.tw) : matchUS('TN', gaz.us) });
    assert.deepEqual(ids(p), []);
    assert.deepEqual(p.local, []);
    assert.deepEqual(p.explainers, []);
    assert.ok(p.hidden > 0);
    // the crisis row does not depend on the data's age
    assert.ok(p.crisis.length >= 3 && p.crisis[0].number);
  }
  // one stale entry among fresh ones is the only one dropped
  const tw = structuredClone(data.tw);
  tw.entries.find((e) => e.id === 'tw-1957').checked = '2026-01-01';
  const p = plan({ region: 'TW', category: 'money', today: BUILT, data: { ...data, tw } });
  assert.ok(!ids(p).includes('tw-1957') && ids(p).includes('tw-nhi') && p.hidden === 1);
});

test('a schema fault is caught: an unverified phone number, a missing date, 推薦', () => {
  const broken = (change) => {
    const files = { 'manifest.json': data.manifest, 'tw.json': structuredClone(data.tw), 'us.json': data.us, 'tw-counties.json': structuredClone(data.counties), 'tw-places.json': gaz.tw, 'us-places.json': gaz.us };
    change(files);
    return checkResources({ today: BUILT, files: (f) => files[f] }).errors;
  };
  assert.ok(broken((f) => (f['tw.json'].entries.find((e) => e.id === 'tw-laf').tel = '4128518')).some((e) => /tw-laf: unverified/.test(e)));
  assert.ok(broken((f) => delete f['tw.json'].entries[0].checked).some((e) => /checked must be/.test(e)));
  assert.ok(broken((f) => (f['tw.json'].entries[0].what.zh = '我們推薦這條專線')).some((e) => /wording/.test(e)));
  assert.ok(broken((f) => (f['tw-counties.json'].counties[0].social.tel = '0227208889')).some((e) => /social is unverified/.test(e)));
  assert.ok(broken((f) => (f['tw-counties.json'].counties[0].dv.addr = '某路 1 號')).length > 0);
});

test('the fixed order: crisis, free and 24-hour, other lines, official, local; written order inside a group', () => {
  assert.deepEqual(ORDER, ['free24', 'line', 'official']);
  assert.deepEqual(data.manifest.order.slice(0, 5), ['crisis', 'free24', 'line', 'official', 'local']);
  for (const region of ['TW', 'US']) {
    const doc = region === 'TW' ? data.tw : data.us;
    const pos = Object.fromEntries(doc.entries.map((e, i) => [e.id, i]));
    for (const category of CATEGORIES) {
      const p = plan({ region, category, today: BUILT, data });
      const tiers = p.sections.map((s) => s.id);
      assert.deepEqual(tiers, ORDER.filter((t) => tiers.includes(t)), `${region} ${category}`);
      assert.ok(p.sections.length > 0, `${region} ${category} lists something`);
      for (const s of p.sections) {
        const at = s.entries.map((e) => pos[e.id]);
        assert.deepEqual(at, at.slice().sort((a, b) => a - b));
        for (const e of s.entries) {
          assert.equal(e.tier, s.id);
          assert.ok(e.cats.includes(category));
          // an unverified entry is never a phone, text or web link
          if (!e.verified) assert.ok(!e.canCall && !e.canText && !e.canLink && !e.tel && !e.url);
          assert.ok(e.source && e.checked);
        }
      }
    }
  }
  // the same query twice gives the same list: nothing is learned or shuffled
  const a = plan({ region: 'TW', category: 'care', today: BUILT, data });
  const b = plan({ region: 'TW', category: 'care', today: BUILT, data });
  assert.deepEqual(ids(a), ids(b));
  assert.deepEqual(ids(plan({ region: 'TW', category: 'unsure', today: BUILT, data })), ['tw-1925', 'tw-113', 'tw-1957', 'tw-cmhc']);
  assert.deepEqual(ids(plan({ region: 'US', category: 'unsure', today: BUILT, data })), ['us-988', 'us-samhsa', 'us-211', 'us-nami']);
});

test('不知道該找誰 lists 1957 in Taiwan and 211 in the US', () => {
  assert.ok(ids(plan({ region: 'TW', category: 'unsure', today: BUILT, data })).includes('tw-1957'));
  assert.ok(ids(plan({ region: 'US', category: 'unsure', today: BUILT, data })).includes('us-211'));
  assert.match(TEXT.zh.unsureHint.TW, /1957/);
  assert.match(TEXT.en.unsureHint.US, /211/);
});

test('a crisis line is at the top for every query', () => {
  for (const lang of ['zh-TW', 'en']) {
    for (const region of ['TW', 'US', 'other']) {
      for (const category of [null, ...CATEGORIES]) {
        for (const cost of [false, true]) {
          const p = plan({ lang, region, category, cost, today: BUILT, data });
          assert.ok(p.crisis.length >= 1, `${lang} ${region} ${category}`);
          if (region !== 'other') {
            assert.ok(p.crisis[0].number, 'the first is a phone line');
            assert.ok(p.crisis.some((r) => r.for === 'now'), 'the emergency number is in the row');
            assert.ok(p.crisis.some((r) => r.text), 'a route that needs no speaking is in the row');
            assert.equal(p.crisis[0].number, category === 'unsafe' ? (region === 'TW' ? '113' : '18007997233') : region === 'TW' ? '1925' : '988');
          } else assert.ok(p.crisis.some((r) => r.href));
        }
      }
    }
  }
  assert.deepEqual(crisisRow('zh-TW', 'TW', null).map((r) => r.number || r.href), ['1925', '113', '110', 'sms:113']);
});

test('a call pill shows the number and the name with no joining mark left over, in every language', () => {
  const es = Object.fromEntries(resourcesFor('es', 'ES').filter((r) => r.number).map((r) => [r.number, captionParts(r)]));
  assert.deepEqual([es['024'].num, es['024'].name], ['024', 'línea de atención a la conducta suicida']);
  assert.deepEqual([es['016'].num, es['016'].name], ['016', 'violencia de género']);
  assert.deepEqual([es['112'].num, es['112'].name], ['112', 'Peligro inmediato']);
  const tw = captionParts(resourcesFor('zh-TW', 'TW').find((r) => r.number === '1925'));
  assert.deepEqual([tw.num, tw.name], ['1925', '安心專線']);
  const edge = /^[\s,，、;；:：.·・\-–]|[\s,，、;；:：·・\-–]$/;
  let seen = 0;
  for (const lang of ['zh-TW', 'zh-CN', 'en', 'ja', 'es']) {
    for (const region of REGIONS) {
      for (const r of resourcesFor(lang, region)) {
        const { all, num, name } = captionParts(r);
        assert.equal(all, caption(r));
        assert.ok(all && !edge.test(all), `${lang} ${region}: caption "${all}"`);
        if (!num) continue;
        seen++;
        assert.ok(name, `${lang} ${region} ${num}: a name next to the number`);
        assert.ok(!edge.test(name), `${lang} ${region}: "${name}" keeps a joining mark`);
        assert.ok(!name.includes(num), `${lang} ${region}: "${name}" repeats the number`);
      }
    }
  }
  assert.ok(seen > 100);
});

test('a crisis line is at the top for 1,000 fuzzed strings, as place, need and region', () => {
  // a small seeded generator, so a failure can be reproduced
  let seed = 20261129;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const pool = ['臺北市', '板橋', 'Tennessee', '台', '臺', '北', '區', '市', '縣', '東', '新', '竹', ' ', ',', 'TN', 'ny', '220', '9', '​', '\u0000', '<', '>', '"', "'", '&', '%', '\\', '/', '{place}', '🙂', 'ａ', 'Ω', '\n', '想死', 'kill', 'constructor', '__proto__', 'null', 'undefined', '..', 'é', '中正', 'washington', 'in'];
  let matched = 0;
  for (let i = 0; i < 1000; i++) {
    let s = '';
    const n = Math.floor(rnd() * 12);
    for (let k = 0; k < n; k++) s += rnd() < 0.7 ? pool[Math.floor(rnd() * pool.length)] : String.fromCharCode(Math.floor(rnd() * 0xffff));
    const region = ['TW', 'US', 'other', s][Math.floor(rnd() * 4)];
    const category = rnd() < 0.2 ? s : CATEGORIES[Math.floor(rnd() * CATEGORIES.length)];
    let place;
    assert.doesNotThrow(() => (place = matchPlace(s, region, gaz)), JSON.stringify(s));
    if (place && place.id) matched++;
    const p = plan({ lang: rnd() < 0.5 ? 'en' : 'zh-TW', region, category, place: place && place.id ? place : null, cost: rnd() < 0.5, today: BUILT, data });
    assert.ok(p.crisis.length >= 1 && (p.crisis[0].number || p.crisis[0].href || p.crisis[0].label), JSON.stringify([s, region, category]));
    if (region === 'TW' || region === 'US') assert.ok(p.crisis[0].number);
    // a place never puts anything above the crisis row, and never appears in a link
    for (const e of [...p.sections.flatMap((x) => x.entries), ...p.local]) {
      assert.ok(!String(e.url || '').includes('{place}'));
      if (s.trim().length > 3) assert.ok(!String(e.url || '').includes(s.trim()));
    }
    if (place && place.label) assert.ok(typeof place.label.zh === 'string' && typeof place.label.en === 'string');
  }
  assert.ok(matched > 20, `${matched} fuzzed strings matched a place`);
});

test('places: 縣市 with 台 or 臺, districts, postal codes, English, ambiguity, US states', () => {
  const tw = (s) => matchTW(s, gaz.tw);
  const us = (s) => matchUS(s, gaz.us);
  assert.equal(tw('台北').id, 'TPE');
  assert.equal(tw('臺北市').id, 'TPE');
  assert.equal(tw('新北').id, 'NWT');
  assert.equal(tw('New Taipei').id, 'NWT');
  assert.equal(tw('taipei').id, 'TPE');
  assert.equal(tw('桃園').level, 'county');
  assert.deepEqual([tw('板橋').id, tw('板橋').district], ['NWT', '板橋區']);
  assert.deepEqual([tw('220').id, tw('220').district], ['NWT', '板橋區']);
  assert.equal(tw('高雄桃源區').id, 'KHH');
  assert.equal(tw('台南中西區').district, '中西區');
  assert.equal(tw('嘉義市').id, 'CYI');
  assert.equal(tw('嘉義縣').id, 'CYQ');
  assert.deepEqual(tw('新竹').ambiguous.map((c) => c.id), ['HSZ', 'HSQ']);
  assert.equal(tw('信義區').ambiguous.length, 2);
  assert.equal(tw('馬祖').id, 'LIE');
  assert.equal(tw('Banqiao').id, 'NWT');
  assert.equal(tw('火星'), null);
  assert.equal(tw('999'), null);
  // every county and every district name finds its own county
  for (const c of gaz.tw.counties) assert.equal(tw(c.zh).id, c.id, c.zh);
  for (const d of gaz.tw.districts) {
    const county = gaz.tw.counties.find((c) => c.id === d[3]);
    assert.equal(tw(county.zh + d[0]).id, d[3], county.zh + d[0]);
  }
  assert.equal(us('TN').id, 'TN');
  assert.equal(us('Nashville, TN').id, 'TN');
  assert.equal(us('Springfield, il').id, 'IL');
  assert.equal(us('tennessee').id, 'TN');
  assert.equal(us('West Virginia').id, 'WV');
  assert.equal(us('New York City').id, 'NY');
  assert.equal(us('Washington DC').id, 'DC');
  assert.equal(us('washington').id, 'WA');
  assert.equal(us('加州').id, 'CA');
  assert.equal(us('Baltimore').id, 'MD');
  assert.equal(us('in'), null);
  assert.equal(us('IN').id, 'IN');
  assert.deepEqual(us('37203'), { unsupported: 'zip' });
  for (const s of gaz.us.states) assert.equal(us(s.en).id, s.id, s.en);
  // the other country's gazetteer is the fallback, and a long string is cut
  assert.equal(matchPlace('Tennessee', 'TW', gaz).region, 'US');
  assert.equal(matchPlace('板橋', 'US', gaz).region, 'TW');
  assert.equal(matchPlace('x'.repeat(MAX_PLACE + 5) + '台北', 'TW', gaz), null);
});

test('the local entry point: one per county or state, unverified offices without a phone', () => {
  for (const c of gaz.tw.counties) {
    const place = matchTW(c.zh, gaz.tw);
    const p = plan({ region: 'TW', category: 'money', place, today: BUILT, data });
    assert.equal(p.local.length, 1);
    assert.equal(p.local[0].kind, 'social');
    assert.ok(p.local[0].name.zh.startsWith(c.zh) && !p.local[0].canCall && !p.local[0].tel && p.local[0].verified === false);
    const safe = plan({ region: 'TW', category: 'unsafe', place, today: BUILT, data });
    assert.equal(safe.local.length, 1);
    assert.ok(safe.local[0].kind === 'dv' && safe.local[0].canCall && /^0\d+$/.test(safe.local[0].tel));
  }
  for (const s of gaz.us.states) {
    const p = plan({ region: 'US', category: 'money', place: matchUS(s.id, gaz.us), today: BUILT, data });
    assert.equal(p.local.length, 1);
    assert.equal(p.local[0].state, s.id);
    assert.match(p.local[0].source.url, /^https:\/\/(www\.)?medicaid\.gov\//);
  }
  // a place in the other country gives no local row for this one
  assert.deepEqual(plan({ region: 'TW', category: 'money', place: matchUS('TN', gaz.us), today: BUILT, data }).local, []);
});

test('家裡不安全: phone and text lines only, no link-outs, no addresses, no explainers', () => {
  for (const region of ['TW', 'US']) {
    const place = region === 'TW' ? matchTW('台中', gaz.tw) : matchUS('CA', gaz.us);
    const p = plan({ region, category: 'unsafe', place, today: BUILT, data });
    assert.ok(p.safe);
    assert.deepEqual(p.explainers, []);
    const all = [...p.sections.flatMap((s) => s.entries), ...p.local, ...(p.audience ? p.audience.entries : [])];
    assert.ok(all.length >= 3);
    for (const e of all) {
      assert.ok(e.canCall || e.canText, e.id);
      assert.ok(!e.canLink, `${e.id} is a link-out in safe mode`);
      assert.ok(!('addr' in e) && !('address' in e));
    }
    assert.ok(!p.sections.some((s) => s.id === 'official'));
  }
  assert.deepEqual(plan({ region: 'US', category: 'unsafe', place: matchUS('CA', gaz.us), today: BUILT, data }).local, []);
  for (const k of ['zh', 'en']) {
    assert.equal(TEXT[k].safeNotes.length, 4);
    assert.match(TEXT[k].safeNotes.join(' '), /通話紀錄|call log/);
    assert.match(TEXT[k].safeNotes.join(' '), /地址|addresses/);
  }
  const view = read('js/resources/view.js');
  assert.ok(/location\.replace\(to\)/.test(view) && /history\.replaceState\(null, ''/.test(view), 'quick exit replaces the history entry');
  assert.ok(!/pushState|location\.hash\s*=|location\.assign/.test(view), 'the finder never adds a history entry');
  assert.ok(/if \(st\.cat !== 'unsafe' && st\.remember\) savePlace/.test(view));
});

test('cost matters drops self-pay entries; explainers and the audience lines are where the rule says', () => {
  const plain = plan({ region: 'TW', category: 'clinician', today: BUILT, data });
  const cost = plan({ region: 'TW', category: 'clinician', cost: true, today: BUILT, data });
  assert.ok(ids(plain).includes('tw-registry') && !ids(cost).includes('tw-registry'));
  assert.deepEqual(plain.explainers.map((x) => x.kind), ['cost', 'residential']);
  assert.deepEqual(plan({ region: 'US', category: 'housing', today: BUILT, data }).explainers.map((x) => x.kind), ['residential']);
  const twCost = data.tw.notes.cost.items.map((i) => i.zh).join('');
  assert.ok(/部分負擔/.test(twCost) && /自費/.test(twCost) && /社區心理衛生中心/.test(twCost) && /15 到 45 歲/.test(twCost) && /3 次免費/.test(twCost));
  const usCost = data.us.notes.cost.items.map((i) => i.en).join('');
  assert.ok(/sliding fee/.test(usCost) && /Medicaid/.test(usCost) && /in-network/.test(usCost) && /988 is free/.test(usCost) && /211/.test(usCost));
  for (const [doc, re] of [[data.tw, /不列出個別機構，也不排名/], [data.us, /地址不公開/]]) assert.match(doc.notes.residential.items.map((i) => i.zh).join(''), re);
  for (const category of CATEGORIES) {
    const tw = plan({ region: 'TW', category, today: BUILT, data }).audience;
    assert.deepEqual(tw.entries.map((e) => e.id), ['tw-1955', 'tw-1990']);
    assert.ok(tw.entries.every((e) => e.canCall));
    const us = plan({ region: 'US', category, today: BUILT, data }).audience;
    assert.match(us.items.map((i) => i.en).join(' '), /Uninsured.*Undocumented.*International students/s);
  }
  // audience lines are not repeated in the main list
  assert.ok(!ids(plan({ region: 'TW', category: 'money', today: BUILT, data })).includes('tw-1955'));
});

test('link-outs: a plain link by default; a prefilled one only from a template, and none ships in v1', () => {
  for (const doc of [data.tw, data.us]) for (const e of doc.entries) assert.ok(!e.prefill, `${e.id} ships a prefilled link`);
  const place = matchTW('板橋', gaz.tw);
  assert.equal(prefillUrl({ url: 'https://example.org/' }, place), null);
  assert.equal(prefillUrl({ prefill: 'https://example.org/find?q={place}' }, null), null);
  assert.equal(prefillUrl({ prefill: 'https://example.org/find?q={place}' }, place), 'https://example.org/find?q=Banqiao%20Dist.%2C%20New%20Taipei%20City');
  for (const k of ['zh', 'en']) {
    assert.match(TEXT[k].prefillNote, /地點會傳給這個網站|sends the place you typed to that site/);
    assert.match(TEXT[k].linkNote, /不會帶上你輸入的地點|does not carry the place/);
  }
  const view = read('js/resources/view.js');
  assert.ok(/rel: 'noopener noreferrer', referrerpolicy: 'no-referrer'/.test(view));
  assert.ok(view.indexOf('T().prefillNote') < view.indexOf('T().prefillOpen'), 'the notice comes before the prefilled button');
});

test('copy: both languages for every string, 列出 never 推薦, scripts for a family member and for a language', () => {
  const walk = (a, b, path) => {
    assert.equal(typeof a, typeof b, path);
    if (a && typeof a === 'object') {
      assert.deepEqual(Object.keys(a).sort(), Object.keys(b).sort(), path);
      for (const key of Object.keys(a)) walk(a[key], b[key], `${path}.${key}`);
    }
  };
  walk(TEXT.zh, TEXT.en, 'TEXT');
  const all = JSON.stringify(TEXT) + JSON.stringify(SCRIPTS) + JSON.stringify(data.tw) + JSON.stringify(data.us);
  assert.ok(!/—/.test(all), 'no em dashes');
  assert.ok(!/推薦/.test(all.replace(/不代表推薦/g, '')), '推薦 only in "listing is not a recommendation"');
  assert.ok(!/recommended|we recommend/i.test(all));
  assert.match(TEXT.zh.foot, /列出不代表推薦或背書.*請打去確認/);
  assert.match(TEXT.en.foot, /Listing is not endorsement.*Call to confirm/);
  for (const c of CATEGORIES) {
    for (const who of ['self', 'other']) assert.ok(SCRIPTS[who][c].length === 2 && SCRIPTS[who][c].every((s) => s.length > 8), `${who} ${c}`);
    assert.match(SCRIPTS.other[c][1], /family member|someone I know/);
    assert.ok(TEXT.zh.cats[c] && TEXT.en.cats[c]);
  }
  assert.deepEqual(CATEGORIES.map((c) => TEXT.zh.cats[c]), ['想找人說說話', '想找心理師或醫師', '錢和生活補助', '住的地方', '家裡不安全', '照顧家人', '酒、藥、賭', '不知道該找誰']);
  assert.match(JSON.stringify(SCRIPTS.lang.TW), /台語.*翻譯/);
  assert.match(JSON.stringify(SCRIPTS.lang.US), /Mandarin interpreter.*Taigi/);
  // scripts never diagnose or name a condition
  assert.ok(!/憂鬱症|depression|disorder|診斷/.test(JSON.stringify(SCRIPTS)));
});

test('import graph: journal, lens and voice text never reaches the resource module', () => {
  const dir = readdirSync(new URL('../js/resources/', import.meta.url)).filter((f) => f.endsWith('.js')).map((f) => `js/resources/${f}`);
  assert.deepEqual(dir.sort(), ['js/resources/places.js', 'js/resources/rules.js', 'js/resources/text.js', 'js/resources/view.js']);
  const seen = new Set();
  const queue = [...dir];
  while (queue.length) {
    const p = queue.pop();
    if (seen.has(p)) continue;
    seen.add(p);
    for (const m of read(p).matchAll(/(?:from\s+|import\s*\(\s*)['"](\.{1,2}\/[^'"]+)['"]/g)) queue.push(new URL(m[1], `file:///${p}`).pathname.slice(1));
  }
  // everything it can load: itself, the risk screen (and its character table), the icons, and
  // the language helper with its Traditional to Simplified map
  assert.deepEqual([...seen].sort(), [...dir, 'js/icons.js', 'js/langlab/zh-s2t.js', 'js/locale.js', 'js/safety.js', 'js/zh-t2s.js'].sort());
  for (const p of dir) {
    const src = read(p);
    assert.ok(!/indexedDB|\bdb\.|listEntries|listLensSessions|listNights|transcript|st\.concern|st\.answers/.test(src), `${p} reads stored words`);
    assert.ok(!/callModel|provider\.|api\.anthropic/.test(src), `${p} reaches a model`);
    assert.ok(!/(?:^|[^.\w])fetch\((?!new URL\(`\.\.\/\.\.\/data\/resources\/)/.test(src), `${p} fetches something other than its own data`);
    assert.ok(!/XMLHttpRequest|sendBeacon|WebSocket|EventSource|navigator\.geolocation/.test(src), p);
  }
  // the pure files import nothing but each other and the help lines
  assert.ok(!/^import /m.test(read('js/resources/places.js')));
  assert.deepEqual([...read('js/resources/text.js').matchAll(/^import .* from '([^']+)';$/gm)].map((m) => m[1]), ['../locale.js']);
  // what the callers hand over: where it was opened from, a fixed id, and nothing else
  assert.deepEqual(Object.keys(FROM).sort(), ['about', 'advice', 'company', 'help', 'listen', 'practical', 'today', 'unsafe']);
  // the only id that starts in safe mode is the help sheet's 家裡不安全 row
  assert.deepEqual(Object.keys(FROM).filter((k) => FROM[k] === 'unsafe'), ['unsafe']);
  const app = read('js/app.js');
  const sheet = app.match(/resourcesSheet\(\{([^}]*)\}\)/);
  assert.equal(sheet[1].trim(), 'h, getLang, close: closeSheet, from');
  for (const m of app.matchAll(/openResources\(([^)]*)\)/g)) assert.ok(/^(?:|'about'|'today'|from = 'about')$/.test(m[1].trim()), `js/app.js: openResources(${m[1]})`);
  // the help sheet and About are handed the opener itself and pass fixed ids only
  // (the help sheet also gets the opener of 好慌, its first row: a function, no text)
  assert.equal(app.match(/helpSheet\(\{([^}]*)\}\)/)[1].trim(), 'h, getLang, openResources, openCalm');
  assert.equal(app.match(/aboutHelp\(\{([^}]*)\}\)/)[1].trim(), 'h, getLang, openResources');
  const view = read('js/resources/view.js');
  for (const m of view.matchAll(/openResources\(([^)]*)\)/g)) assert.ok(/^(?:from|'unsafe')$/.test(m[1].trim()), `js/resources/view.js: openResources(${m[1]})`);
  for (const m of view.matchAll(/from: '([a-z]+)'/g)) assert.ok(Object.prototype.hasOwnProperty.call(FROM, m[1]), `js/resources/view.js: from '${m[1]}'`);
  const lens = read('js/lens-view.js');
  const calls = [...lens.matchAll(/openResources\(([^)]*)\)/g)].map((m) => m[1].trim());
  // the lens passes on a kind of help from the map (a fixed id) or opens the help sheet; the
  // line under a finished exercise ("find a place to talk") opens the finder at talking, also a fixed id
  assert.deepEqual(calls, ['kind', "'listen'"]);
  assert.ok(/if \(typeof kind === 'string' && openResources\) return openResources\(kind\);/.test(lens));
  assert.ok(/onclick: \(\) => ctx\.toHelp\(k\.id\)/.test(read('js/support-map-view.js')));
  for (const f of readdirSync(new URL('../js/paths/', import.meta.url))) for (const m of read(`js/paths/${f}`).matchAll(/ctx\.toHelp\(([^)]*)\)/g)) assert.equal(m[1].trim(), '', `js/paths/${f} passes something to the finder`);
  // an id that is not in the list opens the need list, never a need made from text
  assert.ok(/Object\.prototype\.hasOwnProperty\.call\(FROM, from\) \? FROM\[from\] : null/.test(read('js/resources/view.js')));
  // model code, sharing and the modes never load the finder
  for (const f of ['js/ai-chat.js', 'js/lens-llm.js', 'js/rag.js', 'js/donation.js', 'js/postcard.js', 'js/scene.js', 'js/search.js']) assert.ok(!/resources\//.test(read(f)), f);
});

test('the place field goes through the risk screen, and user text never reaches innerHTML', () => {
  const view = read('js/resources/view.js');
  assert.ok(view.indexOf('checkRisk(st.text)') > 0 && view.indexOf('checkRisk(st.text)') < view.indexOf('matchPlace(st.text'));
  assert.ok(/helpList\(h, getLang\(\), st\.risk\)/.test(view));
  for (const f of ['view.js', 'rules.js', 'places.js', 'text.js']) {
    const src = read(`js/resources/${f}`);
    assert.ok(!/innerHTML|insertAdjacentHTML|document\.write/.test(src), f);
    assert.ok(!/\(\?<[=!]/.test(src), `${f}: no regex lookbehind`);
  }
});

test('offline: every data file is precached by the service worker, and the whole bundle is small', () => {
  const shell = shellFiles(read('sw.js'));
  let bytes = 0;
  for (const f of ['manifest.json', ...data.manifest.files]) {
    assert.ok(shell.includes(`data/resources/${f}`), `${f} is not precached`);
    bytes += read(`data/resources/${f}`).length;
  }
  for (const f of ['js/resources/view.js', 'js/resources/rules.js', 'js/resources/places.js', 'js/resources/text.js', 'css/resources.css']) assert.ok(shell.includes(f), f);
  assert.deepEqual(readdirSync(new URL('../data/resources/', import.meta.url)).sort(), ['manifest.json', ...data.manifest.files].sort());
  assert.ok(bytes < 150000, `${bytes} characters of resource data`);
});

test('docs: PRIVACY.md and docs/data-sources.md say what is stored, the link-out notice and each source', () => {
  const privacy = read('PRIVACY.md');
  assert.ok(/murmur-resource-place/.test(privacy) && /找資源|resource finder/i.test(privacy));
  const sources = read('docs/data-sources.md');
  for (const s of data.manifest.sources) if (s.url) assert.ok(sources.includes(s.url), `docs/data-sources.md lacks ${s.id}`);
  assert.ok(/政府資料開放授權條款/.test(sources));
});

console.log(`\n${passed} passed`);
