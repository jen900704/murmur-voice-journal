// The hierarchy pass (2026-12-11): one focal thing per screen. Today opens on one question,
// one way forward and one door that needs no writing; everything else is in a fold. Results
// keep their secondary parts in folds too (js/fold.js), closed until the person opens them.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { enterConcern, todayMore, openFold } from './helpers.mjs';

test.use({ locale: 'zh-TW' });
const key = (page, k) => page.locator(`[data-key="${k}"]`);
// by day: in the evening the bedtime card sits above the composer and adds its own buttons
test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-11-24T15:00:00+08:00'));
});
// what a person can tap inside the first screen (390 by 844), leaving out the header and the tab bar
const tappable = (page) =>
  page.locator('#main').evaluate((main) =>
    [...main.querySelectorAll('button, a[href], summary, input, textarea, select')]
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && r.top < innerHeight - 84 && r.bottom > 60 && el.checkVisibility({ checkVisibilityCSS: true });
      })
      .map((el) => el.getAttribute('data-key') || el.tagName)
  );

test('Today, first visit: one question, one way forward, one door without writing, and the rest folded', async ({ page }) => {
  await page.goto('/');
  await key(page, 'composer-skip').waitFor();
  expect(await tappable(page)).toEqual(['composer-skip', 'today-oracle-draw', 'today-more']);
  // the one way forward is the 54px 玉 button; the door under it is plain and says it needs no writing
  const go = key(page, 'composer-skip');
  await expect(go).toHaveText('寫一句就好');
  expect((await go.boundingBox()).height).toBeGreaterThanOrEqual(54);
  expect(await go.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgb(53, 107, 89)');
  await expect(key(page, 'today-oracle-draw')).toContainText('直接抽一張');
  await expect(key(page, 'today-oracle-draw')).toContainText('不用寫');
  expect(await key(page, 'today-oracle-draw').evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe('rgb(53, 107, 89)');
  // the question is the screen's one heading; the header's help and language buttons are as before
  await expect(page.locator('#main h2')).toHaveCount(1);
  await expect(key(page, 'start-q')).toBeVisible();
  await expect(page.locator('#brand-help')).toBeVisible();
  await expect(page.locator('#brand-lang')).toBeVisible();
  // where the words stay and where help is: still on the screen, quiet
  await expect(key(page, 'first-note')).toBeVisible();
  // everything else is there, folded: a real <details>, closed
  const more = page.locator('details.today-more');
  await expect(more).not.toHaveAttribute('open', /.*/);
  for (const k of ['nine-grid', 'breathe-link', 'writing-link', 'silent-checkin', 'today-oracle', 'mic-label']) await expect(key(page, k)).toBeHidden();
  await expect(page.locator('.rec-btn')).toBeHidden();
});

test('Today: 寫一句就好 is one tap to the field, and one sentence is enough to go on', async ({ page }) => {
  await page.goto('/');
  const q = await key(page, 'start-q').textContent();
  await key(page, 'composer-skip').click();
  await expect(page.locator('#composer-text')).toBeFocused();
  await expect(key(page, 'q-text')).toHaveText(q);
  await page.keyboard.type('今天有點累');
  await key(page, 'composer-next').click();
  // after the words the doors lead; the optional check-in is folded, and opens with the keyboard
  await expect(key(page, 'doors')).toBeVisible();
  await expect(key(page, 'mood-4')).toBeHidden();
  await key(page, 'checkin-fold').focus();
  await page.keyboard.press('Enter');
  await expect(key(page, 'mood-4')).toBeVisible();
  await key(page, 'mood-4').click();
  // a redraw keeps the fold as the person left it
  await expect(key(page, 'mood-4')).toBeVisible();
  await key(page, 'save').click();
  await expect(key(page, 'composer-skip')).toBeVisible();
});

test('Today: 直接抽一張 gives a card in one tap, with nothing typed', async ({ page }) => {
  await page.goto('/');
  await key(page, 'today-oracle-draw').click();
  await key(page, 'oc-result').waitFor();
  await expect(key(page, 'oc-auto-note')).toBeVisible();
  await expect(key(page, 'oc-reading')).toBeVisible();
  // one primary and one secondary action; the ideas wait in a fold
  await expect(page.locator('.oc-actions .btn')).toHaveCount(2);
  await expect(page.locator('.oc-actions .btn.primary')).toHaveCount(1);
  await expect(key(page, 'oc-ideas-open')).toBeVisible();
  await expect(key(page, 'oc-ideas-list')).toBeHidden();
  await openFold(page, 'oc-ideas-open');
  await expect(key(page, 'oc-ideas-list')).toBeVisible();
});

test('更多方式 opens with the keyboard, holds every other way in, and stays open on the next visit', async ({ page }) => {
  await page.goto('/');
  const sum = key(page, 'today-more');
  await sum.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('details.today-more')).toHaveAttribute('open', '');
  for (const k of ['nine-grid', 'breathe-link', 'writing-link', 'silent-checkin', 'today-oracle', 'mic-label']) await expect(key(page, k)).toBeVisible();
  await expect(page.locator('.rec-btn')).toBeVisible();
  await expect(page.locator('[data-key="nine-grid"] button')).toHaveCount(9);
  // inside the fold the labels are h3, under the screen's one h2
  await expect(page.locator('details.today-more h2')).toHaveCount(0);
  await page.waitForTimeout(900);
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ') + ' ' + (n.any[0] ? n.any[0].message : '')).slice(0, 3).join(' | ')}`)).toEqual([]);
  // a returning person's fast paths: the fold is open again after a reload, until they close it
  await page.reload();
  await expect(page.locator('details.today-more')).toHaveAttribute('open', '');
  await expect(key(page, 'nine-grid')).toBeVisible();
  await key(page, 'today-more').click();
  await expect(key(page, 'nine-grid')).toBeHidden();
  // the fold's state is written to IndexedDB after the toggle event; a person never reloads
  // within the same moment, so give the write a beat before reloading (this was flaky in CI)
  await page.waitForTimeout(600);
  await page.reload();
  await key(page, 'composer-skip').waitFor();
  await expect(key(page, 'nine-grid')).toBeHidden();
});

test('換角度 summary: the card, the words and one thing to try; the rest in folds that stay as left', async ({ page }) => {
  await page.goto('/#lens');
  await key(page, 'lens-start').click();
  await enterConcern(page, '我一直擔心報告做不好，晚上睡不好', ['work']);
  await page.getByRole('button', { name: /比較三個角度/ }).click();
  await page.locator('.lens-card .btn').first().click();
  for (let i = 0; i < 6; i++) {
    if (await page.locator('.lens-summary').count()) break;
    if (await page.locator('.scale-11').count()) await key(page, 'scale-4').click();
    else await page.fill('#lens-answer', '我應該先把報告拆成小段');
    await key(page, 'lens-next').click();
  }
  await page.locator('.lens-summary').waitFor();
  // in view: the person's words and the one thing to try
  await expect(page.locator('.lens-summary .lens-answer').first()).toBeVisible();
  await expect(key(page, 'lens-try')).toBeVisible();
  // one tap away: when to try it, the approach's view, the words again
  await expect(key(page, 'lens-perspective')).toBeHidden();
  await expect(key(page, 'lens-plan')).toBeHidden();
  await expect(page.locator('.lens-clues-quote')).toBeHidden();
  for (const k of ['lens-fold-plan', 'lens-fold-view', 'lens-fold-clues']) {
    await expect(key(page, k)).toBeVisible();
    expect((await key(page, k).boundingBox()).height).toBeGreaterThanOrEqual(44);
  }
  // one primary and one secondary action
  await expect(page.locator('.lens-summary-actions .btn')).toHaveCount(2);
  await expect(page.locator('.lens-summary-actions .btn.primary')).toHaveCount(1);
  // help stays in view without opening anything
  await expect(key(page, 'lens-talk-find')).toBeVisible();
  // the keyboard opens a fold, and a redraw (a rating) leaves it open
  await key(page, 'lens-fold-view').focus();
  await page.keyboard.press('Enter');
  await expect(key(page, 'lens-perspective')).toBeVisible();
  await key(page, 'rate-4').click();
  await expect(key(page, 'lens-perspective')).toBeVisible();
  await expect(key(page, 'lens-plan')).toBeHidden();
  await page.waitForTimeout(400);
  const results = await new AxeBuilder({ page }).include('#main').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ') + ' ' + (n.any[0] ? n.any[0].message : '')).slice(0, 3).join(' | ')}`)).toEqual([]);
});

test.describe('reduced motion', () => {
  test('nothing in the reveal or the folds moves', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await todayMore(page);
    expect(await page.locator('details.today-more > .fold-body').evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
    await key(page, 'composer-skip').click();
    await page.fill('#composer-text', '今天有點累');
    await key(page, 'composer-next').click();
    await key(page, 'doors').waitFor();
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  });
});
