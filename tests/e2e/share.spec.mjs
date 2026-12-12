import { test, expect } from '@playwright/test';
import { todayMore } from './helpers.mjs';
import { readFileSync, mkdirSync } from 'node:fs';

// Sharing the language mirror: the card (preview, pick a word, PNG) and the printable report.
// Murmur's bundled demo recordings are left out of the mirror on purpose, so the writing here
// is made-up lines typed through Today, and the playground's own made-up sample.
test.use({ locale: 'zh-TW' });

const key = (page, k) => page.locator(`[data-key="${k}"]`);
const SHOTS = process.env.SHARE_SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const shot = (page, name, opts = {}) => (SHOTS ? page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true, ...opts }) : null);
// width and height of a PNG, from its header
const pngSize = (file) => {
  const b = readFileSync(file);
  expect(b.subarray(1, 4).toString()).toBe('PNG');
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
};

const LINES = [
  ['money', '我應該先存錢，也許下個月再買。我總是覺得不夠。'],
  ['money', '我們昨天一起算了帳，我有點擔心，但也許沒那麼糟。'],
  ['family', '我媽媽以前總是說我應該多回家，我明天會打給她。'],
];
async function writeLines(page, lines = LINES) {
  await page.addInitScript(() => (Math.random = () => 0));
  await page.goto('/');
  await page.locator('.prompt-text').waitFor();
  for (const [area, text] of lines) {
    await todayMore(page);
    await key(page, `area-${area}`).click();
    await page.locator('#composer-text').fill(text);
    await key(page, 'composer-next').click();
    await key(page, 'save').click();
    await todayMore(page);
    await expect(key(page, 'nine-grid')).toBeVisible();
  }
  await page.locator('#tabs a[href="#words"]').click();
  await expect(key(page, 'll-all-sum')).toContainText(`${lines.length} 段文字`);
}

test('all your words: share preview, pick a word, PNG by download and by the share sheet; nothing leaves the device', async ({ page }) => {
  const outside = [];
  const errors = [];
  page.on('request', (r) => !r.url().startsWith('http://localhost') && !r.url().startsWith('blob:http://localhost') && !r.url().startsWith('data:') && outside.push(r.url()));
  page.on('pageerror', (e) => errors.push(String(e)));
  await writeLines(page);
  await key(page, 'll-all-share').click();
  await expect(page.getByRole('heading', { name: '分享用字卡片' })).toBeVisible();
  const art = key(page, 'll-share-art');
  // the default card: the seven kinds and their counts, the range, the disclaimer, the app's name
  await expect(art.locator('svg')).toHaveAttribute('viewBox', '0 0 1080 1350');
  await expect(art).toHaveAttribute('data-words', '0');
  await expect(art).toContainText('這不是診斷，只是用字的鏡子');
  await expect(art).toContainText('Murmur 低語日記');
  await expect(art).toContainText('最近 30 天 · 3 段文字');
  const before = await art.textContent();
  for (const raw of ['存錢', '算了帳', '媽媽', '回家']) expect(before).not.toContain(raw);
  await expect(key(page, 'll-share-held')).toHaveCount(0);
  // pick a counted word: it appears on the card; tap again and it is gone
  const chip = page.locator('[data-key="ll-share-words"] .chip', { hasText: '也許' }).first();
  await expect(chip).toHaveAttribute('aria-pressed', 'false');
  expect((await chip.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await chip.click();
  await expect(chip).toHaveAttribute('aria-pressed', 'true');
  await expect(art).toHaveAttribute('data-words', '1');
  await expect(art.locator('svg text', { hasText: /^也許$/ })).toHaveCount(2); // the kind's name and the picked word
  await chip.click();
  await expect(art).toHaveAttribute('data-words', '0');
  await chip.click();
  // a line of their own is offered folded, and goes on the card only when picked
  await expect(art).not.toContainText('我總是覺得不夠');
  await page.locator('[data-key="ll-share-phrase"] summary').click();
  await page.locator('[data-key="ll-share-phrase"] .chip', { hasText: '我總是覺得不夠' }).click();
  await expect(art).toContainText('「我總是覺得不夠」');
  await shot(page, 'share-preview');
  await key(page, 'll-share-phrase-off').click();
  await expect(art).not.toContainText('我總是覺得不夠');
  // no share sheet in this browser: the PNG is downloaded, 1080 x 1350
  const [dl] = await Promise.all([page.waitForEvent('download'), key(page, 'll-share-go').click()]);
  expect(dl.suggestedFilename()).toMatch(/^murmur-word-mirror-\d{4}-\d\d-\d\d\.png$/);
  const file = SHOTS ? `${SHOTS}/share-card.png` : await dl.path();
  if (SHOTS) await dl.saveAs(file);
  expect(pngSize(file)).toEqual([1080, 1350]);
  // with a share sheet that takes files, the PNG goes there instead
  await page.evaluate(() => {
    navigator.canShare = (d) => !!(d && d.files && d.files.length);
    navigator.share = async (d) => (window.__shared = { name: d.files[0].name, type: d.files[0].type, size: d.files[0].size });
  });
  await key(page, 'll-share-go').click();
  await expect.poll(() => page.evaluate(() => window.__shared && window.__shared.type)).toBe('image/png');
  expect(await page.evaluate(() => window.__shared.size)).toBeGreaterThan(10000);
  await key(page, 'll-share-back').click();
  await expect(page.locator('#ll-all-title')).toBeVisible();
  expect(outside).toEqual([]);
  expect(errors).toEqual([]);
});

test('report: range, texts, rates with intervals and the gate note, no raw text; print styles, HTML and PNG', async ({ page }) => {
  await writeLines(page);
  await key(page, 'll-all-report').click();
  const rep = key(page, 'll-mreport');
  await expect(rep.getByRole('heading', { name: '語言鏡報告' })).toBeVisible();
  await expect(key(page, 'll-mreport-disclaimer')).toHaveText('這不是診斷，只是用字的鏡子');
  await expect(key(page, 'll-mreport-facts')).toContainText('最近 30 天');
  await expect(key(page, 'll-mreport-facts')).toContainText('中文：3 段');
  await expect(rep.locator('thead')).toContainText('90% 區間');
  await expect(key(page, 'll-mreport-row-zh-i')).toContainText('文字還不夠');
  await expect(key(page, 'll-mreport-gate')).toContainText('至少數到 5 次');
  await expect(key(page, 'll-mreport-top')).toContainText('×');
  await expect(rep).toContainText('說推測的時候');
  await expect(key(page, 'll-mreport-limits')).toContainText('中文詞表的效度還沒有建立');
  const text = await rep.textContent();
  for (const raw of ['存錢', '算了帳', '媽媽', '回家']) expect(text).not.toContain(raw);
  await shot(page, 'share-report');
  // print styles: a print rule for the report in the page, applied only while printing it
  const rules = await page.evaluate(() => {
    const out = [];
    for (const sheet of document.styleSheets) for (const r of sheet.cssRules) if (r instanceof CSSMediaRule && r.conditionText === 'print') for (const x of r.cssRules) out.push(x.selectorText || x.cssText);
    return out.join('\n');
  });
  expect(rules).toContain('html.ll-printing .ll-report');
  await page.evaluate(() => (window.print = () => (window.__printing = document.documentElement.classList.contains('ll-printing'))));
  await key(page, 'll-mreport-print').click();
  expect(await page.evaluate(() => window.__printing)).toBe(true);
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#tabs')).toBeHidden();
  await expect(key(page, 'll-mreport-print')).toBeHidden();
  await expect(key(page, 'll-mreport-limits')).toBeVisible();
  await shot(page, 'share-report-print');
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  await page.emulateMedia({ media: 'screen' });
  expect(await page.evaluate(() => document.documentElement.classList.contains('ll-printing'))).toBe(false);
  // the same report as one HTML file with its own print rules, and as a picture
  const [htmlDl] = await Promise.all([page.waitForEvent('download'), key(page, 'll-mreport-html').click()]);
  expect(htmlDl.suggestedFilename()).toMatch(/^murmur-word-report-.*\.html$/);
  const html = readFileSync(await htmlDl.path(), 'utf8');
  expect(html).toContain('@media print');
  expect(html).toContain('這不是診斷，只是用字的鏡子');
  expect(html).not.toContain('<script');
  for (const raw of ['存錢', '算了帳', '媽媽']) expect(html).not.toContain(raw);
  const [pngDl] = await Promise.all([page.waitForEvent('download'), key(page, 'll-mreport-png').click()]);
  const file = SHOTS ? `${SHOTS}/share-report-picture.png` : await pngDl.path();
  if (SHOTS) await pngDl.saveAs(file);
  const [w, hgt] = pngSize(file);
  expect(w).toBe(1080);
  expect(hgt).toBeGreaterThan(1000);
});

test('playground: the made-up sample can be shared; writing the risk reading stops is left out, with the quiet help line', async ({ page }) => {
  await page.goto('/#words');
  await expect(key(page, 'll-play-share-row')).toBeHidden();
  await key(page, 'll-sample-0').click();
  await expect(key(page, 'll-play-share-row')).toBeVisible();
  await key(page, 'll-play-share').click();
  await expect(key(page, 'll-share-art')).toContainText('一段文字');
  await expect(key(page, 'll-share-art')).toContainText('這不是診斷，只是用字的鏡子');
  await key(page, 'll-share-back').click();
  // a past or denied phrase: lit as usual on the private page, but not put on a card
  await page.fill('#ll-text', '我以前想死，現在不會了。我總是覺得應該更努力。');
  await expect(key(page, 'll-play-share-row')).toBeVisible();
  await key(page, 'll-play-share').click();
  await expect(key(page, 'll-share-nothing')).toBeVisible();
  await expect(key(page, 'll-share-art')).toHaveCount(0);
  await expect(key(page, 'll-share-held')).toContainText('有 1 段文字沒有放進來');
  await expect(page.locator('[data-key="ll-share-held"] [data-key="soft-line"]')).toBeVisible();
  await key(page, 'll-share-back').click();
  // a present phrase pauses the playground itself, so there is nothing to share
  await page.fill('#ll-text', '我想死');
  await expect(key(page, 'll-live-help')).toBeVisible();
  await expect(key(page, 'll-play-share-row')).toBeHidden();
});

test.describe('in English', () => {
  test.use({ locale: 'en-US' });
  test('English: the card and the report are in English', async ({ page }) => {
    await page.goto('/#words');
    await key(page, 'll-sample-0').click();
    await key(page, 'll-play-share').click();
    await expect(key(page, 'll-share-art')).toContainText('Not a diagnosis, just a mirror of word use');
    await shot(page, 'share-preview-en');
    await key(page, 'll-share-back').click();
    await key(page, 'll-play-report').click();
    await expect(key(page, 'll-mreport')).toContainText('Language mirror report');
    await expect(key(page, 'll-mreport')).toContainText('90% interval');
    await expect(key(page, 'll-mreport')).toContainText('not yet established');
  });
});
