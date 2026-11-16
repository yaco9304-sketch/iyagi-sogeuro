import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { roomSnapshot, solo as parseSolo } from '../src/contracts/ensemble.ts';
import { workRoles } from '../src/contracts/common.ts';
import { RoomStore } from '../server/room-store.js';
import { createClassroom, joinClassroom, classroomCommand } from '../server/classroom-store.js';
import { createEnsembleWorld, ensembleChoices, ensembleNode, ensembleStep, validEnsembleWorld } from '../dist/ensemble-engine.js';
for (const [episode, role] of Object.entries(workRoles)) for (const edition of ['ensemble-v1', 'ensemble-v2', 'ensemble-v3']) {
  test(`${episode}/${edition}: typed student boundary accepts actual lobby, UUID round and both actor views`, () => {
    const store = new RoomStore(), teacher = createClassroom(store, { episode, role, groups: 1, activityVersion: edition, writingVersion: 'ensemble-writing-v1', requestId: randomUUID() });
    const students = Array.from({ length: 4 }, (_, i) => joinClassroom(store, teacher.snapshot.code, { group: 1, nickname: `학생${i}`, protocol: 9, requestId: randomUUID() }));
    assert.equal(roomSnapshot(students[0].snapshot).round, students[0].snapshot.round);
    for (const student of students) { const s = store.get(student.snapshot.code, student.token, 9); store.command(s.code, student.token, { protocol: 9, type: 'ready', ready: true, requestId: randomUUID(), version: s.version, activityVersion: s.activityVersion, instanceId: s.instanceId, contentDigest: s.contentDigest, round: s.round, beat: s.beat, configEpoch: s.configEpoch }); }
    classroomCommand(store, teacher.snapshot.code, teacher.token, { type: 'start', requestId: randomUUID() });
    for (const student of students) { const raw = store.get(student.snapshot.code, student.token, 9), parsed = roomSnapshot(raw); assert.equal(parsed.current.myTurn, raw.current.myTurn); assert.deepEqual(parsed.current.choices, raw.current.choices); assert.equal(parsed.current.role, raw.current.role); }
  });
  test(`${episode}/${edition}: restored solo transcript remains canonical and keeps archive metadata`, () => {
    let world = createEnsembleWorld(episode, ['me', 'partner'], edition);
    while (world.node !== 'end') { assert(world.revision < 80); world = ensembleStep(world, ensembleNode(world).actor, ensembleChoices(world)[0].id); }
    world.readers = ['me']; world.reflections.me = { text: '원작과 내 행동을 함께 읽었다.', scene: 0, requestId: 'retained-metadata' };
    const record = { id: 'preserved-id', world, note: 'retained archive metadata' }, parsed = parseSolo(record);
    assert.deepEqual(parsed, record); assert(validEnsembleWorld(parsed.world));
  });
}
