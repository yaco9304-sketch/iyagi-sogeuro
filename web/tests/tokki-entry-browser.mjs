import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { experienceStorageKey } from '../dist/experience-records.js';

const out = process.env.IYAGI_QA_OUTPUT;
assert(out); await mkdir(out, { recursive: true });
const server = createServer({ store: new RoomStore() });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });
const origin = `http://127.0.0.1:${server.address().port}`;
const errors = [], checks = [], layouts = [];
page.on('pageerror', e => errors.push(e.message));
const click = id => page.locator(`[data-action="${id}"]:visible:not([data-book-back-nav])`).click();
async function readTo(locator) {
  for (let step = 0; step < 12; step++) {
    if (await locator.isVisible()) return;
    const next = page.locator('[data-conversation="next"]:visible');
    assert.equal(await next.count(), 1, 'expected a visible reading step before the requested control');
    await next.click();
  }
  assert(await locator.isVisible(), 'reading must reach the requested control');
}
async function chooseRole(id) {
  const option = page.locator(`[name="role"][value="${id}"]`);
  if (!await option.isVisible()) {
    const alternatives = page.locator('.role-alternatives');
    assert(!await alternatives.evaluate(details => details.open), 'alternative roles should be folded before opening');
    await alternatives.locator(':scope > summary').click();
  }
  await option.check();
  assert(await page.locator(`[name="role"][value="${id}"]`).isChecked());
}
const continueRecap = () => page.locator('[data-palace="recap-continue"]').click();
async function chooseTokki() {
  await page.goto(`${origin}/#solo`);
  if (await page.locator('.solo-book-details').isVisible()) await click('pick-book');
  await page.locator('[data-action="open-book"][data-book="palace-draft-v4"]').click();
  await page.locator('.solo-book-details').waitFor({ state: 'visible' });
  await page.waitForFunction(() => document.querySelector('.solo-book-stage').dataset.stage === 'details');
  await click('watch-tokki-recap');
  await page.waitForFunction(() => document.querySelector('.palace-recap-entry video').readyState >= 2);
}
async function shot(name) {
  await page.evaluate(() => document.fonts.ready);
  const geometry = await page.locator('#experience').evaluate(e => {
    const button = e.querySelector('[data-palace="recap-continue"]');
    return { width: innerWidth, horizontal: Math.max(document.documentElement.scrollWidth - innerWidth, e.scrollWidth - e.clientWidth), vertical: e.scrollHeight - e.clientHeight, nextBottom: button.getBoundingClientRect().bottom, paneBottom: e.getBoundingClientRect().bottom, videoWidth: e.querySelector('#palace-recap video').getBoundingClientRect().width, height: innerHeight };
  });
  assert(geometry.horizontal <= 1); layouts.push({ name, ...geometry });
  if (name !== 'entry-accessible') assert(geometry.nextBottom <= geometry.height, `${name}: character selection stays inside the viewport`);
  if (name === 'entry-desktop') assert(geometry.videoWidth >= geometry.width * .7, 'video fills the desktop reading space');
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: true });
}
try {
  await page.goto(`${origin}/#solo`);
  assert.equal(await page.locator('#palace-recap video').count(), 0);
  const before = await page.evaluate(() => ({ ...localStorage }));
  await chooseTokki();
  assert.equal(await page.locator('.palace-caption-toggle').count(), 0);
  assert.equal(await page.locator('#palace-recap .palace-kicker').count(), 0);
  assert(await page.locator('.role-picker').isHidden());
  await page.waitForFunction(() => document.querySelector('#palace-recap video').textTracks[0]?.cues?.length > 0);
  await page.locator('#palace-recap video').evaluate(async v => { await v.play(); v.currentTime = 8; });
  await page.waitForFunction(() => document.querySelector('#palace-recap video').currentTime >= 8);
  await page.locator('.palace-recap-caption').waitFor({ state: 'visible' });
  await page.locator('#palace-recap video').evaluate(v => v.pause());
  await shot('entry-desktop');
  await page.setViewportSize({ width: 1366, height: 768 }); await shot('entry-laptop');
  for (const width of [820, 390, 320]) { await page.setViewportSize({ width, height: 844 }); await shot(`entry-${width}`); }
  await page.evaluate(() => { document.documentElement.style.setProperty('--read-scale', '2'); document.documentElement.dataset.contrast = 'contrast'; });
  await shot('entry-accessible');
  await page.evaluate(() => { document.documentElement.style.removeProperty('--read-scale'); delete document.documentElement.dataset.contrast; });
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.locator('#palace-recap video').evaluate(v => { window.entryVideo = v; return v.play(); });
  await continueRecap();
  assert(await page.evaluate(() => window.entryVideo.paused));
  assert.deepEqual(await page.locator('[name="role"]').evaluateAll(nodes => nodes.map(node => node.value)), ['rabbit', 'turtle', 'king']);
  assert(await page.locator('[name="role"][value="rabbit"]').isChecked());
  assert(await page.locator('#palace-recap').isHidden());
  await chooseRole('turtle');
  assert(await page.locator('[name="role"][value="turtle"]').isChecked());
  await chooseRole('rabbit');
  await click('start-solo');
  await page.locator('.palace-sheet[data-palace-page="opening"]').waitFor();
  await page.locator('[data-palace="opening-next"]').click();
  await page.locator('.palace-stage').waitFor();
  assert((await page.locator('.palace-status').innerText()).includes('나 · 토끼'));
  assert.deepEqual(await page.evaluate(() => ({ ...localStorage })), before);
  checks.push('book selection → real recap → rabbit/turtle/king experience selection → same first-person rabbit experience; no legacy attempt accidentally created');
  await chooseTokki(); await continueRecap();
  await click('watch-tokki-recap');
  await page.waitForFunction(() => document.querySelector('#palace-recap video').readyState >= 2);
  await page.locator('#palace-recap video').evaluate(v => { window.exitVideo = v; return v.play(); });
  await click('pick-book');
  assert(await page.evaluate(() => window.exitVideo.paused));
  assert(await page.locator('[data-action="open-book"]').first().isVisible());
  checks.push('replay, back to bookshelf and media cleanup');
  await chooseTokki(); await continueRecap();
  await chooseRole('turtle'); await click('start-solo');
  await page.locator('[data-character-page="opening"]').waitFor();
  assert.equal(await page.locator('.palace-status, [data-character-work]').first().getAttribute('data-character-work'), 'palace-draft-v4');
  await page.locator('[data-character="begin"]').click();
  await readTo(page.locator('[name="character-action"][value="t-heard"]'));
  await page.locator('[name="character-action"][value="t-heard"]').check(); await page.locator('[data-character="commit"]').click();
  await page.reload(); await page.locator('[data-record-action="resume"]').click();
  await readTo(page.locator('.conversation-other'));
  assert.match(await page.locator('.conversation-other').innerText(), /듣지 못했다니/);
  assert.equal(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).records.at(-1).role, experienceStorageKey), 'turtle');
  checks.push('other character keeps its actual role; saved activity reload and resume preserved');
  await page.goto(`${origin}/#solo`);
  await page.locator('[data-book="happy-prince-v1"]').click();
  await page.waitForFunction(() => document.querySelector('.solo-book-stage').dataset.stage === 'details');
  await page.locator('[data-introduction="continue"]').click();
  assert(await page.locator('.role-picker').isVisible()); assert.equal(await page.locator('#palace-recap').count(), 0);
  checks.push('other works do not show the Tokki recap');
  await page.route('**/assets/video/tokki-recap-seek-v4.mp4', route => route.abort());
  await page.goto(`${origin}/#solo`);
  if (await page.locator('.solo-book-details').isVisible()) await click('pick-book');
  await page.locator('[data-book="palace-draft-v4"]').click();
  await page.waitForFunction(() => document.querySelector('.solo-book-stage').dataset.stage === 'details');
  await click('watch-tokki-recap');
  await page.locator('[data-recap-error]').waitFor({ state: 'visible' });
  await continueRecap(); assert(await page.locator('.role-picker').isVisible());
  assert.deepEqual(errors, []);
  await writeFile(`${out}/evidence.json`, JSON.stringify({ result: 'pass', checks, layouts, errors }, null, 2));
  console.log('Tokki bookshelf entry: pass');
} catch (error) {
  await page.screenshot({ path: `${out}/failure.png`, fullPage: true });
  await writeFile(`${out}/failure.json`, JSON.stringify({ error: error.stack, checks, layouts, errors }, null, 2));
  throw error;
} finally { await browser.close(); server.closeAllConnections(); await new Promise(r => server.close(r)); }
