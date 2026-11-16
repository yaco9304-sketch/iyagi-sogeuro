import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createServer } from '../server.js';

const output = process.env.IYAGI_QA_OUTPUT || fileURLToPath(new URL('../../output/development/ui-renewal-2026-11-16/tools/', import.meta.url));
await mkdir(output, { recursive: true });
const server = createServer();
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const errors = [], results = [];
try {
  for (const [width, height] of [[1366,768], [1024,768], [768,1024], [390,844], [320,568]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    const opener = page.locator('[data-dialog="tools-dialog"]');
    const dialog = page.locator('#tools-dialog');
    await opener.click();
    await page.evaluate(() => document.fonts.ready);
    const closedFit = await dialog.locator('.dialog-body').evaluate(el => el.scrollHeight <= el.clientHeight + 1);
    if (height >= 640) assert(closedFit, `collapsed menu fits ${width}×${height}`);
    await page.screenshot({ path: `${output}/menu-${width}.png` });
    for (const scale of [1, 2]) {
      await page.evaluate(scale => document.documentElement.style.setProperty('--read-scale', scale), scale);
      for (const [panel,label] of [['reading','등장인물'], ['reading','원작과 출처'], ['activity','사건 기록'], ['help','사용 방법'], ['help','연결이 끊겼을 때'], ['help','내 글은 어디에 남나요?']]) {
        await dialog.locator(`[data-tool-panel="${panel}"]`).click();
        const summary = dialog.getByText(label, {exact:true});
        await summary.focus();
        await page.keyboard.press('Enter');
        assert(await summary.evaluate(el => el.parentElement.open), `${width}/${scale}/${label} opens by keyboard`);
        const layout = await dialog.evaluate(el => {
          const box = el.getBoundingClientRect();
          const footer = el.querySelector('.tools-footer').getBoundingClientRect();
          const body = el.querySelector('.dialog-body');
          return { right: box.right, bottom: box.bottom, left: box.left, footerBottom: footer.bottom, overflow: body.scrollWidth - body.clientWidth };
        });
        assert(layout.left >= 0 && layout.right <= width && layout.bottom <= height && layout.footerBottom <= height);
        assert(layout.overflow <= 1, `no horizontal overflow ${width}/${scale}/${label}`);
        await summary.focus();
        await page.keyboard.press('Enter');
      }
    }
    await dialog.getByRole('button', { name: '닫고 계속하기' }).click();
    assert(!await dialog.evaluate(el => el.open));
    assert(await opener.evaluate(el => el === document.activeElement));
    await opener.click();
    await page.keyboard.press('Escape');
    assert(await opener.evaluate(el => el === document.activeElement));
    results.push({ width, height, collapsedFit: closedFit, keyboardAndScale: [1,2], focusReturn: true });
    await page.close();
  }
  assert.deepEqual(errors, []);
  await writeFile(`${output}/results.json`, JSON.stringify({ results, errors, actualDevice: false }, null, 2));
  console.log('Tools menu: five viewports, six sections, 1×/2× text, keyboard, close and focus passed.');
} finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
