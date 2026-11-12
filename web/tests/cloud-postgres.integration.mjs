import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { cloudPool, withCloudStore } from '../server/cloud-store.js';
import { createClassroom, joinClassroom, classroomCommand } from '../server/classroom-store.js';
import { dialogueDefinitions } from '../dist/dialogue-activity.js';
import { putStudentWriting, getTeacherWriting, deleteTeacherWriting, writingVersion } from '../server/class-writing-store.js';

const database = cloudPool();
const keys = [`validation-friends-${randomUUID()}`, `validation-class-${randomUUID()}`];
const friend = operation => withCloudStore(operation, { database, key: keys[0] });
const lesson = operation => withCloudStore(operation, { database, key: keys[1] });
const proof = { scope: 'Real PostgreSQL transactions on two isolated validation rows; no production row or existing local records imported', checks: [] };
try {
  const create = { nickname: '검증진행자', protocol: 4, episode: 'palace-draft-v4', requestId: randomUUID() };
  const [a, repeated] = await Promise.all([friend(store => store.create(create)), friend(store => store.create(create))]);
  assert.equal(a.token, repeated.token); assert.equal(a.snapshot.code, repeated.snapshot.code);
  const code = a.snapshot.code;
  const students = await Promise.all(Array.from({ length: 3 }, (_, i) => friend(store => store.join(code,
    { nickname: `검증친구${i}`, protocol: 4, requestId: randomUUID() }))));
  assert.equal(await friend(store => store.get(code, a.token, 4).players.length), 4);
  assert.equal(new Set(students.map(s => s.token)).size, 3);
  proof.checks.push('concurrent duplicate create is idempotent', 'three concurrent joins persist four distinct players');
  const before = await friend(store => JSON.stringify(store.rooms));
  await assert.rejects(friend(store => {
    store.create({ ...create, requestId: randomUUID() });
    throw Error('intentional transaction rollback');
  }), /intentional transaction rollback/);
  assert.equal(await friend(store => JSON.stringify(store.rooms)), before);
  proof.checks.push('an interrupted transition rolls back instead of leaving a partial room');

  const d = dialogueDefinitions['gildong-dialogue-v1'];
  const prepared = await lesson(store => {
    const teacher = createClassroom(store, { episode: d.episode, role: d.role, activityVersion: d.activityVersion,
      groups: 1, teacherKey: 'ABCD-EFGH-JKMN', writingVersion, rosterVersion: 'class-roster-v1', requestId: randomUUID() });
    const pupils = Array.from({ length: 4 }, (_, i) => joinClassroom(store, teacher.snapshot.code,
      { group: 1, nickname: `DB검증${i}`, protocol: 7, requestId: randomUUID() }));
    const state = i => store.get(pupils[i].snapshot.code, pupils[i].token, 7);
    const send = (i, type, fields = {}) => {
      const s = state(i);
      return store.command(s.code, pupils[i].token, { type, protocol: 7, requestId: randomUUID(), version: s.version,
        activityVersion: s.activityVersion, contentDigest: s.contentDigest, instanceId: s.instanceId,
        round: s.round, beat: s.beat, configEpoch: s.configEpoch, ...fields });
    };
    for (let i = 0; i < 4; i++) send(i, 'ready', { ready: true });
    classroomCommand(store, teacher.snapshot.code, teacher.token, { type: 'start', requestId: randomUUID() });
    for (let i = 0; i < 4; i++) send(i, 'first', { action: 'g-name' });
    for (let i = 0; i < 4; i++) send(i, 'discussion-done');
    for (let i = 0; i < 4; i++) send(i, 'final', { action: 'g-name' });
    return { teacher, pupils, state: state(0) };
  });
  const s = prepared.state, pupil = prepared.pupils[0];
  assert.equal((await lesson(store => store.get(s.code, pupil.token, 7))).paused, false);
  const body = { requestId: randomUUID(), round: s.round, contentDigest: d.digest, expectedRevision: 0,
    speeches: [{ requestId: s.current.dialogue.actions[0].requestId, text: 'DB 왕복 검증용 말' }],
    reflections: { [d.work.readings[0].passage]: '다시 읽어 본 생각' } };
  const submissions = await Promise.all([0, 1].map(() => lesson(store => putStudentWriting(store, s.code, pupil.token, body))));
  assert(submissions.every(value => value.revision === 1));
  const records = await lesson(store => getTeacherWriting(store, prepared.teacher.snapshot.code, prepared.teacher.token));
  assert.equal(records.records[0].speeches[0].text, 'DB 왕복 검증용 말');
  await assert.rejects(lesson(store => getTeacherWriting(store, prepared.teacher.snapshot.code, prepared.pupils[1].token)), error => error.status === 401);
  proof.checks.push('reloaded running class is not spuriously paused', 'simultaneous writing retries yield one revision', 'teacher reads persisted writing while a peer is rejected');
  await lesson(store => {
    classroomCommand(store, prepared.teacher.snapshot.code, prepared.teacher.token, { type: 'close', requestId: randomUUID() });
    return deleteTeacherWriting(store, prepared.teacher.snapshot.code, prepared.teacher.token, { requestId: randomUUID() });
  });
  assert.equal((await lesson(store => getTeacherWriting(store, prepared.teacher.snapshot.code, prepared.teacher.token))).records.length, 0);
  proof.checks.push('explicit writing deletion persists across another transaction');
  await lesson(store => {
    store.classrooms[prepared.teacher.snapshot.code].retentionUntil = Date.now() - 1;
    for (const room of Object.values(store.rooms)) room.retentionUntil = Date.now() - 1;
  });
  const expired = await lesson(store => ({ classes: Object.keys(store.classrooms).length, rooms: Object.keys(store.rooms).length }));
  assert.deepEqual(expired, { classes: 0, rooms: 0 });
  proof.checks.push('expiration sweep removes both expired classroom and group records without pupil traffic');
  proof.result = 'pass';
} catch (error) { proof.result = 'fail'; proof.error = error.code || error.name; process.exitCode = 1; console.error('Cloud integration failed', proof.error); }
finally {
  await database.query('DELETE FROM iyagi_cloud_state WHERE id = ANY($1::text[])', [keys]);
  proof.validationRowsRemoved = true;
  await database.end();
  await writeFile(new URL('../../output/development/vercel-first-deployment-2026-11-10/postgres-proof.json', import.meta.url), JSON.stringify(proof, null, 2) + '\n');
}
console.log(JSON.stringify(proof));
