import { test, expect } from '@playwright/test';
import { fakeMic, record, storedEntries, todayMore, checkin } from './helpers.mjs';

test.use({ locale: 'en-US', timezoneId: 'America/New_York', launchOptions: fakeMic('speech.wav') });

test('records, analyzes, and saves an entry with a check-in', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/');
  await record(page);
  await expect(page.locator('.result-head')).toBeVisible();
  await expect(page.locator('.rows .row')).toHaveCount(5);
  await expect(page.locator('main')).not.toContainText('null');

  // keyboard on the mood scale
  await page.focus('[data-key="mood-4"]');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('[data-key="mood-5"]')).toBeFocused();
  await expect(page.locator('[data-key="mood-5"]')).toHaveAttribute('aria-checked', 'true');

  await page.fill('#note', '=SUM(1)');
  await page.click('[data-key="save"]');
  await todayMore(page);
  await expect(page.locator('.rec-btn')).toBeVisible();

  const entries = await storedEntries(page);
  expect(entries).toHaveLength(1);
  const e = entries[0];
  expect(e.features.ok).toBe(true);
  expect(e.mood).toBe(5);
  expect(e.featureVersion).toBe(2);
  expect(e.features.f0MedianHz).toBeGreaterThan(70);
  expect(e.capture.mimeType).toContain('audio/');
  expect(errors).toEqual([]);
});

test('entry detail opens as a dialog, plays audio, and closes with Escape', async ({ page }) => {
  await page.goto('/');
  await record(page);
  await page.click('[data-key="save"]');
  await page.goto('/#journal');
  await page.locator('.tile').first().focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#sheet [role="dialog"]')).toBeVisible();
  await expect(page.locator('#main')).toHaveAttribute('inert', '');
  await expect(page.locator('#sheet audio')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(page.locator('#sheet')).toBeHidden();
  await expect(page.locator('.tile').first()).toBeFocused();
});

test('CSV export escapes formula-like notes', async ({ page }) => {
  await page.goto('/');
  await record(page);
  await page.fill('#note', '=HYPERLINK("x")');
  await page.click('[data-key="save"]');
  await page.goto('/#about');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  const file = await (await download).path();
  const { readFileSync } = await import('node:fs');
  const row = readFileSync(file, 'utf8').replace(/^﻿/, '').split('\n')[1];
  expect(row).toContain(`"'=HYPERLINK(""x"")"`);
});

test('a note with risk language is kept, and help is shown', async ({ page }) => {
  await page.goto('/');
  await record(page);
  await page.fill('#note', 'I want to die');
  await page.click('[data-key="save"]');
  await expect(page.locator('#sheet a[href="tel:988"]')).toBeVisible();
  const entries = await storedEntries(page);
  expect(entries).toHaveLength(1);
  expect(entries[0].note).toBe('I want to die');
});

test('before there is a usual range, the first result leads with the check-in and folds the numbers', async ({ page }) => {
  await page.goto('/');
  await record(page);
  await expect(page.locator('.result-head')).toBeVisible();
  await expect(page.locator('.result-numbers')).not.toHaveAttribute('open', '');
  await expect(page.locator('[data-key="save"]')).toBeInViewport();
  await page.locator('[data-key="result-numbers"]').click();
  await expect(page.locator('.rows .row').first()).toBeVisible();
  // picking a mood keeps the numbers open
  await checkin(page);
  await page.locator('[data-key="mood-3"]').click();
  await expect(page.locator('.rows .row').first()).toBeVisible();
});

test('speaking without on-device recognition: the voice door leads, and one typed line opens the other two', async ({ page }) => {
  await page.goto('/');
  await todayMore(page);
  await page.locator('[data-key="area-body"]').click();
  await record(page);
  await expect(page.locator('.result-head')).toBeVisible();
  // no words were made from the audio, and the screen says so
  await expect(page.locator('#note')).toHaveValue('');
  await expect(page.locator('[data-key="note-how"]')).toContainText('cannot turn speech into text on the device');
  await expect(page.locator('[data-key="doors"] .door').first()).toHaveAttribute('data-key', 'door-voice');
  await expect(page.locator('[data-key="door-lens"]')).toHaveAttribute('aria-disabled', 'true');
  await expect(page.locator('[data-key="door-clues"]')).toHaveAttribute('aria-disabled', 'true');
  // a locked door still answers a tap, by saying what it needs
  await page.locator('[data-key="door-clues"]').dispatchEvent('click');
  await expect(page.locator('.toast')).toContainText('Write a line first');
  await page.locator('#note').fill('I should sleep earlier');
  await expect(page.locator('[data-key="door-lens"]')).not.toHaveAttribute('aria-disabled', 'true');
  await page.locator('[data-key="door-clues"]').click();
  await expect(page.locator('[data-key="clues-list"]')).toContainText('should');
  await page.keyboard.press('Escape');
  await page.click('[data-key="save"]');
  await todayMore(page);
  await expect(page.locator('[data-key="nine-grid"]')).toBeVisible();
  const [e] = await storedEntries(page);
  expect(e.features.ok).toBe(true);
  expect(e).toMatchObject({ note: 'I should sleep earlier', topic: 'body' });
  expect(e.noteSource).toBeUndefined();
  expect(e.silent).toBeUndefined();
});

test('speech becomes words only through on-device recognition, and is tagged as spoken', async ({ page }) => {
  // a stand-in for a browser that can recognise speech locally
  await page.addInitScript(() => {
    window.__sr = { local: null, started: 0 };
    window.SpeechRecognition = class {
      static async available(opts) {
        window.__sr.asked = opts;
        return 'available';
      }
      start() {
        window.__sr.started++;
        window.__sr.local = this.processLocally;
        setTimeout(() => this.onresult && this.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: 'I should call my sister' }], { isFinal: true })] }), 300);
      }
      stop() {
        setTimeout(() => this.onend && this.onend(), 50);
      }
      abort() {}
    };
  });
  // on-device speech is opt-in, from About
  await page.goto('/#about');
  await page.check('[data-key="local-speech"]');
  // wait until the choice is stored before leaving
  await expect.poll(() => page.evaluate(() => new Promise((res) => {
    const r = indexedDB.open('murmur');
    r.onsuccess = () => {
      try {
        const g = r.result.transaction('settings').objectStore('settings').get('localSpeech');
        g.onsuccess = () => res(JSON.stringify(g.result || null));
        g.onerror = () => res('');
      } catch (_) { res(''); }
    };
    r.onerror = () => res('');
  }))).toContain('true');
  await page.goto('/');
  // the browser is asked only once the person reaches for the microphone
  await expect(page.locator('[data-key="mic-label"]')).not.toContainText('on this device');
  await page.dispatchEvent('.composer-mic', 'pointerdown');
  await todayMore(page);
  await expect(page.locator('[data-key="mic-label"]')).toContainText('on this device');
  await record(page);
  await expect(page.locator('#note')).toHaveValue('I should call my sister');
  await expect(page.locator('[data-key="note-how"]')).toContainText('made from your voice on this device');
  const sr = await page.evaluate(() => window.__sr);
  expect(sr.asked).toMatchObject({ processLocally: true });
  expect(sr.local).toBe(true);
  // with words, all three doors are open at once
  await expect(page.locator('[data-key="doors"] .door')).toHaveCount(3);
  await expect(page.locator('[data-key="door-lens"]')).not.toHaveAttribute('aria-disabled', 'true');
  await page.click('[data-key="save"]');
  await todayMore(page);
  await expect(page.locator('[data-key="nine-grid"]')).toBeVisible();
  const [e] = await storedEntries(page);
  expect(e).toMatchObject({ note: 'I should call my sister', noteSource: 'speech' });
});

test('a browser that would have to download a speech model is treated as having none', async ({ page }) => {
  await page.addInitScript(() => {
    window.__started = 0;
    window.SpeechRecognition = class {
      static async available() {
        return 'downloadable';
      }
      start() {
        window.__started++;
      }
      stop() {}
      abort() {}
    };
  });
  await page.goto('/');
  await record(page);
  await expect(page.locator('#note')).toHaveValue('');
  expect(await page.evaluate(() => window.__started)).toBe(0);
});
