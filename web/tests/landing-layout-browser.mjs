// The continuous-landscape landing on tablets and low laptops: which still and render load, what the text and controls
// clear, and that the controls really work. Synthetic Chrome, in-memory store, port 0; viewport emulation, not devices.
// Usage: IYAGI_QA_OUTPUT=<dir> node tests/landing-layout-browser.mjs
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';

const out = process.env.IYAGI_QA_OUTPUT; assert(out); await mkdir(out, { recursive: true });
const server = createServer({ store: new RoomStore() }); await new Promise(done => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const evidence = { origin, screens: [], video: [], errors: [], scope: 'synthetic Chrome viewport/touch emulation; visual judgement is in report.md, not this file; no physical device, Safari or student claim' };
// Where the reader and the book are in each source picture, read from the images themselves.
const zones = {
  wide: { reader: [680, 445, 960, 740], book: [545, 620, 1672, 910] },
  tablet: { reader: [720, 565, 1000, 855], book: [585, 770, 1448, 1010] },
  portrait: { reader: [50, 1060, 365, 1390], book: [0, 1260, 941, 1590] },
};
const tier = (w, h) => w / h <= .75 ? 'portrait' : w / h <= 1.5 ? 'tablet' : 'wide';
const sizes = [['tablet-landscape', 1180, 820], ['tablet-landscape-small', 1024, 768], ['tablet-portrait', 820, 1180], ['tablet-portrait-4-3', 768, 1024], ['laptop-low', 1366, 768], ['laptop-short', 1280, 720]];
async function open({ width, height }, { reduced = true, scale, saveData } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: reduced ? 'reduce' : 'no-preference', hasTouch: width < 1300 });
  if (scale) await context.addInitScript(value => localStorage.setItem('iyagi-reading-settings', JSON.stringify({ scale: value })), scale);
  if (saveData) await context.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true } }));
  const page = await context.newPage(); page.setDefaultTimeout(12000); page.on('pageerror', e => evidence.errors.push(e.message));
  const requested = new Set(); page.on('request', r => { const path = new URL(r.url()).pathname; if (/landing-|scene-portrait/.test(path)) requested.add(path); });
  return { page, requested };
}
const settle = page => page.evaluate(async () => { const img = document.querySelector('.story-illustration'); await img.decode(); await document.fonts.ready; });
function measure(zone) {
  return (zoneMap => {
    const rect = e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, right: r.right, bottom: r.bottom }; };
    const hit = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y));
    const img = document.querySelector('.story-illustration'), box = img.getBoundingClientRect();
    const scale = Math.max(box.width / img.naturalWidth, box.height / img.naturalHeight);
    const [px, py] = getComputedStyle(img).objectPosition.split(' ').map(v => parseFloat(v) / 100);
    const left = box.left + (box.width - img.naturalWidth * scale) * px, top = box.top + (box.height - img.naturalHeight * scale) * py;
    const place = ([x0, y0, x1, y1]) => ({ x: left + x0 * scale, y: top + y0 * scale, right: left + x1 * scale, bottom: top + y1 * scale });
    const reader = place(zoneMap.reader), book = place(zoneMap.book);
    // The text itself, not the wider block that holds it.
    const inked = e => {
      const walker = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), boxes = [];
      while (walker.nextNode()) if (walker.currentNode.nodeValue.trim()) { const range = document.createRange(); range.selectNodeContents(walker.currentNode); boxes.push(...range.getClientRects()); }
      return { x: Math.min(...boxes.map(b => b.left)), y: Math.min(...boxes.map(b => b.top)), right: Math.max(...boxes.map(b => b.right)), bottom: Math.max(...boxes.map(b => b.bottom)) };
    };
    const words = ['.audience', '#page-title', '.subtitle', '.mode-entry[data-mode]', 'a.mode-entry'].map(s => [s, inked(document.querySelector(s))]);
    const ambient = [...document.querySelectorAll('.falling-leaf, .story-bird')].map(e => {
      const host = e.parentElement.getBoundingClientRect(), s = getComputedStyle(e), bird = e.classList.contains('story-bird');
      const [dx0, dy0, dx1, dy1] = bird ? [-25, -26, 110, 8] : [-20, -20, 62, 95];
      const x = host.left + parseFloat(s.left), y = host.top + parseFloat(s.top), w = parseFloat(s.width), h = parseFloat(s.height);
      return { name: e.classList[1], reach: { x: x + dx0 - 10, y: y + dy0 - 10, right: x + w + dx1 + 10, bottom: y + h + dy1 + 10 } };
    });
    const center = e => { const r = e.getBoundingClientRect(); const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return e === top || e.contains(top); };
    const controls = [...document.querySelectorAll('.mode-entry, .landing-sources button, .settings-launcher, .tools-launcher')].filter(e => e.getClientRects().length);
    return {
      width: innerWidth, height: innerHeight, scrollWidth: document.documentElement.scrollWidth, scrollHeight: document.documentElement.scrollHeight, image: img.currentSrc.split('/').pop(),
      reader, book, bookVisibleBottom: Math.min(book.bottom, innerHeight), bookCut: Math.max(0, book.bottom - innerHeight), readerCut: Math.max(0, reader.bottom - innerHeight),
      wordsOverReader: words.filter(([, r]) => hit(r, reader) > 0).map(([s]) => s), actionsOverBook: words.slice(3).filter(([, r]) => hit(r, book) > 0).map(([s]) => s),
      ambientOverWords: ambient.flatMap(a => words.filter(([, r]) => hit(r, a.reach) > 0).map(([s]) => `${a.name}:${s}`)),
      controlsReachable: controls.map(e => [(e.textContent.trim() || e.getAttribute('aria-label')).split('\n')[0], center(e)]), minControl: Math.min(...controls.map(e => Math.min(e.getBoundingClientRect().width, e.getBoundingClientRect().height))),
    };
  })(zone);
}
// Worst background pixel behind each text box against the ink colour; the words themselves are made transparent for the sample.
async function contrast(page) {
  await page.addStyleTag({ content: '.landing, .landing * { color: transparent !important; text-shadow: none !important; } .flourish, .mode-title::after, .utility-nav { visibility: hidden; }' });
  const shot = (await page.screenshot()).toString('base64');
  return page.evaluate(async base64 => {
    const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${base64}`)).blob());
    const canvas = Object.assign(document.createElement('canvas'), { width: bitmap.width, height: bitmap.height }), g = canvas.getContext('2d'); g.drawImage(bitmap, 0, 0);
    const channel = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
    const lum = (r, g2, b) => .2126 * channel(r) + .7152 * channel(g2) + .0722 * channel(b);
    const ink = lum(0x24, 0x35, 0x2f);
    return Object.fromEntries(['.audience', '#page-title', '.subtitle', '.mode-entry[data-mode]', 'a.mode-entry', '.landing-sources'].map(selector => {
      const element = document.querySelector(selector), walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT), boxes = [];
      while (walker.nextNode()) if (walker.currentNode.nodeValue.trim()) { const range = document.createRange(); range.selectNodeContents(walker.currentNode); boxes.push(...range.getClientRects()); }
      const left = Math.min(...boxes.map(b => b.left)), top = Math.min(...boxes.map(b => b.top)), r = { left, top, width: Math.max(...boxes.map(b => b.right)) - left, height: Math.max(...boxes.map(b => b.bottom)) - top }, data = g.getImageData(Math.max(0, r.left), Math.max(0, r.top), Math.min(r.width, bitmap.width - r.left), Math.min(r.height, bitmap.height - r.top)).data;
      const ratios = []; for (let i = 0; i < data.length; i += 16) ratios.push((lum(data[i], data[i + 1], data[i + 2]) + .05) / (ink + .05));
      ratios.sort((a, b) => a - b);
      return [selector, { p01: +ratios[Math.floor(ratios.length * .01)].toFixed(2), median: +ratios[Math.floor(ratios.length / 2)].toFixed(2) }];
    }));
  }, shot);
}
try {
  for (const [name, width, height] of sizes) for (const [variant, options] of [['', {}], ['-125', { scale: 125 }]]) {
    const { page, requested } = await open({ width, height }, options);
    await page.goto(origin); await settle(page);
    const m = await page.evaluate(measure, zones[tier(width, height)]);
    await page.screenshot({ path: join(out, `${name}${variant}.png`) });
    assert.equal(m.image, `landing-atmosphere-${tier(width, height)}-v1.webp`, name);
    assert(m.scrollWidth <= width, `${name}${variant}: horizontal overflow`);
    assert.deepEqual(m.wordsOverReader, [], `${name}${variant}: words over the reader`);
    assert.deepEqual(m.actionsOverBook, [], `${name}${variant}: actions over the book`);
    assert.deepEqual(m.ambientOverWords, [], `${name}${variant}: leaves or birds over words`);
    assert(m.controlsReachable.every(([, ok]) => ok), `${name}${variant}: ${JSON.stringify(m.controlsReachable)}`);
    assert(m.minControl >= 44, `${name}${variant}: control size ${m.minControl}`);
    assert(![...requested].some(path => path.endsWith('.mp4')), `${name}${variant}: reduced motion loads no render`);
    assert(![...requested].some(path => /landing-worlds|landing-bg|scene-portrait/.test(path)), `${name}${variant}: retired art requested: ${[...requested]}`);
    assert.deepEqual([...requested].filter(path => path.includes('landing-atmosphere')), [`/assets/landing-atmosphere-${tier(width, height)}-v1.webp`], `${name}${variant}: only this shape's still`);
    const ink = await contrast(page);
    for (const [selector, value] of Object.entries(ink)) assert(value.p01 >= 4.5, `${name}${variant} ${selector}: contrast ${JSON.stringify(value)}`);
    evidence.screens.push({ name: name + variant, ...m, contrastAgainstInk: ink, requested: [...requested] });
    await page.context().close();
  }
  // The controls really work at each main shape.
  for (const [name, width, height] of sizes) {
    const { page } = await open({ width, height });
    await page.goto(origin); await settle(page);
    await page.locator('[data-dialog="settings-dialog"]').click(); await page.locator('#settings-dialog[open]').waitFor(); await page.keyboard.press('Escape');
    await page.locator('.landing-sources [data-dialog="sources-dialog"]').click(); await page.locator('#sources-dialog[open]').waitFor();
    const credits = await page.locator('#all-sources').textContent(); assert(credits.includes('패드 가로 배경 그림') && credits.includes('넓은 화면 배경 움직임')); await page.keyboard.press('Escape');
    await page.locator('[data-mode="solo"]').click(); await page.waitForURL(/#solo$/);
    await page.goto('about:blank'); await page.goto(origin); await settle(page);
    await page.locator('a.mode-entry').click(); await page.waitForURL(/#class/);
    evidence.screens.find(s => s.name === name).clicked = ['settings', 'sources', 'solo', 'class'];
    await page.context().close();
  }
  // Normal motion: the render of the matching shape autoplays muted with no page click, and shape changes never leave the wrong one on top.
  const playing = (page, file) => page.waitForFunction(f => { const v = document.querySelector('.story-video'); return document.documentElement.dataset.bgVideo === 'playing' && v.currentSrc.endsWith(f) && !v.paused && v.currentTime > .2; }, file);
  // <picture> swaps its source a moment after the viewport changes.
  const stillIs = (page, file) => page.waitForFunction(f => document.querySelector('.story-illustration').currentSrc.endsWith(f), file);
  const state = page => page.evaluate(() => { const v = document.querySelector('.story-video'); return { src: v.getAttribute('src'), flag: document.documentElement.dataset.bgVideo ?? null, paused: v.paused, muted: v.muted, size: [v.videoWidth, v.videoHeight], still: document.querySelector('.story-illustration').currentSrc.split('/').pop() }; });
  {
    const { page, requested } = await open({ width: 1180, height: 820 }, { reduced: false });
    await page.goto(origin); await playing(page, 'landing-atmosphere-tablet-v1.mp4');
    const tablet = await state(page); assert(tablet.muted); assert.deepEqual(tablet.size, await page.evaluate(() => { const v = document.querySelector('.story-video'); return [v.videoWidth, v.videoHeight]; }));
    assert(![...requested].some(path => path.includes('wide')), 'the tablet shape loads nothing of the wide shape');
    await page.waitForTimeout(1500); await page.screenshot({ path: join(out, 'video-tablet-landscape.png') }); // after the entry fade
    evidence.video.push({ step: 'tablet render plays (no page click; playwright evaluate marks activation, see landing-autoplay for the no-gesture proof)', ...tablet });
    await page.setViewportSize({ width: 1366, height: 768 });
    await playing(page, 'landing-atmosphere-wide-v1.mp4'); await page.waitForTimeout(1000); await page.screenshot({ path: join(out, 'video-laptop.png') });
    evidence.video.push({ step: 'tablet to wide swaps the render', ...await state(page) });
    await page.setViewportSize({ width: 820, height: 1180 });
    await page.waitForFunction(() => document.querySelector('.story-video').paused && !document.documentElement.dataset.bgVideo);
    await stillIs(page, 'landing-atmosphere-portrait-v1.webp');
    const portrait = await state(page);
    evidence.video.push({ step: 'portrait stops the render and uses the portrait still', ...portrait });
    await page.setViewportSize({ width: 1180, height: 820 }); await playing(page, 'landing-atmosphere-tablet-v1.mp4');
    evidence.video.push({ step: 'back to tablet', ...await state(page) });
    // A shape change behind an open dialog must not leave the other shape's render over the still.
    await page.locator('[data-dialog="settings-dialog"]').click(); await page.locator('#settings-dialog[open]').waitFor();
    await page.waitForFunction(() => document.querySelector('.story-video').paused);
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.waitForFunction(() => !document.documentElement.dataset.bgVideo);
    await stillIs(page, 'landing-atmosphere-wide-v1.webp');
    const behind = await state(page);
    evidence.video.push({ step: 'shape change behind a dialog hides the old render', ...behind });
    await page.keyboard.press('Escape'); await playing(page, 'landing-atmosphere-wide-v1.mp4');
    evidence.video.push({ step: 'closing the dialog plays the matching render', ...await state(page) });
    // Hidden tab and settings changes.
    await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); });
    await page.waitForFunction(() => document.querySelector('.story-video').paused);
    await page.evaluate(() => { delete document.visibilityState; document.dispatchEvent(new Event('visibilitychange')); });
    await playing(page, 'landing-atmosphere-wide-v1.mp4');
    evidence.video.push({ step: 'hidden tab pauses and returns', ...await state(page) });
    await page.locator('[data-dialog="settings-dialog"]').click(); await page.locator('[data-setting-page="screen"]').click();
    await page.locator('#motion-preference').selectOption('reduce');
    await page.waitForFunction(() => !document.documentElement.dataset.bgVideo && document.querySelector('.story-video').paused);
    evidence.video.push({ step: 'choosing reduced motion returns to the still', ...await state(page) });
    await page.context().close();
  }
  for (const [name, options, size] of [['reduced motion', { reduced: true }, { width: 1180, height: 820 }], ['save data', { reduced: false, saveData: true }, { width: 1180, height: 820 }], ['portrait', { reduced: false }, { width: 820, height: 1180 }]]) {
    const { page, requested } = await open(size, options);
    await page.goto(origin); await settle(page); await page.waitForTimeout(600);
    const value = await state(page); assert.equal(value.src, null, name); assert.equal(value.flag, null, name);
    assert(![...requested].some(path => path.endsWith('.mp4')), `${name}: no render requested`);
    if (name === 'portrait') assert(![...requested].some(path => path.includes('wide')), 'portrait fetches no wide art');
    evidence.video.push({ step: `${name}: still only`, ...value, requested: [...requested] });
    await page.context().close();
  }
  {
    const { page } = await open({ width: 1180, height: 820 }, { reduced: false });
    await page.route('**/landing-atmosphere-*.mp4', route => route.abort());
    await page.goto(origin); await settle(page); await page.waitForTimeout(800);
    const value = await state(page); assert.equal(value.flag, null); assert.equal(value.still, 'landing-atmosphere-tablet-v1.webp');
    await page.screenshot({ path: join(out, 'video-error-still.png') });
    await page.locator('[data-mode="solo"]').click(); await page.waitForURL(/#solo$/);
    evidence.video.push({ step: 'render fails: same-shape still, entry works', ...value });
    await page.context().close();
  }
  assert.deepEqual(evidence.errors, []);
  evidence.result = 'pass';
} catch (error) {
  evidence.result = 'fail'; evidence.error = error.stack;
  for (const [index, p] of browser.contexts().flatMap(c => c.pages()).entries()) await p.screenshot({ path: join(out, `failure-${index}.png`) }).catch(() => {});
  throw error;
} finally {
  await writeFile(join(out, 'evidence.json'), JSON.stringify(evidence, null, 2));
  await browser.close(); server.closeAllConnections(); await new Promise(done => server.close(done));
}
