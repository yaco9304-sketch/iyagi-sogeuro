import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium, webkit } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';

const output = process.env.IYAGI_QA_OUTPUT;
assert(output, 'Set IYAGI_QA_OUTPUT to a temporary evidence directory.');
await mkdir(output, { recursive: true });
const server = createServer({ store: new RoomStore() });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const portrait = '/assets/scene-portrait.webp';
const landscape = '/assets/landing-bg-poster.webp';
const artwork = new Set([portrait, landscape, '/assets/scene-portrait.png', '/assets/landing-bg-poster.jpg']);
const reports = [];

async function renderedStill(page, path) {
  await page.waitForFunction(expected => {
    const image = document.querySelector('.story-illustration');
    return image.currentSrc.endsWith(expected) && image.complete && image.naturalWidth > 0;
  }, path);
  return page.locator('.story-illustration').evaluate(async image => {
    await image.decode();
    return { width: image.naturalWidth, height: image.naturalHeight };
  });
}

const engines = [
  ['Chromium', chromium, { executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' }],
  ['WebKit', webkit, {}],
];
try {
  for (const [engine, driver, launch] of engines) {
    const browser = await driver.launch(launch);
    try {
      for (const [label, width, height, path, saveData] of [
        ['phone', 390, 844, portrait, false],
        ['tablet-portrait', 768, 1024, portrait, false],
        ['desktop-reduced-motion', 1366, 768, landscape, false],
        ['desktop-save-data', 1366, 768, landscape, true],
      ]) {
        const context = await browser.newContext({
          viewport: { width, height },
          deviceScaleFactor: label === 'phone' ? 3 : 1,
          isMobile: label === 'phone',
          hasTouch: width < 1000,
          reducedMotion: label === 'desktop-reduced-motion' ? 'reduce' : 'no-preference',
        });
        if (saveData) await context.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true }, configurable: true }));
        const page = await context.newPage();
        page.setDefaultTimeout(12000);
        const requests = [], errors = [];
        page.on('request', request => {
          const path = new URL(request.url()).pathname;
          if (artwork.has(path) || /\/landing-bg\.(webm|mp4)$/.test(path)) requests.push(path);
        });
        page.on('pageerror', error => errors.push(error.message));
        page.on('requestfailed', request => {
          const path = new URL(request.url()).pathname;
          if (artwork.has(path) || /\/landing-bg\.(webm|mp4)$/.test(path)) errors.push(`${path} ${request.failure()?.errorText}`);
        });

        await page.goto(origin);
        const image = await renderedStill(page, path);
        assert.deepEqual(image, path === portrait ? { width: 941, height: 1672 } : { width: 1694, height: 1080 });
        assert(await page.locator('.story-video').evaluate(video => video.paused));
        assert.deepEqual(requests, [path]);
        assert.deepEqual(errors, []);
        const bytes = await page.evaluate(path => performance.getEntriesByName(location.origin + path).filter(entry => entry.encodedBodySize > 0).map(entry => entry.encodedBodySize), path);
        if (engine === 'Chromium') assert.equal(bytes.length, 1);
        await page.screenshot({ path: join(output, `${engine}-${label}.png`), animations: 'disabled' });
        reports.push({ engine, label, image, requests: [...requests], encodedImageBytes: bytes[0] ?? null });

        if (engine === 'Chromium' && label === 'phone') {
          await page.setViewportSize({ width: 844, height: 390 });
          await renderedStill(page, landscape);
          await page.waitForFunction(() => document.documentElement.dataset.bgVideo === 'playing' && document.querySelector('.story-video').currentTime > .15);
          await page.setViewportSize({ width: 390, height: 844 });
          await renderedStill(page, portrait);
          await page.waitForFunction(() => document.querySelector('.story-video').paused && !document.documentElement.dataset.bgVideo);
          reports.push({ engine, label: 'phone-rotation', requests: [...requests], landscapeVideoPlayed: true, portraitVideoPaused: true });
        }
        await context.close();
      }
      if (engine === 'Chromium') {
        const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
        const page = await context.newPage();
        await page.route(/\/landing-bg\.(webm|mp4)$/, route => route.abort());
        await page.goto(origin);
        await renderedStill(page, landscape);
        await page.waitForFunction(() => {
          const video = document.querySelector('.story-video');
          return video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE && !document.documentElement.dataset.bgVideo;
        });
        assert(await page.locator('.story-illustration').isVisible());
        assert(await page.locator('[data-mode="solo"]').isVisible());
        reports.push({ engine, label: 'landscape-video-failure', landscapeStillVisible: true });
        await context.close();
      }
    } finally {
      await browser.close();
    }
  }
} finally {
  await writeFile(join(output, 'results.json'), JSON.stringify(reports, null, 2) + '\n');
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
console.log(JSON.stringify({ passed: true, output, cases: reports.length }));
