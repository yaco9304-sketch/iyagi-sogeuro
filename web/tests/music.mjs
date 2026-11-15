import { openRoomCreate } from './room-entry-journey.mjs';
import { openSoloBook, ensureSoloBook, selectSoloRole } from './book-selection-journey.mjs';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';
import { commonMusic, landingMusic, workMusic } from '../dist/music-registry.js';

const run = process.argv[2];
if (!run) throw Error('Pass a run started by verify/scripts/launch.sh');
const state = join(process.env.TMPDIR || tmpdir(), 'iyagi-verify', run);
const origin = `http://127.0.0.1:${(await readFile(join(state, 'port'), 'utf8')).trim()}`;
assert.notEqual(new URL(origin).port, '4173');
const out = join((await readFile(join(state, 'out'), 'utf8')).trim(), 'music');
await mkdir(out, { recursive: true });
const proof = {
  run, origin, startedAt: new Date().toISOString(), steps: [], pageErrors: [],
  scope: 'Actual solo/work/group/room UI paths. Full four-context discussion journey is in test:bgm. Visibility/pagehide are synthetic lifecycle events. Audio time is measured, not heard; no device volume or listening assessment.',
  screenshots: [],
};
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const contexts = [];
const step = (name, observed) => { proof.steps.push({ name, observed }); console.log(`✓ ${name}`, JSON.stringify(observed)); };
async function open(init, beforeNavigation) {
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' });
  contexts.push(context);
  if (init) await context.addInitScript(init);
  const page = await context.newPage();
  page.on('pageerror', error => proof.pageErrors.push(error.message));
  const requests = [];
  page.on('request', request => { if (/\.mp3(?:\?|$)/.test(request.url())) requests.push(request.url()); });
  if (beforeNavigation) await beforeNavigation(page);
  await page.goto(origin);
  await page.locator('[data-mode="solo"]').waitFor();
  return { page, requests };
}
async function sound(page) {
  await page.getByRole('button', { name: '설정', exact: true }).click();
  await page.locator('[data-setting-page="sound"]').click();
  await page.locator('#music-toggle:not([disabled])').waitFor();
}
const audioState = page => page.evaluate(() => {
  const audio = document.querySelector('#background-music');
  return { count: document.querySelectorAll('#background-music').length, paused: audio?.paused ?? true, time: audio?.currentTime ?? 0, volume: audio?.volume, source: audio?.getAttribute('src') ?? null, armed: document.querySelector('#music-toggle').textContent === '음악 끄기' };
});
async function on(page) {
  if ((await audioState(page)).armed) return;
  await page.locator('#music-toggle:not([disabled])').click();
  await page.waitForFunction(() => {
    const audio = document.querySelector('#background-music');
    return audio && !audio.paused && audio.currentTime > .2 && document.querySelector('#music-status').textContent === '음악이 켜져 있어요.';
  });
}
async function off(page) {
  await page.waitForFunction(() => document.querySelector('#music-toggle').textContent === '음악 켜기');
  const observed = await audioState(page);
  assert.equal(observed.paused, true);
  assert.equal(observed.source, null);
  return observed;
}
async function shot(page, name) {
  const filename = `${name}.png`;
  await page.screenshot({ path: join(out, filename), fullPage: true });
  proof.screenshots.push({ filename, url: page.url(), tool: 'Playwright system Chrome screenshot', purpose: name, sha256: createHash('sha256').update(await readFile(join(out, filename))).digest('hex') });
  return filename;
}

try {
  const { page, requests } = await open();
  await page.waitForTimeout(500);
  assert.equal((await audioState(page)).count, 1);
  assert.equal(await page.locator('[data-class-entry] .mode-description').innerText(), '수업 코드로 친구들과 함께 읽기');
  await sound(page);
  assert.equal(await page.inputValue('#music-volume'), '30');
  step('startup attempts music and the first settings click can unlock playback', { requests: [...requests], ...await audioState(page), defaultVolume: 30 });

  await on(page);
  const first = await audioState(page);
  await page.waitForTimeout(350);
  const later = await audioState(page);
  assert(later.time > first.time);
  assert.equal(later.count, 1);
  assert.equal(later.volume, .3);
  step('explicit click plays the actual MP3; time increases', { first, later, requests: [...requests] });

  await page.keyboard.press('Escape');
  await page.locator('[data-mode="solo"]').click(); await openSoloBook(page);
  if(await page.locator('[data-introduction=continue]').isVisible()) await page.locator('[data-introduction=continue]').click();
  await page.locator('.role-picker').waitFor();
  const works = await page.locator('[data-action="open-book"]').evaluateAll(els => els.map(e => e.dataset.book));
  for (const work of works) {
    await openSoloBook(page, work);
    assert.equal((await audioState(page)).armed, true);
    assert.equal((await audioState(page)).source, workMusic[work].src);
  }
  await openSoloBook(page, 'palace-draft-v4');
  await selectSoloRole(page, 'king');
  await page.locator('[data-action="start-solo"]').click();
  await page.waitForURL(url => url.hash !== '#solo');
  await page.locator('#chapter-title').waitFor();
  assert.equal((await audioState(page)).armed, true);
  step('real solo entry and all catalogue selections switch to their work music', { works, activityUrl: page.url(), activityTitle: await page.locator('#chapter-title').innerText(), ...await audioState(page) });
  await sound(page);

  await page.locator('#music-volume').fill('67');
  assert.equal((await audioState(page)).volume, .67);
  assert.equal(await page.evaluate(() => localStorage.getItem('iyagi-music-volume')), '67');
  requests.length = 0;
  await page.reload();
  await sound(page);
  assert.equal(await page.inputValue('#music-volume'), '67');
  assert.equal((await audioState(page)).count, 1);
  step('reload restores volume and attempts startup playback', { requests: [...requests], ...await audioState(page), volumeSetting: 67 });
  await on(page);
  assert.equal((await audioState(page)).volume, .67);
  for (const volume of [0, 100]) {
    await page.locator('#music-volume').fill(String(volume));
    assert.equal((await audioState(page)).volume, volume / 100);
    assert.equal((await audioState(page)).armed, true);
  }
  await page.locator('#music-toggle').click();
  step('volume endpoints work; explicit off disarms and releases the source', await off(page));

  await on(page);
  await page.keyboard.press('Escape');
  await page.locator('.chapter-nav a[href="#solo"]').click();
  if(await page.locator('[data-book-back-nav]').isVisible()) await page.locator('[data-book-back-nav]').click();
  await page.locator('.chapter-nav a[href="#"]').click();
  await page.locator('[data-class-entry]').click();await page.locator('.class-entry-footer a[href="#group"]').click();
  await page.waitForURL('**/#group');
  await off(page);
  await sound(page);
  await on(page);
  await page.waitForTimeout(3200);
  assert.equal((await audioState(page)).armed, true);
  await page.keyboard.press('Escape');
  await openRoomCreate(page);
  await page.fill('#room-nickname', '음악시험');
  await page.locator('#room-entry button[type="submit"]').click();
  await page.locator('.lobby-list').waitFor();
  const roomEntry = await off(page);
  await sound(page);
  await on(page);
  const roomFirst = await audioState(page);
  await page.waitForTimeout(3200);
  const roomLater = await audioState(page);
  assert.equal(roomLater.armed, true);
  assert(roomLater.time > roomFirst.time);
  step('real group and room entry stop playback; room polling preserves a new explicit click', { roomEntry, roomFirst, roomLater });

  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  const hidden = await off(page);
  await page.evaluate(() => { delete document.visibilityState; document.dispatchEvent(new Event('visibilitychange')); });
  assert.equal((await audioState(page)).armed, false);
  await on(page);
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })));
  const pagehide = await off(page);
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })));
  assert.equal((await audioState(page)).armed, false);
  step('hidden and pagehide disarm; visible/pageshow do not restart', { hidden, pagehide, deterministicLifecycleSimulation: true });

  await on(page);
  await page.locator('#music-volume').fill('83');
  await page.locator('#reset-settings').click();
  const reset = await off(page);
  assert.equal(await page.inputValue('#music-volume'), '30');
  assert.equal(await page.evaluate(() => localStorage.getItem('iyagi-music-volume')), '30');
  assert.equal(reset.count, 1);
  step('settings reset stops music, resets volume to 30, and keeps one audio', reset);

  await page.keyboard.press('Escape');
  await page.goto(origin);
  await sound(page);
  await page.locator('.music-source summary').click();
  assert.equal(await page.locator('#music-credit a').nth(0).getAttribute('href'), landingMusic.sourcePage);
  assert.equal(await page.locator('#music-credit a').nth(1).getAttribute('href'), landingMusic.licenseUrl);
  assert((await page.locator('#music-credit').innerText()).includes(landingMusic.attribution));
  assert((await page.locator('#music-credit').innerText()).includes(landingMusic.modification));
  assert.match(await page.locator('.music-source').innerText(), /국악 음원은 아직/);
  assert.equal(await page.locator('#music-toggle').getAttribute('aria-pressed'), null);
  assert.equal(await page.locator('#music-status').getAttribute('role'), 'status');
  assert(await page.getByText('모둠에서는 한 기기만 켜요.', { exact: true }).isVisible());
  for (const link of await page.locator('#music-credit a').all()) {
    assert.equal(await link.getAttribute('target'), '_blank');
    assert.equal(await link.getAttribute('rel'), 'noopener noreferrer');
    const before = page.url();
    await page.route(await link.getAttribute('href'), route => route.fulfill({ contentType: 'text/html', body: '<title>External-link target probe</title>' }));
    const popupPromise = page.waitForEvent('popup');
    await link.click();
    const popup = await popupPromise;
    await popup.waitForLoadState();
    assert.equal(await popup.evaluate(() => window.opener), null);
    assert.equal(page.url(), before);
    await popup.close();
  }
  const creditScreenshot = await shot(page, 'music-source');
  const layouts = [];
  for (const width of [360, 390]) for (const scale of [100, 125]) for (const contrast of ['paper', 'contrast']) {
    await page.setViewportSize({ width, height: 844 });
    await page.locator('[data-setting-page="reading"]').click();
    await page.locator('#text-size').fill(String(scale));
    await page.locator('#reading-background').selectOption(contrast);
    await page.locator('[data-setting-page="sound"]').click();
    const layout = await page.evaluate(() => ({
      width: innerWidth, scrollWidth: document.documentElement.scrollWidth,
      dialogFits: document.querySelector('#settings-dialog').scrollWidth <= document.querySelector('#settings-dialog').clientWidth,
      label: parseFloat(getComputedStyle(document.querySelector('[for="music-volume"]')).fontSize),
      output: parseFloat(getComputedStyle(document.querySelector('#music-volume-output')).fontSize),
      status: parseFloat(getComputedStyle(document.querySelector('#music-status')).fontSize),
      notices: [...document.querySelectorAll('#settings-dialog .small-note, #settings-dialog .save-notice')].map(el => parseFloat(getComputedStyle(el).fontSize)),
      credit: parseFloat(getComputedStyle(document.querySelector('#music-credit')).fontSize),
    }));
    assert(layout.scrollWidth <= width && layout.dialogFits, JSON.stringify(layout));
    assert.equal(layout.label, 16 * scale / 100);
    assert.equal(layout.output, layout.label);
    assert.equal(layout.status, 14 * scale / 100);
    assert(layout.notices.every(size => size === layout.status));
    assert.equal(layout.credit, 17 * scale / 100);
    for (const button of await page.locator('#music-toggle, #reset-settings, #settings-dialog [data-close]').all()) {
      await button.scrollIntoViewIfNeeded();
      assert(await button.evaluate(el => { const r = el.getBoundingClientRect(); return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); }));
    }
    await page.locator('.music-source').scrollIntoViewIfNeeded();
    layouts.push({ width, scalePercent: scale, contrast, ...layout, screenshot: await shot(page, `sound-${width}-${scale}-${contrast}`), controlsReachable: true });
  }
  step('official credit, two safe new-tab links, actual 100/125% settings and paper/contrast layouts', { creditScreenshot, layouts });

  const blocked = await open(() => {
    window.originalAudioPlay = HTMLAudioElement.prototype.play;
    HTMLAudioElement.prototype.play = function () { return Promise.reject(new DOMException('Blocked in test', 'NotAllowedError')); };
  });
  await sound(blocked.page);
  await blocked.page.locator('#music-toggle').click();
  await blocked.page.waitForFunction(() => document.querySelector('#music-status').textContent.includes('브라우저'));
  await off(blocked.page);
  await blocked.page.evaluate(() => { HTMLAudioElement.prototype.play = window.originalAudioPlay; });
  await on(blocked.page);
  step('rejected play promise gives a short message and supports explicit retry', { recovered: await audioState(blocked.page), injectedRejection: true });

  const broken = await open(null, page => page.route('**/assets/music/helios.mp3', route => route.fulfill({ status: 404, contentType: 'text/plain', body: 'missing in test' })));
  await sound(broken.page);
  await broken.page.locator('#music-toggle').click();
  await broken.page.waitForFunction(() => /못했어요/.test(document.querySelector('#music-status').textContent));
  const failedFile = await off(broken.page);
  const fileMessage = await broken.page.locator('#music-status').innerText();
  await broken.page.unroute('**/assets/music/helios.mp3');
  await on(broken.page);
  assert.equal((await audioState(broken.page)).count, 1);
  step('file failure leaves music off; explicit retry uses the same audio', { failedFile, fileMessage, recovered: await audioState(broken.page), injected404: true });

  const deniedStorage = await open(() => {
    const originalSet = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) { if (key === 'iyagi-music-volume') throw new DOMException('Blocked in test', 'SecurityError'); return originalSet.call(this, key, value); };
  });
  await sound(deniedStorage.page);
  await deniedStorage.page.locator('#music-volume').fill('45');
  assert.match(await deniedStorage.page.locator('#music-save-notice').innerText(), /이 화면/);
  await on(deniedStorage.page);
  assert.equal((await audioState(deniedStorage.page)).volume, .45);
  step('blocked storage keeps current-session volume usable', { volume: .45, injectedStorageFailure: true });

  const response = await fetch(`${origin}/${commonMusic.src}`, { headers: { Range: 'bytes=0-1023' } });
  const bytes = new Uint8Array(await response.arrayBuffer());
  assert.equal(response.status, 206);
  assert.equal(response.headers.get('content-type'), 'audio/mpeg');
  assert.equal(response.headers.get('accept-ranges'), 'bytes');
  assert.equal(response.headers.get('content-range'), 'bytes 0-1023/4611322');
  assert.equal(bytes.length, 1024);
  step('MP3 range response has 206 and audio MIME', { status: response.status, type: response.headers.get('content-type'), contentRange: response.headers.get('content-range'), bytes: bytes.length });
  assert.deepEqual(proof.pageErrors, []);
  proof.result = 'pass';
} catch (error) {
  proof.result = 'fail';
  proof.error = error.stack;
  console.error(error);
  process.exitCode = 1;
} finally {
  proof.finishedAt = new Date().toISOString();
  await writeFile(join(out, 'evidence.json'), JSON.stringify(proof, null, 2) + '\n');
  for (const context of contexts) await context.close();
  await browser.close();
  console.log(`${proof.result}: ${out}`);
}
