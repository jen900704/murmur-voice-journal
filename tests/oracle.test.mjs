// 五詞心籤 / the five-word card: the rule from words to a card, the drawing, and every sentence
// of the text bank in every language.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { setFetcher, loadLexicons, themesFor, offerWords } from '../js/inspire/words.js';
import { cardSpec, cardText, loadBank, faceKey, textKey, THEME_IDS, WORDS } from '../js/oracle/card.js';
import { faceSvg, artSvg, backSvg, shareSvg, MOTIF_NAMES, HERO_NAMES, TIMES, HORIZONS, FRAMES, wrapLine, ems } from '../js/oracle/art.js';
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
    assert.ok(m.a && m.n.length === 4 && m.l.length === 4 && m.r.length === 4 && m.s.length === 5, `${lang} ${id}: four names, lines and readings, five steps`);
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
    assert.ok(wrapLine(text, 226 / 13).length <= 3, `${lang} ${id}: the line "${text}" fits three rows of the plate`);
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
      const sp = { time, horizon, hero, comp: MOTIF_NAMES[(MOTIF_NAMES.indexOf(hero) + 5) % MOTIF_NAMES.length], frame: FRAMES[(hero.length + time.length) % 4], no: 7, dots: [0, 1, 2, 3, 4] };
      const art = artSvg(sp);
      assert.ok(/<path /.test(art) && !/<text|gradient|filter|opacity|rotate|NaN|undefined/.test(art), `${hero}/${time}/${horizon}: a flat picture with no words in it`);
      const face = faceSvg(sp, { name: '遠方的燈', line: '不用照亮整條路，看清腳下一步就夠了。', seal: '心籤', label: 'x' });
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

console.log(`oracle: ${MOTIF_NAMES.length} motifs; bank per language ${JSON.stringify(sizes.zh)}; distinct of 50 [faces, texts, pictures] ${JSON.stringify(distinct)}`);
