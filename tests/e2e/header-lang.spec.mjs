import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// 語言: the small language button at the top of every screen, left of the help icon. It shows
// a globe and the short name of the language in use, opens a list of the five languages, and
// switches at once through the same setting About uses.

const key = (page, k) => page.locator(`[data-key="${k}"]`);
const savedLang = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve) => {
        const q = indexedDB.open('murmur');
        q.onsuccess = () => {
          const r = q.result.transaction('settings').objectStore('settings').get('lang');
          r.onsuccess = () => resolve(r.result && (r.result.value ?? r.result));
          r.onerror = () => resolve(null);
        };
        q.onerror = () => resolve(null);
      })
  );
const openToday = async (page) => {
  await page.goto('/');
  await page.locator('.prompt-text').waitFor();
};
const box = (page, sel) => page.locator(sel).evaluate((el) => { const b = el.getBoundingClientRect(); return { left: b.left, right: b.right, top: b.top, bottom: b.bottom, width: b.width, height: b.height }; });

test.describe('header language button', () => {
  test.use({ locale: 'zh-TW' });

  test('on Today: switches at once, updates html lang, and is still there after a reload', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await openToday(page);
    const btn = page.locator('#brand-lang');
    await expect(btn).toBeVisible();
    await expect(btn.locator('.brand-lang-label')).toHaveText('繁中');
    await expect(btn).toHaveAttribute('aria-haspopup', 'menu');
    await expect(btn).toHaveAttribute('aria-expanded', 'false');
    await expect(btn).toHaveAccessibleName(/繁中.*選擇語言/);
    await expect(btn.locator('svg')).toHaveCount(1);
    // the language button, then the help icon, at the top right
    const b = await box(page, '#brand-lang');
    const hb = await box(page, '#brand-help');
    expect(b.width).toBeGreaterThanOrEqual(44);
    expect(b.height).toBeGreaterThanOrEqual(44);
    expect(b.right).toBeLessThanOrEqual(hb.left);
    expect(b.bottom).toBeLessThanOrEqual(60);
    // quieter than the wordmark: an 18px globe, 5px, a 13px label; what shows is a 32px pill
    // inside the 44px target, and it ends 10px before the help glyph
    const g = await box(page, '#brand-lang svg');
    const lb = await box(page, '#brand-lang .brand-lang-label');
    const hg = await box(page, '#brand-help svg');
    expect(g.width).toBe(18);
    expect(Math.round(g.left - b.left)).toBe(8);
    expect(Math.round(lb.left - g.right)).toBe(5);
    expect(Math.round(b.right - lb.right)).toBe(8);
    expect(Math.round(hg.left - b.right)).toBe(10);
    const pill = () => page.locator('#brand-lang').evaluate((el) => { const c = getComputedStyle(el, '::before'); return { height: el.getBoundingClientRect().height - parseFloat(c.top) - parseFloat(c.bottom), fill: c.backgroundColor, radius: c.borderTopLeftRadius }; });
    expect(await pill()).toEqual({ height: 32, fill: 'rgba(0, 0, 0, 0)', radius: '999px' });
    expect(await btn.evaluate((el) => { const c = getComputedStyle(el); return [c.fontSize, c.fontWeight, c.letterSpacing]; })).toEqual(['13px', '700', '0.39px']);

    await btn.click();
    await expect(btn).toHaveAttribute('aria-expanded', 'true');
    const menu = page.locator('#brand-lang-menu');
    await expect(menu).toBeVisible();
    await expect(menu.getByRole('menuitemradio')).toHaveText(['繁體中文', '简体中文', 'English', '日本語', 'Español']);
    await expect(key(page, 'brand-lang-zh-TW')).toHaveAttribute('aria-current', 'true');
    await expect(key(page, 'brand-lang-zh-TW')).toHaveAttribute('aria-checked', 'true');
    await expect(key(page, 'brand-lang-zh-TW').locator('svg')).toHaveCount(1);
    await expect(menu.locator('[aria-current]')).toHaveCount(1);
    await expect(key(page, 'brand-lang-zh-TW')).toBeFocused();
    await expect(key(page, 'brand-lang-ja')).toHaveAttribute('lang', 'ja');
    // open: the pill is 玉 soft; the list hangs 8px under it, flush with its right edge, 200px wide,
    // above the page's own layers
    await expect.poll(async () => (await pill()).fill).toBe('rgb(223, 233, 224)');
    const mb = await box(page, '#brand-lang-menu');
    expect(Math.round(mb.right - b.right)).toBe(0);
    expect(Math.round(mb.top - (b.bottom - 6))).toBe(8);
    expect(mb.width).toBe(200);
    const rows = await menu.locator('.brand-lang-item').evaluateAll((els) => els.map((el) => { const r = el.getBoundingClientRect(); const c = getComputedStyle(el); return { h: r.height, inset: r.left - el.parentElement.getBoundingClientRect().left - 1, size: c.fontSize, radius: c.borderTopLeftRadius, pad: c.paddingLeft, color: c.color }; }));
    expect(rows.map((r) => r.h)).toEqual([44, 44, 44, 44, 44]);
    expect(rows[0]).toEqual({ h: 44, inset: 4, size: '15px', radius: '6px', pad: '14px', color: 'rgb(37, 43, 40)' });
    expect(rows[1].color).toBe('rgb(98, 107, 100)');
    const on = await box(page, '[data-key="brand-lang-zh-TW"]');
    const tick = await box(page, '[data-key="brand-lang-zh-TW"] svg');
    expect(tick.width).toBe(15);
    expect(Math.round(on.right - tick.right)).toBe(14);
    // nothing of the page shows through or over the list
    expect(await page.evaluate(([x, y]) => !!document.elementFromPoint(x, y).closest('#brand-lang-menu'), [mb.left + 14, mb.top + 180])).toBe(true);
    expect(await page.evaluate(([x, y]) => !!document.elementFromPoint(x, y).closest('#brand-lang-menu'), [mb.left + 30, mb.bottom - 8])).toBe(true);

    // no reload: a mark left on the page is still there after the switch
    await page.evaluate(() => (window.__sameDocument = true));
    await key(page, 'brand-lang-en').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(menu).toBeHidden();
    await expect(btn.locator('.brand-lang-label')).toHaveText('EN');
    await expect(btn).toHaveAccessibleName(/EN.*Choose language/);
    await expect(btn).toBeFocused();
    await expect(page.locator('#brand-help')).toHaveAttribute('aria-label', 'Find help and emotional support');
    await expect(page.locator('#tabs .tab.on')).toHaveAttribute('href', '#today');
    expect(await page.evaluate(() => window.__sameDocument)).toBe(true);
    await expect.poll(() => savedLang(page)).toBe('en');

    await page.reload();
    await page.locator('.prompt-text').waitFor();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('#brand-lang .brand-lang-label')).toHaveText('EN');
    await page.locator('#brand-lang').click();
    await expect(key(page, 'brand-lang-en')).toHaveAttribute('aria-current', 'true');
    await expect(menu.locator('[aria-current]')).toHaveCount(1);
    expect(errors).toEqual([]);
  });

  test('every tab has it, and it stays in step with the setting in About', async ({ page }) => {
    await openToday(page);
    for (const tab of ['lens', 'words', 'journal', 'about', 'today']) {
      await page.locator(`#tabs a[href="#${tab}"]`).click();
      await expect(page.locator(`#tabs a[href="#${tab}"]`)).toHaveAttribute('aria-current', 'page');
      await expect(page.locator('#brand-lang')).toBeVisible();
      await expect(page.locator('#brand-help')).toBeVisible();
    }
    // the header changes the language: About's chips follow
    await page.locator('#tabs a[href="#about"]').click();
    await page.locator('#brand-lang').click();
    await key(page, 'brand-lang-es').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await expect(key(page, 'lang-es')).toHaveAttribute('aria-pressed', 'true');
    await expect(key(page, 'lang-zh-TW')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('#tabs a[href="#about"]')).toHaveAttribute('aria-current', 'page');
    // About changes the language: the header follows
    await key(page, 'lang-ja').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
    await expect(page.locator('#brand-lang .brand-lang-label')).toHaveText('日本語');
    await page.locator('#brand-lang').click();
    await expect(key(page, 'brand-lang-ja')).toHaveAttribute('aria-current', 'true');
    await expect(key(page, 'brand-lang-es')).not.toHaveAttribute('aria-current', 'true');
    await key(page, 'brand-lang-zh-CN').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-Hans-CN');
    await expect(page.locator('#brand-lang .brand-lang-label')).toHaveText('简中');
    await expect.poll(() => savedLang(page)).toBe('zh-CN');
  });

  test('keyboard: Enter opens, arrows move, Escape closes and focus returns; a tap outside closes', async ({ page }) => {
    await openToday(page);
    const btn = page.locator('#brand-lang');
    const menu = page.locator('#brand-lang-menu');
    await btn.focus();
    await page.keyboard.press('Enter');
    await expect(menu).toBeVisible();
    await expect(key(page, 'brand-lang-zh-TW')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(key(page, 'brand-lang-zh-CN')).toBeFocused();
    await page.keyboard.press('End');
    await expect(key(page, 'brand-lang-es')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(key(page, 'brand-lang-zh-TW')).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(key(page, 'brand-lang-es')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(btn).toBeFocused();
    await expect(btn).toHaveAttribute('aria-expanded', 'false');
    // Escape changed nothing, and no sheet was opened or closed by it
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-Hant-TW');
    await expect(page.locator('#sheet')).toBeHidden();

    // the arrow keys open it too; a choice made with the keyboard puts focus back on the button
    await page.keyboard.press('ArrowDown');
    await expect(menu).toBeVisible();
    await page.keyboard.press('Home');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expect(key(page, 'brand-lang-en')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(menu).toBeHidden();
    await expect(btn).toBeFocused();

    // a tap anywhere else closes it; the help icon still opens its sheet
    await btn.click();
    await expect(menu).toBeVisible();
    await page.locator('.prompt-text').click();
    await expect(menu).toBeHidden();
    await btn.click();
    await page.locator('#brand-help').click();
    await expect(page.locator('#sheet')).toBeVisible();
    await expect(menu).toBeHidden();
  });

  test('accessibility audit with the list open, light and dark', async ({ browser }) => {
    for (const colorScheme of ['light', 'dark']) {
      const ctx = await browser.newContext({ locale: 'zh-TW', colorScheme, viewport: { width: 390, height: 844 }, baseURL: 'http://localhost:8787/', timezoneId: 'Asia/Taipei' });
      const page = await ctx.newPage();
      await page.addInitScript(() => (Date.prototype.getHours = () => 12));
      await openToday(page);
      await page.locator('#brand-lang').click();
      await expect(page.locator('#brand-lang-menu')).toBeVisible();
      const results = await new AxeBuilder({ page }).include('.brand').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' | ')}`), colorScheme).toEqual([]);
      // flat: no shadow, an 8px corner, nothing moving
      const css = await page.locator('#brand-lang-menu').evaluate((el) => { const c = getComputedStyle(el); return { shadow: c.boxShadow, radius: c.borderTopLeftRadius, anim: c.animationName }; });
      expect(css).toEqual({ shadow: 'none', radius: '8px', anim: 'none' });
      await ctx.close();
    }
  });

  test('at 320px nothing overflows or overlaps, in every language, with the list open or closed', async ({ browser }) => {
    for (const width of [320, 360, 390]) {
      const ctx = await browser.newContext({ locale: 'zh-TW', viewport: { width, height: 700 }, baseURL: 'http://localhost:8787/', timezoneId: 'Asia/Taipei' });
      const page = await ctx.newPage();
      await openToday(page);
      for (const code of ['zh-TW', 'ja', 'es', 'zh-CN', 'en']) {
        if (code !== 'zh-TW') {
          await page.locator('#brand-lang').click();
          await key(page, `brand-lang-${code}`).click();
          await expect(page.locator('html')).toHaveAttribute('data-locale', code);
        }
        const m = await page.evaluate(() => {
          const r = (s) => document.querySelector(s).getBoundingClientRect();
          const name = r('#brand-name');
          const lang = r('#brand-lang');
          const help = r('#brand-help');
          const glyph = r('#brand-help svg');
          return { glyphLeft: glyph.left, glyphRight: glyph.right, nameLeft: name.left, scroll: document.documentElement.scrollWidth, inner: window.innerWidth, nameRight: name.right, nameHeight: name.height, langLeft: lang.left, langRight: lang.right, langW: lang.width, langH: lang.height, helpLeft: help.left, helpRight: help.right, header: r('.brand').height };
        });
        const at = `${width}px ${code}`;
        expect(m.scroll, at).toBeLessThanOrEqual(m.inner);
        // the wordmark stays on one line and clear of the button
        expect(m.nameHeight, at).toBeLessThan(30);
        expect(m.nameRight + 8, at).toBeLessThanOrEqual(m.langLeft);
        // the pill ends 10px before the help glyph, 8px under 360px (the two targets then share 2px)
        expect(Math.round(m.glyphLeft - m.langRight), at).toBe(width < 360 ? 8 : 10);
        expect(m.langRight, at).toBeLessThanOrEqual(m.helpLeft + (width < 360 ? 2 : 0));
        if (width < 360) {
          expect(Math.round(m.nameLeft), at).toBe(12);
          expect(Math.round(m.inner - m.glyphRight), at).toBe(12);
        }
        expect(m.helpRight, at).toBeLessThanOrEqual(m.inner);
        expect(m.langW, at).toBeGreaterThanOrEqual(44);
        expect(m.langH, at).toBeGreaterThanOrEqual(44);
        expect(m.header, at).toBe(60);
        // the list opens inside the screen
        await page.locator('#brand-lang').click();
        const menu = await box(page, '#brand-lang-menu');
        expect(menu.left, at).toBeGreaterThanOrEqual(0);
        expect(menu.right, at).toBeLessThanOrEqual(width);
        expect(menu.width, at).toBe(width < 360 ? 176 : 200);
        expect(await page.evaluate(() => document.documentElement.scrollWidth), at).toBeLessThanOrEqual(width);
        await page.keyboard.press('Escape');
        await expect(page.locator('#brand-lang-menu')).toBeHidden();
      }
      // under 360px the wordmark leaves out the local name; from 390px every language shows it
      await page.locator('#brand-lang').click();
      await key(page, 'brand-lang-zh-TW').click();
      await expect(page.locator('html')).toHaveAttribute('data-locale', 'zh-TW');
      if (width < 360) await expect(page.locator('#brand-zh')).toBeHidden();
      else await expect(page.locator('#brand-zh')).toBeVisible();
      await ctx.close();
    }
  });

  test('reduced motion: the button and the list do not animate', async ({ browser }) => {
    const ctx = await browser.newContext({ locale: 'zh-TW', reducedMotion: 'reduce', viewport: { width: 390, height: 844 }, baseURL: 'http://localhost:8787/', timezoneId: 'Asia/Taipei' });
    const page = await ctx.newPage();
    await openToday(page);
    await page.locator('#brand-lang').click();
    const css = await page.evaluate(() => [['#brand-lang'], ['#brand-lang', '::before'], ['#brand-lang-menu'], ['.brand-lang-item']].map(([s, pseudo]) => { const c = getComputedStyle(document.querySelector(s), pseudo); return [c.transitionDuration, c.animationName]; }));
    for (const [dur, anim] of css) {
      expect(dur).toBe('0s');
      expect(anim).toBe('none');
    }
    await ctx.close();
  });
});
