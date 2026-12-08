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
async function resize(page, width, height, scale = 1) {
  await page.setViewportSize({width, height});
  await page.evaluate(async scale => {
    document.documentElement.style.setProperty('--read-scale', String(scale));
    await document.fonts.ready;
    await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
  }, scale);
}
async function visibleLeaf(dialog) {
  return dialog.locator('article').evaluate(article => {
    const pane = article.closest('.full-story-content'), bounds = pane.getBoundingClientRect();
    const lines = [...article.querySelectorAll('p')].flatMap(p => {
      const range = document.createRange();
      range.selectNodeContents(p);
      return [...range.getClientRects()];
    });
    return {page: Number(article.dataset.sourcePage), offset: Number(article.dataset.sourceOffset),
      fits: lines.every(r => r.bottom <= bounds.bottom + 1 && r.right <= bounds.right + 1) && pane.scrollHeight <= pane.clientHeight + 1,
      text: [...article.querySelectorAll('p')].map(p => p.textContent).join('')};
  });
}
const compact = text => text.replace(/\s+/gu, '');
try {
  for (const [type, engine] of [['chromium', chromium], ['webkit', webkit]]) {
    const browser = await engine.launch(type === 'chromium' ? {
      executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    } : {});
    try {
      for (const [work, book] of Object.entries(fullStories)) {
        const context = await browser.newContext({ viewport: { width: 844, height: 390 }, reducedMotion: 'reduce' });
        const page = await context.newPage(), errors = [];
        page.setDefaultTimeout(10000);
        page.on('pageerror', error => errors.push(error.message));
        await page.goto(base);
        await page.locator('[data-mode="solo"]').click();
        await openSoloBook(page, work);
        const trigger = page.locator(`[data-full-story="${work}"]:visible`);
        const pages = fullStoryPages(book.chapters);
        const storageKey = 'iyagi-full-story-v1:' + work;
        await page.evaluate(key => localStorage.setItem(key,'2'), storageKey);
        await trigger.click();
        const dialog = page.locator('.full-story-reader[open]');
        await dialog.locator('article').waitFor();
        assert(!await dialog.getByText(book.source, { exact: true }).count());
        assert.equal((await visibleLeaf(dialog)).page, 2, 'old numeric bookmark');
        const next = dialog.getByRole('button', {name:'다음 쪽', exact:true});
        const firstChapter = async () => {
          await dialog.getByText('목차', {exact:true}).click();
          await dialog.getByRole('button', {name:pages[0].title, exact:true}).click();
        };
        for (const [width,height,scale] of [[667,375,1],[844,390,1],[1024,768,1],[1366,768,1],[667,375,1.25]]) {
          await resize(page,width,height,scale);
          await firstChapter();
          let leaf = await visibleLeaf(dialog);
          while (leaf.page < 3) {
            assert(leaf.fits, work + ' overflow at ' + width + '×' + height + ', scale ' + scale + ', source page ' + (leaf.page+1));
            await next.click();
            leaf = await visibleLeaf(dialog);
          }
        }
        await resize(page,844,390);
        await firstChapter();
        await next.click();
        const beforeResize = await visibleLeaf(dialog);
        assert(await dialog.locator('article h3').evaluate(el => el === document.activeElement));
        await resize(page,1024,768);
        const tablet = await visibleLeaf(dialog);
        assert.equal(tablet.page,beforeResize.page);
        assert(tablet.offset <= beforeResize.offset);
        await resize(page,844,390,1.25);
        const enlarged = await visibleLeaf(dialog);
        assert.equal(enlarged.page,beforeResize.page);
        assert(enlarged.fits && enlarged.offset <= beforeResize.offset,
          work + ' / ' + type + ' larger type at source ' + enlarged.page + ', offset ' + beforeResize.offset + ' → ' + enlarged.offset + ', fits ' + enlarged.fits);
        await page.keyboard.press('Escape');
        assert(await trigger.evaluate(el => el === document.activeElement));
        await trigger.click();
        await resize(page,844,390);
        assert.deepEqual(await visibleLeaf(dialog),beforeResize,'same passage after rotating and reopening the book');
        if (work === 'honggildong-v3') await page.screenshot({path:out + '/' + type + '-honggildong.png'});
        await firstChapter();

        const seen = [], videos = [];
        let narrative = '', count = 0, lastLeaf;
        await dialog.locator('nav span').filter({hasText:/\d+ \/ \d+쪽/}).waitFor();
        const pageCount = Number((await dialog.locator('nav span').innerText()).split('/')[1].replace('쪽','').trim());
        for (let i=0; i<pageCount; i++) {
          lastLeaf = await visibleLeaf(dialog);
          assert(lastLeaf.fits, work + ' modern text on page ' + (i+1));
          narrative += lastLeaf.text;
          const plate = dialog.locator('article img');
          if (await plate.count()) {
            const image = await plate.evaluate(async img => {
              await img.decode();
              const rect = img.getBoundingClientRect(), pane = img.closest('.full-story-content').getBoundingClientRect();
              return {src:img.getAttribute('src'), alt:img.alt, width:img.naturalWidth,height:img.naturalHeight, fits:rect.height>0 && rect.bottom<=pane.bottom+1};
            });
            const art = book.illustrations.find(a => a.src === image.src);
            assert(art && image.fits);
            assert.equal(image.alt,art.alt);
            assert.equal(image.width,art.width);
            assert.equal(image.height,art.height);
            assert(compact(narrative).includes(compact(art.at)), 'illustration follows its passage');
            seen.push(image.src);
            if (art.motion) {
              await dialog.getByRole('button',{name:'이 장면 영상 보기'}).click();
              const video = dialog.locator('article video');
              assert(await video.isVisible());
              assert.equal(await video.getAttribute('src'),art.motion);
              await video.evaluate(v=>v.play());
              await page.waitForFunction(()=>document.querySelector('.full-story-reader[open] video')?.currentTime>0);
              await dialog.getByRole('button',{name:'삽화 보기'}).click();
              assert.equal(await video.count(),0);
              videos.push(art.motion);
            }
          }
          count++;
          if (i+1<pageCount) await next.click();
        }
        assert.equal(compact(narrative),compact(book.chapters.map(c=>c[1]).join('')),work + ' complete text, in order, exactly once');
        assert.deepEqual(seen.sort(), book.illustrations.map(a=>a.src).sort());
        assert(count>=pages.length);

        if (work === 'palace-draft-v4') {
          await dialog.getByRole('button',{name:'판본 원문 보기'}).click();
          const scan = dialog.locator('.original-manuscript');
          await scan.evaluate(img=>img.decode());
          await context.route('**/originals/tosaeng/2.webp',route=>route.abort(),{times:1});
          await dialog.getByRole('button',{name:'다음 쪽',exact:true}).click();
          await dialog.getByRole('alert').waitFor();
          assert.match(await dialog.locator('nav span').innerText(),/2 \/ 69/);
          const retry = dialog.getByRole('button',{name:'다시 불러오기'});
          await retry.focus(); await page.keyboard.press('Enter');
          await scan.evaluate(img=>img.decode());
          assert(await dialog.locator('article h3').evaluate(el => el === document.activeElement));
          assert.equal(await scan.getAttribute('alt'),'토생전 필사본 2쪽');
          await context.setOffline(true);
          await dialog.getByRole('button',{name:'다음 쪽',exact:true}).click();
          await dialog.getByRole('alert').waitFor();
          await context.setOffline(false);
          await scan.evaluate(img=>img.decode());
          assert.equal(await scan.getAttribute('alt'),'토생전 필사본 3쪽');
          await context.route('**/originals/tosaeng/4.webp', route => route.abort(), {times:1});
          await dialog.getByRole('button',{name:'다음 쪽',exact:true}).click();
          await dialog.getByRole('alert').waitFor();
          await scan.waitFor(); await scan.evaluate(img => img.decode());
          assert.equal(await scan.getAttribute('alt'),'토생전 필사본 4쪽');

          await dialog.getByRole('button',{name:'현대어로 읽기'}).click();
          await dialog.locator('article h3').waitFor();
          assert.deepEqual(await visibleLeaf(dialog),lastLeaf);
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
        assert((await visibleLeaf(dialog)).fits);
        await dialog.getByRole('button', {name:'읽기 마치기'}).waitFor();
        await page.keyboard.press('Escape');
        await excerpt.waitFor();
        assert((await excerpt.locator('#reading-title').innerText()).length);
        assert.doesNotMatch(await excerpt.textContent(), /보관 전사|스캔 PDF|Project Gutenberg|원작 위치|출처/);
        await page.keyboard.press('Escape');
        assert.deepEqual(errors, []);
        results.push({ type, work, chapters: book.chapters.length, pages: count, illustrations: book.illustrations.length, videos, entry: true, ending: true, rotation: true, keyboard: true, restored: true, studentExcerptWithoutCitation: true });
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
