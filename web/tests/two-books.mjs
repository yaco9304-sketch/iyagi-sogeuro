import { selectSoloRole } from './book-selection-journey.mjs';
import { openRoomCreate } from './room-entry-journey.mjs';
import { openSoloBook, ensureSoloBook } from './book-selection-journey.mjs';
import { legacyCreation } from './legacy-browser.mjs';
import { chooseInterpretation } from './reading-steps.mjs';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';

const output = process.env.IYAGI_QA_OUTPUT ? resolve(process.env.IYAGI_QA_OUTPUT) : fileURLToPath(new URL('../../output/development/phase-9/two-books-proof', import.meta.url));
await mkdir(output, { recursive: true });
const store = new RoomStore({ disconnectMs: 30000 });
const server = createServer({ store });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const errors = [], layouts = [];
const contexts = await Promise.all([1366, 390, 360, 390].map(width => browser.newContext({ viewport: { width, height: width === 1366 ? 768 : width === 390 ? 844 : 740 }, reducedMotion: 'reduce' })));
const pages = await Promise.all(contexts.map(context => context.newPage()));
for (const page of pages) await legacyCreation(page, store);
pages.forEach(page => page.on('pageerror', error => errors.push(error.message)));
const click = (page, action) => page.locator(`[data-action="${action}"]`).click();
const library = page => page.evaluate(() => JSON.parse(localStorage.getItem('iyagi-attempts-v1')));
async function hongOnly(page) {
  assert(!/토끼|용궁/.test(await page.locator('#experience').innerText()), 'Hong screen contains Tokki text');
}
async function layout(page, name) {
  await page.evaluate(async () => { window.scrollTo(0, 0); await document.fonts.ready; await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))); });
  const value = await page.evaluate(() => ({ width: innerWidth, height: innerHeight, scrollWidth: document.documentElement.scrollWidth, scrollHeight: document.documentElement.scrollHeight }));
  assert(value.scrollWidth <= value.width, `${name} horizontal overflow`);
  layouts.push({ name, ...value });
  await page.screenshot({ path: `${output}/${name}.png`, fullPage: true });
}
async function command(page, type, role) {
  const selector = `[data-command="${type}"]${role ? `[data-role="${role}"]` : ''}`;
  await page.waitForFunction(selector => { const button = document.querySelector(selector); return button && !button.disabled; }, selector);
  await page.locator(selector).click();
  await page.waitForFunction(() => !document.body.innerText.includes('전하고 있어요'));
}
try {
  for (const [index, role] of ['gildong', 'father', 'mother', 'brother'].entries()) {
    const page = pages[index];
    await page.goto(`${origin}/#solo`);
    assert.deepEqual(await page.locator('[data-action="open-book"]').evaluateAll(books => books.map(book => book.dataset.book)), ['palace-draft-v4', 'honggildong-v3']);
    await openSoloBook(page, 'honggildong-v3');
    await selectSoloRole(page,role);
    assert((await page.locator('.role-detail').innerText()).length > 0);
    await layout(page, `hong-preparation-${index}`);
    await click(page, 'start-solo');
    await page.locator('.scene-reading').waitFor();
    await hongOnly(page);
    await layout(page, `hong-scene-${index}`);
    for (let scene = 0; scene < 4; scene++) {
      if (await page.locator('[name="choice"]').count()) {
        await page.locator('[name="choice"]').first().check();
        await click(page, 'confirm');
      } else await click(page, 'program');
      await hongOnly(page);
      if (scene === 0) { await page.reload(); await page.locator('.chosen-action').waitFor(); await hongOnly(page); }
      await click(page, 'next');
    }
    await chooseInterpretation(page);
    await click(page, 'finish');
    await hongOnly(page);
    assert.equal((await library(page)).attempts[0].episode, 'honggildong-v3');
    assert.equal((await library(page)).attempts[0].stage, 'finish');
    await click(page, 'read-record');
    await page.reload();
    await page.locator('.event-page').waitFor();
    await hongOnly(page);
    await page.goto(`${origin}/#records`);
    assert((await page.locator('#experience').innerText()).includes('홍길동전'));
  }
  const before = (await library(pages[0])).attempts[0];
  await pages[0].goto(`${origin}/#solo`);
  await openSoloBook(pages[0], 'palace-draft-v4');
  await click(pages[0], 'start-solo');
  assert((await pages[0].locator('#experience').innerText()).includes('토끼'));
  assert.deepEqual((await library(pages[0])).attempts[0], before);
  for (const [index, page] of pages.entries()) {
    await page.goto(`${origin}/#group`);
    if (index) await click(page, 'entry-join');
    else await openRoomCreate(page, 'honggildong-v3');
    await page.fill('#room-nickname', `친구${index + 1}`);
    if (index) await page.fill('#room-code', Object.keys(store.rooms)[0]);
    await page.locator('#room-entry button[type="submit"]').click();
    await page.waitForURL('**/#room');
    await page.locator('.lobby-list').waitFor();
    await hongOnly(page);
    assert(!(await page.locator('#tool-characters').textContent()).includes('토끼'));
    assert.equal(await page.locator('#private-memo').inputValue(), '');
    assert((await page.locator('#tool-history').textContent()).includes('체험을 시작하면'));
  }
  const code = Object.keys(store.rooms)[0];
  assert.equal(store.rooms[code].episode, 'honggildong-v3');
  for (const [index, role] of ['gildong', 'father', 'mother', 'brother'].entries()) await command(pages[index], 'role', role);
  await Promise.all(pages.map(page => command(page, 'ready')));
  await command(pages[0], 'start');
  for (let scene = 0; scene < 4; scene++) {
    const actor = pages[scene];
    await actor.locator('[name="room-choice"]').first().waitFor();
    await actor.locator('[name="room-choice"]').first().check();
    await command(actor, 'action');
    await Promise.all(pages.map(page => page.locator('.chosen-action').waitFor()));
    const responses = await Promise.all(pages.map(page => page.locator('.scene-text').innerText()));
    assert.equal(new Set(responses).size, 1);
    if (scene === 0) { await pages[1].reload(); await pages[1].locator('.chosen-action').waitFor(); await hongOnly(pages[1]); }
    await command(pages[0], 'advance');
  }
  for (const [index, page] of pages.entries()) {
    await chooseInterpretation(page);
    await page.locator('[data-action="group-finish"]').waitFor();
    await hongOnly(page);
    await click(page, 'group-finish');
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('iyagi-attempts-v1')).attempts.some(attempt => attempt.mode === 'group' && attempt.stage === 'finish'));
    const record = (await library(page)).attempts.find(attempt => attempt.mode === 'group');
    assert.equal(record.episode, 'honggildong-v3');
    assert.equal(record.role, ['gildong', 'father', 'mother', 'brother'][index]);
    assert.equal(record.actions.length, 4);
  }
  assert.deepEqual(errors, []);
  await writeFile(`${output}/results.json`, JSON.stringify({ passed: true, errors, layouts, checks: ['four solo roles and reload', 'Hong screens use Hong roles', 'two-book record preservation', 'four independent Hong room participants', 'shared responses and reconnect', 'individual group records'] }, null, 2));
  console.log('Hong all four solo roles, two-book record preservation, four-browser Hong room, shared responses, reload and individual completion passed.');
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
