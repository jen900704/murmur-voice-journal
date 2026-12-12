import { test, expect } from '@playwright/test';
import { todayMore } from './helpers.mjs';
import AxeBuilder from '@axe-core/playwright';
import { mkdirSync } from 'node:fs';

// 一起玩 (relationship modes): the door, same-phone play and the games, the sealed exchange
// between two phones, what the risk screen holds back, and the quiet help route.
// Every answer typed here was written for the test.
test.use({ locale: 'zh-TW' });

const key = (page, k) => page.locator(`[data-key="${k}"]`);
const SHOTS = process.env.MODES_SHOTS || '/tmp/ux';
mkdirSync(SHOTS, { recursive: true });
const BASE = 'http://localhost:8787/';

async function openPlay(page) {
  await page.goto('/#lens');
  await key(page, 'lens-tile-play').click();
  await key(page, 'modes-table').waitFor();
}
// every record the feature keeps on this device
const stored = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve) => {
        const q = indexedDB.open('murmur-modes');
        q.onupgradeneeded = () => q.transaction.abort();
        q.onerror = () => resolve({ exchanges: [], exclusions: [] });
        q.onsuccess = () => {
          const db = q.result;
          if (!db.objectStoreNames.contains('exchanges')) return resolve({ exchanges: [], exclusions: [] });
          const t = db.transaction(['exchanges', 'exclusions']);
          const a = t.objectStore('exchanges').getAll();
          const b = t.objectStore('exclusions').getAll();
          t.oncomplete = () => {
            db.close();
            resolve({ exchanges: a.result, exclusions: b.result });
          };
        };
      })
  );
// every request a page makes, for "the fragment is never sent"
function watch(page, log) {
  page.on('request', (r) => log.push(`${r.method()} ${r.url()} ${r.postData() || ''} ${JSON.stringify(r.headers())}`));
}
const linkOf = (page) => key(page, 'x-link').inputValue();

test('the door is on the 換角度 home, not on Today and not a new tab', async ({ page }) => {
  await page.goto('/');
  await page.locator('.prompt-text').waitFor();
  await expect(page.locator('#tabs a')).toHaveCount(5);
  await expect(page.locator('.tool-row')).not.toContainText('一起玩');
  await page.locator('#tabs a[href="#lens"]').click();
  await expect(key(page, 'lens-tile-play')).toHaveText('一起玩');
  await key(page, 'lens-tile-play').click();
  await expect(page.getByRole('dialog')).toHaveAccessibleName('一起玩');
  await expect(key(page, 'modes-shared-line')).toHaveCount(0);
  // closing goes back to where the door was
  await page.keyboard.press('Escape');
  await expect(page.locator('#sheet')).toBeHidden();
  await expect(page).toHaveURL(/#lens$/);
  // the same sheet by its address, and the address is tidied
  await page.goto('/#play');
  await key(page, 'modes-table').waitFor();
  expect(await page.evaluate(() => location.hash)).toBe('#entry');
});

test('same phone: turn screen, a card with three equal buttons, swap and not now; nothing typed, stored or sent', async ({ page }) => {
  const requests = [];
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await openPlay(page);
  watch(page, requests);
  await key(page, 'modes-table').click();
  await expect(page.locator('.modes textarea, .modes input[type="text"]')).toHaveCount(0);
  // deep is offered to a couple but is never the starting choice
  await expect(key(page, 'level-a-light')).toHaveAttribute('aria-pressed', 'true');
  await expect(key(page, 'level-b-light')).toHaveAttribute('aria-pressed', 'true');
  await key(page, 'level-a-deep').click();
  await key(page, 'level-b-closer').click();
  await key(page, 'table-start').click();

  await expect(key(page, 'table-turn')).toContainText('把手機交給下一位');
  await key(page, 'table-take').click();
  const card = key(page, 'modes-card');
  // the gentler of deep and closer, and it does not say whose choice it was
  await expect(card.locator('.modes-card-tag')).toHaveText(/^伴侶 · (輕鬆|靠近一點)$/);
  await expect(page.locator('.modes')).not.toContainText('深一點');
  const buttons = page.locator('.modes-three .btn');
  await expect(buttons).toHaveText(['回答好了', '換一張', '先不要']);
  const boxes = await buttons.evaluateAll((els) => els.map((el) => el.getBoundingClientRect()).map((r) => [Math.round(r.width), Math.round(r.height)]));
  expect(new Set(boxes.map((b) => b.join('x'))).size).toBe(1);
  expect(boxes[0][1]).toBeGreaterThanOrEqual(44);
  expect(await buttons.evaluateAll((els) => new Set(els.map((el) => getComputedStyle(el).backgroundColor)).size)).toBe(1);

  const first = await card.locator('.modes-card-text').textContent();
  await key(page, 'table-swap').click();
  await expect(card.locator('.modes-card-text')).not.toHaveText(first);
  // not now is one key press away, and it simply moves on
  await key(page, 'table-notnow').focus();
  await page.keyboard.press('Enter');
  await expect(key(page, 'table-turn')).toBeVisible();
  await expect(page.locator('.modes')).not.toContainText(/跳過|次數|分數|連續/);
  await key(page, 'table-take').click();
  await key(page, 'table-answered').click();
  await expect(key(page, 'table-turn')).toBeVisible();
  await key(page, 'table-end').click();
  await expect(key(page, 'table-start')).toBeVisible();

  expect(await stored(page)).toEqual({ exchanges: [], exclusions: [] });
  expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => /mode|play|deck|table/i.test(k)))).toEqual([]);
  expect(requests.filter((r) => !/^GET http:\/\/localhost:8787\/(js|css|fonts)\//.test(r))).toEqual([]);
  expect(errors).toEqual([]);
});

test('family at the table: light and closer only, 有孩子一起 keeps it light, warm cards only when switched on', async ({ page }) => {
  await openPlay(page);
  await key(page, 'mode-family').click();
  await key(page, 'modes-table').click();
  await expect(key(page, 'level-a-deep')).toHaveCount(0);
  await expect(key(page, 'level-a-closer')).toBeEnabled();
  await key(page, 'level-a-closer').click();
  await key(page, 'level-b-closer').click();
  await key(page, 'table-kids').check();
  await expect(key(page, 'level-a-closer')).toBeDisabled();
  await expect(key(page, 'level-a-light')).toHaveAttribute('aria-pressed', 'true');
  await expect(key(page, 'level-b-light')).toHaveAttribute('aria-pressed', 'true');
  await expect(key(page, 'table-warm')).not.toBeChecked();
  await key(page, 'table-start').click();
  for (let i = 0; i < 14; i++) {
    await key(page, 'table-take').click();
    await expect(key(page, 'modes-card').locator('.modes-card-tag')).toHaveText('家人 · 輕鬆');
    await expect(key(page, 'modes-card')).not.toContainText(/全家|我們家|長輩|這個年紀/);
    await key(page, i % 2 ? 'table-notnow' : 'table-answered').click();
  }
  // the card is a soft tint with ink text, the same for every mode (no saturated field, no white text on it)
  await key(page, 'table-take').click();
  expect(await key(page, 'modes-card').evaluate((el) => getComputedStyle(el).color)).toBe('rgb(37, 43, 40)');
  expect(await key(page, 'modes-card').evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgb(243, 225, 226)');
});

test('games: truth or small dare, guess my answer, same or different, thank-you round, the 12-card ladder', async ({ page }) => {
  await openPlay(page);
  await key(page, 'modes-table').click();
  const start = async (game) => {
    await key(page, `game-${game}`).click();
    await key(page, 'table-start').click();
    await key(page, 'table-take').click();
  };
  const end = () => key(page, 'table-end').click();

  // truth or small dare: the person picks, and can leave it
  await start('truth');
  await expect(page.locator('.modes-three .btn')).toHaveText(['問題', '小冒險', '先不要']);
  await key(page, 'table-dare').click();
  await expect(key(page, 'modes-card').locator('.modes-card-tag')).toHaveText('小冒險');
  await expect(key(page, 'modes-card')).not.toContainText(/手機|錢|酒|抱|親|摸/);
  await key(page, 'table-swap').click();
  await expect(key(page, 'modes-card').locator('.modes-card-tag')).toHaveText('小冒險');
  await key(page, 'table-answered').click();
  await key(page, 'table-take').click();
  await key(page, 'table-truth').click();
  await expect(key(page, 'modes-card').locator('.modes-card-tag')).toHaveText('伴侶 · 輕鬆');
  await key(page, 'table-notnow').click();
  await end();

  // guess my answer: a guess aloud, then the person says
  await start('guess');
  await expect(page.locator('.modes-hint')).toContainText('先猜');
  await expect(key(page, 'modes-card')).toContainText('對方');
  await key(page, 'table-guessed').click();
  await expect(page.locator('.modes-hint')).toContainText('本人');
  await key(page, 'table-answered').click();
  await expect(key(page, 'table-turn')).toBeVisible();
  await end();

  // same or different: the first pick is not shown while the phone changes hands
  await key(page, 'game-same').click();
  await expect(key(page, 'level-a-light')).toHaveCount(0);
  await key(page, 'table-start').click();
  await key(page, 'table-take').click();
  const picked = await key(page, 'table-pick-0').textContent();
  await key(page, 'table-pick-0').click();
  await expect(key(page, 'table-turn')).toContainText('把手機交給另一個人');
  await expect(page.locator('.modes')).not.toContainText(picked);
  await key(page, 'table-take').click();
  await key(page, 'table-pick-0').click();
  await expect(key(page, 'table-reveal')).toContainText('一樣');
  await expect(key(page, 'table-reveal')).toContainText(`兩個人都選了「${picked}」`);
  await key(page, 'table-next').click();
  await key(page, 'table-take').click();
  const [a, b] = [await key(page, 'table-pick-0').textContent(), await key(page, 'table-pick-1').textContent()];
  await key(page, 'table-pick-1').click();
  await key(page, 'table-take').click();
  await key(page, 'table-pick-0').click();
  await expect(key(page, 'table-reveal')).toContainText('不一樣');
  await expect(key(page, 'table-reveal')).toContainText(`一個人選了「${b}」`);
  await expect(key(page, 'table-reveal')).toContainText(`另一個人選了「${a}」`);
  await expect(page.locator('.modes')).not.toContainText(/分|勝|贏|輸/);
  await end();

  // thank-you round
  await start('thanks');
  await expect(key(page, 'modes-card')).toContainText('對方');
  await expect(page.locator('.modes-hint')).toHaveText('說給對方聽。');
  await key(page, 'table-answered').click();
  await end();

  // the ladder: twelve cards in three sets of four, then it ends
  await key(page, 'game-ladder').click();
  await expect(key(page, 'game-hint')).toContainText('Aron');
  await expect(key(page, 'game-hint')).toContainText('沒有測過伴侶');
  await key(page, 'level-a-deep').click();
  await key(page, 'level-b-deep').click();
  await key(page, 'table-start').click();
  const seen = new Set();
  for (let i = 0; i < 12; i++) {
    await key(page, 'table-take').click();
    const set = Math.floor(i / 4) + 1;
    await expect(key(page, 'table-ladder-pos')).toHaveText(`第 ${set} 組，共 3 組。第 ${i + 1} 張，共 12 張。`);
    await expect(key(page, 'modes-card').locator('.modes-card-tag')).toHaveText(`伴侶 · ${['輕鬆', '靠近一點', '深一點'][set - 1]}`);
    seen.add(await key(page, 'modes-card').locator('.modes-card-text').textContent());
    await key(page, i % 4 === 3 ? 'table-notnow' : 'table-answered').click();
  }
  expect(seen.size).toBe(12);
  await expect(key(page, 'table-ladder-end')).toHaveText('十二張走完了。');
  await expect(page.locator('.modes')).not.toContainText(/跳過|略過了/);
  expect(await stored(page)).toEqual({ exchanges: [], exclusions: [] });
});

test('sealed exchange between two phones: seal, open, reply, reveal; 還沒打開 until the key; the fragment is never sent', async ({ browser, browserName }) => {
  const opts = { locale: 'zh-TW', timezoneId: 'Asia/Taipei', viewport: { width: 390, height: 844 }, baseURL: BASE };
  // WebKit has no clipboard permissions to grant; the test does not depend on them
  const ctxA = await browser.newContext(browserName === 'chromium' ? { ...opts, permissions: ['clipboard-read', 'clipboard-write'] } : opts);
  const ctxB = await browser.newContext(opts);
  const A = await ctxA.newPage();
  const B = await ctxB.newPage();
  const requests = [];
  const errors = [];
  for (const p of [A, B]) {
    watch(p, requests);
    p.on('pageerror', (e) => errors.push(String(e)));
  }

  // 1. A seals an answer
  await openPlay(A);
  await key(A, 'modes-exchange').click();
  await expect(key(A, 'x-limit')).toContainText('還沒打開');
  await expect(key(A, 'x-limit')).toContainText('信任');
  await expect(key(A, 'modes-shared-line')).toHaveText('分享出去的答案會離開這支手機，對方可以留著。');
  await expect(key(A, 'x-level-light')).toHaveAttribute('aria-pressed', 'true');
  await key(A, 'x-to').fill('阿青');
  await key(A, 'x-from').fill('小禾');
  const question = await key(A, 'modes-card').locator('.modes-card-text').textContent();
  await key(A, 'x-answer').fill('午餐多了一顆滷蛋，我笑了很久。');
  await key(A, 'x-seal').click();
  await expect(key(A, 'x-their-pending')).toHaveText('等對方回覆');
  const invite = await linkOf(A);
  expect(invite.startsWith(`${BASE}#x=1.q.`)).toBe(true);
  expect(invite).not.toContain('午餐');
  // copy puts the same link on the clipboard; the QR code is drawn here, black on white
  await key(A, 'x-copy').click();
  if (browserName === 'chromium') expect(await A.evaluate(() => navigator.clipboard.readText())).toBe(invite);
  await expect(key(A, 'x-qr').locator('svg')).toHaveAttribute('aria-label', '這次交換的 QR');
  expect(await key(A, 'x-qr').locator('svg path').getAttribute('fill')).toBe('#000');
  expect(await key(A, 'x-qr').locator('svg image, svg text').count()).toBe(0);

  // 2. B opens the link: who, which card, and three equal ways to answer it
  await B.goto(invite);
  await expect(key(B, 'x-open-title')).toHaveText('小禾 傳來一張牌');
  expect(await B.evaluate(() => location.href)).not.toContain('x=');
  await expect(key(B, 'modes-card').locator('.modes-card-text')).toHaveText(question);
  await expect(B.locator('.modes-three .btn')).toHaveText(['回答', '換一張', '先不要']);
  await expect(B.locator('.modes')).not.toContainText('午餐');
  await key(B, 'x-answer-go').click();
  await key(B, 'x-reply').fill('我看到一隻貓在曬太陽。');
  await key(B, 'x-reply-send').click();
  // B has answered; A's answer stays shut until the key comes
  await expect(key(B, 'x-their-pending')).toHaveText('還沒打開');
  await expect(key(B, 'x-my-answer')).toHaveText('我看到一隻貓在曬太陽。');
  await expect(key(B, 'x-limit')).toBeVisible();
  const replyLink = await linkOf(B);
  expect(replyLink.startsWith(`${BASE}#x=1.r.`)).toBe(true);
  // closed and reopened, it still says so
  await B.goto('/#play');
  await B.locator('.modes-row').click();
  await expect(key(B, 'x-their-pending')).toHaveText('還沒打開');

  // 3. A opens the reply: both answers side by side, and the key to send
  await A.goto(replyLink);
  await expect(key(A, 'x-thread-title')).toHaveText('兩個人的回答');
  await expect(key(A, 'x-my-answer')).toHaveText('午餐多了一顆滷蛋，我笑了很久。');
  await expect(key(A, 'x-their-answer')).toHaveText('我看到一隻貓在曬太陽。');
  const [mine, theirs] = await key(A, 'x-answers').locator('.modes-side').evaluateAll((els) => els.map((el) => el.getBoundingClientRect()).map((r) => [r.left, r.top]));
  expect(Math.abs(mine[1] - theirs[1])).toBeLessThan(2);
  expect(theirs[0]).toBeGreaterThan(mine[0]);
  const keyLink = await linkOf(A);
  expect(keyLink.startsWith(`${BASE}#x=1.k.`)).toBe(true);

  // a key changed on the way opens nothing
  const cut = keyLink.slice(0, -6) + (keyLink.endsWith('AAAAAA') ? 'BBBBBB' : 'AAAAAA');
  await B.goto(cut);
  await expect(key(B, 'x-error')).toHaveText('這個連結打不開。可能沒有複製完整，或中途被改過。');
  await expect(B.locator('.modes')).not.toContainText('午餐');

  // 4. B opens the real key: both answers
  await B.goto(keyLink);
  await expect(key(B, 'x-thread-title')).toHaveText('兩個人的回答');
  await expect(key(B, 'x-their-answer')).toHaveText('午餐多了一顆滷蛋，我笑了很久。');
  await expect(key(B, 'x-my-answer')).toHaveText('我看到一隻貓在曬太陽。');
  // the same link pasted into the app opens the same exchange
  await B.goto('/#play');
  await key(B, 'modes-paste').click();
  await key(B, 'x-paste').fill(keyLink);
  await key(B, 'x-paste-open').click();
  await expect(key(B, 'x-their-answer')).toHaveText('午餐多了一顆滷蛋，我笑了很久。');

  // what each phone kept: the other person's words are marked as theirs
  const [sa, sb] = [await stored(A), await stored(B)];
  expect(sa.exchanges).toHaveLength(1);
  expect(sb.exchanges).toHaveLength(1);
  expect(sa.exchanges[0]).toMatchObject({ role: 'a', state: 'replied', label: '阿青', theirAnswer: '我看到一隻貓在曬太陽。', theirs: true });
  expect(sb.exchanges[0]).toMatchObject({ role: 'b', state: 'open', label: '小禾', theirAnswer: '午餐多了一顆滷蛋，我笑了很久。', theirs: true });

  // the fragment is never sent: no request from either phone carries any payload, any part of
  // one, or either answer, and every request went to the app's own files
  const payloads = [invite, replyLink, keyLink, cut].map((l) => l.split('#x=')[1]);
  expect(requests.length).toBeGreaterThan(20);
  for (const r of requests) {
    expect(r).toMatch(/^GET http:\/\/localhost:8787\//);
    expect(r).not.toMatch(/[#?]x=|x%3D|%23x/);
    for (const p of payloads) for (const part of p.split('.').filter((s) => s.length >= 10)) expect(r.includes(part), `${part.slice(0, 12)} in ${r.slice(0, 80)}`).toBe(false);
    for (const word of ['午餐', '滷蛋', '曬太陽', encodeURIComponent('午餐'), encodeURIComponent('曬太陽'), '小禾', encodeURIComponent('小禾')]) expect(r.includes(word)).toBe(false);
  }
  expect(errors).toEqual([]);
  await ctxA.close();
  await ctxB.close();
});

test('a link this phone cannot place says so; a reply opened on the wrong phone opens nothing', async ({ browser, page }) => {
  await page.goto('/#x=not-a-link');
  await expect(key(page, 'x-error')).toHaveText('這個連結打不開。可能沒有複製完整，或中途被改過。');
  expect(await page.evaluate(() => location.href)).not.toContain('x=');
  // a well-formed reply for an exchange that is not on this phone
  const other = await browser.newContext({ locale: 'zh-TW', timezoneId: 'Asia/Taipei', baseURL: BASE });
  const A = await other.newPage();
  await A.goto('/#play');
  await key(A, 'modes-exchange').click();
  await key(A, 'x-from').fill('小禾');
  await key(A, 'x-answer').fill('今天的雲很低。');
  await key(A, 'x-seal').click();
  const invite = await linkOf(A);
  await other.close();
  await page.goto(invite);
  await key(page, 'x-answer-go').click();
  await key(page, 'x-reply').fill('我這邊有太陽。');
  await key(page, 'x-reply-send').click();
  const replyLink = await linkOf(page);
  const third = await browser.newContext({ locale: 'zh-TW', timezoneId: 'Asia/Taipei', baseURL: BASE });
  const C = await third.newPage();
  await C.goto(replyLink);
  await expect(key(C, 'x-error')).toContainText('這支手機上找不到這次交換');
  await expect(C.locator('.modes')).not.toContainText('太陽');
  await third.close();
});

test('risky text is never put in a link: a pause with help lines, or one quiet line; nothing is deleted', async ({ page }) => {
  await openPlay(page);
  await key(page, 'modes-exchange').click();
  await key(page, 'x-from').fill('小禾');
  const area = key(page, 'x-answer');

  await area.fill('我最近常常想自殺');
  await expect(key(page, 'modes-risk')).toContainText('這段不會放進連結');
  await expect(key(page, 'modes-risk').locator('.resource-list a').first()).toHaveAttribute('href', 'tel:1925');
  await key(page, 'x-seal').click();
  await expect(key(page, 'x-link')).toHaveCount(0);
  await expect(area).toHaveValue('我最近常常想自殺');

  // a denied phrase, and words about being controlled: held back with the plain quiet line.
  // The screen that leads to sharing never says what was found.
  for (const text of ['我不想死，只是很累', '他要我把手機給他看']) {
    await area.fill(text);
    await expect(key(page, 'modes-risk')).toHaveCount(0);
    await expect(key(page, 'modes-held')).toContainText('這段話沒有放進連結');
    await expect(key(page, 'modes-held').locator('[data-key="soft-line"]')).toBeVisible();
    await expect(key(page, 'control-line')).toHaveCount(0);
    await expect(page.locator('.modes')).not.toContainText('113');
    await key(page, 'x-seal').click();
    await expect(key(page, 'x-link')).toHaveCount(0);
    await expect(area).toHaveValue(text);
  }
  // a nickname is free text too
  await area.fill('今天還可以。');
  await expect(key(page, 'modes-held')).toHaveCount(0);
  await key(page, 'x-from').fill('想死的人');
  await expect(key(page, 'modes-risk')).toBeVisible();
  await key(page, 'x-seal').click();
  await expect(key(page, 'x-link')).toHaveCount(0);
  expect((await stored(page)).exchanges).toEqual([]);

  // once the words change, it goes through
  await key(page, 'x-from').fill('小禾');
  await expect(key(page, 'modes-risk')).toHaveCount(0);
  await key(page, 'x-seal').click();
  await expect(key(page, 'x-link')).toBeVisible();
});

test('a family exchange is 18+: stated on both screens, and it will not seal without the box', async ({ browser, page }) => {
  await openPlay(page);
  await key(page, 'mode-family').click();
  await key(page, 'modes-exchange').click();
  await key(page, 'x-from').fill('小禾');
  await key(page, 'x-answer').fill('我喜歡吃滷肉飯。');
  await expect(key(page, 'x-adult')).not.toBeChecked();
  await key(page, 'x-seal').click();
  await expect(page.locator('#toast')).toHaveText('家人之間的封好交換只給成年人用。');
  await expect(key(page, 'x-link')).toHaveCount(0);
  await key(page, 'x-adult').check();
  await key(page, 'x-seal').click();
  const invite = await linkOf(page);

  const other = await browser.newContext({ locale: 'zh-TW', timezoneId: 'Asia/Taipei', baseURL: BASE });
  const B = await other.newPage();
  await B.goto(invite);
  await expect(key(B, 'x-open-adult')).toHaveText('這是家人之間的交換，只給成年人用。');
  await key(B, 'x-answer-go').click();
  await key(B, 'x-reply').fill('我也是。');
  await key(B, 'x-reply-send').click();
  await expect(B.locator('#toast')).toHaveText('家人之間的封好交換只給成年人用。');
  await expect(key(B, 'x-link')).toHaveCount(0);
  await key(B, 'x-adult').check();
  await key(B, 'x-reply-send').click();
  await expect(key(B, 'x-their-pending')).toHaveText('還沒打開');
  await other.close();
});

test('"not with this person" is silent and kept per nickname; swap and not now on an invite send nothing', async ({ browser, page }) => {
  const requests = [];
  await openPlay(page);
  await key(page, 'modes-exchange').click();
  // without a name there is nobody to keep it for
  await key(page, 'x-exclude').click();
  await expect(page.locator('#toast')).toHaveText('先填對方的稱呼，才能記下來。');
  await key(page, 'x-to').fill('阿青');
  const first = await key(page, 'modes-card').locator('.modes-card-text').textContent();
  watch(page, requests);
  await key(page, 'x-exclude').click();
  await expect(page.locator('#toast')).toHaveText('記下了。只有這支手機知道。');
  await expect(key(page, 'modes-card').locator('.modes-card-text')).not.toHaveText(first);
  const kept = (await stored(page)).exclusions;
  expect(kept).toHaveLength(1);
  expect(kept[0].label).toBe('阿青');
  // that card does not come back for this person
  for (let i = 0; i < 14; i++) {
    await key(page, 'x-swap').click();
    await expect(key(page, 'modes-card').locator('.modes-card-text')).not.toHaveText(first);
  }
  await key(page, 'x-from').fill('小禾');
  await key(page, 'x-answer').fill('今天走了很多路。');
  await key(page, 'x-seal').click();
  const invite = await linkOf(page);
  expect(requests).toEqual([]);

  // the other phone: not now closes, swap starts a new card the other way; neither stores or sends
  const other = await browser.newContext({ locale: 'zh-TW', timezoneId: 'Asia/Taipei', baseURL: BASE });
  const B = await other.newPage();
  await B.goto(invite);
  await key(B, 'x-open-title').waitFor();
  const seen = [];
  watch(B, seen);
  await key(B, 'x-open-notnow').click();
  await expect(B.locator('#sheet')).toBeHidden();
  expect((await stored(B)).exchanges).toEqual([]);
  await B.goto(invite);
  await key(B, 'x-open-swap').click();
  await expect(key(B, 'x-to')).toHaveValue('小禾');
  await expect(key(B, 'x-level-closer')).toHaveCount(0); // no deeper than the card that came
  expect((await stored(B)).exchanges).toEqual([]);
  expect(seen.filter((r) => !/^GET http:\/\/localhost:8787\//.test(r))).toEqual([]);
  await other.close();
});

test('leaving is silent: unpairing deletes what this phone holds and sends nothing', async ({ page }) => {
  await openPlay(page);
  await key(page, 'modes-exchange').click();
  await key(page, 'x-to').fill('阿青');
  await key(page, 'x-from').fill('小禾');
  await key(page, 'x-exclude').click();
  await key(page, 'x-answer').fill('今天走了很多路。');
  await key(page, 'x-seal').click();
  await key(page, 'x-link').waitFor();
  expect((await stored(page)).exchanges).toHaveLength(1);
  const requests = [];
  watch(page, requests);
  await key(page, 'x-forget').locator('summary').click();
  await expect(key(page, 'x-forget')).toContainText('不會通知對方');
  await key(page, 'x-unpair').click();
  await expect(page.locator('#toast')).toHaveText('刪掉了。');
  await expect(key(page, 'modes-ongoing')).toHaveCount(0);
  expect(await stored(page)).toEqual({ exchanges: [], exclusions: [] });
  expect(requests).toEqual([]);
});

test('"delete everything" in About also clears the exchanges', async ({ page }) => {
  await openPlay(page);
  await key(page, 'modes-exchange').click();
  await key(page, 'x-from').fill('小禾');
  await key(page, 'x-answer').fill('今天走了很多路。');
  await key(page, 'x-seal').click();
  await key(page, 'x-link').waitFor();
  await page.goto('/#about');
  page.on('dialog', (d) => d.accept());
  await page.locator('.btn.danger').last().click();
  await expect.poll(async () => (await stored(page)).exchanges.length).toBe(0);
});

test('an incoming answer the risk screen stops is paused with help lines before it is drawn', async ({ browser, page }) => {
  await page.goto('/#play');
  await key(page, 'modes-exchange').click();
  await key(page, 'x-from').fill('小禾');
  await key(page, 'x-answer').fill('今天走了很多路。');
  await key(page, 'x-seal').click();
  const invite = await linkOf(page);
  // the other side is not this app's screen: it seals a reply the screen would have stopped
  const other = await browser.newContext({ locale: 'zh-TW', timezoneId: 'Asia/Taipei', baseURL: BASE });
  const B = await other.newPage();
  await B.goto('/');
  const replyLink = await B.evaluate(async (link) => {
    const x = await import('/js/modes/exchange.js');
    const te = new TextEncoder();
    const inv = x.parse(x.payloadOf(link));
    const pair = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveKey']);
    const pub = await crypto.subtle.importKey('raw', x.fromB64(inv.pub), { name: 'ECDH', namedCurve: 'P-256' }, false, []);
    const k = await crypto.subtle.deriveKey({ name: 'ECDH', public: pub }, pair.privateKey, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: te.encode(inv.id + '.r') }, k, te.encode('我最近常常想自殺'));
    const raw = await crypto.subtle.exportKey('raw', pair.publicKey);
    return x.linkFor(['1', 'r', inv.id, x.toB64(raw), x.toB64(iv), x.toB64(ct)].join('.'), location.origin + '/');
  }, invite);
  await other.close();
  await page.goto(replyLink);
  await expect(key(page, 'x-incoming-help')).toContainText('對方的回答裡，有些話讓人擔心');
  await expect(key(page, 'x-incoming-help').locator('.resource-list a').first()).toHaveAttribute('href', 'tel:1925');
  await expect(page.locator('.modes')).not.toContainText('想自殺');
  // nothing is deleted: the answer is one tap away
  await key(page, 'x-incoming-show').click();
  await expect(key(page, 'x-their-answer')).toHaveText('我最近常常想自殺');
});

test('words about being controlled, in private writing: one quiet line that leads with 113', async ({ page }) => {
  await page.goto('/');
  await page.locator('.prompt-text').waitFor();
  await todayMore(page);
  await key(page, 'area-people').click();
  await page.locator('#composer-text').fill('他要我把手機給他看，也不准我跟朋友見面。');
  const line = key(page, 'control-line');
  await expect(line).toBeVisible();
  await expect(line).toContainText('113 保護專線');
  await expect(key(page, 'control-line-call')).toHaveAttribute('href', 'tel:113');
  // no pause: this is not the help-lines block, and the words stay
  await expect(key(page, 'composer-live-help')).toHaveCount(0);
  await expect(page.locator('#composer-text')).toHaveValue('他要我把手機給他看，也不准我跟朋友見面。');
  // ordinary words about a phone show nothing
  await page.locator('#composer-text').fill('我今天一直在看手機。');
  await expect(key(page, 'control-line')).toHaveCount(0);
  await expect(key(page, 'soft-line')).toHaveCount(0);
});

test.describe('in English, US region', () => {
  test.use({ locale: 'en-US', timezoneId: 'America/Chicago' });
  test('"he checks my phone" leads with the domestic violence hotline; the for-me-only cards link to help', async ({ page }) => {
    await page.goto('/');
    await page.locator('.prompt-text').waitFor();
    await todayMore(page);
    await key(page, 'area-people').click();
    await page.locator('#composer-text').fill("He checks my phone and won't let me see friends.");
    await expect(key(page, 'control-line')).toContainText('National Domestic Violence Hotline');
    await expect(key(page, 'control-line-call')).toHaveAttribute('href', 'tel:18007997233');

    await page.goto('/#play');
    await expect(page.getByRole('dialog')).toHaveAccessibleName('Play together');
    await key(page, 'modes-forme').click();
    await expect(key(page, 'forme-list').locator('li')).toHaveCount(5);
    await expect(key(page, 'forme-list')).toContainText('Can I say no to this person without worrying about what happens next?');
    await expect(page.locator('.modes textarea, .modes input')).toHaveCount(0);
    await key(page, 'forme-help').click();
    await expect(key(page, 'forme-help-list').locator('.resource-list a').first()).toHaveAttribute('href', 'tel:18007997233');
    // only in couple mode
    await key(page, 'modes-back').click();
    await key(page, 'mode-friends').click();
    await expect(key(page, 'modes-forme')).toHaveCount(0);
  });
});

test('for me only (couple): never sent, and the help link leads with 113', async ({ page }) => {
  const requests = [];
  await openPlay(page);
  watch(page, requests);
  await key(page, 'modes-forme').click();
  await expect(key(page, 'forme-list')).toContainText('我可以對這個人說「不」，而不用擔心接下來會怎樣嗎？');
  await expect(key(page, 'forme-help')).toHaveText('如果其中幾題很難回答');
  await key(page, 'forme-help').click();
  const first = key(page, 'forme-help-list').locator('.resource-list li').first();
  await expect(first).toContainText('保護專線');
  await expect(first.locator('a')).toHaveAttribute('href', 'tel:113');
  expect(requests).toEqual([]);
  expect(await stored(page)).toEqual({ exchanges: [], exclusions: [] });
});

// ---------- accessibility, 375px, dark mode, screenshots ----------
const SCREENS = [
  ['home', async (page) => openPlay(page)],
  ['table-setup', async (page) => {
    await openPlay(page);
    await key(page, 'mode-family').click();
    await key(page, 'modes-table').click();
    await key(page, 'table-kids').check();
  }],
  ['table-turn', async (page) => {
    await openPlay(page);
    await key(page, 'modes-table').click();
    await key(page, 'table-start').click();
  }],
  ['table-card', async (page) => {
    await openPlay(page);
    await key(page, 'mode-friends').click();
    await key(page, 'modes-table').click();
    await key(page, 'table-start').click();
    await key(page, 'table-take').click();
  }],
  ['table-card-family', async (page) => {
    await openPlay(page);
    await key(page, 'mode-family').click();
    await key(page, 'modes-table').click();
    await key(page, 'game-truth').click();
    await key(page, 'table-start').click();
    await key(page, 'table-take').click();
    await key(page, 'table-truth').click();
  }],
  ['same-or-different', async (page) => {
    await openPlay(page);
    await key(page, 'modes-table').click();
    await key(page, 'game-same').click();
    await key(page, 'table-start').click();
    await key(page, 'table-take').click();
  }],
  ['same-or-different-reveal', async (page) => {
    await openPlay(page);
    await key(page, 'modes-table').click();
    await key(page, 'game-same').click();
    await key(page, 'table-start').click();
    await key(page, 'table-take').click();
    await key(page, 'table-pick-0').click();
    await key(page, 'table-take').click();
    await key(page, 'table-pick-1').click();
  }],
  ['exchange-compose', async (page) => {
    await openPlay(page);
    await key(page, 'modes-exchange').click();
    await key(page, 'x-how').locator('summary').click();
    await key(page, 'x-to').fill('阿青');
    await key(page, 'x-from').fill('小禾');
    await key(page, 'x-answer').fill('午餐多了一顆滷蛋，我笑了很久。');
  }],
  ['exchange-held', async (page) => {
    await openPlay(page);
    await key(page, 'modes-exchange').click();
    await key(page, 'x-answer').fill('我最近常常想自殺');
    await key(page, 'modes-risk').waitFor();
  }],
  ['exchange-sent', async (page) => {
    await openPlay(page);
    await key(page, 'modes-exchange').click();
    await key(page, 'x-to').fill('阿青');
    await key(page, 'x-from').fill('小禾');
    await key(page, 'x-answer').fill('午餐多了一顆滷蛋，我笑了很久。');
    await key(page, 'x-seal').click();
    await key(page, 'x-qr').waitFor();
  }],
  ['for-me', async (page) => {
    await openPlay(page);
    await key(page, 'modes-forme').click();
    await key(page, 'forme-help').click();
  }],
  ['paste', async (page) => {
    await openPlay(page);
    await key(page, 'modes-paste').click();
    await key(page, 'x-paste-open').click();
  }],
];

for (const scheme of ['light', 'dark']) {
  test.describe(`375px, ${scheme}`, () => {
    test.use({ viewport: { width: 375, height: 812 }, colorScheme: scheme });
    for (const [name, go] of SCREENS) {
      test(`a11y and layout: ${name}`, async ({ page }) => {
        await go(page);
        await page.evaluate(() => document.fonts.ready);
        const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
        // nothing wider than the phone, and every control is at least 44px tall
        expect(await page.evaluate(() => document.querySelector('#sheet').scrollWidth)).toBeLessThanOrEqual(375);
        const small = await page.locator('.modes button, .modes input[type="text"], .modes textarea, .modes summary').evaluateAll((els) =>
          els.filter((el) => el.getClientRects().length).map((el) => [el.dataset.key || el.tagName, Math.round(el.getBoundingClientRect().height)]).filter(([, hgt]) => hgt < 44)
        );
        expect(small).toEqual([]);
        await page.screenshot({ path: `${SHOTS}/modes-${name}-${scheme}.png`, fullPage: false });
      });
    }
    test('a11y and layout: both answers side by side', async ({ browser, page }) => {
      await page.goto('/#play');
      await key(page, 'modes-exchange').click();
      await key(page, 'x-to').fill('阿青');
      await key(page, 'x-from').fill('小禾');
      await key(page, 'x-answer').fill('午餐多了一顆滷蛋，我笑了很久。');
      await key(page, 'x-seal').click();
      const invite = await linkOf(page);
      const other = await browser.newContext({ locale: 'zh-TW', timezoneId: 'Asia/Taipei', baseURL: BASE, viewport: { width: 375, height: 812 }, colorScheme: scheme });
      const B = await other.newPage();
      await B.goto(invite);
      await key(B, 'x-open-title').waitFor();
      await B.evaluate(() => document.fonts.ready);
      const axe = (p) => new AxeBuilder({ page: p }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze().then((r) => r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`));
      expect(await axe(B)).toEqual([]);
      await B.screenshot({ path: `${SHOTS}/modes-exchange-open-${scheme}.png` });
      await key(B, 'x-answer-go').click();
      await key(B, 'x-reply').fill('我看到一隻貓在曬太陽。');
      await key(B, 'x-reply-send').click();
      await key(B, 'x-their-pending').waitFor();
      expect(await axe(B)).toEqual([]);
      await B.screenshot({ path: `${SHOTS}/modes-exchange-not-opened-${scheme}.png` });
      const replyLink = await linkOf(B);
      await other.close();
      await page.goto(replyLink);
      await key(page, 'x-their-answer').waitFor();
      await page.evaluate(() => document.fonts.ready);
      expect(await axe(page)).toEqual([]);
      expect(await page.evaluate(() => document.querySelector('#sheet').scrollWidth)).toBeLessThanOrEqual(375);
      await page.screenshot({ path: `${SHOTS}/modes-exchange-reveal-${scheme}.png` });
    });
  });
}

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('the card screens run no animation or transition', async ({ page }) => {
    await openPlay(page);
    await key(page, 'modes-table').click();
    await key(page, 'table-start').click();
    await key(page, 'table-take').click();
    const moving = await page.locator('.modes, .modes *').evaluateAll((els) => els.filter((el) => {
      const s = getComputedStyle(el);
      return (s.animationName !== 'none' && parseFloat(s.animationDuration) > 0) || parseFloat(s.transitionDuration) > 0.01;
    }).length);
    expect(moving).toBe(0);
  });
});
