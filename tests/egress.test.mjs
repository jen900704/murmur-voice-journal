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

console.log(`\n${passed} passed`);
