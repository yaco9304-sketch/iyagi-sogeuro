import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { RoomStore } from '../server/room-store.js';
import { createClassroom, joinClassroom, classroomCommand, getClassroom } from '../server/classroom-store.js';
import { characterWorkFor } from '../dist/character-experience-data.js';
import { createCharacterAttempt, speakAsCharacter } from '../dist/character-experience-engine.js';
const activityVersion = 'gildong-dialogue-v1', work = characterWorkFor('honggildong-v3');
const routes = [['g-name', 'g-mother', 'g-near'], ['g-chance', 'g-why', 'g-sorrow'], ['g-hard', 'g-hear', 'g-mother-later', 'g-outside'], ['g-name', 'g-why', 'g-quiet']];
function fixture(options = {}) {
  const store = new RoomStore(options), teacher = createClassroom(store, { episode: work.episode, role: work.role, groups: 2, activityVersion, requestId: randomUUID() });
  const code = teacher.snapshot.code;
  const students = Array.from({ length: 8 }, (_, i) => joinClassroom(store, code, { group: i < 4 ? 1 : 2, nickname: `학생${i + 1}`, requestId: randomUUID() }));
  const state = i => store.get(students[i].snapshot.code, students[i].token, 4);
  const body = (i, type, fields = {}) => { const s = state(i); return { type, protocol: 4, activityVersion: s.activityVersion, instanceId: s.instanceId, contentDigest: s.contentDigest, requestId: randomUUID(), round: s.round, beat: s.beat, configEpoch: s.configEpoch, version: s.version, ...fields }; };
  const raw = (i, input) => store.command(students[i].snapshot.code, students[i].token, input);
  const send = (i, type, fields) => raw(i, body(i, type, fields));
  const command = (type, fields = {}) => classroomCommand(store, code, teacher.token, { type, requestId: randomUUID(), ...fields });
  const start = () => { for (let i = 0; i < 8; i++) send(i, 'ready', { ready: true }); command('start'); };
  const branch = () => { start(); for (let i = 0; i < 4; i++) send(i, 'first', { action: routes[i][0] }); for (let i = 0; i < 4; i++) send(i, 'discussion-done'); for (let i = 0; i < 4; i++) send(i, 'final', { action: routes[i][0] }); };
  return { store, teacher, students, code, state, body, raw, send, command, start, branch };
}
const rejected = (fn, status) => assert.throws(fn, e => e.status === status);
test('gildong class keeps first and final private until each barrier; discussion never applies reactions', () => {
  const f = fixture(); f.start();
  for (let i = 0; i < 3; i++) f.send(i, 'first', { action: routes[i][0] });
  for (let i = 0; i < 4; i++) { const c = f.state(i).current; assert.equal(c.firstChoices, undefined); assert.equal(c.paths, undefined); assert.equal(c.dialogue.actions.length, 0); }
  f.send(3, 'first', { action: 'g-hard' });
  for (let i = 0; i < 4; i++) { assert.equal(f.state(i).stage, 'discuss'); assert.equal(f.state(i).current.firstChoices.length, 4); f.send(i, 'discussion-done'); }
  assert.equal(f.state(0).stage, 'final');
  for (let i = 0; i < 3; i++) f.send(i, 'final', { action: routes[i][0] });
  assert.equal(f.state(0).current.dialogue.actions.length, 0); assert.equal(f.state(0).current.paths, undefined);
  f.send(3, 'final', { action: routes[3][0] });
  assert.equal(f.state(0).stage, 'branch'); assert.equal(f.state(0).current.dialogue.actions.length, 1);
  assert.equal(f.state(4).stage, 'first'); assert.equal(f.state(4).current.firstChoices, undefined);
  const teacher = JSON.stringify(getClassroom(f.store, f.code, f.teacher.token));
  for (const privateKey of ['firstChoices', 'actions', 'requestId', 'g-name']) assert(!teacher.includes(privateKey));
});
test('gildong branches follow each complete route; own revision survives peer progress and joins common original', () => {
  const f = fixture(); f.branch(); const oldB = f.body(1, 'dialogue-action', { action: routes[1][1], dialogueRevision: 1 });
  f.send(0, 'dialogue-action', { action: routes[0][1], dialogueRevision: 1 }); f.raw(1, oldB);
  assert.equal(f.state(0).current.dialogue.revision, 2); assert.equal(f.state(1).current.dialogue.revision, 2);
  rejected(() => f.send(0, 'read'), 409);
  for (let i = 0; i < 4; i++) {
    for (let n = i < 2 ? 2 : 1; n < routes[i].length; n++) f.send(i, 'dialogue-action', { action: routes[i][n], dialogueRevision: n });
    const mine = f.state(i).current.dialogue; assert.equal(mine.ended, true); assert.equal(mine.revision, routes[i].length);
    const canonical = routes[i].reduce((a, action) => speakAsCharacter(work, a, action), createCharacterAttempt(work));
    assert.equal(canonical.state.place, 'ended');
    if (i < 3) assert.equal(f.state(i).current.paths, undefined);
    f.send(i, 'read');
  }
  const s = f.state(0); assert.equal(s.stage, 'compare'); assert.equal(s.current.paths.length, 4);
  assert.equal(s.current.page, 1);
  for (const p of s.current.paths) { assert.deepEqual(p.steps.map(a => a.action), routes[s.current.paths.indexOf(p)]); for (const step of p.steps) assert.deepEqual(Object.keys(step).filter(k => ['speech', 'requestId', 'id', 'authored'].includes(k)), []); }
  for (let i = 0; i < 4; i++) f.send(i, 'compare-done');
  assert.equal(f.state(0).stage, 'wrap');
  for (let i = 0; i < 4; i++) f.send(i, 'done'); f.command('close');
  assert.equal(f.state(0).current.aborted, false); assert.equal(f.state(4).current.aborted, true);
});
test('gildong command receipts, revision, identity, authority and private-text boundaries', () => {
  const f = fixture(); f.branch();
  const accepted = f.body(0, 'dialogue-action', { action: routes[0][1], dialogueRevision: 1 });
  const a = f.raw(0, accepted); assert.equal(a.current.dialogue.revision, 2);
  assert.equal(f.raw(0, accepted).current.dialogue.revision, 2);
  rejected(() => f.raw(0, { ...accepted, action: 'g-why' }), 400);
  rejected(() => f.raw(0, { ...accepted, requestId: randomUUID() }), 409);
  for (const key of ['speech', 'draft', 'reflection', 'memo', 'participant']) rejected(() => f.send(0, 'dialogue-action', { action: 'g-near', dialogueRevision: 2, [key]: 'NEVER-SEND-PRIVATE-TEXT' }), 400);
  rejected(() => f.send(0, 'dialogue-action', { action: 'wrong', dialogueRevision: 2 }), 409);
  for (const key of ['round', 'instanceId', 'contentDigest']) rejected(() => f.send(0, 'dialogue-action', { action: 'g-near', dialogueRevision: 2, [key]: 'wrong' }), 409);
  for (const type of ['open-final', 'open-wrap', 'next-round', 'abort-round', 'compare-page', 'start', 'pause', 'resume', 'set-role']) rejected(() => f.send(0, type), 403);
  f.command('pause'); rejected(() => f.send(0, 'dialogue-action', { action: 'g-near', dialogueRevision: 2 }), 409); f.command('resume');
  f.send(0, 'dialogue-action', { action: 'g-near', dialogueRevision: 2 }); f.command('close');
  assert.equal(f.raw(0, accepted).current.dialogue.revision, 3);
  rejected(() => f.send(0, 'dialogue-action', { action: 'g-near', dialogueRevision: 3 }), 409);
});
test('gildong teacher class does not depend on student facilitator; seat recovery preserves action only', () => {
  let now = 1000; const f = fixture({ clock: () => now }); f.branch(); now += 20000; f.store.sweep();
  assert.equal(f.state(1).paused, false);
  const old = f.students[0], r = f.command('recover', { group: 1, player: old.snapshot.me }).recovery;
  const returned = f.store.join(r.room, { protocol: 4, recoveryCode: r.code, requestId: randomUUID() });
  assert.equal(returned.snapshot.me, old.snapshot.me); assert.equal(returned.snapshot.current.dialogue.revision, 1);
  rejected(() => f.store.get(old.snapshot.code, old.token, 4), 401);
  assert(!JSON.stringify(returned.snapshot).includes('authored'));
});
test('gildong file restart, transaction rollback and mismatched-content teacher close', () => {
  const dir = mkdtempSync(join(tmpdir(), 'iyagi-n4a-'));
  try {
    const file = join(dir, 'rooms.json'), f = fixture({ file }); f.branch();
    const restarted = new RoomStore({ file });
    assert.equal(restarted.get(f.students[0].snapshot.code, f.students[0].token, 4).pauseReason, 'server-restart');
    classroomCommand(restarted, f.code, f.teacher.token, { type: 'resume', requestId: randomUUID() });
    assert.equal(restarted.get(f.students[0].snapshot.code, f.students[0].token, 4).current.dialogue.revision, 1);
    const before = JSON.stringify([f.store.rooms, f.store.classrooms]); const persist = f.store.persist;
    f.store.persist = () => { throw Error('disk full'); };
    assert.throws(() => f.command('pause'), /disk full/); assert.equal(JSON.stringify([f.store.rooms, f.store.classrooms]), before); f.store.persist = persist;
    f.store.rooms[f.students[0].snapshot.code].contentDigest = 'old';
    assert.equal(f.state(0).contentChanged, true); f.command('close'); assert.equal(getClassroom(f.store, f.code, f.teacher.token).closed, true);
    assert(!readFileSync(file, 'utf8').includes('NEVER-SEND-PRIVATE-TEXT'));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
