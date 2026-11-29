import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

// 我身邊有什麼 (js/support-map-view.js): add, edit, remove, the list of who helps with what,
// where it is kept, and how it and the finished paths travel in a backup file.
const key = (page, k) => page.locator(`[data-key="${k}"]`);
const DAY = new Date('2026-11-24T15:00:00+08:00');
const stored = (page, store) =>
  page.evaluate(
    (name) =>
      new Promise((resolve) => {
        const q = indexedDB.open('murmur');
        q.onsuccess = () => {
          const r = q.result.transaction(name).objectStore(name).getAll();
          r.onsuccess = () => resolve(r.result);
        };
      }),
    store
  );
async function openMap(page) {
  await page.clock.install({ time: DAY });
  await page.goto('/#lens');
  await key(page, 'map-open').click();
  await key(page, 'map-add').waitFor();
}
async function addNode(page, { name, shape = 'person', ring = 2, helps = [], heavy = false }) {
  await key(page, 'map-add').click();
  await key(page, `map-shape-${shape}`).click();
  await key(page, 'map-name').fill(name);
  await key(page, `map-ring-${ring}`).click();
  for (const k of helps) await key(page, `map-help-${k}`).click();
  if (heavy) await key(page, 'map-heavy').check();
  await key(page, 'map-save').click();
  await key(page, 'map-add').waitFor();
}
async function savePath(page) {
  await key(page, 'paths-open').click();
  await key(page, 'paths-all').click();
  await key(page, 'dest-wish').click();
  await key(page, 'paths-input-wish').fill('每週運動兩次');
  await key(page, 'paths-next').click();
  await key(page, 'paths-input-outcome').fill('精神比較好');
  await key(page, 'paths-next').click();
  await key(page, 'paths-input-obstacle').fill('下班後只想躺著');
  await key(page, 'paths-next').click();
  await key(page, 'paths-pair-if').fill('下班後想躺著');
  await key(page, 'paths-pair-then').fill('先換上運動鞋');
  await key(page, 'paths-next').click();
  await key(page, 'paths-save').click();
  await key(page, 'paths-saved-line').waitFor();
}

test.describe('support map', () => {
  test.use({ locale: 'zh-TW' });

  test('add a person and a place, see them drawn as a circle and a square, edit and remove; no outside requests', async ({ page }) => {
    const outside = [];
    page.on('request', (r) => !r.url().startsWith('http://localhost') && outside.push(r.url()));
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await openMap(page);
    await expect(key(page, 'map-empty')).toBeVisible();
    const svg = key(page, 'map-picture').locator('svg');
    // three flat rings and nothing on them yet (the fourth circle belongs to Mumu's drawing)
    await expect(svg.locator(':scope > circle')).toHaveCount(3);
    await addNode(page, { name: '阿哲', ring: 1, helps: ['listen', 'company'] });
    await addNode(page, { name: '學校諮商中心', shape: 'place', ring: 3, helps: ['advice'] });
    await addNode(page, { name: '媽媽', ring: 2, helps: ['practical'], heavy: true });
    // two people as circles, one place as a square, and one 朱 dot for the tie that also takes a lot
    await expect(svg.locator(':scope > circle')).toHaveCount(3 + 2 + 1);
    await expect(svg.locator(':scope > rect')).toHaveCount(1 + 1); // the paper ground and the place
    await expect(svg).toContainText('阿哲');
    await expect(svg).toContainText('學校諮商…'); // a long name is shortened in the picture only
    await expect(key(page, 'map-node')).toHaveCount(3);
    await expect(key(page, 'map-ring-list-1')).toContainText('阿哲');
    // who helps with what: names under each kind, and "nobody here yet" is not shown for a filled kind
    await expect(key(page, 'map-who-listen')).toContainText('阿哲');
    await expect(key(page, 'map-who-advice')).toContainText('學校諮商中心');
    await expect(key(page, 'map-who-practical')).toContainText('媽媽');
    await expect(key(page, 'map-who-company').locator('.smap-nobody')).toHaveCount(0);
    // no score, count or label anywhere on the page
    expect(await page.locator('.smap').innerText()).not.toMatch(/\d|分數|總分|%|支持度|不足/);
    // edit: move 媽媽 to the closest ring and change what she helps with
    await key(page, 'map-node').filter({ hasText: '媽媽' }).click();
    await expect(key(page, 'map-name')).toHaveValue('媽媽');
    await key(page, 'map-ring-1').click();
    await key(page, 'map-help-practical').click();
    await key(page, 'map-save').click();
    await expect(key(page, 'map-ring-list-1')).toContainText('媽媽');
    await expect(key(page, 'map-who-practical').locator('.smap-nobody')).toBeVisible();
    // an empty kind has a chip to the resource finder, opened on that need
    await expect(key(page, 'map-help-link-practical')).toContainText('找資源');
    await key(page, 'map-help-link-practical').click();
    await expect(page.locator('#sheet .res-crisis-row')).toBeVisible();
    await page.goBack();
    await key(page, 'map-add').waitFor();
    // remove
    await key(page, 'map-node').filter({ hasText: '阿哲' }).click();
    await key(page, 'map-remove').click();
    await expect(key(page, 'map-node')).toHaveCount(2);
    const nodes = await stored(page, 'supportMap');
    expect(nodes.map((n) => n.name).sort()).toEqual(['媽媽', '學校諮商中心'].sort());
    expect(nodes.find((n) => n.name === '媽媽')).toMatchObject({ shape: 'person', ring: 1, helps: [], heavy: true });
    expect(outside).toEqual([]);
    expect(errors).toEqual([]);
  });

  test('the map is kept on the device across a reload, can be put away, and is reachable from About', async ({ page }) => {
    await openMap(page);
    await addNode(page, { name: '小安', ring: 1, helps: ['listen'] });
    await page.reload();
    await key(page, 'map-open').click();
    await expect(key(page, 'map-node')).toHaveCount(1);
    await key(page, 'map-hide').click();
    await expect(page.locator('.smap')).not.toContainText('小安');
    // put away stays put away, also when opened from About
    await page.goto('/#about');
    await key(page, 'map-about-open').click();
    await expect(key(page, 'map-show')).toBeVisible();
    await expect(page.locator('.smap')).not.toContainText('小安');
    await key(page, 'map-show').click();
    await expect(key(page, 'map-node')).toHaveCount(1);
  });

  test('gentle prompts: one at a time, skip, do not ask again, and a prompt fills the form', async ({ page }) => {
    await openMap(page);
    const prompt = key(page, 'map-prompt');
    await expect(prompt).toHaveAttribute('data-prompt', 'notice');
    await key(page, 'map-prompt-skip').click();
    await expect(prompt).toHaveAttribute('data-prompt', 'talk');
    await key(page, 'map-prompt-use').click();
    await expect(key(page, 'map-form-prompt')).toHaveText('想說話的時候，你會找誰？');
    await expect(key(page, 'map-help-listen')).toHaveAttribute('aria-pressed', 'true');
    await key(page, 'map-cancel').click();
    await key(page, 'map-prompt-off').click();
    await expect(prompt).not.toHaveAttribute('data-prompt', 'talk');
    // wait until "don't ask this one" is stored before reloading
    await expect.poll(() => page.evaluate(() => new Promise((res) => {
      const r = indexedDB.open('murmur');
      r.onsuccess = () => {
        try {
          const all = r.result.transaction('settings').objectStore('settings').get('mapPromptOff');
          all.onsuccess = () => res(JSON.stringify(all.result || []));
          all.onerror = () => res('');
        } catch (_) { res(''); }
      };
      r.onerror = () => res('');
    }))).toContain('talk');
    await page.reload();
    await key(page, 'map-open').click();
    await key(page, 'map-prompt').waitFor();
    for (let i = 0; i < 9; i++) {
      await expect(prompt).not.toHaveAttribute('data-prompt', 'talk');
      await key(page, 'map-prompt-skip').click();
    }
  });

  test('a nickname goes through the risk pause; an HTML-looking name stays text', async ({ page }) => {
    await openMap(page);
    await key(page, 'map-add').click();
    await key(page, 'map-name').fill('他說要殺了我');
    await key(page, 'map-save').click();
    await expect(page.locator('.crisis')).toBeVisible();
    await expect(page.locator('.crisis a[href="tel:113"]')).toBeVisible();
    expect(await stored(page, 'supportMap')).toHaveLength(0);
    await page.goBack();
    await key(page, 'map-cancel').click();
    await addNode(page, { name: '<img src=x>', ring: 2 });
    await expect(key(page, 'map-picture').locator('img')).toHaveCount(0);
    await expect(key(page, 'map-node').locator('.smap-node-name')).toHaveText('<img src=x>');
  });

  test('the picture can be saved as a PNG', async ({ page }) => {
    await openMap(page);
    await addNode(page, { name: '阿哲', ring: 1, helps: ['listen'] });
    const [dl] = await Promise.all([page.waitForEvent('download'), key(page, 'map-png').click()]);
    expect(dl.suggestedFilename()).toBe('murmur-map.png');
    const bytes = readFileSync(await dl.path());
    expect(bytes.subarray(1, 4).toString()).toBe('PNG');
    expect(bytes.length).toBeGreaterThan(5000);
  });

  test('backup round trip: paths always, the map only when switched on; delete-all clears both; restore brings them back', async ({ page }) => {
    await openMap(page);
    await addNode(page, { name: '阿哲', ring: 1, helps: ['listen'] });
    await key(page, 'map-exit').click();
    await savePath(page);
    // first backup: the map is left out by default
    await page.goto('/#about');
    const backup = async () => {
      const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: '匯出備份（JSON）' }).click()]);
      return { path: await dl.path(), data: JSON.parse(readFileSync(await dl.path(), 'utf8')) };
    };
    const first = await backup();
    expect(first.data.schemaVersion).toBe(4);
    expect(first.data.paths).toHaveLength(1);
    expect(first.data.paths[0].next).toEqual([{ k: 'if', text: '下班後想躺著' }, { k: 'then', text: '先換上運動鞋' }]);
    expect(first.data.supportMap).toBeUndefined();
    expect(JSON.stringify(first.data)).not.toContain('阿哲');
    // switch the map on for backups: the warning is next to the switch
    await key(page, 'map-about-open').click();
    await expect(page.locator('#map-backup-note')).toContainText('沒有加密');
    await key(page, 'map-in-backup').check();
    await page.goto('/#about');
    const second = await backup();
    expect(second.data.supportMap).toHaveLength(1);
    expect(second.data.supportMap[0]).toMatchObject({ name: '阿哲', ring: 1, shape: 'person', helps: ['listen'] });
    // delete everything
    page.once('dialog', (d) => d.accept());
    await page.getByRole('button', { name: '刪除所有資料' }).click();
    await expect(page.locator('#toast')).toContainText('刪除');
    expect(await stored(page, 'paths')).toHaveLength(0);
    expect(await stored(page, 'supportMap')).toHaveLength(0);
    await page.goto('/#lens');
    await key(page, 'map-open').click();
    await expect(key(page, 'map-empty')).toBeVisible();
    await expect(key(page, 'map-in-backup')).not.toBeChecked();
    // restore the second file: both come back, and a second import does not duplicate them
    await page.goto('/#about');
    for (let i = 0; i < 2; i++) {
      await page.locator('.view.about input[type="file"]').setInputFiles(second.path);
      await expect.poll(async () => (await stored(page, 'paths')).length).toBe(1);
    }
    expect(await stored(page, 'supportMap')).toHaveLength(1);
    expect((await stored(page, 'paths'))[0].answers.wish).toBe('每週運動兩次');
    await page.goto('/#lens');
    await key(page, 'map-open').click();
    await expect(key(page, 'map-node')).toHaveCount(1);
    await key(page, 'map-exit').click();
    await key(page, 'paths-open').click();
    await key(page, 'paths-saved').click();
    await expect(key(page, 'paths-record')).toHaveCount(1);
  });

  test('a database from before this version is upgraded in place, keeping what it held', async ({ page }) => {
    // open a blank page of the same origin, build a version 3 database by hand, then load the app
    await page.goto('/manifest.webmanifest');
    await page.evaluate(
      () =>
        new Promise((resolve, reject) => {
          const q = indexedDB.open('murmur', 3);
          q.onupgradeneeded = () => {
            const db = q.result;
            db.createObjectStore('entries', { keyPath: 'id' }).createIndex('createdAt', 'createdAt');
            db.createObjectStore('audio');
            db.createObjectStore('settings');
            db.createObjectStore('lensSessions', { keyPath: 'id' });
            db.createObjectStore('nights', { keyPath: 'id' });
          };
          q.onsuccess = () => {
            const t = q.result.transaction('lensSessions', 'readwrite');
            t.objectStore('lensSessions').put({ id: 'old-1', createdAt: 1.7e12, lensId: 'cognitive', topics: ['work'], concern: '舊的練習', answers: ['a'], rating: 4 });
            t.oncomplete = () => {
              q.result.close();
              resolve();
            };
          };
          q.onerror = () => reject(q.error);
        })
    );
    await page.goto('/#lens');
    await key(page, 'map-open').click();
    await key(page, 'map-add').waitFor();
    const info = await page.evaluate(
      () =>
        new Promise((resolve) => {
          const q = indexedDB.open('murmur');
          q.onsuccess = () => resolve({ version: q.result.version, stores: [...q.result.objectStoreNames].sort() });
        })
    );
    expect(info.version).toBe(4);
    expect(info.stores).toEqual(['audio', 'entries', 'lensSessions', 'nights', 'paths', 'settings', 'supportMap']);
    expect(await stored(page, 'lensSessions')).toHaveLength(1);
  });
});
