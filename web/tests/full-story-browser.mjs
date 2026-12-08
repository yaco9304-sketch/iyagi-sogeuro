import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium, webkit } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { fullStories } from '../dist/full-story.js';
import { fullStoryPages } from '../src/books/full-story-pages.ts';
import { createEnsembleWorld, ensembleNode, ensembleChoices, ensembleStep } from '../dist/ensemble-engine.js';
import { openSoloBook } from './book-selection-journey.mjs';

const out = process.env.IYAGI_QA_OUTPUT;
assert(out);
await mkdir(out, { recursive: true });
const server = createServer({ store: new RoomStore() });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const results = [];
try {
  for (const [type, engine] of [['chromium', chromium], ['webkit', webkit]]) {
    const browser = await engine.launch(type === 'chromium' ? {
      executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    } : {});
    try {
      for (const [work, book] of Object.entries(fullStories)) {
        const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
        const page = await context.newPage(), errors = [];
        page.setDefaultTimeout(10000);
        page.on('pageerror', error => errors.push(error.message));
        await page.goto(base);
        await page.locator('[data-mode="solo"]').click();
        await openSoloBook(page, work);
        const trigger = page.locator(`[data-full-story="${work}"]:visible`);
        await trigger.click();
        const dialog = page.locator('.full-story-reader[open]');
        await dialog.waitFor();
        assert(!await dialog.getByText(book.source, { exact: true }).count());
        const paragraphs = dialog.locator('article p');
        const contents = dialog.getByText('목차', { exact: true });
        const pages = fullStoryPages(book.chapters);
        const videos = [];
        assert.deepEqual(await paragraphs.allTextContents(), pages[0].paragraphs);
        const next = dialog.getByRole('button', { name: '다음 쪽', exact: true });
        await next.click();
        assert(await dialog.locator('h3').evaluate(heading => document.activeElement === heading));
        await page.setViewportSize({ width: 844, height: 390 });
        assert.deepEqual(await paragraphs.allTextContents(), pages[1].paragraphs);
        await page.keyboard.press('Escape');
        assert(await trigger.evaluate(button => document.activeElement === button));
        await trigger.click();
        assert.deepEqual(await paragraphs.allTextContents(), pages[1].paragraphs);
        await page.setViewportSize({ width: 390, height: 844 });
        assert(await dialog.evaluate(reader => reader.scrollWidth <= reader.clientWidth + 1));
        if (work === 'honggildong-v3') await page.screenshot({ path: `${out}/${type}-honggildong.png` });
        for (const illustration of book.illustrations) {
          const matches = pages.flatMap((part, index) => part.paragraphs.some(paragraph => paragraph.includes(illustration.at)) ? [index] : []);
          assert.equal(matches.length, 1, illustration.src);
          const [target] = matches;
          const start = pages.findIndex(part => part.chapter === pages[target].chapter);
          await contents.click();
          await dialog.getByRole('button', { name: pages[target].title, exact: true }).click();
          for (let index = start; index < target; index++) await next.click();
          const plate = dialog.getByRole('img', { name: illustration.alt, exact: true });
          const evidence = await plate.evaluate(async img => {
            await img.decode();
            return { width: img.naturalWidth, height: img.naturalHeight, paragraph: img.previousElementSibling?.textContent };
          });
          assert.equal(evidence.width, illustration.width);
          assert.equal(evidence.height, illustration.height);
          assert(evidence.paragraph.includes(illustration.at));
          assert(await dialog.evaluate(reader => reader.scrollWidth <= reader.clientWidth + 1));
          if (illustration.motion) {
            const playerToggle = dialog.getByText('이 장면 영상 보기', { exact: true });
            const video = dialog.locator('article video');
            assert.equal(await video.isVisible(), false);
            assert(await video.evaluate(player => player.paused && !player.autoplay && player.preload === 'none'));
            await playerToggle.click();
            assert(await video.isVisible());
            await video.evaluate(player => player.play());
            await page.waitForFunction(() => document.querySelector('.full-story-reader[open] video').currentTime > 0);
            assert.equal(await video.getAttribute('src'), illustration.motion);
            await playerToggle.click();
            await page.waitForFunction(() => document.querySelector('.full-story-reader[open] video').paused);
            videos.push(illustration.motion);
          }
          if (illustration.src.includes('honggildong-eight')) {
            await plate.scrollIntoViewIfNeeded();
            await page.screenshot({ path: `${out}/${type}-illustrated-phone.png` });
            await page.setViewportSize({ width: 1024, height: 768 });
            assert(await plate.isVisible());
            assert(await dialog.evaluate(reader => reader.scrollWidth <= reader.clientWidth + 1));
            await plate.scrollIntoViewIfNeeded();
            await page.screenshot({ path: `${out}/${type}-illustrated-tablet.png` });
            await page.setViewportSize({ width: 390, height: 844 });
          }
        }
        await contents.click();
        const finalChapter = pages.findIndex(part => part.chapter === book.chapters.length - 1);
        await dialog.getByRole('button', { name: pages[finalChapter].title, exact: true }).click();
        assert.deepEqual(await paragraphs.allTextContents(), pages[finalChapter].paragraphs);
        for (let index = finalChapter + 1; index < pages.length; index++) {
          await next.click();
          assert.deepEqual(await paragraphs.allTextContents(), pages[index].paragraphs);
        }
        await dialog.getByRole('button', { name: '읽기 마치기' }).click();
        let world = createEnsembleWorld(work, ['me', 'partner']);
        while (world.node !== 'end') world = ensembleStep(world, ensembleNode(world).actor, ensembleChoices(world)[0].id);
        await page.evaluate(({ key, world }) => localStorage.setItem(key, JSON.stringify({ id: 'full-story-finished', world })), {
          key: `iyagi-ensemble-solo-v1:${work}:seat0`, world,
        });
        await page.goto(`${base}/ensemble.html?solo=${work}&seat=0`);
        await page.getByRole('button', { name: '이어하기', exact: true }).click();
        await page.locator('#open-reading').click();
        const excerpt = page.locator('#reading:modal');
        await excerpt.getByRole('button', { name: '원작 전체 읽기 · 현대어판', exact: true }).click();
        await dialog.waitFor();
        assert(!await dialog.getByText(book.source, { exact: true }).count());
        assert.deepEqual(await paragraphs.allTextContents(), pages.at(-1).paragraphs);
        await page.keyboard.press('Escape');
        await excerpt.waitFor();
        assert((await excerpt.locator('#reading-title').innerText()).length);
        assert.doesNotMatch(await excerpt.textContent(), /보관 전사|스캔 PDF|Project Gutenberg|원작 위치|출처/);
        await page.keyboard.press('Escape');
        assert.deepEqual(errors, []);
        results.push({ type, work, chapters: book.chapters.length, pages: pages.length, illustrations: book.illustrations.length, videos, entry: true, ending: true, rotation: true, keyboard: true, restored: true, studentExcerptWithoutCitation: true });
        await context.close();
      }
    } finally { await browser.close(); }
  }
} finally {
  await writeFile(`${out}/browser.json`, JSON.stringify(results, null, 2) + '\n');
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
console.log(JSON.stringify(results));
