// Records docs/cards.gif, the README's animation of three keepsake cards. Each card is drawn
// by the app's own code (cardSvg in js/postcard.js) from a made-up worry and answers, with the
// card's own arrival motion, stepped frame by frame so the result is the same on every run.
//
// Needs Chrome and ffmpeg. Run with a local server on port 8799 (python3 -m http.server 8799):
//   CHROME_PATH=/usr/bin/google-chrome node tools/record-cards.mjs
// Options (environment):
//   BASE   where the app is served (default http://localhost:8799/)
//   OUT    the file to write (default docs/cards.gif; .webp gives an animated WebP)
import { chromium } from 'playwright';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = process.env.BASE || 'http://localhost:8799/';
const OUT = path.resolve(ROOT, process.env.OUT || 'docs/cards.gif');
const W = 1000;
const H = 236;
const FPS = 20;
const STAGGER = 700; // ms between one card's arrival and the next
const MOTION = 4200; // ms of stepped frames; the last frame is then held
const HOLD = 3; // seconds

// Made-up worries. They are not about any real person.
const CARDS = [
  {
    lensId: 'cognitive',
    topics: ['work'],
    texts: ['My report is due Friday and the laptop has been open all day', 'I checked the clock again and nothing was written', 'Split the report into three small parts'],
    line: 'Split the report into three small parts',
  },
  {
    lensId: 'person-centered',
    topics: ['family'],
    texts: ['回家以後一直在泡茶，貓在旁邊睡覺，還是不知道怎麼跟媽媽說', '我其實很累', '我可以先對自己溫柔一點'],
    line: '我可以先對自己溫柔一點',
    lang: 'zh',
  },
  {
    lensId: 'existential',
    topics: ['loss'],
    texts: ['I miss my grandmother and the walks by the sea', 'Her letters are still in the drawer', 'What mattered was the walks'],
    line: 'What mattered was the walks',
  },
];

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, locale: 'en-US', timezoneId: 'America/New_York', colorScheme: 'light', reducedMotion: 'no-preference', serviceWorkers: 'block' });
const page = await ctx.newPage();
page.on('pageerror', (e) => console.log('page error:', String(e)));
// the app's page, for its fonts and tokens; the stage below then takes the place of the app
await page.goto(BASE);
await page.locator('.view').first().waitFor();
await page.evaluate(async (cards) => {
  const { cardSvg } = await import('./js/postcard.js');
  const { LENSES } = await import('./js/lenses.js');
  const stage = document.createElement('div');
  stage.id = 'cards-stage';
  stage.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#F7F4ED;display:flex;align-items:center;justify-content:center;gap:17px';
  cards.forEach((c, i) => {
    const lens = LENSES.find((l) => l.id === c.lensId);
    const lang = c.lang || 'en';
    const date = new Intl.DateTimeFormat(lang === 'zh' ? 'zh-TW' : 'en-US', { dateStyle: 'medium' }).format(new Date('2026-11-29T12:00:00'));
    const svg = cardSvg({ seed: 'readme' + i, line: c.line, label: lens[lang].name, date, texts: c.texts, topics: c.topics, lensId: c.lensId, shift: c.shift ?? null, animate: true });
    const box = document.createElement('div');
    box.className = 'demo-card';
    box.style.cssText = 'width:312px;height:208px;border-radius:14px;overflow:hidden;border:1.5px solid #D3D4CC;line-height:0;box-sizing:content-box';
    const node = document.importNode(new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement, true);
    node.setAttribute('width', '312');
    node.setAttribute('height', '208');
    box.appendChild(node);
    stage.appendChild(box);
  });
  document.body.appendChild(stage);
  await document.fonts.ready;
  // hold every card's motion at its start; the frames below move the clock by hand
  window.__cardAnims = [...stage.querySelectorAll('.demo-card')].map((box) => box.getAnimations({ subtree: true }));
  for (const list of window.__cardAnims) for (const a of list) a.pause();
}, CARDS);
await page.waitForTimeout(300);

const tmp = mkdtempSync(path.join(tmpdir(), 'murmur-cards-'));
const frames = Math.round((MOTION / 1000) * FPS);
for (let f = 0; f <= frames; f++) {
  const t = (f * 1000) / FPS;
  await page.evaluate(
    ({ t, stagger }) => {
      window.__cardAnims.forEach((list, i) => {
        const local = t - i * stagger;
        for (const a of list) a.currentTime = Math.max(0, local);
        // a card that has not arrived yet is not on the table
        document.querySelectorAll('.demo-card')[i].style.visibility = local < 0 ? 'hidden' : 'visible';
      });
    },
    { t, stagger: STAGGER }
  );
  await page.screenshot({ path: path.join(tmp, `f${String(f).padStart(3, '0')}.png`) });
}
await browser.close();

const run = (args) => {
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error('ffmpeg failed:\n' + (r.stderr || '').slice(-2000));
};
const input = ['-framerate', String(FPS), '-i', path.join(tmp, 'f%03d.png')];
const hold = `tpad=stop_mode=clone:stop_duration=${HOLD}`;
if (OUT.endsWith('.webp')) {
  run([...input, '-vf', hold, '-c:v', 'libwebp_anim', '-lossless', '1', '-loop', '0', OUT]);
} else {
  const palette = path.join(tmp, 'palette.png');
  run([...input, '-vf', 'palettegen=max_colors=64:stats_mode=full', palette]);
  run([...input, '-i', palette, '-lavfi', `${hold}[v];[v][1:v]paletteuse=dither=none:diff_mode=rectangle`, '-loop', '0', OUT]);
}
rmSync(tmp, { recursive: true, force: true });
console.log(`${path.relative(ROOT, OUT)}  ${(statSync(OUT).size / 1024).toFixed(0)} KB  ${W}x${H}  ${(MOTION / 1000 + HOLD).toFixed(1)} s`);
