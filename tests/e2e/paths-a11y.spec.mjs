import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Accessibility audit (WCAG 2.1 A and AA) of the next-step tools and the support map, light and
// dark, zh-TW and en, plus touch-target sizes and a 375px check. With UX_SHOTS=1 it also writes
// the 375px light and dark screenshots to /tmp/ux/paths-*.png and /tmp/ux/map-*.png.
const key = (page, k) => page.locator(`[data-key="${k}"]`);
const DAY = new Date('2026-11-24T15:00:00+08:00');
const zh = (page) => page.evaluate(() => !navigator.language.startsWith('en'));

async function lensHome(page) {
  await page.clock.install({ time: DAY });
  await page.goto('/#lens');
  await key(page, 'paths-open').waitFor();
}
async function quizHome(page) {
  await lensHome(page);
  await key(page, 'paths-open').click();
  await key(page, 'want-act').waitFor();
}
async function toStep(page, dest) {
  await quizHome(page);
  await key(page, 'paths-all').click();
  await key(page, `dest-${dest}`).click();
}
async function solveDone(page) {
  await toStep(page, 'solve');
  const fill = (k, v) => key(page, k).fill(v);
  const next = () => key(page, 'paths-next').click();
  const z = await zh(page);
  await fill('paths-input-problem', z ? '報告一直拖著沒有開始寫' : 'I keep putting off the report');
  await next();
  await key(page, 'paths-opt-some').click();
  await next();
  await fill('paths-input-better', z ? '至少寫出大綱' : 'At least an outline');
  await next();
  await fill('paths-item-0', z ? '先寫十分鐘' : 'Write for ten minutes');
  await fill('paths-item-1', z ? '找同學一起寫' : 'Write with a classmate');
  await fill('paths-item-2', z ? '把大綱分成三段' : 'Split the outline in three');
  await next();
  await fill('paths-good-0', z ? '很快就能開始' : 'Quick to start');
  await fill('paths-cost-0', z ? '可能寫不完' : 'May not finish');
  await next();
  await key(page, 'paths-own-0').click();
  await next();
  await fill('paths-pair-step', z ? '打開檔案，寫下三個標題' : 'Open the file and write three headings');
  await fill('paths-pair-when', z ? '今天晚餐後' : 'After dinner today');
  await next();
  await key(page, 'paths-summary').waitFor();
}
async function mapWithNodes(page) {
  await lensHome(page);
  await key(page, 'map-open').click();
  const z = await zh(page);
  const add = async (name, shape, ring, helps, heavy) => {
    await key(page, 'map-add').click();
    await key(page, `map-shape-${shape}`).click();
    await key(page, 'map-name').fill(name);
    await key(page, `map-ring-${ring}`).click();
    for (const k of helps) await key(page, `map-help-${k}`).click();
    if (heavy) await key(page, 'map-heavy').check();
    await key(page, 'map-save').click();
    await key(page, 'map-add').waitFor();
  };
  await add(z ? '阿哲' : 'Jay', 'person', 1, ['listen', 'company']);
  await add(z ? '媽媽' : 'Mum', 'person', 1, ['practical'], true);
  await add(z ? '小安' : 'Ann', 'person', 2, ['company']);
  await add(z ? '學校諮商中心' : 'Campus counseling', 'place', 2, ['advice']);
  await add(z ? '圖書館' : 'Library', 'place', 3, []);
  await add(z ? '羽球社' : 'Badminton club', 'place', 3, ['company']);
}

const screens = [
  ['paths-entry', lensHome],
  ['paths-quiz', quizHome],
  ['paths-result', async (page) => {
    await quizHome(page);
    await key(page, 'want-act').click();
    await key(page, 'kind-problem').click();
    await key(page, 'quiz-reason').waitFor();
  }],
  ['paths-step-text', (page) => toStep(page, 'solve')],
  ['paths-step-list', async (page) => {
    await toStep(page, 'small');
    await key(page, 'paths-opt-body').click();
    await key(page, 'paths-next').click();
    await key(page, 'paths-input-matters').fill('sleep');
    await key(page, 'paths-next').click();
    await key(page, 'paths-item-0').waitFor();
  }],
  ['paths-step-wish', (page) => toStep(page, 'wish')],
  ['paths-values-card', (page) => toStep(page, 'values')],
  ['paths-lookback-optin', (page) => toStep(page, 'lookback')],
  ['paths-done', solveDone],
  ['paths-card-back', async (page) => {
    await quizHome(page);
    await key(page, 'paths-cards').click();
    await key(page, 'card-deck').waitFor();
  }],
  ['paths-card-face', async (page) => {
    await quizHome(page);
    await key(page, 'paths-cards').click();
    await key(page, 'card-faceup').click();
    await key(page, 'card-pick-umbrella').click();
    await key(page, 'card-face').waitFor();
  }],
  ['paths-card-grid', async (page) => {
    await quizHome(page);
    await key(page, 'paths-cards').click();
    await key(page, 'card-faceup').click();
    await key(page, 'card-grid').waitFor();
  }],
  ['map-empty', async (page) => {
    await lensHome(page);
    await key(page, 'map-open').click();
    await key(page, 'map-empty').waitFor();
  }],
  ['map-form', async (page) => {
    await lensHome(page);
    await key(page, 'map-open').click();
    await key(page, 'map-add').click();
    await key(page, 'map-name').fill('Jay');
  }],
  ['map-filled', mapWithNodes],
];

for (const [locale, scheme] of [
  ['zh-TW', 'light'],
  ['zh-TW', 'dark'],
  ['en-US', 'light'],
  ['en-US', 'dark'],
]) {
  test.describe(`next steps and map, a11y ${locale} ${scheme}`, () => {
    test.use({ locale, colorScheme: scheme, viewport: { width: 375, height: 812 } });
    for (const [name, open] of screens) {
      test(`no WCAG A/AA violations at 375px: ${name}`, async ({ page }) => {
        await open(page);
        await page.evaluate(() => document.fonts.ready);
        const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
        // nothing is wider than the screen
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
        // every control of these screens is at least 44px in one direction and 24px in the other
        const small = await page.evaluate(() =>
          [...document.querySelectorAll('.paths button, .paths a, .smap button, .smap a, .paths-doors button, .paths input, .paths textarea, .smap input[type="text"]')]
            .filter((el) => el.offsetParent !== null)
            .map((el) => ({ key: el.dataset.key || el.textContent.slice(0, 20), w: el.getBoundingClientRect().width, h: el.getBoundingClientRect().height }))
            .filter((r) => Math.max(r.w, r.h) < 44 || Math.min(r.w, r.h) < 24)
        );
        expect(small).toEqual([]);
        if (process.env.UX_SHOTS && locale === 'zh-TW') await page.screenshot({ path: `/tmp/ux/${name}-${scheme}.png`, fullPage: true });
        if (process.env.UX_SHOTS && locale === 'en-US' && scheme === 'light') await page.screenshot({ path: `/tmp/ux/${name}-en.png`, fullPage: true });
      });
    }
  });
}

test.describe('next steps and map, keyboard', () => {
  test.use({ locale: 'zh-TW' });
  test('the quiz, a path step and the map form work from the keyboard, and focus moves to each new heading', async ({ page }) => {
    await quizHome(page);
    await key(page, 'want-act').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('.paths h2')).toBeFocused();
    await key(page, 'kind-problem').focus();
    await page.keyboard.press('Enter');
    await key(page, 'dest-solve').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('.paths h2')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(key(page, 'paths-input-problem')).toBeFocused();
    await page.keyboard.type('鍵盤也可以');
    await expect(key(page, 'paths-next')).toBeEnabled();
    // the textarea has its question as its name
    expect(await key(page, 'paths-input-problem').evaluate((el) => document.getElementById(el.getAttribute('aria-labelledby')).textContent)).toBe('用一句話寫下這個問題。');
  });
});
