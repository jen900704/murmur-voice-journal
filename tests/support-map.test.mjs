// The support map (js/support-map.js): its shape, what a record may hold, the drawing, and
// that nothing in it is a score. Where the data may go is checked in tests/egress.test.mjs.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as SM from '../js/support-map.js';
import { deniedAdvice } from '../js/lens-llm.js';
import { NEVER_ASK } from '../js/questions.js';
import { checkRisk } from '../js/safety.js';

const { RINGS, SHAPES, HELPS, HELP_IDS, PROMPTS, MAP_TEXT, NAME_MAX, PER_RING, MAX_NODES, cleanNode, newNode, ringFull, byHelp, layout, mapSvg, shortName, esc, MAP_SIZE } = SM;
let passed = 0;
const test = (name, fn) => {
  fn();
  passed++;
  console.log('ok   ', name);
};
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const HAN = /[一-鿿]/;
const node = (id, over = {}) => newNode({ id, name: `n${id}`, now: 1000 + Number(String(id).replace(/\D/g, '') || 0), ...over });

test('three rings, a circle for a person and a square for a place, four kinds of help', () => {
  assert.deepEqual(RINGS.map((r) => r.id), [1, 2, 3]);
  assert.deepEqual(SHAPES.map((s) => s.id), ['person', 'place']);
  assert.deepEqual(HELP_IDS, ['listen', 'practical', 'advice', 'company']);
  assert.equal(MAX_NODES, PER_RING * 3);
  const svg = mapSvg([node('a', { shape: 'person', ring: 1 }), node('b', { shape: 'place', ring: 3 })]);
  // ground + three flat bands, then one circle and one square
  assert.equal((svg.match(/<circle /g) || []).length, 3 + 1);
  assert.equal((svg.match(/<rect /g) || []).length, 1 + 1);
  assert.ok(!/gradient|filter|opacity|stroke-dasharray|rotate\(/.test(svg), 'flat');
});

test('a record keeps a nickname, a shape, a ring and kinds of help, and nothing else', () => {
  const n = cleanNode({ id: 'x', createdAt: 5, name: '  阿哲\n ', shape: 'place', ring: 3, helps: ['listen', 'listen', 'money', 4], mutual: true, heavy: 'yes', phone: '0912', address: 'somewhere', health: 'x', score: 9 });
  assert.deepEqual(n, { id: 'x', createdAt: 5, shape: 'place', name: '阿哲', ring: 3, helps: ['listen'], mutual: true, heavy: false });
  assert.equal(cleanNode({ id: 'x', createdAt: 5, name: 'a'.repeat(99) }).name.length, NAME_MAX);
  assert.equal(cleanNode({ id: 'x', createdAt: 5, name: 'a', ring: 7 }).ring, 2);
  assert.equal(cleanNode({ id: 'x', createdAt: 5, name: 'a', shape: 'pet' }).shape, 'person');
  for (const bad of [null, [], 'x', { id: 'x', createdAt: 5, name: '   ' }, { id: '', createdAt: 5, name: 'a' }, { id: 'x', name: 'a' }, { id: 'x', createdAt: 9e15, name: 'a' }]) assert.equal(cleanNode(bad), null);
  // no field for health, phone numbers, addresses or family history (no genogram)
  assert.deepEqual(Object.keys(n).sort(), ['createdAt', 'heavy', 'helps', 'id', 'mutual', 'name', 'ring', 'shape']);
});

test('no score is ever computed: no number comes out of the module, and nothing adds the map up', () => {
  const nodes = [node('1', { ring: 1, helps: ['listen', 'company'] }), node('2', { ring: 2, helps: [] }), node('3', { ring: 3, shape: 'place', helps: ['advice'], heavy: true })];
  for (const [name, fn] of Object.entries(SM)) {
    if (typeof fn !== 'function') continue;
    assert.ok(!/score|total|count|rate|sum|index|level|percent/i.test(name), `export ${name}`);
  }
  const rows = byHelp(nodes);
  assert.deepEqual(Object.keys(rows), HELP_IDS);
  for (const k of HELP_IDS) for (const r of rows[k]) assert.deepEqual(Object.keys(r).sort(), ['id', 'name', 'shape']);
  assert.deepEqual(rows.practical, [], 'an empty kind is an empty list, not a zero');
  const walk = (v) => {
    if (typeof v === 'number') assert.fail('a number came out of byHelp');
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  walk(rows);
  // the source: no reducing, averaging or labelling of the map, and no questionnaire
  const src = (read('js/support-map.js') + read('js/support-map-view.js')).replace(/\/\/.*$/gm, '').replace(/aboutBody:.*$/gm, '');
  assert.ok(!/\.reduce\(|Math\.(?:round|floor)\([^)]*\.length|\bMSPSS\b|低支持|支持度|support (?:score|level)|low support|percentile|分數[^，。]*高|genogram|家系圖/i.test(src));
  // the picture carries names and shapes only: no digit is drawn as text
  const svg = mapSvg(nodes.map((n, i) => ({ ...n, name: ['阿哲', '小安', '圖書館'][i] })));
  for (const m of svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)) assert.ok(!/\d/.test(m[1]), m[1]);
  // every string of the screen: no number, no deficit word
  for (const lang of ['zh', 'en']) {
    for (const [k, v] of Object.entries(MAP_TEXT[lang])) {
      const text = typeof v === 'function' ? v('x') : v;
      if (k === 'aboutBody') continue; // names its sources, with their years
      assert.ok(!/\d|不足|缺乏|孤立|deficit|lacking|isolated|low support/i.test(text), `${lang}.${k}: ${text}`);
    }
  }
});

test('layout: evenly around each ring, inside the picture, the same every time', () => {
  const nodes = [];
  for (const ring of [1, 2, 3]) for (let i = 0; i < PER_RING; i++) nodes.push(node(`${ring}${i}`, { ring }));
  const at = layout(nodes);
  assert.equal(at.length, MAX_NODES);
  assert.deepEqual(at, layout(nodes));
  const c = MAP_SIZE / 2;
  const dist = at.map((p) => Math.hypot(p.x - c, p.y - c));
  for (const [i, p] of at.entries()) {
    assert.ok(p.x > 14 && p.x < MAP_SIZE - 14 && p.y > 14 && p.y < MAP_SIZE - 14);
    // closest is nearest the middle
    assert.ok(Math.abs(dist[i] - [0, 73, 121, 169][p.node.ring]) < 0.2);
  }
  // marks on one ring do not sit on top of each other
  for (const ring of [1, 2, 3]) {
    const pts = at.filter((p) => p.node.ring === ring);
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) assert.ok(Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y) > 30, `ring ${ring}`);
  }
  assert.ok(ringFull(nodes, 1) && !ringFull(nodes.filter((n) => n.ring !== 2), 2));
  assert.ok(!ringFull(nodes.filter((n, i) => i !== 0), 1) && ringFull(nodes, 1, 'nope') && !ringFull(nodes, 1, '10'));
  // a ninth record on a ring is not drawn over the others
  assert.equal(layout([...nodes, node('extra', { ring: 1 })]).length, MAX_NODES);
});

test('names are escaped in the picture, shortened only there, and can be left off a saved picture', () => {
  const evil = newNode({ id: 'e', name: '<script>"&\'x', now: 5 });
  const svg = mapSvg([evil], { title: 'a "map" <here>' });
  assert.ok(!/<script>/.test(svg) && svg.includes('&lt;script&gt;'));
  assert.ok(svg.includes('aria-label="a &quot;map&quot; &lt;here&gt;"'));
  assert.equal(esc(`<a href="x" onclick='y'>&`), '&lt;a href=&quot;x&quot; onclick=&#39;y&#39;&gt;&amp;');
  assert.equal(shortName('學校諮商中心'), '學校諮商…');
  assert.equal(shortName('阿哲'), '阿哲');
  assert.equal(shortName('Campus counseling'), 'Campus c…');
  const hidden = mapSvg([newNode({ id: 'h', name: '阿哲', now: 5 })], { hide: () => true });
  assert.ok(!hidden.includes('阿哲') && /<circle [^>]*r="13"/.test(hidden), 'the mark stays, the name does not');
  // the saved picture uses the stricter reading of the risk screen for that
  const view = read('js/support-map-view.js');
  assert.ok(/hide: \(name\) => holdsBack\(name\)/.test(view));
  assert.ok(/ctx\.guard\(name, write\)/.test(view), 'a nickname goes through the risk pause before it is saved');
  assert.ok(/svgToPng/.test(view) && /import\('\.\/langlab\/share\.js'\)/.test(view), 'the PNG route is the one in js/langlab/share.js');
});

test('prompts are gentle: one question each, both languages, nothing on the never-ask list, each answered by a person or a place', () => {
  assert.ok(PROMPTS.length >= 6);
  assert.equal(new Set(PROMPTS.map((p) => p.id)).size, PROMPTS.length);
  for (const p of PROMPTS) {
    assert.ok(/？$/.test(p.zh) && /\?$/.test(p.en) && HAN.test(p.zh) && !HAN.test(p.en), p.id);
    assert.ok(['person', 'place'].includes(p.shape));
    if (p.help) assert.ok(HELP_IDS.includes(p.help));
    for (const t of [p.zh, p.en]) {
      assert.ok(!NEVER_ASK.test(t) && !deniedAdvice(t) && !checkRisk(t).mentions.length && !/[—–]/.test(t), t);
      // not asked directly: safety at home, substance use, health, religion
      assert.ok(!/家暴|安全嗎|喝酒|藥|賭|疾病|生病|宗教|上帝|教會|safe at home|drink|drug|gambl|illness|religio|church|god\b/i.test(t), t);
    }
  }
});

test('wording: never an assessment, gaps are "nobody here yet", both languages have the same strings', () => {
  assert.deepEqual(Object.keys(MAP_TEXT.zh).sort(), Object.keys(MAP_TEXT.en).sort());
  for (const lang of ['zh', 'en']) {
    const all = Object.values(MAP_TEXT[lang]).map((v) => (typeof v === 'function' ? v('x') : v)).join('\n') + [...RINGS, ...SHAPES, ...HELPS].map((x) => x[lang] + (x.rowZh ? x.rowZh + x.rowEn : '')).join('\n');
    assert.ok(!/評估|篩檢|個案|量表分|assessment|intake|screening|[—–]/i.test(all), lang);
    if (lang === 'en') assert.ok(!HAN.test(Object.values(MAP_TEXT.en).map((v) => (typeof v === 'function' ? v('x') : v)).join('')));
  }
  assert.ok(MAP_TEXT.zh.nobody.startsWith('這裡還沒有人') && MAP_TEXT.en.nobody.startsWith('Nobody here yet'));
  assert.ok(/沒有加密/.test(MAP_TEXT.zh.backupNote) && /not encrypted/.test(MAP_TEXT.en.backupNote));
  assert.ok(/暱稱/.test(MAP_TEXT.zh.nameHint) && /nickname/i.test(MAP_TEXT.en.nameHint));
});

console.log(`\n${passed} passed`);
