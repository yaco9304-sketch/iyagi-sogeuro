// Teacher grouping before a group starts: moving a student, auto-arranging, pre-assigned lists,
// and starting a group of three. Every store here is in memory or a temporary file.
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { RoomStore } from '../server/room-store.js';
import { joinClassroom, getClassroom, classroomInfo } from '../server/classroom-store.js';
import { groupSizes, entryMatches } from '../server/class-ops.js';
import { classFixture, rejected } from './class-ops-fixture.js';

test('group sizes keep fours and threes and spread them evenly', () => {
  const cases = { 1: [1], 3: [3], 4: [4], 5: [4, 1], 6: [3, 3], 7: [4, 3], 8: [4, 4], 9: [3, 3, 3], 10: [4, 3, 3], 11: [4, 4, 3], 12: [4, 4, 4], 13: [4, 3, 3, 3], 17: [4, 4, 3, 3, 3], 24: [4, 4, 4, 4, 4, 4], 25: [4, 4, 4, 4, 3, 3, 3] };
  for (const [n, sizes] of Object.entries(cases)) {
    assert.deepEqual(groupSizes(Number(n)), sizes, `${n} students`);
    assert.equal(sizes.reduce((a, b) => a + b, 0), Number(n));
  }
  // A class that cannot start with three fills groups of four.
  assert.deepEqual(groupSizes(9, false), [4, 4, 1]);
  assert.deepEqual(groupSizes(10, false), [4, 4, 2]);
});

for (const kind of ['dialogue', 'old', 'reading', 'ensemble']) test(`${kind}: the teacher moves a waiting student and the student's screen follows`, () => {
  const f = classFixture(kind, { groups: 3, counts: [2, 1] });
  const [a, b] = [0, 1], id = f.playerId(a), hostBefore = f.room(1).hostId;
  assert.equal(hostBefore, id, 'the first student facilitates group 1');
  const request = { type: 'move', player: id, group: 2, requestId: randomUUID() };
  const moved = f.raw(request);
  assert.deepEqual(moved.moves, [{ nickname: '학생10', from: 1, to: 2, moved: true }]);
  assert.deepEqual(f.names(1), ['학생11']); assert.deepEqual(f.names(2), ['학생20', '학생10']);
  assert.equal(f.room(1).hostId, f.playerId(b), 'group 1 gets a new facilitator');
  assert.equal(moved.snapshot.groups[1].players.length, 2);
  // The student's tab still polls the old room code and sees group 2.
  const seen = f.state(a);
  assert.equal(seen.group, 2); assert.equal(seen.code, f.room(2).code); assert.equal(seen.me, id);
  f.send(a, 'ready', { ready: true });
  assert.equal(f.room(2).players.find(p => p.id === id).ready, true, 'commands sent to the old code reach the new group');
  // The same request again changes nothing and answers the same moves.
  const before = structuredClone([f.room(1), f.room(2)]);
  assert.deepEqual(f.raw(request).moves, moved.moves);
  assert.deepEqual([f.room(1), f.room(2)], before);
  rejected(() => f.raw({ ...request, group: 3 }), 400, /이미 쓴 요청/);
  // Joining again with the first request keeps the moved seat.
  const again = joinClassroom(f.store, f.code, f.students[a].body);
  assert.equal(again.token, f.students[a].token); assert.equal(again.snapshot.group, 2);
  // Rejected moves.
  rejected(() => f.command('move', { player: id, group: 2 }), 409, /이미 그 모둠/);
  rejected(() => f.command('move', { player: 'nobody', group: 1 }), 409, /학생을 찾지/);
  rejected(() => f.command('move', { player: id, group: 0 }), 400);
  rejected(() => f.command('move', { player: id, group: 4 }), 400);
  rejected(() => f.command('move', { player: id }), 400);
  rejected(() => f.command('move', { player: id, group: 1, extra: true }), 400);
});

test('a full group, a started group, and a closed class refuse moves', () => {
  const f = classFixture('dialogue', { groups: 3, counts: [0, 0, 1] });
  f.startGroups([1]);
  for (let k = 0; k < 4; k++) f.join(2, `가득${k}`);
  const waiting = f.playerId(0), started = f.room(1).players[0].id;
  rejected(() => f.command('move', { player: waiting, group: 2 }), 409, /네 명이 모두 찼어요/);
  rejected(() => f.command('move', { player: waiting, group: 1 }), 409, /이미 시작한 모둠으로는/);
  rejected(() => f.command('move', { player: started, group: 3 }), 409, /이미 시작한 모둠의 학생은/);
  assert.equal(f.room(1).players.length, 4, 'a started group keeps every student');
  f.command('close');
  rejected(() => f.command('move', { player: waiting, group: 1 }), 409, /끝난 수업/);
});

test('auto-arrange spreads waiting students into fours and threes and leaves started groups alone', () => {
  const f = classFixture('dialogue', { groups: 5, counts: [4, 4, 1] });
  const facilitators = [1, 2].map(g => f.room(g).hostId);
  const result = f.command('arrange');
  assert.deepEqual([1, 2, 3, 4, 5].map(g => f.names(g).length), [3, 3, 3, 0, 0]);
  assert.equal(result.moves.length, 2, 'only two students move');
  assert.ok(result.moves.every(m => m.to === 3 && m.moved));
  assert.deepEqual([1, 2].map(g => f.room(g).hostId), facilitators, 'facilitators stay');
  // Moved students are the latest to join their group.
  assert.deepEqual(result.moves.map(m => m.nickname).sort(), ['학생13', '학생23']);
  assert.deepEqual(f.command('arrange').moves, [], 'an even class does not move again');

  const g = classFixture('dialogue', { groups: 4, counts: [1, 4, 4, 1] });
  g.command('arrange');
  assert.deepEqual([1, 2, 3, 4].map(n => g.names(n).length).sort(), [0, 3, 3, 4], '10 students become 4 + 3 + 3');

  // Started groups and their students stay out of it.
  const h = classFixture('dialogue', { groups: 4, counts: [0, 2, 0, 3] });
  h.startGroups([1]);
  const playing = structuredClone(h.room(1));
  h.command('arrange');
  assert.deepEqual(h.room(1), playing);
  assert.deepEqual([2, 3, 4].map(n => h.names(n).length), [1, 0, 4], '5 waiting students become 4 + 1');

  const empty = classFixture('dialogue', { groups: 2 });
  rejected(() => empty.command('arrange'), 409, /아직 들어온 학생이 없어요/);
  const none = classFixture('dialogue', { groups: 1 });
  none.startGroups([1]);
  rejected(() => none.command('arrange'), 409, /시작 전인 모둠이 없어요/);
});

test('auto-arrange in a class without the roster edition fills fours', () => {
  const f = classFixture('legacy', { groups: 3, counts: [3, 3, 3] });
  f.command('arrange');
  assert.deepEqual([1, 2, 3].map(g => f.names(g).length).sort(), [1, 4, 4]);
});

test('pre-assignment lists place joining students and keep their seats', () => {
  const f = classFixture('dialogue', { groups: 3 });
  assert.equal(f.info().assigned, undefined);
  f.command('assign', { assignments: [['민수', '3'], ['지아', '하준', '서윤', '도윤'], []] });
  assert.equal(f.info().assigned, true);
  assert.deepEqual(f.view().assignments, [['민수', '3'], ['지아', '하준', '서윤', '도윤'], []]);
  assert.equal(f.info().groups[1].open, false, 'a group whose four seats are listed is closed to others');
  // A listed student goes to the listed group whatever they picked, or without picking.
  const minsu = f.join(2, ' 민수 ');
  assert.equal(f.state(minsu).group, 1);
  const three = f.join(3, '3번');
  assert.equal(f.state(three).group, 1, 'an attendance number matches the start of a nickname');
  const thirteen = f.join(3, '13');
  assert.equal(f.state(thirteen).group, 3);
  const jia = f.join(undefined, '지아');
  assert.equal(f.state(jia).group, 2);
  rejected(() => f.join(undefined, '새친구'), 400, /명단에서 별명을 찾지 못했어요/);
  rejected(() => f.join(2, '새친구'), 409, /선생님이 정한 친구 자리/);
  assert.equal(f.state(f.join(3, '새친구')).group, 3);
  // The same join request answers the same seat.
  const again = joinClassroom(f.store, f.code, f.students[minsu].body);
  assert.equal(again.token, f.students[minsu].token);
  // Matching rules.
  assert.ok(entryMatches('3', '03 민수')); assert.ok(!entryMatches('3', '13')); assert.ok(entryMatches('Kim  A', 'kim a'));
});

test('a listed group that is full or started falls back to the chosen group', () => {
  const f = classFixture('dialogue', { groups: 3 });
  f.startGroups([1]);
  f.command('assign', { assignments: [['늦은친구'], [], []] });
  rejected(() => f.join(undefined, '늦은친구'), 400, /1모둠이 이미 찼어요/);
  assert.equal(f.state(f.join(2, '늦은친구')).group, 2);
});

test('setting a list moves waiting students whose names are on it, and an empty list clears it', () => {
  const f = classFixture('dialogue', { groups: 3, counts: [2, 0, 1] });
  for (let k = 0; k < 4; k++) f.join(2, `둘째${k}`);
  const result = f.command('assign', { assignments: [['학생30'], ['학생11'], []] });
  assert.deepEqual(result.moves, [
    { nickname: '학생11', from: 1, to: 2, moved: false, reason: '네 명이 모두 찼어요.' },
    { nickname: '학생30', from: 3, to: 1, moved: true },
  ]);
  assert.deepEqual(f.names(1), ['학생10', '학생11', '학생30']);
  f.command('assign', { assignments: [[], [], []] });
  assert.equal(f.view().assignments, undefined); assert.equal(f.info().assigned, undefined);
});

test('pre-assignment input is checked', () => {
  const f = classFixture('dialogue', { groups: 2 });
  rejected(() => f.command('assign', { assignments: [['가']] }), 400, /명단을 확인/);
  rejected(() => f.command('assign', { assignments: [['가', '나', '다', '라', '마'], []] }), 400, /4명까지/);
  rejected(() => f.command('assign', { assignments: [['가'], [' 가 ']] }), 400, /두 번/);
  rejected(() => f.command('assign', { assignments: [['<script>'], []] }), 400, /1~12자/);
  rejected(() => f.command('assign', { assignments: [[3], []] }), 400);
  rejected(() => f.command('assign', { assignments: 'x' }), 400);
  assert.equal(f.view().assignments, undefined, 'a refused list changes nothing');
});

test('a group reduced to three can start with three; two cannot', () => {
  const f = classFixture('dialogue', { groups: 2, counts: [4, 2] });
  f.ready([0, 1, 2, 3, 4, 5]);
  const gone = f.playerId(3);
  f.tick(13000); [0, 1, 2, 4, 5].forEach(i => f.state(i));
  f.command('remove', { group: 1, player: gone });
  let view = f.view();
  assert.equal(view.groups[0].canStartThree, true);
  f.command('start-three', { group: 1, players: view.groups[0].players.map(p => p.id) });
  assert.equal(f.room(1).phase, 'playing'); assert.equal(f.room(1).startedWith.decision, 'teacher-three');
  view = f.view();
  assert.equal(view.groups[1].canStartThree, false);
  rejected(() => f.command('start-three', { group: 2, players: view.groups[1].players.map(p => p.id).concat('x') }), 409);
});

test('old saved classes stay readable and accept the new commands', () => {
  const dir = mkdtempSync(join(tmpdir(), 'iyagi-ops-'));
  try {
    const file = join(dir, 'rooms.json');
    const f = classFixture('legacy', { groups: 2, counts: [2, 1], file });
    // A file written before this change has no assignments, deadline or placed seats.
    const saved = JSON.parse(readFileSync(file, 'utf8'));
    assert.ok(Object.values(saved.classrooms).every(c => !('assignments' in c) && !('deadline' in c)));
    writeFileSync(file, JSON.stringify(saved));
    const store = new RoomStore({ file, clock: f.now });
    const view = getClassroom(store, f.code, f.teacher.token);
    assert.equal(view.deadline, undefined); assert.equal(view.assignments, undefined);
    assert.deepEqual(view.groups.map(g => g.players.length), [2, 1]);
    assert.equal(classroomInfo(store, f.code).assigned, undefined);
    f.restart();
    f.command('move', { player: f.room(1).players[1].id, group: 2 });
    f.restart();
    assert.deepEqual([1, 2].map(g => f.names(g)), [['학생10'], ['학생20', '학생11']], 'a move survives a restart');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
