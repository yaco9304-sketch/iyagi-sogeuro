import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { episodes } from '../dist/episode-registry.js';

const out = process.env.IYAGI_QA_OUTPUT;
if (!out) throw Error('IYAGI_QA_OUTPUT required');
await mkdir(out, { recursive: true });
const data = JSON.parse(await readFile(new URL('../dist/literary-reader-data.json', import.meta.url)));
const server = createServer({ store: new RoomStore() });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const checks = [], errors = [];
try {
  assert.deepEqual(episodes.map(e => e.title), ['토끼전', '홍길동전', '행복한 왕자', '만년 샤쓰', '벌거벗은 임금님']);
  for (const width of [320, 390, 1280]) {
    const context = await browser.newContext({ viewport: { width, height: width < 500 ? 740 : 900 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(`${origin}/#reading-preview`);
    await page.locator('[data-reader="next"]').click();
    await page.evaluate(() => document.fonts.ready);
    for (const [id, passages] of [['r01', ['r01', 'r02', 'r03']], ['r04', ['r04']]]) {
      assert.equal(await page.locator('.reader-sheet').getAttribute('data-reader-position'), id);
      const art = page.locator('.reader-scene img');
      await art.evaluate(image => image.decode());
      assert.equal(await art.evaluate(image => image.naturalWidth), 1536);
      assert.equal(await page.locator('.reader-background').getAttribute('open'), null);
      await page.screenshot({ path: `${out}/${width}-${id}.png` });
      await page.locator('.reader-background summary').click();
      const detail = await page.locator('.reader-background').textContent();
      for (const sourceId of passages) {
        for (const block of data.pages.find(p => p.id === sourceId).blocks) assert(detail.includes(block.text));
      }
      await page.locator('.reader-background summary').click();
      await page.locator('[data-reader="next"]').click();
    }
    assert.equal(await page.locator('.reader-sheet').getAttribute('data-reader-position'), 'd1');
    assert.equal(await page.locator('[name="reader-choice"]').count(), 3);
    assert.match(await page.locator('.reader-instruction').textContent(), /이집트.*지쳤고.*춥다.*루비/);
    checks.push({ width, twoScenesBeforeChoice: true, allOriginalPassagesAvailable: true, imagesDecoded: true });
    await context.close();
  }
  const context = await browser.newContext({ viewport: { width: 390, height: 740 } });
  const page = await context.newPage();
  await page.route('**/assets/reading/*.webp', route => route.abort());
  await page.goto(`${origin}/#reading-preview`);
  await page.locator('[data-reader="next"]').click();
  assert.match(await page.locator('.reader-scene-copy').textContent(), /이집트.*왕자가 울고/s);
  assert.match(await page.locator('.reader-scene img').getAttribute('alt'), /두 푸른 눈.*루비/);
  await page.locator('[data-reader="next"]').click();
  assert.match(await page.locator('.reader-scene-copy').textContent(), /열이 나.*움직일 수 없어.*루비/s);
  assert.match(await page.locator('.reader-heading').textContent(), /왕자에게 들은 말.*각색/);
  await page.locator('[data-reader="next"]').click();
  await page.locator('[name="reader-choice"][value="b"]').check();
  await page.locator('[data-reader="commit"]').click();
  assert.equal(await page.locator('.reader-sheet').getAttribute('data-reader-position'), 'b1');
  checks.push({ imagesBlocked: true, criticalFactsAndChoiceRemainAvailable: true, catalogueCount: episodes.length });
  await context.close();
  assert.deepEqual(errors, []);
  await writeFile(`${out}/evidence.json`, JSON.stringify({ result: 'pass', checks, errors }, null, 2));
  console.log('First-person scenes, source disclosure, image failure and five-work catalogue: pass');
} catch (error) {
  await writeFile(`${out}/failure.json`, JSON.stringify({ error: error.stack, checks, errors }, null, 2));
  console.error(error); process.exitCode = 1;
} finally {
  await browser.close(); server.closeAllConnections(); server.close();
}
