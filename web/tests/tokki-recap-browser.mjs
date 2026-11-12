import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';

const out = process.env.IYAGI_QA_OUTPUT;
assert(out); await mkdir(out, { recursive: true });
const server = createServer({ store: new RoomStore() });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });
const errors = [], writes = [], layouts = [];
const fixture = process.env.IYAGI_RECAP_FIXTURE;
if (fixture) {
  await page.route('**/assets/video/tokki-recap-v2.mp4', route => route.fulfill({ path: fixture, contentType: 'video/mp4' }));
  await page.route('**/assets/video/tokki-recap-v2.ko.vtt', route => route.fulfill({ path: '../output/assets/tokki-recap-kling-2026-11-05/tokki-recap-v1.ko-r2.vtt', contentType: 'text/vtt' }));
}
page.on('pageerror', e => errors.push(e.message));
page.on('request', r => { if (!['GET', 'HEAD'].includes(r.method())) writes.push(r.url()); });
const click = id => page.locator(`[data-palace="${id}"]`).click();
const video = () => page.locator('#palace-recap video');
async function frame(name) {
  await page.locator('#palace-recap').evaluate(d => Promise.all(d.getAnimations().map(a => a.finished)));
  const m = await page.locator('#palace-recap').evaluate(d => ({ width: innerWidth, horizontal: Math.max(document.documentElement.scrollWidth - innerWidth, d.scrollWidth - d.clientWidth), open: d.open }));
  assert(m.open); assert(m.horizontal <= 1); layouts.push({ name, ...m });
  await page.screenshot({ path: `${out}/${name}.png` });
}
try {
  await page.goto(`${origin}/#tokki-experience`);
  assert.equal(await video().evaluate(v => v.currentSrc), '', 'cover does not download the video');
  await click('watch-recap');
  await page.waitForFunction(() => document.querySelector('#palace-recap video').readyState >= 2);
  await page.waitForFunction(() => document.querySelector('#palace-recap video').textTracks[0]?.cues?.length > 0);
  assert.equal(await video().evaluate(v => v.textTracks[0].mode), 'hidden');
  assert(await page.locator('[data-recap-error]').isHidden(), 'successful playback has no error notice');
  const metadata = await video().evaluate(v => ({ duration: v.duration, width: v.videoWidth, height: v.videoHeight, cues: v.textTracks[0].cues.length }));
  assert(metadata.duration > (fixture ? 5 : 20)); assert(Math.abs(metadata.width / metadata.height - 16 / 9) < .02);
  await video().evaluate(v => v.play());
  await page.waitForFunction(() => document.querySelector('#palace-recap video').currentTime > .2);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('#palace-recap').open && document.querySelector('#palace-recap video').paused);
  assert(await page.locator('[data-palace="watch-recap"]').evaluate(e => e === document.activeElement));
  await click('watch-recap');
  await video().evaluate(v => { v.currentTime = Math.min(8, v.duration / 2); });
  await page.locator('.palace-recap-caption').waitFor({ state: 'visible' });
  assert((await page.locator('.palace-recap-caption').innerText()).includes('용왕'));
  assert.equal(await page.locator('.palace-caption-toggle').count(), 0);
  assert.equal(await page.locator('#palace-recap .palace-kicker').count(), 0);
  await video().evaluate(v => v.requestFullscreen());
  await page.waitForFunction(() => document.querySelector('#palace-recap video').textTracks[0].mode === 'showing');
  assert(await page.locator('.palace-recap-caption').isHidden());
  await page.evaluate(() => document.exitFullscreen());
  await page.locator('.palace-recap-caption').waitFor({ state: 'visible' });
  await frame('recap-desktop');
  for (const width of [820, 390, 320]) { await page.setViewportSize({ width, height: 844 }); await frame(`recap-${width}`); }
  await page.evaluate(() => { document.documentElement.style.setProperty('--read-scale', '2'); document.documentElement.dataset.contrast = 'contrast'; });
  await frame('recap-320-accessible');
  await page.evaluate(() => { document.documentElement.style.removeProperty('--read-scale'); delete document.documentElement.dataset.contrast; });
  await click('recap-continue');
  await page.locator('.palace-sheet[data-palace-page="opening"]').waitFor();
  assert((await page.locator('.palace-scene-art img').getAttribute('src')).includes('rabbit-ride-v2'));
  await click('opening-next'); await click('enter');
  await page.locator('[value="help"]').check(); await click('commit');
  await page.locator('[value="search"]').check(); await click('commit');
  await click('original');
  await click('original-next'); await click('original-next');
  assert((await page.locator('.palace-scene-art img').getAttribute('src')).includes('shore-separation'));
  await click('original-next'); await click('original-next'); await page.locator('#palace-reflection').fill('토끼와 자라는 같은 약속을 다르게 받아들였을 것 같다.');
  await page.reload();
  // N1: the saved activity is offered first; a new start opens the cover.
  await page.locator('[data-record-action="start-new"]').click();
  await click('watch-recap');
  await page.waitForFunction(() => document.querySelector('#palace-recap video').readyState >= 2);
  await video().evaluate(v => { window.testRecapVideo = v; return v.play(); });
  await page.evaluate(() => { location.hash = '#solo'; });
  await page.waitForFunction(() => window.testRecapVideo.paused);
  await page.route('**/assets/video/tokki-recap-v2.mp4', route => route.abort());
  await page.goto(`${origin}/#tokki-experience`); await click('watch-recap');
  await page.locator('[data-recap-error]').waitFor({ state: 'visible' });
  await click('recap-continue'); await click('opening-next');
  assert(await page.locator('.palace-choices').isVisible());
  assert.deepEqual(errors, []); assert.deepEqual(writes, []);
  if (!fixture) {
    const captions = await page.request.get(`${origin}/assets/video/tokki-recap-v2.ko.vtt`);
    assert(captions.headers()['content-type'].startsWith('text/vtt'));
  }
  await writeFile(`${out}/evidence.json`, JSON.stringify({ result: 'pass', fixture: fixture || null, metadata, layouts, errors, writes, checks: ['optional pre-reading playback with real captions; seek, pause, Escape, focus return', 'continue through first-person choice, reaction, original comparison and own interpretation', 'exit stops video; failed video keeps reading/actions; mobile and 200% high contrast'] }, null, 2));
  console.log('Tokki recap flow: pass');
} catch (e) {
  await page.screenshot({ path: `${out}/failure.png` });
  await writeFile(`${out}/failure.json`, JSON.stringify({ error: e.stack, errors, writes, layouts }, null, 2));
  throw e;
} finally { await browser.close(); server.closeAllConnections(); await new Promise(r => server.close(r)); }
