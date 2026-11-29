import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Accessibility audit (WCAG 2.1 A and AA) of the resource finder at 375px, light and dark,
// zh-TW and en, plus touch-target sizes. With UX_SHOTS=1 it writes /tmp/ux/resources-*.png.
const key = (page, k) => page.locator(`[data-key="${k}"]`);
const DAY = new Date('2026-11-29T15:00:00+08:00');

async function home(page) {
  await page.clock.install({ time: DAY });
  await page.goto('/#about');
  await key(page, 'resources-open').click();
  await key(page, 'res-cat-talk').waitFor();
}
async function cat(page, c, place) {
  await home(page);
  await key(page, `res-cat-${c}`).click();
  await page.locator('.res-card').first().waitFor();
  if (place) await key(page, 'res-place').fill(place);
}
const screens = [
  ['resources-about', async (page) => {
    await page.clock.install({ time: DAY });
    await page.goto('/#about');
    await key(page, 'resources-open').waitFor();
  }],
  ['resources-home', home],
  ['resources-talk', async (page) => {
    await cat(page, 'talk');
    const card = page.locator('.res-card:has(.res-saybox)').first();
    await card.locator('.res-before summary').click();
    await card.locator('.res-saybox summary').click();
  }],
  ['resources-clinician', async (page) => {
    await cat(page, 'clinician', 'Taipei');
    await key(page, 'res-cost').click();
  }],
  ['resources-money', (page) => cat(page, 'money', '東區')],
  ['resources-unsafe', async (page) => {
    await cat(page, 'unsafe', 'Taipei');
    await key(page, 'res-crisis-all').locator('summary').click();
  }],
  ['resources-unsure-audience', async (page) => {
    await cat(page, 'unsure');
    await key(page, 'res-audience').locator('summary').click();
  }],
  ['resources-risk', async (page) => {
    await cat(page, 'housing', 'I want to kill myself');
    await key(page, 'res-place-risk').waitFor();
  }],
];

for (const [locale, scheme, tz] of [
  ['zh-TW', 'light', 'Asia/Taipei'],
  ['zh-TW', 'dark', 'Asia/Taipei'],
  ['en-US', 'light', 'America/Chicago'],
  ['en-US', 'dark', 'America/Chicago'],
]) {
  test.describe(`resource finder a11y ${locale} ${scheme}`, () => {
    test.use({ locale, colorScheme: scheme, timezoneId: tz, viewport: { width: 375, height: 812 } });
    for (const [name, open] of screens) {
      test(`no WCAG A/AA violations at 375px: ${name}`, async ({ page }) => {
        await open(page);
        await page.evaluate(() => document.fonts.ready);
        const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
        const sheet = await page.evaluate(() => {
          const s = document.querySelector('#sheet');
          return !s || s.hidden || s.scrollWidth <= s.clientWidth;
        });
        expect(sheet).toBe(true);
        // every control is at least 44px in one direction and 24px in the other
        const small = await page.evaluate(() =>
          [...document.querySelectorAll('.res button, .res a, .res input, .res summary, .res-more button')]
            .filter((el) => el.offsetParent !== null)
            .map((el) => ({ key: el.dataset.key || el.textContent.slice(0, 20), w: el.getBoundingClientRect().width, h: el.getBoundingClientRect().height, box: el.type === 'checkbox' }))
            .filter((r) => !r.box && (Math.max(r.w, r.h) < 44 || Math.min(r.w, r.h) < 24))
        );
        expect(small).toEqual([]);
        if (process.env.UX_SHOTS) await page.screenshot({ path: `/tmp/ux/${name}-${locale === 'zh-TW' ? 'zh' : 'en'}-${scheme}.png`, fullPage: false });
        if (process.env.UX_SHOTS) {
          const el = page.locator('#sheet .sheet-body');
          if (await el.count()) await el.screenshot({ path: `/tmp/ux/${name}-${locale === 'zh-TW' ? 'zh' : 'en'}-${scheme}-full.png` });
        }
      });
    }
  });
}

test.describe('resource finder, keyboard', () => {
  test.use({ locale: 'zh-TW' });
  test('a need opens from the keyboard and focus moves to its heading', async ({ page }) => {
    await home(page);
    await key(page, 'res-cat-care').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('.res h2')).toBeFocused();
    await expect(page.locator('.res h2')).toHaveText('照顧家人');
    expect(await key(page, 'res-place').evaluate((el) => document.querySelector(`label[for="${el.id}"]`).textContent)).toMatch(/縣市/);
    await key(page, 'res-cats-back').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('.res h2')).toBeFocused();
  });
});
