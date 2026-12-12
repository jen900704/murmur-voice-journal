import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { enterConcern, todayMore } from './helpers.mjs';

// Japanese, Spanish and Simplified Chinese: the language is taken from the browser, the page
// says which language it is in, Today, one 換角度 round, the help lines and the picker in About
// work, and each screen passes the accessibility audit. Text that is not translated yet falls
// back (English for ja and es, converted Traditional for zh-CN), so these tests read keys,
// numbers and the handful of safety strings that are translated, not whole sentences.

const key = (page, k) => page.locator(`[data-key="${k}"]`);
const audit = async (page, name) => {
  // let a screen's short arrival finish, so nothing is read half faded
  await page.waitForTimeout(400);
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' | ')}`), name).toEqual([]);
};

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

const LOCALES = [
  { name: 'ja', locale: 'ja-JP', tz: 'Asia/Tokyo', code: 'ja', html: 'ja', region: 'JP', first: '0120061338', now: ['110', '119'], abuse: '0120279889', help: '助けとこころの支え', pause: 'いったん止まりましょう', worry: '仕事の締め切りが気になって眠れない', risky: '死にたい', denied: '死にたくない', idiom: '死ぬほど嬉しい' },
  { name: 'es', locale: 'es-ES', tz: 'Europe/Madrid', code: 'es', html: 'es', region: 'ES', first: '024', now: ['112'], abuse: '016', help: 'ayuda y apoyo', pause: 'Un momento', worry: 'No dejo de pensar en la entrega del trabajo', risky: 'ya no quiero vivir', denied: 'no quiero morir', idiom: 'me muero de risa' },
  { name: 'es in Mexico', locale: 'es-MX', tz: 'America/Mexico_City', code: 'es', html: 'es', region: 'MX', first: '8009112000', now: ['911'], abuse: null, help: 'ayuda y apoyo', pause: 'Un momento', worry: 'No dejo de pensar en la entrega del trabajo', risky: 'quiero morirme', denied: 'no me quiero morir', idiom: 'me muero de hambre' },
  { name: 'zh-CN', locale: 'zh-CN', tz: 'Asia/Shanghai', code: 'zh-CN', html: 'zh-Hans-CN', region: 'CN', first: '12356', now: ['110', '120'], abuse: null, help: '寻求帮助', pause: '先停一下', worry: '一直担心工作做不完，睡不好', risky: '我不想活了', denied: '我不想死', idiom: '笑死我了' },
];

for (const L of LOCALES) {
  test.describe(`locale ${L.name}`, () => {
    test.use({ locale: L.locale, timezoneId: L.tz });

    test('Today: language from the browser, html lang, first-run picker, fonts and no errors', async ({ page }) => {
      const errors = [];
      page.on('pageerror', (e) => errors.push(String(e)));
      const asked = [];
      page.on('request', (r) => asked.push(new URL(r.url()).pathname));
      await page.goto('/');
      await page.locator('.prompt-text').waitFor();
      await expect(page.locator('html')).toHaveAttribute('lang', L.html);
      expect(await page.evaluate(() => document.documentElement.dataset.locale)).toBe(L.code);
      // the header's help link is one of the strings translated with the safety work
      await expect(page.locator('#brand-help')).toHaveAttribute('aria-label', new RegExp(L.help));
      // a new person in one of the added languages sees the language choice on the first screen
      const first = key(page, 'lang-first');
      await expect(first).toBeVisible();
      await expect(first.locator('button')).toHaveText(['繁體中文', '简体中文', 'English', '日本語', 'Español']);
      await expect(key(page, `first-lang-${L.code}`)).toHaveAttribute('aria-pressed', 'true');
      // only this language's locale file is read; nothing leaves the origin
      expect(asked.filter((p) => /\/locales\//.test(p))).toEqual([`/locales/${L.code}.json`]);
      for (const p of asked) expect(p.startsWith('/'), p).toBe(true);
      // the on-demand fonts: each language fetches its own and no other language's
      await page.evaluate(() => document.fonts.ready);
      const lazy = asked.filter((p) => /murmur-(?:round|black)-\w+\.woff2$/.test(p)).map((p) => p.split('/').pop()).sort();
      expect(lazy).toEqual(L.code === 'ja' ? ['murmur-black-ja.woff2', 'murmur-round-ja.woff2'] : L.code === 'zh-CN' ? ['murmur-black-sc.woff2'] : []);
      // the date line follows the language
      const day = await page.locator('.ticket-day').innerText();
      const want = await page.evaluate((tag) => new Date().toLocaleDateString(tag, { weekday: 'long' }), L.html);
      expect(day).toContain(want);
      // typed words: an idiom passes, a denial gets the quiet line, a risk phrase pauses with this region's lines
      await todayMore(page);
      await page.locator('[data-key="nine-grid"] button').first().click();
      const field = page.locator('#composer-text');
      await field.fill(L.idiom);
      await expect(key(page, 'composer-live-help')).toHaveCount(0);
      await field.fill(L.denied);
      await expect(key(page, 'composer-live-help')).toHaveCount(0);
      await expect(page.locator('.soft-line')).toBeVisible();
      await field.fill(L.risky);
      const pause = key(page, 'composer-live-help');
      await expect(pause).toBeVisible();
      await expect(pause).toContainText(L.pause);
      await expect(pause.locator(`a[href="tel:${L.first}"]`)).toBeVisible();
      await expect(key(page, `region-${L.region}`)).toHaveAttribute('aria-pressed', 'true');
      await audit(page, `${L.name} today with pause`);
      expect(errors).toEqual([]);
    });

    test('first screen: choosing a language switches at once and is remembered', async ({ page }) => {
      const errors = [];
      page.on('pageerror', (e) => errors.push(String(e)));
      await page.goto('/');
      await page.locator('.prompt-text').waitFor();
      await key(page, 'first-lang-en').click();
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      await expect.poll(() => savedLang(page)).toBe('en');
      await expect(key(page, 'lang-first')).toHaveCount(0);
      await page.reload();
      await page.locator('.prompt-text').waitFor();
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      expect(errors).toEqual([]);
    });

    test('換角度: one round from worry to summary', async ({ page }) => {
      const errors = [];
      page.on('pageerror', (e) => errors.push(String(e)));
      await page.goto('/#lens');
      await key(page, 'lens-start').click();
      await enterConcern(page, L.worry, ['work']);
      await key(page, 'lens-pick-all').click();
      await key(page, 'pick-cognitive').click();
      await audit(page, `${L.name} lens question`);
      for (let i = 0; i < 6; i++) {
        if (await page.locator('.lens-summary').count()) break;
        if (await page.locator('.scale-11').count()) await key(page, 'scale-4').click();
        else await page.fill('#lens-answer', `${L.worry} ${i + 1}`);
        await key(page, 'lens-next').click();
      }
      const summary = page.locator('.lens-summary');
      await expect(summary).toBeVisible();
      // the person's own words are shown exactly as written, in every language
      await expect(summary).toContainText(`${L.worry} 1`);
      // no AI wording in these languages, and the language mirror's clue box only where word lists exist
      await expect(key(page, 'ai-note')).toHaveCount(0);
      if (L.code !== 'zh-CN') await expect(key(page, 'lens-clues')).toBeHidden();
      await audit(page, `${L.name} lens summary`);
      expect(errors).toEqual([]);
    });

    test('help lines: this region first, every region one tap away, no dead links', async ({ page }) => {
      await page.goto('/#about');
      // About's compact help: pills to call first, every line (and every region) under 全部專線
      await key(page, 'about-help').waitFor();
      await expect(key(page, 'res-crisis-0')).toHaveAttribute('href', `tel:${L.first}`);
      // a pill is the number and the line's name, with no comma or colon left from the label
      for (const name of await key(page, 'about-help').locator('.res-pill-name').allInnerTexts()) expect(name.trim()).toMatch(/^[^\s,，、:：;；]/);
      if (L.region === 'ES') await expect(key(page, 'res-crisis-0')).toHaveText(/^024\s*línea de atención a la conducta suicida$/);
      await key(page, 'res-crisis-all').locator('summary').click();
      const help = page.locator('#help .help-lines');
      await help.waitFor();
      await expect(key(page, `region-${L.region}`)).toHaveAttribute('aria-pressed', 'true');
      const tels = await help.locator('.resource-list a[href^="tel:"]').evaluateAll((as) => as.map((a) => a.getAttribute('href').slice(4)));
      expect(tels[0]).toBe(L.first);
      for (const n of L.now) expect(tels).toContain(n);
      if (L.abuse) expect(tels).toContain(L.abuse);
      // every row has a label; a row without a verified route has no link at all
      for (const li of await help.locator('.resource-list li').all()) {
        expect((await li.locator('span').first().innerText()).trim().length).toBeGreaterThan(3);
        for (const a of await li.locator('a').all()) expect(await a.getAttribute('href')).toMatch(/^(tel:\d+|sms:\d+|https:\/\/)/);
      }
      // the seven regions, each named in this language
      await expect(help.locator('.region-chips button')).toHaveCount(7);
      await key(page, 'region-TW').click();
      await expect(help.locator('a[href="tel:1925"]')).toBeVisible();
      await key(page, `region-${L.region}`).click();
      await expect(help.locator(`a[href="tel:${L.first}"]`)).toBeVisible();
      await audit(page, `${L.name} about and help lines`);
      // the resource finder has data for Taiwan and the US only, and says so here
      await key(page, 'resources-open').click();
      await expect(key(page, 'res-no-finder')).toBeVisible();
      await expect(page.locator(`#sheet [data-key="res-crisis"] a[href="tel:${L.first}"]`).first()).toBeVisible();
      await expect(page.locator('[data-key^="res-cat-"]')).toHaveCount(0);
      await audit(page, `${L.name} resource finder`);
    });

    test('About: the picker names each language in itself and switches everything', async ({ page }) => {
      await page.goto('/#about');
      const chips = page.locator('.lang-chips button');
      await expect(chips).toHaveText(['繁體中文', '简体中文', 'English', '日本語', 'Español']);
      await expect(chips.nth(0)).toHaveAttribute('lang', 'zh-Hant-TW');
      await expect(chips.nth(1)).toHaveAttribute('lang', 'zh-Hans-CN');
      await expect(key(page, `lang-${L.code}`)).toHaveAttribute('aria-pressed', 'true');
      for (const [code, html, tab] of [['zh-TW', 'zh-Hant-TW', '今天'], ['zh-CN', 'zh-Hans-CN', '今天'], ['en', 'en', 'Today'], ['ja', 'ja', null], ['es', 'es', null]]) {
        await key(page, `lang-${code}`).click();
        await expect(page.locator('html')).toHaveAttribute('lang', html);
        await expect(key(page, `lang-${code}`)).toHaveAttribute('aria-pressed', 'true');
        if (tab) await expect(page.locator('#tabs')).toContainText(tab);
      }
      // the choice is stored and wins over the browser's language from then on
      const other = L.code === 'ja' ? 'es' : 'ja';
      await key(page, `lang-${other}`).click();
      await expect(page.locator('html')).toHaveAttribute('lang', other);
      await expect.poll(() => savedLang(page)).toBe(other);
      await page.reload();
      await expect(page.locator('html')).toHaveAttribute('lang', L.code === 'ja' ? 'es' : 'ja');
      await key(page, `lang-${L.code}`).click();
      await expect(page.locator('html')).toHaveAttribute('lang', L.html);
      // AI features say where they work
      if (L.code !== 'en') await expect(key(page, 'ai-lang-note')).toBeVisible();
    });

    test('語言鏡: off with one clear line for ja and es, the Chinese lists for zh-CN', async ({ page }) => {
      await page.goto('/#words');
      await key(page, 'll-text').waitFor();
      if (L.code === 'zh-CN') {
        await expect(key(page, 'll-not-yet')).toHaveCount(0);
        await key(page, 'll-text').fill('我觉得很难过，应该不会好了');
        await expect(page.locator('[data-key="ll-lit"] mark').first()).toBeVisible();
        await expect(key(page, 'll-analyze')).toBeVisible();
      } else {
        await expect(key(page, 'll-not-yet')).toBeVisible();
        await expect(key(page, 'll-analyze')).toHaveCount(0);
        await expect(key(page, 'll-all')).toHaveCount(0);
        // the sample line stays in the language it was written in
        const sample = await page.locator('[data-key="ll-lit"] .ll-lit-text').first().getAttribute('lang');
        expect(['en', 'zh-Hant']).toContain(sample);
      }
      await audit(page, `${L.name} language mirror`);
    });
  });
}

test.describe('locale fallbacks', () => {
  test.use({ locale: 'fr-FR', timezoneId: 'Europe/Paris' });
  test('a browser language Murmur does not have: English, no first-run picker, the "elsewhere" lines', async ({ page }) => {
    await page.goto('/');
    await page.locator('.prompt-text').waitFor();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(key(page, 'lang-first')).toHaveCount(0);
    await page.goto('/#about');
    await expect(key(page, 'region-other')).toHaveAttribute('aria-pressed', 'true');
  });
});
