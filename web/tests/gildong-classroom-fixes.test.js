import {renderClassDialogue} from './render-class-dialogue.mjs';
// Regression checks for the Claude review fixes of the N4a gildong class (claude-fixes).
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { RoomStore } from '../server/room-store.js';
import { createClassroom, joinClassroom, classroomCommand, getClassroom } from '../server/classroom-store.js';
import { ExperienceRecords, validExperienceRecord, validClassroomDialogueRecord, recordText, experienceStorageKey } from '../dist/experience-records.js';
import { ClassroomDialogue, classroomRecordKey, classroomForgottenKey } from '../dist/classroom-dialogue.js';
import { dialogueDigest } from '../dist/dialogue-activity.js';

const memory = () => { const map = new Map(); return { getItem: k => map.has(k) ? map.get(k) : null, setItem: (k, v) => map.set(k, String(v)), removeItem: k => map.delete(k), map }; };
const routes = [['g-name', 'g-mother', 'g-near'], ['g-chance', 'g-why', 'g-sorrow'], ['g-hard', 'g-hear', 'g-mother-later', 'g-outside'], ['g-name', 'g-why', 'g-quiet']];
const rejected = (fn, status) => assert.throws(fn, e => e.status === status, `expected ${status}`);
function fixture({ activityVersion = 'gildong-dialogue-v1', groups = 2, ...options } = {}) {
  const store = new RoomStore(options), teacher = createClassroom(store, { episode: 'honggildong-v3', role: 'gildong', groups, ...(activityVersion ? { activityVersion } : {}), requestId: randomUUID() });
  const code = teacher.snapshot.code;
  const students = Array.from({ length: groups * 4 }, (_, i) => joinClassroom(store, code, { group: Math.floor(i / 4) + 1, nickname: `학생${i + 1}`, requestId: randomUUID() }));
  const state = i => store.get(students[i].snapshot.code, students[i].token, 4);
  const body = (i, type, fields = {}) => { const s = state(i); return { type, protocol: 4, activityVersion: s.activityVersion, instanceId: s.instanceId, contentDigest: s.contentDigest, requestId: randomUUID(), round: s.round, beat: s.beat, configEpoch: s.configEpoch, version: s.version, ...fields }; };
  const send = (i, type, fields) => store.command(students[i].snapshot.code, students[i].token, body(i, type, fields));
  const command = (type, fields = {}) => classroomCommand(store, code, teacher.token, { type, requestId: randomUUID(), ...fields });
  const start = () => { students.forEach((_, i) => send(i, 'ready', { ready: true })); command('start'); };
  const toFinal = () => { start(); for (let i = 0; i < 4; i++) send(i, 'first', { action: routes[i][0] }); for (let i = 0; i < 4; i++) send(i, 'discussion-done'); };
  const branch = () => { toFinal(); for (let i = 0; i < 4; i++) send(i, 'final', { action: routes[i][0] }); };
  const finish = i => { for (let n = 1; n < routes[i].length; n++) send(i, 'dialogue-action', { action: routes[i][n], dialogueRevision: n }); send(i, 'read'); };
  return { store, teacher, students, code, state, body, send, command, start, toFinal, branch, finish };
}
// A device adapter wired to the real in-memory store, the way RoomClient would send.
function device(f, i, storage = memory()) {
  const room = { busy: false, connected: true, pending: null, error: '', unavailable: false, snapshot: null, sent: [],
    refresh() { this.snapshot = f.state(i); }, command(type, fields = {}) { this.sent.push({ type, ...fields }); const value = f.store.command(f.students[i].snapshot.code, f.students[i].token, { ...f.body(i, type), ...fields }); this.snapshot = value; return Promise.resolve(true); } };
  room.refresh();
  const dialogue = new ClassroomDialogue(room, storage);
  dialogue.sync();
  return { room, dialogue, storage, sync() { room.refresh(); dialogue.sync(); } };
}

test('teacher controls one gildong group without closing the class; the old class API keeps rejecting group', () => {
  const f = fixture(); f.start();
  f.command('pause', { group: 1 });
  assert.equal(f.state(0).paused, true); assert.equal(f.state(4).paused, false);
  f.command('resume', { group: 1 }); assert.equal(f.state(0).paused, false);
  f.send(4, 'first', { action: 'g-name' });
  f.command('close', { group: 1 });
  const view = getClassroom(f.store, f.code, f.teacher.token);
  assert.equal(view.closed, false); assert.equal(view.groups[0].phase, 'closed'); assert.equal(view.groups[1].phase, 'playing');
  f.send(5, 'first', { action: 'g-hard' }); assert.equal(f.state(5).current.first, 'g-hard');
  const before = f.store.rooms[f.students[0].snapshot.code].version; f.command('close', { group: 1 });
  assert.equal(f.store.rooms[f.students[0].snapshot.code].version, before, 'closing a closed group changes nothing');
  rejected(() => f.command('pause', { group: 9 }), 400);
  rejected(() => f.command('pause', { group: 1, player: 'x' }), 400);
  const legacy = fixture({ activityVersion: null, groups: 1 }); legacy.start();
  rejected(() => legacy.command('pause', { group: 1 }), 400); rejected(() => legacy.command('close', { group: 1 }), 400);
  f.command('close'); assert.equal(getClassroom(f.store, f.code, f.teacher.token).closed, true);
});

test('teacher sees counts and waiting names only', () => {
  const f = fixture(); f.start(); f.send(0, 'first', { action: 'g-name' });
  let g = getClassroom(f.store, f.code, f.teacher.token).groups[0];
  assert.equal(g.counts.first, 1); assert.deepEqual(g.waiting, ['학생2', '학생3', '학생4']);
  for (let i = 1; i < 4; i++) f.send(i, 'first', { action: routes[i][0] });
  for (let i = 0; i < 4; i++) f.send(i, 'discussion-done');
  for (let i = 0; i < 4; i++) f.send(i, 'final', { action: routes[i][0] });
  for (let n = 1; n < 3; n++) f.send(0, 'dialogue-action', { action: routes[0][n], dialogueRevision: n });
  g = getClassroom(f.store, f.code, f.teacher.token).groups[0];
  assert.equal(g.counts.final, 4); assert.equal(g.counts.ended, 1); assert.deepEqual(g.waiting, ['학생1', '학생2', '학생3', '학생4']);
  const text = JSON.stringify(getClassroom(f.store, f.code, f.teacher.token));
  for (const hidden of ['g-name', 'g-chance', 'requestId', 'steps', 'actions']) assert(!text.includes(hidden), hidden);
});

test('student snapshot: own request ids, peer steps without speech, stable GET', () => {
  const f = fixture(); f.start();
  const first = f.body(0, 'first', { action: 'g-name' }); f.store.command(f.students[0].snapshot.code, f.students[0].token, first);
  assert.equal(f.state(0).current.firstRequestId, first.requestId); assert.deepEqual(f.state(0).current.actionIds, []);
  assert.deepEqual(f.state(1).current.actionIds.sort(), ['g-chance', 'g-hard', 'g-name']);
  rejected(() => f.send(0, 'first', { action: 'g-name' }), 409);
  assert.equal(f.state(1).current.firstRequestId, null);
  for (let i = 1; i < 4; i++) f.send(i, 'first', { action: routes[i][0] });
  for (let i = 0; i < 4; i++) f.send(i, 'discussion-done');
  const final = f.body(1, 'final', { action: 'g-chance' }); f.store.command(f.students[1].snapshot.code, f.students[1].token, final);
  for (const i of [0, 2, 3]) f.send(i, 'final', { action: routes[i][0] });
  const mine = f.state(1).current;
  assert.equal(mine.finalRequestId, final.requestId); assert.equal(mine.dialogue.actions[0].requestId, final.requestId); assert.equal(mine.dialogue.revision, 1);
  assert.deepEqual(mine.actionIds.sort(), ['g-hear', 'g-mother', 'g-why']);
  assert.deepEqual(f.state(1), f.state(1));
  assert.equal(JSON.stringify(f.store.get(f.students[1].snapshot.code, f.students[1].token, 4)), JSON.stringify(f.store.get(f.students[1].snapshot.code, f.students[1].token, 4)));
  for (let i = 0; i < 4; i++) f.finish(i);
  const a = JSON.stringify(f.state(2)), b = JSON.stringify(f.state(2)); assert.equal(a, b);
  const paths = f.state(2).current.paths;
  for (const path of paths) for (const step of path.steps) { assert.deepEqual(Object.keys(step).filter(k => ['speech', 'requestId', 'id', 'authored', 'facts'].includes(k)), []); assert.equal(typeof step.gist, 'string'); }
  assert(!JSON.stringify(paths).includes(final.requestId));
  assert.equal(f.state(2).current.page, 1);
  for (let i = 0; i < 4; i++) f.send(i, 'compare-done');
  for (const i of [0, 1]) f.send(i, 'done');
  f.command('close', { group: 1 });
  for (let i = 0; i < 4; i++) { const s = f.state(i); assert.equal(s.phase, 'closed'); assert.equal(s.current.done, i < 2); assert.equal(s.current.paths.length, 4); }
});

test('restart loads a valid new room, recovery works, and broken action invariants keep the original file', () => {
  const dir = mkdtempSync(join(tmpdir(), 'iyagi-n4a-fix-'));
  try {
    const file = join(dir, 'rooms.json'), f = fixture({ file }); f.branch(); f.send(0, 'dialogue-action', { action: routes[0][1], dialogueRevision: 1 });
    const restarted = new RoomStore({ file });
    assert.equal(restarted.get(f.students[0].snapshot.code, f.students[0].token, 4).current.dialogue.revision, 2);
    classroomCommand(restarted, f.code, f.teacher.token, { type: 'resume', requestId: randomUUID() });
    const r = classroomCommand(restarted, f.code, f.teacher.token, { type: 'recover', group: 1, player: f.students[1].snapshot.me, requestId: randomUUID() }).recovery;
    const moved = restarted.join(r.room, { protocol: 4, recoveryCode: r.code, requestId: randomUUID() });
    assert.equal(moved.snapshot.current.dialogue.actions[0].action, routes[1][0]);
    rejected(() => restarted.get(f.students[1].snapshot.code, f.students[1].token, 4), 401);
    const saved = JSON.parse(readFileSync(file, 'utf8')), code = f.students[0].snapshot.code;
    const player = saved.rooms[code].roster[0].id;
    for (const broken of [{ actions: [{ action: 'nope', requestId: 'r' }] }, { actions: [] }]) {
      const copy = structuredClone(saved); copy.rooms[code].dialogue[player] = broken;
      const raw = JSON.stringify(copy); writeFileSync(file, raw);
      assert.throws(() => new RoomStore({ file }), e => e.status === 500);
      assert.equal(readFileSync(file, 'utf8'), raw);
    }
    const readBefore = structuredClone(saved); readBefore.rooms[code].acks.read[player] = true; writeFileSync(file, JSON.stringify(readBefore));
    assert.throws(() => new RoomStore({ file }), e => e.status === 500);
    const changed = structuredClone(saved); changed.rooms[code].contentDigest = 'old-script'; changed.rooms[code].dialogue[player] = { actions: [{ action: 'nope', requestId: 'r' }] }; writeFileSync(file, JSON.stringify(changed));
    const tolerant = new RoomStore({ file });
    classroomCommand(tolerant, f.code, f.teacher.token, { type: 'close', requestId: randomUUID() });
    assert.equal(tolerant.rooms[code].phase, 'closed');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('first facilitator dropping does not pause the new class; the old class still pauses', () => {
  let now = 1000;
  const f = fixture({ clock: () => now }); f.start();
  const old = fixture({ clock: () => now, activityVersion: null, groups: 1 }); old.start();
  now += 20000; f.state(1); old.state(1);
  assert.equal(f.state(1).paused, false); assert.equal(old.state(1).paused, true);
});

test('classroom record kind lives only under its own key and validator', () => {
  const f = fixture(); f.branch();
  const d = device(f, 0); d.dialogue.sync();
  const record = d.dialogue.store.get(`class-${f.state(0).round}-${f.state(0).me}`);
  assert.equal(record.id.length, 79); assert.equal(record.kind, 'classroom-dialogue'); assert.equal(record.parentId, null);
  assert(validClassroomDialogueRecord(record)); assert(!validExperienceRecord(record));
  assert(validClassroomDialogueRecord({ ...record, status: 'incomplete' })); assert(!validClassroomDialogueRecord({ ...record, speech: { r: { source: 'guess' } } }));
  assert.equal(d.storage.getItem(experienceStorageKey), null);
  assert.deepEqual(Object.keys(record.classroom).sort(), ['classroom', 'closed', 'final', 'first', 'group', 'instance', 'moved', 'participant', 'round']);
  assert.equal(record.classroom.first, routes[0][0]); assert.equal(record.classroom.final, routes[0][0]);
  const stored = d.storage.getItem(classroomRecordKey);
  for (const peer of ['학생2', '학생3', '학생4', f.state(1).me]) assert(!stored.includes(peer), peer);
  assert(!stored.includes(f.students[0].token));
  const solo = new ExperienceRecords(d.storage); assert.equal(solo.list().length, 0); assert.equal(solo.mode, 'ok');
  assert.match(recordText({ ...record, status: 'incomplete' }), /상태: 미완료/);
});

test('speech source: authored and example on the writing device, unknown on another device', async () => {
  const f = fixture(); f.toFinal();
  const devices = [0, 1, 2, 3].map(i => device(f, i));
  const own = devices[0].dialogue;
  own.selected = routes[0][0]; own.editing = true; own.draft = '아버지, 제 말을 들어 주세요.'; own.draftEdited = true;
  own.commitAction(0);
  for (let i = 1; i < 4; i++) { devices[i].dialogue.selected = routes[i][0]; devices[i].dialogue.commitAction(0); }
  devices.forEach(d => d.sync());
  assert.equal(own.attempt.state.history[0].source, 'authored');
  assert.equal(devices[1].dialogue.attempt.state.history[0].source, 'example');
  const record = own.store.get(own.recordId);
  assert.equal(Object.values(record.speech)[0].text, '아버지, 제 말을 들어 주세요.');
  // Recovery: a new device knows the action, not the words.
  f.store.seen.delete(f.students[1].snapshot.me);
  const r = f.command('recover', { group: 1, player: f.students[1].snapshot.me }).recovery;
  const moved = f.store.join(r.room, { protocol: 4, recoveryCode: r.code, requestId: randomUUID() });
  f.students[1] = { ...f.students[1], token: moved.token };
  const fresh = device(f, 1); fresh.dialogue.sync();
  const step = fresh.dialogue.attempt.state.history[0];
  assert.equal(step.source, 'unknown'); assert.equal(step.speech, '');
  const example = devices[1].dialogue.attempt.state.history[0].speech;
  const html = renderClassDialogue(fresh.dialogue, 'view'); assert(!html.includes(example), 'example is not shown as my words');
  assert.match(html, /이 기기에서는 그때 쓴 말을 확인할 수 없어요/);
  const saved = fresh.dialogue.store.get(fresh.dialogue.recordId);
  assert(!recordText(saved).includes(example)); assert(saved.snapshot.lines.every(line => line.kind !== 'mine'));
  assert.equal(Object.values(saved.speech)[0].source, 'unknown');
});

test('device ending, compare and stale script boundaries', () => {
  const f = fixture(); f.branch();
  const d = device(f, 0), peer = device(f, 1);
  peer.dialogue.selected = routes[1][1]; peer.dialogue.commitAction(1); assert.equal(peer.room.sent.length, 1);
  d.sync(); assert.equal(d.dialogue.attempt.state.revision, 1, 'peer progress does not move my path');
  d.dialogue.selected = routes[0][1]; d.dialogue.commitAction(1); d.sync();
  d.dialogue.selected = 'g-mother-later'; assert.equal(d.dialogue.commitAction(2), false); assert.equal(d.room.sent.length, 1, 'not an allowed action');
  d.dialogue.selected = routes[0][2]; d.dialogue.commitAction(2); d.sync();
  let html = renderClassDialogue(d.dialogue, 'actions');
  assert(!html.includes('data-character="original"'), 'no original before everyone reads');
  assert.match(html, /character-reflection/); assert.match(html, /data-dialogue="read"/);
  d.dialogue.responses[d.dialogue.passage(0).id] = '서러웠어요';
  d.room.command('read'); d.sync();
  f.send(1, 'dialogue-action', { action: routes[1][2], dialogueRevision: 2 }); f.send(1, 'read');
  for (let i = 2; i < 4; i++) f.finish(i);
  d.sync(); html = renderClassDialogue(d.dialogue, 'view');
  assert.equal(d.dialogue.page, 'finish'); assert.equal(d.dialogue.sourcePage, 1);
  assert.match(html, /친구의 체험에서/); assert.match(html, /학생2/);
  for (const path of d.room.snapshot.current.paths.filter(p => p.id !== d.room.snapshot.me)) for (const step of path.steps) assert(!html.includes(`나: ${step.gist}`));
  assert.equal(d.dialogue.store.get(d.dialogue.recordId).responses[d.dialogue.passage(0).id], '서러웠어요');
  // An older tab whose script differs must not reply or save.
  const stale = device(f, 2), saved = stale.storage.getItem(classroomRecordKey);
  stale.room.snapshot = { ...stale.room.snapshot, contentDigest: 'other' }; stale.dialogue.sync();
  stale.dialogue.responses.x = 'changed'; stale.dialogue.persist();
  assert.equal(stale.dialogue.stale, true); assert.match(renderClassDialogue(stale.dialogue, 'view'), /새로고침/); assert.equal(stale.storage.getItem(classroomRecordKey), saved);
  const ids = device(f, 3); ids.room.snapshot = structuredClone(ids.room.snapshot); ids.room.snapshot.stage = 'branch'; ids.room.snapshot.current.actionIds = ['g-unknown']; ids.room.snapshot.current.dialogue.ended = false; ids.dialogue.sync();
  assert.equal(ids.dialogue.stale, true); assert.equal(ids.dialogue.canCommit(), false);
  assert.equal(dialogueDigest.startsWith('gildong-conversation-v3#'), true);
});

test('a deleted classroom record stays deleted while polling continues; first offers meaning only', () => {
  const f = fixture(); f.start();
  const d = device(f, 0); d.sync();
  const html = renderClassDialogue(d.dialogue, 'view'); assert(!html.includes('character-authored')); assert(!html.includes('data-character="edit"'));
  d.dialogue.selected = 'g-name'; d.dialogue.commitAction(0); assert.equal(d.room.sent[0].type, 'first'); assert.equal(d.dialogue.candidates.length, 0);
  d.sync(); const id = d.dialogue.recordId; assert(d.dialogue.store.get(id));
  d.dialogue.forget(id); for (let n = 0; n < 3; n++) d.sync();
  assert.equal(d.dialogue.store.get(id), null);
  assert(JSON.parse(d.storage.getItem(classroomForgottenKey)).includes(id));
  const again = device(f, 0, d.storage); again.sync(); assert.equal(again.dialogue.store.get(id), null);
  // Final starts empty and keeps an optional draft through peer polling.
  for (let i = 1; i < 4; i++) f.send(i, 'first', { action: routes[i][0] });
  for (let i = 0; i < 4; i++) f.send(i, 'discussion-done');
  const w = device(f, 1); w.sync(); assert.equal(w.dialogue.selected, '');
  w.dialogue.selected = 'g-hard'; w.dialogue.openComposer(); w.dialogue.writeDraft('무서워요'); w.dialogue.persist();
  f.send(2, 'final', { action: 'g-name' }); w.sync();
  assert.equal(w.dialogue.selected, 'g-hard'); assert.equal(w.dialogue.draft, '무서워요');
  const reopened = device(f, 1, w.storage); reopened.sync(); assert.equal(reopened.dialogue.draft, '무서워요'); assert.equal(reopened.dialogue.selected, 'g-hard');
});

test('a lost dialogue command is confirmed by its request id in a later snapshot', async () => {
  const session = new Map();
  globalThis.sessionStorage ??= { getItem: k => session.get(k) ?? null, setItem: (k, v) => session.set(k, v), removeItem: k => session.delete(k) };
  const { RoomClient } = await import('../dist/room-client.js');
  const client = new RoomClient();
  const base = { code: '123456', version: 3, round: 'r', beat: 1, current: { firstRequestId: null, finalRequestId: null, dialogue: { actions: [], revision: 0 } } };
  client.accept(base);
  client.pending = { kind: 'command', code: '123456', body: { type: 'final', requestId: 'lost-final-request-0001' } }; client.error = '연결이 끊겼어요. 다시 전해 주세요.'; client.errorKind = 'network';
  client.accept({ ...base, version: 4, current: { ...base.current, finalRequestId: 'other-request-00000001' } });
  assert.ok(client.pending, 'another request does not confirm mine');
  client.accept({ ...base, version: 5, current: { ...base.current, finalRequestId: 'lost-final-request-0001' } });
  assert.equal(client.pending, null); assert.equal(client.error, '');
  client.pending = { kind: 'command', code: '123456', body: { type: 'done', requestId: 'lost-done-request-0001' } };
  client.accept({ ...base, version: 6, current: { ...base.current, dialogue: { actions: [{ action: 'g-name', requestId: 'lost-done-request-0001' }], revision: 1 } } });
  assert.ok(client.pending, 'only choice commands are confirmed this way');
});

test('early close tells the truth about what this device kept', () => {
  const lobby = fixture({ groups: 1 }); const idle = device(lobby, 0);
  lobby.command('close'); idle.sync();
  assert.match(renderClassDialogue(idle.dialogue, 'view'), /data-dialogue-closed="none"/); assert.equal(idle.storage.getItem(classroomRecordKey), null);
  const f = fixture({ groups: 1 }); f.start();
  const none = device(f, 0), chose = device(f, 1);
  chose.dialogue.selected = 'g-hard'; chose.dialogue.commitAction(0); chose.sync();
  f.command('close', { group: 1 }); none.sync(); chose.sync();
  assert.match(renderClassDialogue(none.dialogue, 'view'), /data-dialogue-closed="none"/); assert.equal(none.storage.getItem(classroomRecordKey), null);
  assert.match(renderClassDialogue(chose.dialogue, 'view'), /data-dialogue-closed="incomplete"/);
  const kept = chose.dialogue.store.get(chose.dialogue.recordId); assert.equal(kept.status, 'incomplete'); assert.equal(kept.classroom.first, 'g-hard');
  const failing = memory(); const quota = fixture({ groups: 1 }); quota.start();
  const d = device(quota, 0, failing); failing.setItem = () => { throw Error('quota'); };
  d.dialogue.selected = 'g-name'; d.dialogue.commitAction(0); quota.command('close'); d.sync();
  assert.match(renderClassDialogue(d.dialogue, 'view'), /data-dialogue-closed="none"/);
});
