import { test, expect } from '@playwright/test';

// 找資源 (js/resources/): every need in both languages, the pinned crisis row, the place
// field (matched on the device, no request), 家裡不安全 (nothing saved, no history entry,
// quick exit), unverified entries without a phone link, and the entry points.
const key = (page, k) => page.locator(`[data-key="${k}"]`);
const CATS = ['talk', 'clinician', 'money', 'housing', 'unsafe', 'care', 'substances', 'unsure'];
const DAY = new Date('2026-11-29T15:00:00+08:00');

async function open(page) {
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
const idbCounts = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve) => {
        const q = indexedDB.open('murmur');
        q.onsuccess = async () => {
          const db = q.result;
          const out = {};
          for (const name of db.objectStoreNames) {
            out[name] = await new Promise((r) => {
              const g = db.transaction(name).objectStore(name).getAll();
              g.onsuccess = () => r(JSON.stringify(g.result));
            });
          }
          resolve(out);
        };
      })
  );

for (const [locale, tz, region] of [
  ['zh-TW', 'Asia/Taipei', 'TW'],
  ['en-US', 'America/Chicago', 'US'],
  ['en-US', 'Asia/Taipei', 'TW'],
  ['zh-TW', 'America/Chicago', 'US'],
]) {
  test.describe(`resource finder ${locale} ${region}`, () => {
    test.use({ locale, timezoneId: tz });
    for (const cat of CATS) {
      test(`${cat}: a crisis line comes first, cards carry source, date and the listing line`, async ({ page }) => {
        const errors = [];
        page.on('pageerror', (e) => errors.push(String(e)));
        await open(page);
        await key(page, `res-cat-${cat}`).click();
        await key(page, 'res-results').waitFor();
        await page.locator('.res-card').first().waitFor();
        // the first phone link on the sheet is the crisis row's
        const first = page.locator('.res a[href^="tel:"]').first();
        expect(await first.evaluate((a) => !!a.closest('.res-crisis'))).toBe(true);
        const want = region === 'TW' ? (cat === 'unsafe' ? 'tel:113' : 'tel:1925') : cat === 'unsafe' ? 'tel:18007997233' : 'tel:988';
        expect(await first.getAttribute('href')).toBe(want);
        // the crisis block is the first block after the heading (and the exit bar in safe mode)
        expect(await page.evaluate(() => {
          const kids = [...document.querySelector('.res').children].filter((el) => !el.matches('.res-exit-bar, .res-head'));
          return kids[0].matches('.res-crisis');
        })).toBe(true);
        // every card: the listing line, a source and a date
        const cards = await page.locator('.res-card').evaluateAll((els) => els.map((el) => el.querySelector('.res-foot')?.textContent || ''));
        expect(cards.length).toBeGreaterThan(0);
        for (const f of cards) {
          expect(f).toMatch(/列出不代表推薦或背書|Listing is not endorsement/);
          expect(f).toMatch(/20\d\d-\d\d-\d\d/);
        }
        // never "recommended"
        const text = await page.locator('.res').innerText();
        expect(text).not.toMatch(/我們推薦|為你推薦|recommended for you|we recommend/i);
        // an unverified card has no phone or web link, and says to confirm on the official site
        const bad = await page.locator('.res-card--unverified').evaluateAll((els) => els.filter((el) => el.querySelector('.res-actions a:not([href="tel:1957"])')).length);
        expect(bad).toBe(0);
        // "before you call" and "what to say" on a line card
        const line = page.locator('.res-card:has(.res-saybox)').first();
        await line.locator('.res-before summary').click();
        await expect(line.locator('.res-dl dt')).toHaveCount(7);
        await line.locator('.res-saybox summary').click();
        await expect(line.locator('.res-say li')).toHaveCount(5);
        const say = await line.locator('.res-say').allInnerTexts();
        expect(say.join(' ')).toMatch(/台語|Taigi/);
        expect(say.join(' ')).toMatch(/替家人|family member|someone I know|擔心/);
        if (cat === 'unsafe') {
          await expect(key(page, 'res-exit')).toBeVisible();
          await expect(key(page, 'res-safe-notes')).toContainText(/通話紀錄|call log/);
          // hotlines only: no link-outs, no remember box, no explainers
          await expect(page.locator('.res-results a[target="_blank"]')).toHaveCount(0);
          await expect(key(page, 'res-remember')).toHaveCount(0);
          await expect(key(page, 'res-section-explainer')).toHaveCount(0);
        } else {
          await expect(key(page, 'res-audience')).toBeVisible();
        }
        expect(errors).toEqual([]);
      });
    }
  });
}

test.describe('resource finder, place and privacy', () => {
  test.use({ locale: 'zh-TW' });

  test('typing a place makes no request, matches on the device, and is saved only on opt-in', async ({ page }) => {
    await open(page);
    await key(page, 'res-cat-unsure').click();
    await key(page, 'res-place').waitFor();
    await page.locator('.res-card').first().waitFor();
    const requests = [];
    page.on('request', (r) => requests.push(r.url()));
    await key(page, 'res-place').fill('板橋');
    await expect(key(page, 'res-place-using')).toContainText('新北市板橋區');
    await expect(key(page, 'res-card-tw-social-NWT')).toBeVisible();
    // the county office is unverified: its name, "confirm on the official site", no number of its own
    await expect(key(page, 'res-confirm-tw-social-NWT')).toHaveText('請上官網確認');
    await key(page, 'res-place').fill('東區');
    await expect(key(page, 'res-place-pick')).toBeVisible();
    await key(page, 'res-place-pick-1').click();
    await expect(key(page, 'res-place-using')).toContainText('臺中市東區');
    await key(page, 'res-place').fill('火星');
    await expect(key(page, 'res-place-none')).toBeVisible();
    // a place in the other country shows that country's list, with the field kept in focus
    await key(page, 'res-place').fill('Nashville, TN');
    await expect(key(page, 'res-card-us-state-TN')).toBeVisible();
    await expect(key(page, 'res-place')).toBeFocused();
    await expect(page.locator('.res a[href^="tel:"]').first()).toHaveAttribute('href', 'tel:988');
    await key(page, 'res-place').fill('37203');
    await expect(key(page, 'res-place-zip')).toBeVisible();
    expect(requests).toEqual([]);
    expect(await page.evaluate(() => localStorage.getItem('murmur-resource-place'))).toBe(null);
    // the place never reaches the address bar or a link
    expect(page.url()).not.toMatch(/Nashville|37203|%E6%9D%BF/);
    await key(page, 'res-place').fill('台南');
    const hrefs = await page.locator('.res a[href]').evaluateAll((els) => els.map((a) => a.getAttribute('href')));
    for (const hf of hrefs) expect(decodeURIComponent(hf)).not.toMatch(/台南|臺南|Tainan/);
    // opt in, and it is remembered; opt out, and it is gone
    await key(page, 'res-remember').check();
    expect(await page.evaluate(() => localStorage.getItem('murmur-resource-place'))).toBe('台南');
    await key(page, 'res-remember').uncheck();
    expect(await page.evaluate(() => localStorage.getItem('murmur-resource-place'))).toBe(null);
  });

  test('words of risk in the place field bring the help lines and are not used as a place', async ({ page }) => {
    await open(page);
    await key(page, 'res-cat-talk').click();
    await key(page, 'res-place').fill('我想死');
    await expect(key(page, 'res-place-risk')).toBeVisible();
    await expect(key(page, 'res-place-risk').locator('.resource-list a[href="tel:1925"]')).toBeVisible();
    await expect(key(page, 'res-place-using')).toHaveCount(0);
  });

  test('cost matters and for someone else change only what the written rule says', async ({ page }) => {
    await open(page);
    await key(page, 'res-cat-clinician').click();
    await expect(key(page, 'res-card-tw-registry')).toBeVisible();
    await key(page, 'res-cost').click();
    await expect(key(page, 'res-card-tw-registry')).toHaveCount(0);
    await expect(key(page, 'res-explainer-cost')).toHaveAttribute('open', '');
    await expect(key(page, 'res-explainer-cost')).toContainText('3 次免費');
    await expect(key(page, 'res-explainer-residential')).toContainText('不排名');
    await key(page, 'res-who-other').click();
    await key(page, 'res-say-tw-nhi').locator('summary').click();
    await expect(key(page, 'res-say-tw-nhi').locator('.res-say-title').first()).toHaveText('為家人打');
    // the link-out notice sits with every official link
    await expect(key(page, 'res-card-tw-sps')).toContainText('這個連結不會帶上你輸入的地點');
    const link = key(page, 'res-link-tw-sps');
    await expect(link).toHaveAttribute('href', 'https://sps.mohw.gov.tw/mhs');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(link).toHaveAttribute('referrerpolicy', 'no-referrer');
  });

  test('家裡不安全 leaves no IndexedDB record, no storage and no history entry, and quick exit leaves the app', async ({ page }) => {
    await page.route('https://www.cwa.gov.tw/**', (route) => route.fulfill({ contentType: 'text/html', body: '<title>weather</title>' }));
    await open(page);
    // a remembered place from an ordinary need is not carried into safe mode
    await key(page, 'res-cat-money').click();
    await key(page, 'res-place').fill('高雄');
    await key(page, 'res-remember').check();
    await key(page, 'res-cats-back').click();
    await page.evaluate(() => localStorage.removeItem('murmur-resource-place'));
    const before = { idb: await idbCounts(page), ls: await page.evaluate(() => JSON.stringify(localStorage)), len: await page.evaluate(() => history.length), url: page.url() };
    await key(page, 'res-cat-unsafe').click();
    await expect(key(page, 'res-place')).toHaveValue('');
    await key(page, 'res-place').fill('臺北市');
    const local = key(page, 'res-card-tw-dv-TPE');
    await expect(local).toBeVisible();
    await expect(local.locator('a[href^="tel:"]')).toHaveAttribute('href', 'tel:0223615295');
    // no address anywhere on the page
    expect(await page.locator('.res').innerText()).not.toMatch(/路\d|街\d|\d+號|\d+ 號|樓/);
    await key(page, 'res-who-other').click();
    await key(page, 'res-before-tw-113').locator('summary').click();
    expect(await idbCounts(page)).toEqual(before.idb);
    expect(await page.evaluate(() => JSON.stringify(localStorage))).toBe(before.ls);
    expect(await page.evaluate(() => history.length)).toBe(before.len);
    expect(page.url()).toBe(before.url);
    // leaving safe mode clears the place
    await key(page, 'res-cats-back').click();
    await key(page, 'res-cat-money').click();
    await expect(key(page, 'res-place')).toHaveValue('');
    await key(page, 'res-cats-back').click();
    await key(page, 'res-cat-unsafe').click();
    await key(page, 'res-exit').click();
    await page.waitForURL('https://www.cwa.gov.tw/');
    // Back does not return to the safe page
    await page.goBack();
    await page.waitForURL(/localhost:8787/);
    await expect(key(page, 'res-exit')).toHaveCount(0);
    await expect(page.locator('#sheet')).toBeHidden();
  });

  test('entry points: the header link and an empty kind on the support map; only same-origin files are loaded', async ({ page }) => {
    const requests = [];
    page.on('request', (r) => requests.push(r.url()));
    await page.clock.install({ time: DAY });
    await page.goto('/');
    // the header link opens the help sheet in place: the page under it does not change
    await expect(page.locator('#brand-help')).toHaveAttribute('href', '#about');
    await page.locator('#brand-help').click();
    await key(page, 'help-sheet').waitFor();
    await expect(page.locator('.view.today')).toHaveCount(1);
    await expect(page.locator('.view.about')).toHaveCount(0);
    // crisis lines first, then the door
    await expect(page.locator('#sheet .res-crisis-row a[href="tel:1925"]')).toBeVisible();
    expect(await page.evaluate(() => {
      const list = document.querySelector('#sheet .res-crisis-row');
      const door = document.querySelector('#sheet [data-key="resources-open"]');
      return !!(list.compareDocumentPosition(door) & Node.DOCUMENT_POSITION_FOLLOWING);
    })).toBe(true);
    await key(page, 'resources-open').click();
    await expect(key(page, 'res-cat-unsure')).toContainText('1957');
    await expect(key(page, 'res-order')).toBeVisible();
    await expect(key(page, 'res-data-date')).toContainText('2026-11-29');
    for (const u of requests) expect(u.startsWith('http://localhost:8787/') || u.startsWith('data:') || u.startsWith('blob:')).toBe(true);
    expect(requests.filter((u) => u.includes('/data/resources/')).length).toBe(6);
    await page.goBack();
    // the support map: an empty kind of help opens the finder on a need, not the help page
    await page.goto('/#lens');
    await key(page, 'map-open').click();
    await key(page, 'map-add').click();
    await key(page, 'map-shape-person').click();
    await key(page, 'map-name').fill('阿哲');
    await key(page, 'map-ring-1').click();
    await key(page, 'map-help-listen').click();
    await key(page, 'map-save').click();
    await key(page, 'map-help-link-practical').click();
    await expect(page.locator('.res h2')).toHaveText('錢和生活補助');
    await expect(page.locator('.res .resource-list a[href="tel:1925"]')).toBeVisible();
    await page.goBack();
    await key(page, 'map-add').waitFor();
  });

  test('elsewhere: the crisis line of that region and no Taiwan or US list', async ({ page }) => {
    await open(page);
    await key(page, 'res-region-other').click();
    await expect(page.locator('.res-crisis')).toContainText('findahelpline.com');
    await expect(key(page, 'res-cat-talk')).toHaveCount(0);
    await key(page, 'res-region-US').click();
    await expect(key(page, 'res-cat-unsure')).toContainText('211');
    await key(page, 'res-region-TW').click();
  });
});
