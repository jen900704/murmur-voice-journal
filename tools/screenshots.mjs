// Regenerates the README images in docs/ from the running app: the single screens (today,
// lens-question, lens, mirror, trends, journal, bedtime, postcard) and docs/screens.png, the
// strip of four screens at the top of the README. The words typed in are made up.
//
// Run with a local server on port 8799 (python3 -m http.server 8799) and:
//   CHROME_PATH=/usr/bin/google-chrome node tools/screenshots.mjs
// Options (environment):
//   BASE     where the app is served (default http://localhost:8799/)
//   LOC      en-US (default) or zh-TW
//   OUT      the folder to write to (default docs/)
// If python3 with Pillow is installed the PNGs are reduced to a 256-colour palette at the end
// (the app is drawn in flat colours, so nothing visible changes); without it they stay as taken.
// The cards animation is separate: tools/record-cards.mjs.
import { chromium } from 'playwright';
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = process.env.BASE || 'http://localhost:8799/';
const LOC = process.env.LOC === 'zh-TW' ? 'zh-TW' : 'en-US';
const zh = LOC === 'zh-TW';
const OUT = path.resolve(ROOT, process.env.OUT || 'docs');
const VIEW = { width: 390, height: 844 };
const TZ = zh ? '+08:00' : '-05:00';
const out = (n) => path.join(OUT, `${n}.png`);
mkdirSync(OUT, { recursive: true });

const T = zh
  ? {
      concern: '論文一直拖著沒寫，每天泡茶、看貓睡覺，就是打不開檔案',
      answers: ['拖延怪', '它說反正寫不好，所以我一直滑手機', '上週二很吵，我還是寫了一段'],
      sentence: '我總是覺得我應該做得更好，也許明天我們再試。',
      nightWorry: '明天早上要報告',
      nightKind: '下班後去買了喜歡的麵包',
      demo: /示範/,
      tryHeading: '試一句',
    }
  : {
      concern: 'I keep putting off my thesis chapter and drinking tea while the cat sleeps',
      answers: ['The Deadline Monster', 'It tells me I will fail anyway, so I scroll my phone instead', 'Last Tuesday I wrote one paragraph even though it was loud'],
      sentence: 'I always feel I should do better, but maybe tomorrow we can try again.',
      nightWorry: 'Presentation tomorrow morning',
      nightKind: 'Bought the bread I like after work',
      demo: /demo/i,
      tryHeading: 'Try a sentence',
    };

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const ctx = await browser.newContext({ viewport: VIEW, deviceScaleFactor: 2, locale: LOC, timezoneId: zh ? 'Asia/Taipei' : 'America/New_York', colorScheme: 'light', reducedMotion: 'reduce', serviceWorkers: 'block' });
// Headless Chrome has no speech voices, and the bedtime track would then say that it plays as
// text. A stand-in voice that makes no sound takes the place of the phone's own voice.
await ctx.addInitScript((voiceLang) => {
  const pending = new Set();
  const fake = {
    speaking: false,
    pending: false,
    paused: false,
    getVoices: () => [{ name: 'Device voice', lang: voiceLang, localService: true, default: true, voiceURI: 'device' }],
    speak(u) {
      const ms = Math.max(1200, (u.text || '').trim().length * 75) / (globalThis.__MURMUR_SPEED || 1);
      const id = setTimeout(() => {
        pending.delete(id);
        if (typeof u.onend === 'function') u.onend({});
      }, ms);
      pending.add(id);
    },
    cancel() {
      for (const id of pending) clearTimeout(id);
      pending.clear();
    },
    pause() {},
    resume() {},
    addEventListener() {},
    removeEventListener() {},
  };
  window.SpeechSynthesisUtterance = class {
    constructor(text) {
      this.text = text;
      this.volume = 1;
    }
  };
  Object.defineProperty(window, 'speechSynthesis', { value: fake, configurable: true });
}, LOC);
const page = await ctx.newPage();
page.setDefaultTimeout(15_000);
page.on('pageerror', (e) => console.log('page error:', String(e)));
const key = (k) => page.locator(`[data-key="${k}"]`);

async function go(hash) {
  await page.goto(BASE + hash);
  await page.locator('.view').first().waitFor();
  const w = key('welcome-close');
  if (await w.count()) await w.click();
}
async function snap(name) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  await page.screenshot({ path: out(name) });
}
// put an element a little below the header, so the screen opens on it
async function scrollTo(locator, gap = 76) {
  await locator.evaluate((el, gap) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - gap), gap);
}

// An afternoon. The clock is the page's own, so the date on Today is the same on every run.
await page.clock.install({ time: new Date(`2026-11-29T15:00:00${TZ}`) });

// Today
await go('#today');
await snap('today');

// 換角度: a worry, the narrative approach, the second question, then the summary with its card
await go('#lens');
await key('lens-start').click();
await page.fill('#lens-concern', T.concern);
await key('lens-worry-next').click();
await key('topic-work').click();
await key('lens-topics-next').click();
await key('lens-concern-next').click();
await key('lens-pick-all').click();
await key('pick-narrative').click();
for (let i = 0; i < 6; i++) {
  if (await page.locator('.lens-summary').count()) break;
  if (await page.locator('.scale-11').count()) await key('scale-4').click();
  else await page.fill('#lens-answer', T.answers[i] ?? T.answers[0]);
  if (i === 1) await snap('lens-question');
  await key('lens-next').click();
}
await page.locator('.lens-summary').waitFor();
await key('lens-card-art').locator('svg').waitFor();
await page.evaluate(() => window.scrollTo(0, 0));
await snap('lens');

// 語言鏡: one sentence, with the words it counts lit up
await go('#words');
await page.locator('#ll-text').pressSequentially(T.sentence);
await page.locator('[data-key="ll-lit"] mark').first().waitFor();
await page.locator('#ll-text').blur();
await scrollTo(page.getByRole('heading', { name: T.tryHeading }), 20);
await snap('mirror');

// Trends and the journal, from the synthetic demo entries
await go('#about');
await page.getByRole('button', { name: T.demo }).first().click();
await key('jmode-trends').waitFor();
await key('jmode-trends').click();
await page.waitForTimeout(600);
// past the note about the demo data, so the chart is on the screen
await page.locator('.demo-banner').evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().bottom + window.scrollY + 8));
await snap('trends');
await key('jmode-voice').click();
await page.evaluate(() => window.scrollTo(0, 0));
await snap('journal');

// Bedtime: 22:30 on the page's clock, a wind-down track playing, then the postcard
await page.clock.setSystemTime(new Date(`2026-11-29T22:30:00${TZ}`));
await go('#today');
await page.locator('[data-key="night-start"], [data-key="night-link"]').first().click();
await page.fill('#night-worry', T.nightWorry);
await key('night-theme-work').click();
await key('night-next').click();
await page.fill('#night-kind', T.nightKind);
await key('night-next').click();
await key('track-person-centered').click();
await page.locator('.view.night.playing').waitFor();
await page.clock.runFor(2500);
await snap('bedtime');
// the track lasts a few minutes; run the page's clock ahead to its end
await page.evaluate(() => (globalThis.__MURMUR_SPEED = 400));
for (let i = 0; i < 40 && !(await page.locator('.postcard svg').count()); i++) await page.clock.runFor(20_000);
await page.locator('.postcard svg').waitFor();
await page.evaluate(() => window.scrollTo(0, 0));
await snap('postcard');
await ctx.close();

// docs/screens.png: four of the screens side by side on the paper colour, 1600px wide. Only
// a hairline around each screen; no device frame and no words that the app does not show.
const STRIP = ['today', 'lens-question', 'lens', 'mirror'];
const sheet = await browser.newContext({ viewport: { width: 1600, height: 840 }, deviceScaleFactor: 1 });
const sp = await sheet.newPage();
const scale = 0.9;
const imgs = STRIP.map((n) => `<img src="data:image/png;base64,${readFileSync(out(n)).toString('base64')}" width="${VIEW.width * scale}" height="${VIEW.height * scale}" alt="">`).join('');
await sp.setContent(
  `<!doctype html><style>
  html,body{margin:0;background:#F7F4ED}
  body{width:1600px;height:840px;display:flex;align-items:center;justify-content:center;gap:40px}
  img{display:block;box-sizing:content-box;border:1px solid #D3D4CC;border-radius:18px}
  </style>${imgs}`
);
await sp.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth));
await sp.screenshot({ path: out('screens') });
await browser.close();

// Smaller files: a 256-colour palette, when Pillow is there to make one.
const names = ['today', 'lens-question', 'lens', 'mirror', 'trends', 'journal', 'bedtime', 'postcard', 'screens'];
const py = `
import sys
from PIL import Image
for p in sys.argv[1:]:
    im = Image.open(p).convert('RGB')
    im.quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(p, optimize=True)
`;
const r = spawnSync('python3', ['-c', py, ...names.map(out)], { encoding: 'utf8' });
console.log(r.status === 0 ? `screenshots written to ${path.relative(ROOT, OUT) || '.'}/ (${LOC}), palette-reduced` : `screenshots written to ${path.relative(ROOT, OUT) || '.'}/ (${LOC}); not reduced (python3 with Pillow not found)`);
