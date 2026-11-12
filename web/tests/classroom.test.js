import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { RoomStore } from '../server/room-store.js';
import { createClassroom, getClassroom, joinClassroom, classroomInfo, classroomCommand } from '../server/classroom-store.js';
import { episodes } from '../dist/episode-registry.js';
import { choiceScene } from '../dist/discussion-engine.js';
const config = (groups = 2) => ({ episode: episodes[1].id, role: episodes[1].roles[0].id, groups, requestId: randomUUID() });
function fixture(options) {
 const store = new RoomStore(options), input = config(), teacher = createClassroom(store, input), code = teacher.snapshot.code, students = [];
 const joiner = (group, name, id = randomUUID()) => joinClassroom(store, code, { group, nickname: name, requestId: id });
 for (let group = 1; group <= 2; group++) for (let n = 0; n < 4; n++) students.push(joiner(group, `학생${group}${n}`));
 const send = (i, type, fields = {}) => {
  const student = students[i], s = store.get(student.snapshot.code, student.token, 4);
  return store.command(s.code, student.token, { type, requestId: randomUUID(), protocol: 4, activityVersion: s.activityVersion, instanceId: s.instanceId, contentDigest: s.contentDigest, version: s.version, round: s.round, beat: s.beat, configEpoch: s.configEpoch, ...fields });
 };
 const command = (type, fields = {}) => classroomCommand(store, code, teacher.token, { type, requestId: randomUUID(), ...fields });
 return { store, input, teacher, code, students, joiner, send, command };
}
test('one teacher creates two four-person groups atomically; retries keep identities', () => {
 const f = fixture(); assert.equal(Object.keys(f.store.rooms).length, 2);
 assert.deepEqual(createClassroom(f.store, f.input), { token: f.teacher.token, snapshot: getClassroom(f.store, f.code, f.teacher.token) });
 assert.throws(() => createClassroom(f.store, { ...f.input, groups: 3 }), /같은 요청/);
 assert.throws(() => f.joiner(1, '다섯째'), /네 명/);
 assert.equal(f.students.every(s => s.snapshot.episode === f.input.episode && s.snapshot.sharedRole === f.input.role), true);
 assert.equal(getClassroom(f.store, f.code, f.teacher.token).groups.every(g => g.players.length === 4), true);
 assert.throws(() => getClassroom(f.store, f.code, f.students[0].token), /교사 화면/);
 assert.throws(() => f.store.join(f.students[0].snapshot.code, { protocol: 4, nickname: '우회', requestId: randomUUID() }), /수업 코드/);
 assert.throws(() => f.send(0, 'start'), /선생님/); assert.throws(() => f.send(0, 'set-role', { role: episodes[1].roles[1].id }), /선생님/);
 const info = JSON.stringify(classroomInfo(f.store, f.code)); assert(!info.includes('학생10')); assert(!info.includes(f.teacher.token));
});
test('joining again after response loss returns same seat, rejects group change and private text', () => {
 const store = new RoomStore(), teacher = createClassroom(store, config()), code = teacher.snapshot.code;
 const input = { group: 1, nickname: '첫학생', requestId: randomUUID() };
 const a = joinClassroom(store, code, input), b = joinClassroom(store, code, input); assert.equal(a.token, b.token); assert.equal(b.snapshot.players.length, 1);
 assert.throws(() => joinClassroom(store, code, { ...input, group: 2 }), /같은 요청/);
 assert.throws(() => joinClassroom(store, code, { ...input, memo: 'private' }), /요청 형식/);
});
test('teacher starts ready groups, discussion stays separate, pause gates and receipts work', () => {
 const f = fixture(); for (let i = 0; i < 4; i++) f.send(i, 'ready', { ready: true });
 const start = { type: 'start', requestId: randomUUID() };
 classroomCommand(f.store, f.code, f.teacher.token, start);
 let state = getClassroom(f.store, f.code, f.teacher.token); assert.equal(state.groups[0].stage, 'first'); assert.equal(state.groups[1].stage, 'lobby');
 for (let i = 4; i < 8; i++) f.send(i, 'ready', { ready: true });
 classroomCommand(f.store, f.code, f.teacher.token, start); assert.equal(getClassroom(f.store, f.code, f.teacher.token).groups[1].stage, 'lobby');
 f.command('start');
 const choice = choiceScene(f.input.episode, f.input.role).choices[0].id;
 for (let i = 0; i < 4; i++) f.send(i, 'first', { action: choice });
 state = getClassroom(f.store, f.code, f.teacher.token); assert.equal(state.groups[0].stage, 'discuss'); assert.equal(state.groups[1].stage, 'first');
 assert(!JSON.stringify(state).includes('submissions')); assert(!JSON.stringify(state).includes('firstChoices'));
 f.command('pause'); assert.throws(() => f.send(4, 'first', { action: choice }), /멈췄/); assert.throws(() => f.send(0, 'resume'), /선생님/);
 f.command('resume'); f.send(4, 'first', { action: choice });
 for (let i = 0; i < 4; i++) f.send(i, 'discussion-done'); f.send(0, 'open-final');
 for (let i = 0; i < 4; i++) f.send(i, 'final', { action: choice });
 for (let i = 0; i < 4; i++) f.send(i, 'read');
 for (let i = 0; i < 4; i++) f.send(i, 'compare-done'); f.send(0, 'open-wrap');
 for (let i = 0; i < 4; i++) f.send(i, 'done');
 f.command('close'); assert.equal(getClassroom(f.store, f.code, f.teacher.token).closed, true); assert.throws(() => f.joiner(2, '늦음'), /끝난/);
 assert.equal(f.store.get(f.students[0].snapshot.code, f.students[0].token, 4).current.aborted, false);
 assert.equal(f.store.get(f.students[4].snapshot.code, f.students[4].token, 4).current.aborted, true);
});
test('teacher can recover disconnected facilitator and revoked token cannot return', () => {
 let now = 1000; const f = fixture({ clock: () => now });
 for (let i = 0; i < 8; i++) f.send(i, 'ready', { ready: true }); f.command('start');
 now += 20000; f.store.sweep(); const student = f.students[0];
 const result = f.command('recover', { group: 1, player: student.snapshot.me });
 const returned = f.store.join(result.recovery.room, { protocol: 4, requestId: randomUUID(), recoveryCode: result.recovery.code });
 assert.equal(returned.snapshot.me, student.snapshot.me); assert(returned.snapshot.host);
 assert.throws(() => f.store.get(student.snapshot.code, student.token, 4), /다른 기기/);
 f.command('resume'); assert.equal(f.store.get(returned.snapshot.code, returned.token, 4).paused, false);
});
test('class creation and batch start roll back every room if persistence fails', () => {
 const store = new RoomStore(); store.persist = () => { throw Error('disk full'); };
 assert.throws(() => createClassroom(store, config()), /disk full/); assert.deepEqual(store.rooms, {}); assert.deepEqual(store.classrooms, {});
 const f = fixture(); for (let i = 0; i < 8; i++) f.send(i, 'ready', { ready: true });
 const before = JSON.stringify([f.store.rooms, f.store.classrooms]); f.store.persist = () => { throw Error('disk full'); };
 assert.throws(() => f.command('start'), /disk full/); assert.equal(JSON.stringify([f.store.rooms, f.store.classrooms]), before);
});
test('restart preserves teacher authorization, student seats and pauses active groups', () => {
 const dir = mkdtempSync(join(tmpdir(), 'iyagi-class-test-')); const file = join(dir, 'rooms.json');
 try {
  const f = fixture({ file }); for (let i = 0; i < 8; i++) f.send(i, 'ready', { ready: true }); f.command('start');
  assert.equal(JSON.parse(readFileSync(file)).version, 3);
  const restarted = new RoomStore({ file }); const state = getClassroom(restarted, f.code, f.teacher.token);
  assert.equal(state.groups.length, 2); assert(state.groups.every(g => g.paused && g.pauseReason === 'server-restart'));
  const a = f.students[0]; assert.equal(restarted.get(a.snapshot.code, a.token, 4).me, a.snapshot.me);
 } finally { rmSync(dir, { recursive: true, force: true }); }
});
