// Helios stays landing-only after restoring the original art. The still image should be the only background request in each orientation.
// Synthetic Chrome, in-memory store, port 0, stubbed play(). Usage: IYAGI_QA_OUTPUT=<dir> node tests/landing-music-scope-browser.mjs
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { commonMusic, landingMusic } from '../dist/music-registry.js';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';

const out = process.env.IYAGI_QA_OUTPUT; assert(out); await mkdir(out, { recursive: true });
const server = createServer({ store: new RoomStore() }); await new Promise(done => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const checks = [], errors = [];
const landingTrack = landingMusic.src, commonTrack = commonMusic.src;
async function open(viewport, storyApp) {
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
  await context.addInitScript(() => { HTMLMediaElement.prototype.play = function () { window.__played = this.getAttribute('src'); return Promise.resolve(); }; });
  const page = await context.newPage(); page.setDefaultTimeout(12000); page.on('pageerror', e => errors.push(e.message));
  if (storyApp) await page.route('**/react/story-runtime.js', storyApp);
  return page;
}
const ready = page => page.waitForFunction(() => { const t = document.querySelector('#music-toggle'); return t && !t.disabled; });
const playedPath = async page => new URL(await page.evaluate(() => window.__played), page.url()).pathname.slice(1);
const enable = async page => { await page.evaluate(() => document.querySelector('#music-toggle').click()); await page.waitForFunction(() => window.__played); return playedPath(page); };
try {
  for (const [name, viewport, shown, hidden] of [
    ['tablet-landscape', { width: 1180, height: 820 }, '/assets/landing-bg-poster.webp', ['/assets/landing-bg-poster.jpg', '/assets/landing-bg-portrait-poster.jpg', '/assets/landing-bg-portrait-poster.webp', '/assets/landing-worlds-wide-v1.webp', '/assets/landing-atmosphere-tablet-v1.webp']],
    ['laptop', { width: 1366, height: 768 }, '/assets/landing-bg-poster.webp', ['/assets/landing-bg-poster.jpg', '/assets/landing-bg-portrait-poster.jpg', '/assets/landing-bg-portrait-poster.webp', '/assets/landing-worlds-wide-v1.webp', '/assets/landing-atmosphere-wide-v1.webp']],
    ['portrait', { width: 820, height: 1180 }, '/assets/landing-bg-portrait-poster.webp', ['/assets/landing-bg-portrait-poster.jpg', '/assets/landing-bg-poster.jpg', '/assets/landing-bg-poster.webp', '/assets/landing-worlds-portrait-v1.webp', '/assets/landing-atmosphere-portrait-v1.webp']],
  ]) {
    const page = await open(viewport), requested = new Set();
    page.on('request', r => requested.add(new URL(r.url()).pathname));
    await page.goto(`${origin}/`); await ready(page);
    await page.waitForFunction(path => document.querySelector('.story-illustration').currentSrc.endsWith(path), shown);
    assert(requested.has(shown), `${name}: shown image requested`);
    for (const path of hidden) assert(!requested.has(path), `${name}: no retired background ${path}`);
    assert.equal(await enable(page), landingTrack, `${name}: the landing plays ${landingMusic.title}`);
    checks.push({ name, shown, retiredNotRequested: hidden, track: landingTrack });
    await page.context().close();
  }
  for (const [name, storyApp, later] of [
    ['story-app delayed', async route => { await new Promise(done => setTimeout(done, 1500)); await route.continue(); }, 'solo'],
    ['story-app failed', route => route.abort(), null],
  ]) {
    const page = await open({ width: 1180, height: 820 }, storyApp);
    await page.goto(`${origin}/#solo`, { waitUntil: 'commit' }); await ready(page);
    assert.equal(await enable(page), commonTrack, `${name}: an inner route never starts ${landingMusic.title}`);
    if (later) await page.waitForFunction(value => document.body.dataset.bgmContext === value, later);
    assert.equal(await playedPath(page), commonTrack, `${name}: still ${commonMusic.title} afterwards`);
    checks.push({ name, route: '#solo', track: commonTrack });
    await page.context().close();
  }
  const page = await open({ width: 1180, height: 820 }, async route => { await new Promise(done => setTimeout(done, 1500)); await route.continue(); });
  await page.goto(`${origin}/#play-modes`, { waitUntil: 'commit' }); await ready(page);
  assert.equal(await enable(page), landingTrack, '#play-modes is the landing');
  checks.push({ name: 'play-modes before story-app', track: landingTrack });
  await page.context().close();
  if (errors.some(e => !/story-app|Failed to fetch dynamically/.test(e))) assert.deepEqual(errors, []);
} catch (error) {
  checks.push({ failed: error.stack });
  throw error;
} finally {
  await writeFile(`${out}/evidence.json`, JSON.stringify({ origin, checks, errors, scope: 'synthetic Chrome with stubbed HTMLMediaElement.play; no human listening or physical device claim' }, null, 2));
  await browser.close(); server.closeAllConnections(); await new Promise(done => server.close(done));
}
