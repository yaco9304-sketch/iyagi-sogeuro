import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { rolePaths } from '../dist/role-paths.js';

const out = process.env.IYAGI_QA_OUTPUT;
assert(out); await mkdir(out, { recursive: true });
const candidate = process.env.IYAGI_BOOK_ENTRY_CANDIDATE;
const cases = [
  ['palace-draft-v4', 'assets/reading/tokki-king-ill-v1.webp'],
  ['honggildong-v3', 'assets/scenes/S05.webp'],
  ['happy-prince-v1', 'assets/scenes/prince-request-v1.webp'],
  ['everlasting-shirt-v1', 'assets/scenes/shirt-class-v1.webp'],
  ['emperor-clothes-v1', 'assets/scenes/emperor-weavers-first-visit.webp'],
];
const server = createServer({ store: new RoomStore() });
await new Promise(done => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const proof = { origin, candidate: candidate || null, scope: 'Real app with synthetic Chrome viewport/touch emulation; no actual device claim', cases: [], recovery: [], errors: [], writes: [] };
async function open(size, reduce = false, scale = 100) {
  const context = await browser.newContext({ viewport: size, hasTouch: size.width < 1300, reducedMotion: reduce ? 'reduce' : 'no-preference' });
  await context.addInitScript(scale => localStorage.setItem('iyagi-reading-settings', JSON.stringify({ scale })), scale);
  const page = await context.newPage(); page.setDefaultTimeout(15000);
  if (candidate) await page.route('**/book-selection.js', async route => route.fulfill({ contentType: 'text/javascript', body: await readFile(join(candidate, 'book-selection.js'), 'utf8') }));
  page.on('pageerror', error => proof.errors.push(error.message));
  page.on('request', request => { if (!['GET', 'HEAD'].includes(request.method())) proof.writes.push(request.url()); });
  await page.goto(`${origin}/#solo`);
  await page.waitForFunction(() => document.querySelector('.solo-book-stage')?.dataset.shelfArt === 'true');
  return page;
}
async function finished(page) {
  await page.waitForFunction(() => document.querySelector('.solo-book-stage').dataset.stage === 'details');
  assert.equal(await page.locator('.book-entry-art').count(), 0);
  assert.equal(await page.locator('.book-opening-wash').count(), 0);
  assert.equal(await page.locator('.solo-book-stage[data-enter-scene=true]').count(), 0);
  assert.equal(await page.locator('.solo-book-details[hidden]').count(), 0);
}
async function roles(page, id) {
  const sheet = page.locator('#solo-role-dialog[open]');
  const available = [rolePaths[id].main, ...rolePaths[id].contrast];
  assert.deepEqual(await sheet.locator('[name=role]').evaluateAll(inputs => inputs.map(i => i.value).sort()), available.toSorted());
  for (const role of available) {
    const input = sheet.locator(`[name="role"][value="${role}"]`);
    await sheet.locator('label.role-option').filter({has:page.locator(`input[value="${role}"]`)}).click();
    assert(await input.isChecked());
    const facts = page.locator('dialog.role-facts-dialog[open]');
    await facts.locator('[data-action=start-solo]').waitFor();
    await facts.getByRole('button', {name:'다른 인물 보기'}).click();
  }
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  assert.equal(await page.evaluate(() => localStorage.getItem('iyagi-attempts-v1')), null);
  assert.equal(await page.evaluate(() => localStorage.getItem('iyagi-experience-records-v1')), null);
}
try {
  for (const size of [{ width: 1180, height: 820 }, { width: 820, height: 1180 }, { width: 1366, height: 768 }]) for (const reduce of [false, true]) for (const [id, scene] of cases) {
    const page = await open(size, reduce);
    await page.evaluate(() => {
      window.entryFrames = [];
      const sample = () => {
        const stage = document.querySelector('.solo-book-stage');
        if (stage?.dataset.stage === 'opening') window.entryFrames.push(document.querySelector('#solo-role-dialog').open);
        if (stage?.dataset.stage !== 'details') requestAnimationFrame(sample);
      }; requestAnimationFrame(sample);
    });
    await page.locator(`[data-book="${id}"]`).click();
    if (!reduce) {
      const art = page.locator('.book-entry-art'); await art.waitFor({ state: 'attached' });
      const source = await art.evaluate(element => getComputedStyle(element).backgroundImage);
      assert(source.includes(scene), `${id}: correct work art ${source}`);
      if (size.width === 1180) {
        await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('.book-entry-art')).opacity) > 0);
        await page.screenshot({ path: `${out}/${id}-opening.png` });
      }
    }
    await finished(page);
    const frames = await page.evaluate(() => window.entryFrames);
    if (!reduce) assert(frames.length && frames.every(open => !open), `${id}: next page stays hidden through the approach (${frames.length} frames, ${frames.filter(Boolean).length} early reveals)`);
    await roles(page, id);
    if (size.width === 1180 && !reduce) await page.screenshot({ path: `${out}/${id}-roles.png` });
    proof.cases.push({ id, ...size, reduce, expectedArt: scene, openingFrames: frames.length, earlyNextPage: frames.some(Boolean), roleChoices: await page.locator('#solo-role-dialog [name=role]').count() });
    await page.context().close();
  }
  for (const [id] of cases.slice(1)) for (const change of ['cancel', 'resize', 'cancel-reselect', 'large-text']) {
    const page = await open({ width: 1180, height: 820 }, false, change === 'large-text' ? 125 : 100);
    await page.locator(`[data-book="${id}"]`).click();
    let expected = id;
    if (change !== 'large-text') {
      await page.locator('.book-entry-art').waitFor({ state: 'attached' });
      await page.waitForTimeout(250);
      if (change === 'cancel') {
        await page.locator('[data-action="cancel-book"]').click(); await page.waitForTimeout(2700);
        assert.equal(await page.locator('.solo-book-stage').getAttribute('data-stage'), 'pick');
        assert.equal(await page.locator('.book-entry-art').count(), 0);
      } else if (change === 'resize') await page.setViewportSize({ width: 820, height: 1180 });
      else {
        expected = id === 'honggildong-v3' ? 'everlasting-shirt-v1' : 'honggildong-v3';
        await page.locator('[data-action="cancel-book"]').click();
        assert.equal(await page.locator('.solo-book-stage').getAttribute('data-stage'), 'pick');
        await page.locator(`[data-book="${expected}"]`).click();
      }
    }
    if (change !== 'cancel') { await finished(page); await roles(page, expected); }
    proof.recovery.push({ id, change, expected, passed: true });
    await page.context().close();
  }
  assert.deepEqual(proof.errors, []); assert.deepEqual(proof.writes, []); proof.result = 'pass';
} catch (error) { proof.result = 'fail'; proof.error = error.stack; process.exitCode = 1; console.error(error); }
finally { await writeFile(`${out}/evidence.json`, JSON.stringify(proof, null, 2)); await browser.close(); server.closeAllConnections(); await new Promise(done => server.close(done)); }
