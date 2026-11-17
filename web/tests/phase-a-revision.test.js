import {createClassDialogueStore} from '../src/services/class-dialogue-store.ts';
import {renderClassDialogue} from './render-class-dialogue.mjs';
// Phase A (2026-11-07): a delete is reported only after storage no longer holds the record,
// a teacher takes a class back with a separate key, and closing a tab is not offered as deleting.
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { RoomStore } from '../server/room-store.js';
import { createClassroom, joinClassroom, classroomCommand, getClassroom, classroomInfo, recoverTeacher } from '../server/classroom-store.js';
import { failureLimit, normalizeTeacherKey } from '../server/teacher-recovery.js';
import { createServer } from '../server.js';
import { ExperienceRecords, experienceStorageKey } from '../dist/experience-records.js';
import { CharacterExperience } from '../dist/character-experience.js';
import { characterWorkFor } from '../dist/character-experience-data.js';
import { speakAsCharacter } from '../dist/character-experience-engine.js';
import { TokkiExperience } from '../dist/tokki-experience.js';
import { createExperience, enterCourt, applyAction } from '../dist/tokki-experience-engine.js';
import { ClassroomDialogue, classroomRecordKey, classroomForgottenKey } from '../dist/classroom-dialogue.js';

// Writes to one key can be made to fail, the way a full or blocked storage fails for one item.
class FaultyStorage {
  constructor() { this.map = new Map(); this.failKeys = new Set(); }
  getItem(key) { return this.map.has(key) ? this.map.get(key) : null; }
  setItem(key, value) { if (this.failKeys.has(key)) throw Error('QuotaExceededError'); this.map.set(key, String(value)); }
  removeItem(key) { this.map.delete(key); }
}
const noop = () => {}, fakeContainer = { querySelector: () => null };
const ids = storage => JSON.parse(storage.getItem(experienceStorageKey)).records.map(r => r.id);
const rejected = (fn, status, pattern) => assert.throws(fn, e => e.status === status && (!pattern || pattern.test(e.message)), `expected ${status}`);
const say = (work, attempt, list) => list.reduce((a, id) => speakAsCharacter(work, a, id), attempt);

function finishedGildong(storage) {
  const store = new ExperienceRecords(storage), experience = new CharacterExperience(store);
  experience.configure('honggildong-v3'); experience.enter();
  experience.attempt = say(characterWorkFor('honggildong-v3'), experience.attempt, ['g-name', 'g-why', 'g-quiet']);
  experience.page = 'finish'; experience.responses = { x: '나만 아는 생각' }; experience.persist();
  experience.recordAction('finish-activity', noop, fakeContainer);
  return { store, experience };
}

test('R1 store: a failed delete keeps the record in memory and storage and never deletes it later', () => {
  const storage = new FaultyStorage(), store = new ExperienceRecords(storage);
  const { experience } = finishedGildong(storage);
  const id = experience.attempt.id;
  const other = new ExperienceRecords(storage);
  storage.failKeys.add(experienceStorageKey);
  assert.equal(other.remove([id]), false);
  assert(other.get(id), 'memory list still shows what storage holds');
  assert.deepEqual(ids(storage), [id]);
  storage.failKeys.clear();
  // A later unrelated save must not carry out the failed delete silently.
  const second = new CharacterExperience(other); second.configure('happy-prince-v1');
  second.attempt = say(second.work, second.attempt, ['p-time']); second.page = 'play'; second.persist();
  assert(ids(storage).includes(id));
  assert.equal(other.remove([id]), true);
  assert(!ids(storage).includes(id));
  assert.equal(new ExperienceRecords(storage).records.length, 1);
  assert.equal(store.storedIds([id]).length, 0);
});

test('R1 done screen (character): failure shows what is left, retry and export; success only after storage', () => {
  const storage = new FaultyStorage(), { experience } = finishedGildong(storage), id = experience.attempt.id;
  experience.recordAction('delete-ask', noop, fakeContainer);
  storage.failKeys.add(experienceStorageKey);
  experience.recordAction('delete-confirm', noop, fakeContainer);
  let html = experience.view();
  assert.doesNotMatch(html, /data-record-deleted/); assert.doesNotMatch(html, /이 기기에서 지웠어요/);
  assert.match(html, /data-record-delete-failed/); assert.match(html, /기록은 아직 이 기기에 남아 있어요/);
  assert.match(html, /다시 지우기/); assert.match(html, /data-record-action="download-text"/);
  assert.deepEqual(ids(storage), [id], 'reload would show it again, so it is shown');
  assert.match(new CharacterExperience(new ExperienceRecords(storage)).store.get(id).responses.x, /나만 아는 생각/);
  storage.failKeys.clear();
  experience.recordAction('delete-confirm', noop, fakeContainer);
  html = experience.view();
  assert.match(html, /data-record-deleted/); assert.doesNotMatch(html, /data-record-delete-failed/);
  assert.equal(new ExperienceRecords(storage).get(id), null);
});

test('R1 done screen (tokki): the same failure and retry', () => {
  const storage = new FaultyStorage(), store = new ExperienceRecords(storage), tokki = new TokkiExperience(store);
  tokki.page = 'opening'; tokki.enter();
  let attempt = enterCourt(applyAction(createExperience(), 'protest'));
  for (const id of ['claim', 'clarify', 'search']) attempt = applyAction(attempt, id, attempt.state.revision);
  tokki.attempt = attempt; tokki.page = 'finish'; tokki.topic = 'claim'; tokki.responses = { claim: '장담이 떨렸다' }; tokki.persist();
  tokki.recordAction('finish-activity', noop, fakeContainer); tokki.recordAction('delete-ask', noop, fakeContainer);
  storage.failKeys.add(experienceStorageKey);
  tokki.recordAction('delete-confirm', noop, fakeContainer);
  assert.doesNotMatch(tokki.view(), /data-record-deleted/); assert.match(tokki.view(), /data-record-delete-failed/);
  assert.deepEqual(ids(storage), [attempt.id]);
  storage.failKeys.clear(); tokki.recordAction('delete-confirm', noop, fakeContainer);
  assert.match(tokki.view(), /data-record-deleted/); assert.deepEqual(ids(storage), []);
});

// Classroom: a real in-memory server, one device adapter per student.
const routes = [['g-name', 'g-mother', 'g-near'], ['g-chance', 'g-why', 'g-sorrow'], ['g-hard', 'g-hear', 'g-mother-later', 'g-outside'], ['g-name', 'g-why', 'g-quiet']];
function lesson({ teacherKey = 'ABCD-EFGH-JKMN', groups = 2, file } = {}) {
  const store = new RoomStore({ file }), teacher = createClassroom(store, { episode: 'honggildong-v3', role: 'gildong', groups, activityVersion: 'gildong-dialogue-v1', requestId: randomUUID(), ...(teacherKey ? { teacherKey } : {}) });
  const code = teacher.snapshot.code;
  const students = Array.from({ length: groups * 4 }, (_, i) => joinClassroom(store, code, { group: Math.floor(i / 4) + 1, nickname: `학생${i + 1}`, requestId: randomUUID() }));
  return wire({ store, teacher, code, students });
}
function wire(f) {
  const state = i => f.store.get(f.students[i].snapshot.code, f.students[i].token, 4);
  const body = (i, type, fields = {}) => { const s = state(i); return { type, protocol: 4, activityVersion: s.activityVersion, instanceId: s.instanceId, contentDigest: s.contentDigest, requestId: randomUUID(), round: s.round, beat: s.beat, configEpoch: s.configEpoch, version: s.version, ...fields }; };
  const send = (i, type, fields) => f.store.command(f.students[i].snapshot.code, f.students[i].token, body(i, type, fields));
  const command = (type, fields = {}, token = f.teacher.token) => classroomCommand(f.store, f.code, token, { type, requestId: randomUUID(), ...fields });
  return { ...f, state, body, send, command };
}
function device(f, i, storage = new FaultyStorage()) {
  const room = { busy: false, connected: true, pending: null, error: '', unavailable: false, snapshot: null,
    refresh() { this.snapshot = f.state(i); }, command(type, fields = {}) { this.snapshot = f.store.command(f.students[i].snapshot.code, f.students[i].token, { ...f.body(i, type), ...fields }); return Promise.resolve(true); } };
  room.refresh();
  const dialogue = new ClassroomDialogue(room, storage); dialogue.sync();
  return { room, dialogue, storage, sync() { room.refresh(); dialogue.sync(); } };
}

test('R1/R3 classroom: closed screen offers export and a confirmed delete; failure keeps it and polling never restores it', () => {
  const f = lesson({ groups: 1 });
  f.students.forEach((_, i) => f.send(i, 'ready', { ready: true })); f.command('start');
  const d = device(f, 0);
  d.dialogue.selected = 'g-name'; d.dialogue.commitAction(0); d.sync();
  d.dialogue.responses = { a: '수업에서 쓴 내 생각' }; d.dialogue.persist();
  const id = d.dialogue.recordId; assert(d.dialogue.store.get(id));
  f.command('close'); d.sync();
  const dialogueUI=createClassDialogueStore(d.dialogue);let html = renderClassDialogue(d.dialogue, 'view');
  assert.match(html, /data-dialogue-closed="incomplete"/); assert.match(html, /창을 닫아도 이 기록은 지워지지 않아요/);
  assert.match(html, /data-record-action="download-text"/); assert.match(html, /data-record-action="delete-ask"/);
  assert.doesNotMatch(html, /탭을 닫거나/);
  dialogueUI.askDelete();
  assert.match(renderClassDialogue(d.dialogue, 'view'), /이번 수업 기록을 이 기기에서 지울까요/);
  d.storage.failKeys.add(classroomRecordKey);
  dialogueUI.delete();
  html = renderClassDialogue(d.dialogue, 'view');
  assert.match(html, /data-record-delete-failed/); assert.doesNotMatch(html, /data-record-deleted/);
  assert(JSON.parse(d.storage.getItem(classroomRecordKey)).records.some(r => r.id === id));
  assert(!JSON.parse(d.storage.getItem(classroomForgottenKey) || '[]').includes(id), 'forgotten list rolled back with the failed delete');
  assert(new ClassroomDialogue(d.room, d.storage).store.get(id), 'a reload still lists it');
  // The forgotten list itself cannot be written: nothing is deleted and that is said.
  d.storage.failKeys = new Set([classroomForgottenKey]);
  dialogueUI.delete();
  assert.match(renderClassDialogue(d.dialogue, 'view'), /data-record-delete-failed/); assert(d.dialogue.store.get(id));
  d.storage.failKeys.clear();
  dialogueUI.delete();
  assert.match(renderClassDialogue(d.dialogue, 'view'), /data-record-deleted/);
  for (let n = 0; n < 3; n++) d.sync();
  assert.equal(JSON.parse(d.storage.getItem(classroomRecordKey)).records.length, 0);
  assert.doesNotMatch(renderClassDialogue(d.dialogue, 'view'), /수업에서 쓴 내 생각/);
  const reloaded = device(f, 0, d.storage); reloaded.sync(); assert.equal(reloaded.dialogue.store.get(id), null);
  assert.match(renderClassDialogue(reloaded.dialogue, 'view'), /data-dialogue-closed="none"/);dialogueUI.dispose();
});

test('R3 teacher text no longer offers closing a tab as deleting', () => {
  const source = readFileSync(new URL('../src/teacher/ClassTeacher.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /탭을 닫거나/);
  assert.match(source, /탭을 닫아도 학생 글은 그 기기에 남습니다/);
});

test('R2 recovery: the class code alone, a student token or a wrong key never grant control', () => {
  const f = lesson();
  rejected(() => getClassroom(f.store, f.code, ''), 401, /교사 복구 열쇠/);
  rejected(() => getClassroom(f.store, f.code, f.students[0].token), 401);
  rejected(() => recoverTeacher(f.store, f.code, { requestId: randomUUID() }), 401);
  rejected(() => recoverTeacher(f.store, f.code, { teacherKey: 'ABCD-EFGH-JKMP', requestId: randomUUID() }), 401);
  rejected(() => recoverTeacher(f.store, f.code, { teacherKey: f.students[0].token, requestId: randomUUID() }), 401);
  rejected(() => recoverTeacher(f.store, f.code, { teacherKey: 'ABCD-EFGH-JKMN', requestId: randomUUID(), extra: 1 }), 400);
  rejected(() => recoverTeacher(f.store, '000000', { teacherKey: 'ABCD-EFGH-JKMN', requestId: randomUUID() }), 404);
  rejected(() => createClassroom(f.store, { episode: 'honggildong-v3', role: 'gildong', groups: 1, requestId: randomUUID(), teacherKey: 'abcd' }), 400);
  assert.equal(normalizeTeacherKey(' abcd efgh-jkmn '), 'ABCD-EFGH-JKMN'); assert.equal(normalizeTeacherKey('ABCD-EFGH-JKM0'), null);
});

test('R2 recovery: students keep their progress; the new teacher pauses, resumes, reissues seats and closes; the old token stops', () => {
  const f = lesson();
  f.students.slice(0, 4).forEach((_, i) => f.send(i, 'ready', { ready: true })); f.command('start');
  for (let i = 0; i < 4; i++) f.send(i, 'first', { action: routes[i][0] });
  const before = f.state(0);
  const recovered = recoverTeacher(f.store, f.code, { teacherKey: 'abcd-efgh-jkmn', requestId: 'recover-request-0001' });
  assert.notEqual(recovered.token, f.teacher.token);
  rejected(() => getClassroom(f.store, f.code, f.teacher.token), 401, /다른 화면에서 이 수업을 이어받았어요/);
  rejected(() => f.command('pause'), 401);
  const after = f.state(0);
  assert.equal(after.stage, before.stage); assert.equal(after.current.first, before.current.first); assert.equal(after.instanceId, before.instanceId);
  // A lost response: the same request returns the same token, it does not rotate again.
  assert.equal(recoverTeacher(f.store, f.code, { teacherKey: 'ABCD-EFGH-JKMN', requestId: 'recover-request-0001' }).token, recovered.token);
  const t = recovered.token;
  f.command('pause', { group: 1 }, t); assert.equal(f.state(0).paused, true);
  f.command('resume', { group: 1 }, t); assert.equal(f.state(0).paused, false);
  for (let i = 4; i < 8; i++) f.send(i, 'ready', { ready: true });
  f.command('start', {}, t); assert.equal(f.state(4).stage, 'first', 'the other group starts under the new teacher');
  // A minute later nobody has polled, so the seat counts as disconnected.
  f.store.clock = (c => () => c + 60_000)(Date.now());
  const seat = f.command('recover', { group: 1, player: f.students[1].snapshot.me }, t);
  assert.match(seat.recovery.code, /^\d{6}$/);
  const back = f.store.join(seat.recovery.room, { protocol: 4, recoveryCode: seat.recovery.code, requestId: randomUUID() });
  assert.equal(back.snapshot.current.first, routes[1][0], 'the reclaimed seat keeps its first choice');
  f.command('close', {}, t); assert.equal(getClassroom(f.store, f.code, t).closed, true);
  // A second recovery wins; the first recovered tab is retired in turn.
  const third = recoverTeacher(f.store, f.code, { teacherKey: 'ABCD-EFGH-JKMN', requestId: 'recover-request-0002' });
  rejected(() => getClassroom(f.store, f.code, t), 401, /이어받았어요/);
  assert.equal(getClassroom(f.store, f.code, third.token).closed, true);
  // Replaying the original create cannot take control back.
  rejected(() => createClassroom(f.store, { episode: 'honggildong-v3', role: 'gildong', groups: 2, activityVersion: 'gildong-dialogue-v1', requestId: f.store.classrooms[f.code].createKey, teacherKey: 'ABCD-EFGH-JKMN' }), 409);
});

test('R2 recovery: repeated wrong keys are throttled; a class opened without a key keeps the old rule', () => {
  const f = lesson();
  for (let n = 0; n < failureLimit; n++) rejected(() => recoverTeacher(f.store, f.code, { teacherKey: 'ZZZZ-ZZZZ-ZZZZ', requestId: randomUUID() }), 401);
  rejected(() => recoverTeacher(f.store, f.code, { teacherKey: 'ABCD-EFGH-JKMN', requestId: randomUUID() }), 429);
  f.store.clock = (c => () => c + 11 * 60_000)(Date.now());
  assert(recoverTeacher(f.store, f.code, { teacherKey: 'ABCD-EFGH-JKMN', requestId: randomUUID() }).token);
  const old = lesson({ teacherKey: null, groups: 1 });
  rejected(() => recoverTeacher(old.store, old.code, { teacherKey: 'ABCD-EFGH-JKMN', requestId: randomUUID() }), 409, /복구 열쇠 없이/);
  rejected(() => getClassroom(old.store, old.code, ''), 401, /^교사 화면을 연 탭으로 돌아가 주세요\.$/);
  assert(getClassroom(old.store, old.code, old.teacher.token));
});

test('R2 recovery survives a server restart; the key itself is never stored or sent back', () => {
  const dir = mkdtempSync(join(tmpdir(), 'iyagi-phase-a-')), file = join(dir, 'rooms.json');
  try {
    const f = lesson({ file, teacherKey: 'QRST-UVWX-YZ23' });
    f.students.slice(0, 4).forEach((_, i) => f.send(i, 'ready', { ready: true })); f.command('start');
    for (let i = 0; i < 4; i++) f.send(i, 'first', { action: routes[i][0] });
    const disk = readFileSync(file, 'utf8');
    assert(!disk.includes('QRST-UVWX-YZ23')); assert(disk.includes('teacherKeyHash'));
    const restarted = wire({ ...f, store: new RoomStore({ file }) });
    const got = recoverTeacher(restarted.store, f.code, { teacherKey: 'QRST-UVWX-YZ23', requestId: randomUUID() });
    assert.equal(getClassroom(restarted.store, f.code, got.token).groups[0].stage, 'discuss');
    const again = wire({ ...f, store: new RoomStore({ file }) });
    rejected(() => getClassroom(again.store, f.code, f.teacher.token), 401, /이어받았어요/);
    assert(getClassroom(again.store, f.code, got.token));
    const pub = [JSON.stringify(classroomInfo(again.store, f.code)), JSON.stringify(again.state(0)), JSON.stringify(getClassroom(again.store, f.code, got.token)), JSON.stringify(got.snapshot)].join('\n');
    for (const secret of ['QRST-UVWX-YZ23', 'teacherKeyHash', 'retiredTeacherTokens', 'teacherRecovery', got.token, f.teacher.token, again.store.classrooms[f.code].teacherKeyHash]) assert(!pub.includes(secret), secret);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('R2 HTTP: recovery is a POST body, never a URL; answers carry no key or hash', async () => {
  const store = new RoomStore(), server = createServer({ store });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const post = (path, body, token) => fetch(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body) });
  try {
    const created = await (await post('/api/classes', { episode: 'honggildong-v3', role: 'gildong', groups: 1, activityVersion: 'gildong-dialogue-v1', requestId: randomUUID(), teacherKey: 'HJKM-NPQR-STUV' })).json();
    const code = created.snapshot.code;
    assert(!JSON.stringify(created).includes('HJKM') && !JSON.stringify(created).includes('Hash'));
    assert.equal((await fetch(`${base}/api/classes/${code}/teacher?teacherKey=HJKM-NPQR-STUV`)).status, 405);
    assert.equal((await post(`/api/classes/${code}/teacher`, { teacherKey: 'HJKM-NPQR-STUW', requestId: randomUUID() })).status, 401);
    const response = await post(`/api/classes/${code}/teacher`, { teacherKey: 'HJKM-NPQR-STUV', requestId: randomUUID() });
    const value = await response.json();
    assert.equal(response.status, 200); assert.match(value.token, /^[a-f0-9]{64}$/);
    assert(!JSON.stringify(value).includes('HJKM') && !JSON.stringify(value).includes('Hash'));
    assert.equal((await fetch(`${base}/api/classes/${code}`, { headers: { Authorization: `Bearer ${created.token}` } })).status, 401);
    assert.equal((await fetch(`${base}/api/classes/${code}`, { headers: { Authorization: `Bearer ${value.token}` } })).status, 200);
    const info = await (await fetch(`${base}/api/classes/${code}/info`)).text();
    assert(!info.includes(value.token) && !info.includes('Hash'));
  } finally { await new Promise(resolve => server.close(resolve)); }
});
