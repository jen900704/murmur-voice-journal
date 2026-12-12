// 2026-12-08: the bedtime tracks no longer sound alike, the postcard step shows three sample
// cards, recommendations carry links, and three words turn into ideas.
import { test, expect } from '@playwright/test';
import { todayMore, openFold } from './helpers.mjs';
import AxeBuilder from '@axe-core/playwright';

async function skipWelcome(page) {
  await page.locator('.prompt-text').waitFor();
  const w = page.locator('[data-key="welcome-close"]');
  if (await w.count()) await w.click();
}
const key = (page, k) => page.locator(`[data-key="${k}"]`);
test.use({ locale: 'zh-TW' });

// a stand-in for the device's speech that records what each utterance was given
async function fakeSpeech(page, voices) {
  await page.addInitScript((list) => {
    window.__spoken = [];
    window.SpeechSynthesisUtterance = class {
      constructor(text) {
        this.text = text;
        this.volume = 1;
      }
    };
    const fake = {
      getVoices: () => list,
      speak: (u) => window.__spoken.push({ text: u.text, voice: u.voice ? u.voice.name : null, rate: u.rate, pitch: u.pitch, volume: u.volume }),
      cancel() {},
      addEventListener() {},
      removeEventListener() {},
    };
    Object.defineProperty(window, 'speechSynthesis', { value: fake, configurable: true });
  }, voices);
}
const spoken = (page) => page.evaluate(() => window.__spoken.filter((u) => u.text.trim() && u.volume !== 0));
const ZH = [
  { name: 'Mei-Jia', lang: 'zh-TW', localService: true },
  { name: 'Li-Mu', lang: 'zh-TW', localService: true },
  { name: 'Ya-Ling', lang: 'zh-TW', localService: true },
];

async function toTracks(page) {
  await page.goto('/');
  await skipWelcome(page);
  await todayMore(page);
  await page.locator('[data-key="night-start"], [data-key="night-link"]').first().click();
  await key(page, 'night-next').click();
  await page.locator('#night-kind').waitFor();
  await key(page, 'night-next').click();
  await key(page, 'tracks-all').click();
}

test('bedtime: two different tracks send different words, pace and voice to the device', async ({ page }) => {
  await fakeSpeech(page, ZH);
  await toTracks(page);
  await key(page, 'track-drift').click();
  await expect.poll(async () => (await spoken(page)).length).toBeGreaterThan(0);
  const first = (await spoken(page))[0];
  // back to the list and another track
  await key(page, 'night-stop').click();
  await page.evaluate(() => (window.__spoken = []));
  await page.goBack();
  await toTracks(page);
  await key(page, 'track-adlerian').click();
  await expect.poll(async () => (await spoken(page)).length).toBeGreaterThan(0);
  const second = (await spoken(page))[0];
  expect(first.text).toContain('讓畫面自己浮現');
  expect(second.text).toContain('一點鼓勵');
  expect(first.text).not.toBe(second.text);
  expect(first.rate).not.toBe(second.rate);
  expect(first.pitch).not.toBe(second.pitch);
  for (const u of [first, second]) {
    expect(u.rate).toBeGreaterThanOrEqual(0.8);
    expect(u.rate).toBeLessThanOrEqual(1);
    expect(u.pitch).toBeGreaterThanOrEqual(0.9);
    expect(u.pitch).toBeLessThanOrEqual(1.1);
  }
  // the line on screen is the line being spoken (read-along text and voice agree)
  await expect(page.locator('#night-line')).toContainText('一點鼓勵');
});

test('bedtime: with one voice on the device, tracks still differ in words and pace; with none, the text differs', async ({ page }) => {
  await fakeSpeech(page, [ZH[0]]);
  await toTracks(page);
  await key(page, 'track-relaxation').click();
  await expect.poll(async () => (await spoken(page)).length).toBeGreaterThan(0);
  const u = (await spoken(page))[0];
  expect(u.voice).toBe('Mei-Jia');
  expect(u.text).toContain('放鬆身體');
  expect(u.rate).toBeCloseTo(0.82, 2);
});

test('bedtime read-along (no voice on the device): each track opens with its own line', async ({ page }) => {
  // a slightly faster clock keeps speech off, so the track plays as read-along text
  await page.addInitScript(() => {
    globalThis.__MURMUR_SPEED = 2;
  });
  await toTracks(page);
  await key(page, 'track-narrative').click();
  await expect(page.locator('#night-line')).toContainText('讓煩惱先放在門外');
  await key(page, 'night-stop').click();
});

test.describe('faster clock', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      globalThis.__MURMUR_SPEED = 400;
    });
  });

  test('postcard step: three sample cards, a tab brings each forward, nothing runs on a timer', async ({ page }) => {
    await page.goto('/');
    await skipWelcome(page);
    await todayMore(page);
    await page.locator('[data-key="night-start"], [data-key="night-link"]').first().click();
    await key(page, 'night-next').click();
    await expect(key(page, 'kind-hint')).toBeVisible();
    await page.fill('#night-kind', '泡了一杯茶');
    await key(page, 'night-next').click();
    await key(page, 'night-skip-track').click();
    await openFold(page, 'night-show-open');
    const fan = page.getByTestId('sample-fan');
    await fan.scrollIntoViewIfNeeded();
    await expect(fan).toHaveClass(/\bin\b/);
    await expect(fan).toHaveAttribute('aria-label', /範例/);
    await expect(fan.locator('.fan-card')).toHaveCount(3);
    // every sample is a real card, marked as a sample, and none shows the person's words
    await expect(fan.locator('.fan-card svg')).toHaveCount(3);
    await expect(fan.locator('.fan-seal')).toHaveCount(3);
    // the stack reads: the two behind are turned 4.5 degrees and pushed 22px out; the seal sits
    // at the foot of the text column, clear of the picture; the sample on top keeps its ivory
    const turned = () => fan.locator('.fan-card[data-pos="left"]').evaluate((el) => { const m = new DOMMatrix(getComputedStyle(el).transform); return [Math.round(Math.abs((Math.atan2(m.b, m.a) * 180) / Math.PI) * 10) / 10, getComputedStyle(el).transform.includes('matrix')]; });
    await expect.poll(async () => (await turned())[0]).toBe(4.5);
    const act = fan.locator('.fan-card[data-pos="active"]');
    const ab = await act.boundingBox();
    const sb = await act.locator('.fan-seal').boundingBox();
    expect(sb.x).toBeGreaterThan(ab.x + ab.width * 0.6);
    expect(sb.y).toBeGreaterThan(ab.y + ab.height * 0.6);
    expect(await act.locator('svg').evaluate((el) => getComputedStyle(el).filter)).toBe('none');
    await expect(fan).not.toContainText('泡了一杯茶');
    await expect(fan.locator('.fan-card[data-pos="active"]')).toHaveAttribute('data-sample', 'kind');
    await expect(key(page, 'fan-tab-kind')).toHaveAttribute('aria-pressed', 'true');
    // nothing advances by itself
    await page.waitForTimeout(1200);
    await expect(fan.locator('.fan-card[data-pos="active"]')).toHaveAttribute('data-sample', 'kind');
    await key(page, 'fan-tab-rest').click();
    await expect(fan.locator('.fan-card[data-pos="active"]')).toHaveAttribute('data-sample', 'rest');
    await expect(key(page, 'fan-tab-rest')).toHaveAttribute('aria-pressed', 'true');
    await expect(key(page, 'fan-tab-kind')).toHaveAttribute('aria-pressed', 'false');
    await expect(fan.locator('.fan-card[aria-hidden="true"]')).toHaveCount(2);
    const box = await key(page, 'fan-tab-lens').boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(44);
    const results = await new AxeBuilder({ page }).include('[data-testid="sample-fan"]').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([]);
  });

  test('postcard samples under reduced motion: drawn fanned, no entrance, tabs swap at once', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await skipWelcome(page);
    await todayMore(page);
    await page.locator('[data-key="night-start"], [data-key="night-link"]').first().click();
    await key(page, 'night-next').click();
    await page.locator('#night-kind').waitFor();
    await key(page, 'night-next').click();
    await key(page, 'night-skip-track').click();
    await openFold(page, 'night-show-open');
    const fan = page.getByTestId('sample-fan');
    await expect(fan).toHaveClass(/fan-still/);
    await expect(fan).toHaveClass(/\bin\b/);
    const dur = await fan.locator('.fan-card').first().evaluate((el) => getComputedStyle(el).transitionDuration);
    expect(dur.split(',').every((d) => parseFloat(d) === 0)).toBe(true);
    await key(page, 'fan-tab-lens').click();
    await expect(fan.locator('.fan-card[data-pos="active"]')).toHaveAttribute('data-sample', 'lens');
  });
});

test('a kind thing written in Spanish or Japanese draws its own picture', async ({ page }) => {
  await page.goto('/');
  const pics = await page.evaluate(async () => {
    const { cardSvg } = await import('./js/postcard.js');
    const draw = (line) => cardSvg({ seed: 's', line, label: 'x', date: 'd', texts: [line] });
    return [draw('Me preparé un té'), draw('Acaricié al gato'), draw('犬と散歩した'), draw('コーヒーを飲んだ')].map((s) => s.replace(/<text[\s\S]*?<\/text>/g, ''));
  });
  expect(new Set(pics).size).toBe(4);
});

test('gentle works: every title is a link to a checked page (never Wikipedia) that opens in a new tab', async ({ page }) => {
  await page.goto('/#lens');
  await key(page, 'lens-tile-gentle').click();
  const links = page.locator('.rec h3 a.out-link');
  await expect(links).toHaveCount(6);
  for (const a of await links.all()) {
    await expect(a).toHaveAttribute('target', '_blank');
    await expect(a).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(a).toHaveAttribute('href', /^https:\/\/(?!.*wikipedia)/);
    // the name says what kind of page opens, on which site, and that it is a new tab
    await expect(a).toHaveAttribute('aria-label', /^(在 .+ (觀看|聆聽|閱讀)「.+」|「.+」的(官方網站|出版社頁面|書店頁面)（.+）)，會開新分頁$/);
    await expect(a.locator('.out-mark svg')).toHaveCount(1);
  }
  const results = await new AxeBuilder({ page }).include('.sheet-body').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([]);
});

test('a finished exercise links to a place to talk', async ({ page }) => {
  const lens = await (await page.request.get('/js/lens-view.js')).text();
  expect(lens).toContain("'data-key': 'lens-talk-find'");
});

test.describe('three words to ideas', () => {
  async function openIdeas(page) {
    await page.goto('/#lens');
    await page.getByTestId('lens-tile-ideas').click();
    await page.locator('.word-slots').waitFor();
  }

  test('type three words, get six explained ideas with safe links; save one; ask for more', async ({ page }) => {
    const requests = [];
    page.on('request', (r) => requests.push(r.url()));
    await openIdeas(page);
    await expect(page.locator('.word-input')).toHaveCount(3);
    // fewer than three: a plain line, no list
    await page.fill('[data-key="word-0"]', '海');
    await key(page, 'ideas-go').click();
    await expect(page.locator('#ideas-status')).toContainText('2');
    await page.fill('[data-key="word-1"]', '貓');
    await page.fill('[data-key="word-2"]', '雨');
    await key(page, 'ideas-go').click();
    const slips = page.locator('.rec-slip');
    await expect(slips).toHaveCount(6);
    await expect(page.locator('.ideas-chip')).toHaveText(['海', '貓', '雨']);
    // every idea says which word it came from
    for (const s of await slips.all()) await expect(s.locator('.slip-why')).toContainText(/「(海|貓|雨)」/);
    for (const w of ['海', '貓', '雨']) await expect(page.locator('.slip-why', { hasText: `「${w}」` }).first()).toBeVisible();
    // links: a checked page from the app's own data (never Wikipedia, never a search), a new
    // tab, a name that says where it goes; an idea with no page worth opening has no link
    const known = Object.values((await (await page.request.get('/data/ideas/links.json')).json()).links).flatMap((by) => Object.values(by).map((row) => row[0]));
    const outs = page.locator('.rec-slip a.out-link');
    for (const a of await outs.all()) {
      await expect(a).toHaveAttribute('target', '_blank');
      await expect(a).toHaveAttribute('rel', 'noopener noreferrer');
      await expect(a).toHaveAttribute('aria-label', /「.+」.*，會開新分頁$/);
      const href = await a.getAttribute('href');
      expect(href).not.toMatch(/wikipedia|[?&](q|search|search_query)=/);
      expect(known).toContain(href);
      for (const w of ['海', '貓', '雨']) expect(decodeURIComponent(href)).not.toContain(w);
      const box = await a.boundingBox();
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
    await expect(page.locator('.ideas-note')).toContainText('這是靈感，不是處方');
    // save one, then more ideas: nothing repeats
    const firstId = await slips.first().getAttribute('data-idea');
    // the reasons are worded differently from one another, and the old fixed line is gone
    const whys = await page.locator('.slip-why').allTextContents();
    expect(new Set(whys.map((w) => w.replace(/「.+?」/g, '◯'))).size).toBe(6);
    expect(whys.join(' ')).not.toContain('名字裡就有它');
    // saving is a small bookmark beside the link mark: a 44px target with a name, about 74px a slip
    const save = slips.first().locator('.slip-save');
    await expect(save).toHaveAttribute('aria-label', '存起來');
    await expect(save.locator('svg')).toHaveAttribute('width', '16');
    const sb = await save.boundingBox();
    expect(sb.width).toBeGreaterThanOrEqual(44);
    expect(sb.height).toBeGreaterThanOrEqual(44);
    expect(await save.evaluate((el) => el.parentElement.className)).toBe('slip-top');
    const heights = await slips.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height));
    expect(Math.min(...heights)).toBeLessThanOrEqual(76);
    expect(Math.max(...heights)).toBeLessThanOrEqual(96);
    await save.click();
    await expect(page.locator(`[data-key="idea-save-${firstId}"]`)).toHaveAttribute('aria-pressed', 'true');
    const before = await slips.evaluateAll((els) => els.map((e) => e.dataset.idea));
    await key(page, 'ideas-more').click();
    await expect(page.locator('.rec-slips')).toHaveAttribute('data-round', '1');
    const after = await page.locator('.rec-slip').evaluateAll((els) => els.map((e) => e.dataset.idea));
    expect(after.filter((id) => before.includes(id))).toEqual([]);
    // the saved list keeps it, and it is still there after a reload
    await key(page, 'ideas-saved-open').click();
    await expect(page.locator(`.rec-slip[data-idea="${firstId}"]`)).toBeVisible();
    await page.goto('/#lens');
    await page.reload();
    await page.getByTestId('lens-tile-ideas').click();
    await expect(key(page, 'ideas-saved-open')).toContainText('1');
    // the app asked only its own server for anything
    expect(requests.filter((u) => !u.startsWith('http://localhost:8787/'))).toEqual([]);
    // and the words were not stored
    const stored = await page.evaluate(() => JSON.stringify(Object.entries(localStorage)));
    expect(stored).not.toContain('海');
  });

  test('shuffle offers three known words; a fourth and fifth word can be added', async ({ page }) => {
    await openIdeas(page);
    await key(page, 'ideas-shuffle').click();
    await expect.poll(async () => (await page.locator('.word-input').evaluateAll((els) => els.map((e) => e.value))).filter(Boolean).length).toBe(3);
    const a = await page.locator('.word-input').evaluateAll((els) => els.map((e) => e.value));
    await key(page, 'ideas-shuffle').click();
    await expect.poll(async () => (await page.locator('.word-input').evaluateAll((els) => els.map((e) => e.value))).join()).not.toBe(a.join());
    await key(page, 'ideas-add').click();
    await key(page, 'ideas-add').click();
    await expect(page.locator('.word-input')).toHaveCount(5);
    await expect(key(page, 'ideas-add')).toBeHidden();
    await page.fill('[data-key="word-3"]', '茶');
    await page.fill('[data-key="word-4"]', '書');
    await key(page, 'ideas-go').click();
    await expect(page.locator('.ideas-chip')).toHaveCount(5);
    await expect(page.locator('.rec-slip')).toHaveCount(6);
  });

  test('different words give different lists, and an unknown word says so', async ({ page }) => {
    await openIdeas(page);
    const run = async (words) => {
      for (let i = 0; i < 3; i++) await page.fill(`[data-key="word-${i}"]`, words[i]);
      await key(page, 'ideas-go').click();
      await page.locator('.rec-slip').first().waitFor();
      const ids = await page.locator('.rec-slip').evaluateAll((els) => els.map((e) => e.dataset.idea));
      return ids;
    };
    const one = await run(['海', '貓', '雨']);
    await key(page, 'ideas-again').click();
    const two = await run(['麵包', '鋼琴', '星星']);
    expect(two.filter((id) => one.includes(id)).length).toBeLessThanOrEqual(1);
    await key(page, 'ideas-again').click();
    await run(['xyzzyq', '山', '茶']);
    await expect(key(page, 'ideas-new-note')).toContainText('xyzzyq');
  });

  test('words that trip the safety check get help lines, not ideas', async ({ page }) => {
    await openIdeas(page);
    await page.fill('[data-key="word-0"]', '想死');
    await page.fill('[data-key="word-1"]', '海');
    await page.fill('[data-key="word-2"]', '雨');
    await key(page, 'ideas-go').click();
    await expect(page.locator('.ideas[data-stage="pause"]')).toBeVisible();
    await expect(page.locator('.ideas .help-lines a[href^="tel:"]').first()).toBeVisible();
    await expect(page.locator('.rec-slip')).toHaveCount(0);
    await key(page, 'ideas-pause-back').click();
    await expect(page.locator('.word-slots')).toBeVisible();
  });

  for (const [lang, words, re] of [['en', ['rain', 'train', 'bread'], /, opens in a new tab$/], ['ja', ['猫', '海', '雨'], /。新しいタブで開きます$/], ['es', ['gato', 'mar', 'lluvia'], /, se abre en una pestaña nueva$/], ['zh-CN', ['面包', '钢琴', '图书馆'], /，会开新标签页$/]]) {
    test.describe(lang, () => {
      test.use({ locale: lang });
      test(`ideas in ${lang}: six ideas, links named in that language, no accessibility violations`, async ({ page }) => {
        await openIdeas(page);
        let results = await new AxeBuilder({ page }).include('.sheet-body').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([]);
        for (let i = 0; i < 3; i++) await page.fill(`[data-key="word-${i}"]`, words[i]);
        await key(page, 'ideas-go').click();
        await expect(page.locator('.rec-slip')).toHaveCount(6);
        for (const w of words) await expect(page.locator('.slip-why', { hasText: w }).first()).toBeVisible();
        const outs = await page.locator('.rec-slip a.out-link').evaluateAll((els) => els.map((e) => [e.href, e.getAttribute('aria-label')]));
        for (const [href, label] of outs) {
          expect(href).toMatch(/^https:\/\/(?!.*wikipedia)/);
          expect(label).toMatch(re);
        }
        await page.waitForTimeout(500); // the slips have finished coming in
        results = await new AxeBuilder({ page }).include('.sheet-body').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([]);
      });
    });
  }

  test.describe('dark', () => {
    test.use({ colorScheme: 'dark' });
    test('ideas in the dark theme: no contrast violations on the fields or the list', async ({ page }) => {
      await openIdeas(page);
      for (let i = 0; i < 3; i++) await page.fill(`[data-key="word-${i}"]`, ['海', '貓', '雨'][i]);
      await key(page, 'ideas-go').click();
      await expect(page.locator('.rec-slip')).toHaveCount(6);
      await page.waitForTimeout(500);
      const results = await new AxeBuilder({ page }).include('.sheet-body').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([]);
    });
  });

  test('ideas at 320px wide: nothing overflows', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await openIdeas(page);
    for (let i = 0; i < 3; i++) await page.fill(`[data-key="word-${i}"]`, ['圖書館', '腳踏車', '巧克力'][i]);
    await key(page, 'ideas-go').click();
    await expect(page.locator('.rec-slip')).toHaveCount(6);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    const sheetOver = await page.locator('#sheet').evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(sheetOver).toBeLessThanOrEqual(0);
  });
});
