// Every place that can send text to a language model must have a row in PRIVACY.md's egress
// table. Adding a model caller without saying so in PRIVACY.md fails here.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const privacy = read('PRIVACY.md');
const table = privacy.slice(privacy.indexOf('### AI features'), privacy.indexOf('## The research modules'));
const rows = new Set([...table.matchAll(/^\| [^|]+ \| `(\w+)` \|/gm)].map((m) => m[1]));
const files = readdirSync(new URL('../js/', import.meta.url)).filter((f) => f.endsWith('.js'));
let passed = 0;
const test = (name, fn) => {
  fn();
  passed++;
  console.log('ok   ', name);
};

// the exported function that encloses a position in a file
const owner = (src, at) => {
  let name = null;
  for (const m of src.matchAll(/^export (?:async )?function (\w+)/gm)) if (m.index < at) name = m[1];
  return name;
};

test('every function that asks a model for text has a row in PRIVACY.md', () => {
  const callers = new Set();
  for (const f of files) {
    const src = read(`js/${f}`);
    for (const m of src.matchAll(/provider\.complete\(/g)) callers.add(owner(src, m.index));
    // direct calls to the API helper (the definition itself and provider wrappers aside)
    for (const m of src.matchAll(/await callModel\(/g)) {
      const fn = owner(src, m.index);
      if (fn !== 'keyProvider') callers.add(fn);
    }
  }
  assert.ok(callers.size >= 5, [...callers].join(', '));
  for (const c of callers) assert.ok(c && rows.has(c), `no PRIVACY.md egress row for ${c}`);
  for (const r of rows) assert.ok(callers.has(r), `PRIVACY.md lists ${r}, which no longer calls a model`);
});

test('only the two known modules can reach the API, and the CSP allows no other host', () => {
  const reach = files.filter((f) => /api\.anthropic\.com|callModel\(/.test(read(`js/${f}`))).sort();
  for (const f of reach) assert.ok(['ai-chat.js', 'lens-llm.js', 'lens-view.js', 'app.js'].includes(f), `${f} reaches the model API`);
  const csp = read('index.html').match(/connect-src ([^;]+);/)[1];
  assert.equal(csp.trim(), "'self' https://api.anthropic.com");
});

test('the consent text names what is sent, and no absolute "nothing leaves" line remains', () => {
  const i18n = read('js/i18n.js');
  assert.ok(/aiEnable: '用 AI 功能時把文字送到 Anthropic/.test(i18n));
  assert.ok(/aiEnable: 'Send text to Anthropic for AI features/.test(i18n));
  assert.ok(!/聲音日記和睡前紀錄永遠不會被傳送|Voice entries and bedtime notes are never sent/.test(i18n));
  for (const [name, text] of [['index.html', read('index.html')], ['manifest', read('manifest.webmanifest')], ['PRIVACY.md', privacy]]) {
    assert.ok(!/Nothing leaves your device|Everything stays on your device|no third-party requests/.test(text), name);
  }
  // the Today question may use recent notes with a key only behind its own switch
  const app = read('js/app.js');
  assert.ok(/aiEnabled: state\.aiEnabled && state\.aiUseNotes === true/.test(app));
});

test('一起玩 (js/modes/) never reaches model code, directly or through what it imports', () => {
  const start = readdirSync(new URL('../js/modes/', import.meta.url)).filter((f) => f.endsWith('.js')).map((f) => `js/modes/${f}`);
  assert.ok(start.length >= 8);
  const seen = new Set();
  const queue = [...start];
  while (queue.length) {
    const p = queue.pop();
    if (seen.has(p)) continue;
    seen.add(p);
    for (const m of read(p).matchAll(/(?:from\s+|import\s*\(\s*)['"](\.{1,2}\/[^'"]+)['"]/g)) queue.push(new URL(m[1], `file:///${p}`).pathname.slice(1));
  }
  for (const p of seen) assert.ok(!/(?:ai-chat|lens-llm|rag|lens-view|language-view)\.js$/.test(p), `js/modes reaches ${p}`);
  assert.ok(seen.has('js/safety.js'));
});

// ---------- next-step paths and the support map (js/paths/, js/support-map*.js) ----------
// Everything a set of files can load, through static and dynamic imports.
const reach = (start) => {
  const seen = new Set();
  const queue = [...start];
  while (queue.length) {
    const p = queue.pop();
    if (seen.has(p)) continue;
    seen.add(p);
    for (const m of read(p).matchAll(/(?:from\s+|import\s*\(\s*)['"](\.{1,2}\/[^'"]+)['"]/g)) queue.push(new URL(m[1], `file:///${p}`).pathname.slice(1));
  }
  return seen;
};
const inDir = (dir) => readdirSync(new URL(`../${dir}/`, import.meta.url)).filter((f) => f.endsWith('.js')).map((f) => `${dir}/${f}`);

test('the support map and the paths never reach model code, the donation export or the relationship modes', () => {
  const mine = [...inDir('js/paths'), 'js/support-map.js', 'js/support-map-view.js'];
  assert.ok(mine.length >= 12);
  const seen = reach(mine);
  for (const p of seen) assert.ok(!/(?:ai-chat|lens-llm|rag|donation|policy|lens-view|language-view|written|search)\.js$|^js\/modes\//.test(p), `the next-step tools reach ${p}`);
  assert.ok(seen.has('js/safety.js'), 'free text there goes through the risk screen');
  // the data file of the map imports nothing but the language helper (js/locale.js has no
  // storage and no network of its own beyond reading its own locale file)
  assert.deepEqual([...read('js/support-map.js').matchAll(/^import .* from '([^']+)';$/gm)].map((m) => m[1]), ['./locale.js']);
  assert.ok(!/import\(/.test(read('js/support-map.js')));
});

test('model code, the donation export, shared cards, the 語言鏡, search and the modes never load or read the support map', () => {
  const others = ['js/ai-chat.js', 'js/lens-llm.js', 'js/rag.js', 'js/donation.js', 'js/postcard.js', 'js/scene.js', 'js/search.js', 'js/language-view.js', 'js/composer.js', 'js/extras.js', 'js/night-view.js', ...inDir('js/langlab'), ...inDir('js/modes')];
  const seen = reach(others);
  for (const p of seen) {
    assert.ok(!/support-map|^js\/paths\//.test(p), `${p} is reachable from model, donation, sharing or modes code`);
    const src = read(p);
    assert.ok(!/supportMap|listRecords\(|['"]paths['"]/.test(src), `${p} reads the support map or the saved paths`);
  }
  // the two files that call a model directly do not pass anything of the tools along: the
  // only place js/app.js names them is the backup file, About's row and delete-all
  const app = read('js/app.js');
  const named = app.split('\n').filter((l) => /paths\/|\bsupportMap\b|support-map/.test(l) && !/^\s*\/\//.test(l));
  for (const l of named) assert.ok(/paths\/store\.js'\)\.then\(\(m\) => m\.(?:exportForBackup|importFromBackup)\(db|paths\/entry\.js'\)\.then\(\(m\) => holder\.replaceChildren\(m\.aboutRow|data\.paths \|\| data\.supportMap/.test(l), `js/app.js: ${l.trim()}`);
  const lens = read('js/lens-view.js');
  // js/lens-view.js also imports the model helpers, so what it hands the tools is listed here:
  // no provider, no key, no model call; and nothing comes back from them into its own state
  const ctx = lens.slice(lens.indexOf('const ctx = {'), lens.indexOf('const load = name ==='));
  assert.ok(ctx.length > 100 && !/provider|callModel|aiEnabled|llm|ai\b|st\.answers|sessions/.test(ctx), 'the tools get no model access');
  for (const fn of ['adaptQuestions', 'followUp', 'personalSummary', 'personalQuestion']) {
    for (const m of lens.matchAll(new RegExp(`${fn}\\(\\{[^}]*\\}`, 'g'))) assert.ok(!/\bext[.[]|pathsEntry|supportMap/.test(m[0]), `${fn} is given something of the tools`);
  }
  // the donation package is built from entries, sessions and nights only
  assert.ok(/buildDonation\(\{ entries = \[\], sessions = \[\], nights = \[\] \}/.test(read('js/donation.js')));
});

console.log(`\n${passed} passed`);
