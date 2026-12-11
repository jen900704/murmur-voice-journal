// scratch: fetch each candidate and print what answers. key|lang|kind|site|url|expect
import { readFileSync } from 'node:fs';
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';
const rows = readFileSync(process.argv[2], 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#')).map((l) => l.split('|').map((s) => s.trim()));
const yt = (u) => /^https:\/\/(www\.)?youtube\.com\/(watch|playlist|live)|^https:\/\/youtu\.be\//.test(u);
async function get(url, json) {
  for (let i = 0; i < 2; i++) {
    try {
      const ctl = new AbortController();
      const t = setTimeout(() => ctl.abort(), 25000);
      const res = await fetch(url, { headers: { 'user-agent': UA, accept: json ? 'application/json' : 'text/html,application/xhtml+xml,*/*;q=0.8', 'accept-language': 'en-US,en;q=0.9,zh-TW;q=0.8,ja;q=0.7,es;q=0.6' }, redirect: 'follow', signal: ctl.signal });
      const text = await res.text();
      clearTimeout(t);
      return { status: res.status, url: res.url, text };
    } catch (e) { if (i) return { status: 0, url, text: '', err: String(e.message) }; await new Promise((r) => setTimeout(r, 1500)); }
  }
}
const clean = (s) => (s || '').replace(/\s+/g, ' ').replace(/&amp;/g, '&').replace(/&#0?39;|&#x27;/g, "'").replace(/&quot;/g, '"').trim().slice(0, 140);
async function one(r) {
  const [key, lang, kind, site, url, expect] = r;
  let status, title = '', final = '', hit = '';
  if (yt(url) || /open\.spotify\.com/.test(url)) {
    const o = await get((yt(url) ? 'https://www.youtube.com/oembed?format=json&url=' : 'https://open.spotify.com/oembed?url=') + encodeURIComponent(url), true);
    status = o.status;
    try { const j = JSON.parse(o.text); title = `${j.title} [by ${j.author_name}]`; } catch (_) { title = clean(o.text); }
  } else {
    const o = await get(url);
    status = o.status; final = o.url !== url ? o.url : '';
    const m = o.text.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const og = o.text.match(/property=["']og:title["'][^>]*content=["']([^"']*)/i) || o.text.match(/content=["']([^"']*)["'][^>]*property=["']og:title/i);
    title = clean(m && m[1]) + (og ? ' // ' + clean(og[1]) : '');
    if (expect) hit = new RegExp(expect, 'i').test(o.text.replace(/<script[\s\S]*?<\/script>/gi, ' ')) ? 'HIT' : 'MISS';
    if (o.err) title = 'ERR ' + o.err;
  }
  if ((yt(url) || /spotify/.test(url)) && expect) hit = new RegExp(expect, 'i').test(title) ? 'HIT' : 'MISS';
  return [status, hit, key, lang, kind, site, url, final, title].join('\t');
}
const out = new Array(rows.length);
let next = 0;
await Promise.all(Array.from({ length: 8 }, async () => { while (next < rows.length) { const i = next++; out[i] = await one(rows[i]); } }));
console.log('RESULTS-BEGIN');
for (const l of out) console.log(l);
console.log('RESULTS-END');
