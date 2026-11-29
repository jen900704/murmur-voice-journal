import { test, expect } from '@playwright/test';
import { enterConcern } from './helpers.mjs';

// Next-step tools (js/paths/): the quiz, the card draw and the five paths, inside the 換角度 tab.
const key = (page, k) => page.locator(`[data-key="${k}"]`);
const DAY = new Date('2026-11-24T15:00:00+08:00'); // mid-afternoon in Taipei: Looking back is open
const NIGHT = new Date('2026-11-24T22:30:00+08:00');

async function openPaths(page, at = DAY) {
  await page.clock.install({ time: at });
  await page.goto('/#lens');
  await key(page, 'paths-open').click();
  await key(page, 'want-act').waitFor();
}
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
// a check-in with a low mood rating, put straight into storage
const seedLowMood = (page, hoursAgo) =>
  page.evaluate(
    (ago) =>
      new Promise((resolve) => {
        const q = indexedDB.open('murmur');
        q.onsuccess = () => {
          const t = q.result.transaction('entries', 'readwrite');
          t.objectStore('entries').put({ id: 'low-1', createdAt: Date.now() - ago * 3600 * 1000, silent: true, features: null, mood: 2, energy: 3, note: '' });
          t.oncomplete = () => resolve();
        };
      }),
    hoursAgo
  );
const next = (page) => key(page, 'paths-next').click();

async function solveToDone(page, { problem = '報告一直拖著沒有開始寫' } = {}) {
  await key(page, 'dest-solve').click();
  await key(page, 'paths-input-problem').fill(problem);
  await next(page);
  await key(page, 'paths-opt-some').click();
  await next(page);
  await key(page, 'paths-input-better').fill('至少寫出大綱');
  await next(page);
  await key(page, 'paths-item-0').fill('先寫十分鐘');
  await key(page, 'paths-item-1').fill('找同學一起寫');
  await expect(key(page, 'paths-next')).toBeDisabled(); // at least three options
  await key(page, 'paths-item-2').fill('把大綱分成三段');
  await next(page);
  await key(page, 'paths-good-0').fill('很快就能開始');
  await key(page, 'paths-cost-0').fill('可能寫不完');
  await next(page);
  await key(page, 'paths-own-0').click();
  await next(page);
  await key(page, 'paths-pair-step').fill('打開檔案，寫下三個標題');
  await key(page, 'paths-pair-when').fill('今天晚餐後');
  await next(page);
  await key(page, 'paths-summary').waitFor();
}

test.describe('next-step tools', () => {
  test.use({ locale: 'zh-TW' });

  test('quiz: three taps, a fixed mapping with its reason, every other place listed, and an override', async ({ page }) => {
    const outside = [];
    page.on('request', (r) => !r.url().startsWith('http://localhost') && outside.push(r.url()));
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await openPaths(page);
    await expect(page.locator('.paths-want')).toHaveCount(5);
    await key(page, 'want-act').click();
    await key(page, 'kind-problem').click();
    await expect(key(page, 'quiz-reason')).toHaveText('你選了「動一動」和「有一個明確的問題」。');
    await expect(key(page, 'quiz-suggested').locator('.paths-row')).toHaveCount(1);
    await expect(key(page, 'quiz-suggested').locator('[data-key="dest-solve"]')).toBeVisible();
    await expect(key(page, 'quiz-also').locator('.paths-row')).toHaveCount(2);
    // every other place is on the same screen: 11 in all
    await expect(page.locator('.paths-row')).toHaveCount(11);
    await expect(page.locator('.paths')).not.toContainText(/推薦|最適合你/);
    // choosing another one is one tap
    await key(page, 'quiz-others').locator('[data-key="dest-values"]').click();
    await expect(key(page, 'values-card')).toBeVisible();
    // the phone's Back button walks back out: first card, the quiz home, then the lens home
    await page.goBack();
    await expect(key(page, 'want-act')).toBeVisible();
    // a want with no second question goes straight to its result
    await key(page, 'want-connect').click();
    await expect(key(page, 'quiz-suggested').locator('[data-key="dest-map"]')).toBeVisible();
    await expect(key(page, 'quiz-also').locator('[data-key="dest-help"]')).toBeVisible();
    await key(page, 'paths-back').click();
    await key(page, 'paths-all').click();
    await expect(key(page, 'paths-everything').locator('.paths-row')).toHaveCount(11);
    expect(outside).toEqual([]);
    expect(errors).toEqual([]);
  });

  test('solve one problem: answers quoted as written, one next step, two notes, saved on the device, hand-off to 換角度', async ({ page }) => {
    await openPaths(page);
    await key(page, 'want-act').click();
    await key(page, 'kind-problem').click();
    await solveToDone(page);
    const sum = key(page, 'paths-summary');
    await expect(sum.locator('blockquote', { hasText: '報告一直拖著沒有開始寫' })).toHaveCount(1);
    await expect(sum.locator('blockquote', { hasText: '可能寫不完' })).toHaveCount(1);
    // the person's words stand alone in their quotation: no sentence is built around them
    for (const q of await sum.locator('blockquote').allTextContents()) expect(['報告一直拖著沒有開始寫', '至少寫出大綱', '先寫十分鐘', '找同學一起寫', '把大綱分成三段', '很快就能開始', '可能寫不完', '打開檔案，寫下三個標題', '今天晚餐後']).toContain(q);
    await expect(key(page, 'paths-next-step').locator('blockquote')).toHaveText(['打開檔案，寫下三個標題', '今天晚餐後']);
    await expect(key(page, 'paths-borrows')).toContainText('D\'Zurilla');
    await expect(key(page, 'paths-limit')).toContainText('不是那個治療');
    expect(await stored(page, 'paths')).toHaveLength(0); // nothing is kept before the person saves
    await key(page, 'paths-save').click();
    await expect(key(page, 'paths-saved-line')).toBeVisible();
    const recs = await stored(page, 'paths');
    expect(recs).toHaveLength(1);
    expect(recs[0]).toMatchObject({ pathId: 'solve', contentVersion: 1, ended: 'done', next: [{ k: 'step', text: '打開檔案，寫下三個標題' }, { k: 'when', text: '今天晚餐後' }] });
    expect(recs[0].answers.options).toEqual(['先寫十分鐘', '找同學一起寫', '把大綱分成三段']);
    // it is still there after a reload, in the saved list, and can be deleted
    await page.reload();
    await key(page, 'paths-open').click();
    await key(page, 'paths-saved').click();
    await expect(key(page, 'paths-record')).toHaveCount(1);
    await expect(key(page, 'paths-record').first()).toContainText('解一個問題');
    page.once('dialog', (d) => d.accept());
    await key(page, 'paths-delete').click();
    await expect(key(page, 'paths-record')).toHaveCount(0);
    expect(await stored(page, 'paths')).toHaveLength(0);
  });

  test('solve one problem: "nothing right now" says so and offers 換角度; the hand-off carries the words to the worry screen', async ({ page }) => {
    await openPaths(page);
    await key(page, 'paths-all').click();
    await key(page, 'dest-solve').click();
    await key(page, 'paths-input-problem').fill('他決定要搬去別的城市');
    await next(page);
    await key(page, 'paths-opt-none').click();
    await next(page);
    await expect(key(page, 'paths-branch')).toContainText('不是能解開的問題');
    await key(page, 'branch-lens').click();
    await expect(page.locator('#lens-concern')).toHaveValue('他決定要搬去別的城市');
  });

  test('one small action: an area, three things from easy to harder, one with a time', async ({ page }) => {
    await openPaths(page);
    await key(page, 'want-act').click();
    await key(page, 'kind-stuck').click();
    await expect(key(page, 'quiz-suggested').locator('[data-key="dest-small"]')).toBeVisible();
    await key(page, 'dest-small').click();
    await key(page, 'paths-opt-body').click();
    await next(page);
    await key(page, 'paths-input-matters').fill('睡得好一點');
    await next(page);
    await key(page, 'paths-item-0').fill('十一點前關燈');
    await key(page, 'paths-add-item').click();
    await key(page, 'paths-item-1').fill('下午不喝咖啡');
    await next(page);
    await key(page, 'paths-own-0').click();
    await next(page);
    await key(page, 'paths-input-when').fill('今天晚上');
    await next(page);
    await next(page); // the obstacle is optional
    await expect(key(page, 'paths-next-step').locator('blockquote')).toHaveText(['十一點前關燈', '今天晚上']);
    await expect(key(page, 'paths-borrows')).toContainText('行為活化');
    await key(page, 'paths-save').click();
    await expect(key(page, 'paths-saved-line')).toBeVisible();
    expect((await stored(page, 'paths'))[0].pathId).toBe('small');
  });

  test('wish to plan: the four plain words, an if-then plan kept as two quoted pieces; letting a wish go is a complete ending', async ({ page }) => {
    await openPaths(page);
    await key(page, 'want-act').click();
    await key(page, 'kind-wish').click();
    await key(page, 'dest-wish').click();
    await expect(page.locator('.paths-tag')).toHaveText('願望');
    await key(page, 'paths-input-wish').fill('每週運動兩次');
    await next(page);
    await expect(page.locator('.paths-tag')).toHaveText('最好的結果');
    await key(page, 'paths-input-outcome').fill('精神比較好');
    await next(page);
    await expect(page.locator('.paths-tag')).toHaveText('阻礙');
    await key(page, 'paths-input-obstacle').fill('下班後只想躺著');
    await next(page);
    await expect(page.locator('.paths-tag')).toHaveText('如果…就…');
    await expect(page.locator('.paths')).not.toContainText('WOOP');
    await key(page, 'paths-pair-if').fill('下班後想躺著');
    await key(page, 'paths-pair-then').fill('先換上運動鞋');
    await next(page);
    const nextStep = key(page, 'paths-next-step');
    await expect(nextStep.locator('.paths-pair-label')).toHaveText(['如果', '就']);
    await expect(nextStep.locator('blockquote')).toHaveText(['下班後想躺著', '先換上運動鞋']);
    await key(page, 'paths-save').click();
    await expect(key(page, 'paths-saved-line')).toBeVisible();
    await key(page, 'paths-end').click();
    // a second time: the wish is not feasible for now
    await key(page, 'paths-all').click();
    await key(page, 'dest-wish').click();
    await key(page, 'paths-input-wish').fill('一個月內搬家');
    await next(page);
    await key(page, 'paths-input-outcome').fill('有自己的房間');
    await next(page);
    await key(page, 'paths-letgo').click();
    await expect(key(page, 'paths-letgo-note')).toContainText('也是做完了這個練習');
    await expect(key(page, 'paths-next-step')).toHaveCount(0);
    await key(page, 'paths-save').click();
    await expect(key(page, 'paths-saved-line')).toBeVisible();
    const recs = await stored(page, 'paths');
    expect(recs.map((r) => r.ended).sort()).toEqual(['done', 'letgo']);
  });

  test('what matters to me: twenty cards into three piles, three chosen, no number anywhere', async ({ page }) => {
    await openPaths(page);
    await key(page, 'want-understand').click();
    await expect(key(page, 'quiz-suggested').locator('[data-key="dest-lens"]')).toBeVisible();
    await key(page, 'quiz-also').locator('[data-key="dest-values"]').click();
    for (let i = 0; i < 20; i++) {
      await expect(key(page, 'values-count')).toContainText(`第 ${i + 1} 張`);
      await key(page, i < 4 ? 'pile-very' : i < 10 ? 'pile-some' : 'pile-notnow').click();
    }
    await key(page, 'top-family').click();
    await key(page, 'top-friends').click();
    await key(page, 'top-partner').click();
    await expect(key(page, 'top-learning')).toBeDisabled(); // three at most
    await next(page);
    await key(page, 'fit-family-much').click();
    await key(page, 'fit-friends-little').click();
    await next(page);
    await key(page, 'gap-friends').click();
    await next(page);
    await key(page, 'paths-input-action').fill('週六約阿哲吃早餐');
    await next(page);
    await expect(key(page, 'paths-summary')).toContainText('朋友：很少');
    await expect(key(page, 'paths-next-step').locator('blockquote')).toHaveText(['週六約阿哲吃早餐']);
    // no score, total or percentage
    expect(await key(page, 'paths-summary').innerText()).not.toMatch(/\d|分數|總分|%/);
    await key(page, 'paths-save').click();
    await expect(key(page, 'paths-saved-line')).toBeVisible();
    const rec = (await stored(page, 'paths'))[0];
    expect(rec.answers.top).toEqual(['family', 'friends', 'partner']);
    expect(JSON.stringify(rec)).not.toMatch(/score|total/i);
  });

  test('looking back: opt in first, the hard stretch can be skipped, the chapters are drawn as a line', async ({ page }) => {
    await openPaths(page);
    await key(page, 'want-lookback').click();
    await expect(key(page, 'quiz-suggested').locator('[data-key="dest-lookback"]')).toBeEnabled();
    await key(page, 'dest-lookback').click();
    // nothing is asked before the person says yes
    await expect(page.locator('.paths textarea, .paths input')).toHaveCount(0);
    await expect(page.locator('.paths')).toContainText('諮商心理師');
    await key(page, 'paths-optin-yes').click();
    await key(page, 'paths-input-period').fill('大學那幾年');
    await next(page);
    await key(page, 'paths-item-0').fill('剛到台北');
    await key(page, 'paths-item-1').fill('轉系');
    await key(page, 'paths-add-item').click();
    await key(page, 'paths-item-2').fill('畢業製作');
    await next(page);
    await key(page, 'paths-input-high').fill('畢業展那天');
    await next(page);
    await key(page, 'paths-input-turn').fill('決定轉系');
    await next(page);
    // the hard stretch: its skip is offered before the field
    await expect(key(page, 'paths-skip')).toBeVisible();
    await key(page, 'paths-skip').click();
    await key(page, 'paths-input-matters').fill('做自己選的事');
    await next(page);
    await key(page, 'paths-input-step').fill('把作品集整理一頁');
    await next(page);
    await expect(key(page, 'chapter-line').locator('li')).toHaveText(['剛到台北', '轉系', '畢業製作']);
    await expect(key(page, 'paths-limit')).toContainText('諮商心理師');
    await key(page, 'paths-save').click();
    await expect(key(page, 'paths-saved-line')).toBeVisible();
    const rec = (await stored(page, 'paths'))[0];
    expect(rec.pathId).toBe('lookback');
    expect(rec.answers.hard).toBeUndefined();
  });

  test('looking back is held late at night: not suggested, cannot be opened, and says why', async ({ page }) => {
    await openPaths(page, NIGHT);
    await key(page, 'want-lookback').click();
    await expect(key(page, 'quiz-suggested').locator('[data-key="dest-lookback"]')).toHaveCount(0);
    await expect(key(page, 'quiz-suggested').locator('[data-key="dest-calm"]')).toBeVisible();
    await expect(key(page, 'dest-lookback')).toBeDisabled();
    await expect(key(page, 'lookback-held')).toHaveAttribute('data-held', 'night');
    await expect(key(page, 'lookback-held')).toContainText('晚上先收著');
    await expect(key(page, 'lookback-bedtime')).toBeVisible();
  });

  test('looking back is held for 36 hours after a low mood rating, and the quiz leads with the steadier choices', async ({ page }) => {
    await page.clock.install({ time: DAY });
    await page.goto('/#lens');
    await key(page, 'paths-open').waitFor();
    await seedLowMood(page, 10);
    await page.reload();
    await key(page, 'paths-open').click();
    await expect(page.locator('.paths-want').first()).toHaveAttribute('data-key', 'want-feel');
    await key(page, 'paths-all').click();
    await expect(key(page, 'dest-lookback')).toBeDisabled();
    await expect(key(page, 'lookback-held')).toHaveAttribute('data-held', 'low');
    // the card draw is quiet too: only the sensory cards are out
    await key(page, 'dest-cards').click();
    await expect(key(page, 'card-quiet')).toBeVisible();
    await key(page, 'card-faceup').click();
    await expect(key(page, 'card-grid').locator('li')).toHaveCount(5);
    // 40 hours after the rating it opens again
    await seedLowMood(page, 40);
    await page.reload();
    await key(page, 'paths-open').click();
    await key(page, 'paths-all').click();
    await expect(key(page, 'dest-lookback')).toBeEnabled();
  });

  test('a risk pause in a path shows help and keeps the words; looking back is then held, and stops if the pause happens inside it', async ({ page }) => {
    await openPaths(page);
    await key(page, 'paths-all').click();
    await key(page, 'dest-lookback').click();
    await key(page, 'paths-optin-yes').click();
    await key(page, 'paths-input-period').fill('那一年我真的不想活了');
    await next(page);
    await expect(page.locator('.crisis')).toBeVisible();
    await expect(page.locator('.crisis a[href="tel:1925"]')).toBeVisible();
    await key(page, 'crisis-continue').click();
    await expect(key(page, 'lookback-stopped')).toBeVisible();
    expect(await stored(page, 'paths')).toHaveLength(0);
    await key(page, 'paths-end').click();
    await key(page, 'paths-all').click();
    await expect(key(page, 'dest-lookback')).toBeDisabled();
    await expect(key(page, 'lookback-held')).toHaveAttribute('data-held', 'risk');
    // in another path the pause lets the person go on, and nothing was deleted
    await key(page, 'dest-solve').click();
    await key(page, 'paths-input-problem').fill('我想死，報告也寫不完');
    await next(page);
    await expect(page.locator('.crisis')).toBeVisible();
    await key(page, 'crisis-continue').click();
    await expect(key(page, 'paths-opt-some')).toBeVisible();
    await key(page, 'paths-back').click();
    await expect(key(page, 'paths-input-problem')).toHaveValue('我想死，報告也寫不完');
    // a two-field step is checked as well (the if-then plan of Wish to plan)
    await page.goBack();
    await key(page, 'paths-all').click();
    await key(page, 'dest-wish').click();
    await key(page, 'paths-input-wish').fill('每週運動兩次');
    await next(page);
    await key(page, 'paths-input-outcome').fill('精神比較好');
    await next(page);
    await key(page, 'paths-input-obstacle').fill('只想躺著');
    await next(page);
    await key(page, 'paths-pair-if').fill('又覺得不想活了');
    await key(page, 'paths-pair-then').fill('先喝水');
    await next(page);
    await expect(page.locator('.crisis')).toBeVisible();
    await key(page, 'crisis-continue').click();
    await expect(key(page, 'paths-summary')).toBeVisible();
    // the hold survives a reload (it is kept with its time)
    await page.reload();
    await key(page, 'paths-open').click();
    await key(page, 'paths-all').click();
    await expect(key(page, 'dest-lookback')).toBeDisabled();
  });

  test('next-step cards: the note, unlimited redraw, choosing face up, how it was picked, and the step leads to a path', async ({ page }) => {
    await openPaths(page);
    await key(page, 'paths-cards').click();
    await expect(key(page, 'card-note')).toHaveText('這些卡片是給自己想一想的提示，不是預測。');
    await expect(key(page, 'card-first')).toContainText('卡片不知道任何關於你的事');
    await key(page, 'card-deck').click();
    const seen = new Set();
    for (let i = 0; i < 8; i++) {
      const id = await key(page, 'card-face').getAttribute('data-card');
      await expect(key(page, 'card-note')).toBeVisible(); // the note stays with every card
      seen.add(id);
      await key(page, 'card-again').click();
      // drawing again never shows the same card twice in a row
      await expect(key(page, 'card-face')).not.toHaveAttribute('data-card', id);
    }
    expect(seen.size).toBeGreaterThan(2);
    await key(page, 'card-how').locator('summary').click();
    await expect(key(page, 'card-how')).toContainText('隨機抽的');
    await key(page, 'card-letgo').click();
    await key(page, 'card-faceup').click();
    await expect(key(page, 'card-grid').locator('li')).toHaveCount(18);
    await key(page, 'card-pick-seed').click();
    await expect(key(page, 'card-face')).toHaveAttribute('data-card', 'seed');
    await expect(key(page, 'card-face')).toContainText('有什麼小事，今天做五分鐘就算數？');
    await key(page, 'card-go').click();
    await expect(key(page, 'paths-opt-body')).toBeVisible(); // One small action has started
  });

  test('the card flip plays once, and not at all with reduced motion', async ({ page }) => {
    await openPaths(page);
    await key(page, 'paths-cards').click();
    await key(page, 'card-deck').click();
    await page.waitForFunction(() => document.querySelector('[data-key="card-face"]').classList.contains('pcard-flip'));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await key(page, 'card-again').click();
    await key(page, 'card-face').waitFor();
    await page.waitForTimeout(100);
    expect(await page.evaluate(() => document.querySelector('.paths').getAnimations({ subtree: true }).length)).toBe(0);
    expect(await key(page, 'card-face').getAttribute('class')).not.toContain('pcard-flip');
  });

  test('after a 換角度 summary: "想往下一步走？" opens the tools, and Back returns to the summary', async ({ page }) => {
    await page.clock.install({ time: DAY });
    await page.goto('/#lens');
    await key(page, 'lens-start').click();
    await enterConcern(page, '我一直擔心報告做不好', ['work']);
    await page.getByRole('button', { name: /比較三個角度/ }).click();
    await page.locator('.lens-card .btn').first().click();
    for (let i = 0; i < 5; i++) {
      if (await page.locator('.lens-summary').count()) break;
      if (await page.locator('.scale-11').count()) await key(page, 'scale-4').click();
      else await page.fill('#lens-answer', `回答 ${i + 1}`);
      await key(page, 'lens-next').click();
    }
    await expect(key(page, 'paths-after-open')).toContainText('想往下一步走？');
    await key(page, 'paths-after-open').click();
    await expect(key(page, 'want-act')).toBeVisible();
    await expect(page.locator('#tabs .tab')).toHaveCount(5); // not a new tab
    await key(page, 'paths-exit').click();
    await expect(page.locator('.lens-summary').first()).toBeVisible();
  });

  test('a saved next step is asked about once, half a day later', async ({ page }) => {
    await openPaths(page);
    await key(page, 'paths-all').click();
    await solveToDone(page);
    await key(page, 'paths-save').click();
    await key(page, 'paths-end').click();
    await expect(key(page, 'paths-check')).toHaveCount(0);
    await page.clock.setFixedTime(new Date(DAY.getTime() + 13 * 3600 * 1000));
    await page.reload();
    await key(page, 'paths-open').click();
    await expect(key(page, 'paths-check').locator('blockquote').first()).toHaveText('打開檔案，寫下三個標題');
    await key(page, 'paths-follow-notYet').click();
    await expect(key(page, 'paths-check')).toHaveCount(0);
    expect((await stored(page, 'paths'))[0].followUp.answer).toBe('notYet');
  });
});

test.describe('next-step tools in English', () => {
  test.use({ locale: 'en-US' });
  test('quiz reason, card note and a path read in English', async ({ page }) => {
    await openPaths(page);
    await key(page, 'want-act').click();
    await key(page, 'kind-wish').click();
    await expect(key(page, 'quiz-reason')).toHaveText('You picked "Do something" and "A wish or a goal".');
    await key(page, 'dest-wish').click();
    await expect(page.locator('.paths-step-q')).toHaveText('What is one wish that feels possible in the next few weeks?');
    await page.goBack();
    await key(page, 'paths-cards').click();
    await expect(key(page, 'card-note')).toHaveText('These cards are prompts for reflection, not prediction.');
  });
});
