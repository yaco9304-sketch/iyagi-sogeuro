import {createClassDialogueStore} from '../src/services/class-dialogue-store.ts';
import {parseClassWriting} from '../src/contracts/class-teacher.ts';
import {renderClassDialogue} from './render-class-dialogue.mjs';
// Phase B review (2026-11-07, actual Claude Opus 5.5): the collection boundary of new teacher classes.
// Server: malformed input, authority, source anchors, limits, duplicates and lost replies, revision history,
// teacher token retirement, delete after close, retention and restart, peer privacy.
// Client: the pending copy that survives a lost reply or a reload, the draft boundary, finishing after a failure.
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { RoomStore } from '../server/room-store.js';
import { decodePartition, encodePartition } from '../server/cloud-partitions.js';
import { createClassroom, joinClassroom, classroomCommand, recoverTeacher, classroomInfo, getClassroom } from '../server/classroom-store.js';
import { putWritingObservation, putFeedbackResponse, getFeedbackNote, putTeacherFeedback, teacherWritingText, putStudentWriting, getStudentWriting, getTeacherWriting, deleteTeacherWriting, writingVersion, writingRetentionMs, historyLimit } from '../server/class-writing-store.js';
import { createServer, writingBodyLimit } from '../server.js';
import { dialogueDefinitions, dialogueNextIds, replayDialogue } from '../dist/dialogue-activity.js';
import { ClassroomDialogue, classWritingPendingKey, classroomRecordKey } from '../dist/classroom-dialogue.js';

const d = dialogueDefinitions['gildong-dialogue-v1'];
const passages = d.work.readings.map(r => r.id || r.passage);
const status = code => e => e.status === code;
// One full path for each student, so each can end its own story.
const pathFrom = (first) => { let actions = [{ action: first }]; while (replayDialogue(actions, undefined, d).state.place !== 'ended') actions = [...actions, { action: dialogueNextIds(actions, d)[0] }]; return actions.map(a => a.action); };

function lesson({ file, writing = true, clock } = {}) {
  let now = Date.now();
  const store = new RoomStore({ file, clock: clock || (() => now) });
  const teacher = createClassroom(store, { episode: d.episode, role: d.role, activityVersion: d.activityVersion, groups: 1, teacherKey: 'ABCD-EFGH-JKMN', ...(writing ? { writingVersion } : {}), requestId: randomUUID() });
  const code = teacher.snapshot.code, protocol = writing ? 6 : 4;
  const students = Array.from({ length: 4 }, (_, i) => joinClassroom(store, code, { group: 1, nickname: '학생' + i, protocol, requestId: randomUUID() }));
  const state = i => store.get(students[i].snapshot.code, students[i].token, protocol);
  const send = (i, type, fields = {}) => { const s = state(i); return store.command(s.code, students[i].token, { protocol, type, requestId: randomUUID(), version: s.version, activityVersion: s.activityVersion, instanceId: s.instanceId, contentDigest: s.contentDigest, round: s.round, beat: s.beat, configEpoch: s.configEpoch, ...fields }); };
  const command = (type, token = teacher.token) => classroomCommand(store, code, token, { type, requestId: randomUUID() });
  const toBranch = () => { for (let i = 0; i < 4; i++) send(i, 'ready', { ready: true }); command('start'); for (let i = 0; i < 4; i++) send(i, 'first', { action: 'g-name' }); for (let i = 0; i < 4; i++) send(i, 'discussion-done'); for (let i = 0; i < 4; i++) send(i, 'final', { action: 'g-name' }); };
  const walk = i => { const path = pathFrom('g-name'); for (let n = 1; n < path.length; n++) send(i, 'dialogue-action', { action: path[n], dialogueRevision: n }); };
  const put = (i, body) => putStudentWriting(store, students[i].snapshot.code, students[i].token, body);
  const body = (i, extra = {}) => ({ requestId: randomUUID(), round: state(i).round, contentDigest: d.digest, expectedRevision: getStudentWriting(store, students[i].snapshot.code, students[i].token).revision, speeches: [{ requestId: state(i).current.dialogue.actions[0].requestId, text: `학생${i}_대사` }], reflections: { [passages[0]]: `학생${i}_감상` }, ...extra });
  return { store, teacher, code, students, state, send, command, toBranch, walk, put, body, time: ms => { now += ms; } };
}

test('malformed, forged and out-of-place submissions are refused and leave nothing behind', () => {
  const f = lesson();
  assert.throws(() => f.put(0, { requestId: randomUUID(), round: f.state(0).round, contentDigest: d.digest, expectedRevision: 0, speeches: [], reflections: {} }), /활동을 시작한 뒤/, 'lobby');
  f.toBranch();
  const b = f.body(0), peerAction = f.state(1).current.dialogue.actions[0].requestId;
  const bad = [
    [{ ...b, speeches: 'x' }, 400], [{ ...b, reflections: [] }, 400], [{ ...b, speeches: [{ requestId: b.speeches[0].requestId, text: 3 }] }, 400],
    [{ ...b, speeches: [{ requestId: b.speeches[0].requestId, text: '   ' }] }, 400], [{ ...b, speeches: [b.speeches[0], b.speeches[0]] }, 400],
    [{ ...b, speeches: [{ requestId: peerAction, text: '친구 행동에 내 말' }] }, 400], [{ ...b, speeches: [{ ...b.speeches[0], extra: 1 }] }, 400],
    [{ ...b, reflections: { 'not-a-passage': '가짜' } }, 400], [{ ...b, reflections: { [passages[0]]: 'ㄱ'.repeat(1001) } }, 400], [{ ...b, reflections: { [passages[0]]: 5 } }, 400],
    [{ ...b, expectedRevision: '0' }, 409], [{ ...b, round: b.round + 1 }, 409], [{ ...b, contentDigest: 'other' }, 409], [{ ...b, participant: 'x' }, 400], [{ ...b, requestId: 'short' }, 400],
  ];
  for (const [value, code] of bad) assert.throws(() => f.put(0, value), status(code), JSON.stringify(value).slice(0, 80));
  assert.throws(() => putStudentWriting(f.store, f.students[0].snapshot.code, 'wrong-token', b), status(401));
  assert.throws(() => getStudentWriting(f.store, f.students[0].snapshot.code, ''), status(401));
  assert.equal(getStudentWriting(f.store, f.students[0].snapshot.code, f.students[0].token).revision, 0);
  assert.equal(getTeacherWriting(f.store, f.code, f.teacher.token).records.length, 0);
  // An old class keeps nothing and answers that it keeps nothing.
  const old = lesson({ writing: false }); old.toBranch();
  assert.throws(() => old.put(0, old.body(0)), status(409));
  assert.equal(classroomInfo(old.store, old.code).writingVersion, undefined);
});

test('the same words under a new request keep the revision; changed words keep the earlier text as history', () => {
  const f = lesson(); f.toBranch();
  const first = f.body(0), r1 = f.put(0, first);
  assert.equal(r1.revision, 1);
  assert.equal(f.put(0, { ...first, requestId: randomUUID(), expectedRevision: 1 }).revision, 1, 'identical words do not count again');
  const changed = { ...first, requestId: randomUUID(), expectedRevision: 1, reflections: { [passages[0]]: '다시 읽고 바꾼 감상' } };
  const r2 = f.put(0, changed);
  assert.equal(r2.revision, 2); assert.equal(r2.record.history.length, 1);
  assert.equal(r2.record.history[0].reflections[0].text, '학생0_감상');
  const record = parseClassWriting(getTeacherWriting(f.store, f.code, f.teacher.token)).records[0];
  assert.equal(record.history[0].reflections[0].text, '학생0_감상');
  assert.equal(record.history[0].reflections[0].title, record.reflections[0].title);
  assert.equal(record.reflections[0].text, '다시 읽고 바꾼 감상');
  // A lost reply to the first request: replaying it answers from the receipt, nothing changes.
  const replay = f.put(0, first);
  assert.equal(replay.acceptedRevision, 1); assert.equal(replay.revision, 2);
  assert.throws(() => f.put(0, { ...first, reflections: { [passages[0]]: '같은 요청 다른 글' } }), status(400));
  // A second device with a stale revision cannot overwrite.
  assert.throws(() => f.put(0, { ...changed, requestId: randomUUID(), expectedRevision: 1, reflections: { [passages[0]]: '옛 화면' } }), status(409));
  for (let n = 0; n < historyLimit + 3; n++) f.put(0, { ...changed, requestId: randomUUID(), expectedRevision: 2 + n, reflections: { [passages[0]]: `고침${n}` } });
  const kept = getTeacherWriting(f.store, f.code, f.teacher.token).records[0];
  assert.equal(kept.history.length, historyLimit); assert.equal(kept.revision, historyLimit + 5);
});

test('reflections wait for the story; empty reflections are recorded as written nothing', () => {
  const f = lesson();
  for (let i = 0; i < 4; i++) f.send(i, 'ready', { ready: true }); f.command('start');
  for (let i = 0; i < 4; i++) f.send(i, 'first', { action: 'g-name' });
  assert.throws(() => f.put(0, { requestId: randomUUID(), round: f.state(0).round, contentDigest: d.digest, expectedRevision: 0, speeches: [], reflections: { [passages[0]]: '먼저 쓴 감상' } }), status(409));
  for (let i = 0; i < 4; i++) f.send(i, 'discussion-done'); for (let i = 0; i < 4; i++) f.send(i, 'final', { action: 'g-name' });
  const r = f.put(0, { ...f.body(0), reflections: { [passages[0]]: '' } });
  assert.equal(r.record.reflections[0].text, '');
});

test('only the current teacher token reads, exports and deletes; deletion waits for close and stays deleted', () => {
  const f = lesson(); f.toBranch(); f.put(0, f.body(0)); f.put(1, f.body(1));
  assert.throws(() => getTeacherWriting(f.store, f.code, f.students[0].token), status(401));
  assert.throws(() => getTeacherWriting(f.store, f.code, ''), status(401));
  const recovered = recoverTeacher(f.store, f.code, { teacherKey: 'ABCD-EFGH-JKMN', requestId: randomUUID() });
  assert.throws(() => getTeacherWriting(f.store, f.code, f.teacher.token), status(401));
  assert.throws(() => deleteTeacherWriting(f.store, f.code, f.teacher.token, { requestId: randomUUID() }), status(401));
  assert.equal(getTeacherWriting(f.store, f.code, recovered.token).records.length, 2);
  assert.throws(() => deleteTeacherWriting(f.store, f.code, recovered.token, { requestId: randomUUID() }), status(409));
  f.command('close', recovered.token);
  // After close a student may still send words kept on the device.
  f.put(2, f.body(2));
  assert.equal(getTeacherWriting(f.store, f.code, recovered.token).records.length, 3);
  deleteTeacherWriting(f.store, f.code, recovered.token, { requestId: randomUUID() });
  assert.deepEqual(deleteTeacherWriting(f.store, f.code, recovered.token, { requestId: randomUUID() }), { deleted: true }, 'deleting again is harmless');
  const after = getTeacherWriting(f.store, f.code, recovered.token);
  assert.equal(after.deleted, true); assert.equal(after.records.length, 0);
  assert.throws(() => f.put(0, f.body(0)), status(410)); assert.throws(() => getStudentWriting(f.store, f.students[0].snapshot.code, f.students[0].token), status(410));
  assert(!JSON.stringify(f.store.classrooms[f.code]).includes('학생0_'), 'no copy of the words stays in the class record');
});

test('peers, the public class info and the teacher snapshot never carry anyone\'s words', () => {
  const f = lesson(); f.toBranch(); f.put(0, f.body(0));
  const outside = [JSON.stringify(classroomInfo(f.store, f.code)), JSON.stringify(getClassroom(f.store, f.code, f.teacher.token)), ...[1, 2, 3].map(i => JSON.stringify(f.state(i))), JSON.stringify(getStudentWriting(f.store, f.students[1].snapshot.code, f.students[1].token))];
  for (const text of outside) assert(!text.includes('학생0_대사') && !text.includes('학생0_감상'));
});

test('retention: thirty days for collecting classes across restart; older classes keep their day', () => {
  const dir = mkdtempSync(join(tmpdir(), 'iyagi-b-review-'));
  try {
    let now = Date.now(); const clock = () => now, file = join(dir, 'rooms.json');
    const f = lesson({ file, clock }), old = createClassroom(f.store, { episode: d.episode, role: d.role, activityVersion: d.activityVersion, groups: 1, requestId: randomUUID() });
    f.toBranch(); f.put(0, f.body(0));
    assert((readFileSync(file, 'utf8')).includes('학생0_감상'));
    now += 25 * 60 * 60 * 1000;
    const restarted = new RoomStore({ file, clock }); restarted.sweep();
    assert.equal(getTeacherWriting(restarted, f.code, f.teacher.token).records.length, 1);
    assert.equal(restarted.classrooms[old.snapshot.code], undefined, 'a class without collection still ends after a day');
    now = f.store.classrooms[f.code].retentionUntil - 1000; restarted.sweep(); assert(restarted.classrooms[f.code]);
    now += 2000; restarted.sweep();
    assert.equal(restarted.classrooms[f.code], undefined); assert(!readFileSync(file, 'utf8').includes('학생0_감상'));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('HTTP: a full legal submission fits the writing limit; other routes keep 16KB; oversize is 413', async () => {
  const f = lesson(), server = createServer({ store: f.store });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const post = (path, value, token) => fetch(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: typeof value === 'string' ? value : JSON.stringify(value) });
  try {
    f.toBranch(); f.walk(0);
    const s = f.state(0), actions = s.current.dialogue.actions;
    // Legal words whose JSON is longest: every line at 100 characters, every reading at 1,000 characters
    // that JSON escapes to six bytes each (pasted control characters). Legal, and over the 16KB command limit.
    const full = { requestId: randomUUID(), round: s.round, contentDigest: d.digest, expectedRevision: 0, speeches: actions.map(a => ({ requestId: a.requestId, text: '😀'.repeat(100) })), reflections: Object.fromEntries(passages.map(p => [p, '\u0001'.repeat(1000)])) };
    const size = Buffer.byteLength(JSON.stringify(full));
    assert(size > 16384 && size < writingBodyLimit, `legal size ${size}`);
    const accepted = await post(`/api/rooms/${s.code}/writing`, full, f.students[0].token);
    assert.equal(accepted.status, 200, await accepted.clone().text());
    assert.equal((await accepted.json()).record.speeches.length, actions.length);
    assert.equal((await post(`/api/rooms/${s.code}/writing`, 'x'.repeat(writingBodyLimit + 1), f.students[0].token)).status, 413);
    assert.equal((await post(`/api/rooms/${s.code}/commands`, { pad: 'x'.repeat(17000) }, f.students[0].token)).status, 413);
    const peek = await fetch(`${base}/api/rooms/${f.students[1].snapshot.code}/writing`, { headers: { Authorization: `Bearer ${f.students[1].token}` } });
    assert(!(await peek.text()).includes('😀'));
  } finally { server.closeAllConnections(); await new Promise(r => server.close(r)); }
});

// The device side, wired to the real store. `drop` makes the next writing POST reach the server and lose its reply.
function device(f, i, storage) {
  const map = storage || new Map(), mem = storage ? storage : { getItem: k => map.has(k) ? map.get(k) : null, setItem: (k, v) => map.set(k, String(v)), removeItem: k => map.delete(k) };
  const room = { busy: false, connected: true, pending: null, error: '', snapshot: null, session: { code: f.students[i].snapshot.code, token: f.students[i].token, protocol: 6 }, drop: 0, offline: false, posts: 0,
    refresh() { this.snapshot = f.state(i); },
    command(type, fields = {}) { this.snapshot = f.send(i, type, fields); return Promise.resolve(true); },
    async request(path, { method = 'GET', body, token } = {}) {
      if (this.offline) throw Error('network');
      const code = path.split('/')[3];
      if (method === 'GET') return getStudentWriting(f.store, code, token);
      this.posts++;
      const value = putStudentWriting(f.store, code, token, structuredClone(body));
      if (this.drop > 0) { this.drop--; throw Error('reply lost'); }
      return value;
    } };
  room.refresh();
  const dialogue = new ClassroomDialogue(room, mem); dialogue.sync();
  return { room, dialogue, storage: mem, sync() { room.refresh(); dialogue.sync(); } };
}

test('client: a lost reply leaves a pending copy; reload resends it once under the same request; no second revision', async () => {
  const f = lesson(); f.toBranch();
  const a = device(f, 0); a.sync();
  // A committed line (the final choice) with words, then a draft that was never sent.
  const final = f.state(0).current.dialogue.actions[0];
  a.dialogue.candidates = [{ requestId: final.requestId, sequence: 0, action: final.action, speech: '확정한_내_대사' }]; a.dialogue.serverKey = null; a.sync();
  a.dialogue.selected = dialogueNextIds([final], d)[0]; a.dialogue.editing = true; a.dialogue.draft = '아직_안보낸_초안';
  a.dialogue.responses = { [passages[0]]: '보낸_감상', 'unknown-topic': '모르는_대목' };
  a.room.drop = 1;
  assert.equal(await a.dialogue.submitWriting(), false);
  assert.match(a.dialogue.writingStatus, /보내지 못했어요/); assert.equal(a.dialogue.writingFailed, true);
  const pending = JSON.parse(a.storage.getItem(classWritingPendingKey))[a.dialogue.recordId];
  assert(pending, 'pending copy kept on the device');
  const server = getTeacherWriting(f.store, f.code, f.teacher.token).records[0];
  assert.equal(server.revision, 1, 'the server did commit');
  assert.deepEqual(server.speeches.map(v => v.text), ['확정한_내_대사']);
  assert(!JSON.stringify(server).includes('아직_안보낸_초안') && !JSON.stringify(server).includes('모르는_대목'), 'drafts and unknown topics stay on the device');
  assert.match(renderClassDialogue(a.dialogue, 'finish'), /data-dialogue="done-unsent"/, 'the student can finish without sending');
  // Reload: a new page on the same storage resends the same request once by itself.
  const b = device(f, 0, a.storage); b.sync();
  const mounted=createClassDialogueStore(b.dialogue);renderClassDialogue(b.dialogue, 'writing'); await new Promise(r => setTimeout(r, 0)); await new Promise(r => setTimeout(r, 0));
  assert.equal(b.room.posts, 1, 'one resend');
  assert.equal(JSON.parse(b.storage.getItem(classWritingPendingKey))[b.dialogue.recordId], undefined, 'pending cleared once the server answered');
  assert.equal(getTeacherWriting(f.store, f.code, f.teacher.token).records[0].revision, 1, 'no second revision');
  assert.match(renderClassDialogue(b.dialogue, 'writing'), /1회 제출/);
  // Offline: the failure is said as such and the pending copy stays for later.
  b.dialogue.responses = { [passages[0]]: '고친_감상' }; b.room.offline = true;
  assert.equal(await b.dialogue.submitWriting(), false); assert.match(b.dialogue.writingStatus, /보내지 못했어요/);
  b.room.offline = false; assert.equal(await b.dialogue.submitWriting(), true);
  assert.equal(getTeacherWriting(f.store, f.code, f.teacher.token).records[0].revision, 2);
  // Deleting the device record also drops any unsent copy.
  b.dialogue.keepPending(b.dialogue.recordId, { code: 'x', round: 1, body: { requestId: 'r' } });
  assert(b.dialogue.forget(b.dialogue.recordId));
  assert.equal(JSON.parse(b.storage.getItem(classWritingPendingKey))[b.dialogue.recordId], undefined);
  assert(JSON.parse(b.storage.getItem(classroomRecordKey)).records.length === 0);mounted.dispose();
});

test('client: a recovered device merges the server lines it does not know and says what the server holds', async () => {
  const f = lesson(); f.toBranch();
  const final = f.state(0).current.dialogue.actions[0];
  f.put(0, { ...f.body(0), speeches: [{ requestId: final.requestId, text: '첫_기기_대사' }] });
  const fresh = device(f, 0); fresh.sync();
  fresh.dialogue.responses = { [passages[1]]: '새_기기_감상' };
  assert.equal(await fresh.dialogue.submitWriting(), true);
  const r = getTeacherWriting(f.store, f.code, f.teacher.token).records[0];
  assert.deepEqual(r.speeches.map(v => v.text), ['첫_기기_대사']);
  assert.deepEqual(r.reflections.map(v => v.text).sort(), ['새_기기_감상', '학생0_감상']);
  // Closed class: the record copy says the server keeps what was sent.
  f.command('close'); fresh.sync(); fresh.dialogue.persist();
  const html = renderClassDialogue(fresh.dialogue, 'view');
  assert.match(html, /선생님께 이미 제출한 글은 서버에 남아요/);
});

const feedbackFor = (f, i = 0, text = '어느 말이 그 생각을 뒷받침하나요?') => {
  const record = getStudentWriting(f.store, f.state(i).code, f.students[i].token).record;
  return { requestId: randomUUID(), round: record.round, participant: record.participant, writingRevision: record.revision, expectedRevision: record.feedback?.revision || 0, text };
};
test('teacher feedback stays private, links to the submitted revision, survives resubmission and exports', () => {
  const f = lesson(); f.toBranch(); f.put(0, f.body(0)); f.put(1, f.body(1));
  const note = feedbackFor(f), send = body => putTeacherFeedback(f.store, f.code, f.teacher.token, body);
  assert.throws(() => putTeacherFeedback(f.store, f.code, f.students[0].token, note), status(401));
  const other = lesson(); assert.throws(() => putTeacherFeedback(f.store, f.code, other.teacher.token, note), status(401));
  const first = send(note); assert.equal(first.feedback.writingRevision, 1); assert.equal(first.feedback.revision, 1);
  assert.deepEqual(send(note), first, 'retry is idempotent');
  assert.throws(() => send({ ...note, text: '같은 요청 다른 글' }), status(400));
  for (const snapshot of [f.state(0), f.state(1), classroomInfo(f.store, f.code), getClassroom(f.store, f.code, f.teacher.token), getStudentWriting(f.store, f.state(1).code, f.students[1].token)]) assert(!JSON.stringify(snapshot).includes(note.text));
  f.put(0, f.body(0, { reflections: { [passages[0]]: '근거를 덧붙인 생각' } }));
  const own = getStudentWriting(f.store, f.state(0).code, f.students[0].token).record;
  assert.equal(own.revision, 2); assert.equal(own.feedback.writingRevision, 1); assert.equal(own.feedback.text, note.text);
  assert.throws(() => send({ ...note, requestId: randomUUID(), expectedRevision: 1 }), status(409), 'old student revision cannot receive a new note');
  const second = feedbackFor(f, 0, '두 번째 의견'); assert.equal(send(second).feedback.revision, 2);
  assert.throws(() => send({ ...second, requestId: randomUUID() }), status(409), 'other teacher tab cannot overwrite');
  assert.equal(getTeacherWriting(f.store, f.code, f.teacher.token).records[0].feedback.text, second.text);
  assert(teacherWritingText(f.store, f.code, f.teacher.token).text.includes('2회째 제출 글에 대한 의견]\n두 번째 의견'));
  const cleared = send(feedbackFor(f, 0, '')); assert.equal(cleared.feedback.text, ''); assert.equal(cleared.feedback.revision, 3);
  assert.equal(getStudentWriting(f.store, f.state(0).code, f.students[0].token).record.revision, 2, 'feedback never changes student words');
});
test('feedback validation, revoked teacher token, restart, deletion and expiration', () => {
  const dir = mkdtempSync(join(tmpdir(), 'iyagi-feedback-')), file = join(dir, 'state.json');
  try {
    const f = lesson({ file }); f.toBranch(); f.put(0, f.body(0)); const note = feedbackFor(f);
    const send = body => putTeacherFeedback(f.store, f.code, f.teacher.token, body);
    for (const patch of [{ text: null }, { text: '가'.repeat(1001) }, { unexpected: 1 }, { participant: [] }, { requestId: 'invalid' }]) assert.throws(() => send({ ...note, ...patch }), status(400));
    for (const patch of [{ writingRevision: '1' }, { expectedRevision: -1 }, { participant: 'missing' }]) assert.throws(() => send({ ...note, ...patch }), status(409));
    send(note);
    const restarted = new RoomStore({ file });
    assert.equal(getStudentWriting(restarted, f.state(0).code, f.students[0].token).record.feedback.text, note.text);
    const recovered = recoverTeacher(f.store, f.code, { teacherKey: 'ABCD-EFGH-JKMN', requestId: randomUUID() });
    assert.throws(() => send(feedbackFor(f)), status(401));
    classroomCommand(f.store, f.code, recovered.token, { type: 'close', requestId: randomUUID() });
    deleteTeacherWriting(f.store, f.code, recovered.token, { requestId: randomUUID() });
    assert(!JSON.stringify(f.store.classrooms[f.code]).includes(note.text));
    assert.throws(() => putTeacherFeedback(f.store, f.code, recovered.token, note), status(410));
    const expired = lesson(); expired.toBranch(); expired.put(0, expired.body(0)); const old = feedbackFor(expired); expired.time(writingRetentionMs + 1);
    assert.throws(() => putTeacherFeedback(expired.store, expired.code, expired.teacher.token, old), status(404));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('feedback endpoint requires teacher authorization, POST and same origin', async () => {
  const f = lesson(); f.toBranch(); f.put(0, f.body(0));
  const server = createServer({ store: f.store }); await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`, url = `${origin}/api/classes/${f.code}/feedback`, note = feedbackFor(f);
  try {
    assert.equal((await fetch(url)).status, 405);
    const post = (token, from = origin, body = note) => fetch(url, { method: 'POST', headers: { Origin: from, 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(body) });
    assert.equal((await post(f.students[0].token)).status, 401);
    assert.equal((await post(f.teacher.token, 'https://other.example')).status, 403);
    assert.equal((await post(f.teacher.token, origin, { ...note, text: '가'.repeat(1001) })).status, 400);
    const response = await post(f.teacher.token); assert.equal(response.status, 200); assert.equal((await response.json()).feedback.text, note.text);
    assert.equal(response.headers.get('cache-control'), 'no-store');
  } finally { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
});

test('a reply keeps the first submission, the exact exchange, and one private response per teacher revision', () => {
  const f = lesson(); f.toBranch(); f.walk(0); f.put(0, f.body(0));
  const {code, round} = f.state(0), [me, peer] = f.students, send = body => putFeedbackResponse(f.store, code, me.token, body);
  const record = getTeacherWriting(f.store,f.code,f.teacher.token).records[0], exchange = record.exchanges.at(-1);
  const question = {...feedbackFor(f), exchangeId: exchange.id};
  const note = putTeacherFeedback(f.store,f.code,f.teacher.token,question).feedback;
  assert.equal(note.exchange.id, exchange.id); assert.equal(note.thought,'학생0_감상');
  assert.equal(getFeedbackNote(f.store,code,peer.token).feedback,null);
  assert(!JSON.stringify(f.state(0)).includes(note.thought));
  const reply = {requestId:randomUUID(),round,feedbackRevision:note.revision,quote:exchange.lines.at(-1).text.split(' ')[0],text:'다시 읽고 남긴 생각',keep:false};
  assert.throws(() => send({...reply,quote:'이 장면에 없었던 구절'}),status(400));
  assert.throws(() => putFeedbackResponse(f.store,code,peer.token,reply),status(409));
  f.command('close');
  assert.deepEqual(send(reply),send(reply));
  assert.throws(() => send({...reply,text:'같은 요청의 다른 응답'}),status(409));
  assert.throws(() => send({...reply,requestId:randomUUID()}),status(409));
  const second = putTeacherFeedback(f.store,f.code,f.teacher.token,{...feedbackFor(f,0,'다른 질문'),exchangeId:record.exchanges[0].id});
  assert.equal(second.feedback.responses[0].question,question.text);
  assert.throws(() => send({...reply,requestId:randomUUID(),feedbackRevision:note.revision}),status(409));
  const keep = {...reply,requestId:randomUUID(),feedbackRevision:second.feedback.revision,keep:true,text:'',quote:''};
  send(keep);
  const saved = getStudentWriting(f.store,code,me.token).record;
  assert.equal(saved.reflections[0].text,'학생0_감상'); assert.equal(saved.revision,1);
  assert.equal(saved.feedback.responses.length,2);
  assert(teacherWritingText(f.store,f.code,f.teacher.token).text.includes(reply.text));
  assert(!JSON.stringify(f.state(1)).includes(reply.text));
  putTeacherFeedback(f.store,f.code,f.teacher.token,feedbackFor(f,0,''));
  const retained = getFeedbackNote(f.store,code,me.token).feedback;
  assert.equal(retained.text,''); assert.equal(retained.responses.at(-1).question,'');
  assert.equal(retained.responses[0].text,reply.text); assert(retained.responses.at(-1).keep);
  assert(f.state(0).teacherFeedback.answered); assert.equal(f.state(1).teacherFeedback,null);
  deleteTeacherWriting(f.store,f.code,f.teacher.token,{requestId:randomUUID()});
  assert.throws(() => send(keep),status(410)); assert.throws(() => getFeedbackNote(f.store,code,me.token),status(410));
});

test('a closed lesson can recover only a disconnected student with a saved reply and stays closed', () => {
  const f = lesson(); f.toBranch(); f.put(0,f.body(0)); f.put(1,f.body(1));
  const roomCode = f.students[0].snapshot.code, id = f.students[0].snapshot.me;
  const note = putTeacherFeedback(f.store,f.code,f.teacher.token,feedbackFor(f)).feedback;
  const recover = player => classroomCommand(f.store,f.code,f.teacher.token,{type:'recover',group:1,player,requestId:randomUUID()});
  const join = key => f.store.join(roomCode,{protocol:9,recoveryCode:key,requestId:randomUUID()});
  f.command('close');
  assert.throws(() => recover(id),status(409));
  f.time(25*60*60*1000);
  assert.throws(() => recover(f.students[1].snapshot.me),status(409));
  const first = recover(id).recovery; f.time(5*60*1000+1);
  assert.throws(() => join(first.code));
  const restored = join(recover(id).recovery.code);
  assert.equal(restored.snapshot.me,id); assert.equal(restored.snapshot.phase,'closed'); assert(f.store.classrooms[f.code].closed);
  assert.equal(getFeedbackNote(f.store,roomCode,restored.token).feedback.text,note.text);
  assert.throws(() => getFeedbackNote(f.store,roomCode,f.students[0].token));
  assert.throws(() => f.command('resume'),status(409));
  assert.deepEqual(putFeedbackResponse(f.store,roomCode,restored.token,{requestId:randomUUID(),round:restored.snapshot.round,feedbackRevision:note.revision,keep:true,text:'',quote:''}),{saved:true});
  f.time(60000);
  const last = recover(id).recovery;
  deleteTeacherWriting(f.store,f.code,f.teacher.token,{requestId:randomUUID()});
  assert.throws(() => join(last.code));
});

test('teacher observation marks follow each submitted revision, recovery, deletion and expiry', () => {
  const f=lesson(); f.toBranch();
  const initial=f.body(0); f.put(0,initial);
  const pupil=f.students[0], round=f.state(0).round, participant=f.state(0).me;
  const set=(index,checked,revision=1,token=f.teacher.token)=>putWritingObservation(f.store,f.code,token,{round,participant,writingRevision:revision,index,checked});
  assert.throws(()=>set(0,true,1,pupil.token),status(401));
  assert.deepEqual(set(0,true),{observationMask:1});
  assert.deepEqual(set(1,true),{observationMask:3});
  assert.deepEqual(set(0,true),{observationMask:3});
  assert.deepEqual(set(0,false),{observationMask:2});
  assert.throws(()=>set(4,true),status(400));
  f.put(0,{...initial,expectedRevision:1,requestId:randomUUID(),reflections:{[passages[0]]:'다시 읽고 든 생각'}});
  assert.throws(()=>set(2,true),status(409));
  assert.deepEqual(set(3,true,2),{observationMask:8});
  const recovered=recoverTeacher(f.store,f.code,{teacherKey:'ABCD-EFGH-JKMN',requestId:randomUUID()});
  const record=getTeacherWriting(f.store,f.code,recovered.token).records[0];
  assert.equal(record.observationMask,8);
  assert.deepEqual(record.earlierObservations,[{revision:1,mask:2}]);
  const reopened = decodePartition(JSON.parse(JSON.stringify(encodePartition(f.store))));
  assert.deepEqual(getTeacherWriting(reopened,f.code,recovered.token).records[0],record);
  assert.throws(()=>set(0,true,2),status(401));
  for(const studentView of [getStudentWriting(f.store,pupil.snapshot.code,pupil.token),f.state(0),classroomInfo(f.store,f.code)]) {
    assert.doesNotMatch(JSON.stringify(studentView),/observationMask|earlierObservations|"observations"/);
  }
  f.command('close',recovered.token);
  deleteTeacherWriting(f.store,f.code,recovered.token,{requestId:randomUUID()});
  assert.deepEqual(f.store.classrooms[f.code].observations,{});
  assert.throws(()=>set(0,true,2,recovered.token),status(410));
  f.store.clock=()=>f.store.classrooms[f.code].retentionUntil+1;
  assert.throws(()=>getTeacherWriting(f.store,f.code,recovered.token),status(404));
});
