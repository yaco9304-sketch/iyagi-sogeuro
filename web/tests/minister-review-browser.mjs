import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';

const out = new URL('../../output/development/learning-depth-l1-2026-11-11/main-fixes/browser/', import.meta.url);
await mkdir(out, { recursive: true });
const server = createServer({ store: new RoomStore() });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const browser = await chromium.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const results = { journeys: [], frames: [], errors: [] };
let label;
async function read(page, enlarged) {
  for (let i = 0; i < 14; i++) {
    const geometry = await page.evaluate(() => {
      const pane = document.querySelector('.experience');
      return { horizontal: document.documentElement.scrollWidth - innerWidth, scroll: pane.scrollHeight - pane.clientHeight };
    });
    results.frames.push({ label, ...geometry });
    assert(geometry.horizontal <= 1);
    if (page.viewportSize().width >= 768 && !enlarged) assert(geometry.scroll <= 1, `${label}: ${geometry.scroll}`);
    const next = page.locator('[data-conversation=next]:visible');
    if (!await next.count()) return;
    await next.click();
  }
  throw Error('unreachable action');
}
async function act(page, id, enlarged) {
  await read(page, enlarged);
  await page.locator(`input[value="${id}"]`).check();
  await page.locator('[data-character=commit]').click();
}
try {
  const sizes = [{width:1024,height:768}, {width:1366,height:768}, {width:768,height:1024}, {width:390,height:844}];
  const cases = sizes.flatMap(viewport => [true, false, 'ask'].map(known => ({viewport, known, enlarged:false})));
  cases.push({viewport:sizes[0],known:false,enlarged:true}, {viewport:sizes[3],known:'ask',enlarged:true});
  for (const {viewport, known, enlarged} of cases) {
    label = `${viewport.width}-${known}-${enlarged ? '125' : '100'}`;
    const ctx = await browser.newContext({viewport, reducedMotion:'reduce'});
    const page = await ctx.newPage(); page.on('pageerror', e => results.errors.push(e.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/#character-experience:emperor-clothes-v1/emperor-minister`);
    await page.waitForSelector('.conversation-stage'); await page.evaluate(() => document.fonts.ready);
    if (enlarged) {
      await page.getByRole('button', {name:'설정',exact:true}).click();
      await page.locator('#text-size').fill('125');
      await page.locator('#reading-background').selectOption('contrast');
      await page.keyboard.press('Escape');
    }
    await read(page,enlarged); await page.locator('[data-character=begin]').click();
    await act(page, known === true ? 'e-detail' : 'e-unseen', enlarged);
    await act(page, 'e-check', enlarged); await read(page,enlarged);
    await page.locator('[value=e-report-praise]').check();
    assert.equal((await page.locator('[data-character-speech]').textContent()).includes('은빛'), known === true);
    await page.locator('[data-character=commit]').click(); await read(page,enlarged);
    assert.match(await page.locator('.conversation-other').textContent(), /임금 · 문가에서/);
    assert(await page.locator('.conversation-speaker-portrait').evaluate(img => img.complete && img.naturalWidth > 0));
    if (known !== true) {
      assert.match(await page.locator('.conversation-other').textContent(), /어떤 빛깔과 무늬/);
      assert.equal(await page.locator('.conversation-actions input[name=character-action]').count(), 2);
      if (viewport.width === 1024 || (enlarged && viewport.width === 390)) await page.screenshot({path:fileURLToPath(new URL(`praise-${label}.png`, out))});
      await act(page, known === 'ask' ? 'e-ask-detail' : 'e-no-detail', enlarged); await read(page,enlarged);
      if (known === 'ask') {
        assert.match(await page.locator('.conversation-other').textContent(), /직공/);
        assert.equal(await page.locator('.conversation-speaker-portrait').count(), 0);
      }
    }
    await page.locator('[data-character=original]').click();
    for (let i = 0; i < 4; i++) await page.locator('[data-character=next]').click();
    assert.match(await page.locator('.experience').textContent(), /3 \/ 4쪽/);
    assert.match(await page.locator('.experience').textContent(), /내 체험에서/);
    results.journeys.push({viewport,known,enlarged,comparisonPage:3,completed:true});
    await ctx.close();
  }
  assert.deepEqual(results.errors,[]);
  console.log(`${results.journeys.length} praise journeys passed, including unknown-color answers and 125% high contrast.`);
} finally {
  await writeFile(new URL('review-results.json',out),JSON.stringify(results,null,2));
  await browser.close(); server.closeAllConnections(); await new Promise(resolve => server.close(resolve));
}
