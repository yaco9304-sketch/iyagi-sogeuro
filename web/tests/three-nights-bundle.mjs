import assert from 'node:assert/strict';
import http from 'node:http';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtemp, mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';
import { requestHandler } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { createPrincePrototype, princePrototypeActions, advancePrincePrototype } from '../experiments/prince-three-nights.js';

const output = new URL('../../output/development/literary-refinement-2026-11-12/bundle-proof/', import.meta.url);
await mkdir(output, { recursive: true });
const temporary = await mkdtemp(join(tmpdir(), 'iyagi-three-nights-'));
const target = join(temporary, 'prince-three-nights');
const build = spawnSync(process.execPath, [fileURLToPath(new URL('../tools/build-three-nights.mjs', import.meta.url))], {
  env: { ...process.env, IYAGI_THREE_NIGHTS_OUTPUT: pathToFileURL(target + '/').href }, encoding: 'utf8',
});
assert.equal(build.status, 0, build.stderr);
const manifest = JSON.parse(await readFile(join(target, 'build-manifest.json'), 'utf8'));
for (const [name, hash] of Object.entries(manifest.files)) {
  assert.equal(createHash('sha256').update(await readFile(join(target, name))).digest('hex'), hash, name);
}
const main = requestHandler(new RoomStore());
const prefix = '/prince-three-nights/';
const types = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', json: 'application/json' };
// Candidate assets overlay the real app handler without adding student-facing links to the app.
const server = http.createServer(async (req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  if (!pathname.startsWith(prefix)) return main(req, res);
  const name = pathname.slice(prefix.length) || 'index.html';
  if (!Object.hasOwn(manifest.files, name)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': types[name.split('.').at(-1)], 'Cache-Control': 'no-store' });
  res.end(await readFile(join(target, name)));
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const key = manifest.storageKey, errors = [], failedRequests = [], checks = [];
function paths(record = createPrincePrototype('walk'), route = []) {
  if (record.state.phase === 'reading') return [route];
  return princePrototypeActions(record).filter(type => !['write', 'change_target', 'change_choice'].includes(type))
    .flatMap(type => paths(advancePrincePrototype(record, { type, revision: record.state.revision }), [...route, type]));
}
const oldKeys = { 'iyagi-internal-prince-preview-v1': '{"internal":"preserve"}', 'iyagi-attempts-v1': '{"version":1,"attempts":[]}' };
try {
  const context = await browser.newContext({ viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { if (response.url().startsWith(origin) && response.status() >= 400) failedRequests.push(response.url()); });
  await page.goto(origin);
  await page.evaluate(values => { for (const [key, value] of Object.entries(values)) localStorage.setItem(key, value); }, oldKeys);
  await page.goto(origin + prefix);
  await page.locator('#stage[data-phase=n1_context]').waitFor();
  await page.locator('.scene img').evaluate(img => img.decode());
  assert.equal(await page.title(), '행복한 왕자 · 세 밤');
  const snapshot = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
  const summary = () => page.evaluate(async () => (await import('/prince-three-nights/prince-records.js')).princeRecordSummary(localStorage));
  assert.deepEqual(await summary(), { count: 1, finished: 0 });
  const beforeReturn = await snapshot();
  await page.getByRole('link', { name: '책장으로', exact: true }).click();
  await page.waitForURL(origin + '/#solo');
  await page.goto(origin + prefix);
  await page.locator('#stage[data-phase=n1_context]').waitFor();
  assert.deepEqual(await snapshot(), beforeReturn, 'returning from the bookshelf resumes the same record');
  checks.push('built relative scripts, JSON, image and real bookshelf return');

  for (const action of paths().sort((a, b) => b.length - a.length)[0]) {
    for (let i = 0; i < 10 && await page.locator('[data-action=next-beat]').count(); i++) await page.locator('[data-action=next-beat]').click();
    await page.locator(`[data-action=${action}]`).click();
  }
  await page.locator('#stage[data-phase=reading]').waitFor();
  await page.locator('[data-action=reflection]').click();
  const thought = '最初の印象 <script> は実行しない。제비의 마지막 말 때문에 처음 생각을 다시 살폈다.';
  await page.locator('#reflection-draft').fill(thought);
  await page.locator('.evidence input').check();
  await page.keyboard.press('Escape');
  await page.reload();
  await page.locator('[data-action=reflection]').click();
  assert.equal(await page.locator('#reflection-draft').inputValue(), thought);
  assert(await page.locator('.evidence input').isChecked());
  await page.locator('[data-action=finish]').click();
  assert.deepEqual(await summary(), { count: 1, finished: 1 });
  const finished = (await snapshot()).attempts[0];
  await page.locator('[data-action=retry-night]').click();
  assert.deepEqual((await snapshot()).attempts[0], finished);
  assert.deepEqual(await summary(), { count: 2, finished: 1 });
  await page.locator('#records').click();
  await page.locator('[data-action=record-0]').click();
  assert((await page.locator('.result').innerText()).includes(thought));
  for (const [width, height] of [[1024,768], [1366,768], [390,844]]) {
    await page.setViewportSize({ width, height });
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await page.screenshot({ path: fileURLToPath(new URL(`saved-reading-${width}.png`, output)) });
  }
  assert.deepEqual(await page.evaluate(keys => Object.fromEntries(Object.keys(keys).map(key => [key, localStorage.getItem(key)])), oldKeys), oldKeys);
  checks.push('production key isolation, complete long route, saved thought/evidence, retry preserves parent, summary and prior record reopening');

  await page.evaluate(key => localStorage.setItem(key, '{broken'), key);
  await page.reload();
  await page.waitForFunction(() => document.querySelector('#save-status').textContent.length > 0);
  assert.deepEqual(await summary(), { unreadable: true });
  assert.equal(await page.evaluate(key => localStorage.getItem(key), key), '{broken');
  assert(await page.locator('#records').isDisabled());
  checks.push('damaged production record remains untouched and is not silently replaced');
  assert.deepEqual(errors, []);
  assert.deepEqual(failedRequests, []);
  await writeFile(new URL('build-manifest.json', output), JSON.stringify(manifest, null, 2) + '\n');
  console.log('Three nights built candidate: real path assets, bookshelf return, record isolation/resume, completion/retry, corrupt-data preservation passed.');
} finally {
  await writeFile(new URL('results.json', output), JSON.stringify({ scope: 'Built candidate overlay on real app server. No production entry promotion or literary approval.', checks, errors, failedRequests }, null, 2));
  await browser.close(); server.closeAllConnections(); await new Promise(resolve => server.close(resolve));
  await rm(temporary, { recursive: true, force: true });
}
