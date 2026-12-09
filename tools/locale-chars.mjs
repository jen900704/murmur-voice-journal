// Prints every character the Simplified Chinese interface can show, for tools/subset-font.py
// (--locale zh-CN): each string of locales/_source.json as zh-CN reads it (its own entry in
// locales/zh-CN.json, or the Traditional text through js/zh-t2s.js), the help lines and region
// names written in js/safety.js, and the words Intl writes into dates.
//   node tools/locale-chars.mjs zh-CN
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const code = process.argv[2];
if (code !== 'zh-CN') {
  console.error('usage: node tools/locale-chars.mjs zh-CN');
  process.exit(1);
}
const load = (p) => import(pathToFileURL(path.join(root, p)));
const json = async (p) => JSON.parse(await readFile(path.join(root, p), 'utf8'));
const { toSimplified } = await load('js/zh-t2s.js');
const { resourcesFor, regionLabel, REGIONS } = await load('js/safety.js');
const source = await json('locales/_source.json');
const own = await json('locales/zh-CN.json');

const chars = new Set('年月日星期周一二三四五六天上午下午时分秒今昨明');
const add = (s) => {
  for (const ch of String(s || '')) chars.add(ch);
};
for (const [id, row] of Object.entries(source)) {
  if (row.keep) continue; // sample lines stay in their own language and are not interface text
  add(typeof own[id] === 'string' ? own[id] : typeof row.zh === 'string' ? toSimplified(row.zh) : '');
}
for (const region of REGIONS) {
  // (written in Traditional in the code and shown through the same map)
  add(toSimplified(regionLabel(region, 'zh-CN')));
  for (const r of resourcesFor('zh-CN', region)) add(toSimplified(`${r.label}${r.display || ''}`));
}
// the five-word card's names are set in the title face, read from the zh bank through the map
{
  const bank = (await load('js/oracle/bank-zh.js')).default;
  for (const m of Object.values(bank.motifs)) for (const n of m.n) add(toSimplified(n));
  add('心签');
}
process.stdout.write([...chars].filter((ch) => ch >= '　').sort().join(''));
