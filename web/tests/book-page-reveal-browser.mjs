import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';

const out = process.env.IYAGI_QA_OUTPUT;
assert(out); await mkdir(out, { recursive: true });
const candidate = process.env.IYAGI_PAGE_REVEAL_CANDIDATE;
const files = ['book-selection.js', 'story-app.js', 'book-bindings.css', 'study-entry.css'];
const works = ['palace-draft-v4', 'honggildong-v3', 'happy-prince-v1', 'everlasting-shirt-v1', 'emperor-clothes-v1'];
const server = createServer({ store: new RoomStore() });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const proof = { origin, candidate: candidate || null, scope: 'System Chrome viewport/touch emulation; no actual Pad, Safari or student observation', cases: [], errors: [], writes: [] };
try {
  const configs = [
    { width: 1180, height: 820, scale: 100, reduce: false },
    { width: 820, height: 1180, scale: 100, reduce: false },
    { width: 1366, height: 768, scale: 100, reduce: false },
    { width: 944, height: 731, scale: 100, reduce: false },
    { width: 820, height: 1180, scale: 125, reduce: true },
    { width: 944, height: 731, scale: 125, reduce: true },
    { width: 1366, height: 768, scale: 125, reduce: true },
    { width: 390, height: 844, scale: 125, reduce: true }
  ];
  for (const config of configs) for (const id of works) {
    const context = await browser.newContext({ viewport: { width: config.width, height: config.height }, hasTouch: true, reducedMotion: config.reduce ? 'reduce' : 'no-preference' });
    await context.addInitScript(scale => localStorage.setItem('iyagi-reading-settings', JSON.stringify({ scale })), config.scale);
    const page = await context.newPage(); page.setDefaultTimeout(15000);
    if (candidate) await page.route('**/*', async route => {
      const path = new URL(route.request().url()).pathname;
      const file = path === '/' ? 'index.html' : basename(path);
      if (!files.includes(file)) return route.continue();
      await route.fulfill({ contentType: file.endsWith('.js') ? 'text/javascript' : file.endsWith('.css') ? 'text/css' : 'text/html', body: await readFile(join(candidate, file)) });
    });
    page.on('pageerror', error => proof.errors.push(error.message));
    page.on('request', request => { if (!['GET', 'HEAD'].includes(request.method())) proof.writes.push(request.url()); });
    await page.goto(`${origin}/#solo`);
    await page.waitForFunction(() => document.querySelector('.solo-book-stage')?.dataset.shelfArt === 'true');
    await page.evaluate(() => {
      window.pageReveal = { frames: 0, earlyNextPage: 0, largestPictureRatio: 0, pageFilledViewport: false };
      const sample = () => {
        const stage = document.querySelector('.solo-book-stage');
        if (stage?.dataset.stage === 'opening') {
          const proof = window.pageReveal;
          proof.frames++;
          proof.earlyNextPage += document.querySelector('.solo-book-details').getClientRects().length ? 1 : 0;
          const art = stage.querySelector('.book-entry-art');
          if (art) {
            proof.largestPictureRatio = Math.max(proof.largestPictureRatio, art.offsetWidth / art.parentElement.clientWidth);
            const box = art.getBoundingClientRect();
            proof.pageFilledViewport ||= box.left <= 0 && box.top <= 0 && box.right >= innerWidth && box.bottom >= innerHeight;
          }
        }
        if (stage?.dataset.stage !== 'details') requestAnimationFrame(sample);
      }; requestAnimationFrame(sample);
    });
    await page.locator(`[data-book="${id}"]`).click();
    if (!config.reduce) {
      await page.locator('.book-entry-art').waitFor({ state: 'attached' });
      assert.equal(await page.locator('.book-opening-wash').evaluate(e => getComputedStyle(e).backgroundColor), 'rgb(250, 248, 243)');
      if (id === works[0]) await page.locator('.book-entry-art video').evaluate(v => window.entryVideo = v);
      await page.waitForTimeout(1550);
      if (config.width === 1180) {
        await page.screenshot({ path: `${out}/${id}-open.png` });
        await page.waitForTimeout(750);
        await page.screenshot({ path: `${out}/${id}-approach.png` });
      }
    }
    await page.waitForFunction(() => document.querySelector('.solo-book-stage')?.dataset.stage === 'details');
    const samples = await page.evaluate(() => window.pageReveal);
    if (!config.reduce) {
      assert(samples.frames > 30 && samples.earlyNextPage === 0, JSON.stringify(samples));
      assert(samples.largestPictureRatio > 1.95 && samples.largestPictureRatio < 2.05, 'The scene fills both facing pages');
      assert(samples.pageFilledViewport, 'The spread fills the viewport before revealing the next scene');
      if (id === works[0]) assert(await page.locator('#palace-recap video').evaluate(v => v === window.entryVideo && v.paused && v.currentTime === 0), 'The same paused video returns to the full-screen player');
    }
    const back = page.locator('.book-back:visible');
    assert(await back.isVisible());
    const backBox = await back.boundingBox();
    assert(backBox.width >= 48 && backBox.height >= 48, JSON.stringify(backBox));
    assert(await back.evaluate(element => { const b = element.getBoundingClientRect(); return element.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)); }));
    assert.equal(await page.locator('.chapter-nav a[href="#"]:visible').count(), 0);
    if (id === works[0]) {
      const header = await page.locator('.palace-recap-entry .dialog-header').boundingBox();
      assert(header.x >= backBox.x + backBox.width || header.y >= backBox.y + backBox.height || header.x + header.width <= backBox.x, 'Recap heading and back button do not overlap');
      await page.locator('[data-palace="recap-continue"]').click();
    }
    assert(await page.locator('#solo-role-dialog').evaluate(e => e.matches(':modal')));
    assert(await page.locator('.role-picker').isVisible());
    assert.equal(await page.locator('.role-picker input[name="role"]').count(), 4);
    let maxDialogOverflow = 0;
    for (const value of await page.locator('.role-picker input').evaluateAll(elements => elements.map(e => e.value))) {
      const input = page.locator(`.role-picker input[value="${value}"]`);
      await input.focus(); await input.check();
      assert(await input.evaluate(e => e === document.activeElement), 'Changing roles preserves keyboard focus in the modal');
      const overflow = await page.locator('#solo-role-dialog').evaluate(e => e.scrollHeight - e.clientHeight);
      maxDialogOverflow = Math.max(maxDialogOverflow, overflow);
      if (config.width >= 700) assert(overflow <= 1, `${id}/${value}: modal scrolls ${overflow}px at ${config.width}x${config.height}/${config.scale}%`);
    }
    if (config.width >= 700) assert(await page.locator('#experience').evaluate(e => e.scrollHeight <= e.clientHeight + 1), 'The background page does not scroll');
    await page.locator('#solo-role-dialog .book-back').focus();
    await page.keyboard.press('Shift+Tab');
    assert(await page.locator('#solo-role-dialog').evaluate(e => e.contains(document.activeElement) || document.activeElement === document.body), 'Focus cannot reach background controls; native browser chrome remains available');
    await page.locator('#solo-role-dialog .book-back').focus();
    await page.keyboard.press('Tab');
    assert(await page.locator('#solo-role-dialog').evaluate(e => e.contains(document.activeElement)), 'Tab enters the modal role controls');
    if (config.width === 1180 || config.width === 944 || config.width === 390) {
      await page.locator('.portrait-stamp').evaluateAll(async elements => {
        await Promise.all(elements.map(element => {
          const source = getComputedStyle(element).backgroundImage.match(/url\(["']?(.*?)["']?\)/)?.[1];
          if (!source) return;
          const image = new Image(); image.src = source; return image.decode().catch(() => {});
        }));
      });
      await page.screenshot({ path: `${out}/${id}-roles-${config.width}.png` });
    }
    if (config.width === 944 && !config.reduce) {
      const selected = await page.locator('.role-picker input:checked').inputValue();
      await page.setViewportSize({ width: 820, height: 1180 });
      assert(await page.locator('#solo-role-dialog').evaluate(e => e.matches(':modal')));
      assert.equal(await page.locator('.role-picker input:checked').inputValue(), selected);
    }
    const backSpot = await page.locator('#solo-role-dialog .book-back').boundingBox();
    let closedBy = 'button';
    if (config.width === 944 && !config.reduce) { await page.keyboard.press('Escape'); closedBy = 'Escape'; }
    else if (config.width === 1180) { await page.mouse.click(5, 5); closedBy = 'backdrop'; }
    else await page.locator('#solo-role-dialog .book-back').click();
    assert.equal(await page.locator('#solo-role-dialog[open]').count(), 0);
    assert(await page.locator(`[data-book="${id}"]`).evaluate(e => e === document.activeElement), 'Closing returns focus to the selected work');
    await page.locator('.chapter-nav a[href="#"]').click();
    assert.equal(new URL(page.url()).hash, '#solo', 'a repeated tap on the back control stays on the shelf');
    assert.equal(await page.locator('.solo-book-stage').getAttribute('data-stage'), 'pick');
    assert(await page.locator(`[data-book="${id}"]`).isVisible());
    assert.equal(await page.locator('.book-entry-art').count(), 0);
    await page.locator('.tools-launcher').click();
    await page.locator('#tools-dialog a[href="#"]').click();
    await page.waitForFunction(() => document.querySelector('.landing')?.hidden === false);
    assert.equal(await page.locator('#tools-dialog[open]').count(), 0);
    assert.equal(await page.evaluate(() => localStorage.getItem('iyagi-attempts-v1')), null);
    proof.cases.push({ id, ...config, ...samples, backBox, maxDialogOverflow, closedBy, backStayedOnShelf: true, menuHomeWorks: true });
    await context.close();
  }
  assert.deepEqual(proof.errors, []); assert.deepEqual(proof.writes, []); proof.result = 'pass';
} catch (error) { proof.result = 'fail'; proof.error = error.stack; process.exitCode = 1; console.error(error); }
finally { await writeFile(`${out}/evidence.json`, JSON.stringify(proof, null, 2)); await browser.close(); server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
