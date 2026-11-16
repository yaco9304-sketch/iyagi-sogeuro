import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { ensembleWorks } from '../dist/ensemble-content.js';

const out = process.env.IYAGI_QA_OUTPUT; assert(out); await mkdir(out, { recursive: true });
const store = new RoomStore(), server = createServer({ store });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const checks = [], errors = [];
try {
  const viewports = [[1024,768],[768,1024],[1366,768],[390,844],[320,568]];
  for (const [i, [width, height]] of viewports.entries()) {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
    const page = await context.newPage(); page.on('pageerror', error => errors.push(error.message));
    page.on('dialog', dialog => dialog.accept());
    let loseCreate = i === 0; const requests = []; let reads = 0;
    page.on('request', request => { if (/\/api\/classes\/\d{6}$/.test(request.url()) && request.method() === 'GET') reads++; });
    await page.route('**/api/classes', async route => {
      if (route.request().method() !== 'POST') return route.continue();
      requests.push(route.request().postDataJSON());
      if (loseCreate) { loseCreate = false; await route.fetch(); await route.abort(); }
      else await route.continue();
    });
    await page.goto(base + '/#solo');
    if (i > 0) {
      await page.getByRole('button', { name: '설정', exact: true }).click();
      await page.locator('#text-size').fill('125');
      if (i === 2) await page.locator('#reading-background').selectOption('contrast');
      await page.keyboard.press('Escape');
    }
    await page.getByRole('button', { name: '도구모음', exact: true }).click();
    const entry = page.locator('#tools-dialog [data-open-teacher]');
    const position = await entry.boundingBox(), tabs = await page.locator('#tools-dialog .tools-nav').boundingBox();
    assert(position.y + position.height <= tabs.y);
    await entry.click(); const panel = page.locator('#teacher-dialog');
    assert(await panel.isVisible()); assert.equal(context.pages().length, 1); assert.equal(new URL(page.url()).hash, '#solo');
    assert.equal(await panel.locator('iframe').count(), 0);
    assert.equal(await panel.locator('select[name=episode] option').count(), 5);
    const work = Object.keys(ensembleWorks)[i];
    await panel.locator('select[name=episode]').selectOption(work);
    await panel.locator('input[name=groups]').fill('1');
    await page.keyboard.press('Escape'); assert(await entry.evaluate(e => e === document.activeElement));
    await entry.click(); assert.equal(await panel.locator('select[name=episode]').inputValue(), work);
    await page.screenshot({ path: `${out}/welcome-${width}.png` });
    await panel.locator('#create button').click();
    if (i === 0) {
      await panel.locator('[data-do=teacher-retry]').waitFor();
      assert.equal(Object.keys(store.classrooms).length, 1);
      await panel.locator('[data-do=teacher-retry]').click();
      await panel.locator('.code').waitFor();
      assert.equal(requests.length, 2); assert.equal(requests[0].requestId, requests[1].requestId);
      assert.equal(Object.keys(store.classrooms).length, 1);
    }
    await panel.locator('.code').waitFor(); const code = await panel.locator('.code').innerText();
    assert.equal(await panel.locator('.teacher-session h1').innerText(), ensembleWorks[work].title);
    assert.equal(await panel.locator('.teacher-group').count(), 1);
    await page.waitForFunction(() => document.querySelector('#teacher-dialog .teacher-group'));
    await page.screenshot({ path: `${out}/class-${width}.png`, fullPage: true });
    const overflow = await panel.evaluate(e => ({ width: e.scrollWidth - e.clientWidth, right: e.getBoundingClientRect().right, bottom: e.getBoundingClientRect().bottom }));
    assert(overflow.width <= 1 && overflow.right <= width + 1 && overflow.bottom <= height + 1);
    await panel.locator('.teacher-return').click(); const stoppedAt = reads;
    await page.waitForTimeout(1800); assert.equal(reads, stoppedAt, 'closed dashboard stops polling');
    assert(await entry.evaluate(e => e === document.activeElement));
    await page.keyboard.press('Escape');
    assert.equal(new URL(page.url()).hash, '#solo');
    await page.reload(); await page.getByRole('button', { name: '도구모음', exact: true }).click();
    await page.locator('#tools-dialog [data-open-teacher]').click();
    await panel.locator('.code').waitFor(); assert.equal(await panel.locator('.code').innerText(), code);
    checks.push({ width, height, work, sameTab: true, nativeDialog: true, resumeAfterReload: true, closeStopsPolling: true, lostCreateResponse: i === 0 });
    await context.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await writeFile(`${out}/results.json`, JSON.stringify({ checks, errors, scope: 'Chrome viewport emulation; no physical devices or student observation' }, null, 2));
  await browser.close(); server.closeAllConnections(); await new Promise(resolve => server.close(resolve));
}
console.log(JSON.stringify({ passed: true, checks: checks.length }));
