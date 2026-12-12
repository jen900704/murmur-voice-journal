// 五詞心籤 / the five-word card (js/oracle/): the flow, saving, the safety pause, reduced
// motion, the picture to share and the languages.
import { test, expect } from '@playwright/test';
import { todayMore, checkin } from './helpers.mjs';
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
  // the title plate: the date in the header, the five words as a colophon over five ringed dots
  await expect(page.locator('.oc-face .oc-date')).toHaveText(/^\d{2}\.\d{2}$/);
  await expect(page.locator('.oc-face .oc-colophon')).toHaveText('星星 · 海 · 月亮 · 朋友 · 風');
  await expect(page.locator('.oc-face svg circle[cy="415"]')).toHaveCount(5);
  // the name is built from the picture: a moon over water at night, no window in it
  await expect(page.locator('.oc-face .oc-name')).not.toHaveText(/窗|山|枕/);
  // the slip opens with the reading; which word became the picture is a caption under it
  await expect(page.locator('.oc-slip > :first-child')).toHaveText('解籤');
  await expect(page.locator('.oc-slip [data-key="oc-echo"]')).toHaveCount(0);
  await expect(key(page, 'oc-echo')).toContainText('「月亮」');
  expect(await key(page, 'oc-echo').evaluate((el) => el.previousElementSibling.className)).toContain('oc-slip');
  // the slip hangs from the card: no gap and no line of its own where they meet
  const cardBox = await page.locator('.oc-stage').boundingBox();
  const slipBox = await page.locator('.oc-slip').boundingBox();
  expect(slipBox.y).toBeLessThanOrEqual(cardBox.y + cardBox.height);
  expect(slipBox.width).toBeLessThan(cardBox.width);
  expect(await page.locator('.oc-slip').evaluate((el) => getComputedStyle(el).borderTopWidth)).toBe('0px');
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
  // either the pause, or a card that does not repeat the phrase, in its caption or its colophon
  await expect(key(page, 'oc-echo')).toHaveCount(0);
  await expect(page.locator('.oc-face .oc-colophon')).toHaveCount(0);
  await expect(key(page, 'oc-share-words')).toHaveCount(0);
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
  await expect(page.locator('.oc-thumb-face .oc-colophon')).toHaveCount(0);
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
  expect(Object.keys(kept[0]).sort()).toEqual(['at', 'id', 'lang', 'seed', 'words']);
  expect(kept[0].lang).toBe('zh-TW');
});

test('a saved card is redrawn in the language it was drawn in, and comes back from a backup file', async ({ page }) => {
  await page.goto('/#about');
  await page.locator('#main section').waitFor();
  page.on('dialog', (d) => d.dismiss());
  const backup = {
    app: 'murmur',
    version: 1,
    entries: [],
    oracleCards: [
      { id: 'es-1', words: ['luna', 'mar', 'gato', 'té', 'viento'], seed: 0, at: Date.UTC(2026, 10, 3, 4), lang: 'es' },
      { id: 'en-1', words: ['night', 'sea', 'cat', 'friend', 'wind'], seed: 2, at: Date.UTC(2026, 10, 4, 4), lang: 'en' },
      { id: 'bad', words: ['想死', '海', '月亮', '朋友', '風'], seed: 0, at: 1 },
      { id: 'broken', words: ['a'] },
    ],
  };
  await page.locator('input[type="file"]').setInputFiles({ name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(backup)) });
  await expect(page.locator('.toast')).toBeVisible();
  await page.goto('/#journal');
  await expect(key(page, 'journal-oracle')).toContainText('2');
  await key(page, 'journal-oracle').click();
  await expect(page.locator('.oc-gallery li')).toHaveCount(2);
  // the page is in Traditional Chinese; each card keeps its own language and its own date
  await page.locator('.oc-thumb').first().click();
  await expect(page.locator('.oc-face .oc-name')).toHaveText(/^(Gato|Luna|Barc|Farol|Puente|Té|Río|Llave|Pájaro|Brote|Escalera|Cometa|Paraguas|Puerta|Montaña|Ventana)/);
  await expect(page.locator('.oc-face .oc-date')).toHaveText('03.11');
  await expect(key(page, 'oc-reading')).toHaveText(/[a-záéíóúñ]{4,} [a-záéíóúñ]+/);
  await expect(page.locator('.oc-slip > :first-child')).toHaveText('解籤');
  await key(page, 'oc-back-gallery').click();
  await page.locator('.oc-thumb').nth(1).click();
  await expect(page.locator('.oc-face .oc-name')).toHaveText(/^[A-Z][a-z]+/);
  await expect(page.locator('.oc-face .oc-date')).toHaveText('11.04');
  // the backup file that is written carries the saved cards, language included
  await page.goto('/#about');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /JSON/ }).first().click()]);
  const data = JSON.parse(readFileSync(await download.path(), 'utf8'));
  expect(data.oracleCards.map((c) => [c.id, c.lang, c.seed])).toEqual([['es-1', 'es', 0], ['en-1', 'en', 2]]);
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
  // one quiet action; the two sizes and the box for the words open under it
  await expect(key(page, 'oc-share-tall')).toHaveCount(0);
  await expect(key(page, 'oc-share-open')).toHaveText('存成圖片');
  await expect(key(page, 'oc-share-open')).toHaveAttribute('aria-expanded', 'false');
  await key(page, 'oc-share-open').click();
  await expect(key(page, 'oc-share-open')).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('.oc-share .btn')).toHaveCount(2);
  // the person's words are printed only if they ask, and the box starts unticked
  await expect(key(page, 'oc-share-words')).not.toBeChecked();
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
  expect(svg).toContain('這是靈感，不是預言');
  expect(svg).not.toContain('朋友');
  // on paper, inside one hill-green hairline, with a small hanko and the wordmark; no ivory canopy at night
  expect(svg).toContain('fill="#F7F4ED"');
  expect(svg).toMatch(/<rect class="os-frame" x="36" y="36"[^>]*stroke="#A6BFA8" stroke-width="1.75"/);
  expect(svg).toContain('>Murmur<');
  expect((svg.match(/class="oc-hanko"/g) || []).length).toBe(2);
  expect(svg).not.toContain('oc-colophon');
  // ticked, the next picture carries the colophon; a new card starts unticked again
  await key(page, 'oc-share-words').check();
  const withWords = await page.evaluate(async () => {
    const art = await import('./js/oracle/art.js');
    return art.shareSvg({ time: 'night', horizon: 'water', hero: 'moon', comp: 'mumu', no: 3 }, { name: '夜空的月', line: '光不用很亮。', seal: '心籤', words: ['星星', '海'] }, { tall: false, reading: '解籤', stepLabel: '今日小步', step: '看天空一分鐘。' });
  });
  expect(withWords).toContain('星星 · 海');
  await key(page, 'oc-redraw').click();
  await expect(key(page, 'oc-result')).toHaveAttribute('data-seed', '1');
  await expect(key(page, 'oc-share-tall')).toHaveCount(0);
  await key(page, 'oc-share-open').click();
  await expect(key(page, 'oc-share-words')).not.toBeChecked();
});

// Today on a first visit, past the welcome note if there is one
async function openToday(page) {
  await page.goto('/');
  await page.locator('.prompt-text').waitFor();
  const w = key(page, 'welcome-close');
  if (await w.count()) await w.click();
  await key(page, 'today-oracle-draw').waitFor();
}

test('Today: 「直接抽一張」 draws five words for the person and shows the whole card; it saves, redraws and lets them put their own words in', async ({ page }) => {
  await openToday(page);
  // on a first visit 「直接抽一張」 is the second door, right under the one way forward; the tile
  // for writing five words is in 更多方式, with the help button and the composer untouched
  await expect(key(page, 'today-oracle-draw')).toBeVisible();
  expect((await key(page, 'today-oracle-draw').boundingBox()).y).toBeGreaterThan((await key(page, 'composer-skip').boundingBox()).y);
  const tile = key(page, 'today-oracle-card');
  await expect(tile).toBeHidden();
  await todayMore(page);
  await expect(tile).toBeVisible();
  await expect(tile.locator('.oc-tile-title')).toHaveText('五詞心籤');
  expect((await tile.boundingBox()).y).toBeGreaterThan((await page.locator('.hero-ticket').boundingBox()).y);
  expect((await tile.boundingBox()).y).toBeGreaterThan((await key(page, 'composer').boundingBox()).y + (await key(page, 'composer').boundingBox()).height - 1);
  await expect(page.locator('#brand-help')).toBeVisible();
  await expect(page.locator('.view.today .mumu-svg')).toHaveCount(1);
  // the card's back in miniature is 5:7
  await todayMore(page);
  const art = await tile.locator('.oc-tile-art').boundingBox();
  expect(Math.abs(art.width / art.height - 5 / 7)).toBeLessThan(0.01);
  for (const k of ['today-oracle-draw', 'today-oracle']) expect((await key(page, k).boundingBox()).height).toBeGreaterThanOrEqual(44);
  await expect(key(page, 'today-oracle-draw').locator('.start-draw-main')).toHaveText('直接抽一張');
  await expect(key(page, 'today-oracle-draw').locator('.start-draw-sub')).toHaveText('不用寫，抽一張五詞心籤');
  await todayMore(page);
  await expect(key(page, 'today-oracle')).toHaveText('我來寫五個詞');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);

  // one tap, no typing: the card, its reading, the small step and the ideas
  await key(page, 'today-oracle-draw').click();
  await key(page, 'oc-result').waitFor();
  await expect(key(page, 'oc-auto-note')).toHaveText('這五個詞是替你選的。');
  await expect(page.locator('.ideas-chip')).toHaveCount(5);
  const words = await page.locator('.ideas-chip').allTextContents();
  expect(new Set(words).size).toBe(5);
  const pool = await page.evaluate(async () => (await import('./js/oracle/pool.js')).poolWords('zh-TW'));
  for (const w of words) expect(pool).toContain(w);
  await expect(key(page, 'oc-reading')).not.toBeEmpty();
  await expect(key(page, 'oc-step')).not.toBeEmpty();
  await expect(key(page, 'oc-not')).toHaveText('這是靈感，不是預言。');
  await expect(page.locator('#oc-ideas .rec-slip')).toHaveCount(4);
  await expect(key(page, 'oc-result')).toHaveAttribute('data-seed', '0');
  await page.waitForTimeout(1500);
  expect(await axe(page)).toEqual([]);

  // saved like any card, and the saved card still says its words were drawn
  await key(page, 'oc-save').click();
  await expect(key(page, 'oc-save')).toHaveAttribute('aria-pressed', 'true');
  const stored = await page.evaluate(
    () =>
      new Promise((resolve) => {
        const q = indexedDB.open('murmur');
        q.onsuccess = () => {
          const r = q.result.transaction('settings').objectStore('settings').get('oracleCards');
          r.onsuccess = () => resolve(r.result);
        };
      })
  );
  expect(stored).toHaveLength(1);
  expect(stored[0].words).toEqual(words);
  expect(stored[0].auto).toBe(true);
  // the picture to share and another card, as usual
  await key(page, 'oc-share-open').click();
  await expect(key(page, 'oc-share-tall')).toBeVisible();
  await key(page, 'oc-redraw').click();
  await expect(key(page, 'oc-result')).toHaveAttribute('data-seed', '1');
  await expect(page.locator('.ideas-chip')).toHaveText(words);
  await expect(key(page, 'oc-auto-note')).toBeVisible();

  // 換成我的詞: the five slips, filled with the drawn words and ready to change
  await key(page, 'oc-swap').click();
  await page.locator('.word-slots.oc-slots').waitFor();
  for (let i = 0; i < 5; i++) await expect(key(page, `word-${i}`)).toHaveValue(words[i]);
  await page.fill('[data-key="word-2"]', '貓');
  await key(page, 'oc-go').click();
  await key(page, 'oc-result').waitFor();
  await expect(key(page, 'oc-result')).toHaveAttribute('data-hero', 'cat');
  // now they are the person's own words
  await expect(key(page, 'oc-auto-note')).toHaveCount(0);
  await expect(key(page, 'oc-again')).toBeVisible();
});

test('Today: each 「直接抽一張」 draws other words, and reduced motion gets the finished card', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openToday(page);
  // nothing moves on the tile
  await todayMore(page);
  expect(await page.locator('.oc-tile-art svg').evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
  const seen = new Set();
  for (let i = 0; i < 3; i++) {
    await key(page, 'today-oracle-draw').click();
    await key(page, 'oc-result').waitFor();
    await expect(page.locator('.oc-back')).toHaveCount(0);
    seen.add((await page.locator('.ideas-chip').allTextContents()).join(' '));
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-testid="oracle"]')).toHaveCount(0);
  }
  expect(seen.size).toBe(3);
});

test('Today: 「我來寫五個詞」 opens the five slips; 換角度 keeps its main button first', async ({ page }) => {
  await openToday(page);
  const link = key(page, 'today-oracle');
  await todayMore(page);
  await expect(link).toBeVisible();
  await link.click();
  await page.locator('.word-slots.oc-slots').waitFor();
  // 換角度: the entry comes after the start button and the tiles
  await page.goto('/#lens');
  await page.getByTestId('lens-tile-oracle').waitFor();
  await page.locator('.lens-hero .btn.primary').first().waitFor();
  // the page may draw itself once more as the sheet closes, so the two places are read until both are there
  const place = async (loc) => {
    const box = await loc.boundingBox().catch(() => null);
    return box ? box.y : null;
  };
  await expect
    .poll(async () => {
      const entryY = await place(page.getByTestId('lens-tile-oracle'));
      const startY = await place(page.locator('.lens-hero .btn.primary').first());
      return entryY !== null && startY !== null && entryY > startY;
    })
    .toBe(true);
  await expect(page.getByTestId('lens-tile-ideas')).toBeVisible();
});

test('Today: the card tile steps aside while the low-mood card is showing', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-11-24T14:30:00+08:00') });
  await openToday(page);
  await todayMore(page);
  await expect(key(page, 'today-oracle-card')).toBeVisible();
  await todayMore(page);
  await key(page, 'silent-checkin').click();
  await checkin(page);
  await key(page, 'mood-2').click();
  await key(page, 'save').click();
  await expect(page.locator('.low-card')).toBeVisible();
  await expect(key(page, 'today-oracle-card')).toHaveCount(0);
  await expect(key(page, 'today-oracle-draw')).toHaveCount(0);
});

for (const [lang, title, drawLabel, writeLabel, autoNote] of [
  ['en', 'Five-word card', 'Draw one for me', 'Write five words', 'These five words were chosen for you.'],
  ['ja', '五つのことば札', 'おまかせで一枚ひく', '五つのことばを書く', 'この五つのことばは、あなたのために選んだものです。'],
  ['es', 'Carta de cinco palabras', 'Sacar una al azar', 'Escribir cinco palabras', 'Estas cinco palabras se eligieron para ti.'],
  ['zh-CN', '五词心签', '直接抽一张', '我来写五个词', '这五个词是替你选的。'],
]) {
  test.describe(`${lang} tile`, () => {
    test.use({ locale: lang });
    test(`Today's tile in ${lang}: its own copy, and a draw from that language's words`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 });
      await openToday(page);
      await todayMore(page);
      await expect(page.locator('.oc-tile-title')).toHaveText(title);
      await expect(key(page, 'today-oracle-draw').locator('.start-draw-main')).toHaveText(drawLabel);
      await todayMore(page);
      await expect(key(page, 'today-oracle')).toHaveText(writeLabel);
      // at 320px nothing spills out of the tile or the page
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
      await todayMore(page);
      const box = await page.locator('.view.today').boundingBox();
      for (const k of ['today-oracle-draw', 'today-oracle']) {
        const b = await key(page, k).boundingBox();
        expect(b.x).toBeGreaterThanOrEqual(box.x);
        expect(b.x + b.width).toBeLessThanOrEqual(box.x + box.width + 0.5);
        expect(await key(page, k).evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
      }
      await key(page, 'today-oracle-draw').click();
      await key(page, 'oc-result').waitFor();
      await expect(key(page, 'oc-auto-note')).toHaveText(autoNote);
      const words = await page.locator('.ideas-chip').allTextContents();
      const pool = await page.evaluate(async (l) => (await import('./js/oracle/pool.js')).poolWords(l), lang);
      for (const w of words) expect(pool).toContain(w);
      await expect(key(page, 'oc-reading')).not.toBeEmpty();
    });
  });
}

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
  expect(seen.filter((p) => /\/js\/oracle\/(art|card|oracle-view|pool|bank-)/.test(p))).toEqual([]);
  await page.getByTestId('lens-tile-oracle').click();
  await page.locator('.word-slots.oc-slots').waitFor();
  await draw(page);
  expect(seen.some((p) => p.endsWith('/js/oracle/art.js'))).toBe(true);
  // only this language's words are fetched
  expect(seen.filter((p) => /bank-/.test(p))).toEqual(['/js/oracle/bank-zh.js']);
});
