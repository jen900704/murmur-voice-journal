// 五詞心籤 / the five-word card: the rule from words to a card, the drawing, and every sentence
// of the text bank in every language.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { setFetcher, loadLexicons, themesFor, offerWords } from '../js/inspire/words.js';
import { cardSpec, cardText, loadBank, faceKey, textKey, nameTags, THEME_IDS, WORDS } from '../js/oracle/card.js';
import { faceSvg, artSvg, backSvg, shareSvg, compose, frameOf, colophonText, turn, MOTIF_NAMES, HERO_NAMES, TIMES, HORIZONS, FRAMES, LINE_EMS, PLATE_H, wrapLine, ems } from '../js/oracle/art.js';
import { cleanSavedCards, mergeSavedCards, MAX_SAVED_CARDS } from '../js/oracle/entry.js';
import { checkRisk } from '../js/safety.js';
import { toSimplified } from '../js/zh-t2s.js';

const root = new URL('../', import.meta.url);
setFetcher((p) => readFile(new URL(p.replace(/^\.\//, ''), root), 'utf8').then(JSON.parse));
await loadLexicons(['zh', 'en', 'ja', 'es']);
const themes = JSON.parse(await readFile(new URL('data/ideas/themes.json', root), 'utf8')).themes.map((t) => t.id);

// ----- the tables cover every theme the word lists know -----
assert.deepEqual([...THEME_IDS].sort(), [...themes].sort(), 'every theme of data/ideas/themes.json has a motif');
assert.ok(MOTIF_NAMES.length >= 16 && HERO_NAMES.length === 16, 'at least sixteen motifs, sixteen of them with words');

// ----- the same words give the same card; another seed gives another -----
const spec = (words, seed = 0, lang = 'zh-TW') => cardSpec(words, { read: themesFor(words, lang), seed });
const five = ['海', '貓', '雨', '麵包', '火車'];
assert.deepEqual(spec(five), spec(five), 'the same five words in the same order give the same card');
assert.notEqual(faceKey(spec(five)), faceKey(spec([...five].reverse())), 'the order of the words matters');
{
  const seen = new Set();
  for (let s = 0; s < 6; s++) seen.add(faceKey(spec(five, s)) + '|' + textKey(spec(five, s)));
  assert.equal(seen.size, 6, 'six cards in a row for the same words are six different cards');
  assert.notEqual(spec(five, 0).hero, spec(five, 1).hero, 'another card changes the motif');
}
// what the words mean shows in the picture
assert.equal(spec(['星星', '海', '月亮', '朋友', '風']).time, 'night', 'a night word first gives a night sky');
assert.equal(spec(['星星', '海', '月亮', '朋友', '風']).horizon, 'water', 'a sea word second gives water');
assert.equal(spec(['星星', '海', '月亮', '朋友', '風']).hero, 'moon', 'the third word is the motif');
assert.equal(spec(['星星', '海', '月亮', '朋友', '風']).comp, 'mumu', 'a word about company brings Mumu');
assert.equal(spec(['sun', 'home', 'cat', 'tea', 'book'], 0, 'en').hero, 'cat');
// a boat always has water under it, or stands in the arch
for (let i = 0; i < 400; i++) {
  const sp = spec(offerWords(['zh-TW', 'en', 'ja', 'es'][i % 4], 5, `boat${i}`), i % 5, ['zh-TW', 'en', 'ja', 'es'][i % 4]);
  if (sp.hero === 'boat') assert.ok(sp.horizon === 'water' || sp.horizon === 'arch', 'a boat has water under it');
  assert.ok(sp.comp !== sp.hero && TIMES.includes(sp.time) && HORIZONS.includes(sp.horizon) && FRAMES.includes(sp.frame) && HERO_NAMES.includes(sp.hero));
  assert.ok(sp.no >= 1 && sp.no <= 365);
}
// without the word lists (they did not load) a card is still made, from the characters alone
{
  const a = cardSpec(five, { read: null });
  assert.deepEqual(a, cardSpec(five, { read: null }));
  assert.ok(HERO_NAMES.includes(a.hero));
  const odd = cardSpec(['qwrtp', 'zzz', '%%', 'ß', 'ok'], { read: null });
  assert.ok(HERO_NAMES.includes(odd.hero) && odd.words.length === WORDS);
}

// ----- fifty random sets: at least 45 different faces and 45 different texts, in each language -----
const distinct = {};
for (const lang of ['zh-TW', 'en', 'ja', 'es']) {
  const faces = new Set();
  const texts = new Set();
  const pictures = new Set();
  for (let i = 0; i < 50; i++) {
    const words = offerWords(lang, 5, `set-${lang}-${i}`);
    assert.equal(words.length, 5);
    const sp = spec(words, 0, lang);
    faces.add(faceKey(sp));
    texts.add(textKey(sp));
    pictures.add([sp.time, sp.horizon, sp.hero, sp.comp, sp.frame].join('/'));
  }
  distinct[lang] = [faces.size, texts.size, pictures.size];
  assert.ok(faces.size >= 45, `${lang}: ${faces.size} distinct faces in 50`);
  assert.ok(texts.size >= 45, `${lang}: ${texts.size} distinct texts in 50`);
  assert.ok(pictures.size >= 45, `${lang}: ${pictures.size} distinct pictures (number aside) in 50`);
}

// ----- the text bank: sizes, shape and what it must never say -----
// Statements about what will happen, luck or fate; ranks; cheer that waves the weight away;
// diagnosis; and things a small step must never ask for.
export const BANNED = {
  zh: /你會|你將|將會|一定會|很快就|即將|遲早|好消息|好運|幸運|運勢|運氣|註定|命運|命中|天意|緣分|預言|預兆|吉|凶|籤王|上上|下下|答案正在路上|在路上了|就要來了|一切都會|都會好|會好起來|會變好|會過去的|開心一點|別想太多|不要想太多|想開一點|加油|正能量|你好棒|很棒|最棒|診斷|症狀|憂鬱症|焦慮症|躁鬱|病|[—–]/,
  en: /\bwill\b|'ll\b|\bwon't\b|\bshall\b|going to\b|\bsoon\b|on its way|is coming|are coming|destin|\bfate\b|meant to be|\bluck|fortune|\bomen\b|the universe|good news|everything is fine|everything happens|cheer up|stay positive|good vibes|just be happy|look on the bright side|you've got this|proud of you|amazing|awesome|diagnos|symptom|disorder|depress|anxiety|[—–]/i,
  ja: /でしょう。|きっと|必ず|もうすぐ|まもなく|いずれ|運命|運勢|幸運|吉|凶|予言|訪れ|やってきます|やってくる|うまくいきます|よくなります|良くなります|大丈夫になります|頑張って|がんばって|ポジティブ|元気を出して|前向きに|すごい|えらい|診断|症状|うつ病|不安症|病気|[—–]/,
  es: /\w+[aei]r[áé]s?\b|\w+[aei]remos\b|\bpronto\b|\bdestin|\bsuerte\b|\bfortuna\b|\bpresagio\b|el universo|buenas noticias|está en camino|está por llegar|todo va a|vas a\b|va a (?:salir|pasar|llegar|mejorar)|¡ánimo|sé positiv|piensa en positivo|mira el lado bueno|tú puedes|orgullos|increíble|diagn|síntoma|trastorno|depresi|ansiedad|[—–]/i,
};
// a small step is safe for anyone: no food rules, no alcohol, no hard exercise, no spending
const UNSAFE_STEP = {
  zh: /酒|啤酒|禁食|斷食|節食|少吃|不吃|減肥|熱量|跑步|衝刺|伏地挺身|重訓|冷水澡|冰水|買|花錢|下單|藥|熬夜/,
  en: /alcohol|beer|wine|\bfast(?:ing)?\b|diet|skip (?:a )?meal|calorie|weight|\brun\b|sprint|push-?ups?|workout|cold shower|ice bath|\bbuy\b|purchase|spend|order|pill|medic|stay up/i,
  ja: /酒|ビール|断食|ダイエット|食事を抜|カロリー|体重|走る|ランニング|腕立て|筋トレ|冷水シャワー|買う|買い|購入|注文|薬|夜ふかし/,
  es: /alcohol|cerveza|vino\b|ayun|dieta|saltarte|calor[ií]as|\bpeso\b|corr[ea]r?\b|flexiones|entrenamiento|ducha fr[ií]a|compra|gasta|pide\b|pastilla|medic|trasnoch/i,
};
const sizes = {};
const fails = [];
const count = (s) => [...s].length;
for (const lang of ['zh', 'en', 'ja', 'es']) {
  const bank = await loadBank(lang);
  assert.deepEqual(Object.keys(bank.motifs), HERO_NAMES, `${lang}: one entry for each motif, in the same order`);
  const all = { n: [], l: [], r: [], s: [] };
  for (const [id, m] of Object.entries(bank.motifs)) {
    assert.ok(m.a && m.n.length >= 4 && m.n.length <= 8 && m.l.length === 4 && m.r.length === 4 && m.s.length === 5, `${lang} ${id}: four names or more, four lines and readings, five steps`);
    for (const k of Object.keys(all)) all[k].push(...m[k].map((text) => ({ id, text })));
  }
  sizes[lang] = { names: all.n.length, lines: all.l.length, readings: all.r.length, steps: all.s.length };
  assert.ok(all.n.length >= 60 && all.l.length >= 60 && all.r.length >= 60 && all.s.length >= 80, `${lang}: at least 60 names, 60 lines, 60 readings and 80 steps`);
  for (const k of Object.keys(all)) assert.equal(new Set(all[k].map((x) => x.text)).size, all[k].length, `${lang}: no ${k} is used twice`);
  const every = [...all.n, ...all.l, ...all.r, ...all.s, ...bank.echo.map((text) => ({ id: 'echo', text })), { id: 'echo', text: bank.echoNew }];
  for (const { id, text } of every) {
    const hit = text.match(BANNED[lang]);
    if (hit) fails.push(`${lang} ${id}: "${text}" must not say "${hit[0]}"`);
    if (checkRisk(text).risk) fails.push(`${lang} ${id}: "${text}" does not pass the safety check`);
    assert.ok(!/\s{2,}|^\s|\s$/.test(text), `${lang} ${id}: no stray spaces in "${text}"`);
  }
  for (const { id, text } of all.s) {
    const hit = text.match(UNSAFE_STEP[lang]);
    if (hit) fails.push(`${lang} ${id}: the step "${text}" must not ask for "${hit[0]}"`);
  }
  for (const t of [...bank.echo, bank.echoNew]) assert.ok(t.includes('{w}') && t.includes('{m}'), `${lang}: the echo names the word and the motif`);
  // shapes: a name is short, a line is one sentence, a reading is a few short sentences
  const wide = lang === 'zh' || lang === 'ja';
  for (const { id, text } of all.n) {
    if (lang === 'zh') assert.ok(count(text) >= 3 && count(text) <= 5, `zh ${id}: the name "${text}" has 3 to 5 characters`);
    else assert.ok(ems(text) <= 13.5, `${lang} ${id}: the name "${text}" fits the plate`);
    assert.ok(!/[。.!！?？,，]/.test(text), `${lang} ${id}: a name has no punctuation`);
  }
  for (const { id, text } of all.l) {
    if (lang === 'zh') assert.ok(count(text) >= 10 && count(text) <= 22, `zh ${id}: the line "${text}" has ${count(text)} characters`);
    assert.ok(wrapLine(text, LINE_EMS).length <= 3, `${lang} ${id}: the line "${text}" fits three rows of the plate`);
    assert.ok(/[。.]$/.test(text), `${lang} ${id}: the line ends as a sentence`);
  }
  for (const { id, text } of all.r) {
    if (lang === 'zh') assert.ok(count(text) >= 40 && count(text) <= 70, `zh ${id}: the reading has ${count(text)} characters`);
    else assert.ok(count(text) <= (wide ? 135 : 250), `${lang} ${id}: the reading has ${count(text)} characters`);
  }
  for (const { id, text } of all.s) assert.ok(count(text) <= (wide ? 44 : 100), `${lang} ${id}: the step "${text}" is one short action`);
}
assert.deepEqual(fails, [], 'every sentence of the bank keeps the rules');
// Simplified Chinese reads the zh bank through the character map: the banned list holds there too
{
  const bank = await loadBank('zh');
  for (const m of Object.values(bank.motifs)) for (const text of [...m.n, ...m.l, ...m.r, ...m.s]) assert.ok(!toSimplified(text).match(/你会|将会|运势|预言|好运|命运|[—–]/), `zh-CN: "${text}"`);
}

// ----- the words on a card -----
{
  const bank = await loadBank('zh');
  const sp = spec(five);
  const t = cardText(sp, bank);
  assert.ok(t.name && t.line && t.reading && t.step && t.echo === '', 'a card has a name, a line, a reading and a step; no echo unless a word is given');
  const q = cardText(sp, bank, { quote: '雨', marks: ['「', '」'] });
  assert.ok(q.echo.includes('「雨」') && q.echo.includes(bank.motifs[sp.hero].a), 'the echo says which word became which motif');
  assert.ok(!q.reading.includes('雨') || bank.motifs[sp.hero].r.includes(q.reading), "the reading itself is fixed text, never built around the person's word");
}

// ----- the drawing -----
for (const hero of MOTIF_NAMES) {
  for (const time of TIMES) {
    for (const horizon of HORIZONS) {
      const sp = { time, horizon, hero, comp: MOTIF_NAMES[(MOTIF_NAMES.indexOf(hero) + 5) % MOTIF_NAMES.length], frame: FRAMES[(hero.length + time.length) % FRAMES.length], v: hero.length * 7 + time.length, no: 7, dots: [0, 1, 2, 3, 4] };
      const art = artSvg(sp);
      assert.ok(/<path /.test(art) && !/<text|gradient|filter|opacity|rotate|NaN|undefined/.test(art), `${hero}/${time}/${horizon}: a flat picture with no words in it`);
      const face = faceSvg(sp, { name: '夜裡的燈', line: '不用照亮整條路，看清腳下一步就夠了。', seal: '心籤', label: 'x', date: '12.09', words: ['海', '貓', '雨', '麵包', '火車'] });
      assert.ok(!/gradient|filter|opacity|NaN|undefined/.test(face) && face.includes('No. 007'), `${hero}/${time}/${horizon}: the whole card`);
    }
  }
}
assert.ok(faceSvg({ time: 'day', horizon: 'hill', hero: 'cat', comp: 'mumu', frame: 'marks', no: 1 }, { name: 'a', line: '', seal: '' }).includes('#E36B50'), 'Mumu keeps her cheeks');
// user text never reaches the drawing unescaped
assert.ok(!faceSvg({ time: 'day', horizon: 'hill', hero: 'cat', frame: 'marks', no: 1 }, { name: '<script>', line: '"><b>', seal: '<>' , label: '"x' }).match(/<script>|<b>|"x"/), 'text is escaped');
assert.ok(!/<text/.test(backSvg()), 'the back is the same for every card and carries no words');
{
  const sp = spec(five);
  const bank = await loadBank('en');
  const t = cardText(sp, bank, { quote: 'rain' });
  for (const tall of [true, false]) {
    const svg = shareSvg(sp, { name: t.name, line: t.line, seal: '' }, { tall, reading: t.reading, stepLabel: 'A small step today', step: t.step, footer: 'Murmur', note: 'An idea, not a prediction.' });
    assert.ok(svg.includes(`height="${tall ? 1920 : 1440}"`) && svg.includes('width="1080"'), 'the picture to share is 1080 wide');
    assert.ok(!svg.includes('rain”') && !svg.includes(t.echo), "the person's own word is not drawn on the picture to share");
  }
}


// ----- the scene: every motif stands on, hangs from or grows out of something -----
{
  const comps = [null, 'mumu', ...MOTIF_NAMES];
  let scenes = 0;
  const stages = new Set();
  for (const hero of MOTIF_NAMES) for (const time of TIMES) for (const horizon of HORIZONS) for (let v = 0; v < 96; v++) {
    const spec = { time, horizon, hero, comp: comps[(v * 5 + hero.length) % comps.length], v, accent: v % 4 };
    const L = compose(spec);
    scenes++;
    stages.add(`${L.stage}/${L.via || ''}/${L.eave ? 'e' : ''}/${L.kind}`);
    const where = `${hero}/${time}/${horizon}/v${v}`;
    const has = (t) => L.tags.includes(t);
    // the same spec, resolved, composes to the same scene (a card is rebuilt from its spec)
    assert.deepEqual(compose({ ...spec, horizon: L.horizon, comp: L.comp }).tags, L.tags, `${where}: composing is stable`);
    if (hero === 'kite') assert.ok(L.stage === 'kite' && L.horizon !== 'arch' && !L.walled && has('string'), `${where}: a kite flies in open sky on a string`);
    // Nothing is ever hung from a post, a crossbar, a hook on a pole or a long cord. A lantern
    // hangs by a short cord from a house's eave or a leafy branch, or is set down on a sill; a
    // key lies on a sill or a table.
    assert.ok(L.via === null || L.via === 'eave' || L.via === 'branch', `${where}: nothing hangs from a post (${L.via})`);
    assert.ok(!has('post') && !has('hook'), `${where}: no post and no hook in the picture`);
    if (hero === 'key') assert.ok(L.stage === 'sill' && L.via === null && has('table'), `${where}: a key lies on a sill`);
    if (hero === 'lantern') assert.ok((L.stage === 'hang' && (has('eave') || has('branch'))) || L.stage === 'sill', `${where}: a lantern hangs from an eave or a branch, or stands on a sill`);
    if (L.via) assert.equal(hero, 'lantern', `${where}: only a lantern hangs`);
    if (L.via && v < 24) {
      // the cord the lantern hangs by is the last line before it, and it is 16px long at most
      const cord = artSvg(spec).match(/<path d="M[\d.]+ ([\d.]+)V([\d.]+)" fill="none" stroke="#[0-9A-F]{6}"\/><\/g><g transform="translate\([^)]*\) scale\(0\.8\)"/);
      assert.ok(cord && Number(cord[2]) - Number(cord[1]) > 0 && Number(cord[2]) - Number(cord[1]) <= 16, `${where}: the lantern's cord is short`);
    }
    if (hero === 'bird') assert.ok(L.stage === 'branch' && has('branch'), `${where}: the bird is on a branch`);
    if (hero === 'bridge') assert.ok(has('water') && (has('river') || L.kind === 'water'), `${where}: a bridge is over water`);
    if (hero === 'boat') assert.ok(L.kind === 'water', `${where}: a boat is on water`);
    if (hero === 'cat') assert.ok(L.stage === 'sill' || L.stage === 'step', `${where}: the cat sits on a sill or a step`);
    if (hero === 'teacup') assert.ok(L.stage === 'sill' && has('sill'), `${where}: the cup is on a sill`);
    if (hero === 'window') assert.ok(has('window') && has('wall'), `${where}: a window is in a wall`);
    if (hero === 'door') assert.ok(has('home') && has('path'), `${where}: a door is in a house with a path`);
    // what has to stand on dry land has it, even by the sea
    if (L.kind === 'water' && ['ground', 'lean', 'house', 'stairs', 'step'].includes(L.stage)) assert.ok(L.need && L.lnd.dry(147), `${where}: there is land to stand on`);
    // a companion is only there when it can be: cups and mirrors on a sill, a kite in open sky, a boat on open water
    if (['teacup', 'mirror', 'compass', 'key'].includes(L.comp)) assert.equal(L.compWhere, 'table', `${where}: ${L.comp} is on a sill or a table`);
    if (L.comp === 'kite') assert.ok(!L.walled && !L.eave, `${where}: a small kite needs open sky`);
    if (L.comp === 'boat') assert.ok(L.kind === 'water' && !L.need, `${where}: a small boat needs open water`);
    assert.ok(L.comp === null || L.comp === 'mumu' || (MOTIF_NAMES.includes(L.comp) && !['window', 'door', 'stairs', 'bridge', 'mountain', 'river'].includes(L.comp)), `${where}: the companion ${L.comp} can be set down`);
    assert.ok(L.comp !== hero);
    // night: never the ivory canopy; the frame follows the time of day
    assert.equal(L.frame, frameOf(time), `${where}: the frame follows the time of day`);
    if (time === 'night') {
      assert.equal(compose({ ...spec, frame: 'scallop' }).frame, 'stars', `${where}: no scalloped canopy at night`);
      // on an open night sky nothing that faces the sky is outlined in ink: the land's line is hill green
      if (v < 6 && !L.walled && L.stage !== 'facade') assert.ok(!/<path d="M-10 [\d.]+[CH][^"]*" fill="none" stroke="#252B28"\/>/.test(artSvg(spec)), `${where}: the night horizon is not drawn in ink`);
    }
  }
  assert.ok(stages.size >= 40, `the scenes vary: ${stages.size} kinds of setting`);
  assert.deepEqual([frameOf('dawn'), frameOf('day'), frameOf('dusk'), frameOf('night')], ['scallop', 'brackets', 'hairline', 'stars']);
  // each land has several silhouettes
  for (const horizon of HORIZONS) {
    const shapes = new Set();
    for (let v = 0; v < 48; v++) shapes.add(artSvg({ time: 'day', horizon, hero: 'sprout', comp: null, v }).replace(/id="oc\d+"|#oc\d+/g, ''));
    assert.ok(shapes.size >= (horizon === 'arch' ? 4 : 6), `${horizon}: ${shapes.size} different pictures for one motif`);
  }
  // the leaning umbrella is drawn where it leans: its points are moved, nothing is rotated
  assert.equal(turn('M0 0 L10 0', 90, 0, 0), 'M0 0L0 10');
  assert.equal(PLATE_H, 292);
  // the drawing has no post, gallows-like arm or hook at all
  assert.ok(!/postSvg|'post'|'apex'|crossbar/.test(await readFile(new URL('js/oracle/art.js', root), 'utf8')), 'art.js draws no post');
  var sceneCount = scenes;
  var stageCount = stages.size;
}

// ----- the title plate -----
{
  const face = faceSvg({ time: 'day', horizon: 'hill', hero: 'cat', comp: null, v: 1, no: 12, dots: [0, 1, 2, 3, 4] }, { name: '曬太陽的貓', line: '找到一塊有太陽的地方，就先待著。', seal: '心籤', date: '12.09', words: ['星星', '海', '月亮', '朋友', '風'] });
  assert.ok(/class="oc-name"[^>]*font-size="22"[^>]*letter-spacing="3.52"/.test(face), 'the name is 22px, set .16em apart');
  assert.ok(/class="oc-line"[^>]*font-size="13" fill="#626B64"/.test(face), 'the line is 13px muted');
  assert.equal((face.match(/<circle cx="\d+" cy="415" r="3" fill="#[0-9A-F]{6}" stroke="#252B28" stroke-width="1"\/>/g) || []).length, 5, 'five 6px dots, each with a 1px ink ring');
  assert.deepEqual((face.match(/<circle cx="(\d+)" cy="415"/g) || []).map((x) => Number(x.match(/cx="(\d+)"/)[1])), [25, 37, 49, 61, 73], 'the dots are 6px apart');
  assert.ok(/class="oc-colophon"[^>]*font-size="9"[^>]*fill="#626B64">星星 · 海 · 月亮 · 朋友 · 風</.test(face), 'the colophon lists the five words in 9px muted type');
  assert.ok(/class="oc-date"[^>]*font-weight="800" font-size="10"[^>]*>12\.09</.test(face), 'the date sits in the header in 10px Bricolage 800');
  const bare = faceSvg({ time: 'day', horizon: 'hill', hero: 'cat', v: 1, no: 12 }, { name: 'a', line: 'b' });
  assert.ok(!bare.includes('oc-colophon') && !bare.includes('oc-date'), 'no words and no date unless they are given');
  assert.ok(ems(colophonText(['a very long word indeed', 'another long one here', 'third', 'fourth word', 'fifth'])) * 1.08 <= 24, 'a long colophon is shortened to one row');
  assert.ok(!faceSvg({ time: 'day', horizon: 'hill', hero: 'cat', v: 1, no: 1 }, { name: 'a', words: ['<b>', '"x'] }).match(/<b>|"x"/), 'the colophon is escaped');
}

// ----- the name and the picture agree -----
// Every place, thing, weather or time of day that a name mentions has to be in the picture.
// The list below is this test's own (it does not use the one the card chooses by): a pattern,
// and the tags of which the picture must carry at least one. A tag of null is something that
// is never drawn, so a name that mentions it always fails.
const SAYS = {
  zh: [[/窗/, 'window'], [/簷/, 'eave'], [/枝/, 'branch'], [/橋/, 'bridge'], [/河|溪/, 'river'], [/山/, 'mountain'], [/階/, 'steps'], [/石/, 'stone steps'], [/岸/, 'shore'], [/海/, 'sea'], [/水/, 'water'], [/路/, 'path'], [/門/, 'door'], [/家|屋/, 'home'], [/桌/, 'table'], [/枕|口袋|巢|床|遠方|樹/, null],
    [/月/, 'moon'], [/星/, 'stars'], [/霧/, 'mist'], [/雨/, 'rain'], [/太陽|向陽|日出|夕陽/, 'sun'], [/晨|早起|日出/, 'dawn'], [/白天|午後|晴天/, 'day'], [/黃昏|傍晚|晚霞|夕陽/, 'dusk'], [/夜|睡前|星空|月下|月光/, 'night'], [/亮著|留燈/, 'lit'], [/睡著/, 'asleep'], [/半開/, 'open'], [/掛|鉤|柱/, null],
    [/船/, 'boat'], [/鑰匙/, 'key'], [/鳥/, 'bird'], [/燈/, 'lantern lit'], [/芽/, 'sprout'], [/茶/, 'teacup'], [/風箏/, 'kite'], [/傘/, 'umbrella'], [/貓/, 'cat']],
  'zh-CN': [[/窗/, 'window'], [/檐/, 'eave'], [/枝/, 'branch'], [/桥/, 'bridge'], [/河|溪/, 'river'], [/山/, 'mountain'], [/阶/, 'steps'], [/石/, 'stone steps'], [/岸/, 'shore'], [/海/, 'sea'], [/水/, 'water'], [/路/, 'path'], [/门/, 'door'], [/家|屋/, 'home'], [/桌/, 'table'], [/枕|口袋|巢|床|远方|树/, null],
    [/月/, 'moon'], [/星/, 'stars'], [/雾/, 'mist'], [/雨/, 'rain'], [/太阳|向阳|日出|夕阳/, 'sun'], [/晨|早起|日出/, 'dawn'], [/白天|午后|晴天/, 'day'], [/黄昏|傍晚|晚霞|夕阳/, 'dusk'], [/夜|睡前|星空|月下|月光/, 'night'], [/亮着|留灯/, 'lit'], [/睡着/, 'asleep'], [/半开/, 'open'], [/挂|钩|柱/, null],
    [/船/, 'boat'], [/钥匙/, 'key'], [/鸟/, 'bird'], [/灯/, 'lantern lit'], [/芽/, 'sprout'], [/茶/, 'teacup'], [/风筝/, 'kite'], [/伞/, 'umbrella'], [/猫/, 'cat']],
  en: [[/window/i, 'window'], [/eaves?\b/i, 'eave'], [/branch/i, 'branch'], [/bridge/i, 'bridge'], [/river/i, 'river'], [/mountain|hills?\b/i, 'mountain'], [/\bsteps?\b|stairs/i, 'steps'], [/stone/i, 'stone steps'], [/shore/i, 'shore'], [/\bsea\b/i, 'sea'], [/water|afloat/i, 'water'], [/road|path\b/i, 'path'], [/door/i, 'door'], [/home|house/i, 'home'], [/table/i, 'table'], [/pillow|pocket|nest|bedside|in bed\b|tree/i, null],
    [/moon/i, 'moon'], [/stars?\b/i, 'stars'], [/mist|fog/i, 'mist'], [/rain/i, 'rain'], [/\bsun\b|sunrise|sunset|sundown/i, 'sun'], [/morning|dawn|daybreak|first light|early|sunrise/i, 'dawn'], [/daytime|daylight|afternoon|clear day/i, 'day'], [/dusk|evening|sunset|sundown/i, 'dusk'], [/night|before bed|moonlight/i, 'night'], [/\blit\b|light on/i, 'lit'], [/sleeping/i, 'asleep'], [/half-open/i, 'open'], [/hook|hang|\bpost\b|pole/i, null],
    [/boat/i, 'boat'], [/\bkey\b/i, 'key'], [/bird/i, 'bird'], [/lamp|lantern/i, 'lantern lit'], [/sprout/i, 'sprout'], [/\btea\b/i, 'teacup'], [/kite/i, 'kite'], [/umbrella/i, 'umbrella'], [/\bcat\b/i, 'cat']],
  ja: [[/窓/, 'window'], [/軒/, 'eave'], [/枝/, 'branch'], [/橋/, 'bridge'], [/川/, 'river'], [/山|ふもと/, 'mountain'], [/段/, 'steps'], [/石/, 'stone steps'], [/岸/, 'shore'], [/海/, 'sea'], [/水/, 'water'], [/道/, 'path'], [/扉|戸口/, 'door'], [/家/, 'home'], [/枕|ポケット|巣|木/, null],
    [/月/, 'moon'], [/星/, 'stars'], [/霧|もや/, 'mist'], [/雨/, 'rain'], [/日なた|日の出|夕日/, 'sun'], [/朝|夜明け|早起き|日の出/, 'dawn'], [/昼|午後|晴れた日/, 'day'], [/夕/, 'dusk'], [/夜(?!明け)|寝る前|星空|月明かり|月の下/, 'night'], [/灯りのついた|灯りを残した/, 'lit'], [/眠る/, 'asleep'], [/半分開いた/, 'open'], [/掛け|吊|柱/, null],
    [/舟/, 'boat'], [/鍵/, 'key'], [/鳥/, 'bird'], [/灯/, 'lantern lit'], [/芽/, 'sprout'], [/茶/, 'teacup'], [/凧/, 'kite'], [/傘/, 'umbrella'], [/猫/, 'cat']],
  es: [[/ventana/i, 'window'], [/alero/i, 'eave'], [/\brama\b/i, 'branch'], [/puente/i, 'bridge'], [/\brío\b/i, 'river'], [/monte|montaña/i, 'mountain'], [/escalón|escalera/i, 'steps'], [/piedras?/i, 'stone steps'], [/orilla/i, 'shore'], [/\bmar\b/i, 'sea'], [/\bagua\b/i, 'water'], [/camino/i, 'path'], [/puerta/i, 'door'], [/casa/i, 'home'], [/mesa/i, 'table'], [/almohada|bolsillo|nido|cama|árbol/i, null],
    [/luna/i, 'moon'], [/estrellas?/i, 'stars'], [/bruma|niebla/i, 'mist'], [/lluvia/i, 'rain'], [/\bsol\b/i, 'sun'], [/\balba\b|amanecer|mañana|madrugador/i, 'dawn'], [/de la tarde|de día\b/i, 'day'], [/atardecer|ocaso/i, 'dusk'], [/noche|antes de dormir/i, 'night'], [/encendid|con luz/i, 'lit'], [/dormido/i, 'asleep'], [/entreabierta/i, 'open'], [/gancho|colgad|poste/i, null],
    [/barc|barqu/i, 'boat'], [/llave/i, 'key'], [/pájaro/i, 'bird'], [/farol/i, 'lantern lit'], [/brote/i, 'sprout'], [/\bté\b/i, 'teacup'], [/cometa/i, 'kite'], [/paraguas/i, 'umbrella'], [/gato/i, 'cat']],
};
const WEATHER = new Set(['moon', 'stars', 'mist', 'rain', 'sun', 'dawn', 'day', 'dusk', 'night', 'lit', 'asleep', 'open']);
const clashes = (text, rows, have, only = null) => {
  const out = [];
  for (const [re, tags] of rows) {
    if (!re.test(text)) continue;
    if (tags === null) {
      if (!only) out.push(`${re} is never drawn`);
      continue;
    }
    const any = tags.split(' ');
    if (only && !any.some((t) => only.has(t))) continue;
    if (!any.some((t) => have.has(t))) out.push(`${re} needs ${tags}`);
  }
  return out;
};
const SAMPLE = 2000;
const agree = {};
{
  const zhBank = await loadBank('zh');
  for (const lang of ['zh-TW', 'zh-CN', 'en', 'ja', 'es']) {
    const key = lang === 'zh-TW' || lang === 'zh-CN' ? 'zh' : lang;
    const bank = key === 'zh' ? zhBank : await loadBank(key);
    const rows = SAYS[lang === 'zh-TW' ? 'zh' : lang];
    const names = new Set();
    let wholeLines = 0;
    const bad = [];
    for (let i = 0; i < SAMPLE; i++) {
      // the app's own random words, in the app's own languages; every fourth card is "another card"
      const words = offerWords(lang === 'zh-CN' ? 'zh-TW' : lang, 5, `agree-${lang}-${i}`);
      const sp = cardSpec(words, { read: themesFor(words, lang === 'zh-CN' ? 'zh-TW' : lang), seed: i % 4 === 3 ? 1 + (i % 5) : 0 });
      // what is drawn is asked of the drawing itself, not of the card's own record
      const have = new Set(compose(sp).tags);
      assert.deepEqual([...have].sort(), [...sp.tags].sort(), 'the card records what the scene drew');
      const t = cardText(sp, bank, { lang: key });
      const name = lang === 'zh-CN' ? toSimplified(t.name) : t.name;
      const line = lang === 'zh-CN' ? toSimplified(t.line) : t.line;
      names.add(name);
      assert.ok(bank.motifs[sp.hero].n.includes(t.name) && bank.motifs[sp.hero].l.includes(t.line), 'the name and the line come from the bank');
      const wrong = clashes(name, rows, have);
      if (wrong.length) bad.push(`${lang} #${i} "${name}" on ${sp.hero}/${sp.time}/${sp.horizon} [${[...have].join(' ')}]: ${wrong.join('; ')}`);
      // a line never speaks of a time of day or a weather that is not in the picture
      const off = clashes(line, rows, have, WEATHER);
      if (off.length) bad.push(`${lang} #${i} line "${line}" on ${sp.hero}/${sp.time}: ${off.join('; ')}`);
      if (!clashes(line, rows, have).length) wholeLines++;
    }
    assert.deepEqual(bad.slice(0, 12), [], `${lang}: ${bad.length} of ${SAMPLE} cards have a name or a line the picture does not carry`);
    agree[lang] = { cards: SAMPLE, names: names.size, linesWhollyDrawn: wholeLines };
    assert.ok(names.size >= 60, `${lang}: ${names.size} different names came up`);
  }
  // the chooser's own reading of a name, on a few pinned cases
  assert.deepEqual(nameTags('屋簷下的貓', 'zh').sort(), ['cat', 'eave']);
  assert.deepEqual(nameTags('Paraguas bajo la lluvia', 'es').sort(), ['rain', 'umbrella'], '"paraguas" is not "agua"');
  assert.deepEqual(nameTags('Bridge under the Moon', 'en').sort(), ['bridge', 'moon']);
  assert.ok(nameTags('枕元の鍵', 'ja').includes('pillow') && nameTags('口袋的鑰匙', 'zh').includes('pocket'), 'a place that cannot be drawn is read as such');
  // every name in every bank can come up somewhere, and every scene has a name that fits it
  for (const key of ['zh', 'en', 'ja', 'es']) {
    const bank = await loadBank(key);
    const seen = new Set();
    for (const hero of HERO_NAMES) for (const time of TIMES) for (const horizon of HORIZONS) for (let v = 0; v < 64; v++) {
      const have = new Set(compose({ time, horizon, hero, comp: v % 3 ? 'stone' : 'mumu', v }).tags);
      const fit = bank.motifs[hero].n.filter((x) => nameTags(x, key).every((tg) => have.has(tg)));
      assert.ok(fit.length >= 1, `${key} ${hero}/${time}/${horizon}/v${v}: at least one name fits the picture`);
      fit.forEach((x) => seen.add(x));
      assert.ok(bank.motifs[hero].l.some((x) => nameTags(x, key).every((tg) => have.has(tg))), `${key} ${hero}/${time}/${horizon}/v${v}: at least one line fits the picture`);
    }
    for (const m of Object.values(bank.motifs)) for (const x of m.n) assert.ok(seen.has(x), `${key}: the name "${x}" can come up`);
  }
}

// ----- saved cards: the language is kept, and a backup brings back only clean cards -----
{
  const good = { id: 'abc-0', words: ['星星', '海', '月亮', '朋友', '風'], seed: 0, at: 1765238400000, lang: 'zh-TW' };
  assert.deepEqual(cleanSavedCards([good]), [good], 'a saved card keeps its words, seed, date and language');
  assert.deepEqual(cleanSavedCards([good, { ...good, id: 'other' }]), [good], 'the same words and seed are one card');
  assert.equal(cleanSavedCards([{ ...good, lang: 'xx' }])[0].lang, undefined, 'an unknown language is dropped; the card is then drawn in the app\'s language');
  assert.deepEqual(cleanSavedCards([null, 3, {}, { words: ['a'] }, { words: ['a', 'b', 'c', 'd', 5] }, { words: ['a', 'b', 'c', 'd', 'x'.repeat(40)] }]), [], 'damaged cards are left out');
  assert.deepEqual(cleanSavedCards([{ words: ['想死', '海', '月亮', '朋友', '風'], seed: 0 }]), [], 'words that would pause the screen are not brought back by a file');
  assert.equal(cleanSavedCards(Array.from({ length: 90 }, (_, i) => ({ ...good, seed: i }))).length, MAX_SAVED_CARDS);
  assert.equal(mergeSavedCards([good], [{ ...good, seed: 1, lang: 'es' }, good]).length, 2, 'a backup adds only cards the device did not have');
  // the same saved card is drawn the same in its own language, whatever the app shows now
  const es = await loadBank('es');
  const words = ['luna', 'mar', 'gato', 'té', 'viento'];
  const a = cardText(cardSpec(words, { read: themesFor(words, 'es') }), es, { lang: 'es' });
  const b = cardText(cardSpec(words, { read: themesFor(words, 'es') }), es, { lang: 'es' });
  assert.deepEqual(a, b);
  assert.ok(es.motifs[cardSpec(words, { read: themesFor(words, 'es') }).hero].n.includes(a.name));
}

// ----- Spanish addresses the reader without assuming a gender -----
{
  const es = await loadBank('es');
  for (const m of Object.values(es.motifs)) for (const text of [...m.l, ...m.r, ...m.s]) assert.ok(!/\b(?:est[áa]s?|estar|sentirse|parecer|estés) (?:listo|sentado|cansado|quieto|atascado|mojado|acostumbrado|tranquilo|completo|vivo|solo)\b|más tranquilo\b/i.test(text), `es: "${text}" assumes a gender`);
}

console.log(`oracle: ${MOTIF_NAMES.length} motifs; ${sceneCount} scenes composed, ${stageCount} kinds of setting; bank per language ${JSON.stringify(sizes.zh)}; distinct of 50 [faces, texts, pictures] ${JSON.stringify(distinct)}; name and picture agree ${JSON.stringify(agree)}`);
