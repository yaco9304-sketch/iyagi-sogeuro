import { waitForAsyncCondition } from './wait-async-condition.mjs';
// Phase C browser check (2026-11-07, actual Claude Opus 5.5): three-person groups by teacher decision and
// continuing without a student who left. Memory RoomStore on port 0 (disconnect after 3 s), real teacher
// screen and independent student Chrome contexts; other seats are synthetic HTTP clients on protocol 8.
// Output: IYAGI_QA_OUTPUT (screenshots with sha256, evidence.json, the downloaded TXT).
import assert from 'node:assert/strict';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { chromium } from 'playwright-core';
import { RoomStore } from '../server/room-store.js';
import { createServer } from '../server.js';
import { dialogueDefinitions, dialogueNextIds, replayDialogue } from '../dist/dialogue-activity.js';
import { choiceScene } from '../dist/discussion-engine.js';

const out = process.env.IYAGI_QA_OUTPUT; assert(out, 'IYAGI_QA_OUTPUT is required'); await mkdir(out, { recursive: true });
const d = dialogueDefinitions['gildong-dialogue-v1'];
const store = new RoomStore({ disconnectMs: 3000 }), server = createServer({ store });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const errors = [], checks = [], captures = [], pages = [];
const pass = check => { checks.push({ check, result: 'pass' }); console.log('pass ·', check); };
async function page(width = 1280, height = 900) {
  const c = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce', acceptDownloads: true }), p = await c.newPage();
  p.setDefaultTimeout(20000); p.on('pageerror', e => errors.push(e.message)); p.on('dialog', x => x.accept()); pages.push(p); return p;
}
async function shot(p, name) {
  const path = `${out}/${name}.png`; await p.screenshot({ path, fullPage: true });
  captures.push({ file: name + '.png', tool: 'playwright-core chromium (system Google Chrome, headless)', target: p.url().replace(origin, '<origin>'), sha256: createHash('sha256').update(await readFile(path)).digest('hex') });
}
const api = async (path, { method = 'GET', body, token } = {}) => { const r = await fetch(origin + path, { method, headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) }); const v = await r.json(); if (!r.ok) throw Object.assign(Error(v.message), { status: r.status }); return v; };
const snap = s => api(`/api/rooms/${s.code}?protocol=8`, { token: s.token }).then(v => v.snapshot);
const act = async (s, type, fields = {}) => { const v = await snap(s); return api(`/api/rooms/${v.code}/commands`, { method: 'POST', token: s.token, body: { protocol: 8, type, requestId: crypto.randomUUID(), version: v.version, activityVersion: v.activityVersion, instanceId: v.instanceId, contentDigest: v.contentDigest, round: v.round, beat: v.beat, configEpoch: v.configEpoch, ...fields } }); };
const walk = async s => { let actions = (await snap(s)).current.dialogue.actions.map(a => ({ action: a.action })); for (let n = actions.length; replayDialogue(actions, undefined, d).state.place !== 'ended'; n++) { const next = dialogueNextIds(actions, d)[0]; await act(s, 'dialogue-action', { action: next, dialogueRevision: n }); actions = [...actions, { action: next }]; } };
const join = async (code, group, nickname) => { const v = await api(`/api/classes/${code}/join`, { method: 'POST', body: { group, nickname, protocol: 8, requestId: crypto.randomUUID() } }); return { code: v.snapshot.code, token: v.token, id: v.snapshot.me }; };
// A browser student's own seat, to speed through steps this check is not about.
const seatOf = async p => { await p.waitForFunction(() => Boolean(sessionStorage.getItem('iyagi-room-v1'))); return p.evaluate(() => JSON.parse(sessionStorage.getItem('iyagi-room-v1'))); };
const stageOf = async p => p.evaluate(async () => { const c = (await import('/room-client.js')).roomClient; await c.poll(); return c.snapshot?.stage; });
const until = (p, stage) => waitForAsyncCondition(p, async v => { const c = (await import('/room-client.js')).roomClient; await c.poll(); return c.snapshot?.stage === v; }, stage, { polling: 300 });
const enter = async (p, code, name, group) => {
  await p.goto(origin); await p.locator('[data-class-entry]').click();
  await p.fill('#class-code-input', code); await p.locator('#class-code button').click(); await p.fill('#class-name', name); await p.selectOption('#class-group', String(group)); await p.locator('#class-join button').click();
};
async function openClass(teacher, episode, role, groups) {
  await teacher.goto(origin + '/classroom.html');
  await teacher.locator(`[name=episode][value="${episode}"]`).check(); await teacher.locator(`[name=role][value="${role}"]`).check(); await teacher.fill('#teacher-groups', String(groups));
  await teacher.locator('#teacher-create button[type=submit]').click(); await teacher.locator('.join-code').waitFor();
  return (await teacher.locator('.join-code').innerText()).trim();
}
const card = (teacher, n) => teacher.locator('.class-group').nth(n - 1);
const keepAlive = seats => { const t = setInterval(() => { for (const s of seats) snap(s).catch(() => {}); }, 800); return () => clearInterval(t); };

try {
  // 1. Dialogue (gildong): group 2 starts with three by the teacher; group 1 loses one of four mid-way.
  const teacher = await page();
  const code = await openClass(teacher, 'honggildong-v3', 'gildong', 2);
  assert.equal(store.classrooms[code].rosterVersion, 'class-roster-v1'); assert.equal(store.classrooms[code].writingVersion, 'class-writing-v1');
  const a = await page(390, 844), dPage = await page(390, 844), e = await page(390, 844);
  await enter(a, code, '가람', 1); await enter(dPage, code, '다온', 1); await enter(e, code, '이슬', 2);
  await e.locator('[data-dialogue=ready]').waitFor();
  assert.match(await e.locator('article').innerText(), /기본 4명, 선생님이 정하면 3명도 시작해요/);
  const b = await join(code, 1, '보람'), c = await join(code, 1, '찬솔'), e2 = await join(code, 2, '윤슬'), e3 = await join(code, 2, '하늘');
  const stop = keepAlive([b, c, e2, e3]);
  for (const p of [a, dPage, e]) await p.locator('[data-dialogue=ready]').click();
  for (const s of [b, c, e2, e3]) await act(s, 'ready', { ready: true });
  await card(teacher, 2).locator('[data-class-command=start-three]:not([disabled])').waitFor();
  assert.match(await card(teacher, 2).innerText(), /기본은 4명입니다/);
  await shot(teacher, 'c1-teacher-lobby-three');
  await teacher.locator('.class-actions [data-class-command=start]', { hasText: '준비된 1모둠 시작' }).click();
  await until(a, 'first');
  assert.equal(store.rooms[store.classrooms[code].groups[1]].phase, 'lobby', 'class-wide start leaves the three-person group');
  await card(teacher, 2).locator('[data-class-command=start-three]').click();
  await until(e, 'first');
  const g2 = store.rooms[store.classrooms[code].groups[1]];
  assert.deepEqual(g2.startedWith.count, 3); assert.equal(g2.startedWith.decision, 'teacher-three');
  await card(teacher, 2).getByText('참여 3명 · 선생님이 3명으로 시작').waitFor();
  pass('teacher starts a ready three-person group only from its own card; the class-wide start leaves it waiting');

  // Group 1 first judgement: two browser students click, two HTTP seats send.
  for (const p of [a, dPage]) { await p.locator('[data-character=begin]').click(); await p.locator('[name=character-action][value="g-name"]').check(); await p.locator('[data-character=commit]').click(); }
  for (const s of [b, c]) await act(s, 'first', { action: 'g-chance' });
  await until(a, 'discuss');
  assert.equal(await a.locator('.dialogue-first-choices li').count(), 4);
  // D's tab goes away (stops polling). The teacher sees the lost connection and takes D out of this activity.
  const dSeat = await seatOf(dPage); await dPage.goto('about:blank');
  await card(teacher, 1).getByText('다온 · 연결 끊김').waitFor();
  await card(teacher, 1).locator('details[id^=help] > summary').click();
  await card(teacher, 1).locator('[data-class-command=exclude]').click();
  await card(teacher, 1).getByText('참여 3명 · 빠짐 1명').waitFor();
  assert.match(await card(teacher, 1).innerText(), /다온 · 빠짐\(함께 이야기 단계에서\)/);
  assert.match(await card(teacher, 1).innerText(), /0\/3명 토의 마침/);
  await card(teacher, 1).locator('details[id^=help] > summary').click().catch(() => {});
  await shot(teacher, 'c2-teacher-after-exclude');
  pass('teacher card counts against three after excluding the disconnected student; nothing is recorded for that seat');
  // Still the same step: the teacher could put D back. The others finish the step instead.
  await a.locator('[data-roster-absent]').waitFor();
  assert.match(await a.locator('[data-roster-absent]').innerText(), /다온 친구는 함께 이야기 단계부터 이번 활동에 함께하지 못했어요\. 남은 3명이 이어 가요\./);
  await shot(a, 'c3-student-absent-notice');
  await a.locator('[data-dialogue=discussion-done]').click(); for (const s of [b, c]) await act(s, 'discussion-done');
  await until(a, 'final');
  pass('the step moves on when the three remaining students finish; the others see who could not take part');

  // D comes back on the same tab: not readmitted, the stage has moved on, the screen says what happened.
  await dPage.goto(origin + '/#room');
  await dPage.locator('[data-roster-excluded]').waitFor();
  const dText = await dPage.locator('article').innerText();
  assert.match(dText, /이번 활동에서 빠졌어요/); assert.match(dText, /이번 활동에는 다시 들어갈 수 없어요/); assert.match(dText, /프로그램이 대신 고른 것은 없어요/);
  await shot(dPage, 'c4-excluded-student-back');
  await card(teacher, 1).getByText('다시 연결됨 · 이번 활동은 읽기만 해요').waitFor();
  assert.equal(await card(teacher, 1).locator('[data-class-command=readmit]').count(), 0);
  const dRoom = store.rooms[dSeat.code];
  assert.equal(dRoom.excluded[Object.keys(dRoom.excluded)[0]].stage, 'discuss'); assert.equal(dRoom.acks.discussed[Object.keys(dRoom.excluded)[0]], undefined);
  pass('a returning excluded student is not readmitted and is told why; no acknowledgement was made for them');

  // The three finish: A clicks, B and C send; A's branch steps go through A's own seat.
  await a.locator('[name=character-action][value="g-name"]').check(); await a.locator('[data-character=commit]').click();
  for (const s of [b, c]) await act(s, 'final', { action: 'g-chance' });
  await until(a, 'branch');
  const aSeat = await seatOf(a);
  for (const s of [{ code: aSeat.code, token: aSeat.token }, b, c]) { await walk(s); await act(s, 'read'); }
  await until(a, 'compare');
  assert.equal((await snap(b)).current.paths.length, 3, 'only the three who read their stories are compared');
  await a.locator('[data-dialogue=compare-done]').click(); for (const s of [b, c]) await act(s, 'compare-done');
  await until(a, 'wrap');
  for (const s of [b, c]) await act(s, 'done');
  await a.locator('[data-dialogue=done]').click();
  await waitForAsyncCondition(a, async () => (await import('/room-client.js')).roomClient.snapshot?.current?.done === true, null, { polling: 300 });
  await card(teacher, 1).getByText('3/3 마무리').first().waitFor();
  await shot(teacher, 'c5-teacher-three-finished');
  pass('the remaining three finish every dialogue stage; teacher shows 3/3');

  // Group 2 (three from the start) finishes too, then the teacher ends the class and downloads the TXT.
  const eSeat = await seatOf(e), eAll = [{ code: eSeat.code, token: eSeat.token }, e2, e3];
  for (const s of eAll) await act(s, 'first', { action: 'g-name' });
  for (const s of eAll) await act(s, 'discussion-done');
  for (const s of eAll) await act(s, 'final', { action: 'g-name' });
  for (const s of eAll) { await walk(s); await act(s, 'read'); }
  for (const s of eAll) await act(s, 'compare-done');
  for (const s of eAll) await act(s, 'done');
  await teacher.locator('#class-ending > summary').click(); await teacher.locator('#class-ending [data-class-command=close]').click();
  await teacher.locator('#class-forget').waitFor();
  const groups = store.classrooms[code].groups.map(x => store.rooms[x]);
  assert.deepEqual(groups.map(g => g.aborted), [false, false]);
  await teacher.locator('#writing-load').click(); await teacher.locator('#writing-download-text').waitFor();
  const download = teacher.waitForEvent('download'); await teacher.locator('#writing-download-text').click();
  const text = await readFile(await (await download).path(), 'utf8');
  await writeFile(`${out}/gildong-roster-record.txt`, text);
  assert.match(text, /1모둠 · 4명으로 시작 · 빠짐 다온\(함께 이야기 단계에서/);
  assert.match(text, /2모둠 · 3명으로 시작\(선생님이 3명으로 시작\)/);
  assert.match(text, /빠진 학생 대신 프로그램이 고른 것은 없어요/);
  pass('both groups end complete (aborted false); the teacher TXT states start counts and who left at which step');
  stop();

  // 2. Deep reading (제비 심화): a three-person group by teacher decision, counts against three.
  const t2 = await page();
  await t2.goto(origin + '/classroom.html');
  await t2.locator('[name=episode][value="happy-prince-v1"]').check(); await t2.locator('[name=role][value="prince-swallow"]').check();
  await t2.locator('[name=activityVersion][value="literary-class-v3"]').check(); await t2.fill('#teacher-groups', '1');
  await t2.locator('#teacher-create button[type=submit]').click(); await t2.locator('.join-code').waitFor();
  const code2 = (await t2.locator('.join-code').innerText()).trim();
  const r = await page(390, 844); await enter(r, code2, '미르', 1);
  await r.locator('[data-reading-room=ready]').waitFor();
  assert.match(await r.locator('.reader-sheet').innerText(), /기본 4명, 선생님이 정하면 3명도 시작해요/);
  const r2 = await join(code2, 1, '나래'), r3 = await join(code2, 1, '누리'); const stop2 = keepAlive([r2, r3]);
  await r.locator('[data-reading-room=ready]').click(); for (const s of [r2, r3]) await act(s, 'ready', { ready: true });
  await card(t2, 1).locator('[data-class-command=start-three]:not([disabled])').click();
  await until(r, 'reading');
  await card(t2, 1).getByText('0/3명 첫 판단').waitFor();
  await shot(t2, 'c6-reading-teacher-three');
  await shot(r, 'c7-reading-student-three');
  stop2();
  pass('deep reading starts with three by the teacher; the teacher card counts first judgements out of three');

  // 3. Old same-character activity (자라): the paging student leaves; the role moves, the screen says so.
  const t3 = await page();
  const code3 = await openClass(t3, 'palace-draft-v4', 'turtle', 1);
  assert.equal(store.rooms[store.classrooms[code3].groups[0]].activityVersion, 'same-character-v1');
  const o1 = await page(390, 844); await enter(o1, code3, '첫째', 1);
  const o = [await join(code3, 1, '둘째'), await join(code3, 1, '셋째'), await join(code3, 1, '넷째')]; const stop3 = keepAlive(o);
  const o1Seat = await seatOf(o1);
  for (const s of [{ code: o1Seat.code, token: o1Seat.token }, ...o]) await act(s, 'ready', { ready: true });
  await t3.locator('.class-actions [data-class-command=start]', { hasText: '준비된 1모둠 시작' }).click();
  await until(o1, 'first');
  const choice = choiceScene('palace-draft-v4', 'turtle').choices[0].id;
  for (const s of o) await act(s, 'first', { action: choice });
  // 첫째 (the facilitator) closes the tab before choosing.
  await o1.goto('about:blank');
  await card(t3, 1).getByText('첫째 · 연결 끊김').waitFor();
  await card(t3, 1).locator('details[id^=help] > summary').click();
  await card(t3, 1).locator('[data-class-command=exclude]').click();
  await card(t3, 1).getByText('참여 3명 · 빠짐 1명').waitFor();
  const g3 = store.rooms[store.classrooms[code3].groups[0]];
  assert.equal(g3.stage, 'discuss', 'the three had chosen; excluding the fourth published their choices');
  assert.equal(g3.shared.first.length, 3); assert.notEqual(g3.hostId, Object.keys(g3.excluded)[0], 'the paging role moved');
  assert.equal(g3.submissions[Object.keys(g3.excluded)[0]], undefined, 'no first choice was made for the excluded facilitator');
  if (g3.paused) await card(t3, 1).locator('[data-class-command=resume]').click();
  await t3.waitForFunction(() => !document.querySelector('.class-group .group-stage')?.textContent.includes('잠시 멈춤'));
  await shot(t3, 'c8-old-teacher-after-exclude');
  await o1.goto(origin + '/#room'); await o1.getByText('이번 활동에서 빠졌어요').waitFor();
  await shot(o1, 'c9-old-excluded-student');
  for (const s of o) await act(s, 'discussion-done');
  const facilitator = (await Promise.all(o.map(async s => ({ s, host: (await snap(s)).host })))).find(x => x.host).s;
  await act(facilitator, 'open-final');
  for (const s of o) await act(s, 'final', { action: choice });
  for (const s of o) await act(s, 'read');
  for (const s of o) await act(s, 'compare-done');
  await act(facilitator, 'open-wrap');
  for (const s of o) await act(s, 'done');
  await card(t3, 1).getByText('3/3 마무리').first().waitFor();
  await t3.locator('#class-ending > summary').click(); await t3.locator('#class-ending [data-class-command=close]').click(); await t3.locator('#class-forget').waitFor();
  assert.equal(store.rooms[store.classrooms[code3].groups[0]].aborted, false);
  stop3();
  pass('old same-character activity: the paging role moves to a participant, the three finish, the excluded screen explains');

  assert.deepEqual(errors, []);
} catch (error) {
  errors.push(String(error.stack || error));
  for (const [n, p] of pages.entries()) await p.screenshot({ path: `${out}/failure-${n}.png`, fullPage: true }).catch(() => {});
  throw error;
} finally {
  await writeFile(`${out}/evidence.json`, JSON.stringify({ date: '2026-11-07', reviewer: 'actual Claude Opus 5.5 (claude-opus-5-5)', server: 'memory RoomStore, listen(0), disconnectMs 3000', participants: 'synthetic', checks, captures, pageErrors: errors }, null, 2));
  await browser.close(); server.close();
}
