import { test, expect } from '@playwright/test';
import { enterConcern, todayMore } from './helpers.mjs';

// 求助: the help sheet and the ways into it and into 找資源. The header link opens the sheet in
// place on every screen; Today's tile and About's card open the finder; the end of a 換角度
// summary and of a path ask 還想找人或找資源？; 家裡不安全 goes straight into safe mode.
// With UX_SHOTS=1 it writes /tmp/ux/help-*.png.
const key = (page, k) => page.locator(`[data-key="${k}"]`);
const DAY = new Date('2026-11-29T15:00:00+08:00');
const shot = async (page, name) => {
  if (!process.env.UX_SHOTS) return;
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `/tmp/ux/${name}.png` });
};
const sheetOpen = async (page) => {
  await key(page, 'help-sheet').waitFor();
  await expect(page.locator('#sheet .res-crisis-row a[href^="tel:"]').first()).toBeVisible();
};
const closeSheet = async (page) => {
  await page.goBack();
  await expect(page.locator('#sheet')).toBeHidden();
};

for (const [locale, l, tz, scheme] of [
  ['zh-TW', 'zh', 'Asia/Taipei', 'light'],
  ['zh-TW', 'zh', 'Asia/Taipei', 'dark'],
  ['en-US', 'en', 'America/Chicago', 'light'],
  ['en-US', 'en', 'America/Chicago', 'dark'],
]) {
  test.describe(`help entry points ${l} ${scheme}`, () => {
    test.use({ locale, timezoneId: tz, colorScheme: scheme, viewport: { width: 375, height: 667 } });
    const zh = l === 'zh';

    test('the header link opens the sheet in place on every tab; one tap calls', async ({ page }) => {
      await page.clock.install({ time: DAY });
      for (const tab of ['today', 'lens', 'words', 'journal', 'about']) {
        await page.goto('/#' + tab);
        await page.locator(`.view.${tab === 'words' ? 'language, .view.words' : tab}`).first().waitFor();
        const help = page.locator('#brand-help');
        // one quiet round icon, named for screen readers, at least 44px to tap
        await expect(help).toHaveAttribute('aria-label', zh ? '尋求幫助與心理支持' : 'Find help and emotional support');
        const hb = await help.boundingBox();
        expect(Math.min(hb.width, hb.height)).toBeGreaterThanOrEqual(44);
        await expect(page.locator('#brand-calm')).toHaveCount(0);
        await expect(help).toHaveAttribute('href', '#about');
        await help.click();
        await sheetOpen(page);
        await expect(page.locator('#sheet h2')).toHaveText(zh ? '需要幫忙' : 'Need help');
        // the page under the sheet is still the same tab
        expect(await page.evaluate(() => document.querySelector('#tabs [aria-current="page"]')?.getAttribute('href'))).toBe('#' + tab);
        // the pills are plain tel: and sms: links, the first of them a line to call
        const hrefs = await page.locator('#sheet .res-crisis-row a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
        expect(hrefs[0]).toBe(zh ? 'tel:1925' : 'tel:988');
        for (const href of hrefs) expect(href).toMatch(/^(tel:|sms:)\d+/);
        await closeSheet(page);
        await expect(help).toBeFocused();
      }
    });

    test('the sheet: region chips, every line folded, the door to the finder, 家裡不安全 into safe mode', async ({ page }) => {
      await page.clock.install({ time: DAY });
      await page.goto('/#today');
      await page.locator('#brand-help').click();
      await sheetOpen(page);
      // region: three chips; a tap changes the pills and stays on the sheet
      await expect(page.locator('#sheet .res-region button')).toHaveCount(3);
      await key(page, `res-region-${zh ? 'US' : 'TW'}`).click();
      await expect(page.locator(`#sheet .res-crisis-row a[href="tel:${zh ? '988' : '1925'}"]`)).toBeVisible();
      await expect(key(page, `res-region-${zh ? 'US' : 'TW'}`)).toBeFocused();
      await key(page, `res-region-${zh ? 'TW' : 'US'}`).click();
      // every line, with every region, is folded under 全部專線
      const fold = page.locator('#sheet [data-key="res-crisis-all"]');
      await expect(fold.locator('.help-lines')).toBeHidden();
      await fold.locator('summary').click();
      await expect(fold.locator('.help-lines .region-chips button')).toHaveCount(7);
      await expect(fold.locator(`.help-lines a[href="tel:${zh ? '113' : '911'}"]`).first()).toBeVisible();
      // a region picked in the folded list moves the pills too, and the fold stays open
      await fold.locator('[data-key="region-JP"]').click();
      await expect(page.locator('#sheet .res-crisis-row a[href="tel:0120061338"]')).toBeVisible();
      await expect(page.locator('#sheet [data-key="res-crisis-all"] .help-lines')).toBeVisible();
      await expect(page.locator('#sheet .res-region button')).toHaveCount(4);
      await key(page, `res-region-${zh ? 'TW' : 'US'}`).click();
      // 家裡不安全: straight into the finder's safe mode, lines only, quick exit in reach
      await page.locator('#sheet [data-key="help-unsafe"]').click();
      await expect(key(page, 'res-exit')).toBeVisible();
      await expect(page.locator('#sheet .res.res--safe h2')).toHaveText(zh ? '家裡不安全' : 'Home is not safe');
      await expect(key(page, 'res-safe-notes')).toBeVisible();
      await expect(page.locator(`#sheet .res-crisis-row a[href="tel:${zh ? '113' : '18007997233'}"]`)).toBeVisible();
      await expect(page.locator('#sheet .res-card a[href^="http"]')).toHaveCount(0);
      await expect(key(page, 'res-remember')).toHaveCount(0);
      expect(await page.evaluate(() => localStorage.getItem('murmur-resource-place'))).toBeNull();
      await closeSheet(page);
      await expect(page.locator('#brand-help')).toBeFocused();
      // the door: the whole 玉 block is one button and opens the finder's need list
      await page.locator('#brand-help').click();
      await sheetOpen(page);
      const door = page.locator('#sheet [data-key="resources-open"]');
      expect(await door.evaluate((el) => el.tagName)).toBe('BUTTON');
      await expect(door).toContainText(zh ? '找其他資源' : 'Find other resources');
      await door.click();
      await key(page, 'res-cat-talk').waitFor();
      await expect(page.locator('#sheet .res-crisis-row a[href^="tel:"]').first()).toBeVisible();
      await closeSheet(page);
      await expect(page.locator('.view.today')).toBeVisible();
    });

    test('Today: no 找資源 tile; the tool row keeps equal tiles', async ({ page }) => {
      await page.clock.install({ time: DAY });
      await page.goto('/#today');
      // help stays one tap away in the header, not among the things to play with
      await expect(key(page, 'resources-link')).toHaveCount(0);
      await todayMore(page);
      const boxes = await page.locator('.tool-row .tool-tile').evaluateAll((els) => els.map((e) => e.getBoundingClientRect()).map((r) => ({ y: Math.round(r.top), w: Math.round(r.width) })));
      // bedtime leaves the row in the evening (its card is above), so two or three tiles
      expect(boxes.length).toBe(await key(page, 'night-link').count() ? 3 : 2);
      expect(new Set(boxes.map((b) => b.y)).size).toBe(1);
      expect(Math.max(...boxes.map((b) => b.w)) - Math.min(...boxes.map((b) => b.w))).toBeLessThanOrEqual(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    });

    test('About: pills, then the finder card near the top; every line and 家裡不安全 under it', async ({ page }) => {
      await page.clock.install({ time: DAY });
      await page.goto('/#about');
      await key(page, 'about-help').waitFor();
      await page.evaluate(() => document.fonts.ready);
      await shot(page, `help-about-${l}-${scheme}`);
      const top = await page.evaluate(() => {
        const q = (s) => document.querySelector('#help ' + s).getBoundingClientRect();
        return { pills: q('.res-crisis-row').top, door: q('[data-key="resources-open"]').top, unsafe: q('[data-key="help-unsafe"]').top };
      });
      expect(top.pills).toBeLessThan(top.door);
      // about 420px down in Chinese (it was about 900); English copy above it runs longer
      // (round 2: the panel is as wide as the cards, not wider, so English labels wrap once more)
      expect(top.door).toBeLessThanOrEqual(zh ? 440 : 550);
      expect(top.door).toBeLessThan(top.unsafe);
      await expect(page.locator('#help .res-crisis-row a[href^="tel:"]').first()).toBeVisible();
      await expect(page.locator('#help .help-lines')).toBeHidden();
      await key(page, 'resources-open').click();
      await key(page, 'res-cat-talk').waitFor();
      await closeSheet(page);
      await key(page, 'help-unsafe').click();
      await expect(key(page, 'res-exit')).toBeVisible();
      await closeSheet(page);
    });
  });
}

test.describe('help entry points, 換角度', () => {
  test.use({ locale: 'zh-TW', viewport: { width: 375, height: 667 } });

  test('the end of a summary asks 還想找人或找資源？ and its button opens the sheet', async ({ page }) => {
    await page.goto('/#lens');
    // on the way there the bar is the quiet line, with the same way in
    await expect(key(page, 'lens-help')).toContainText('覺得這不只是一般的煩惱？');
    await page.locator('[data-key="lens-start"]').click();
    await enterConcern(page, '我一直擔心報告做不好，晚上睡不好', ['work']);
    await page.getByRole('button', { name: /比較三個角度/ }).click();
    await page.locator('.lens-card .btn').first().click();
    for (let i = 0; i < 4; i++) {
      if (await page.locator('.lens-summary').count()) break;
      if (await page.locator('.scale-11').count()) await page.locator('[data-key="scale-4"]').click();
      else await page.fill('#lens-answer', `回答 ${i + 1}`);
      await page.locator('[data-key="lens-next"]').click();
    }
    await expect(page.locator('.lens-summary')).toBeVisible();
    const bar = key(page, 'lens-help');
    await expect(bar).toContainText('還想找人或找資源？');
    const ask = key(page, 'help-ask');
    await expect(ask).toHaveText('求助和資源');
    expect((await ask.boundingBox()).height).toBeGreaterThanOrEqual(44);
    // it comes after the summary, at the end of the page
    expect(await page.evaluate(() => !!(document.querySelector('.lens-summary').compareDocumentPosition(document.querySelector('[data-key="lens-help"]')) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
    await ask.scrollIntoViewIfNeeded();
    await shot(page, 'help-summary-entry-zh-light');
    await ask.click();
    await sheetOpen(page);
    await closeSheet(page);
    await expect(page.locator('.lens-summary')).toBeVisible();
    await expect(ask).toBeFocused();
  });

  test('the end of a path asks the same, in place of the old text row', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-11-24T15:00:00+08:00') });
    await page.goto('/#lens');
    await key(page, 'paths-open').click();
    await key(page, 'want-act').click();
    await key(page, 'kind-problem').click();
    await key(page, 'dest-solve').click();
    await expect(key(page, 'lens-help')).toContainText('覺得這不只是一般的煩惱？');
    const next = () => key(page, 'paths-next').click();
    await key(page, 'paths-input-problem').fill('報告一直拖著沒有開始寫');
    await next();
    await key(page, 'paths-opt-some').click();
    await next();
    await key(page, 'paths-input-better').fill('至少寫出大綱');
    await next();
    for (const [i, v] of ['先寫十分鐘', '找同學一起寫', '把大綱分成三段'].entries()) await key(page, `paths-item-${i}`).fill(v);
    await next();
    await key(page, 'paths-good-0').fill('很快就能開始');
    await key(page, 'paths-cost-0').fill('可能寫不完');
    await next();
    await key(page, 'paths-own-0').click();
    await next();
    await key(page, 'paths-pair-step').fill('打開檔案，寫下三個標題');
    await key(page, 'paths-pair-when').fill('今天晚餐後');
    await next();
    await key(page, 'paths-summary').waitFor();
    await expect(key(page, 'lens-help')).toContainText('還想找人或找資源？');
    await expect(key(page, 'hand-help')).toHaveCount(0);
    await key(page, 'help-ask').scrollIntoViewIfNeeded();
    await shot(page, 'help-path-end-zh-light');
    await key(page, 'help-ask').click();
    await sheetOpen(page);
    await closeSheet(page);
    await expect(key(page, 'paths-summary')).toBeVisible();
  });

  test('an empty kind on the support map has a chip to the finder, opened on that need', async ({ page }) => {
    await page.goto('/#lens');
    await key(page, 'map-open').click();
    await key(page, 'map-add').click();
    await key(page, 'map-shape-person').click();
    await key(page, 'map-name').fill('阿哲');
    await key(page, 'map-ring-1').click();
    await key(page, 'map-help-listen').click();
    await key(page, 'map-save').click();
    const chip = key(page, 'map-help-link-advice');
    await expect(chip).toContainText('找資源');
    expect(await chip.evaluate((el) => el.classList.contains('chip'))).toBe(true);
    expect((await chip.boundingBox()).height).toBeGreaterThanOrEqual(44);
    await chip.scrollIntoViewIfNeeded();
    await shot(page, 'help-map-chip-zh-light');
    await chip.click();
    await expect(page.locator('#sheet .res h2')).toHaveText('不知道該找誰');
    await expect(page.locator('#sheet .res-crisis-row a[href="tel:1925"]')).toBeVisible();
  });
});

test.describe('help stays inline where a sheet would cover a sheet or a pause', () => {
  test.use({ locale: 'zh-TW' });
  test('a risk pause, 好慌 and bedtime keep their own help list', async ({ page }) => {
    // a pause in 換角度 shows the lines on the page itself
    await page.goto('/#lens');
    await page.locator('[data-key="lens-start"]').click();
    await page.fill('#lens-concern', '最近真的不想活了');
    await page.getByRole('button', { name: '下一步' }).click();
    await expect(page.locator('.crisis .help-lines a[href="tel:1925"]')).toBeVisible();
    await expect(key(page, 'help-sheet')).toHaveCount(0);
    await expect(key(page, 'lens-help')).toHaveCount(0);
    // 好慌 is a sheet: its help opens inside it
    await page.goto('/#today');
    await page.locator('.view.today').waitFor();
    await page.locator('#brand-help').click();
    await page.locator('#sheet [data-key="calm-link"]').click();
    await key(page, 'calm-help').click();
    await expect(page.locator('#sheet .help-lines a[href="tel:1925"]')).toBeVisible();
    await expect(key(page, 'help-sheet')).toHaveCount(0);
  });
});
