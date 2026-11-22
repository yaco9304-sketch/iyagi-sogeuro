// Whole-class progress control: pause all, resume all, open the next step for every group, and the
// stage timer. Every store here is in memory.
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { classFixture, rejected, readingStep, oldChoice } from './class-ops-fixture.js';

test('pause all and resume all reach every playing group and report the rest', () => {
  const f = classFixture('dialogue', { groups: 3 });
  f.startGroups([1, 2]);
  const request = { type: 'pause', requestId: randomUUID() };
  const paused = f.raw(request);
  assert.deepEqual(paused.results, [
    { group: 1, outcome: 'paused' }, { group: 2, outcome: 'paused' },
    { group: 3, outcome: 'skipped', reason: '아직 시작하지 않았어요.' },
  ]);
  assert.ok([1, 2].every(g => f.room(g).paused && f.room(g).pauseReason === 'manual'));
  // A student cannot act while the class is paused.
  const student = f.students.findIndex(s => s.snapshot.group === 1);
  rejected(() => f.send(student, 'first', { action: 'g-name' }), 409, /잠시 멈췄어요/);
  // The same request returns the same report and pauses nothing twice.
  const versions = [1, 2].map(g => f.room(g).version);
  assert.deepEqual(f.raw(request).results, paused.results);
  assert.deepEqual([1, 2].map(g => f.room(g).version), versions);
  // Pausing again reports groups that were already paused.
  assert.deepEqual(f.command('pause').results.map(r => r.reason ?? r.outcome), ['이미 멈춰 있어요.', '이미 멈춰 있어요.', '아직 시작하지 않았어요.']);
  const resumed = f.command('resume');
  assert.deepEqual(resumed.results.map(r => r.outcome), ['resumed', 'resumed', 'skipped']);
  assert.ok([1, 2].every(g => !f.room(g).paused));
  assert.equal(f.command('resume').results[0].reason, '멈추지 않았어요.');
  f.send(student, 'first', { action: 'g-name' });
});

test('pause all works for role-split (ensemble) and pre-roster classes too', () => {
  for (const kind of ['ensemble', 'legacy']) {
    const f = classFixture(kind, { groups: 2 });
    f.startGroups([1]);
    assert.deepEqual(f.command('pause').results.map(r => r.outcome), ['paused', 'skipped'], kind);
    assert.equal(f.room(1).paused, true);
    assert.deepEqual(f.command('resume').results.map(r => r.outcome), ['resumed', 'skipped'], kind);
  }
});

test('reading: open the next step for all groups opens only groups that are ready', () => {
  const f = classFixture('reading', { groups: 3 });
  f.startGroups([1, 2]);
  const members = g => f.students.map((s, i) => i).filter(i => f.state(i).group === g);
  for (const g of [1, 2]) for (const i of members(g)) readingStep(f, i, 'reading');
  assert.deepEqual([1, 2].map(g => f.room(g).stage), ['discuss', 'discuss']);
  for (const i of members(1)) readingStep(f, i, 'discuss');
  readingStep(f, members(2)[0], 'discuss');
  assert.deepEqual(f.view().groups.map(g => g.canOpenNext), [true, false, false]);
  const request = { type: 'advance', requestId: randomUUID() };
  const result = f.raw(request);
  assert.deepEqual(result.results, [
    { group: 1, outcome: 'advanced', stage: 'final' },
    { group: 2, outcome: 'skipped', reason: '3명이 아직 토의 중이에요.' },
    { group: 3, outcome: 'skipped', reason: '아직 시작하지 않았어요.' },
  ]);
  assert.equal(f.room(1).stage, 'final'); assert.equal(f.room(2).stage, 'discuss');
  const beat = f.room(1).beat;
  assert.deepEqual(f.raw(request).results, result.results, 'the same request answers the same report');
  assert.equal(f.room(1).beat, beat, 'and opens nothing twice');
  rejected(() => f.raw({ ...request, group: 1 }), 400, /이미 쓴 요청/);
  // One group only.
  for (const i of members(2).slice(1)) readingStep(f, i, 'discuss');
  assert.deepEqual(f.command('advance', { group: 2 }).results, [{ group: 2, outcome: 'advanced', stage: 'final' }]);
  rejected(() => f.command('advance', { group: 9 }), 400);
});

test('old same-character activity: the teacher opens re-choosing and wrap-up for every ready group', () => {
  const f = classFixture('old', { groups: 2 });
  f.startGroups([1, 2]);
  const members = g => f.students.map((s, i) => i).filter(i => f.state(i).group === g);
  for (const g of [1, 2]) for (const i of members(g)) f.send(i, 'first', { action: oldChoice });
  for (const g of [1, 2]) for (const i of members(g)) f.send(i, 'discussion-done');
  f.command('pause', { group: 2 });
  assert.deepEqual(f.command('advance').results, [
    { group: 1, outcome: 'advanced', stage: 'final' },
    { group: 2, outcome: 'skipped', reason: '잠시 멈춘 모둠이에요.' },
  ]);
  f.command('resume', { group: 2 });
  assert.deepEqual(f.command('advance').results.map(r => r.outcome), ['skipped', 'advanced']);
  for (const g of [1, 2]) for (const i of members(g)) f.send(i, 'final', { action: oldChoice });
  for (const g of [1, 2]) for (const i of members(g)) f.send(i, 'read');
  assert.equal(f.room(1).stage, 'compare');
  for (const i of members(1)) f.send(i, 'compare-done');
  assert.deepEqual(f.command('advance').results, [
    { group: 1, outcome: 'advanced', stage: 'wrap' },
    { group: 2, outcome: 'skipped', reason: '4명이 아직 비교 중이에요.' },
  ]);
  // The facilitating student can still open the step themselves.
  for (const i of members(2)) f.send(i, 'compare-done');
  f.send(members(2).find(i => f.state(i).host), 'open-wrap');
  assert.equal(f.room(2).stage, 'wrap');
});

test('dialogue and role-split groups move on by themselves, so advance skips them with a reason', () => {
  const d = classFixture('dialogue', { groups: 1 });
  d.startGroups([1]);
  assert.deepEqual(d.command('advance').results, [{ group: 1, outcome: 'skipped', reason: '모두 마치면 저절로 넘어가요.' }]);
  const e = classFixture('ensemble', { groups: 2 });
  e.startGroups([1]);
  assert.deepEqual(e.command('advance').results, [
    { group: 1, outcome: 'skipped', reason: '역할 분담 활동은 학생 차례대로 넘어가요.' },
    { group: 2, outcome: 'skipped', reason: '아직 시작하지 않았어요.' },
  ]);
  e.command('close', { group: 1 });
  assert.equal(e.command('advance', { group: 1 }).results[0].reason, '마친 모둠이에요.');
});

test('the stage timer stores one deadline that teacher and students see, and forces nothing', () => {
  const f = classFixture('dialogue', { groups: 2, counts: [0, 1] });
  f.startGroups([1]);
  const playing = f.students.findIndex(s => s.snapshot.group === 1), waiting = 0;
  const request = { type: 'timer', minutes: 5, requestId: randomUUID() };
  f.raw(request);
  const deadline = f.now() + 5 * 60 * 1000;
  assert.equal(f.view().deadline, deadline);
  assert.equal(f.store.classrooms[f.code].deadline, deadline, 'only the deadline is stored');
  assert.deepEqual(f.state(playing).timer, { deadline });
  assert.equal(f.state(waiting).timer, undefined, 'a group that has not started shows no timer');
  f.tick(60 * 1000);
  f.raw(request);
  assert.equal(f.view().deadline, deadline, 'the same request does not restart the timer');
  // Time up: nothing changes on its own.
  const before = structuredClone(f.room(1));
  f.tick(10 * 60 * 1000);
  f.view(); f.state(playing);
  assert.equal(f.room(1).stage, before.stage); assert.equal(f.room(1).paused, false);
  assert.equal(f.view().deadline, deadline, 'the deadline stays until the teacher acts');
  f.command('timer', { minutes: 2 });
  assert.equal(f.view().deadline, f.now() + 2 * 60 * 1000);
  f.command('timer', { minutes: 0 });
  assert.equal(f.view().deadline, undefined); assert.equal(f.state(playing).timer, undefined);
  for (const minutes of [-1, 61, 1.5, '3']) rejected(() => f.command('timer', { minutes }), 400);
  rejected(() => f.command('timer', {}), 400);
});

test('a step that opens ends the timer; one that does not keeps it', () => {
  const f = classFixture('reading', { groups: 1 });
  f.startGroups([1]);
  f.command('timer', { minutes: 3 });
  f.command('advance');
  assert.ok(f.view().deadline, 'nothing opened, the timer stays');
  for (const i of f.students.keys()) readingStep(f, i, 'reading');
  for (const i of f.students.keys()) readingStep(f, i, 'discuss');
  f.command('advance');
  assert.equal(f.view().deadline, undefined);
});

test('progress commands are checked and refused after the class closes', () => {
  const f = classFixture('dialogue', { groups: 1 });
  rejected(() => f.command('advance', { player: 'x' }), 400);
  rejected(() => f.command('pause', { group: 1, player: 'x' }), 400);
  rejected(() => f.raw({ type: 'advance' }), 400);
  rejected(() => f.raw({ type: 'advance', requestId: 'short' }), 400);
  f.command('close');
  rejected(() => f.command('advance'), 409, /끝난 수업/);
  rejected(() => f.command('timer', { minutes: 3 }), 409, /끝난 수업/);
});
