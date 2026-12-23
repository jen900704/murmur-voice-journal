import { test, expect } from '@playwright/test';
import { storedEntries, todayMore, checkin } from './helpers.mjs';

// Today's composer: one line, typed once, then three ways of looking at it.
test.use({ locale: 'zh-TW' });

const key = (page, k) => page.locator(`[data-key="${k}"]`);
async function openToday(page) {
  await page.goto('/');
  await page.locator('.prompt-text').waitFor();
}
// the first question of an area, every time
const firstDraw = (page) => page.addInitScript(() => (Math.random = () => 0));
const LINE = '我一直想買一台腳踏車，但應該先存錢，也許下個月';

test('nine-grid → composer → doors: the words light up as typed, the area and question are kept, saved once', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await firstDraw(page);
  await openToday(page);
  // the first screen: the day's question and one way forward; the nine areas wait in 更多方式
  await expect(key(page, 'start-q')).toBeVisible();
  await expect(key(page, 'composer-skip')).toHaveText('寫一句就好');
  await expect(key(page, 'nine-grid')).toBeHidden();
  await todayMore(page);
  await expect(page.locator('.composer-grid-title')).toHaveText('想說哪方面的事？');
  await expect(page.locator('[data-key="nine-grid"] button')).toHaveText(['工作課業', '人際', '家人', '感情', '身體睡眠', '錢', '自己', '今天的小事', '說不上來']);
  await todayMore(page);
  await expect(page.locator('[data-key="nine-grid"] svg.ic-line')).toHaveCount(9);
  await todayMore(page);
  for (const b of await page.locator('[data-key="nine-grid"] button').all()) expect((await b.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await expect(key(page, 'composer-skip')).toBeVisible();

  await todayMore(page);
  await key(page, 'area-money').click();
  await expect(key(page, 'composer')).toHaveAttribute('data-stage', 'write');
  await expect(key(page, 'q-area')).toHaveText('錢');
  await expect(key(page, 'q-text')).toHaveText('最近想買的東西是什麼？');
  await expect(page.locator('#composer-text')).toBeFocused();

  // typing lights the counted words under the field, with the mirror's own marks
  await page.locator('#composer-text').pressSequentially(LINE);
  const lit = key(page, 'composer-lit');
  await expect(lit.locator('mark.ll-m-self')).toHaveText(['我']);
  await expect(lit.locator('mark.ll-m-should')).toHaveText(['應該']);
  await expect(lit.locator('mark.ll-m-maybe')).toHaveText(['也許']);
  await expect(lit.locator('mark.ll-m-time')).toHaveText(['下個月']);
  // their words are text nodes and marks only
  expect(await lit.evaluate((n) => [...n.querySelectorAll('*')].every((x) => ['P', 'MARK'].includes(x.tagName)))).toBe(true);
  await expect(lit).toHaveText(LINE);

  await key(page, 'composer-next').click();
  // the heading counts the doors that are there: two for typed words
  await expect(key(page, 'silent-title')).toHaveText('同一段話，兩種看法');
  await expect(key(page, 'doors-question')).toContainText('最近想買的東西是什麼？');
  await expect(key(page, 'doors-quote')).toHaveText(LINE);
  await expect(key(page, 'doors-quote').locator('mark')).toHaveCount(4);
  // two doors for typed words; the voice door is only there after speaking
  await expect(page.locator('[data-key="doors"] .door')).toHaveCount(2);
  await expect(key(page, 'door-lens')).toContainText('換角度');
  await expect(key(page, 'door-clues')).toContainText('語言鏡');
  await expect(key(page, 'door-voice')).toHaveCount(0);

  // the 語言鏡 door: every count with the words behind it
  await key(page, 'door-clues').click();
  await expect(key(page, 'clues-title')).toHaveText('語言鏡');
  await expect(page.locator('[data-key="clues-list"] li')).toHaveCount(4);
  await expect(page.locator('[data-key="clues-list"]')).toContainText('下個月');
  await expect(page.locator('#sheet')).toContainText('這只是數字，不代表你是什麼樣的人。');
  await page.keyboard.press('Escape');

  // "改一下" goes back to the field with the words kept
  await key(page, 'doors-edit').click();
  await expect(page.locator('#composer-text')).toHaveValue(LINE);
  await key(page, 'composer-next').click();
  await checkin(page);
  await key(page, 'mood-5').click();
  await key(page, 'save').click();
  await todayMore(page);
  await expect(key(page, 'nine-grid')).toBeVisible();

  const entries = await storedEntries(page);
  expect(entries).toHaveLength(1);
  expect(entries[0]).toMatchObject({ note: LINE, topic: 'money', qid: 'm1', prompt: '最近想買的東西是什麼？', silent: true, mood: 5 });

  // 紀錄 shows the answer with its question and area, and it survives a reload
  await page.goto('/#journal');
  await expect(page.locator('.silent-list li')).toHaveCount(1);
  await expect(page.locator('.silent-list li')).toContainText('最近想買的東西是什麼？');
  await expect(page.locator('.silent-list .doors-area')).toHaveText('錢');
  await page.reload();
  await expect(page.locator('.silent-list li')).toContainText(LINE);
  expect(errors).toEqual([]);
});

test('skipping the grid is one tap, on the question of the day; the dice draws another and never repeats at once', async ({ page }) => {
  await openToday(page);
  const today = await key(page, 'start-q').textContent();
  await key(page, 'composer-skip').click();
  await expect(page.locator('#composer-text')).toBeFocused();
  await expect(key(page, 'q-text')).toHaveText(today);
  const seen = [today];
  for (let i = 0; i < 6; i++) {
    await key(page, 'new-prompt').click();
    const q = await key(page, 'q-text').textContent();
    expect(seen).not.toContain(q);
    seen.push(q);
  }
  // 下一步 with nothing written asks for a line and stays
  await key(page, 'composer-next').click();
  await expect(page.locator('.toast')).toContainText('先寫一句');
  await expect(key(page, 'composer')).toHaveAttribute('data-stage', 'write');
});

test('the 換角度 door saves once and opens the exercise on what is not yet known, with the words quoted and editable', async ({ page }) => {
  await firstDraw(page);
  await openToday(page);
  await todayMore(page);
  await key(page, 'area-work').click();
  await page.locator('#composer-text').fill('主管在會議上念我，我覺得自己一定會被開除');
  await key(page, 'composer-next').click();
  await key(page, 'door-lens').click();
  await expect(page).toHaveURL(/#lens$/);
  // the worry and its kind are known: it opens on how heavy it feels
  await expect(key(page, 'lens-from-today')).toContainText('主管在會議上念我，我覺得自己一定會被開除');
  await expect(key(page, 'heavy-before-input')).toBeVisible();
  await expect(page.locator('#lens-concern')).toHaveCount(0);
  const entries = await storedEntries(page);
  expect(entries).toHaveLength(1);
  expect(entries[0]).toMatchObject({ topic: 'work', note: '主管在會議上念我，我覺得自己一定會被開除' });
  // the kind of worry came from the area
  // editing goes back to the worry screen with the words in place, and the kind chosen from the area
  await key(page, 'lens-concern-edit').click();
  await expect(page.locator('#lens-concern')).toHaveValue('主管在會議上念我，我覺得自己一定會被開除');
  await key(page, 'lens-worry-next').click();
  await expect(key(page, 'topic-work')).toHaveAttribute('aria-pressed', 'true');
  // Today is ready for the next line
  await page.goto('/#today');
  await todayMore(page);
  await expect(key(page, 'nine-grid')).toBeVisible();
});

test('text that matches the risk check is not lit; 下一步 pauses with help lines and nothing is deleted', async ({ page }) => {
  await openToday(page);
  await key(page, 'composer-skip').click();
  await page.locator('#composer-text').fill('我應該消失，我不想活了');
  await expect(key(page, 'composer-live-help')).toBeVisible();
  await expect(key(page, 'composer-lit').locator('mark')).toHaveCount(0);
  await key(page, 'composer-next').click();
  await expect(key(page, 'composer-pause')).toBeVisible();
  await expect(key(page, 'composer-pause')).toContainText('1925');
  await expect(page.locator('#composer-text')).toHaveValue('我應該消失，我不想活了');
  // going on is the person's choice; the words are shown plain, never marked or counted
  await key(page, 'composer-continue').click();
  await expect(key(page, 'doors-quote')).toHaveText('我應該消失，我不想活了');
  await expect(key(page, 'doors-quote').locator('mark')).toHaveCount(0);
  await key(page, 'door-clues').click();
  await expect(key(page, 'clues-help')).toContainText('1925');
  await expect(page.locator('#sheet mark')).toHaveCount(0);
  await page.keyboard.press('Escape');
  // saving keeps the entry and shows help; it is never quoted back or counted in the mirror
  await key(page, 'save').click();
  await expect(page.locator('#sheet')).toContainText('1925');
  await page.keyboard.press('Escape');
  await page.goto('/#words');
  await expect(key(page, 'll-all-held')).toContainText('1925');
  await expect(key(page, 'll-all-fp')).toHaveCount(0);
});

test('a follow-up shows the earlier answer whole, then one open question; it is labelled and can be turned away', async ({ page }) => {
  await firstDraw(page);
  await openToday(page);
  await todayMore(page);
  await key(page, 'area-money').click();
  await page.locator('#composer-text').fill('一台二手的腳踏車');
  await key(page, 'composer-next').click();
  await checkin(page);
  await key(page, 'mood-5').click();
  await key(page, 'save').click();
  // the same area again, on a day with a mood that is not low
  await todayMore(page);
  await key(page, 'area-money').click();
  await expect(key(page, 'q-back-tag')).toContainText('引用的是你自己寫過的字');
  await expect(key(page, 'q-lead')).toHaveText('你寫過：「一台二手的腳踏車」');
  await expect(key(page, 'q-text')).toHaveText('現在想到它，是什麼感覺？');
  await key(page, 'q-not-today').click();
  await expect(key(page, 'q-lead')).toHaveCount(0);
  for (let i = 0; i < 4; i++) {
    await key(page, 'new-prompt').click();
    await expect(key(page, 'q-lead')).toHaveCount(0);
  }
  // an answer marked "never quote" is not used again, on any day
  await page.goto('/#journal');
  await page.locator('[data-key^="answer-noquote-"]').click();
  await expect(page.locator('[data-key^="answer-noquote-"]')).toHaveAttribute('aria-pressed', 'true');
  await page.clock.install({ time: Date.now() + 26 * 3600 * 1000 });
  await page.reload();
  await page.goto('/#today');
  await todayMore(page);
  await key(page, 'area-money').click();
  await expect(key(page, 'q-lead')).toHaveCount(0);
});

test('no follow-up after a low mood, or when no mood was given', async ({ page }) => {
  await firstDraw(page);
  await openToday(page);
  for (const mood of [null, 'mood-2']) {
    await todayMore(page);
    await key(page, 'area-money').click();
    await page.locator('#composer-text').fill('一台二手的腳踏車');
    await key(page, 'composer-next').click();
    if (mood) await checkin(page);
    if (mood) await key(page, mood).click();
    await key(page, 'save').click();
    if (mood) await page.keyboard.press('Escape'); // the low-mood note, if it opens a sheet
    await page.goto('/#today');
    await todayMore(page);
    await key(page, 'area-money').click();
    await expect(key(page, 'q-text')).toBeVisible();
    await expect(key(page, 'q-lead')).toHaveCount(0);
    await todayMore(page);
    await key(page, 'composer-area-clear').click();
  }
});

test('語言鏡 runs by itself over what is already written: counts, the nine-grid overview, the range, full results', async ({ page }) => {
  await firstDraw(page);
  await openToday(page);
  const lines = [
    ['money', '我應該先存錢，也許下個月再買。我總是覺得不夠。'],
    ['money', '我們昨天一起算了帳，我有點擔心，但也許沒那麼糟。'],
    ['family', '我媽媽以前總是說我應該多回家，我明天會打給她。'],
  ];
  for (const [area, text] of lines) {
    await todayMore(page);
    await key(page, `area-${area}`).click();
    await page.locator('#composer-text').fill(text);
    await key(page, 'composer-next').click();
    await key(page, 'save').click();
    await todayMore(page);
    await expect(key(page, 'nine-grid')).toBeVisible();
  }
  await page.locator('#tabs a[href="#words"]').click();
  await expect(page.locator('#ll-all-title')).toHaveText('你寫過的所有字');
  await expect(key(page, 'll-all-sum')).toContainText('3 段文字');
  await expect(page.locator('[data-key="ll-all-bars"] li')).toHaveCount(7);
  await expect(page.locator('[data-key="ll-all-bars"] li').first()).toContainText('自己');
  // the overview: how often each area came up
  await expect(page.locator('[data-key="nine-overview"] li')).toHaveCount(9);
  await expect(key(page, 'nine-cell-money')).toHaveAttribute('aria-label', '錢，2 次');
  await expect(key(page, 'nine-cell-family')).toHaveAttribute('aria-label', '家人，1 次');
  await expect(key(page, 'nine-cell-work')).toHaveAttribute('aria-label', '工作課業，0 次');
  await expect(key(page, 'll-all-fp').locator('svg')).toHaveCount(1);
  // the poster under the bars is another view (the words that came up most), not the seven counts again
  await expect(key(page, 'll-all-fp')).toHaveAttribute('aria-label', /^用字指紋：最常出現的字：/);
  const barCounts = await page.locator('[data-key="ll-all-bars"] .ll-abar-n').allTextContents();
  expect(barCounts).toHaveLength(7);
  const posterRows = await key(page, 'll-all-fp').locator('svg text[text-anchor="end"]').allTextContents();
  expect(posterRows.length).toBeGreaterThan(0);
  for (const row of posterRows) expect(row).not.toMatch(/\d/);
  // the range: nothing was written before last week
  await key(page, 'll-range-7').click();
  await expect(key(page, 'll-range-7')).toHaveAttribute('aria-pressed', 'true');
  await expect(key(page, 'll-all-sum')).toContainText('3 段文字');
  // the playground and importing are still there, below
  await expect(key(page, 'll-text')).toBeVisible();
  await expect(key(page, 'll-import')).toBeVisible();
  // the same pieces go to the full analysis, with no pasting
  await key(page, 'll-all-full').click();
  await expect(key(page, 'll-notice')).toBeVisible();
});

test('語言鏡 with nothing written yet says so and points to Today', async ({ page }) => {
  await page.goto('/#words');
  await expect(key(page, 'll-all-empty')).toBeVisible();
  await key(page, 'll-all-go').click();
  await todayMore(page);
  await expect(key(page, 'nine-grid')).toBeVisible();
});

test.describe('motion', () => {
  test('reduced motion: nothing animates on any tab, in the composer, on the doors or in the mirror', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const running = () => page.evaluate(() => document.getAnimations().length);
    await openToday(page);
    expect(await running()).toBe(0);
    await todayMore(page);
    await key(page, 'area-self').click();
    await page.locator('#composer-text').pressSequentially('我應該');
    await expect(key(page, 'composer-lit').locator('mark')).toHaveCount(2);
    expect(await running()).toBe(0);
    // the card changes at once instead of flipping
    const before = await key(page, 'q-text').textContent();
    await key(page, 'new-prompt').click();
    await expect(key(page, 'q-text')).not.toHaveText(before);
    expect(await running()).toBe(0);
    await key(page, 'composer-next').click();
    await key(page, 'door-clues').waitFor();
    expect(await running()).toBe(0);
    await key(page, 'save').click();
    for (const tab of ['lens', 'words', 'journal', 'about', 'today']) {
      await page.locator(`#tabs a[href="#${tab}"]`).click();
      await page.waitForTimeout(150);
      expect(await running(), tab).toBe(0);
    }
  });

  test('with motion allowed: new marks pop in, the card flips, the doors arrive once, and only transform and opacity move', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openToday(page);
    await key(page, 'composer-skip').click();
    await page.locator('#composer-text').pressSequentially('我應該');
    await expect(key(page, 'composer-lit').locator('mark.is-new').first()).toBeVisible();
    await key(page, 'new-prompt').click();
    await expect(key(page, 'q-card')).toHaveClass(/is-flipping/);
    await key(page, 'composer-next').click();
    await expect(key(page, 'doors')).toHaveClass(/is-arriving/);
    // picking a mood redraws the screen; the doors do not slide in again
    await checkin(page);
    await key(page, 'mood-4').click();
    await expect(key(page, 'doors')).not.toHaveClass(/is-arriving/);
    // every keyframe animation running in the app moves only transform and opacity
    const props = await page.evaluate(() => [...new Set(document.getAnimations().flatMap((a) => (a.effect && a.effect.getKeyframes ? a.effect.getKeyframes().flatMap((k) => Object.keys(k)) : [])))].filter((k) => !['offset', 'easing', 'composite', 'computedOffset'].includes(k)));
    for (const p of props) expect(['transform', 'opacity']).toContain(p);
  });
});

test('on a short phone (375 by 667) the question, the field and Next fit above the tab bar without scrolling', async ({ browser }) => {
  for (const [locale, colorScheme] of [['en-US', 'dark'], ['zh-TW', 'light']]) {
    const ctx = await browser.newContext({ locale, colorScheme, viewport: { width: 375, height: 667 }, baseURL: 'http://localhost:8787/', timezoneId: 'Asia/Taipei' });
    const page = await ctx.newPage();
    // by day: in the evening the bedtime card sits above the composer and the page is longer
    await page.clock.install({ time: new Date('2026-11-24T15:00:00+08:00') });
    await openToday(page);
    // every area's first questions, so the longest wording is among them
    for (let area = 0; area < 9; area++) {
      await todayMore(page);
      await page.locator('[data-key="nine-grid"] button').nth(area).click();
      for (let draw = 0; draw < 4; draw++) {
        const m = await page.evaluate(() => {
          const box = (sel) => document.querySelector(sel).getBoundingClientRect();
          return { scrolled: window.scrollY, area: box('.q-area').top, next: box('[data-key="composer-next"]').bottom, tabs: box('#tabs').top, header: box('#brand-help').bottom };
        });
        expect(m.scrolled, `${locale} area ${area} draw ${draw}`).toBe(0);
        expect(m.next, `${locale} area ${area} draw ${draw}`).toBeLessThanOrEqual(m.tabs);
        expect(m.area).toBeGreaterThanOrEqual(m.header);
        // the element's own click: while the card is still settling, Playwright's click retries
        // by scrolling the page itself, which is the one thing this test measures
        await page.locator('.q-dice').evaluate((el) => el.click());
        await page.waitForTimeout(350);
      }
      await todayMore(page);
      await page.locator('.q-area-change').click();
      await todayMore(page);
      await page.locator('[data-key="nine-grid"]').waitFor();
    }
    await ctx.close();
  }
});

test('nothing of the scene sits behind the header links, at any hour or width', async ({ browser }) => {
  for (const locale of ['zh-TW', 'en-US']) {
    for (const width of [320, 375, 430]) {
      // dawn, day, dusk, and 4 in the morning: the one hour when the night hill shows with the grid
      for (const hour of [7, 12, 18, 4]) {
        const ctx = await browser.newContext({ locale, viewport: { width, height: 760 }, baseURL: 'http://localhost:8787/', timezoneId: 'Asia/Taipei' });
        const page = await ctx.newPage();
        await page.addInitScript((h) => (Date.prototype.getHours = () => h), hour);
        await openToday(page);
        const measure = () =>
          page.evaluate(() => {
            const box = (el) => el.getBoundingClientRect();
            const links = [...document.querySelectorAll('.brand-help, .brand-lang, #brand-name')].map(box);
            // the hill, the sun or crescent, and Mumu: every shape of the scene, and the block itself
            const clouds = [...document.querySelectorAll('.view.today .hero-block, .view.today .world .w-sun, .view.today .world .w-hill, .view.today .hero-block .mumu')].map(box);
            return { clouds: clouds.length, hits: clouds.filter((c) => links.some((k) => c.left - 12 < k.right && c.right + 18 > k.left && c.top - 4 < k.bottom && c.bottom + 4 > k.top)).length };
          });
        // the grid (late at night it shows the bedtime card instead of the hill), then the question card
        const grid = await measure();
        await todayMore(page);
        await page.locator('[data-key="nine-grid"] button').first().click();
        await page.locator('#composer-text').waitFor();
        const card = await measure();
        expect(grid.clouds + card.clouds, `${locale} ${width} ${hour}`).toBeGreaterThan(0);
        expect(grid.hits + card.hits, `${locale} ${width} ${hour}`).toBe(0);
        await ctx.close();
      }
    }
  }
});
