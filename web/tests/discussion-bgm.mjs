import { openRoomCreate } from './room-entry-journey.mjs';
import { prepareDiscussion } from './reading-steps.mjs';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { episodes } from '../dist/episode-registry.js';

const run = process.argv[2];
if (!run) throw Error('Pass a run started by verify/scripts/launch.sh');
const state = join(process.env.TMPDIR || tmpdir(), 'iyagi-verify', run);
const origin = `http://127.0.0.1:${(await readFile(join(state, 'port'), 'utf8')).trim()}`;
assert.notEqual(new URL(origin).port, '4173');
const out = join((await readFile(join(state, 'out'), 'utf8')).trim(), 'discussion-bgm');
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const proof = { run, origin, steps: [], errors: [], screenshots: [], startedAt: new Date().toISOString(), scope: 'Both works, four independent browser contexts, actual UI through wrap. Audio time is measured; no physical-device volume or listening verdict.' };
const contexts = [];
const click = (p, action) => p.locator(`[data-action="${action}"]`).first().click();
async function cmd(p, type, extra = '') {
  if (type === 'discussion-done') await prepareDiscussion(p);
  const button = p.locator(`[data-command="${type}"]${extra}`);
  await button.waitFor({ state: 'attached' });
  const details = button.locator('xpath=ancestor::details[1]');
  if (await details.count() && !await details.evaluate(el => el.open)) await details.locator('summary').click();
  await button.click();
  await p.waitForFunction(() => !document.body.innerText.includes('전하고 있어요'));
}
async function sound(p) {
  if (!await p.locator('#settings-dialog').evaluate(el => el.open)) await p.getByRole('button', { name: '설정', exact: true }).click();
  await p.locator('[data-setting-page="sound"]').click();
  await p.locator('#music-toggle:not([disabled])').waitFor();
}
async function enable(p, keepOpen = false) {
  await sound(p);
  assert.equal(await p.locator('#music-toggle').innerText(), '음악 켜기');
  await p.locator('#music-toggle').click();
  await p.waitForFunction(() => {
    const a = document.querySelector('#background-music');
    return a && !a.paused && a.currentTime > .2;
  });
  if (!keepOpen) await p.keyboard.press('Escape');
}
const audio = p => p.evaluate(() => {
  const a = document.querySelector('#background-music');
  return { count: document.querySelectorAll('#background-music').length, paused: a?.paused ?? true, time: a?.currentTime ?? 0, source: a?.getAttribute('src') ?? null, armed: document.querySelector('#music-toggle').textContent === '음악 끄기', discussion: document.body.dataset.bgmDiscussion, dialogOpen: document.querySelector('#settings-dialog').open };
});
async function off(p, discussion) {
  await p.waitForFunction(() => document.querySelector('#music-toggle').textContent === '음악 켜기');
  const value = await audio(p);
  assert.equal(value.paused, true);
  assert.equal(value.source, null);
  assert.equal(value.armed, false);
  if (discussion !== undefined) assert.equal(value.discussion, String(discussion));
  return value;
}
async function advancing(p, wait = 3200) {
  const before = await audio(p);
  await p.waitForTimeout(wait);
  const after = await audio(p);
  assert.equal(after.armed, true);
  assert.equal(after.paused, false);
  assert(after.time > before.time + .1, JSON.stringify({ before, after }));
  return { before, after, waitMs: wait };
}
async function snapshot(p) {
  const session = await p.evaluate(() => JSON.parse(sessionStorage.getItem('iyagi-room-v1')));
  const response = await fetch(`${origin}/api/rooms/${session.code}?protocol=4`, { headers: { Authorization: `Bearer ${session.token}` } });
  assert(response.ok);
  return (await response.json()).snapshot;
}
async function stage(students, name, guestPlaying) {
  for (const student of students) assert.equal((await snapshot(student.page)).stage, name);
  const observations = [];
  for (const [i, student] of students.entries()) {
    if (i === 1 && guestPlaying) observations.push(await audio(student.page));
    else observations.push(await off(student.page));
    if (i > 1) { assert.equal(student.requests.length, 0); assert(observations[i].count <= 1); }
  }
  proof.steps.push({ episode: students[0].episode, stage: name, contexts: 4, observations, mp3Requests: students.map(s => s.requests.length) });
  console.log(students[0].episode, name);
}
async function shot(p, filename) {
  const path = join(out, filename);
  await p.screenshot({ path, fullPage: true });
  proof.screenshots.push({ filename, url: p.url(), tool: 'Playwright system Chrome screenshot', purpose: filename, sha256: createHash('sha256').update(await readFile(path)).digest('hex') });
}
try {
  for (const episode of episodes) {
    const students = [];
    let code;
    for (let i = 0; i < 4; i++) {
      const context = await browser.newContext({ viewport: { width: 1366, height: 900 }, reducedMotion: 'reduce' });
      contexts.push(context);
      const p = await context.newPage(), requests = [];
      students.push({ page: p, requests, episode: episode.id });
      p.on('pageerror', e => proof.errors.push(e.message));
      p.on('request', r => { if (/\.mp3(?:\?|$)/.test(r.url())) requests.push(r.url()); });
      await p.goto(origin);
      await p.locator('[data-class-entry]').click();await p.locator('.class-entry-footer a[href="#group"]').click();
      if (i) { await click(p, 'entry-join'); await p.fill('#room-code', code); }
      else await openRoomCreate(p, episode.id);
      await p.fill('#room-nickname', `학생${i}`);
      await p.locator('#room-entry button[type="submit"]').click();
      await p.locator('.lobby-list').waitFor();
      if (!i) code = (await snapshot(p)).code;
      requests.length = 0;
    }
    const host = students[0].page, guest = students[1].page;
    for (const { page } of students) await cmd(page, 'ready');
    await cmd(host, 'start');
    for (const { page } of students) {
      while (await page.locator('[data-action="discussion-next"]').count()) await click(page, 'discussion-next');
      await page.locator('[name="discussion-choice"]').first().waitFor();
    }
    await enable(host);
    for (const i of [1, 2, 3]) {
      const p = students[i].page;
      await p.locator('[name="discussion-choice"]').nth(i % 2).check();
      await cmd(p, 'first');
    }
    await enable(guest, true);
    assert.equal((await audio(guest)).dialogOpen, true);
    await host.locator('[name="discussion-choice"]').first().check();
    await cmd(host, 'first');
    await host.locator('.discussion-choices').waitFor(); await prepareDiscussion(host); await host.locator('[data-command="discussion-done"]').waitFor();
    const hostStopped = await off(host, true), guestStopped = await off(guest, true);
    assert.equal(guestStopped.dialogOpen, true);
    proof.steps.push({ episode: episode.id, entry: 'discuss', hostStopped, guestStopped, guestDialogStayedOpen: true });
    await stage(students, 'discuss', false);

    // Actual reload in discuss establishes the mount baseline; only a new click can play.
    await guest.reload();
    await guest.locator('.discussion-choices').waitFor(); await prepareDiscussion(guest); await guest.locator('[data-command="discussion-done"]').waitFor();
    await guest.locator('#music-toggle:not([disabled])').waitFor({ state: 'attached' });
    const reloaded = await off(guest, true);
    assert.equal(reloaded.count, 0);
    for (const delayedMount of [false, true]) {
      let releaseSnapshot, releaseModule;
      const snapshotGate = new Promise(resolve => { releaseSnapshot = resolve; });
      const moduleGate = new Promise(resolve => { releaseModule = resolve; });
      await guest.route('**/api/rooms/*?protocol=4', async route => { await snapshotGate; await route.continue(); });
      if (delayedMount) await guest.route('**/music-controller.js', async route => { await moduleGate; await route.continue(); });
      await guest.reload();
      await guest.waitForFunction(() => document.body.dataset.bgmDiscussion === 'unknown');
      if (delayedMount) releaseModule();
      await enable(guest, true);
      const unknown = await audio(guest);
      assert.equal(unknown.discussion, 'unknown');
      releaseSnapshot();
      await guest.waitForFunction(() => document.body.dataset.bgmDiscussion === 'true');
      await guest.unroute('**/api/rooms/*?protocol=4');
      if (delayedMount) await guest.unroute('**/music-controller.js');
      const known = await advancing(guest, 350);
      await guest.route('**/api/rooms/*?protocol=4', route => route.abort());
      await guest.evaluate(async () => { await (await import('/room-client.js')).roomClient.poll(); });
      const failedPoll = await advancing(guest, 350);
      await guest.unroute('**/api/rooms/*?protocol=4');
      await guest.evaluate(async () => { await (await import('/room-client.js')).roomClient.poll(); });
      const sameStage = await advancing(guest, 350);
      proof.steps.push({ episode: episode.id, delayedMount, unknown, known, failedPoll, sameStage, firstSnapshotIsBaseline: true });
      await guest.locator('#music-toggle').click(); await guest.keyboard.press('Escape');
    }
    await enable(guest);
    const discussPolling = await advancing(guest);
    await cmd(students[2].page, 'discussion-done');
    const peerSubmission = await advancing(guest);
    proof.steps.push({ episode: episode.id, discussReload: reloaded, explicitReenableAfterReload: discussPolling, peerSubmission });
    for (const i of [0, 1, 3]) await cmd(students[i].page, 'discussion-done');
    await cmd(host, 'open-final');
    for (const { page } of students) await page.locator('[name="discussion-choice"]').first().waitFor();
    await stage(students, 'final', true);
    const finalPlayback = await advancing(guest, 350);
    for (const [i, { page }] of students.entries()) {
      await page.locator('[name="discussion-choice"]').nth((i + 1) % 2).check();
      await cmd(page, 'final');
    }
    for (const { page } of students) await page.locator('.scene-text').waitFor();
    await stage(students, 'branch', true);
    const branchPlayback = await advancing(guest, 350);
    for (const { page } of students) {
      while (await page.locator('[data-action="discussion-next"]').count()) await click(page, 'discussion-next');
      await cmd(page, 'read');
    }
    await host.locator('.discussion-results').waitFor();
    const compareGuestStopped = await off(guest, true);
    await stage(students, 'compare', false);
    await shot(host, `${episode.id}-compare-host-off.png`);
    await enable(guest, true);
    const comparePolling = await advancing(guest);
    await shot(guest, `${episode.id}-compare-guest-reenabled.png`);
    await guest.keyboard.press('Escape');
    while (!await host.locator('[data-command="compare-done"]').count()) await cmd(host, 'compare-page', `[data-page="${(await snapshot(host)).current.page + 1}"]`);
    for (const { page } of students) await cmd(page, 'compare-done');
    await cmd(host, 'open-wrap');
    for (const { page } of students) await page.locator('[data-action="open-original"]').waitFor();
    await stage(students, 'wrap', true);
    const wrapPlayback = await advancing(guest, 350);
    proof.steps.push({ episode: episode.id, fullJourney: true, contexts: 4, finalPlayback, branchPlayback, compareGuestStopped, compareExplicitReenable: comparePolling, wrapPlayback, hostNeverReenabledAfterDiscuss: true, otherTwoAudioRequests: students.slice(2).map(s => s.requests.length) });
    for (const { page } of students) await page.context().close();
  }
  assert.deepEqual(proof.errors, []);
  proof.result = 'pass';
} catch (e) {
  proof.result = 'fail'; proof.error = e.stack; console.error(e); process.exitCode = 1;
} finally {
  proof.finishedAt = new Date().toISOString();
  await writeFile(join(out, 'evidence.json'), JSON.stringify(proof, null, 2) + '\n');
  await browser.close();
  console.log(`${proof.result}: ${out}`);
}
