import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { createClassroom, joinClassroom, classroomCommand } from '../server/classroom-store.js';
import { ensembleVersion, ensembleWritingVersion } from '../dist/ensemble-content.js';
import { dialogueLine } from '../dist/ensemble-content-v13.js';
import { getTeacherWriting } from '../server/class-writing-store.js';
import { openTeacherTask } from './teacher-navigation.mjs';

const out = process.env.IYAGI_QA_OUTPUT; assert(out); await mkdir(out, { recursive: true });
const store = new RoomStore(), server = createServer({ store });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const errors = [], checks = [], sessionKey = 'iyagi-ensemble-teacher-v1';
function fixture() {
  const key = 'ABCD-EFGH-JKMN', created = createClassroom(store, { episode: 'honggildong-v3', role: 'gildong', groups: 1, activityVersion: ensembleVersion, writingVersion: ensembleWritingVersion, teacherKey: key, requestId: randomUUID() });
  return { ...created, key, code: created.snapshot.code };
}
async function pageFor(saved) {
  const context = await browser.newContext({ viewport: { width: 1024, height: 768 } }), page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message)); page.on('dialog', dialog => dialog.accept());
  if (saved) await page.addInitScript(({ sessionKey, saved }) => { if (!sessionStorage.getItem(sessionKey)) sessionStorage.setItem(sessionKey, JSON.stringify(saved)); }, { sessionKey, saved });
  return page;
}
try {
  // The first module request can still be in flight when the native dialog closes.
  const lazy = fixture(), page = await pageFor({ code: lazy.code, token: lazy.token, key: lazy.key });
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  let gets = 0, chunks = 0;
  const isWorkspace = url => new URL(url).pathname === '/react/teacher-workspace.js';
  const isClassPoll = request => request.method() === 'GET' && new URL(request.url()).pathname === `/api/classes/${lazy.code}`;
  page.on('request', request => { if (isWorkspace(request.url())) chunks++; if (isClassPoll(request)) gets++; });
  await page.route('**/react/teacher-workspace.js', async route => { await gate; await route.continue(); });
  await page.goto(base + '/');
  assert.equal(chunks, 0, 'landing does not fetch the teacher React bundle');
  const entry = page.getByRole('button', { name: '메뉴 모음', exact: true });
  const importPending = page.waitForRequest(request => isWorkspace(request.url()));
  await entry.click();
  await importPending;
  const panel = page.locator('#teacher-dialog');
  await panel.getByText('메뉴를 불러오고 있어요.', { exact: true }).waitFor();
  await panel.getByRole('button', { name: '메뉴 모음 닫기' }).click();
  await panel.waitFor({ state: 'hidden' });
  assert(await entry.evaluate(button => document.activeElement === button));
  const loaded = page.waitForResponse(response => isWorkspace(response.url()));
  release();
  await (await loaded).finished();
  // Stay closed for at least one polling interval after the module arrived.
  await page.waitForTimeout(1800);
  assert.equal(gets, 0, 'closing during import must not start the class poll');
  const firstPoll = page.waitForResponse(response => isClassPoll(response.request()));
  await entry.click();
  await page.getByRole('button', { name: /수업 관리/ }).waitFor();
  assert.equal((await firstPoll).status(), 200);
  await openTeacherTask(page, 'prepare');
  await page.locator('.code').waitFor();
  assert.equal(await page.locator('.code').innerText(), lazy.code);
  assert.equal(chunks, 1); checks.push({ lazyTeacherBundle: true, closeDuringImport: true, reopenLegacySession: true }); await page.context().close();

  const recovery = fixture(), recovered = await pageFor(); let loseRecovery = true; const bodies = [];
  await recovered.route('**/api/classes/*/teacher', async route => {
    bodies.push(route.request().postDataJSON());
    if (loseRecovery) { loseRecovery = false; await route.fetch(); await route.abort(); } else await route.continue();
  });
  await recovered.goto(base + '/teacher.html'); await openTeacherTask(recovered, 'recover');
  await recovered.locator('[name=class-code]').fill(recovery.code); await recovered.locator('[name=teacher-key]').fill(recovery.key); await recovered.locator('#recover-teacher button').click();
  await recovered.locator('[data-do=teacher-retry]:enabled').waitFor();
  await recovered.reload(); await recovered.locator('[data-do=teacher-retry]').click(); await recovered.locator('.code').waitFor();
  assert.equal(await recovered.locator('.code').innerText(), recovery.code); assert.equal(bodies.length, 2); assert.deepEqual(bodies[0], bodies[1]);
  checks.push({ recoverySuccessResponseLost: true, pendingAcrossReload: true, sameRequestIdAndBody: true }); await recovered.context().close();

  const writing = fixture(), students = Array.from({ length: 4 }, (_, i) => joinClassroom(store, writing.code, { group: 1, nickname: `검사학생${i + 1}`, protocol: 9, requestId: randomUUID() }));
  function action(i, type, fields = {}) {
    const student = students[i], s = store.get(student.snapshot.code, student.token, 9);
    return store.command(s.code, student.token, { protocol: 9, type, requestId: randomUUID(), version: s.version, activityVersion: s.activityVersion, instanceId: s.instanceId, contentDigest: s.contentDigest, round: s.round, beat: s.beat, configEpoch: s.configEpoch, ...fields });
  }
  students.forEach((_, i) => action(i, 'ready', { ready: true })); classroomCommand(store, writing.code, writing.token, { type: 'start', requestId: randomUUID() });
  for (let pair = 0; pair < 2; pair++) {
    for (let turn = 0; turn < 70; turn++) {
      const s = store.get(students[pair * 2].snapshot.code, students[pair * 2].token, 9); if (s.current.node === 'end') break;
      const actor = pair * 2 + s.current.actor, current = store.get(students[actor].snapshot.code, students[actor].token, 9).current;
      const choice = current.choices[0];
      const speech = turn === 0 ? '교사 전환 검사 대사' : dialogueLine(current.episode, current.edition, current.node, choice.id) ? choice.label : undefined;
      action(actor, 'ensemble-action', { action: choice.id, ensembleRevision: current.revision, ...(speech ? { speech } : {}) });
      assert(turn < 69);
    }
  }
  students.forEach((_, i) => { const s = store.get(students[i].snapshot.code, students[i].token, 9); action(i, 'ensemble-action', { action: 'read-original', ensembleRevision: s.current.revision }); });
  action(0, 'ensemble-action', { action: 'reflect', ensembleRevision: store.get(students[0].snapshot.code, students[0].token, 9).current.revision, sourceScene: 0, speech: '원작을 읽고 유지한 나의 생각' });
  const raw = getTeacherWriting(store, writing.code, writing.token), reader = await pageFor({ code: writing.code, token: writing.token, key: writing.key });
  await reader.goto(base + '/ensemble.html?teacher=1'); await openTeacherTask(reader, 'writing'); await reader.locator('[data-do=writing-load]').click();
  await reader.locator('details.student-writing').last().waitFor(); assert.equal(await reader.locator('details.student-writing').count(), 4);
  await reader.locator('details.student-writing > summary').filter({hasText:'검사학생1'}).click(); assert((await reader.locator('body').innerText()).includes('원작을 읽고 유지한 나의 생각'));
  for (const [button, filename] of [['writing-download', 'writing.json'], ['writing-text', 'writing.txt']]) {
    const pending = reader.waitForEvent('download'); await reader.locator(`[data-do=${button}]`).click(); const file = await pending; await file.saveAs(`${out}/${filename}`);
  }
  assert.deepEqual(JSON.parse(await readFile(`${out}/writing.json`, 'utf8')), raw); assert((await readFile(`${out}/writing.txt`, 'utf8')).includes('교사 전환 검사 대사'));
  await openTeacherTask(reader, 'monitor');
  let releaseStale, markCaptured;
  const staleGate = new Promise(resolve => { releaseStale = resolve; }), captured = new Promise(resolve => { markCaptured = resolve; });
  let delayOneGet = true;
  await reader.route('**/api/classes/' + writing.code, async route => {
    if (route.request().method() !== 'GET' || !delayOneGet) return route.continue();
    delayOneGet = false; const response = await route.fetch(); markCaptured(); await staleGate;
    await route.fulfill({ response, headers: { ...response.headers(), 'x-qa-delayed': 'yes' } });
  });
  await captured;
  await reader.locator('.teacher-controls [data-command=pause]').click(); await reader.locator('.teacher-group[data-state=paused]').waitFor();
  const staleResponse = reader.waitForResponse(response => response.headers()['x-qa-delayed'] === 'yes'); releaseStale(); await staleResponse;
  await reader.evaluate(() => new Promise(requestAnimationFrame));
  assert.equal(await reader.locator('.teacher-group').getAttribute('data-state'), 'paused', 'an older GET cannot undo a confirmed pause');
  await reader.locator('.teacher-controls [data-command=resume]').click(); await reader.locator('.teacher-group[data-state=playing]').waitFor();
  await reader.locator('.teacher-controls [data-command=close]').click(); await reader.locator('[data-teacher-screen=writing]').waitFor();
  await openTeacherTask(reader, 'storage'); await reader.locator('[data-do=writing-delete]').click(); await reader.getByText('서버 수집 글을 지웠습니다.', { exact: true }).waitFor();
  assert.equal(getTeacherWriting(store, writing.code, writing.token).records.length, 0);
  checks.push({ legacyTeacherQueryEntry: true, realFourStudentWriting: true, jsonMetadataPreserved: true, textExport: true, pauseResume: true, delayedSnapshotCannotUndoCommand: true, closeDelete: true }); await reader.context().close();
  assert.deepEqual(errors, []);
} finally {
  await writeFile(`${out}/results.json`, JSON.stringify({ scope: 'Chrome emulation; real memory API; no physical device/student observation', checks, errors }, null, 2));
  await browser.close(); server.closeAllConnections(); await new Promise(resolve => server.close(resolve));
}
console.log(JSON.stringify({ passed: true, checks }));
