import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';

const before = process.env.IYAGI_ZOOM_BASELINE === '1';
const out = process.env.IYAGI_QA_OUTPUT;
assert(out); await mkdir(out, { recursive: true });
const works = before ? ['happy-prince-v1'] : ['palace-draft-v4', 'honggildong-v3', 'happy-prince-v1', 'everlasting-shirt-v1', 'emperor-clothes-v1'];
const sizes = before ? [[1366, 768]] : [[1952, 1002], [1366, 768], [1180, 820], [1024, 768], [768, 1024]];
const server = createServer({ store: new RoomStore() });
await new Promise(done => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const proof = { scope: 'Actual book opening animation paused just before completion; Chrome viewport/touch emulation, not a native device', before, cases: [], errors: [] };
try {
  for (const [width, height] of sizes) for (const work of works) {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: true, reducedMotion: 'no-preference' });
    const p = await context.newPage(); p.on('pageerror', e => proof.errors.push(e.message));
    await p.goto(origin + '/#solo'); await p.evaluate(() => document.fonts.ready);
    await p.waitForFunction(() => document.querySelector('.solo-book-stage')?.dataset.shelfArt === 'true');
    await p.locator(`[data-book="${work}"]`).click();
    await p.locator('.book-entry-art').waitFor({ state: 'attached' });
    const geometry = await p.evaluate(async () => {
      const stage = document.querySelector('.solo-book-stage'), art = stage.querySelector('.book-entry-art');
      window.zoomAnimations = stage.getAnimations({ subtree: true });
      for (const animation of window.zoomAnimations) {
        const timing = animation.effect.getTiming();
        animation.pause(); animation.currentTime = timing.delay + timing.duration - .01;
      }
      await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
      const r = art.getBoundingClientRect();
      return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height,
        coverage: Math.min(r.width / innerWidth, r.height / innerHeight),
        nextPageHidden: document.querySelector('.solo-book-details').getClientRects().length === 0 };
    });
    proof.cases.push({ viewport: { width, height }, work, ...geometry });
    assert(geometry.nextPageHidden, 'next screen stays hidden while entering the book');
    if (before) assert(geometry.coverage > 1.04, 'reproduce unnecessary zoom beyond viewport coverage');
    else {
      assert(geometry.coverage >= .998 && geometry.coverage <= 1.008, `${work} ${width}x${height}: excess zoom ${JSON.stringify(geometry)}`);
      assert(geometry.left <= 2 && geometry.top <= 2 && geometry.right >= width - 2 && geometry.bottom >= height - 2,
        `${work} must cover the viewport and stay centered: ${JSON.stringify(geometry)}`);
    }
    if (work === 'happy-prince-v1' && width === 1366) await p.screenshot({ path: `${out}/zoom-end.png` });
    await p.evaluate(() => window.zoomAnimations.forEach(a => a.finish()));
    await p.waitForFunction(() => document.querySelector('.solo-book-stage')?.dataset.stage === 'details');
    assert.equal(await p.locator('.book-entry-art').count(), 0);
    await context.close();
  }
  assert.deepEqual(proof.errors, []); proof.result = 'pass';
} catch (error) { proof.result = 'fail'; proof.error = error.stack; process.exitCode = 1; console.error(error); }
finally {
  await writeFile(`${out}/verification.json`, JSON.stringify(proof, null, 2) + '\n');
  await browser.close(); server.closeAllConnections(); await new Promise(done => server.close(done));
}
console.log(JSON.stringify({ result: proof.result, cases: proof.cases.length, coverage: proof.cases.map(c => c.coverage) }));
