// scratch: look for videos on YouTube for each fixed name, keep one from a verified channel whose title names the thing
import { readFileSync } from 'node:fs';
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';
const ideas = JSON.parse(readFileSync('data/ideas/items.json', 'utf8'));
const recs = JSON.parse(readFileSync('data/recs.json', 'utf8'));
const bare = (t) => String(t).replace(/^(?:an?|the|some|el|la|los|las|un|una|unos|unas)\s+/i, '').trim();
const Q = {
  listen: { en: (x) => `${x} music` },
  instrument: { en: (x) => `${x} performance`, zh: (x) => `${x} 演奏`, ja: (x) => `${x} 演奏` },
  craft: { en: (x) => `${x} for beginners tutorial`, zh: (x) => `${x} 教學 新手`, ja: (x) => `${x} 作り方 初心者`, es: (x) => `${x} para principiantes tutorial` },
  cook: { en: (x) => `how to make ${x} recipe`, zh: (x) => `${x} 做法 食譜`, ja: (x) => `${x} 作り方 レシピ`, es: (x) => `receta ${x}` },
  lookup: { en: (x) => `${x} explained`, zh: (x) => `${x} 介紹`, ja: (x) => `${x} 解説`, es: (x) => `${x} explicación` },
  move: { en: (x) => `${x} for beginners`, zh: (x) => `${x} 入門 教學`, ja: (x) => `${x} 初心者 やり方`, es: (x) => `${x} para principiantes` },
  game: { en: (x) => `how to play ${x}`, zh: (x) => `${x} 玩法 規則`, ja: (x) => `${x} 遊び方 ルール`, es: (x) => `cómo jugar ${x}` },
  watch: { en: (x) => `${x} documentary`, zh: (x) => `${x} 紀錄片`, ja: (x) => `${x} ドキュメンタリー`, es: (x) => `${x} documental` },
};
const GL = { en: ['en', 'US'], zh: ['zh-TW', 'TW'], ja: ['ja', 'JP'], es: ['es', 'ES'] };
const jobs = [];
for (const row of ideas.items) {
  const g = ideas.groups[row[0]];
  if (!Q[g.id]) continue;
  const term = { en: row[2], zh: row[3], ja: row[4], es: row[5] };
  for (const [lang, f] of Object.entries(Q[g.id])) jobs.push({ key: `${g.id}-${row[1]}`, lang, term: bare(term[lang]), q: f(bare(term[lang])), max: g.id === 'listen' ? 4 * 3600 : 3600 });
}
for (const it of recs.items) {
  const music = ['music', 'album'].includes(it.type);
  jobs.push({ key: `rec:${it.id}`, lang: 'en', term: it.title.en, q: `${it.title.en} ${it.creator || ''} ${music ? 'official' : it.type === 'book' ? 'author talk' : 'official trailer'}`, max: 4 * 3600, type: it.type });
  if (it.title.zh) jobs.push({ key: `rec:${it.id}`, lang: 'zh', term: it.title.zh, q: `${it.title.zh} ${it.type === 'book' ? '書' : '預告'}`, max: 4 * 3600, type: it.type });
  if (it.title.orig && /[぀-ヿ]/.test(it.title.orig)) jobs.push({ key: `rec:${it.id}`, lang: 'ja', term: it.title.orig, q: `${it.title.orig} 予告`, max: 4 * 3600, type: it.type });
}
const secs = (t) => (t || '').split(':').reduce((a, b) => a * 60 + Number(b), 0);
function collect(node, out) {
  if (!node || typeof node !== 'object') return;
  if (node.videoRenderer) {
    const v = node.videoRenderer;
    out.push({ id: v.videoId, title: (v.title && v.title.runs || []).map((r) => r.text).join(''), ch: v.ownerText && v.ownerText.runs && v.ownerText.runs[0].text, len: v.lengthText && v.lengthText.simpleText, ok: JSON.stringify(v.ownerBadges || '').includes('VERIFIED'), views: v.viewCountText && (v.viewCountText.simpleText || '') });
    return;
  }
  for (const k of Object.keys(node)) collect(node[k], out);
}
async function search(job) {
  const [hl, gl] = GL[job.lang];
  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(job.q)}&hl=${hl}&gl=${gl}&sp=EgIQAQ%253D%253D`;
  for (let i = 0; i < 4; i++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(15000), headers: { 'user-agent': UA, 'accept-language': `${hl},en;q=0.5`, cookie: 'CONSENT=YES+1; SOCS=CAI' } });
      const text = await res.text();
      const m = text.match(/var ytInitialData = (\{[\s\S]*?\});<\/script>/);
      if (!m) throw new Error('no data ' + res.status);
      const out = [];
      collect(JSON.parse(m[1]), out);
      return out;
    } catch (e) { if (i === 3) return { err: String(e.message) }; await new Promise((r) => setTimeout(r, 4000 * (i + 1))); }
  }
}
const norm = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');
const lines = new Array(jobs.length);
let next = 0;
let errs = 0;
const t0 = Date.now();
const only = process.env.ONLY ? new RegExp(process.env.ONLY) : null;
console.log('RESULTS-BEGIN', jobs.length);
await Promise.all(Array.from({ length: 1 }, async () => {
  while (next < jobs.length) {
    const i = next++;
    const job = jobs[i];
    if (only && !only.test(job.key + ' ' + job.lang)) continue;
    if (process.env.SLICE && i % 10 !== Number(process.env.SLICE)) continue;
    if (errs > 30) { console.log('STOP too many errors'); process.exit(0); }
    if (Date.now() - t0 > 20 * 60000) { console.log('STOP time'); process.exit(0); }
    const res = await search(job);
    if (res.err) { errs++; console.log(`${job.key}\t${job.lang}\tERR ${res.err}`); continue; }
    const good = res.filter((v) => v.ok && v.len && secs(v.len) >= 75 && secs(v.len) <= job.max && norm(v.title).includes(norm(job.term).replace(/s$/, '')));
    const show = good.slice(0, 2).map((v) => `${v.id}\t${v.len}\t${v.ch}\t${v.title.slice(0, 90)}`).join('\t|| ');
    console.log(`${job.key}\t${job.lang}\t${job.term}\t${show || 'NONE (' + res.length + ' results, ' + res.filter((v) => v.ok).length + ' verified)'}`);
    await new Promise((r) => setTimeout(r, 1200));
  }
}));
console.log('RESULTS-END');
