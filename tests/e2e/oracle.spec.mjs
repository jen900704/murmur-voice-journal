// 五詞心籤 / the five-word card (js/oracle/): the flow, saving, the safety pause, reduced
// motion, the picture to share and the languages.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';

const key = (page, k) => page.locator(`[data-key="${k}"]`);
test.use({ locale: 'zh-TW' });
const FIVE = ['星星', '海', '月亮', '朋友', '風'];
const axe = async (page) => {
  const results = await new AxeBuilder({ page }).include('.sheet-body').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  return results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`);
};
async function openCard(page) {
  await page.goto('/#lens');
  await page.getByTestId('lens-tile-oracle').click();
  await page.locator('.word-slots.oc-slots').waitFor();
}
async function draw(page, words = FIVE) {
  for (let i = 0; i < 5; i++) await page.fill(`[data-key="word-${i}"]`, words[i]);
  await key(page, 'oc-go').click();
  await key(page, 'oc-result').waitFor();
}
// width and height of a PNG, from its header
const pngSize = (file) => {
  const b = readFileSync(file);
  expect(b.subarray(1, 4).toString()).toBe('PNG');
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
};

test('five words draw one card with a reading, a small step and ideas; the same words give the same card', async ({ page }) => {
  await openCard(page);
  // five slips, and the entry sits beside the three-word ideas without displacing the main button
  await expect(page.locator('.oc-slots .word-input')).toHaveCount(5);
  await expect(key(page, 'oc-not')).toHaveText('這是靈感，不是預言。');
  // fewer than five words: it says how many are missing and draws nothing
  await page.fill('[data-key="word-0"]', '星星');
  await page.fill('[data-key="word-1"]', '海');
  await key(page, 'oc-go').click();
  await expect(page.locator('#oc-status')).toContainText('3');
  await expect(key(page, 'oc-result')).toHaveCount(0);
  await draw(page);
  const result = key(page, 'oc-result');
  // what the words mean shows in the picture: a night word, then the moon as the motif
  await expect(result).toHaveAttribute('data-time', 'night');
  await expect(result).toHaveAttribute('data-hero', 'moon');
  await expect(page.locator('.ideas-chip')).toHaveText(FIVE);
  const card = page.locator('.oc-face svg');
  await expect(card).toHaveAttribute('role', 'img');
  expect(await card.getAttribute('aria-label')).toMatch(/第 \d{3} 號卡片：.+。.+/);
  await expect(page.locator('.oc-face .oc-name')).toHaveText(/^.{3,5}$/);
  await expect(page.locator('.oc-face .oc-hanko')).toBeVisible();
  // the slip: which word became the picture, the reading and one small step
  await expect(key(page, 'oc-echo')).toContainText('「月亮」');
  expect((await key(page, 'oc-reading').textContent()).length).toBeGreaterThan(40);
  expect((await key(page, 'oc-step').textContent()).length).toBeGreaterThan(6);
  await expect(key(page, 'oc-not')).toHaveText('這是靈感，不是預言。');
  // ideas for the same words follow, each with its reason
  await expect(page.locator('#oc-ideas .rec-slip')).toHaveCount(4);
  await expect(page.locator('#oc-ideas .slip-why').first()).toContainText('「');
  // nothing on the page predicts
  const text = await key(page, 'oc-result').innerText();
  expect(text).not.toMatch(/你會|將會|好運|運勢|吉|凶|一定會/);
  const no = await result.getAttribute('data-no');
  const name = await page.locator('.oc-face .oc-name').textContent();
  await page.waitForTimeout(1500); // the reveal has finished
  expect(await axe(page)).toEqual([]);
  // the same five words again: the same card
  await key(page, 'oc-again').click();
  await expect(page.locator('[data-key="word-2"]')).toHaveValue('月亮');
  await key(page, 'oc-go').click();
  await expect(key(page, 'oc-result')).toHaveAttribute('data-no', no);
  await expect(page.locator('.oc-face .oc-name')).toHaveText(name);
  // another card for the same words is a different card
  await key(page, 'oc-redraw').click();
  await expect(key(page, 'oc-result')).toHaveAttribute('data-seed', '1');
  await expect(key(page, 'oc-result')).not.toHaveAttribute('data-hero', 'moon');
  await expect(page.locator('.ideas-chip')).toHaveText(FIVE);
  // how it was made is written out
  await key(page, 'oc-how').locator('summary').click();
  await expect(key(page, 'oc-how')).toContainText('卡片不知道任何關於你的事');
});

test('the reveal runs once: the card turns from its back, then the page is still', async ({ page }) => {
  await openCard(page);
  for (let i = 0; i < 5; i++) await page.fill(`[data-key="word-${i}"]`, FIVE[i]);
  await key(page, 'oc-go').click();
  await page.locator('.oc-result.is-revealing').waitFor();
  await expect(page.locator('.oc-back')).toHaveCount(1);
  await expect(page.locator('.oc-gchip')).toHaveCount(5);
  // only transform and opacity move
  const props = await page.evaluate(() => [...new Set(document.getAnimations().flatMap((a) => (a.effect && a.effect.getKeyframes ? a.effect.getKeyframes().flatMap((k) => Object.keys(k)) : [])))].filter((k) => !['offset', 'easing', 'composite', 'computedOffset'].includes(k)));
  expect(props.sort()).toEqual(['opacity', 'transform']);
  await expect(page.locator('.oc-result.is-revealing')).toHaveCount(0, { timeout: 3000 });
  expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('.oracle')).length)).toBe(0);
  // saving redraws the screen and does not play the reveal again
  await key(page, 'oc-save').click();
  await expect(page.locator('.oc-result.is-revealing')).toHaveCount(0);
  await expect(page.locator('.oc-back')).toHaveCount(0);
});

test('reduced motion: no turn, no gathering words, the finished card at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openCard(page);
  await draw(page);
  await expect(page.locator('.oc-back')).toHaveCount(0);
  await expect(page.locator('.oc-gather')).toHaveCount(0);
  await expect(page.locator('.oc-result.is-revealing')).toHaveCount(0);
  await expect(page.locator('.oc-face svg')).toBeVisible();
  await expect(key(page, 'oc-reading')).toBeVisible();
  // at most a short fade of opacity, and nothing moving afterwards
  const moving = await page.evaluate(() => document.getAnimations().flatMap((a) => (a.effect && a.effect.getKeyframes ? a.effect.getKeyframes().flatMap((k) => Object.keys(k)) : [])).filter((k) => k === 'transform').length);
  expect(moving).toBe(0);
  await page.waitForTimeout(400);
  expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('.oracle')).length)).toBe(0);
  expect(await page.locator('.oc-card-inner').evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
});

test('words that trip the safety check get help lines and no card; nothing is kept', async ({ page }) => {
  await openCard(page);
  const risky = ['想死', '海', '月亮', '朋友', '風'];
  for (let i = 0; i < 5; i++) await page.fill(`[data-key="word-${i}"]`, risky[i]);
  await key(page, 'oc-go').click();
  await expect(page.locator('.oracle[data-stage="pause"]')).toBeVisible();
  await expect(key(page, 'oc-pause')).toBeVisible();
  await expect(page.locator('.oracle .help-lines a[href^="tel:"]').first()).toBeVisible();
  await expect(key(page, 'oc-result')).toHaveCount(0);
  await expect(page.locator('.oc-face')).toHaveCount(0);
  const saved = await page.evaluate(
    () =>
      new Promise((resolve) => {
        const q = indexedDB.open('murmur');
        q.onsuccess = () => {
          const r = q.result.transaction('settings').objectStore('settings').get('oracleCards');
          r.onsuccess = () => resolve(r.result || null);
        };
      })
  );
  expect(saved).toBeNull();
  await key(page, 'oc-pause-back').click();
  await expect(page.locator('.word-slots.oc-slots')).toBeVisible();
});

test('a word in a denied or past phrase is not quoted on the slip', async ({ page }) => {
  await openCard(page);
  const soft = ['星星', '海', '不想死了', '朋友', '風'];
  for (let i = 0; i < 5; i++) await page.fill(`[data-key="word-${i}"]`, soft[i]);
  await key(page, 'oc-go').click();
  await page.locator('[data-key="oc-result"], .oracle[data-stage="pause"]').first().waitFor();
  // either the pause, or a card that does not repeat the phrase
  await expect(key(page, 'oc-echo')).toHaveCount(0);
});

test('save a card: it is kept on the device, shown in the gallery and in 紀錄, and can be removed', async ({ page }) => {
  await openCard(page);
  await draw(page);
  const name = await page.locator('.oc-face .oc-name').textContent();
  await expect(key(page, 'oc-save')).toHaveAttribute('aria-pressed', 'false');
  await key(page, 'oc-save').click();
  await expect(key(page, 'oc-save')).toHaveAttribute('aria-pressed', 'true');
  await expect(key(page, 'oc-save')).toHaveText('已儲存');
  // a second card for the same words
  await key(page, 'oc-redraw').click();
  await expect(key(page, 'oc-result')).toHaveAttribute('data-seed', '1');
  await expect(key(page, 'oc-save')).toHaveAttribute('aria-pressed', 'false');
  await key(page, 'oc-save').click();
  await expect(key(page, 'oc-gallery-open')).toContainText('2');
  // after a reload the cards are still there, reached from 紀錄
  await page.goto('/#journal');
  await page.reload();
  await expect(key(page, 'journal-oracle')).toContainText('2');
  await key(page, 'journal-oracle').click();
  await expect(page.locator('.oc-gallery li')).toHaveCount(2);
  await expect(page.locator('.oc-thumb-face svg')).toHaveCount(2);
  expect(await axe(page)).toEqual([]);
  // open the first saved card: the same card as before, with no reveal
  await page.locator('.oc-thumb').nth(1).click();
  await expect(page.locator('.oc-face .oc-name')).toHaveText(name);
  await expect(page.locator('.oc-back')).toHaveCount(0);
  await expect(key(page, 'oc-save')).toHaveAttribute('aria-pressed', 'true');
  await key(page, 'oc-back-gallery').click();
  await page.locator('.oc-thumb-remove').first().click();
  await expect(page.locator('.oc-gallery li')).toHaveCount(1);
  const kept = await page.evaluate(
    () =>
      new Promise((resolve) => {
        const q = indexedDB.open('murmur');
        q.onsuccess = () => {
          const r = q.result.transaction('settings').objectStore('settings').get('oracleCards');
          r.onsuccess = () => resolve(r.result);
        };
      })
  );
  expect(kept.length).toBe(1);
  expect(kept[0].words).toEqual(FIVE);
  expect(Object.keys(kept[0]).sort()).toEqual(['at', 'id', 'seed', 'words']);
});

test('shuffle fills five slips and clear empties them', async ({ page }) => {
  await openCard(page);
  await key(page, 'oc-shuffle').click();
  await expect.poll(async () => (await page.locator('.oc-slots .word-input').evaluateAll((els) => els.filter((e) => e.value.trim()).length))).toBe(5);
  const first = await page.locator('.oc-slots .word-input').evaluateAll((els) => els.map((e) => e.value));
  expect(new Set(first).size).toBe(5);
  await key(page, 'oc-go').click();
  await key(page, 'oc-result').waitFor();
  await key(page, 'oc-again').click();
  await key(page, 'oc-clear').click();
  expect(await page.locator('.oc-slots .word-input').evaluateAll((els) => els.filter((e) => e.value.trim()).length)).toBe(0);
});

test('the picture to share: 1080 by 1920 and 1080 by 1440, without the words', async ({ page }) => {
  await openCard(page);
  await draw(page);
  for (const [k, w, h] of [['oc-share-tall', 1080, 1920], ['oc-share-post', 1080, 1440]]) {
    const [download] = await Promise.all([page.waitForEvent('download'), key(page, k).click()]);
    expect(download.suggestedFilename()).toMatch(/^murmur-five-word-card-\d{4}-\d{2}-\d{2}-(story|post)\.png$/);
    expect(pngSize(await download.path())).toEqual([w, h]);
    if (process.env.ORACLE_SHOTS) await download.saveAs(`${process.env.ORACLE_SHOTS}/share-${h}.png`);
  }
  // the drawing that is exported carries fixed text only
  const svg = await page.evaluate(async () => {
    const art = await import('./js/oracle/art.js');
    return art.shareSvg({ time: 'night', horizon: 'water', hero: 'moon', comp: 'mumu', frame: 'scallop', no: 3 }, { name: '窗邊的月', line: '光不用很亮。', seal: '心籤' }, { tall: true, reading: '解籤', stepLabel: '今日小步', step: '看天空一分鐘。', footer: 'Murmur', note: '這是靈感，不是預言。' });
  });
  expect(svg).toContain('這是靈感，不是預言。');
  expect(svg).not.toContain('朋友');
});

test('Today has one quiet line to the card, under the writing area; 換角度 keeps its main button first', async ({ page }) => {
  await page.goto('/');
  await page.locator('.prompt-text').waitFor();
  const w = key(page, 'welcome-close');
  if (await w.count()) await w.click();
  // not on a first visit
  await expect(key(page, 'today-oracle')).toHaveCount(0);
  await page.evaluate(
    () =>
      new Promise((resolve) => {
        const q = indexedDB.open('murmur');
        q.onsuccess = () => {
          const t = q.result.transaction('settings', 'readwrite');
          t.objectStore('settings').put(true, 'welcomed');
          t.oncomplete = resolve;
        };
      })
  );
  await page.reload();
  await page.locator('.prompt-text').waitFor();
  const link = key(page, 'today-oracle');
  await expect(link).toBeVisible();
  const linkY = (await link.boundingBox()).y;
  const composerY = (await page.locator('.hero-ticket').boundingBox()).y;
  expect(linkY).toBeGreaterThan(composerY);
  expect((await link.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await link.click();
  await page.locator('.word-slots.oc-slots').waitFor();
  // 換角度: the entry comes after the start button and the tiles
  await page.goto('/#lens');
  await page.getByTestId('lens-tile-oracle').waitFor();
  await page.locator('.lens-hero .btn.primary').first().waitFor();
  const entryY = (await page.getByTestId('lens-tile-oracle').boundingBox()).y;
  const startY = (await page.locator('.lens-hero .btn.primary').first().boundingBox()).y;
  expect(entryY).toBeGreaterThan(startY);
  await expect(page.getByTestId('lens-tile-ideas')).toBeVisible();
});

for (const [lang, words, note, hero] of [
  ['en', ['night', 'sea', 'cat', 'friend', 'wind'], 'This is an idea, not a prediction.', 'cat'],
  ['ja', ['夜', '海', '猫', '友だち', '風'], 'これはヒントで、予言ではありません。', 'cat'],
  ['es', ['noche', 'mar', 'gato', 'amigo', 'viento'], 'Esto es una idea, no una predicción.', 'cat'],
  ['zh-CN', ['星星', '海', '猫', '朋友', '风'], '这是灵感，不是预言。', 'cat'],
]) {
  test.describe(lang, () => {
    test.use({ locale: lang });
    test(`the card in ${lang}: its own words, the motif the word names, no accessibility violations`, async ({ page }) => {
      await openCard(page);
      expect(await axe(page)).toEqual([]);
      await draw(page, words);
      await expect(key(page, 'oc-result')).toHaveAttribute('data-hero', hero);
      await expect(key(page, 'oc-not')).toHaveText(note);
      await expect(key(page, 'oc-echo')).toContainText(words[2]);
      const reading = await key(page, 'oc-reading').textContent();
      if (lang === 'en') expect(reading).not.toMatch(/\bwill\b|soon|luck/i);
      if (lang === 'zh-CN') expect(await page.locator('.oc-face .oc-name').textContent()).not.toMatch(/貓|簷|陽|懶/);
      await expect(page.locator('#oc-ideas .rec-slip')).toHaveCount(4);
      await page.waitForTimeout(1500);
      expect(await axe(page)).toEqual([]);
    });
  });
}

test.describe('dark', () => {
  test.use({ colorScheme: 'dark' });
  test('the card in the dark theme: the slip and the buttons keep their contrast', async ({ page }) => {
    await openCard(page);
    await draw(page);
    await page.waitForTimeout(1500);
    expect(await axe(page)).toEqual([]);
  });
});

test('at 320px wide nothing overflows', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await openCard(page);
  await draw(page, ['圖書館', '腳踏車', '巧克力', '咖啡店', '向日葵']);
  await page.waitForTimeout(1500);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  expect(await page.locator('#sheet').evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
  const box = await page.locator('.oc-face').boundingBox();
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(320);
});

test('the app shell does not load the card until a door is opened', async ({ page }) => {
  const seen = [];
  page.on('request', (r) => seen.push(new URL(r.url()).pathname));
  await page.goto('/#lens');
  await page.getByTestId('lens-tile-oracle').waitFor();
  expect(seen.some((p) => p.endsWith('/js/oracle/entry.js'))).toBe(true);
  expect(seen.filter((p) => /\/js\/oracle\/(art|card|oracle-view|bank-)/.test(p))).toEqual([]);
  await page.getByTestId('lens-tile-oracle').click();
  await page.locator('.word-slots.oc-slots').waitFor();
  await draw(page);
  expect(seen.some((p) => p.endsWith('/js/oracle/art.js'))).toBe(true);
  // only this language's words are fetched
  expect(seen.filter((p) => /bank-/.test(p))).toEqual(['/js/oracle/bank-zh.js']);
});
