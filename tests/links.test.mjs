// Outside links (js/links.js): a recommendation's link is a checked page with something to
// watch, read, listen to or do (never an encyclopedia or a search page), each says where it
// goes, and nothing a person wrote can end up in an address. Run: node tests/links.test.mjs
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const { bareName, outLink, outLabel, pickLink, dataLink, LINK_KINDS } = await import('../js/links.js');
const { writtenUrls, dataLinks, linkProblem } = await import('../tools/check-links.mjs');

// ---------- what a recommendation link may not be ----------
assert.equal(linkProblem('https://www.ghibli.jp/works/totoro/'), '');
assert.equal(linkProblem('https://www.youtube.com/watch?v=kNw8V_Fkw28'), '');
assert.equal(linkProblem('http://example.org/'), 'https only');
assert.equal(linkProblem('https://zh.wikipedia.org/zh-tw/%E9%BE%8D%E8%B2%93'), 'an encyclopedia link');
assert.equal(linkProblem('https://en.wikipedia.org/w/index.php?search=Origami'), 'an encyclopedia link');
assert.equal(linkProblem('https://youtu.be/kNw8V_Fkw28'), 'a link shortener');
assert.equal(linkProblem('https://bit.ly/abc'), 'a link shortener');
assert.equal(linkProblem('https://www.youtube.com/results?search_query=origami'), 'a search-result page');
assert.equal(linkProblem('https://www.google.com/search?q=origami'), 'a search-result page');
assert.equal(linkProblem('https://www.amazon.com/dp/0807014273?tag=someone-20'), 'an affiliate or tracking parameter');
assert.equal(linkProblem('https://example.org/page?utm_source=x'), 'an affiliate or tracking parameter');
assert.equal(bareName('a public library'), 'public library');
assert.equal(bareName('el origami'), 'origami');
assert.equal(bareName('unas tortitas'), 'tortitas');
assert.equal(bareName('the harp'), 'harp');
assert.equal(bareName('anime'), 'anime', 'only whole articles are dropped');

// ---------- which page for which language ----------
const entry = { all: ['https://example.org/en', 'read', 'Example'], zh: ['https://example.org/zh', 'howto', '範例'], ja: ['https://example.org/ja', 'watch', '例'] };
assert.equal(pickLink(entry, 'zh-TW').href, 'https://example.org/zh');
assert.equal(pickLink(entry, 'zh-CN').href, 'https://example.org/zh', 'Simplified Chinese reads the Chinese page');
assert.equal(pickLink(entry, 'ja').href, 'https://example.org/ja');
assert.equal(pickLink(entry, 'es').href, 'https://example.org/en', 'a language without its own page gets the one for everyone');
assert.equal(pickLink(entry, 'en').href, 'https://example.org/en');
assert.equal(pickLink({ ja: entry.ja }, 'en'), null, 'a page in another language is not shown');
assert.equal(pickLink(null, 'en'), null);
assert.equal(pickLink({ all: ['http://example.org', 'read', 'x'] }, 'en'), null);
assert.equal(pickLink({ all: ['https://example.org', 'lookup', 'x'] }, 'en'), null, 'an unknown kind is no link');

// ---------- the element ----------
// a tiny stand-in for the app's h() helper
const h = (tag, attrs, ...kids) => ({ tag, attrs: attrs || {}, kids: kids.flat().filter((k) => k !== null && k !== undefined), set innerHTML(v) { this.html = v; } });
globalThis.document = globalThis.document || {};
const a = dataLink(h, { all: ['https://www.youtube.com/watch?v=kNw8V_Fkw28', 'watch', 'YouTube'] }, 'Hair Love', 'en', { text: 'Hair Love' });
assert.equal(a.tag, 'a');
assert.equal(a.attrs.href, 'https://www.youtube.com/watch?v=kNw8V_Fkw28');
assert.equal(a.attrs.target, '_blank');
assert.equal(a.attrs.rel, 'noopener noreferrer');
assert.equal(a.attrs['aria-label'], 'Watch Hair Love on YouTube, opens in a new tab');
assert.ok(a.kids.some((k) => k.attrs && k.attrs.class === 'out-mark' && /<svg/.test(k.html)), 'the external-link mark is there');
assert.equal(dataLink(h, null, 'x', 'en'), null, 'nothing checked, no link');
assert.throws(() => outLink(h, { href: 'http://example.org', label: 'x' }), /https only/);
assert.throws(() => outLink(h, { href: 'javascript:alert(1)', label: 'x' }), /https only/);
assert.equal(outLabel('zh-TW').to('watch', '龍貓', 'YouTube'), '在 YouTube 觀看「龍貓」，會開新分頁');
assert.equal(outLabel('zh-TW').short('publisher'), '出版社頁面');
assert.equal(outLabel('en').short('official'), 'Official site');
for (const lang of ['zh-TW', 'zh-CN', 'en', 'ja', 'es']) {
  const l = outLabel(lang);
  const names = new Set();
  for (const kind of LINK_KINDS) {
    const name = l.to(kind, 'X', 'SITE');
    assert.ok(name.includes('X') && name.includes('SITE'), `${lang} ${kind}: the name says what opens and where`);
    assert.ok(/新分頁|新标签页|new tab|新しいタブ|pestaña nueva/.test(name), `${lang} ${kind}: the name says it opens a new tab`);
    assert.ok(l.short(kind) && !/—/.test(name + l.short(kind)), `${lang} ${kind}: a short label, no em dash`);
    assert.ok(!/wiki|維基|维基|ウィキ/i.test(name + l.short(kind)), `${lang} ${kind}: no encyclopedia wording`);
    names.add(name);
  }
  assert.equal(names.size, LINK_KINDS.length, `${lang}: each kind of page has its own wording`);
  assert.ok(l.site('X').includes('X'));
}

// ---------- the recommendation links ----------
const recs = JSON.parse(readFileSync(path.join(root, 'data/recs.json'), 'utf8'));
const recLinks = JSON.parse(readFileSync(path.join(root, 'data/recs-links.json'), 'utf8'));
const ideaLinks = JSON.parse(readFileSync(path.join(root, 'data/ideas/links.json'), 'utf8'));
const ideas = JSON.parse(readFileSync(path.join(root, 'data/ideas/items.json'), 'utf8'));
assert.ok(recs.items.length >= 40);
const ideaGroup = new Map();
for (const row of ideas.items) ideaGroup.set(`${ideas.groups[row[0]].id}-${row[1]}`, ideas.groups[row[0]]);
const links = dataLinks();
assert.ok(links.length >= 150, `the recommendation links are listed (${links.length})`);
for (const file of [recLinks, ideaLinks]) assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(file.checked) && file.checked >= '2026-12-11', 'the links carry the date they were read');
for (const l of links) {
  const at = `${l.id} ${l.lang}`;
  assert.equal(linkProblem(l.url), '', `${at}: ${l.url}`);
  assert.ok(['all', 'zh', 'ja', 'es'].includes(l.lang), `${at}: a language the app has`);
  assert.ok(LINK_KINDS.includes(l.kind), `${at}: kind ${l.kind}`);
  assert.ok(l.site && l.site.trim() === l.site && !/—/.test(l.site), `${at}: the site has a name`);
  assert.ok(!/\s/.test(l.url) && l.url.length < 200, `${at}: a plain address`);
  // a video is a whole watch or playlist address on youtube.com, so its title and channel can be read again
  if (/youtu/.test(l.url)) assert.ok(/^https:\/\/www\.youtube\.com\/(watch\?v=[\w-]{11}|playlist\?list=[\w-]+)$/.test(l.url) && l.site === 'YouTube', `${at}: a full YouTube address`);
  if (l.what === 'work') assert.ok(recs.items.some((it) => it.id === l.id), `recs-links names a real work: ${l.id}`);
  else {
    assert.ok(ideaGroup.has(l.id), `ideas/links names a real idea: ${l.id}`);
    assert.ok(ideaGroup.get(l.id).link, `${l.id}: only an idea with a name of its own carries a link`);
  }
}
// every gentle work has a page for everyone, so no language is left with a bare title
for (const it of recs.items) {
  const name = it.title.zh || it.title.orig || it.title.en;
  assert.ok(name && it.title.en, `${it.id} has a title`);
  for (const lang of ['zh-TW', 'zh-CN', 'en', 'ja', 'es']) assert.ok(pickLink(recLinks.links[it.id], lang), `${it.id} has a link in ${lang}`);
}
// no address anywhere in the app's code or data is an encyclopedia link
const walkAll = (dir, out = []) => {
  for (const n of readdirSync(dir)) {
    const p = path.join(dir, n);
    if (statSync(p).isDirectory()) walkAll(p, out);
    else if (/\.(js|json|html|css)$/.test(n)) out.push(p);
  }
  return out;
};
for (const file of [...walkAll(path.join(root, 'js')), ...walkAll(path.join(root, 'data')), ...walkAll(path.join(root, 'css')), ...walkAll(path.join(root, 'locales')), path.join(root, 'index.html'), path.join(root, 'sw.js')]) {
  assert.ok(!/wikipedia|wikimedia|維基百科|维基百科|ウィキペディア/i.test(readFileSync(file, 'utf8')), `${path.relative(root, file)} does not mention or link Wikipedia`);
}

// ---------- every link goes through the builder ----------
const walk = (dir, out = []) => {
  for (const n of readdirSync(dir)) {
    const p = path.join(dir, n);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (n.endsWith('.js')) out.push(p);
  }
  return out;
};
const extras = readFileSync(path.join(root, 'js/extras.js'), 'utf8');
assert.ok(/h\('h3', \{\}, recLink\(it, main, lang\)\)/.test(extras) && /dataLink\(h, \(ex\.recLinks \|\| \{\}\)\[it\.id\], shown, lang/.test(extras), 'a gentle work is drawn through the link builder');
for (const f of ['js/inspire/ideas-view.js', 'js/oracle/oracle-view.js']) assert.ok(/dataLink\(h, item\.links, bareName\(term\), lang\(\)/.test(readFileSync(path.join(root, f), 'utf8')), `${f}: an idea's link is its checked page, named by the idea's own name`);
for (const file of walk(path.join(root, 'js'))) {
  const text = readFileSync(file, 'utf8');
  const rel = path.relative(root, file);
  if (rel === 'js/links.js') continue;
  // target="_blank" is written in one place only
  assert.ok(!/target:\s*'_blank'|target="_blank"/.test(text) || /noopener noreferrer/.test(text), `${rel}: a new tab never hands over this page`);
  // nothing a person typed is passed to the builder as an address
  for (const m of text.matchAll(/(?:outLink|dataLink)\(h, ([^)]*)\)/g)) assert.ok(!/href: [^,]*\b(words?|value|input|concern|answer|worry|note|query|st\.)\b/.test(m[1]), `${rel}: the address in ${m[1]} is fixed data`);
}

// ---------- nothing the person wrote goes into an address ----------
// the ideas screen: the link depends on the idea and the language only, whatever the words were
const W = await import('../js/inspire/words.js');
const R = await import('../js/inspire/recommend.js');
const read = (p) => Promise.resolve(JSON.parse(readFileSync(path.join(root, p.replace(/^\.\//, '')), 'utf8')));
W.setFetcher(read);
R.setFetcher(read);
await W.loadLexicons();
await R.loadIdeas();
const secret = ['我的秘密字', 'zzsecretzz', '祕密'];
let withLink = 0;
for (const round of [0, 1, 2]) {
  for (const p of R.recommend({ words: secret, lang: 'zh-TW', round }).picks) {
    const l = pickLink(p.item.links, 'zh-TW');
    if (!l) continue;
    withLink++;
    assert.equal(l.href, (ideaLinks.links[p.item.id].zh || ideaLinks.links[p.item.id].all)[0], 'the address is the one in the data, unchanged');
    for (const w of secret) assert.ok(!decodeURIComponent(l.href).includes(w), 'the typed words are not in the address');
  }
}
const linkedIdeas = Object.keys(ideaLinks.links).length;
for (const id of Object.keys(ideaLinks.links)) assert.deepEqual(R.ideaById(id).links, ideaLinks.links[id], `${id} carries its links`);

// ---------- the list for the checker ----------
const written = writtenUrls();
assert.ok(written.size >= 20, 'the checker sees the addresses written in code and data');
for (const url of written.keys()) assert.ok(/^https:\/\//.test(url), `https only: ${url}`);
console.log(`links ok: ${recs.items.length} gentle works linked, ${linkedIdeas} ideas with a checked page (${links.length} addresses), ${written.size} written addresses`);
