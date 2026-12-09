// Outside links (js/links.js): every recommendation has one, each says where it goes, and
// nothing a person wrote can end up in an address. Run: node tests/links.test.mjs
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const { wikiSearchUrl, wikiArticleUrl, bareName, outLink, outLabel, wikiHost } = await import('../js/links.js');
const { writtenUrls, builtUrls } = await import('../tools/check-links.mjs');

// ---------- the addresses ----------
assert.equal(wikiSearchUrl('Origami', 'en'), 'https://en.wikipedia.org/w/index.php?search=Origami');
assert.equal(wikiSearchUrl('摺紙', 'zh-TW'), 'https://zh.wikipedia.org/w/index.php?search=%E6%91%BA%E7%B4%99&variant=zh-tw');
assert.equal(wikiSearchUrl('折纸', 'zh-CN'), 'https://zh.wikipedia.org/w/index.php?search=%E6%8A%98%E7%BA%B8&variant=zh-cn');
assert.equal(wikiHost('ja'), 'ja.wikipedia.org');
assert.equal(wikiHost('es'), 'es.wikipedia.org');
assert.equal(wikiArticleUrl('Inside Out (2015 film)', 'en'), 'https://en.wikipedia.org/wiki/Inside_Out_(2015_film)');
assert.equal(wikiArticleUrl('龍貓', 'zh', 'zh-tw'), 'https://zh.wikipedia.org/zh-tw/%E9%BE%8D%E8%B2%93');
assert.equal(wikiArticleUrl("Man's Search for Meaning", 'en'), "https://en.wikipedia.org/wiki/Man's_Search_for_Meaning");
// a name with characters that could break out of the query stays inside it
assert.equal(new URL(wikiSearchUrl('a&b=c#d ?e', 'en')).searchParams.get('search'), 'a&b=c#d ?e');
assert.equal(bareName('a public library'), 'public library');
assert.equal(bareName('el origami'), 'origami');
assert.equal(bareName('unas tortitas'), 'tortitas');
assert.equal(bareName('the harp'), 'harp');
assert.equal(bareName('anime'), 'anime', 'only whole articles are dropped');

// ---------- the element ----------
// a tiny stand-in for the app's h() helper
const h = (tag, attrs, ...kids) => ({ tag, attrs: attrs || {}, kids: kids.flat().filter((k) => k !== null && k !== undefined), set innerHTML(v) { this.html = v; } });
globalThis.document = globalThis.document || {};
const a = outLink(h, { href: 'https://en.wikipedia.org/wiki/Origami', label: outLabel('en').wiki('Origami'), text: 'Origami' });
assert.equal(a.tag, 'a');
assert.equal(a.attrs.target, '_blank');
assert.equal(a.attrs.rel, 'noopener noreferrer');
assert.ok(/Wikipedia/.test(a.attrs['aria-label']) && /new tab/.test(a.attrs['aria-label']), 'the name says where it goes and that it opens a new tab');
assert.ok(a.kids.some((k) => k.attrs && k.attrs.class === 'out-mark' && /<svg/.test(k.html)), 'the external-link mark is there');
assert.throws(() => outLink(h, { href: 'http://example.org', label: 'x' }), /https only/);
assert.throws(() => outLink(h, { href: 'javascript:alert(1)', label: 'x' }), /https only/);
for (const lang of ['zh-TW', 'zh-CN', 'en', 'ja', 'es']) {
  const l = outLabel(lang);
  assert.ok(l.wiki('X').includes('X') && l.site('X').includes('X') && l.short, `${lang} labels`);
  assert.ok(!/—/.test(l.wiki('X') + l.site('X')), 'no em dash');
}

// ---------- every recommendation has a link ----------
const recs = JSON.parse(readFileSync(path.join(root, 'data/recs.json'), 'utf8'));
const recLinks = JSON.parse(readFileSync(path.join(root, 'data/recs-links.json'), 'utf8'));
assert.ok(recs.items.length >= 40);
for (const it of recs.items) {
  // the title shown is never empty, so the search link always has a name to look up
  const name = it.title.zh || it.title.orig || it.title.en;
  assert.ok(name && it.title.en, `${it.id} has a title to link`);
  const art = recLinks.articles[it.id] || {};
  for (const [edition, title] of Object.entries(art)) {
    assert.ok(['en', 'zh', 'ja', 'es'].includes(edition), `${it.id} edition ${edition}`);
    assert.ok(/^https:\/\/(en|zh|ja|es)\.wikipedia\.org\/wiki\/\S+$/.test(wikiArticleUrl(title, edition)), `${it.id} ${edition}`);
  }
}
for (const id of Object.keys(recLinks.articles)) assert.ok(recs.items.some((it) => it.id === id), `recs-links names a real work: ${id}`);
if (Object.keys(recLinks.articles).length) assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(recLinks.checked), 'checked articles carry the date they were checked');
// the view links every title (it builds the link for each item it draws)
const extras = readFileSync(path.join(root, 'js/extras.js'), 'utf8');
assert.ok(/h\('h3', \{\}, recLink\(it, main, lang\)\)/.test(extras), 'every gentle work is drawn as a link');
const ideasView = readFileSync(path.join(root, 'js/inspire/ideas-view.js'), 'utf8');
assert.ok(/wikiSearchUrl\(name, lang\(\)\)/.test(ideasView) && /const name = bareName\(term\)/.test(ideasView), 'an idea is looked up by its own name');

// ---------- nothing the person wrote goes into an address ----------
// Only js/links.js builds outside addresses from a name, and it is only ever given fixed data.
const walk = (dir, out = []) => {
  for (const n of readdirSync(dir)) {
    const p = path.join(dir, n);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (n.endsWith('.js')) out.push(p);
  }
  return out;
};
const callers = [];
for (const file of walk(path.join(root, 'js'))) {
  const text = readFileSync(file, 'utf8');
  const rel = path.relative(root, file);
  for (const m of text.matchAll(/wiki(?:Search|Article)Url\(([^)]*)\)/g)) if (rel !== 'js/links.js') callers.push([rel, m[1]]);
  // no other file writes a Wikipedia address by hand
  if (rel !== 'js/links.js') assert.ok(!/wikipedia\.org/.test(text.replace(/\/\/[^\n]*/g, '')), `${rel} does not build a Wikipedia address itself`);
}
assert.ok(callers.length >= 3);
for (const [file, arg] of callers) {
  assert.ok(!/\b(words?|value|input|text|concern|answer|worry|kind|note|query|st\.)\b/.test(arg.split(',')[0]), `${file}: the name in ${arg} is not something a person typed`);
}
// the ideas screen: the link depends on the idea and the language only, whatever the words were
const W = await import('../js/inspire/words.js');
const R = await import('../js/inspire/recommend.js');
const read = (p) => Promise.resolve(JSON.parse(readFileSync(path.join(root, p.replace(/^\.\//, '')), 'utf8')));
W.setFetcher(read);
R.setFetcher(read);
await W.loadLexicons();
await R.loadIdeas();
const secret = ['我的秘密字', 'zzsecretzz', '祕密'];
for (const p of R.recommend({ words: secret, lang: 'zh-TW' }).picks) {
  const term = R.ideaTerm(p.item, 'zh-TW');
  if (!term) continue;
  const url = decodeURIComponent(wikiSearchUrl(bareName(term), 'zh-TW'));
  for (const w of secret) assert.ok(!url.includes(w), 'the typed words are not in the address');
}

// ---------- the list for the checker ----------
const written = writtenUrls();
assert.ok(written.size >= 20, 'the checker sees the addresses written in code and data');
for (const url of written.keys()) assert.ok(/^https:\/\//.test(url), `https only: ${url}`);
const built = await builtUrls();
assert.equal(built.searches.length % 4, 0);
assert.ok(built.searches.length >= 1000, 'every idea that can be looked up is listed in four languages');
console.log(`links ok: ${recs.items.length} gentle works linked (${Object.keys(recLinks.articles).length} with a checked article), ${built.searches.length / 4} ideas with a look-up link, ${written.size} written addresses`);
