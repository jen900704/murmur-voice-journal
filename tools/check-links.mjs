// Every address in the app that leaves the device, in one list, so they can be checked again.
//   node tools/check-links.mjs           list them (no network)
//   node tools/check-links.mjs --all     the same, with every recommendation link printed
//   node tools/check-links.mjs --check   fetch each one, print what answered (a page's title; for
//                                        a video, its title and channel) and what did not
// Sources of addresses:
//   - written in the code and data (js/, data/, index.html): help lines, official resource
//     pages, the project's own pages;
//   - the recommendation links: data/recs-links.json (gentle works) and data/ideas/links.json
//     (word ideas). Each is a whole address written out by hand and read on the date in its
//     file; none is built from a name, and none is an encyclopedia or a search-result page
//     (linkProblems below is the rule, and tests/links.test.mjs runs it).
// Nothing here is called by the app; the app itself makes no request to these sites.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = new Set(process.argv.slice(2));
// some sites refuse anything that does not look like a browser
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36 murmur-link-check/2.0';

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

// the recommendation links, one row per work or idea and language
export function dataLinks() {
  const out = [];
  for (const [file, kind] of [['data/recs-links.json', 'work'], ['data/ideas/links.json', 'idea']]) {
    const data = JSON.parse(readFileSync(path.join(root, file), 'utf8'));
    for (const [id, by] of Object.entries(data.links || {})) for (const [lang, row] of Object.entries(by)) out.push({ file, what: kind, id, lang, url: row[0], kind: row[1], site: row[2], checked: data.checked });
  }
  return out;
}

// What a recommendation link may not be. Returns a reason, or '' when the address is fine.
const SHORTENERS = /^(bit\.ly|t\.co|tinyurl\.com|goo\.gl|ow\.ly|is\.gd|buff\.ly|youtu\.be|amzn\.to|reurl\.cc|lihi\d*\.(com|cc)|pse\.is|lin\.ee)$/i;
export function linkProblem(url) {
  let u;
  try {
    u = new URL(url);
  } catch (_) {
    return 'not an address';
  }
  if (u.protocol !== 'https:') return 'https only';
  if (/(^|\.)(wikipedia|wikimedia|wiktionary|wikidata)\.org$/i.test(u.hostname)) return 'an encyclopedia link';
  if (SHORTENERS.test(u.hostname.replace(/^www\./, ''))) return 'a link shortener';
  if (/\/(search|results|buscar|sch)(\/|$)/i.test(u.pathname) || [...u.searchParams.keys()].some((k) => /^(q|query|search|search_query|keyword|key|s|k)$/i.test(k))) return 'a search-result page';
  if ([...u.searchParams.keys()].some((k) => /^(tag|ref|ref_|aff|affiliate|utm_\w+|fbclid|gclid|partner|campaign)$/i.test(k))) return 'an affiliate or tracking parameter';
  if (u.username || u.password) return 'credentials in the address';
  return '';
}

async function get(url, tries = 4) {
  for (let i = 0; i < tries; i++) {
    try {
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 20000);
      const res = await fetch(url, { headers: { 'user-agent': UA, accept: 'text/html,application/json;q=0.9,*/*;q=0.5' }, redirect: 'follow', signal: ctl.signal });
      clearTimeout(timer);
      return res;
    } catch (e) {
      if (i === tries - 1) return { ok: false, status: 0, error: String(e && e.message) };
      await new Promise((r) => setTimeout(r, 3000 * (i + 1)));
    }
  }
  return { ok: false, status: 0 };
}

// what is behind an address: a video's title and channel (oEmbed), or a page's <title>
const clean = (t) => String(t || '').replace(/\s+/g, ' ').replace(/&amp;/g, '&').replace(/&#0?39;|&#x27;|&rsquo;/g, "'").replace(/&quot;/g, '"').trim().slice(0, 120);
async function describe(url) {
  const embed = /^https:\/\/www\.youtube\.com\/(watch|playlist)\?/.test(url) ? 'https://www.youtube.com/oembed?format=json&url=' : /^https:\/\/open\.spotify\.com\//.test(url) ? 'https://open.spotify.com/oembed?url=' : null;
  if (embed) {
    const res = await get(embed + encodeURIComponent(url));
    if (!res.ok) return { ok: false, status: res.status, title: '' };
    const j = await res.json().catch(() => ({}));
    return { ok: !!j.title, status: res.status, title: clean(j.title) + (j.author_name ? ` [${clean(j.author_name)}]` : '') };
  }
  const res = await get(url);
  const text = res.ok ? await res.text().catch(() => '') : '';
  const m = text.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return { ok: !!res.ok, status: res.status, title: clean(m && m[1]), error: res.error };
}

async function check() {
  const written = writtenUrls();
  const links = dataLinks();
  const recommended = new Set(links.map((l) => l.url));
  const bad = [];
  const closed = [];
  let ok = 0;
  const one = async (url, where, show) => {
    // the model API takes no GET
    if (/^https:\/\/api\.anthropic\.com(\/|$)/.test(url)) return;
    const d = await describe(url);
    if (d.ok) {
      ok++;
      if (show) console.log(`  ${where}\t${url}\t${d.title}`);
    } else if ([401, 403, 405, 429, 503].includes(d.status)) {
      // an address that turns a script away still proves the host is there; it is listed so a
      // person can open it
      closed.push(`${d.status} ${url} (${where})`);
    } else bad.push(`${d.status || 'no answer'} ${url} (${where})${d.error ? ' ' + d.error : ''}`);
  };
  const jobs = [];
  for (const [url, files] of written) if (!recommended.has(url)) jobs.push([url, [...files].join(', '), false]);
  const seen = new Set();
  for (const l of links) {
    if (seen.has(l.url)) continue;
    seen.add(l.url);
    jobs.push([l.url, `${l.what} ${l.id} ${l.lang}`, true]);
  }
  let next = 0;
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (next < jobs.length) await one(...jobs[next++]);
  }));
  console.log(`${ok} addresses answered, ${closed.length} turned a script away, ${bad.length} did not answer`);
  for (const c of closed) console.log('  closed to scripts: ' + c);
  for (const b of bad) console.log('  ' + b);
  return bad.length;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (args.has('--check')) {
    process.exitCode = (await check()) ? 1 : 0;
  } else {
    const written = writtenUrls();
    const links = dataLinks();
    const recommended = new Set(links.map((l) => l.url));
    const rest = [...written].filter(([url]) => !recommended.has(url)).sort();
    console.log(`# written in code and data (${rest.length})`);
    for (const [url, files] of rest) console.log(`${url}\t${[...files].join(', ')}`);
    for (const what of ['work', 'idea']) {
      const rows = links.filter((l) => l.what === what);
      console.log(`\n# links for the ${what === 'work' ? 'gentle works' : 'word ideas'} (${rows.length} addresses for ${new Set(rows.map((l) => l.id)).size} ${what}s, read ${rows[0] ? rows[0].checked : 'never'})`);
      if (args.has('--all')) for (const l of rows) console.log(`${l.url}\t${l.id} ${l.lang} ${l.kind} ${l.site}`);
      else console.log('(add --all to print them)');
    }
  }
}
