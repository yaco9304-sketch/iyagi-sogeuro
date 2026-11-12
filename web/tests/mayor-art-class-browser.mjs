// Phase K remaining: a new mayor class (v2) shows the reviewed winter-square picture; a class opened with v1 keeps
// the picture it started with. Synthetic Chrome, in-memory store, port 0. Usage: IYAGI_QA_OUTPUT=<dir> node tests/mayor-art-class-browser.mjs
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { createClassroom, joinClassroom, classroomCommand } from '../server/classroom-store.js';
import { rosterVersion, dialogueForRole } from '../dist/dialogue-activity.js';

const out = process.env.IYAGI_QA_OUTPUT; assert(out); await mkdir(out, { recursive: true });
const store = new RoomStore(), server = createServer({ store }); await new Promise(done => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const checks = [], errors = [];
try {
  for (const [activityVersion, expected, size] of [
    [dialogueForRole('happy-prince-v1', 'prince-mayor').activityVersion, 'mayor-square-winter-pov-v2.webp', { width: 1180, height: 820 }],
    ['mayor-grounded-dialogue-v1', 'prince-city-pov-v1.webp', { width: 1180, height: 820 }],
    [dialogueForRole('happy-prince-v1', 'prince-mayor').activityVersion, 'mayor-square-winter-pov-v2.webp', { width: 820, height: 1180 }],
  ]) {
    const teacher = createClassroom(store, { episode: 'happy-prince-v1', role: 'prince-mayor', groups: 1, requestId: randomUUID(), rosterVersion, activityVersion, writingVersion: 'class-writing-v1' });
    const students = Array.from({ length: 4 }, (_, i) => joinClassroom(store, teacher.snapshot.code, { group: 1, nickname: `학생${i}`, protocol: 8, requestId: randomUUID() }));
    const send = (i, type, fields = {}) => { const s = store.get(students[i].snapshot.code, students[i].token, 8); return store.command(s.code, students[i].token, { type, protocol: 8, instanceId: s.instanceId, contentDigest: s.contentDigest, activityVersion: s.activityVersion, requestId: randomUUID(), round: s.round, beat: s.beat, configEpoch: s.configEpoch, version: s.version, ...fields }); };
    for (let i = 1; i < 4; i++) send(i, 'ready', { ready: true });
    const context = await browser.newContext({ viewport: size, reducedMotion: 'reduce', hasTouch: true });
    await context.addInitScript(value => sessionStorage.setItem('iyagi-room-v1', value), JSON.stringify({ code: students[0].snapshot.code, token: students[0].token, protocol: 8 }));
    const page = await context.newPage(); page.setDefaultTimeout(12000); page.on('pageerror', e => errors.push(e.message));
    await page.goto(`${origin}/#room`); await page.locator('[data-dialogue=ready]').waitFor();
    send(0, 'ready', { ready: true }); classroomCommand(store, teacher.snapshot.code, teacher.token, { type: 'start', requestId: randomUUID() });
    const art = page.locator(`img[src$="${expected}"]`).first();
    await art.waitFor(); await art.evaluate(img => img.decode());
    assert(await art.evaluate(img => img.complete && img.naturalWidth > 0 && img.getBoundingClientRect().width > 100));
    const name = `${activityVersion}-${size.width}x${size.height}`;
    await page.screenshot({ path: `${out}/${name}.png`, fullPage: false });
    checks.push({ activityVersion, viewport: size, picture: expected, shown: true });
    await context.close();
  }
  assert.deepEqual(errors, []);
} catch (error) {
  checks.push({ failed: error.stack });
  for (const [index, p] of browser.contexts().flatMap(c => c.pages()).entries()) await p.screenshot({ path: `${out}/failure-${index}.png`, fullPage: true }).catch(() => {});
  throw error;
} finally {
  await writeFile(`${out}/evidence.json`, JSON.stringify({ origin, checks, errors, scope: 'synthetic Chrome; tablet-sized viewports emulated (hasTouch); class start page of new v2 and old v1 mayor classes; no actual student or device claim' }, null, 2));
  await browser.close(); server.closeAllConnections(); await new Promise(done => server.close(done));
}
