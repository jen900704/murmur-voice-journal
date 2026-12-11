// Three words to ideas (js/inspire/): the lexicon, the scoring and the data.
// Run: node tests/ideas.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => Promise.resolve(JSON.parse(readFileSync(path.join(root, p.replace(/^\.\//, '')), 'utf8')));
const W = await import('../js/inspire/words.js');
const R = await import('../js/inspire/recommend.js');
const { checkRisk } = await import('../js/safety.js');
const { pickLink, bareName } = await import('../js/links.js');
W.setFetcher(read);
R.setFetcher(read);
await W.loadLexicons();
await R.loadIdeas();

// ---------- the data ----------
const items = JSON.parse(readFileSync(path.join(root, 'data/ideas/items.json'), 'utf8'));
const themes = W.themeList();
assert.ok(themes.length >= 40, 'at least 40 themes');
assert.ok(R.ideaCount() >= 500, `at least 500 ideas (${R.ideaCount()})`);
const themeIds = new Set(themes.map((t) => t.id));
const seen = new Set();
const perTheme = new Map();
for (const row of items.items) {
  const item = R.ideaById(`${items.groups[row[0]].id}-${row[1]}`);
  assert.ok(item, 'every row is an idea');
  assert.ok(!seen.has(item.id), `unique id ${item.id}`);
  seen.add(item.id);
  for (const k of ['en', 'zh', 'ja', 'es']) {
    assert.ok(item.title[k] && item.title[k].trim().length > 1, `${item.id} has a ${k} title`);
    assert.ok(!item.title[k].includes('{x}'), `${item.id} ${k} frame filled`);
    assert.ok(!/—/.test(item.title[k]), `${item.id} ${k}: no em dash`);
  }
  assert.ok(item.own.length >= 1 && [...item.own, ...item.base].length >= 2, `${item.id} has at least two themes`);
  for (const t of [...item.own, ...item.base]) {
    assert.ok(themeIds.has(t), `${item.id} theme ${t}`);
    perTheme.set(t, (perTheme.get(t) || 0) + 1);
  }
  // nothing risky is suggested, in any language
  for (const k of ['en', 'zh', 'ja', 'es']) assert.equal(checkRisk(item.title[k]).risk, false, `${item.id} ${k} passes the safety check`);
  assert.ok(!/\b(beer|wine|whisk|vodka|cocktail|casino|bet|lottery|diet|fasting|calorie|marathon)\b/i.test(item.title.en), `${item.id}: no alcohol, betting, dieting or hard exercise`);
  assert.ok(!/酒|賭|彩券|節食|斷食|減肥/.test(item.title.zh), `${item.id}: zh`);
  // an idea with a name of its own has that name in every language; its link, when it has
  // one, is a checked page from data/ideas/links.json and never a search made from the name
  if (item.link) {
    for (const lang of ['zh-TW', 'zh-CN', 'en', 'ja', 'es']) {
      assert.ok(bareName(R.ideaTerm(item, lang)), `${item.id} ${lang} has a name`);
      const l = pickLink(item.links, lang);
      if (l) assert.ok(/^https:\/\//.test(l.href) && !/wikipedia/i.test(l.href), `${item.id} ${lang} link ${l.href}`);
    }
  } else assert.equal(R.ideaTerm(item, 'en'), null);
}
for (const t of themes) assert.ok((perTheme.get(t.id) || 0) >= 12, `theme ${t.id} has at least 12 ideas (${perTheme.get(t.id) || 0})`);
const linked = [...seen].filter((id) => R.ideaById(id).link).length;

// ---------- the lexicon ----------
const sizes = {};
let total = 0;
for (const l of ['zh', 'en', 'ja', 'es']) {
  const lex = JSON.parse(readFileSync(path.join(root, `data/ideas/lex-${l}.json`), 'utf8'));
  const words = new Set();
  for (const table of [lex.hand, lex.wordnet]) for (const [theme, list] of Object.entries(table)) {
    assert.ok(themeIds.has(theme), `${l} theme ${theme}`);
    for (const w of list.split(' ')) words.add(w);
  }
  sizes[l] = words.size;
  total += words.size;
  assert.ok(words.size >= 1500, `${l} has at least 1500 words (${words.size})`);
  // no word in the lists trips the safety check by itself
  const risky = [...words].filter((w) => checkRisk(w).risk);
  assert.deepEqual(risky, [], `${l}: words that trip the safety check`);
}
assert.ok(total >= 10000, `at least ten thousand words in all (${total})`);

// ---------- words to themes ----------
const ids = (word, lang) => W.lookup(word, lang).themes.map((t) => t.id);
assert.ok(ids('海', 'zh-TW').includes('sea'));
assert.ok(ids('海', 'zh-CN').includes('sea'));
assert.ok(ids('貓', 'zh-TW').includes('pets'));
assert.ok(ids('猫', 'zh-CN').includes('pets'), 'Simplified input');
assert.ok(ids('麵包', 'zh-TW').includes('sweet'));
assert.ok(ids('面包', 'zh-CN').includes('sweet'), 'Simplified input folds to the same key');
assert.ok(ids('rain', 'en').includes('rain'));
assert.ok(ids('Rain!', 'en').includes('rain'), 'case and punctuation');
assert.ok(ids('rain', 'zh-TW').includes('rain'), 'an English word in the Chinese interface');
assert.ok(ids('雨', 'en').includes('rain'), 'a Chinese word in the English interface');
assert.ok(ids('ねこ', 'ja').includes('pets'));
assert.ok(ids('gato', 'es').includes('pets'));
assert.ok(ids('árbol', 'es').includes('trees'));
assert.ok(ids('arbol', 'es').includes('trees'), 'Spanish without the accent');
// graceful fallbacks, each one named
assert.equal(W.lookup('train', 'en').how, 'exact');
assert.equal(W.lookup('trains', 'en').how, 'stem');
assert.equal(W.lookup('lighthouses', 'en').how, 'stem');
assert.ok(ids('lighthouses', 'en').includes('sea'));
assert.equal(W.lookup('gatitos', 'es').how, 'stem');
assert.equal(W.lookup('下雨天', 'zh-TW').how, 'part');
assert.ok(ids('下雨天', 'zh-TW').includes('rain'));
assert.equal(W.lookup('珍珠奶茶', 'zh-TW').how, 'part');
assert.equal(W.lookup('hot tea', 'en').how, 'part');
const unknown = W.lookup('xyzzy', 'en');
assert.equal(unknown.how, 'new');
assert.equal(unknown.themes.length, 2);
assert.deepEqual(W.lookup('xyzzy', 'en'), unknown, 'an unknown word always points the same way');
assert.notDeepEqual(W.lookup('qwrtp', 'en').themes, unknown.themes, 'two unknown words point different ways');
assert.equal(W.lookup('   ', 'en').how, 'empty');
// themesFor: weighted themes, each with the words that produced it (the API a card can build on)
const tf = W.themesFor(['海', '貓', '雨', '茶', '書'], 'zh-TW');
assert.equal(tf.words.length, 5, 'three to five words are accepted');
assert.ok(tf.themes.length >= 5);
for (const t of tf.themes) {
  assert.ok(t.weight > 0 && t.words.length >= 1);
  for (const w of t.words) assert.ok(['海', '貓', '雨', '茶', '書'].includes(w.word));
}
assert.ok(tf.themes.every((t, i) => i === 0 || tf.themes[i - 1].weight >= t.weight), 'heaviest first');
assert.deepEqual(W.langsFor(['rain', '雨'], 'ja').sort(), ['en', 'es', 'ja', 'zh']);
// offered words: known, pleasant, one theme each, never a heavy feeling
for (const lang of ['zh-TW', 'zh-CN', 'en', 'ja', 'es']) {
  for (let s = 0; s < 40; s++) {
    const offer = W.offerWords(lang, 3 + (s % 3), s);
    assert.equal(offer.length, 3 + (s % 3), `${lang} offers the number asked for`);
    assert.equal(new Set(offer).size, offer.length);
    for (const w of offer) {
      const r = W.lookup(w, lang);
      assert.equal(r.how, 'exact', `${lang} offered word ${w} is known`);
      assert.ok(!r.themes.some((t) => t.id === 'comfort') || r.themes.length > 1, `${lang} ${w} is not a heavy word`);
      assert.equal(checkRisk(w).risk, false);
    }
  }
}

// ---------- the list ----------
const top = (words, lang, round = 0, n = 6) => R.recommend({ words, lang, round, n });
for (const [words, lang] of [[['海', '貓', '雨'], 'zh-TW'], [['面包', '钢琴', '图书馆'], 'zh-CN'], [['rain', 'train', 'bread'], 'en'], [['猫', '海', '雨'], 'ja'], [['gato', 'mar', 'lluvia'], 'es'], [['xyzzy', 'qwrtp', 'zzzgh'], 'en'], [['海', '貓', '雨', '茶', '書'], 'zh-TW']]) {
  const r = top(words, lang);
  assert.equal(r.picks.length, 6, `${lang}: six ideas for ${words.join(' ')}`);
  assert.equal(new Set(r.picks.map((p) => p.item.id)).size, 6);
  for (const p of r.picks) {
    // no idea without a reason: a word of the person's, and how it led here
    assert.ok(p.because.length >= 1, 'a reason');
    for (const b of p.because) {
      assert.ok(r.words.some((w) => w.word === b.word), 'the reason names one of the words');
      assert.ok(b.theme || b.direct, 'through a theme or the name itself');
    }
    assert.ok(R.ideaTitle(p.item, lang).length > 1);
  }
  // every word gets an idea of its own
  for (const w of r.words) assert.ok(r.picks.some((p) => p.because.some((b) => b.word === w.word)), `${lang}: an idea for ${w.word}`);
  // variety: at least four kinds in six
  assert.ok(new Set(r.picks.map((p) => p.item.cat)).size >= 4, `${lang}: at least four kinds of idea`);
  // the same words give the same list; another round gives another
  assert.deepEqual(top(words, lang).picks.map((p) => p.item.id), r.picks.map((p) => p.item.id));
  const again = R.recommend({ words, lang, round: 1, exclude: r.picks.map((p) => p.item.id) });
  assert.equal(again.picks.filter((p) => r.picks.some((q) => q.item.id === p.item.id)).length, 0, 'more ideas repeats nothing');
  // word order does not matter
  assert.deepEqual(new Set(top([...words].reverse(), lang).picks.map((p) => p.item.id)), new Set(r.picks.map((p) => p.item.id)));
}
assert.ok(top(['bread', 'x1', 'x2'], 'en').picks.some((p) => /bread/i.test(R.ideaTitle(p.item, 'en'))), 'a word that names an idea finds it');

// Different words, different lists: 50 random triples per language, the top five of each.
// The statistic is the mean Jaccard overlap between every pair of lists (0 = nothing shared).
function rng(seed) {
  let x = seed >>> 0;
  return () => ((x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 4294967296);
}
const report = {};
for (const [lang, lex] of [['zh-TW', 'zh'], ['en', 'en'], ['ja', 'ja'], ['es', 'es']]) {
  const json = JSON.parse(readFileSync(path.join(root, `data/ideas/lex-${lex}.json`), 'utf8'));
  const pool = Object.values(json.hand).flatMap((s) => s.split(' '));
  const r = rng(20261208 + lex.length * 7 + lex.charCodeAt(0));
  const sets = [];
  for (let i = 0; i < 50; i++) {
    const words = [];
    while (words.length < 3) {
      const w = pool[Math.floor(r() * pool.length)];
      if (!words.includes(w)) words.push(w);
    }
    sets.push(new Set(top(words, lang, 0, 5).picks.map((p) => p.item.id)));
  }
  let sum = 0;
  let pairs = 0;
  let identical = 0;
  for (let i = 0; i < sets.length; i++) for (let j = i + 1; j < sets.length; j++) {
    const inter = [...sets[i]].filter((x) => sets[j].has(x)).length;
    sum += inter / (sets[i].size + sets[j].size - inter);
    if (inter === sets[i].size) identical++;
    pairs++;
  }
  const distinct = new Set(sets.flatMap((s) => [...s])).size;
  report[lang] = { meanJaccard: +(sum / pairs).toFixed(4), identicalPairs: identical, distinctIdeas: distinct };
  assert.equal(identical, 0, `${lang}: no two of the 50 triples get the same five`);
  assert.ok(sum / pairs < 0.05, `${lang}: mean overlap under 5% (${(sum / pairs).toFixed(4)})`);
  assert.ok(distinct >= 150, `${lang}: 50 triples reach at least 150 different ideas (${distinct})`);
}

// ---------- the reasons: varied, and never the same phrasing twice in one list ----------
const RS = await import('../js/inspire/reasons.js');
const { loadLocale } = await import('../js/locale.js');
const { toSimplified } = await import('../js/zh-t2s.js');
for (const l of ['ja', 'es', 'zh-CN']) await loadLocale(l);
const reasonStats = {};
{
  const BAD = {
    'zh-TW': /名字裡就有它|因為|你會|一定|保證|推薦|應該|[—–]/,
    'zh-CN': /名字里就有它|因为|你会|一定|保证|推荐|应该|[—–]/,
    en: /it is in the name|because of|\bwill\b|should|must|recommend|guarantee|[—–]/i,
    ja: /必ず|べき|おすすめ|でしょう|[—–]/,
    es: /deber|debes|seguro que|recomend|garantiz|[—–]/i,
  };
  for (const lang of ['zh-TW', 'zh-CN', 'en', 'ja', 'es']) {
    const src = lang === 'zh-CN' ? 'zh-TW' : lang;
    const phr = new Set();
    const texts = new Set();
    let lists = 0;
    let slips = 0;
    for (let i = 0; i < 400; i++) {
      // three to five of the app's own random words; every fifth list has a word the lists do
      // not know, and every tenth is made of such words only
      const words = W.offerWords(src, 3 + (i % 3), `reason-${lang}-${i}`);
      if (i % 5 === 4) words[0] = `qwrtp${i}`;
      if (i % 10 === 9) words.forEach((_, k) => (words[k] = `${['blorf', 'zzxq', 'mmnh', 'vrrk', 'pfft'][k]}${i}`));
      for (const round of [0, 1]) {
        const res = R.recommend({ words, lang: src, round });
        const used = new Set();
        const said = res.picks.map((p) => RS.ideaReason(p, lang, used));
        lists++;
        slips += said.length;
        assert.equal(used.size, res.picks.length, `${lang} ${words.join(',')}: no phrasing is used twice in one list (${[...used].join(' ')})`);
        assert.equal(new Set(said).size, said.length, `${lang} ${words.join(',')}: no two reasons read the same`);
        res.picks.forEach((p, k) => {
          const text = said[k];
          assert.ok(text && !/\{|\}|undefined|null/.test(text), `${lang}: a whole sentence (${text})`);
          assert.ok(text.includes(p.because[0].word), `${lang}: the reason names the person's word (${text})`);
          assert.ok(!BAD[lang].test(text.split(p.because[0].word).join('')), `${lang}: "${text}" keeps to where the idea came from`);
          assert.ok(!checkRisk(text.split(p.because[0].word).join('')).risk, `${lang}: "${text}" passes the safety check`);
          texts.add(text.replace(/[「“«].*?[」”»]/g, '◯'));
        });
        used.forEach((u) => phr.add(u));
      }
    }
    // a word the lists do not know, alone on a slip: six such slips still read six ways
    {
      const used = new Set();
      const item = R.recommend({ words: W.offerWords(src, 3, 'fresh'), lang: src }).picks[0].item;
      const said = Array.from({ length: 6 }, () => RS.ideaReason({ item, because: [{ word: 'blorf', index: 0, theme: 'joy', how: 'new', direct: false }] }, lang, used));
      assert.equal(new Set(said).size, 6, `${lang}: six ways to say a word is new`);
      assert.ok([...used].every((k) => k.startsWith('fresh.')) && said.every((t) => t.includes('blorf') && !BAD[lang].test(t)));
      used.forEach((u) => phr.add(u));
    }
    reasonStats[lang] = { lists, slips, phrasings: phr.size };
    assert.ok(phr.size >= 26 && [...phr].some((k) => k.startsWith("kind.")), `${lang}: ${phr.size} different phrasings came up (${[...phr].sort().join(" ")})`);
  }
  // every relation has at least six phrasings in every language, and the old fixed line is gone
  const { entries } = await import('../js/locale.js');
  const ids = entries().filter((e) => e.id.startsWith('reasons.'));
  for (const rel of RS.REASON_KINDS) assert.ok(ids.filter((e) => e.id.startsWith(`reasons.${rel}.`)).length >= 6, `${rel}: six phrasings or more`);
  for (const l of ['ja', 'es']) {
    const file = JSON.parse(readFileSync(path.join(root, `locales/${l}.json`), 'utf8'));
    for (const e of ids) assert.ok(typeof file[e.id] === 'string' && file[e.id].length > 3, `${l}: ${e.id} is translated`);
  }
  assert.ok(!/名字裡就有它|it is in the name/.test(readFileSync(path.join(root, 'js/inspire/ideas-view.js'), 'utf8')));
}
console.log(`ideas ok: ${R.ideaCount()} ideas (${linked} with a name of their own, ${[...seen].filter((id) => R.ideaById(id).links).length} with a checked page), ${themes.length} themes, words zh ${sizes.zh} en ${sizes.en} ja ${sizes.ja} es ${sizes.es} (${total})`);
console.log('  50 random triples, top five each:', JSON.stringify(report));
console.log('  reasons [lists, slips, phrasings]:', JSON.stringify(reasonStats));
