import { waitForAsyncCondition } from './wait-async-condition.mjs';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { prepareDiscussion, chooseInterpretation } from './reading-steps.mjs';
const out = process.env.IYAGI_QA_OUTPUT || '../output/development/phase-40/proof';
await mkdir(out, { recursive: true });
const store = new RoomStore(), server = createServer({ store }); await new Promise(r => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const contexts = [], errors = [], checks = [];
async function page(width = 1280) { const c = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' }); contexts.push(c); const p = await c.newPage(); p.on('pageerror', e => errors.push(e.message)); return p; }
async function snapshot(p) { return p.evaluate(async () => (await import('/room-client.js')).roomClient.snapshot); }
async function stage(p, value) { await waitForAsyncCondition(p, async v => (await import('/room-client.js')).roomClient.snapshot?.stage === v, value); }
try {
 const teacher = await page(); let loseCreate = true;
 await teacher.route('**/api/classes', async r => { if (loseCreate && r.request().method() === 'POST') { loseCreate = false; await r.fetch(); await r.abort('failed'); } else await r.continue(); });
 await teacher.goto(`${origin}/classroom.html`); await teacher.locator('[name="episode"][value="honggildong-v3"]').check(); await teacher.fill('#teacher-groups', '2');
 await teacher.locator('#teacher-create button[type="submit"]').click(); await teacher.locator('#class-retry').waitFor(); await teacher.reload(); await teacher.locator('#class-retry').click(); await teacher.locator('.join-code').waitFor();
 const code = (await teacher.locator('.join-code').innerText()).trim(); assert.equal(Object.keys(store.classrooms).length, 1); assert.equal(Object.keys(store.rooms).length, 2);
 await teacher.screenshot({ path: `${out}/teacher-waiting.png` });
 const students = [];
 for (let i = 0; i < 8; i++) {
  const p = await page(i === 0 ? 390 : 1280); students.push(p);
  if (i === 0) { let loseJoin = true; await p.route(`**/api/classes/${code}/join`, async r => { if (loseJoin) { loseJoin = false; await r.fetch(); await r.abort('failed'); } else await r.continue(); }); }
  await p.goto(`${origin}/#class:${code}`); await p.locator('#class-code button').click(); await p.fill('#class-name', `친구${i + 1}`); await p.selectOption('#class-group', String(Math.floor(i / 4) + 1));
  if (i === 0) await p.screenshot({ path: `${out}/student-join-390.png` });
  await p.locator('#class-join button').click();
  if (i === 0) { await p.locator('[data-action="retry-room"]').waitFor(); await p.reload(); await p.locator('[data-action="retry-room"]').click(); }
  await p.locator('[data-command="ready"]').waitFor();
  assert.equal(await p.locator('[name="shared-role"], [data-command="start"]').count(), 0);
  await p.locator('[data-command="ready"]').click();
 }
 await teacher.locator('[data-class-command="start"]').filter({ hasText: '2모둠' }).waitFor();
 await teacher.reload(); await teacher.locator('.join-code').waitFor(); assert.equal((await teacher.locator('.join-code').innerText()).trim(), code);
 await teacher.screenshot({ path: `${out}/teacher-ready.png` });
 await teacher.locator('[data-class-command="start"]').click(); for (const p of students) await stage(p, 'first');
 await students[0].reload(); await students[0].locator('[name="discussion-choice"]').first().waitFor(); assert.equal((await snapshot(students[0])).group, 1);
 await teacher.locator('[data-class-command="pause"]').click(); await waitForAsyncCondition(students[0], async () => (await import('/room-client.js')).roomClient.snapshot.paused);
 await students[0].locator('fieldset.action-picker[disabled]').waitFor({timeout:8000}).catch(async e => { console.log(await students[0].evaluate(async () => { const r=(await import('/room-client.js')).roomClient; return {error:r.error, connected:r.connected, state:r.snapshot, dom:document.querySelector('#experience').innerText}; })); throw e; });
 await teacher.locator('[data-class-command="resume"]').click(); await waitForAsyncCondition(students[0], async () => !(await import('/room-client.js')).roomClient.snapshot.paused);
 for (const p of students.slice(0, 4)) { await p.locator('[name="discussion-choice"]').first().check(); await p.locator('[data-command="first"]').click(); }
 for (const p of students.slice(0, 4)) await stage(p, 'discuss'); assert.equal((await snapshot(students[4])).stage, 'first');
 await teacher.screenshot({ path: `${out}/teacher-two-group-progress.png` });
 for (const p of students.slice(0, 4)) { await p.locator('.discussion-choices').waitFor(); await prepareDiscussion(p); await p.locator('[data-command="discussion-done"]').click(); }
 await students[0].locator('[data-command="open-final"]').click();
 for (const p of students.slice(0, 4)) { await stage(p, 'final'); await p.getByRole('heading', {name:'다시 골라요',exact:true}).waitFor(); await p.locator('[name="discussion-choice"]').last().check(); await p.locator('[data-command="final"]').click(); }
 for (const p of students.slice(0, 4)) {
  await stage(p, 'branch'); await p.locator('.scene-reading').waitFor();
  while (!(await p.locator('[data-command="read"]').count())) await p.locator('[data-action="discussion-next"]').click();
  await p.locator('[data-command="read"]').click();
 }
 await stage(students[0], 'compare'); await students[0].locator('.discussion-results').waitFor();
 while (!(await students[0].locator('[data-command="compare-done"]').count())) { await students[0].locator('[data-command="compare-page"][data-page]').last().click(); await waitForAsyncCondition(students[0], async () => !(await import('/room-client.js')).roomClient.busy); }
 for (const p of students.slice(0, 4)) await p.locator('[data-command="compare-done"]').click();
 await students[0].locator('[data-command="open-wrap"]').click();
 for (const p of students.slice(0, 4)) {
  await stage(p, 'wrap'); await chooseInterpretation(p); await p.locator('#room-reflection').fill('CLASSROOM-PRIVATE-THOUGHT'); await p.locator('[data-action="group-finish"]').click();
 }
 await teacher.waitForFunction(() => document.querySelector('.class-group')?.textContent.includes('4/4 마무리'));
 assert.equal(await students[0].locator('[data-command="next-round"]').count(), 0);
 assert(!JSON.stringify(store.rooms).includes('CLASSROOM-PRIVATE-THOUGHT')); assert(!JSON.stringify(store.classrooms).includes('CLASSROOM-PRIVATE-THOUGHT'));
 await teacher.screenshot({ path: `${out}/teacher-first-group-finished.png` });
 teacher.on('dialog', d => d.accept()); await teacher.locator('#class-ending summary').click(); await teacher.locator('[data-class-command="close"]').click();
 await teacher.locator('#class-forget').waitFor(); await students[4].getByRole('heading', { name: '방이 끝났어요' }).waitFor();
 checks.push('teacher create response-loss retry', 'one code / two groups / eight independent clients', 'fixed work and role / no teacher student seat', 'student join response-loss retry', 'teacher and student reload restore', 'teacher start/pause/resume', 'separate group progress', 'first group completes full discussion and own reading', 'teacher close');
 const narrow = await page(360); await narrow.goto(`${origin}/classroom.html`); assert(await narrow.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await narrow.screenshot({ path: `${out}/teacher-create-360.png` });
 assert.deepEqual(errors, []); await writeFile(`${out}/evidence.json`, JSON.stringify({ result: 'pass', checks, errors }, null, 2)); console.log('Classroom browser pass: teacher + 8 students, recovery retries, reload, full first-group activity, pause/resume/close.');
} catch (e) { console.error(e); await writeFile(`${out}/failure.json`, JSON.stringify({ error: e.stack, errors, checks }, null, 2)); for (let i = 0; i < contexts.length; i++) { const p = contexts[i].pages()[0]; if (p) await p.screenshot({ path: `${out}/failure-${i}.png` }).catch(() => {}); } process.exitCode = 1; }
finally { await browser.close(); server.closeAllConnections(); await new Promise(r => server.close(r)); }
