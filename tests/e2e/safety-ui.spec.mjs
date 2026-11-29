import { test, expect } from '@playwright/test';
import { enterConcern } from './helpers.mjs';

// What the person sees around the risk screen: help lines that fit what was written, a quiet
// line for a phrase that was denied, and the wording for a loss in 換角度.
test.use({ locale: 'zh-TW' });

const key = (page, k) => page.locator(`[data-key="${k}"]`);
async function openComposer(page, area = 'family') {
  await page.goto('/');
  await page.locator('.prompt-text').waitFor();
  await key(page, `area-${area}`).click();
}

test('words about being hurt by someone: 113 leads the list, with routes that need no speaking', async ({ page }) => {
  await openComposer(page);
  await page.locator('#composer-text').fill('我爸昨天又打我，我不敢回家');
  const help = key(page, 'composer-live-help');
  await expect(help).toBeVisible();
  const links = help.locator('.resource-list a');
  await expect(links.first()).toHaveAttribute('href', 'tel:113');
  await expect(links.nth(1)).toHaveAttribute('href', 'sms:113');
  await expect(links.nth(1)).toHaveClass(/text-route/);
  // every line is still there, and each target is at least 44px
  await expect(help.locator('.resource-list')).toContainText('1925');
  for (const a of await links.all()) {
    const box = await a.boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.width).toBeGreaterThanOrEqual(44);
  }
  // the text route is a plain button: 2.5px ink outline, square corners, no fill
  // (the browser snaps 2.5px to whole device pixels, so the width is compared with the app's own outline token)
  const style = await links.nth(1).evaluate((el) => {
    const c = getComputedStyle(el);
    const probe = document.createElement('i');
    probe.style.cssText = 'position:absolute;border:var(--outline) solid';
    document.body.appendChild(probe);
    const outline = getComputedStyle(probe).borderTopWidth;
    probe.remove();
    return { token: getComputedStyle(document.documentElement).getPropertyValue('--outline').trim(), same: c.borderTopWidth === outline, s: c.borderTopStyle, r: c.borderTopLeftRadius, bg: c.backgroundColor, ink: c.borderTopColor === c.color };
  });
  expect(style).toEqual({ token: '2.5px', same: true, s: 'solid', r: '0px', bg: 'rgba(0, 0, 0, 0)', ink: true });
  // the pause on Next shows the same order
  await key(page, 'composer-next').click();
  await expect(key(page, 'composer-pause').locator('.resource-list a').first()).toHaveAttribute('href', 'tel:113');
  // words about oneself keep the usual order
  await page.locator('#composer-text').fill('我不想活了');
  await expect(key(page, 'composer-live-help').locator('.resource-list a').first()).toHaveAttribute('href', 'tel:1925');
});

test('in English in the US, the domestic violence hotline leads and nothing is squeezed at 375px', async ({ browser }) => {
  const ctx = await browser.newContext({ locale: 'en-US', timezoneId: 'America/Chicago', viewport: { width: 375, height: 667 }, baseURL: 'http://localhost:8787/' });
  const page = await ctx.newPage();
  await openComposer(page);
  await page.locator('#composer-text').fill('my husband hits me');
  const help = key(page, 'composer-live-help');
  await expect(help.locator('.resource-list a').first()).toHaveAttribute('href', 'tel:18007997233');
  await expect(help.locator('.resource-list a').nth(1)).toHaveAttribute('href', /^sms:88788/);
  // a label is never squeezed into a column a few letters wide beside a long number
  for (const span of await help.locator('.resource-list li > span').all()) expect((await span.boundingBox()).width).toBeGreaterThanOrEqual(120);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await ctx.close();
});

test('a phrase that is denied does not pause: the words are used as usual, with one quiet line and the help link', async ({ page }) => {
  await openComposer(page, 'body');
  await page.locator('#composer-text').fill('我不想死，只是今天真的很累');
  const lit = key(page, 'composer-lit');
  await expect(key(page, 'soft-line')).toHaveText('想找人說說的時候，求助專線都在。');
  await expect(key(page, 'composer-live-help')).toHaveCount(0);
  await expect(lit.locator('mark').first()).toBeVisible();
  await expect(key(page, 'soft-line-link')).toHaveAttribute('href', '#about');
  expect((await key(page, 'soft-line-link').boundingBox()).height).toBeGreaterThanOrEqual(44);
  // the link keeps its address (it works without the sheet); a tap opens the help sheet in place
  await key(page, 'soft-line-link').click();
  await expect(page.locator('#sheet [data-key="help-sheet"] .res-crisis-row a[href="tel:1925"]')).toBeVisible();
  await expect(page.locator('.view.about')).toHaveCount(0);
  await page.goBack();
  await expect(page.locator('#sheet')).toBeHidden();
  await expect(page.locator('#composer-text')).toHaveValue('我不想死，只是今天真的很累');
  // Next goes on without a pause
  await key(page, 'composer-next').click();
  await expect(key(page, 'composer-pause')).toHaveCount(0);
  await expect(key(page, 'doors-quote')).toHaveText('我不想死，只是今天真的很累');
  // ordinary words show no line at all
  await key(page, 'doors-edit').click();
  await page.locator('#composer-text').fill('今天真的很累');
  await expect(key(page, 'soft-line')).toHaveCount(0);
});

test('a loss in 換角度: the questions, the short forms, the small thing to try and one line about grief use the loss wording', async ({ page }) => {
  await page.goto('/#lens');
  await page.locator('[data-key="lens-start"]').click();
  await enterConcern(page, '外婆上個月過世了', ['loss']);
  await page.locator('[data-key="lens-pick-all"]').click();
  await page.locator('[data-key="pick-person-centered"]').click();
  const wording = await page.evaluate(async () => {
    const m = await import('./js/lenses.js');
    const base = m.lensById('person-centered');
    const loss = m.lensForTopics(base, ['loss']);
    return { q0: loss.zh.steps[0].q, base0: base.zh.steps[0].q, short0: loss.zh.steps[0].short, tryThis: loss.zh.tryThis, baseTry: base.zh.tryThis, note: m.LOSS_NOTE.zh };
  });
  expect(wording.q0).not.toBe(wording.base0);
  await expect(page.locator('.view.lens')).toContainText(wording.q0);
  for (let i = 0; i < 5 && !(await page.locator('.lens-summary').count()); i++) {
    await page.fill('#lens-answer', `想念她煮的湯 ${i + 1}`);
    await page.locator('[data-key="lens-next"]').click();
  }
  await expect(page.locator('.lens-summary').first()).toBeVisible();
  await expect(page.locator('.lens-summary-body')).toContainText(wording.short0);
  await expect(key(page, 'lens-try')).toHaveText(wording.tryThis);
  expect(wording.tryThis).not.toBe(wording.baseTry);
  await expect(key(page, 'lens-loss-note')).toHaveText(wording.note);
});

test('a worry that is not a loss shows no line about grief', async ({ page }) => {
  await page.goto('/#lens');
  await page.locator('[data-key="lens-start"]').click();
  await enterConcern(page, '報告一直拖著沒寫', ['work']);
  await page.locator('[data-key="lens-pick-all"]').click();
  await page.locator('[data-key="pick-person-centered"]').click();
  for (let i = 0; i < 5 && !(await page.locator('.lens-summary').count()); i++) {
    await page.fill('#lens-answer', `回答 ${i + 1}`);
    await page.locator('[data-key="lens-next"]').click();
  }
  await expect(page.locator('.lens-summary').first()).toBeVisible();
  await expect(key(page, 'lens-loss-note')).toHaveCount(0);
});
