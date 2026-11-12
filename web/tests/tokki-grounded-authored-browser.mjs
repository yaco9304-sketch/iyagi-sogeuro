import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';

const out = process.env.IYAGI_QA_OUTPUT;
assert(out); await mkdir(out, { recursive: true });
const server = createServer({ store: new RoomStore() });
await new Promise(done => server.listen(0, '127.0.0.1', done));
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const context = await browser.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true, reducedMotion: 'reduce' });
const page = await context.newPage(); page.setDefaultTimeout(12000);
const errors = [], writes = [], checks = [];
page.on('pageerror', e => errors.push(e.message));
page.on('request', r => { if (!['GET', 'HEAD'].includes(r.method())) writes.push(r.url()); });
const click = id => page.locator(`[data-palace="${id}"]`).click();
async function speak(action, words) {
  await page.locator(`[name="palace-action"][value="${action}"]`).check();
  await click('edit-speech'); await page.locator('#palace-authored').fill(words);
}
async function shot(name) {
  await page.evaluate(async () => { await document.fonts.ready; });
  const horizontal = await page.evaluate(() => Math.max(document.documentElement.scrollWidth - innerWidth, document.querySelector('#experience').scrollWidth - document.querySelector('#experience').clientWidth));
  assert(horizontal <= 1, `${name}: horizontal overflow`);
  await page.screenshot({ path: `${out}/${name}.png` });
}
try {
  await page.goto(`http://127.0.0.1:${server.address().port}/#tokki-experience`);
  await click('begin'); await click('opening-next'); await click('enter');
  const offer = '간 대신 다른 약이 있다면 찾아보고 싶습니다.';
  await speak('help', offer);
  await page.locator('#palace-authored').evaluate(e => e.setSelectionRange(4, 8));
  await page.setViewportSize({ width: 820, height: 1180 });
  assert.equal(await page.locator('#palace-authored').inputValue(), offer);
  assert.deepEqual(await page.locator('#palace-authored').evaluate(e => [e.selectionStart, e.selectionEnd]), [4, 8]);
  await shot('authored-draft-portrait'); await click('commit');
  assert((await page.locator('.palace-my-line').innerText()).includes(offer));
  assert((await page.locator('.palace-dialogue').innerText()).includes('이미 온갖 약이 듣지 않았다'));
  checks.push('authored offer and selection survive tablet orientation change; king states medicine constraint');

  const promise = '자라와 약을 찾아서 듣는지 먼저 확인받겠습니다.';
  await speak('search', promise);
  await page.setViewportSize({ width: 1280, height: 720 });
  assert.equal(await page.locator('#palace-authored').inputValue(), promise);
  await click('commit');
  await page.locator('.palace-sheet[data-palace-page="ending"]').waitFor();
  assert.equal(await page.locator('.palace-stage').getAttribute('data-stage-place'), 'court');
  const text = await page.locator('.palace-sheet').innerText();
  assert(text.includes('용궁에 남았다')); assert(text.includes(promise)); assert(!text.includes('알아보거라'));
  await shot('authored-refused-laptop');
  checks.push('authored promise remains visible; new ending stays at court without permission to leave');

  await click('original'); for (let i = 0; i < 4; i++) await click('original-next');
  await page.locator('[data-topic="shore"]').click();
  assert((await page.locator('.palace-comparison').innerText()).includes('용궁에 남았다'));
  const reflection = '원작에서는 간을 가져오겠다고 했지만 나는 다른 약을 제안했다. 용왕은 내 말을 받아들이지 않았다.';
  await page.locator('#palace-reflection').fill(reflection);
  await page.setViewportSize({ width: 1180, height: 820 });
  assert.equal(await page.locator('#palace-reflection').inputValue(), reflection);
  await shot('source-comparison-landscape');
  checks.push('comparison distinguishes original departure from my refusal; reflection preserved after resize');
  assert.deepEqual(errors, []); assert.deepEqual(writes, []);
} catch (error) {
  checks.push({ failed: error.stack });
  await page.screenshot({ path: `${out}/failure.png`, fullPage: true });
  throw error;
} finally {
  await writeFile(`${out}/evidence.json`, JSON.stringify({ checks, errors, writes, scope: 'Main independent synthetic Chrome touch/orientation and laptop sizes; v5 authored offer/promise/source comparison. Not native device, student observation or learning-effect evidence.' }, null, 2));
  await browser.close(); server.closeAllConnections(); await new Promise(done => server.close(done));
}
