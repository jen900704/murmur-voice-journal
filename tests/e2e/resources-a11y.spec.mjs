import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Accessibility audit (WCAG 2.1 A and AA) of the resource finder at 375px, light and dark,
// zh-TW and en, plus touch-target sizes. With UX_SHOTS=1 it writes /tmp/ux/resources-*.png.
const key = (page, k) => page.locator(`[data-key="${k}"]`);
const DAY = new Date('2026-11-29T15:00:00+08:00');

async function home(page) {
  await page.clock.install({ time: DAY });
  // from Today: About has the same crisis block on the page under the sheet, and these
  // tests read the finder alone
  await page.goto('/#today');
  // the finder opens from the header's help sheet (Today has no 找資源 tile); the button
  // is wired when the page is drawn, and until then its href would go to About
  await page.locator('.view.today').waitFor();
  await page.locator('#brand-help').click();
  await key(page, 'resources-open').click();
  await key(page, 'res-cat-talk').waitFor();
}
async function cat(page, c, place) {
  await home(page);
  await key(page, `res-cat-${c}`).click();
  await page.locator('.res-card').first().waitFor();
  if (place) await key(page, 'res-place').fill(place);
}
async function helpSheet(page, tab = 'today') {
  await page.clock.install({ time: DAY });
  await page.goto('/#' + tab);
  await page.locator('.view').first().waitFor();
  await page.locator('#brand-help').click();
  await key(page, 'help-sheet').waitFor();
}
const screens = [
  ['resources-about', async (page) => {
    await page.clock.install({ time: DAY });
    await page.goto('/#about');
    await key(page, 'resources-open').waitFor();
  }],
  ['resources-about-all', async (page) => {
    await page.clock.install({ time: DAY });
    await page.goto('/#about');
    await key(page, 'res-crisis-all').locator('summary').click();
    await page.locator('#help .help-lines').waitFor();
  }],
  ['help-sheet-tall', (page) => helpSheet(page)],
  ['help-sheet-all', async (page) => {
    await helpSheet(page, 'journal');
    await key(page, 'res-crisis-all').locator('summary').click();
    await page.locator('#sheet .help-lines').waitFor();
  }],
  ['help-sheet-elsewhere', async (page) => {
    await helpSheet(page, 'lens');
    await key(page, 'res-region-other').click();
    await expect(page.locator('#sheet .res-crisis')).toContainText('findahelpline.com');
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

// The help sheet on a small phone (375 x 667): 好慌, the lines to call and the door to the finder
// are on the first screen, 家裡不安全 too in Chinese (its top in English), with no 朱 anywhere.
for (const [locale, scheme, tz] of [
  ['zh-TW', 'light', 'Asia/Taipei'],
  ['zh-TW', 'dark', 'Asia/Taipei'],
  ['en-US', 'light', 'America/Chicago'],
  ['en-US', 'dark', 'America/Chicago'],
]) {
  test.describe(`help sheet layout ${locale} ${scheme}`, () => {
    test.use({ locale, colorScheme: scheme, timezoneId: tz, viewport: { width: 375, height: 667 } });
    test('the parts above the fold at 375px, crisis pills first, no 朱', async ({ page }) => {
      await helpSheet(page);
      await page.evaluate(() => document.fonts.ready);
      const box = await page.evaluate(() => {
        const q = (s) => document.querySelector('#sheet ' + s).getBoundingClientRect();
        return { crisis: q('.res-crisis'), door: q('.res-door'), unsafe: q('.res-unsafe-row'), note: q('.res-unsafe .res-small') };
      });
      expect(box.crisis.top).toBeLessThan(box.door.top);
      expect(box.door.top).toBeLessThan(box.unsafe.top);
      // 好慌 is the sheet's first row now, so everything sits about 60px lower. Chinese still has
      // all three parts and the note on the first screen; English (longer labels) has the lines,
      // the door and the 家裡不安全 row whole, with its note one short scroll away.
      if (locale === 'zh-TW') {
        // round 4: the title has 20px above it and 16px below, so the row sits a little lower
        expect(box.unsafe.bottom).toBeLessThanOrEqual(632);
        expect(box.note.bottom).toBeLessThanOrEqual(667);
      } else {
        expect(box.door.bottom).toBeLessThanOrEqual(667);
        // round 3: the whole 家裡不安全 row is on the first screen in English too
        expect(box.unsafe.bottom).toBeLessThanOrEqual(667);
      }
      expect(box.unsafe.height).toBeGreaterThanOrEqual(48);
      // the first focusable thing after the region row is a line to call
      const first = await page.evaluate(() => document.querySelector('#sheet .res-crisis a').getAttribute('href'));
      expect(first).toMatch(/^tel:/);
      // the door is a neutral card: text in the page's ink (never white on a colour field), at least 16px, and no 陶 as a fill, a line or text
      const door = await key(page, 'resources-open').evaluate((el) => [...el.querySelectorAll('.res-door-title, .res-door-body')].map((n) => ({ c: getComputedStyle(n).color, s: parseFloat(getComputedStyle(n).fontSize) })));
      for (const d of door) {
        expect(['rgb(37, 43, 40)', 'rgb(98, 107, 100)', 'rgb(234, 230, 220)', 'rgb(173, 184, 174)']).toContain(d.c);
        expect(d.s).toBeGreaterThanOrEqual(16);
      }
      const red = await page.evaluate(() => {
        const hit = [];
        for (const el of document.querySelectorAll('#sheet *')) {
          const cs = getComputedStyle(el);
          for (const p of ['color', 'backgroundColor', 'borderTopColor', 'fill', 'stroke']) if (cs[p] === 'rgb(198, 93, 70)') hit.push(`${el.tagName}.${el.getAttribute('class') || ''} ${p}`);
        }
        return hit;
      });
      expect(red).toEqual([]);
      if (process.env.UX_SHOTS) await page.screenshot({ path: `/tmp/ux/help-sheet-${locale === 'zh-TW' ? 'zh' : 'en'}-${scheme}.png` });
    });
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
