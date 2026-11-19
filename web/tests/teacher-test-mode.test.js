import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { RoomStore } from '../server/room-store.js';
import { createClassroom, getClassroom, classroomCommand, joinClassroom } from '../server/classroom-store.js';
import { getTeacherWriting, teacherWritingText } from '../server/class-writing-store.js';
import { ensembleVersion, ensembleWritingVersion, ensembleReflectionForm } from '../dist/ensemble-content.js';
import { ensembleLearning } from '../dist/ensemble-learning.js';

const clean = value => JSON.parse(JSON.stringify(value));
function withFlag(t, value) {
  const previous = process.env.IYAGI_TEACHER_TEST;
  if (value === undefined) delete process.env.IYAGI_TEACHER_TEST; else process.env.IYAGI_TEACHER_TEST = value;
  t.after(() => { if (previous === undefined) delete process.env.IYAGI_TEACHER_TEST; else process.env.IYAGI_TEACHER_TEST = previous; });
}
function ensembleClass(store, groups = 2) {
  return createClassroom(store, { episode: 'palace-draft-v4', role: 'rabbit', groups, activityVersion: ensembleVersion, writingVersion: ensembleWritingVersion,
    reflectionForm: ensembleReflectionForm, teacherKey: 'ABCD-EFGH-JKMN', requestId: randomUUID() });
}
const fill = (store, teacher, group, requestId = randomUUID()) =>
  classroomCommand(store, teacher.snapshot.code, teacher.token, { type: 'test-students', group, requestId });

test('teacher test mode is on by default, fills one group with four ready test seats, and is idempotent', t => {
  withFlag(t, undefined);
  const store = new RoomStore(), teacher = ensembleClass(store);
  assert.deepEqual(teacher.snapshot.test, { enabled: true, seats: [] });
  const requestId = randomUUID(), filled = fill(store, teacher, 1, requestId).snapshot;
  assert.equal(filled.test.seats.length, 4);
  assert.deepEqual(filled.test.seats.map(s => s.nickname), ['테스트 학생 1', '테스트 학생 2', '테스트 학생 3', '테스트 학생 4']);
  assert(filled.test.seats.every(s => s.group === 1 && /^[a-f0-9]{64}$/.test(s.token) && s.protocol === 9));
  const [first] = filled.groups;
  assert.equal(first.canStart, true, 'test seats are ready and count as connected without an open tab');
  assert(first.players.every(p => p.test && p.ready && p.connected));
  assert.equal(filled.groups[1].players.length, 0, 'only the chosen group is filled');
  assert.deepEqual(fill(store, teacher, 1, requestId).snapshot.test.seats, filled.test.seats, 'same request, same seats');
  assert.equal(fill(store, teacher, 1).snapshot.test.seats.length, 4, 'a full group gets no extra seats');
  assert.throws(() => classroomCommand(store, teacher.snapshot.code, teacher.token, { type: 'test-students', group: 1, requestId, extra: 1 }), error => error.status === 400);
  assert.throws(() => fill(store, teacher, 3), error => error.status === 400);
  assert.throws(() => classroomCommand(store, teacher.snapshot.code, 'wrong', { type: 'test-students', group: 2, requestId: randomUUID() }), error => error.status === 401);
});

test('test seats fill only the empty places next to a real student, who is never marked as a test', t => {
  withFlag(t, undefined);
  const store = new RoomStore(), teacher = ensembleClass(store, 1);
  joinClassroom(store, teacher.snapshot.code, { group: 1, nickname: '실제학생', protocol: 9, requestId: randomUUID() });
  const group = fill(store, teacher, 1).snapshot.groups[0];
  assert.equal(group.players.length, 4);
  assert.deepEqual(group.players.filter(p => !p.test).map(p => p.nickname), ['실제학생']);
});

test('a teacher plays all four test seats to the end; the records are flagged as test in both downloads', t => {
  withFlag(t, undefined);
  const store = new RoomStore(), teacher = ensembleClass(store, 1), code = teacher.snapshot.code;
  const seats = fill(store, teacher, 1).snapshot.test.seats;
  const view = i => store.get(seats[i].room, seats[i].token, seats[i].protocol);
  const send = (i, action, extra = {}) => {
    const s = view(i);
    return store.command(seats[i].room, seats[i].token, clean({ type: 'ensemble-action', action, ensembleRevision: s.current?.revision, protocol: 9, activityVersion: s.activityVersion,
      instanceId: s.instanceId, contentDigest: s.contentDigest, version: s.version, round: s.round, beat: s.beat, configEpoch: s.configEpoch, requestId: randomUUID(), ...extra }));
  };
  assert.equal(view(0).phase, 'lobby');
  classroomCommand(store, code, teacher.token, { type: 'start', requestId: randomUUID() });
  assert.throws(() => fill(store, teacher, 1), error => error.status === 409, 'no filling after the start');
  for (let pair = 0; pair < 2; pair++) {
    let steps = 0;
    while (view(pair * 2).current.node !== 'end') {
      assert(++steps < 80);
      const i = pair * 2 + view(pair * 2).current.actor;
      send(i, view(i).current.choices[0].id);
    }
  }
  for (let i = 0; i < 4; i++) send(i, 'read-original');
  for (let i = 0; i < 4; i++) {
    const learning = ensembleLearning(view(i).current);
    send(i, 'reflect', { speech: `테스트 감상 ${i + 1}`, sourceScene: learning.scene, sourceMark: { page: learning.pages[0].index, block: 0 }, meaning: '짚은 말에서 알 수 있는 것' });
  }
  const group = getClassroom(store, code, teacher.token).groups[0];
  assert.equal(group.ensemble.done, 4, 'the teacher view shows every test seat finished');
  assert(group.ensemble.pairs.every(pair => pair.ended));
  const writing = getTeacherWriting(store, code, teacher.token);
  assert.equal(writing.includesTest, true);
  assert.equal(writing.records.length, 4);
  assert(writing.records.every(r => r.test === true && r.nickname.startsWith('테스트 학생')));
  const text = teacherWritingText(store, code, teacher.token).text;
  assert.match(text.split('\n')[0], /^\[테스트 기록 포함\] .*1모둠 테스트 학생 1.*실제 학생 글이 아니에요/);
  assert(text.includes('테스트 감상 4'));
});

test('IYAGI_TEACHER_TEST=0 hides test mode from the teacher snapshot and refuses the command', t => {
  withFlag(t, '0');
  const store = new RoomStore(), teacher = ensembleClass(store, 1);
  assert.equal(teacher.snapshot.test, undefined);
  assert.throws(() => fill(store, teacher, 1), error => error.status === 404);
  assert.equal(getClassroom(store, teacher.snapshot.code, teacher.token).groups[0].players.length, 0);
  const writing = getTeacherWriting(store, teacher.snapshot.code, teacher.token);
  assert.equal(writing.includesTest, undefined);
});
