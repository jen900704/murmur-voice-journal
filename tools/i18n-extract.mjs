// Collects every string of the app with its id and keeps the locale files in step.
//
//   node tools/i18n-extract.mjs            write locales/_source.json and fill the locale files
//   node tools/i18n-extract.mjs --check    change nothing; exit 1 if a file would change
//
// How it finds the strings: it imports every module under js/ (each one registers its own
// tables with loc() in js/locale.js) and loads the data files named in DATA_FILES, then asks
// js/locale.js for every { zh, en } pair. The app reads the same registry at run time, so an id
// here is the id the app looks up.
//
// What it writes:
//   locales/_source.json   id -> { zh, en }, plus `params` for a string with {placeholders}
//                          that come from a function, `complex: true` for a function that is
//                          more than a template (it stays in code and falls back), `same: true`
//                          when zh and en are the same text (a name or a code: not translated),
//                          `inline: [..]` for languages written in the code itself (help
//                          lines), and `keep: true` for text that must stay in its own language.
//   locales/ja.json, es.json, zh-CN.json
//                          id -> translation, or null while it is missing. Existing
//                          translations are kept; new ids are added as null; ids that no longer
//                          exist are dropped. Keys are sorted, so two people filling different
//                          ids do not collide.
//   locales/_stale.json    per locale, ids whose source text changed after they were
//                          translated (with the source they were translated from). Delete an
//                          entry after checking the translation.
import { readFile, writeFile, readdir, mkdir } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
const LOCALE_FILES = ['ja', 'es', 'zh-CN'];
// Text that stays in the language it was written in: sample lines the word lists read.
const KEEP = [/^languageView\.(?:zh-TW|en|ja|es|zh-CN)?\.?samples\.\d+\.text$/, /^languageView\.samples\.\d+\.text$/];

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else if (e.name.endsWith('.js')) out.push(p);
  }
  return out.sort();
}

const locale = await import(pathToFileURL(path.join(root, 'js/locale.js')));
const problems = [];
// modules that only run in a browser (they touch the page when loaded) register nothing
const BROWSER_ONLY = new Set(['js/app.js', 'js/worker.js']);
for (const file of await walk(path.join(root, 'js'))) {
  const rel = path.relative(root, file).split(path.sep).join('/');
  const text = await readFile(file, 'utf8');
  const registers = /\bloc\(\s*['"`A-Z]/.test(text) && rel !== 'js/locale.js';
  if (BROWSER_ONLY.has(rel)) {
    if (registers) problems.push(`${rel} registers strings but cannot be loaded outside a browser: move the table to a module that can`);
    continue;
  }
  try {
    await import(pathToFileURL(file));
  } catch (e) {
    if (registers) problems.push(`${rel} registers strings but failed to load: ${e.message}`);
  }
}
for (const [file, ns] of Object.entries(locale.DATA_FILES)) locale.loc(ns, JSON.parse(await readFile(path.join(root, file), 'utf8')));

const source = {};
for (const e of locale.entries()) {
  if (source[e.id]) problems.push(`id used twice: ${e.id}`);
  const row = { zh: e.zh, en: e.en };
  if (e.params && e.params.length) row.params = e.params;
  if (e.complex) row.complex = true;
  if (e.inline && e.inline.length) row.inline = e.inline;
  if (typeof e.zh === 'string' && e.zh === e.en) row.same = true;
  if (KEEP.some((re) => re.test(e.id))) row.keep = true;
  if (e.zh === null || e.en === null) {
    if (!e.complex) problems.push(`one language missing: ${e.id}`);
  }
  source[e.id] = row;
}
const sorted = (o) => Object.fromEntries(Object.keys(o).sort().map((k) => [k, o[k]]));
const json = (o) => JSON.stringify(sorted(o), null, 1) + '\n';

// which ids a locale file holds: everything a translator can fill
export const wanted = (row, key) => !row.complex && !row.same && !row.keep && !(row.inline || []).includes(key) && typeof row.zh === 'string' && typeof row.en === 'string';

const read = async (name) => {
  try {
    return JSON.parse(await readFile(path.join(root, 'locales', name), 'utf8'));
  } catch (_) {
    return null;
  }
};
const oldSource = (await read('_source.json')) || {};
const stale = (await read('_stale.json')) || {};
const outputs = { '_source.json': json(source) };
const report = [];
for (const key of LOCALE_FILES) {
  const old = (await read(`${key}.json`)) || {};
  const next = {};
  const base = key === 'zh-CN' ? 'zh' : 'en';
  stale[key] = stale[key] || {};
  for (const [id, row] of Object.entries(source)) {
    if (!wanted(row, key)) continue;
    next[id] = typeof old[id] === 'string' && old[id] !== '' ? old[id] : null;
    if (next[id] !== null && oldSource[id] && oldSource[id][base] !== row[base] && !(id in stale[key])) stale[key][id] = oldSource[id][base];
  }
  for (const id of Object.keys(stale[key])) if (!(id in next) || next[id] === null) delete stale[key][id];
  const dropped = Object.keys(old).filter((id) => !(id in next));
  const filled = Object.values(next).filter((v) => v !== null).length;
  report.push({ locale: key, ids: Object.keys(next).length, filled, missing: Object.keys(next).length - filled, dropped: dropped.length, stale: Object.keys(stale[key]).length });
  outputs[`${key}.json`] = json(next);
}
outputs['_stale.json'] = JSON.stringify(stale, null, 1) + '\n';

const rows = Object.values(source);
const summary = {
  strings: rows.length,
  complex: rows.filter((r) => r.complex).length,
  same: rows.filter((r) => r.same).length,
  keep: rows.filter((r) => r.keep).length,
  namespaces: locale.namespaces().length,
};
if (!process.argv.includes('--quiet')) {
  console.log(`strings ${summary.strings} in ${summary.namespaces} namespaces; not for translation: same in zh and en ${summary.same}, kept in their own language ${summary.keep}, functions that stay in code ${summary.complex}`);
  for (const r of report) console.log(`${r.locale.padEnd(6)} ids ${r.ids}  filled ${r.filled}  missing ${r.missing}  dropped ${r.dropped}  stale ${r.stale}`);
  if (process.argv.includes('--complex')) for (const [id, r] of Object.entries(source)) if (r.complex) console.log('complex', id);
}
for (const p of problems) console.error('problem:', p);
if (problems.length) process.exitCode = 1;

let changed = 0;
await mkdir(path.join(root, 'locales'), { recursive: true });
for (const [name, text] of Object.entries(outputs)) {
  const now = await readFile(path.join(root, 'locales', name), 'utf8').catch(() => null);
  if (now === text) continue;
  changed++;
  if (check) console.error(`stale: locales/${name} (run node tools/i18n-extract.mjs)`);
  else await writeFile(path.join(root, 'locales', name), text);
}
if (check && changed) process.exitCode = 1;
