import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';

const out = process.env.IYAGI_QA_OUTPUT;
assert(out); await mkdir(out, { recursive: true });
const server = createServer({ store: new RoomStore() });
await new Promise(done => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const proof = { origin, scope: 'Real local app and decoded video in synthetic Chrome; viewport/touch emulation, not devices or human listening', screens: [], motion: [], controls: [], errors: [] };
async function enter(page) {
  await page.goto(`${origin}/#solo`);
  await page.waitForFunction(() => document.querySelector('.solo-book-stage')?.dataset.shelfArt === 'true');
  await page.locator('[data-book="palace-draft-v4"]').click();
  await page.waitForFunction(() => document.querySelector('.solo-book-stage').dataset.stage === 'details');
  await page.locator('[data-action="watch-tokki-recap"]').click();
  await page.waitForFunction(() => document.querySelector('#palace-recap video').readyState >= 2);
}
try {
  for (const [width, height] of [[1180, 820], [820, 1180], [1366, 768]]) for (const scale of [100, 125]) {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 1300, reducedMotion: 'reduce' });
    await context.addInitScript(scale => localStorage.setItem('iyagi-reading-settings', JSON.stringify({ scale })), scale);
    const page = await context.newPage();
    page.on('pageerror', e => proof.errors.push(e.message));
    await enter(page);
    await page.locator('.recap-start').click();
    await page.waitForFunction(() => document.querySelector('#palace-recap video').currentTime > .3);
    await page.locator('.recap-controls [data-recap-control="play"]').click();
    await page.locator('.palace-recap-caption').waitFor({ state: 'visible' });
    const view = await page.evaluate(() => {
      const stage = document.querySelector('.palace-recap-entry').getBoundingClientRect();
      const elements = [...document.querySelectorAll('.recap-controls button, .recap-controls input, .book-back, [data-palace="recap-continue"]')].filter(e => e.getClientRects().length);
      return { width: innerWidth, height: innerHeight, stage: { x: stage.x, y: stage.y, width: stage.width, height: stage.height }, horizontal: document.documentElement.scrollWidth - innerWidth,
        controls: elements.map(e => { const r = e.getBoundingClientRect(); return { name: e.getAttribute('aria-label') || e.textContent.trim(), width: r.width, height: r.height, bottom: r.bottom, reachable: e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)) }; }), nativeControls: document.querySelector('#palace-recap video').controls };
    });
    assert.equal(view.stage.x, 0); assert.equal(view.stage.y, 0);
    assert.equal(view.stage.width, width); assert.equal(view.stage.height, height);
    assert(view.horizontal <= 1); assert.equal(view.nativeControls, false);
    assert(view.controls.every(c => c.width >= 48 && c.height >= 48 && c.bottom <= height && c.reachable), JSON.stringify(view));
    proof.screens.push({ scale, ...view });
    await page.screenshot({ path: `${out}/stage-${width}-${scale}.png` });
    if (width === 1180 && scale === 100) {
      const captions = page.locator('[data-recap-control="captions"]');
      await captions.click(); assert.equal(await captions.getAttribute('aria-pressed'), 'false');
      assert(await page.locator('.palace-recap-caption').isHidden());
      await captions.click(); assert.equal(await captions.getAttribute('aria-pressed'), 'true');
      await page.locator('[data-recap-control="mute"]').click();
      assert(await page.locator('#palace-recap video').evaluate(v => v.muted));
      await page.locator('[data-palace="recap-continue"]').focus(); await page.keyboard.press('Tab');
      assert(await page.locator('.book-back').evaluate(element => element === document.activeElement));
      await page.keyboard.press('Shift+Tab');
      assert(await page.locator('[data-palace="recap-continue"]').evaluate(element => element === document.activeElement));
      const before = await page.locator('#palace-recap video').evaluate(v => v.currentTime);
      await page.setViewportSize({ width: 820, height: 1180 });
      assert.equal(await page.locator('#palace-recap video').evaluate(v => v.currentTime), before);
      const seek = page.locator('.recap-controls input'); await seek.focus(); await seek.press('End');
      await page.waitForFunction(() => { const v = document.querySelector('#palace-recap video'); return v.currentTime >= v.duration - .1; });
      assert(await page.locator('.role-picker').isHidden(), 'ending the video does not choose a character');
      await page.locator('[data-palace="recap-continue"]').click();
      assert(await page.locator('.role-picker').isVisible());
      assert.equal(await page.locator('.palace-recap-entry').count(), 0);
      proof.controls.push('trusted play and pause; captions; mute; keyboard focus stays on visible controls; orientation keeps paused position; keyboard seek; explicit character selection');
    }
    await context.close();
  }
  for (const cancel of [false, true]) {
    const context = await browser.newContext({ viewport: { width: 1180, height: 820 }, reducedMotion: 'no-preference' });
    const page = await context.newPage(); page.on('pageerror', e => proof.errors.push(e.message));
    await page.goto(`${origin}/#solo`);
    await page.waitForFunction(() => document.querySelector('.solo-book-stage')?.dataset.shelfArt === 'true');
    await page.evaluate(() => {
      window.entryRevealSamples = [];
      const sample = () => {
        const stage = document.querySelector('.solo-book-stage');
        const recap = document.querySelector('.palace-recap-entry');
        if (stage?.dataset.stage === 'opening') window.entryRevealSamples.push({ phase: stage.dataset.stage, visibleRects: recap?.getClientRects().length || 0 });
        if (stage?.dataset.stage !== 'details') requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    });
    await page.locator('[data-book="palace-draft-v4"]').click();
    await page.locator('.book-entry-art').waitFor({ state: 'attached' });
    await page.waitForTimeout(1300);
    await page.screenshot({ path: `${out}/book-open-${cancel ? 'cancel' : 'enter'}.png` });
    if (cancel) {
      await page.locator('[data-action="cancel-book"]').click();
      assert(await page.locator('[data-book="palace-draft-v4"]').isVisible());
      await page.waitForTimeout(1800);
      assert(await page.locator('.palace-recap-entry').isHidden());
      assert.equal(await page.locator('.book-entry-art').count(), 0);
    } else {
      await page.waitForTimeout(380);
      await page.screenshot({ path: `${out}/book-enter.png` });
      await page.waitForFunction(() => document.querySelector('.solo-book-stage').dataset.stage === 'details');
      const samples = await page.evaluate(() => window.entryRevealSamples);
      assert(samples.length > 30, 'observe the whole animated opening');
      assert(samples.every(sample => sample.visibleRects === 0), 'the viewport video stage must stay hidden throughout book opening and approach');
      assert.equal(await page.locator('.book-entry-art').count(), 0);
      assert.equal(await page.locator('.palace-recap-entry').evaluate(e => e.getBoundingClientRect().width), 1180);
    }
    proof.motion.push({ cancel, passed: true }); await context.close();
  }
  assert.deepEqual(proof.errors, []); proof.result = 'pass';
} catch (error) { proof.result = 'fail'; proof.error = error.stack; process.exitCode = 1; console.error(error); }
finally { await writeFile(`${out}/evidence.json`, JSON.stringify(proof, null, 2)); await browser.close(); server.closeAllConnections(); await new Promise(done => server.close(done)); }
