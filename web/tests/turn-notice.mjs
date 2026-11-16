import { seedLegacyRoom } from './legacy-room.js';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';

const output = process.env.IYAGI_QA_OUTPUT ? resolve(process.env.IYAGI_QA_OUTPUT) : fileURLToPath(new URL('../../output/development/phase-11/panel-proof', import.meta.url));
await mkdir(output, { recursive: true });
const store = new RoomStore({ disconnectMs: 30000 });
const server = createServer({ store });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const host = seedLegacyRoom(store, { protocol: 3, nickname: '진행자', requestId: crypto.randomUUID() });
const code = host.snapshot.code;
const guest = store.join(code, { nickname: '친구', requestId: crypto.randomUUID(), protocol: 3 });
function setup(token, type, fields = {}) {
  const state = store.get(code, token);
  return store.command(code, token, { type, requestId: crypto.randomUUID(), version: state.version, round: state.round, ...fields });
}
setup(host.token, 'role', { role: 'rabbit' });
setup(guest.token, 'role', { role: 'turtle' });
setup(host.token, 'npc', { role: 'king' });
setup(host.token, 'npc', { role: 'minister' });
setup(host.token, 'ready', { ready: true });
setup(guest.token, 'ready', { ready: true });
setup(host.token, 'start');
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const contexts = await Promise.all([host, guest].map(async user => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  await context.addInitScript(session => sessionStorage.setItem('iyagi-room-v1', JSON.stringify(session)), { code, token: user.token });
  return context;
}));
const pages = await Promise.all(contexts.map(context => context.newPage()));
const errors = [];
pages.forEach(page => page.on('pageerror', error => errors.push(error.message)));
const [leader, student] = pages;
async function command(type) {
  const selector = `[data-command="${type}"]`;
  await leader.waitForFunction(selector => { const button = document.querySelector(selector); return button && !button.disabled; }, selector);
  await leader.locator(selector).click();
}
try {
  await Promise.all(pages.map(page => page.goto(`${origin}/#room`)));
  await Promise.all(pages.map(page => page.locator('.scene-reading').waitFor()));
  await student.getByRole('button', { name: '활동 기록·도움', exact: true }).click();
  const notice = student.locator('#tools-dialog [data-room-turn-notice]');
  assert(await notice.isHidden());
  await student.locator('#tools-dialog [data-close]').focus();
  await leader.locator('[name="room-choice"]').first().check();
  await command('action');
  await command('advance');
  await notice.waitFor({ state: 'visible' });
  assert.equal(await notice.innerText(), '내 차례예요. 닫고 행동을 골라요.');
  assert(await student.locator('#tools-dialog').evaluate(dialog => dialog.open));
  assert(await student.locator('#tools-dialog [data-close]').evaluate(button => button === document.activeElement));
  const before = structuredClone(store.rooms[code].attempt.actions);
  await student.screenshot({ path: `${output}/turn-arrives-tools.png` });
  await command('pause');
  await notice.waitFor({ state: 'hidden' });
  await command('resume');
  await notice.waitFor({ state: 'visible' });
  await student.keyboard.press('Escape');
  await student.locator('[name="room-choice"]').first().waitFor({ state: 'visible' });
  assert.deepEqual(store.rooms[code].attempt.actions, before);
  await student.locator('[data-dialog="settings-dialog"]').click();
  const settingsNotice = student.locator('#settings-dialog [data-room-turn-notice]');
  assert(await settingsNotice.isVisible());
  await student.screenshot({ path: `${output}/turn-arrives-settings.png` });
  await contexts[1].setOffline(true);
  await settingsNotice.waitFor({ state: 'hidden', timeout: 15000 });
  assert(await student.locator('#settings-dialog').evaluate(dialog => dialog.open));
  await contexts[1].setOffline(false);
  await settingsNotice.waitFor({ state: 'visible', timeout: 15000 });
  await student.keyboard.press('Escape');
  await student.evaluate(() => { location.hash = '#records'; });
  await student.locator('#chapter-title').waitFor();
  assert(await student.locator('[data-room-turn-notice]').evaluateAll(items => items.every(item => item.hidden && item.textContent === '')));
  assert.deepEqual(store.rooms[code].attempt.actions, before);
  assert.deepEqual(errors, []);
  await writeFile(`${output}/results.json`, JSON.stringify({ passed: true, errors, checks: ['actual shared turn arrives while tools remain open', 'dialog focus remains on close control', 'pause and network loss hide notice', 'settings also show current turn', 'closing returns to action choices', 'opening panels never advances actions', 'leaving room route clears notice'] }, null, 2));
  console.log('Panel turn notice, unchanged focus, pause/offline recovery, current controls and unchanged actions passed.');
} finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
