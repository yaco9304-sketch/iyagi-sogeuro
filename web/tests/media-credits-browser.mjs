import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { episodes } from '../dist/episode-registry.js';
import { mediaCredits } from '../dist/asset-credits-data.js';
import { commonMusic, landingMusic, workMusic } from '../dist/music-registry.js';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { openSoloBook, selectSoloRole } from './book-selection-journey.mjs';

const out = process.env.IYAGI_QA_OUTPUT;
assert(out);
await mkdir(out, { recursive: true });
const server = process.env.IYAGI_QA_ORIGIN ? null : createServer({ store: new RoomStore() });
if (server) await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = process.env.IYAGI_QA_ORIGIN || `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const results = { credits: [], portraits: [], reading: [], errors: [] };
const context = await browser.newContext({ viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce' });
const page = await context.newPage();
page.setDefaultTimeout(10000);
page.on('pageerror', error => results.errors.push(error.message));

async function dimensions(locator, background = false) {
  await locator.scrollIntoViewIfNeeded();
  return locator.evaluate(async (element, background) => {
    if (!background) await element.decode();
    const style = getComputedStyle(element);
    const src = background ? style.backgroundImage.match(/url\(["']?(.*?)["']?\)/)?.[1] : element.currentSrc;
    if (!src) throw Error('Image source is missing');
    const image = new Image();
    image.src = src;
    await image.decode();
    const bounds = element.getBoundingClientRect();
    return {
      file: new URL(image.src).pathname.split('/').at(-1),
      natural: [image.naturalWidth, image.naturalHeight],
      rendered: [bounds.width, bounds.height],
      horizontalOverflow: document.documentElement.scrollWidth - innerWidth,
    };
  }, background);
}

try {
  for (const [width, height] of [[1024, 768], [390, 844]]) {
    await page.setViewportSize({ width, height });
    await page.goto(origin);
    const trigger = page.locator('[data-dialog=sources-dialog]');
    await trigger.click();
    const sources = page.locator('#sources-dialog:modal');
    await sources.locator('[data-reading-credit]').first().waitFor();
    assert.equal(await sources.locator('[data-reading-credit]').count(), 5);
    for (const work of episodes) {
      const section = sources.locator('section').filter({
        has: page.getByRole('heading', { name: work.title, exact: true }),
      });
      const original = section.getByRole('link', { name: work.source.title, exact: true });
      assert(await original.isVisible(), work.title);
      assert.equal(await original.getAttribute('href'), work.source.url, work.title);
    }
    const expectedLinks = [
      ...episodes.map(work => work.source.url),
      ...mediaCredits.fonts.map(font => font.url),
      ...[landingMusic, commonMusic, ...Object.values(workMusic)].flatMap(track => [track.sourcePage, track.licenseUrl]),
      'https://opengameart.org/content/10-book-page-flips',
      'https://kenney.nl/assets/interface-sounds',
    ];
    const links = await sources.locator('a[href^="https:"]').evaluateAll(anchors =>
      anchors.map(anchor => anchor.getAttribute('href')));
    assert.deepEqual(links.sort(), expectedLinks.sort());
    const media = sources.getByText('AI 생성 그림·영상', { exact: true });
    await media.focus();
    await page.keyboard.press('Enter');
    const reaction = sources.getByText(/swallow-question-ruby-v2\.mp4/);
    await reaction.scrollIntoViewIfNeeded();
    assert(await reaction.isVisible());
    assert.match(await sources.textContent(), /Google Flow · FFmpeg 편집 · Veo 3\.1 - Lite/);
    const higgsfieldCredit = sources.getByText('체험 반응 영상 · Higgsfield · FFmpeg 편집 · Kling 4.0', { exact: true });
    const higgsfieldFiles = higgsfieldCredit.locator('xpath=following-sibling::p[1]');
    assert(await higgsfieldCredit.isVisible());
    assert(await higgsfieldFiles.isVisible());
    assert.deepEqual((await higgsfieldFiles.textContent()).split(', '), [
      'first-sapphire-request-v1.mp4',
      'gold-leaf-request-v2.mp4',
      'last-sapphire-request-v1.mp4',
      'prince-ruby-request-v1.mp4',
      'ruby-departure-v1.mp4',
      'sapphire-roof-v2.mp4',
      'swallow-accept-ruby-v2.mp4',
      'swallow-leave-empty-v1.mp4',
      'swallow-refuse-ruby-v2.mp4',
      'swallow-rest-ledge-v1.mp4',
    ]);
    assert(await sources.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
    await page.screenshot({ path: `${out}/credits-${width}.png` });
    await page.keyboard.press('Escape');
    assert(await trigger.evaluate(el => document.activeElement === el));
    results.credits.push({ width, height, works: episodes.length, links: links.length, keyboardDisclosure: true, focusRestored: true });

    for (const [work, roles] of [
      ['palace-draft-v4', ['rabbit', 'turtle', 'king']],
      ['honggildong-v3', ['gildong', 'father']],
      ['happy-prince-v1', ['prince-statue']],
      ['everlasting-shirt-v1', ['shirt-changnam']],
      ['emperor-clothes-v1', ['emperor-minister']],
    ]) {
      await page.goto(origin + '/#solo');
      await openSoloBook(page, work);
      for (const role of roles) {
        await selectSoloRole(page, role);
        const portrait = page.locator(`.role-picker [data-portrait="${role}"]`);
        const view = await dimensions(portrait, true);
        assert(view.natural.every(n => n > 0) && view.rendered.every(n => n > 0));
        assert(view.horizontalOverflow <= 1, role);
        if (role === 'rabbit' || role === 'gildong') await page.screenshot({ path: `${out}/${role}-${width}.png` });
        results.portraits.push({ work, role, width, ...view });
      }
    }
  }

  await page.goto(origin + '/#tokki-experience');
  const journey = page.locator('img[src$="/tokki-turtle-departs-v2.webp"]:visible');
  await journey.waitFor();
  for (const [width, height] of [[390, 844], [1024, 768]]) {
    await page.setViewportSize({ width, height });
    const view = await dimensions(journey);
    assert(view.rendered.every(n => n > 0) && view.horizontalOverflow <= 1);
    const contained = Math.abs(view.rendered[0] / view.rendered[1] - view.natural[0] / view.natural[1]) < .035;
    assert(contained, JSON.stringify(view));
    await page.screenshot({ path: `${out}/turtle-departure-${width}.png` });
    results.reading.push({ width, height, ...view });
  }
  assert.deepEqual(results.errors, []);
  results.passed = true;
} finally {
  await writeFile(`${out}/results.json`, JSON.stringify(results, null, 2));
  await browser.close();
  if (server) {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
  }
}
console.log(JSON.stringify(results));
