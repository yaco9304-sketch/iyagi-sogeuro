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
const portrait = '/assets/landing-bg-portrait-poster.webp';
const landscape = '/assets/landing-bg-poster.webp';
const artwork = new Set([portrait, landscape, '/assets/landing-bg-portrait-poster.jpg', '/assets/landing-bg-poster.jpg']);
const portraitVideo = '/assets/landing-bg-portrait.mp4';
const landscapeVideo = /\/landing-bg\.(webm|mp4)$/;
const isVideo = path => path === portraitVideo || landscapeVideo.test(path);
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

async function playing(page, portraitMode) {
  await page.waitForFunction(portraitMode => {
    const video = document.querySelector('.story-video');
    return document.documentElement.dataset.bgVideo === 'playing' && !video.paused && video.currentTime > .15
      && (video.videoWidth < video.videoHeight) === portraitMode;
  }, portraitMode);
  const path = await page.locator('.story-video').evaluate(video => new URL(video.currentSrc).pathname);
  if (portraitMode) assert.equal(path, portraitVideo);
  else assert.match(path, landscapeVideo);
}

async function startIfAutoplayBlocked(page) {
  await page.waitForFunction(() => {
    const root = document.documentElement;
    return root.dataset.bgVideo === 'playing' || root.hasAttribute('data-landing-background-paused');
  });
  if (!await page.locator('html[data-landing-background-paused]').count()) return false;
  await page.locator('.landing').click({ position: { x: 12, y: 60 } });
  return true;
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
        ['desktop', 1366, 768, landscape, false],
        ['phone', 390, 844, portrait, false],
        ['tablet-portrait', 768, 1024, portrait, false],
        ['phone-reduced-motion', 390, 844, portrait, false],
        ['phone-save-data', 390, 844, portrait, true],
        ['desktop-reduced-motion', 1366, 768, landscape, false],
        ['desktop-save-data', 1366, 768, landscape, true],
      ]) {
        const context = await browser.newContext({
          viewport: { width, height },
          deviceScaleFactor: label === 'phone' ? 3 : 1,
          isMobile: label === 'phone',
          hasTouch: width < 1000,
          reducedMotion: label.endsWith('reduced-motion') ? 'reduce' : 'no-preference',
        });
        if (saveData) await context.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true }, configurable: true }));
        const page = await context.newPage();
        page.setDefaultTimeout(12000);
        const requests = [], errors = [];
        page.on('request', request => {
          const path = new URL(request.url()).pathname;
          if (artwork.has(path) || isVideo(path)) requests.push(path);
        });
        page.on('pageerror', error => errors.push(error.message));
        page.on('requestfailed', request => {
          const path = new URL(request.url()).pathname;
          if (artwork.has(path) || isVideo(path)) errors.push(`${path} ${request.failure()?.errorText}`);
        });

        await page.goto(origin);
        assert.equal(await page.getByRole('button', { name: /^배경 (재생|멈추기)$/ }).count(), 0);
        const image = await renderedStill(page, path);
        assert.equal(await page.locator('.art-breathe').evaluate(layer => getComputedStyle(layer).animationName), 'none',
          'the poster and video share a fixed camera, including while waiting for playback');
        assert.deepEqual(image, path === portrait ? { width: 540, height: 960 } : { width: 1694, height: 1080 });
        const plays = ['desktop', 'phone', 'tablet-portrait'].includes(label);
        let neededPlaybackGesture = false;
        if (plays) {
          neededPlaybackGesture = await startIfAutoplayBlocked(page);
          await playing(page, path === portrait);
          assert(requests.some(path === portrait ? url => url === portraitVideo : url => landscapeVideo.test(url)));
          assert(!requests.some(path === portrait ? url => landscapeVideo.test(url) : url => url === portraitVideo));
          assert.deepEqual(requests.filter(path => artwork.has(path)), [path]);
        } else {
          assert(await page.locator('.story-video').evaluate(video => video.paused));
          assert.deepEqual(requests, [path]);
        }
        assert.deepEqual(errors, []);
        const bytes = await page.evaluate(path => performance.getEntriesByName(location.origin + path).filter(entry => entry.encodedBodySize > 0).map(entry => entry.encodedBodySize), path);
        if (engine === 'Chromium') assert.equal(bytes.length, 1);
        await page.screenshot({ path: join(output, `${engine}-${label}.png`), animations: 'disabled' });
        reports.push({ engine, label, image, requests: [...requests], encodedImageBytes: bytes[0] ?? null, neededPlaybackGesture });

        if (label === 'phone') {
          const firstFrameDifference = await page.locator('.story-video').evaluate(async video => {
            video.pause();
            const seeked = new Promise(resolve => video.addEventListener('seeked', resolve, { once: true }));
            video.currentTime = 0;
            await seeked;
            const canvas = document.createElement('canvas');
            canvas.width = 108;
            canvas.height = 192;
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            const native = document.createElement('canvas');
            native.width = video.videoWidth;
            native.height = video.videoHeight;
            const nativeCtx = native.getContext('2d');
            ctx.imageSmoothingQuality = 'high';
            const pixels = source => {
              nativeCtx.drawImage(source, 0, 0, native.width, native.height);
              ctx.drawImage(native, 0, 0, canvas.width, canvas.height);
              return ctx.getImageData(0, 0, canvas.width, canvas.height).data;
            };
            const frame = pixels(video);
            const poster = pixels(document.querySelector('.story-illustration'));
            let difference = 0;
            for (let i = 0; i < frame.length; i += 4) {
              difference += Math.abs(frame[i] - poster[i]) + Math.abs(frame[i + 1] - poster[i + 1])
                + Math.abs(frame[i + 2] - poster[i + 2]);
            }
            await video.play();
            return difference / (canvas.width * canvas.height * 3);
          });
          assert(firstFrameDifference < 10, `portrait poster must match the first frame, RGB difference ${firstFrameDifference}`);
          reports.at(-1).firstFrameDifference = firstFrameDifference;
          await page.setViewportSize({ width: 844, height: 390 });
          await renderedStill(page, landscape);
          await startIfAutoplayBlocked(page);
          await playing(page, false);
          await page.setViewportSize({ width: 390, height: 844 });
          await renderedStill(page, portrait);
          await startIfAutoplayBlocked(page);
          await playing(page, true);
          await page.emulateMedia({ reducedMotion: 'reduce' });
          await page.waitForFunction(() => document.querySelector('.story-video').paused && !document.documentElement.dataset.bgVideo);
          await page.locator('.landing').click({ position: { x: 12, y: 60 } });
          assert(await page.locator('.story-video').evaluate(video => video.paused));
          await page.emulateMedia({ reducedMotion: 'no-preference' });
          await startIfAutoplayBlocked(page);
          await playing(page, true);
          reports.push({ engine, label: 'phone-rotation', requests: [...requests], landscapeVideoPlayed: true, portraitVideoPlayed: true, followsSystemMotion: true });
        }
        await context.close();
      }
      for (const [label, width, height, still] of [
        ['landscape-autoplay-blocked', 1460, 788, landscape],
        ['portrait-autoplay-blocked', 390, 844, portrait],
      ]) {
        const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'no-preference' });
        await context.addInitScript(() => {
          const play = HTMLMediaElement.prototype.play;
          HTMLMediaElement.prototype.play = function () {
            if (this.matches('.story-video') && !navigator.userActivation.isActive) {
              return Promise.reject(new DOMException('Autoplay blocked', 'NotAllowedError'));
            }
            return play.call(this);
          };
        });
        const page = await context.newPage();
        await page.goto(origin);
        await renderedStill(page, still);
        await page.locator('html[data-landing-background-paused]').waitFor({ state: 'attached' });
        assert.equal(await page.locator('.art-breathe').evaluate(layer => getComputedStyle(layer).transform), 'none',
          'a blocked first play keeps the same framing as the video');
        assert.equal(await page.locator('.story-illustration').evaluate(image => getComputedStyle(image).opacity), '1');
        assert.equal(await page.locator('.scene-picture').evaluate(picture => getComputedStyle(picture).opacity), '1');
        await page.locator('.landing').click({ position: { x: 12, y: 60 } });

        await playing(page, still === portrait);
        await page.waitForFunction(() => getComputedStyle(document.querySelector('.scene-picture')).opacity === '0');
        await page.getByRole('button', {name:'개인정보처리방침', exact:true}).click();
        await page.waitForFunction(() => document.querySelector('.story-video').paused);
        await page.keyboard.press('Escape');
        await startIfAutoplayBlocked(page);
        await playing(page, still === portrait);
        const previousTime = await page.locator('.story-video').evaluate(video => video.currentTime);
        await page.locator('[data-mode=solo]').click();
        await page.locator('.solo-book-stage').waitFor();
        assert(await page.locator('.story-video').evaluate(video => video.paused));
        assert.equal(await page.locator('.story-video').getAttribute('src'), null);
        await page.goBack();
        await startIfAutoplayBlocked(page);
        await playing(page, still === portrait);
        assert(await page.locator('.story-video').evaluate((v,t) => v.currentTime >= t - .1, previousTime));
        reports.push({ engine, label, opaquePoster: true, playbackGesture: 'landing click', pausedInDialogAndOnShelf: true });
        await context.close();
      }
      for (const [label, width, height, still, clip] of [
        ['portrait-video-failure', 390, 844, portrait, /\/landing-bg-portrait\.mp4$/],
        ['landscape-video-failure', 1366, 768, landscape, landscapeVideo],
      ]) {
        const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'no-preference' });
        const page = await context.newPage();
        await page.route(clip, route => route.abort());
        await page.goto(origin);
        await renderedStill(page, still);
        await page.waitForFunction(() => document.querySelector('.story-video').networkState === HTMLMediaElement.NETWORK_NO_SOURCE
          || document.documentElement.hasAttribute('data-landing-background-paused'));
        await page.locator('.landing').click({ position: { x: 12, y: 60 } });
        await page.waitForFunction(() => {
          const video = document.querySelector('.story-video');
          return video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE && !document.documentElement.dataset.bgVideo;
        });
        assert(await page.locator('.story-illustration').isVisible());
        assert(await page.locator('[data-mode="solo"]').isVisible());
        reports.push({ engine, label, stillVisible: true });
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
