import {renderClassDialogue} from './render-class-dialogue.mjs';
// Phase B follow-up (2026-11-07, actual Claude Opus 5.5).
// 1. An empty reflection box on a new device never clears what the server holds; a box the student emptied does,
//    with a notice first and the earlier text kept in the submission history.
// 2. The teacher's readable TXT copy: server edition text, real replies, history and participation; teacher only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { RoomStore } from '../server/room-store.js';
import { createClassroom, joinClassroom, classroomCommand, recoverTeacher } from '../server/classroom-store.js';
import { putStudentWriting, getStudentWriting, getTeacherWriting, deleteTeacherWriting, teacherWritingText, writingVersion } from '../server/class-writing-store.js';
import { createServer } from '../server.js';
import { dialogueDefinitions } from '../dist/dialogue-activity.js';
import { getEpisode } from '../dist/episode-registry.js';
import { ClassroomDialogue, classroomRecordKey } from '../dist/classroom-dialogue.js';

const d = dialogueDefinitions['gildong-dialogue-v1'];
const passages = d.work.readings.map(r => r.id || r.passage);
const original = id => { const r = d.work.readings.find(x => (x.id || x.passage) === id); return { ...getEpisode(d.work.episode).passages.find(p => p.id === r.passage), ...r }; };
const status = code => e => e.status === code;
// Passages run over several lines; every line of the edition text must be in the copy.
const holds = (text, block) => block.split('\n').filter(line => line.trim()).every(line => text.includes(line));

function lesson({ writing = true } = {}) {
  let now = Date.now(); const store = new RoomStore({ clock: () => now });
  const teacher = createClassroom(store, { episode: d.episode, role: d.role, activityVersion: d.activityVersion, groups: 2, teacherKey: 'ABCD-EFGH-JKMN', ...(writing ? { writingVersion } : {}), requestId: randomUUID() });
  const code = teacher.snapshot.code, protocol = writing ? 6 : 4;
  const students = Array.from({ length: 8 }, (_, i) => joinClassroom(store, code, { group: Math.floor(i / 4) + 1, nickname: '학생' + i, protocol, requestId: randomUUID() }));
  const state = i => store.get(students[i].snapshot.code, students[i].token, protocol);
  const send = (i, type, fields = {}) => { const s = state(i); return store.command(s.code, students[i].token, { protocol, type, requestId: randomUUID(), version: s.version, activityVersion: s.activityVersion, instanceId: s.instanceId, contentDigest: s.contentDigest, round: s.round, beat: s.beat, configEpoch: s.configEpoch, ...fields }); };
  const command = (type, token = teacher.token) => classroomCommand(store, code, token, { type, requestId: randomUUID() });
  const toBranch = (from = 0) => { for (let i = from; i < from + 4; i++) send(i, 'ready', { ready: true }); command('start'); for (let i = from; i < from + 4; i++) send(i, 'first', { action: 'g-name' }); for (let i = from; i < from + 4; i++) send(i, 'discussion-done'); for (let i = from; i < from + 4; i++) send(i, 'final', { action: 'g-hard' }); };
  return { store, teacher, code, students, state, send, command, toBranch, time: ms => { now += ms; } };
}
function device(f, i, storage) {
  const map = new Map(), mem = storage || { getItem: k => map.has(k) ? map.get(k) : null, setItem: (k, v) => map.set(k, String(v)), removeItem: k => map.delete(k) };
  const room = { busy: false, connected: true, pending: null, error: '', snapshot: null, offline: false, session: { code: f.students[i].snapshot.code, token: f.students[i].token, protocol: 6 },
    refresh() { this.snapshot = f.state(i); }, command(type, fields = {}) { this.snapshot = f.send(i, type, fields); return Promise.resolve(true); },
    async request(path, { method = 'GET', body, token } = {}) { if (this.offline) throw Error('network'); const code = path.split('/')[3]; return method === 'GET' ? getStudentWriting(f.store, code, token) : putStudentWriting(f.store, code, token, structuredClone(body)); } };
  room.refresh(); const dialogue = new ClassroomDialogue(room, mem); dialogue.sync();
  return { room, dialogue, storage: mem, sync() { room.refresh(); dialogue.sync(); } };
}
const server = f => getTeacherWriting(f.store, f.code, f.teacher.token).records.find(r => r.nickname === '학생0');

test('a new device with an empty box keeps the server reflection, shows it, and only a box the student emptied clears it', async () => {
  const f = lesson(); f.toBranch();
  const a = device(f, 0); a.dialogue.responses = { [passages[0]]: '첫_기기_감상', [passages[1]]: '둘째_대목_감상' };
  assert.equal(await a.dialogue.submitWriting(), true);
  // New device: an untouched box (even an empty string left by the page) is not a decision to clear.
  const b = device(f, 0); b.dialogue.responses = { [passages[0]]: '' };
  assert.equal(await b.dialogue.submitWriting(), true);
  assert.equal(server(f).reflections.find(r => r.passage === passages[0]).text, '첫_기기_감상', 'nothing cleared silently');
  assert.equal(server(f).revision, 1, 'no new revision for unchanged words');
  // The box now shows the server words, so what the student sees is what the teacher has.
  assert.equal(b.dialogue.responses[passages[0]], '첫_기기_감상');
  assert.equal(b.dialogue.clearedOnServer().length, 0);
  // The student empties one box on purpose: a notice first, then the clear, with the earlier words kept.
  b.dialogue.touched.add(passages[0]); b.dialogue.responses[passages[0]] = '';
  b.dialogue.room.snapshot = { ...b.dialogue.room.snapshot, stage: 'branch' };
  assert.match(renderClassDialogue(b.dialogue, 'writing'), /data-writing-cleared/);
  assert.match(renderClassDialogue(b.dialogue, 'writing'), /달밤에 나눈 말/);
  b.dialogue.persist();
  // Reload before sending: the decision and the empty box survive; the server text is not poured back in.
  const c = device(f, 0, b.storage); await c.dialogue.loadWriting();
  assert.equal(c.dialogue.responses[passages[0]], ''); assert(c.dialogue.touched.has(passages[0]));
  // Offline before anything left the device: the failure is said, the box and the decision stay.
  c.room.offline = true; assert.equal(await c.dialogue.submitWriting(), false);
  assert.match(c.dialogue.writingStatus, /보내지 못했어요/); assert.equal(c.dialogue.responses[passages[0]], ''); assert(c.dialogue.touched.has(passages[0]));
  assert.equal(server(f).reflections.find(r => r.passage === passages[0]).text, '첫_기기_감상');
  c.room.offline = false; assert.equal(await c.dialogue.submitWriting(), true);
  const after = server(f);
  assert.equal(after.reflections.find(r => r.passage === passages[0]).text, '');
  assert.equal(after.reflections.find(r => r.passage === passages[1]).text, '둘째_대목_감상', 'the untouched second passage is kept');
  assert.equal(after.history.at(-1).reflections.find(r => r.passage === passages[0]).text, '첫_기기_감상', 'earlier words stay in history');
  assert.match(c.dialogue.writingStatus, /2회 제출/);
});

test('an older device record without the edit list counts written text as its own and keeps it', () => {
  const f = lesson(); f.toBranch();
  const a = device(f, 0); a.dialogue.responses = { [passages[0]]: '예전_기록_감상' }; a.dialogue.persist();
  const raw = JSON.parse(a.storage.getItem(classroomRecordKey)); delete raw.records[0].ui.touched; a.storage.setItem(classroomRecordKey, JSON.stringify(raw));
  const b = device(f, 0, a.storage);
  assert(b.dialogue.touched.has(passages[0]));
  assert.equal(b.dialogue.writingBody(f.state(0)).reflections[passages[0]], '예전_기록_감상');
});

test('readable TXT: edition passages from the server, real replies, labels, history and participation; teacher only', () => {
  const f = lesson(); f.toBranch(); f.toBranch(4);
  const s = f.state(0), final = s.current.dialogue.actions[0];
  putStudentWriting(f.store, s.code, f.students[0].token, { requestId: randomUUID(), round: s.round, contentDigest: d.digest, expectedRevision: 0, speeches: [{ requestId: final.requestId, text: '직접_쓴_<말>' }], reflections: { [passages[0]]: '처음_감상' } });
  putStudentWriting(f.store, s.code, f.students[0].token, { requestId: randomUUID(), round: s.round, contentDigest: d.digest, expectedRevision: 1, speeches: [{ requestId: final.requestId, text: '직접_쓴_<말>' }], reflections: { [passages[0]]: '고친_감상' } });
  const s4 = f.state(4);
  putStudentWriting(f.store, s4.code, f.students[4].token, { requestId: randomUUID(), round: s4.round, contentDigest: d.digest, expectedRevision: 0, speeches: [], reflections: { [passages[1]]: '' } });
  const { text, filename } = teacherWritingText(f.store, f.code, f.teacher.token);
  assert.equal(filename, `수업-${f.code}-학생글.txt`);
  for (const id of passages) assert(holds(text, original(id).reading), `edition text for ${id}`);
  assert(text.includes('직접 쓴 말: 직접_쓴_<말>'));
  const reply = getTeacherWriting(f.store, f.code, f.teacher.token).records.find(r => r.nickname === '학생0').speeches[0];
  assert(text.includes(`고른 뜻: ${reply.meaning}`));
  assert(text.includes(`들은 대답 · ${d.work.speakers[reply.speaker]}`) && text.includes(reply.response));
  assert(/원작 사건을 바탕으로 한 각색|원작에 없는 새 전개|원작 대사·서술의 현대어 옮김|체험을 위해 새로 만든 대답/.test(text));
  assert(text.includes('감상: 고친_감상') && text.includes('[앞서 제출한 글 · 고친 과정]') && text.includes('달밤에 나눈 말: 처음_감상'));
  assert(text.includes('1모둠 · 학생0') && text.includes('2모둠 · 학생4') && text.includes('비워서 제출함') && text.includes('제출하지 않음'));
  assert(text.includes('처음 고른 행동:') && text.includes('다시 고른 행동:') && text.includes('제출 2회'));
  assert(text.includes('점수나 문학 성취 판정이 아니에요'));
  assert(!/점수:|등급|성취도|\d+점/.test(text.replace('점수나 문학 성취 판정이 아니에요', '')), 'no score of any kind');
  // Only the current teacher token; not students, not a retired token, not another class, not an old class.
  assert.throws(() => teacherWritingText(f.store, f.code, f.students[0].token), status(401));
  assert.throws(() => teacherWritingText(f.store, f.code, ''), status(401));
  const recovered = recoverTeacher(f.store, f.code, { teacherKey: 'ABCD-EFGH-JKMN', requestId: randomUUID() });
  assert.throws(() => teacherWritingText(f.store, f.code, f.teacher.token), status(401));
  const other = lesson(); assert.throws(() => teacherWritingText(f.store, other.code, recovered.token), status(404));
  assert.throws(() => teacherWritingText(other.store, other.code, recovered.token), status(401));
  const old = lesson({ writing: false }); assert.throws(() => teacherWritingText(old.store, old.code, old.teacher.token), status(409));
  // After delete: no student words remain in the copy.
  f.command('close', recovered.token); deleteTeacherWriting(f.store, f.code, recovered.token, { requestId: randomUUID() });
  const gone = teacherWritingText(f.store, f.code, recovered.token).text;
  assert(gone.includes('선생님이 지웠어요') && !gone.includes('고친_감상') && !gone.includes('직접_쓴'));
});

test('readable TXT over HTTP: GET with the teacher token only; other methods refused', async () => {
  const f = lesson(); f.toBranch();
  const s = f.state(0);
  putStudentWriting(f.store, s.code, f.students[0].token, { requestId: randomUUID(), round: s.round, contentDigest: d.digest, expectedRevision: 0, speeches: [], reflections: { [passages[0]]: 'HTTP_감상' } });
  const http = createServer({ store: f.store }); await new Promise(r => http.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${http.address().port}/api/classes/${f.code}/writing/text`;
  try {
    const ok = await fetch(base, { headers: { Authorization: `Bearer ${f.teacher.token}` } });
    assert.equal(ok.status, 200); const value = await ok.json(); assert(value.text.includes('HTTP_감상') && holds(value.text, original(passages[0]).reading));
    assert.equal((await fetch(base, { headers: { Authorization: `Bearer ${f.students[0].token}` } })).status, 401);
    assert.equal((await fetch(base)).status, 401);
    assert.equal((await fetch(base, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${f.teacher.token}` }, body: '{}' })).status, 405);
  } finally { http.closeAllConnections(); await new Promise(r => http.close(r)); }
});
