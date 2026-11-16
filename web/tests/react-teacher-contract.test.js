import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { parseResult, parseSession, parseWriting, storedSession } from '../src/contracts/teacher.ts';
import { workRoles } from '../src/contracts/common.ts';
import { RoomStore } from '../server/room-store.js';
import { createClassroom, joinClassroom, classroomCommand } from '../server/classroom-store.js';
import { getTeacherWriting } from '../server/class-writing-store.js';
import { ensembleVersion, ensembleWritingVersion } from '../dist/ensemble-content.js';

for (const [episode, role] of Object.entries(workRoles)) test(`${episode}: typed teacher boundary accepts real class, roster, progress and writing responses`, () => {
  const store = new RoomStore(), created = createClassroom(store, { episode, role, groups: 1, activityVersion: ensembleVersion, writingVersion: ensembleWritingVersion, teacherKey: 'ABCD-EFGH-JKMN', requestId: randomUUID() });
  const { snapshot, token } = parseResult(created);
  assert.equal(snapshot.code, created.snapshot.code); assert.equal(token, created.token);
  const students = Array.from({ length: 4 }, (_, i) => joinClassroom(store, snapshot.code, { group: 1, nickname: `학생${i}`, protocol: 9, requestId: randomUUID() }));
  for (const s of students) store.command(s.snapshot.code, s.token, { protocol: 9, type: 'ready', ready: true, requestId: randomUUID(), version: s.snapshot.version, activityVersion: s.snapshot.activityVersion, instanceId: s.snapshot.instanceId, contentDigest: s.snapshot.contentDigest, round: s.snapshot.round, beat: s.snapshot.beat, configEpoch: s.snapshot.configEpoch });
  const result = parseResult(classroomCommand(store, snapshot.code, token, { type: 'start', requestId: randomUUID() }));
  assert.equal(result.snapshot.groups[0].players.length, 4); assert.equal(result.snapshot.groups[0].ensemble.pairs.length, 2);
  const raw = getTeacherWriting(store, snapshot.code, token), writing = parseWriting(raw);
  assert.equal(writing.records.length, 4); assert.strictEqual(writing.document, raw, 'JSON download keeps original metadata instead of the display projection');
});

test('old pending requests round-trip with exactly the original path, body order and request id', () => {
  const body = { episode: 'honggildong-v3', role: 'gildong', groups: 2, activityVersion: 'ensemble-v2', writingVersion: ensembleWritingVersion, teacherKey: 'ABCD-EFGH-JKMN', requestId: randomUUID() };
  const pending = { path: '/api/classes', body };
  assert.equal(JSON.stringify(storedSession(parseSession({ pending })).pending), JSON.stringify(pending));
  const created = createClassroom(new RoomStore(), body);
  for (const pending of [
    { path: `/api/classes/${created.snapshot.code}/teacher`, body: { teacherKey: body.teacherKey, requestId: randomUUID() } },
    { path: `/api/classes/${created.snapshot.code}/commands`, body: { type: 'pause', group: 1, requestId: randomUUID() } },
    { path: `/api/classes/${created.snapshot.code}/writing/delete`, body: { requestId: randomUUID() } },
  ]) {
    const old = { code: created.snapshot.code, token: created.token, key: body.teacherKey, pending };
    assert.equal(JSON.stringify(storedSession(parseSession(old))), JSON.stringify(old));
  }
});

test('invalid saved endpoints and malformed incoming progress cannot become teacher commands or UI state', () => {
  assert.throws(() => parseSession({ pending: { path: 'https://unrelated.invalid/api/classes', body: { requestId: randomUUID() } } }));
  assert.throws(() => parseResult({ snapshot: { code: '123456', episode: 'honggildong-v3', closed: false, groups: [{ number: 1, phase: 'playing', paused: false, canStart: false, players: 'wrong' }] } }));
});

test('a legacy class without a recovery key retains its existing teacher authorization', () => {
  const created = createClassroom(new RoomStore(), { episode: 'honggildong-v3', role: 'gildong', groups: 1, requestId: randomUUID() });
  const session = parseSession({ code: created.snapshot.code, token: created.token });
  assert.equal(session.credentials.token, created.token); assert.equal(session.credentials.key, '');
});
