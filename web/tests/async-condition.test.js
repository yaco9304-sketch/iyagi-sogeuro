import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { waitForAsyncCondition } from './wait-async-condition.mjs';

const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
test('browser waits for an async condition to resolve true; false never proves a checkpoint', { skip: !existsSync(chrome), timeout: 30000 }, async () => {
  const { chromium } = await import('playwright-core');
  const browser = await chromium.launch({ executablePath: chrome, headless: true });
  try {
    const page = await browser.newPage(); await page.goto('about:blank');
    await assert.rejects(waitForAsyncCondition(page, async () => false, null, { timeout: 150, polling: 20 }), /stayed false/);
    await assert.rejects(waitForAsyncCondition(page, async () => { await new Promise(r => setTimeout(r, 25)); return false; }, null, { timeout: 150, polling: 20 }), /stayed false/);
    await page.evaluate(() => { window.qaReady = false; setTimeout(() => { window.qaReady = true; }, 75); });
    assert.equal(await waitForAsyncCondition(page, async () => window.qaReady, null, { timeout: 1000, polling: 20 }), true);
  } finally { await browser.close(); }
});
