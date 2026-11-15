import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';

const out = process.env.IYAGI_QA_OUTPUT;
assert(out); await mkdir(out, { recursive: true });
const server = createServer({ store: new RoomStore() });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' });
const errors = [], writes = [], layouts = [];
page.on('pageerror', error => errors.push(error.message));
page.on('request', request => { if (!['GET', 'HEAD'].includes(request.method())) writes.push(request.url()); });
const click = id => page.locator(`[data-palace="${id}"]`).click();
const action = async id => { await page.locator(`[value="${id}"]`).check(); await click('commit'); };
const question = () => page.locator('.palace-choices legend').innerText();
async function capture(name) {
  await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.querySelectorAll('.palace-sheet img')].map(i => i.decode())); document.querySelector('#experience').scrollTop = 0; });
  const box = await page.evaluate(() => {
    const pane = document.querySelector('#experience'), art = document.querySelector('.palace-situation');
    return { width: innerWidth, horizontal: Math.max(document.documentElement.scrollWidth - innerWidth, pane.scrollWidth - pane.clientWidth), vertical: pane.scrollHeight - pane.clientHeight, paddingBottom: getComputedStyle(pane).paddingBottom, artWidth: art?.getBoundingClientRect().width };
  });
  assert(box.horizontal <= 1); if (box.width >= 1000) assert(box.vertical <= 1, `${name}: ${JSON.stringify(box)}`);
  layouts.push({ name, ...box }); await page.screenshot({ path: `${out}/${name}.png` });
}
async function readEnd() {
  await click('original'); for (let i = 0; i < 3; i++) await click('original-next');
  await page.locator('[data-palace="topic"][data-topic="claim"]').click();
}
// The reading help now sits in the folded '도움·기록·출처' tools (closed by default; tokki-experience-browser checks that).
async function openReference() {
  if (!await page.locator('.palace-reference-tools').evaluate(e => e.open)) await page.locator('.palace-reference-tools > summary').click();
}
try {
  await page.goto(`http://127.0.0.1:${server.address().port}/#tokki-experience`);
  assert((await page.locator('.palace-introduction').innerText()).includes('토끼가 되어'));
  await click('begin'); await click('opening-next');
  assert((await page.locator('.palace-dialogue').innerText()).includes('상상해 보아요'));
  assert.equal(await page.locator('.palace-situation figcaption').count(), 0);
  await capture('foyer');
  await action('protest'); assert((await page.locator('#chapter-title').innerText()).includes('걱정'));
  await action('ask-turtle'); assert.equal(await page.locator('.palace-choices legend').count(), 0);
  assert(await page.locator('[data-palace="enter"]').isVisible());
  await click('enter'); assert.equal(await question(), '용왕 앞에서 무슨 말을 할까?');
  assert((await page.locator('.palace-dialogue').innerText()).includes('간이 필요하다'));
  await action('claim'); assert.equal(await question(), '자라의 말을 듣고 어떻게 답할까?');
  await capture('contradiction');
  await action('persist'); assert.equal(await question(), '용왕의 제안에 어떻게 답할까?');
  await capture('proposal');
  await action('escort'); await readEnd();
  const help = page.locator('.palace-reading-help');
  await openReference(); await help.locator('summary').click();
  const text = await help.innerText();
  for (const word of ['처한 상황', '분명합니다', '다르게 느껴도 괜찮아']) assert(text.includes(word));
  await page.locator('#palace-reflection').fill('같은 뜻이어도 내 마음은 다를 수 있다.');
  await page.locator('.palace-retry summary').click(); await click('retry');
  assert.equal(await question(), '용왕 앞에서 무슨 말을 할까?');
  // v5 (Phase K): the King answers that every medicine has failed; v4's '용왕의 걱정에 어떻게 답할까?' stays in the v4 edition.
  await action('help'); assert.equal(await question(), '용왕의 말을 듣고 무슨 말을 할까?');
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 740 });
    for (const scale of [1, 2]) {
      await page.evaluate(scale => document.documentElement.style.setProperty('--read-scale', scale), scale);
      await capture(`concern-${width}-${scale}`);
    }
  }
  await page.evaluate(() => document.documentElement.style.removeProperty('--read-scale'));
  await page.setViewportSize({ width: 1366, height: 768 });
  await action('search'); await readEnd(); await openReference();
  assert(!(await page.locator('.palace-reading-help').innerText()).includes('같은 뜻을 고른'));
  assert.deepEqual(errors, []); assert.deepEqual(writes, []);
  await writeFile(`${out}/evidence.json`, JSON.stringify({ result: 'pass', checks: ['role and imagined transition visible; no redundant default art caption', 'current concern, contradiction and proposal lead to matching questions; exhausted foyer has only enter', 'retry starts with court question; shared-intent help appears only for the displayed matching action', 'desktop no scroll and mobile/200% no horizontal overflow; no API writes'], layouts, errors, writes }, null, 2));
  console.log('Student agency browser: pass');
} catch (error) {
  await page.screenshot({ path: `${out}/failure.png` }); throw error;
} finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
