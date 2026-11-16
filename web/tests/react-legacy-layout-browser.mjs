import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
const out = process.env.IYAGI_QA_OUTPUT; assert(out); await mkdir(out, { recursive: true });
const server = createServer({ store: new RoomStore() }); await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`, browser = await chromium.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const report = { cases: [], errors: [], scope: 'Chrome emulated tablet/laptop/phone compatibility and actual image request failure' };
const routes = ['tokki-experience', 'character-experience:honggildong-v3/gildong', 'character-experience:happy-prince-v1/prince-statue', 'character-experience:everlasting-shirt-v1/shirt-changnam', 'character-experience:emperor-clothes-v1/emperor-minister'];
async function read(p) { while (await p.locator('[data-conversation=next]:visible').count()) await p.locator('[data-conversation=next]').click(); }
async function start(p, route) {
  await p.goto(base + '/#' + route); if (await p.locator('[data-palace=begin]').count()) await p.locator('[data-palace=begin]').click();
  await p.locator('[data-react-legacy-scene]').waitFor(); await read(p); await p.locator('[data-character=begin], [data-palace=opening-next]').click();
  while (await p.locator('[data-first-reading=next]').count()) await p.locator('[data-first-reading=next]').click(); await p.locator('[data-first-reading=start]').click(); await read(p);
}
try {
  for (const viewport of [{ width: 1024, height: 768 }, { width: 768, height: 1024 }, { width: 1366, height: 768 }, { width: 390, height: 844 }]) for (const route of routes) {
    const context = await browser.newContext({ viewport, reducedMotion: 'reduce' }), p = await context.newPage(); p.setDefaultTimeout(10000); p.on('pageerror', e => report.errors.push(e.message)); await start(p, route);
    for (const scale of [1, 2]) {
      await p.evaluate(scale => document.documentElement.style.setProperty('--read-scale', scale), String(scale));
      assert(!await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1));
      const first = p.locator('[name=character-action], [name=palace-action]').first(); await first.check();
      const button = p.locator('[data-character=commit], [data-palace=commit]'); await button.scrollIntoViewIfNeeded(); const rect = await button.boundingBox(); assert(rect.y >= -1 && rect.y + rect.height <= viewport.height + 1);
      const radio = await first.boundingBox(); assert(radio.width > 0 && radio.height > 0);
      report.cases.push({ route, viewport, scale, horizontalOverflow: false, actionReachable: true, nativeRadioVisible: true });
    }
    await context.close();
  }
  const context = await browser.newContext({ viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce' }), p = await context.newPage(); p.on('pageerror', e => report.errors.push(e.message));
  await p.route('**/assets/scenes/gildong-father-pov-v2.webp', r => r.abort()); await start(p, routes[1]);
  assert(await p.locator('.conversation-art img').evaluate(img => img.hidden));
  for (const action of ['g-name', 'gd-end-early']) { await p.locator(`[name=character-action][value="${action}"]`).check(); await p.locator('[data-character=commit]').click(); await read(p); }
  await p.waitForFunction(() => document.querySelector('.conversation-art img')?.src.includes('gildong-mother'));
  await p.locator('.conversation-art img').evaluate(img => img.decode()); assert(!await p.locator('.conversation-art img').evaluate(img => img.hidden));
  report.failedImageThenNewScene = { fallbackKeepsText: true, nextImageVisible: true }; await context.close();
  assert.deepEqual(report.errors, []); report.passed = true;
} catch (e) { report.failure = e.stack; process.exitCode = 1; } finally { await writeFile(`${out}/results.json`, JSON.stringify(report, null, 2)); console.log(JSON.stringify({ passed: report.passed, cases: report.cases.length, failure: report.failure, errors: report.errors })); await browser.close(); server.closeAllConnections(); await new Promise(r => server.close(r)); }
