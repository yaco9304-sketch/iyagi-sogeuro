import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { actions } from '../dist/tokki-experience-data.js';

const out = process.env.IYAGI_QA_OUTPUT;
assert(out); await mkdir(out, { recursive: true });
const server = createServer({ store: new RoomStore() });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1366, height: 900 }, reducedMotion: 'reduce' });
const errors = [], writes = [], checks = [], layouts = [];
page.on('pageerror', error => errors.push(error.message));
page.on('request', request => { if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method())) writes.push(request.url()); });
const click = id => page.locator(`[data-palace="${id}"]`).click();
const pair = page.locator('.palace-retry-comparison');
async function say(id, words) {
  await page.locator(`[name="palace-action"][value="${id}"]`).check();
  if (words !== undefined) { await click('edit-speech'); await page.locator('#palace-authored').fill(words); }
  await click('commit');
}
async function finish(sequence) {
  for (const entry of sequence) { const [id, words] = Array.isArray(entry) ? entry : [entry]; await say(id, words); }
  await page.locator('[data-palace-page="ending"]').waitFor();
  await click('original');
  for (let index = 0; index < 4; index++) { if (index === 1) await click('mark'); await click('original-next'); }
  await page.locator('#palace-reflection').waitFor();
}
async function retry() {
  await page.locator('.palace-retry > summary').click();
  await click('retry');
  await page.locator('[data-palace-page="play"]').waitFor();
  assert.equal(await pair.count(), 0);
}
async function inspect(name) {
  const geometry = await page.evaluate(() => {
    const pane = document.querySelector('#experience');
    return { width: innerWidth, height: innerHeight, horizontal: Math.max(document.documentElement.scrollWidth - innerWidth, pane.scrollWidth - pane.clientWidth), scroll: pane.scrollHeight - pane.clientHeight };
  });
  assert(geometry.horizontal <= 1, `${name}: horizontal overflow`);
  layouts.push({ name, ...geometry });
  await pair.scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: true });
}
try {
  await page.goto(`http://127.0.0.1:${server.address().port}/#tokki-experience`);
  await page.locator('[data-palace-page="cover"]').waitFor();
  const stored = await page.evaluate(() => ({ local: { ...localStorage }, session: { ...sessionStorage } }));
  await click('begin'); await click('opening-next'); await say('protest'); await click('enter');
  await finish(['claim', 'persist', 'escort']);
  assert.equal(await pair.count(), 0);
  await page.locator('#palace-reflection').fill('처음 남긴 생각');
  await retry();
  await say('claim');
  assert((await page.locator('.palace-dialogue').innerText()).includes('아까 내게는 몸 안에'));
  await finish(['clarify', 'search']);
  if (!await page.locator('.palace-reference-tools').evaluate(e => e.open)) await page.locator('.palace-reference-tools > summary').click();
  await page.locator('.palace-past > summary').click();
  assert((await page.locator('.palace-past').innerText()).includes('처음 남긴 생각'));
  if (!await page.locator('.palace-reference-tools').evaluate(e => e.open)) await page.locator('.palace-reference-tools > summary').click();
  await page.locator('.palace-past > summary').click();
  assert.equal(await pair.getAttribute('data-retry-difference'), 'meaning');
  assert.equal(await pair.evaluate(element => element.open), false);
  await page.setViewportSize({ width: 1366, height: 768 });
  const closedLayout = await page.evaluate(() => {
    const pane = document.querySelector('#experience'), disclosure = document.querySelector('.palace-retry-comparison');
    const withComparison = pane.scrollHeight; disclosure.hidden = true;
    const withoutComparison = pane.scrollHeight; disclosure.hidden = false;
    return { name: 'default-closed', width: innerWidth, height: innerHeight, addedHeight: withComparison - withoutComparison, scroll: pane.scrollHeight - pane.clientHeight };
  });
  assert(closedLayout.addedHeight <= 44, 'closed comparison does not add a new reading section to the default flow');
  layouts.push(closedLayout);
  await pair.locator(':scope > summary').focus(); await page.keyboard.press('Space');
  assert.equal(await pair.evaluate(element => element.open), true);
  await page.keyboard.press('Enter'); assert.equal(await pair.evaluate(element => element.open), false);
  await page.keyboard.press('Enter'); assert.equal(await pair.evaluate(element => element.open), true);
  const columns = pair.locator('.palace-retry-grid > section');
  assert.equal(await columns.count(), 2);
  assert((await columns.nth(0).innerText()).includes(actions.persist.speech));
  assert((await columns.nth(1).innerText()).includes(actions.clarify.speech));
  checks.push('Only the first different turn after a common court checkpoint; foyer speech remains remembered. Closed by default, opens by keyboard.');
  for (const size of [{ width: 1366, height: 768 }, { width: 820, height: 1180 }, { width: 390, height: 844 }, { width: 320, height: 740 }]) {
    await page.setViewportSize(size); await inspect(`pair-${size.width}`);
  }
  await page.evaluate(() => { document.documentElement.style.setProperty('--read-scale', '2'); document.documentElement.dataset.contrast = 'contrast'; });
  await inspect('pair-320-large-contrast');
  await page.evaluate(() => { document.documentElement.style.removeProperty('--read-scale'); delete document.documentElement.dataset.contrast; });
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.locator('#palace-reflection').fill('두 번째 생각은 그대로');
  await pair.getByRole('button', { name: '토끼의 장담 다시 읽기', exact: true }).focus();
  await page.keyboard.press('Enter');
  assert((await page.locator('.palace-original blockquote').first().innerText()).includes('분명'));
  await click('reading-return');
  assert.equal(await page.locator('#palace-reflection').inputValue(), '두 번째 생각은 그대로');
  await page.locator('[data-topic="doubt"]').click(); assert.equal(await pair.count(), 0);
  await page.locator('[data-topic="claim"]').click(); assert.equal(await pair.count(), 1);
  await retry(); await finish(['claim', 'persist', 'escort']);
  await pair.locator(':scope > summary').click();
  assert((await pair.locator('.palace-retry-grid > section').nth(0).innerText()).includes(actions.clarify.speech));
  assert((await pair.locator('.palace-retry-grid > section').nth(1).innerText()).includes(actions.persist.speech));
  await retry(); await finish(['claim', 'persist', 'escort']); assert.equal(await pair.count(), 0);
  checks.push('Direct parent after three attempts; identical retry has no invented contrast. Existing rereading keeps reflections, and other passages stay unchanged.');
  await retry(); await finish([['claim', '<b>다른 말</b>'], 'persist', 'escort']);
  assert.equal(await pair.getAttribute('data-retry-difference'), 'mode');
  await pair.locator(':scope > summary').click(); assert.equal(await pair.locator('b').count(), 0);
  assert((await pair.innerText()).includes('이야기는 고른 뜻에 따라 이어져요.'));
  await retry(); await finish([['claim', '같은 뜻을 또 다르게 쓴 말'], 'persist', 'escort']);
  assert.equal(await pair.getAttribute('data-retry-difference'), 'wording');
  await pair.locator(':scope > summary').click(); assert((await pair.innerText()).includes('대답은 같았어요.'));
  checks.push('Changing writing mode is separate from changing meaning; wording-only changes keep truthful equal responses; authored HTML stays text.');
  // N1: the attempts are kept only in the dialogue experience store; nothing else changes.
  const { 'iyagi-experience-records-v1': kept, ...otherLocal } = await page.evaluate(() => ({ ...localStorage }));
  assert.deepEqual({ local: otherLocal, session: await page.evaluate(() => ({ ...sessionStorage })) }, stored);
  const keptRecords = JSON.parse(kept).records;
  assert.equal(keptRecords.length, 6);
  assert.equal(keptRecords.filter(record => record.status === 'retried').length, 5);
  assert(keptRecords.some(record => record.responses.claim === '처음 남긴 생각'));
  assert.deepEqual(writes, []); assert.deepEqual(errors, []);
  await page.locator('.palace-retry > summary').click(); await click('restart');
  await page.locator('[data-palace-page="cover"]').waitFor(); assert.equal(await pair.count(), 0);
  checks.push('Six real UI attempts kept only in the experience record store, no API writes, and reset clears comparisons.');
  await writeFile(`${out}/evidence.json`, JSON.stringify({ result: 'pass', checks, layouts, errors, writes }, null, 2));
  console.log('Tokki retry comparison browser: pass');
} catch (error) {
  await page.screenshot({ path: `${out}/failure.png`, fullPage: true });
  await writeFile(`${out}/failure.json`, JSON.stringify({ error: error.stack, checks, layouts, errors, writes }, null, 2));
  throw error;
} finally { await browser.close(); server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
