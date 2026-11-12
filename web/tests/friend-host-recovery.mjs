import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve, join } from 'node:path';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { openRoomCreate } from './room-entry-journey.mjs';
import { waitForAsyncCondition } from './wait-async-condition.mjs';
import { prepareDiscussion, chooseInterpretation } from './reading-steps.mjs';

const out = resolve(process.argv[2] || '../output/development/revision-2026-11-07/phase-c-friend-recovery/browser');
await mkdir(out, { recursive: true });
let time = Date.now();
const store = new RoomStore({ clock: () => time });
const server = createServer({ store });
await new Promise(done => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const proof = { origin, isolatedMemoryStore: true, checks: [], captures: [], errors: [], startedAt: new Date().toISOString() };
const pages = [];
async function open(width = 1366) {
  const context = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 900 }, reducedMotion: 'reduce' });
  const page = await context.newPage(); pages.push(page);
  page.on('pageerror', e => proof.errors.push(e.stack));
  await page.goto(origin + '/#group'); return page;
}
async function settle(page) { await waitForAsyncCondition(page, async () => !(await import('/room-client.js')).roomClient.busy); }
async function poll(page) { await page.evaluate(async () => (await import('/room-client.js')).roomClient.poll()); await settle(page); }
async function snapshot(page) { return page.evaluate(async () => (await import('/room-client.js')).roomClient.snapshot); }
async function command(page, type, extra = '') {
  if (type === 'discussion-done') await prepareDiscussion(page);
  const selector = `[data-command="${type}"]${extra}`, button = page.locator(selector);
  await button.waitFor({ state: 'attached' });
  const details = button.locator('xpath=ancestor::details[1]');
  if (await details.count() && !await details.evaluate(e => e.open)) await details.locator('summary').click();
  await page.waitForFunction(selector => { const e = document.querySelector(selector); return e && !e.disabled; }, selector);
  await button.click(); await settle(page);
}
async function choice(page, type) {
  while (await page.locator('[data-action="discussion-next"]').count()) await page.locator('[data-action="discussion-next"]').click();
  await page.locator('[name="discussion-choice"]').first().check(); await command(page, type);
}
async function shot(page, name) {
  const file = join(out, name + '.png'); await page.screenshot({ path: file });
  proof.captures.push({ file, tool: 'Playwright system Chrome screenshot', sha256: createHash('sha256').update(await readFile(file)).digest('hex') });
}
async function fit(page) {
  const value = await page.evaluate(() => ({ width: innerWidth, document: document.documentElement.scrollWidth }));
  assert(value.document <= value.width + 1, JSON.stringify(value)); return value;
}
try {
  let host = await open();
  await openRoomCreate(host, 'honggildong-v3'); await host.fill('#room-nickname', '진행자');
  await host.locator('#room-entry button[type="submit"]').click(); await host.waitForURL('**/#room'); await settle(host);
  const oldSession = await host.evaluate(() => JSON.parse(sessionStorage.getItem('iyagi-room-v1')));
  const initial = await snapshot(host), code = initial.code, hostId = initial.me;
  await host.locator('.friend-host-key > summary').click();
  const key = await host.locator('[data-host-recovery-key]').innerText(); assert.match(key, /^[A-Z2-9]{4}(-[A-Z2-9]{4}){2}$/);
  await poll(host); assert.equal(await host.locator('.friend-host-key').evaluate(e => e.open), true);
  await shot(host, 'host-key-desktop');
  const guests = [];
  for (let i = 0; i < 3; i++) {
    const page = await open(390); guests.push(page);
    await page.locator('[data-action="entry-join"]').click(); await page.fill('#room-nickname', '친구' + (i + 1)); await page.fill('#room-code', code);
    await page.locator('#room-entry button[type="submit"]').click(); await page.waitForURL('**/#room'); await settle(page);
    assert.equal(await page.locator('[data-host-recovery-key]').count(), 0); assert(!JSON.stringify(await snapshot(page)).includes(key));
  }
  let students = [host, ...guests];
  for (const page of students) { await poll(page); await command(page, 'ready'); }
  await poll(host); await command(host, 'start');
  for (const page of students) { await poll(page); await choice(page, 'first'); }
  for (const page of students) await poll(page);
  assert.equal((await snapshot(host)).stage, 'discuss');
  const before = structuredClone(store.rooms[code]);
  await host.evaluate(() => localStorage.setItem('friend-recovery-private-check', 'OLD-DEVICE-ONLY'));
  await host.context().close(); time += 15000;
  for (const page of guests) await poll(page);
  assert.match(await guests[0].locator('#experience').innerText(), /진행자 연결이 끊겼어요/);
  await shot(guests[0], 'guest-host-away');
  host = await open(390);
  await host.locator('[data-action="entry-host-recover"]').click();
  await host.fill('#room-code', code); await host.fill('#host-recovery-key', key.toLowerCase());
  assert.equal(await host.locator('#room-nickname').count(), 0); await fit(host); await shot(host, 'new-device-recovery-form');
  const requests = [];
  host.on('request', request => { if (request.method() === 'POST' && request.url().endsWith('/host')) requests.push(request.postDataJSON()); });
  await host.route('**/api/rooms/*/host', async route => { const response = await route.fetch(); assert(response.ok()); await route.abort(); });
  await host.locator('#room-entry button[type="submit"]').click(); await settle(host);
  assert.equal(requests.length, 1); const version = store.rooms[code].version, rotatedToken = store.rooms[code].players.find(p => p.id === hostId).token;
  await host.unroute('**/api/rooms/*/host'); await host.reload(); await settle(host);
  await host.locator('[data-action="retry-room"]').click(); await host.waitForURL('**/#room'); await settle(host);
  assert.equal(requests.length, 2); assert.deepEqual(requests[0], requests[1]); assert.equal(store.rooms[code].version, version);
  const recovered = await snapshot(host); assert.equal(recovered.me, hostId); assert.equal(recovered.paused, true);
  assert.equal(await host.evaluate(() => JSON.parse(sessionStorage.getItem('iyagi-room-v1')).token), rotatedToken);
  for (const field of ['roster', 'sharedRole', 'round', 'beat', 'submissions', 'acks', 'contentDigest', 'stage']) assert.deepEqual(store.rooms[code][field], before[field], field);
  assert.equal(await host.evaluate(() => localStorage.getItem('friend-recovery-private-check')), null);
  const denied = await fetch(`${origin}/api/rooms/${code}?protocol=4`, { headers: { Authorization: `Bearer ${oldSession.token}` } }); assert.equal(denied.status, 401);
  await shot(host, 'host-recovered-paused');
  proof.checks.push({ recoveryAfterAcceptedReplyLost: true, sameRequestAfterReload: true, noSecondTokenRotation: true, sameHostAndAcceptedChoices: true, oldTokenStatus: denied.status, privateOldDeviceDataNotCopied: true });
  await command(host, 'resume'); students = [host, ...guests];
  for (const page of students) { await poll(page); await command(page, 'discussion-done'); }
  await poll(host); await command(host, 'open-final');
  for (const page of students) { await poll(page); await choice(page, 'final'); }
  for (const page of students) {
    await poll(page);
    while (await page.locator('[data-action="discussion-next"]').count()) await page.locator('[data-action="discussion-next"]').click();
    await command(page, 'read');
  }
  for (const page of students) await poll(page);
  while (!await host.locator('[data-command="compare-done"]').count()) await command(host, 'compare-page', `[data-page="${(await snapshot(host)).current.page + 1}"]`);
  for (const page of students) { await poll(page); await command(page, 'compare-done'); }
  await poll(host); await command(host, 'open-wrap');
  for (const page of students) {
    await poll(page); await chooseInterpretation(page);
    await page.locator('[data-action="group-finish"]').click(); await settle(page); await page.locator('.finish-actions').waitFor();
  }
  for (const page of students) await poll(page);
  assert.equal(Object.keys(store.rooms[code].acks).length >= 4, true);
  await shot(host, 'new-host-finished-mobile');
  proof.checks.push({ resumedFourRealBrowserContextsAndFinished: true, acceptedParticipants: store.rooms[code].roster.length, mobile: await fit(host) });
  const parent = await open();
  await openRoomCreate(parent, 'emperor-clothes-v1'); await parent.fill('#room-nickname', '아버지표시검사');
  await parent.locator('#room-entry button[type="submit"]').click(); await parent.waitForURL('**/#room'); await settle(parent);
  await parent.locator('[name="shared-role"][value="emperor-parent"]').check(); await settle(parent);
  const correct = '행진을 보던 아이가 임금이 아무것도 안 입었다고 말했어요.';
  assert.equal(await parent.locator('.role-detail').innerText(), correct);
  await parent.getByRole('button', { name: '도구모음', exact: true }).click();
  await parent.locator('#tool-characters').locator('..').locator('summary').click();
  const people = await parent.locator('#tool-characters').innerText(); assert(people.includes(correct));
  assert(!people.includes('아이도 아무것도')); await parent.keyboard.press('Escape');
  proof.checks.push({ emperorParentLobbyAndPeopleToolUseSameSourceCorrection: true });
  assert.deepEqual(proof.errors, []); proof.result = 'passed';
} catch (error) {
  proof.result = 'failed'; proof.failure = error.stack;
  for (const [index, page] of pages.entries()) if (!page.isClosed()) await shot(page, `failure-${index}`).catch(() => {});
  process.exitCode = 1;
} finally {
  proof.finishedAt = new Date().toISOString(); await writeFile(join(out, 'evidence.json'), JSON.stringify(proof, null, 2) + '\n');
  await browser.close(); await new Promise(done => server.close(done));
  console.log(JSON.stringify({ result: proof.result, checks: proof.checks, failure: proof.failure, evidence: join(out, 'evidence.json') }, null, 2));
}
