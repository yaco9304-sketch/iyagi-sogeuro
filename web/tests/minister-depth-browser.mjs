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
const result = { journeys: [], frames: [], errors: [] };
const originalText = '제 눈에는 여전히 옷감이 보이지 않습니다. 조금 더 살펴보겠습니다.';
async function read(page, label) {
  for (let n = 0; n < 14; n++) {
    const measure = await page.evaluate(() => {
      const pane = document.querySelector('.experience');
      return { horizontal: document.documentElement.scrollWidth - innerWidth, scroll: pane.scrollHeight - pane.clientHeight };
    });
    result.frames.push({ label, ...measure });
    assert(measure.horizontal <= 1);
    if (page.viewportSize().width >= 768) assert(measure.scroll <= 1, `${label} scroll ${measure.scroll}`);
    const next = page.locator('[data-conversation=next]:visible');
    if (!await next.count()) return;
    await next.click();
  }
  throw Error('reading did not finish');
}
async function act(page, id) {
  await read(page, id);
  await page.locator(`input[name=character-action][value="${id}"]`).check();
  await page.locator('[data-character=commit]').click();
}
try {
  for (const viewport of [{width:1024,height:768}, {width:1366,height:768}, {width:768,height:1024}, {width:390,height:844}]) {
    for (const known of [true, false]) {
      const ctx = await browser.newContext({ viewport, reducedMotion: 'reduce' });
      const page = await ctx.newPage(); page.on('pageerror', error => result.errors.push(error.message));
      await page.goto(`http://127.0.0.1:${server.address().port}/#character-experience:emperor-clothes-v1/emperor-minister`);
      await page.waitForSelector('.conversation-stage'); await page.evaluate(() => document.fonts.ready);
      await read(page, 'opening'); await page.locator('[data-character=begin]').click();
      await act(page, known ? 'e-detail' : 'e-unseen'); await act(page, 'e-check');
      await read(page, 'report'); await page.locator('[value=e-report-heard]').check();
      const preview = await page.locator('[data-character-speech]').textContent();
      assert.equal(preview.includes('은빛 덩굴무늬'), known);
      await page.locator('[data-character=commit]').click();
      await act(page, 'e-admit'); await read(page, 'emperor-asks');
      assert.match(await page.locator('.conversation-other').textContent(), /그대는 보이지 않았다고/);
      assert.match(await page.locator('.conversation-other').textContent(), /임금 · 내 곁에서/);
      assert(await page.locator('.conversation-other[data-offscreen] img').evaluate(img => img.complete && img.naturalWidth > 0));
      if (known && viewport.width === 1024) await page.screenshot({ path: fileURLToPath(new URL('tablet-emperor-asks.png', out)) });
      await page.locator('[value=e-wait]').check(); await page.locator('[data-character=edit]').click();
      await page.locator('#character-authored').fill(originalText);
      await page.reload(); await page.locator('[data-record-action=resume]').click();
      assert.equal(await page.locator('#character-authored').inputValue(), originalText);
      await page.setViewportSize({ width: viewport.height, height: viewport.width });
      assert.equal(await page.locator('#character-authored').inputValue(), originalText);
      await page.setViewportSize(viewport);
      await page.locator('[data-character=commit]').click(); await read(page, 'ending');
      await page.locator('[data-character=original]').click();
      for (let i = 0; i < 3; i++) await page.locator('[data-character=next]').click();
      assert.match(await page.locator('.palace-source-text').textContent(), /임금의 속생각/);
      if (known && viewport.width === 1366) await page.screenshot({ path: fileURLToPath(new URL('laptop-original.png', out)) });
      await page.locator('[data-character=next]').click();
      await page.locator('.experience-finish textarea').fill('임금도 안 보였다는 것을 읽고 앞에서 들은 칭찬을 다시 생각했다.');
      await page.locator('[data-record-action=finish-activity]').click();
      assert(await page.locator('.experience-done').isVisible());
      const record = await page.evaluate(() => JSON.parse(localStorage.getItem('iyagi-experience-records-v1')).records.at(-1));
      assert.equal(record.attempt.version, 'minister-conversation-v4');
      assert.equal(record.attempt.state.history.at(-1).speech, originalText);
      assert.equal(record.attempt.state.history.length, 5);
      await page.locator('[data-record-action=open-record]').click(); await page.reload();
      await page.waitForSelector('#chapter-title');
      assert.match(await page.locator('.experience').textContent(), /임금도 안 보였다는 것을/);
      result.journeys.push({ viewport, known, preview, script: record.script, draftReloadRotation: true, finishedReopened: true });
      await ctx.close();
    }
  }
  assert.deepEqual(result.errors, []);
  console.log('8 journeys: information → report → remembered speech → authored response → reload/rotation → source → saved interpretation');
} finally {
  await writeFile(new URL('results.json', out), JSON.stringify(result, null, 2));
  await browser.close(); server.closeAllConnections(); await new Promise(resolve => server.close(resolve));
}
