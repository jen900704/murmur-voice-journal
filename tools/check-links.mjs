// Every address in the app that leaves the device, in one list, so they can be checked again.
//   node tools/check-links.mjs                 list them (no network)
//   node tools/check-links.mjs --check         fetch each one and report what does not answer
//   node tools/check-links.mjs --resolve-recs  ask Wikipedia for the article behind each gentle
//                                              work's candidate title and its other-language
//                                              editions; prints the "articles" table as JSON
//   ... --write                                with --resolve-recs: write data/recs-links.json
// Sources of addresses:
//   - written in the code and data (js/, data/, index.html): help lines, official resource
//     pages, the project's own pages;
//   - built from fixed names (js/links.js): a Wikipedia article for each gentle work, and
//     Wikipedia's search for the name of an idea that can be looked up. The search address is
//     the same for every name, so --check asks each edition once, not once per idea.
// Nothing here is called by the app; the app itself makes no request to these sites.
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = new Set(process.argv.slice(2));
const UA = 'murmur-link-check/1.0 (https://github.com/jen900704/murmur-voice-journal; link checker run by hand)';

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(js|json|html)$/.test(name)) out.push(p);
  }
  return out;
}

// addresses written out in code and data
export function writtenUrls() {
  const found = new Map();
  const files = [...walk(path.join(root, 'js')), ...walk(path.join(root, 'data')), path.join(root, 'index.html')];
  for (const file of files) {
    const text = readFileSync(file, 'utf8');
    for (const m of text.matchAll(/https?:\/\/[^\s"'`<>)\\]+/g)) {
      const url = m[0].replace(/[.,;:]+$/, '');
      if (/\$\{|^https?:\/\/(www\.)?w3\.org\//.test(url) || /^https?:\/\/$/.test(url)) continue;
      if (!found.has(url)) found.set(url, new Set());
      found.get(url).add(path.relative(root, file));
    }
  }
  return found;
}

// addresses built from fixed names
export async function builtUrls() {
  const { wikiSearchUrl, wikiArticleUrl, bareName } = await import('../js/links.js');
  const recs = JSON.parse(readFileSync(path.join(root, 'data/recs-links.json'), 'utf8'));
  const ideas = JSON.parse(readFileSync(path.join(root, 'data/ideas/items.json'), 'utf8'));
  const articles = [];
  for (const [id, by] of Object.entries(recs.articles || {})) for (const [ed, title] of Object.entries(by)) articles.push({ id, edition: ed, url: wikiArticleUrl(title, ed) });
  const searches = [];
  const langs = { en: 'en', zh: 'zh-TW', ja: 'ja', es: 'es' };
  for (const row of ideas.items) {
    const g = ideas.groups[row[0]];
    if (!g.link) continue;
    const term = { en: row[2], zh: row[3], ja: row[4], es: row[5] };
    for (const [k, lang] of Object.entries(langs)) searches.push({ id: `${g.id}-${row[1]}`, lang, name: bareName(term[k]), url: wikiSearchUrl(bareName(term[k]), lang) });
  }
  return { articles, searches };
}

async function get(url, tries = 2) {
  for (let i = 0; i < tries; i++) {
    try {
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 20000);
      const res = await fetch(url, { headers: { 'user-agent': UA, accept: 'text/html,application/json;q=0.9,*/*;q=0.5' }, redirect: 'follow', signal: ctl.signal });
      clearTimeout(timer);
      return res;
    } catch (e) {
      if (i === tries - 1) return { ok: false, status: 0, error: String(e && e.message) };
      await new Promise((r) => setTimeout(r, 1500));
    }
  }
  return { ok: false, status: 0 };
}

// MediaWiki: the article behind each title (following redirects) and its language links
async function wikiQuery(edition, titles) {
  const out = new Map();
  for (let i = 0; i < titles.length; i += 20) {
    const batch = titles.slice(i, i + 20);
    let cont = {};
    const pages = new Map();
    const alias = new Map(batch.map((t) => [t, t]));
    for (let guard = 0; guard < 20; guard++) {
      const q = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', redirects: '1', prop: 'langlinks|pageprops', ppprop: 'disambiguation', lllimit: '500', titles: batch.join('|'), ...cont });
      const res = await get(`https://${edition}.wikipedia.org/w/api.php?${q}`);
      if (!res.ok) throw new Error(`${edition}.wikipedia.org answered ${res.status} ${res.error || ''}`);
      const json = await res.json();
      for (const n of [...(json.query.normalized || []), ...(json.query.redirects || [])]) for (const [from, to] of alias) if (to === n.from) alias.set(from, n.to);
      for (const p of json.query.pages || []) {
        const cur = pages.get(p.title) || { title: p.title, missing: !!p.missing, disambiguation: !!(p.pageprops && 'disambiguation' in p.pageprops), langlinks: [] };
        cur.langlinks.push(...(p.langlinks || []));
        pages.set(p.title, cur);
      }
      if (!json.continue) break;
      cont = json.continue;
    }
    for (const [asked, title] of alias) out.set(asked, pages.get(title) || { title, missing: true, langlinks: [] });
  }
  return out;
}

async function resolveRecs() {
  const file = path.join(root, 'data/recs-links.json');
  const data = JSON.parse(readFileSync(file, 'utf8'));
  const ids = Object.keys(data.candidates);
  const pages = await wikiQuery('en', ids.map((id) => data.candidates[id]));
  const articles = {};
  const notes = [];
  for (const id of ids) {
    const p = pages.get(data.candidates[id]);
    if (!p || p.missing || p.disambiguation) {
      notes.push(`${id}: no English article for "${data.candidates[id]}"${p && p.disambiguation ? ' (a disambiguation page)' : ''}`);
      continue;
    }
    articles[id] = { en: p.title };
    for (const l of p.langlinks) if (['zh', 'ja', 'es'].includes(l.lang)) articles[id][l.lang] = l.title;
  }
  // the other editions are asked too: a language link can point at a page that has since moved
  for (const ed of ['zh', 'ja', 'es']) {
    const want = ids.filter((id) => articles[id] && articles[id][ed]);
    const got = await wikiQuery(ed, want.map((id) => articles[id][ed]));
    for (const id of want) {
      const p = got.get(articles[id][ed]);
      if (!p || p.missing || p.disambiguation) {
        notes.push(`${id}: ${ed} article "${articles[id][ed]}" not found`);
        delete articles[id][ed];
      } else articles[id][ed] = p.title;
    }
  }
  const checked = new Date().toISOString().slice(0, 10);
  console.log(JSON.stringify({ checked, articles, notes }));
  if (args.has('--write')) {
    data.checked = checked;
    data.articles = articles;
    writeFileSync(file, JSON.stringify(data, null, 1) + '\n');
  }
  return notes;
}

async function check() {
  const written = writtenUrls();
  const { articles, searches } = await builtUrls();
  const bad = [];
  let ok = 0;
  const one = async (url, where) => {
    // the model API takes no GET; an address behind a sign-in still proves the host is there
    if (/^https:\/\/api\.anthropic\.com(\/|$)/.test(url)) return;
    const res = await get(url);
    if (res.ok || [401, 403, 405, 429].includes(res.status)) {
      ok++;
      if (!res.ok) console.log(`  answered ${res.status} (reachable, not readable by a script): ${url}`);
    } else bad.push(`${res.status || 'no answer'} ${url} (${where})${res.error ? ' ' + res.error : ''}`);
  };
  for (const [url, files] of written) await one(url, [...files].join(', '));
  for (const a of articles) await one(a.url, `recs ${a.id} ${a.edition}`);
  // one search per edition: the address is the same for every name
  const seen = new Set();
  for (const s of searches) {
    if (seen.has(s.lang)) continue;
    seen.add(s.lang);
    await one(s.url, `search, ${s.lang}, "${s.name}"`);
  }
  console.log(`${ok} addresses answered, ${bad.length} did not`);
  for (const b of bad) console.log('  ' + b);
  return bad.length;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (args.has('--resolve-recs')) {
    const notes = await resolveRecs();
    for (const n of notes) console.error(n);
  } else if (args.has('--check')) {
    process.exitCode = (await check()) ? 1 : 0;
  } else {
    const written = writtenUrls();
    const { articles, searches } = await builtUrls();
    console.log(`# written in code and data (${written.size})`);
    for (const [url, files] of [...written].sort()) console.log(`${url}\t${[...files].join(', ')}`);
    console.log(`\n# Wikipedia articles for the gentle works (${articles.length})`);
    for (const a of articles) console.log(`${a.url}\t${a.id} ${a.edition}`);
    console.log(`\n# Wikipedia searches for ideas that can be looked up (${searches.length}: ${searches.length / 4} names in 4 languages)`);
    if (args.has('--all')) for (const s of searches) console.log(`${s.url}\t${s.id} ${s.lang}`);
    else console.log('(one address per name and language; add --all to print them)');
  }
}
