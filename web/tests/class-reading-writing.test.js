import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { RoomStore } from '../server/room-store.js';
import { createClassroom, joinClassroom, classroomCommand, classroomInfo, getClassroom, recoverTeacher } from '../server/classroom-store.js';
import { putTeacherFeedback, putStudentWriting, getStudentWriting, getTeacherWriting, teacherWritingText, deleteTeacherWriting } from '../server/class-writing-store.js';
import { readingWritingVersion } from '../dist/class-writing-policy.js';
import { readingWritingDefinition } from '../server/class-reading-writing.js';
import { episodes } from '../dist/episode-registry.js';
import { dialogueForRole, rosterVersion } from '../dist/dialogue-activity.js';
import { choiceScene } from '../dist/discussion-engine.js';
import { readingActivity } from '../dist/reading-activity.js';
import { legacyShortCases } from './legacy-short-cases.mjs';

const cases = legacyShortCases.map(([e, r]) => ({ episode: e.id, role: r.id }));
const deep = { episode: 'happy-prince-v1', role: 'prince-swallow', activityVersion: readingActivity };
const status = code => e => e.status === code;
function fixture(input, options = {}) {
  const store = new RoomStore(options), teacher = createClassroom(store, { ...input, writingVersion: readingWritingVersion, rosterVersion, groups: 1, teacherKey: 'ABCD-EFGH-JKMN', requestId: randomUUID() });
  const code = teacher.snapshot.code;
  const students = Array.from({ length: 4 }, (_, i) => joinClassroom(store, code, { group: 1, nickname: `학생${i}`, protocol: 8, requestId: randomUUID() }));
  const state = i => store.get(students[i].snapshot.code, students[i].token, 8);
  const send = (i, type, fields = {}) => { const s = state(i); return store.command(s.code, students[i].token, { protocol: 8, type, requestId: randomUUID(), activityVersion: s.activityVersion, instanceId: s.instanceId, contentDigest: s.contentDigest, round: s.round, beat: s.beat, configEpoch: s.configEpoch, version: s.version, ...fields }); };
  const command = (type, fields = {}) => classroomCommand(store, code, teacher.token, { type, requestId: randomUUID(), ...fields });
  const body = (reflections = {}, i = 0) => ({ requestId: randomUUID(), round: state(i).round, contentDigest: state(i).contentDigest, expectedRevision: getStudentWriting(store, state(i).code, students[i].token).revision, speeches: [], reflections });
  const put = (b, i = 0) => putStudentWriting(store, state(i).code, students[i].token, b);
  const begin = () => { for (let i = 0; i < 4; i++) send(i, 'ready', { ready: true }); command('start'); };
  const act = (i, action, fields = {}) => send(i, 'reading-action', { action, readingRevision: state(i).current.reader.revision, capacity: 320, ...fields });
  const at = (i, target) => { for (let n = 0; n < 100; n++) { if (state(i).current.reader.position === target) return; act(i, 'next'); } throw Error(target); };
  const shortBranch = () => { begin(); const action = choiceScene(input.episode, input.role).choices[0].id; for (let i = 0; i < 4; i++) send(i, 'first', { action }); for (let i = 0; i < 4; i++) send(i, 'discussion-done'); send(0, 'open-final'); for (let i = 0; i < 4; i++) send(i, 'final', { action }); };
  const deepDiscuss = () => { begin(); for (let i = 0; i < 4; i++) { at(i, 'd1'); act(i, 'commit', { value: 'a' }); at(i, 'd2-first'); act(i, 'commit', { value: 'take' }); } };
  const deepOriginal = () => {
    for (let i = 0; i < 4; i++) act(i, 'next'); command('reading-advance', { group: 1 });
    for (let i = 0; i < 4; i++) { act(i, 'commit', { value: 'take' }); for (let n = 0; n < 30 && !state(i).current.acknowledged.read; n++) act(i, 'next'); }
    for (let i = 0; i < 4; i++) { for (let n = 0; n < 30; n++) { try { act(i, 'compare-done'); break; } catch { act(i, 'compare-next'); } } }
    command('reading-advance', { group: 1 }); at(0, 'reflection'); act(0, 'question', { value: 'change' });
  };
  return { store, teacher, code, students, state, send, command, body, put, begin, act, at, shortBranch, deepDiscuss, deepOriginal };
}

assert.equal(cases.length, 8);
for (const input of cases) test(`short collection: ${input.episode}/${input.role}, canonical sources, private ownership, TXT`, () => {
  const f = fixture(input), definition = readingWritingDefinition(f.state(0));
  assert.equal(classroomInfo(f.store, f.code).writingVersion, readingWritingVersion);
  assert.equal(f.state(0).protocol, 8);
  assert.throws(() => f.store.get(f.state(0).code, f.students[0].token, 7), status(409));
  assert.throws(() => f.put(f.body({})), status(409));
  f.shortBranch();
  const p = definition.episode.passages.find(p => !p.readingOnly), text = '<b>학생0_내_감상</b>';
  const b = f.body({ [p.id]: { text, interpretation: p.interpretations[0] } }), value = f.put(b);
  assert.equal(value.revision, 1); assert.equal(f.put(b).revision, 1);
  assert.equal(value.record.reflections[0].source.text, p.reading);
  assert.equal(value.record.reflections[0].interpretation, p.interpretations[0]);
  assert.equal(value.record.speeches.length, 0);
  assert.equal(f.put(f.body({ [p.id]: { text, interpretation: p.interpretations[0] } })).revision, 1);
  assert.equal(getStudentWriting(f.store, f.state(1).code, f.students[1].token).record, null);
  for (const snapshot of [f.state(1), classroomInfo(f.store, f.code), getClassroom(f.store, f.code, f.teacher.token)]) assert(!JSON.stringify(snapshot).includes(text));
  assert.throws(() => getTeacherWriting(f.store, f.code, f.students[0].token), status(401));
  assert.equal(getTeacherWriting(f.store, f.code, f.teacher.token).version, readingWritingVersion);
  const exported = teacherWritingText(f.store, f.code, f.teacher.token).text;
  assert(exported.includes(text)); assert(exported.includes(p.reading)); assert(exported.includes(`원작 대목 · ${p.readingLabel}`)); assert(!exported.includes('현대어로 옮김'));
  const record = value.record;
  putTeacherFeedback(f.store, f.code, f.teacher.token, { requestId: randomUUID(), round: record.round, participant: record.participant, writingRevision: record.revision, expectedRevision: 0, text: '작품에서 다시 살펴볼 말은?' });
  assert.equal(getStudentWriting(f.store, f.state(0).code, f.students[0].token).record.feedback.text, '작품에서 다시 살펴볼 말은?');
  assert(teacherWritingText(f.store, f.code, f.teacher.token).text.includes('작품에서 다시 살펴볼 말은?'));
});

test('short: unknown source, forged interpretation, fake speech, oversized text, wrong edition and stale revision rejected; explicit clear keeps history', () => {
  const f = fixture(cases[0]); f.shortBranch();
  const p = readingWritingDefinition(f.state(0)).episode.passages.find(p => !p.readingOnly);
  for (const refs of [{ fake: { text: '위조' } }, { [p.id]: { text: '위조', source: '가짜' } }, { [p.id]: { text: '', interpretation: '미등록 해석' } }, { [p.id]: { text: '가'.repeat(2001) } }]) assert.throws(() => f.put(f.body(refs)), status(400));
  assert.throws(() => f.put({ ...f.body(), speeches: [{ requestId: randomUUID(), text: '없는 대사' }] }), status(400));
  assert.throws(() => f.put({ ...f.body(), contentDigest: 'wrong' }), status(409));
  const b = f.body({ [p.id]: { text: '첫 생각' } }); f.put(b);
  assert.throws(() => f.put({ ...b, reflections: { [p.id]: { text: '변경' } } }), status(400));
  assert.throws(() => f.put({ ...b, requestId: randomUUID() }), status(409));
  const clear = f.put(f.body({ [p.id]: { text: '' } })).record;
  assert.equal(clear.reflections[0].text, ''); assert.equal(clear.history[0].reflections[0].text, '첫 생각');
  assert.equal(clear.history[0].reflections[0].source.text, p.reading);
});

test('deep: sources reconstructed by offsets with source/summary/fiction labels; only the chosen branch; later canonical choices refresh even with unchanged writing', () => {
  const f = fixture(deep); f.deepDiscuss();
  const data = readingWritingDefinition(f.state(0)).data, page = data.pages.find(p => p.id === 'a1');
  const ref = { decision: { text: '판단할 때 쓴 생각', anchor: { page: 'a1', start: 0, end: 20 } } };
  const first = f.put(f.body(ref)).record;
  assert.equal(first.readingChoices.first, 'a'); assert.equal(first.readingChoices.final, null);
  assert.equal(first.reflections[0].source.blocks[0].text, page.blocks[0].text.slice(0, 20));
  assert.equal(first.reflections[0].source.blocks[0].kind, 'source-based-fiction');
  assert.throws(() => f.put(f.body({ decision: { text: '위조', anchor: { page: 'b1', start: 0, end: 20 } } })), status(400));
  assert.throws(() => f.put(f.body({ decision: { text: '미개방 원작', anchor: { page: 'o01', start: 0, end: 10 } } })), status(400));
  assert.throws(() => f.put(f.body({ 'reflection:change': { text: '너무 이름' } })), status(409));
  f.deepOriginal();
  const sameWords = f.put(f.body(ref)).record;
  assert.equal(sameWords.revision, 2); assert.equal(sameWords.readingChoices.final, 'take');
  const p = data.pages.find(p => p.id === 'o02'), length = p.blocks.reduce((n, b) => n + b.text.length, 0);
  const r = f.put(f.body({ 'reflection:change': { text: '원작 제비를 읽고 남긴 생각', anchor: { page: 'o02', start: 0, end: length } } })).record;
  const change = r.reflections.find(x => x.passage === 'reflection:change');
  assert.deepEqual(change.source.blocks.map(b => b.kind), p.blocks.map(b => b.kind));
  assert(change.title.includes('무엇을 잃고'));
  // The decision written earlier stays: this request named only the reflection.
  assert.equal(r.reflections.find(x => x.passage === 'decision').text, '판단할 때 쓴 생각');
  const exported = teacherWritingText(f.store, f.code, f.teacher.token).text;
  assert(exported.includes('첫 부탁:')); assert(exported.includes('원작 제비를 읽고 남긴 생각')); assert(exported.includes(p.blocks[1].text));
  assert(!JSON.stringify(f.state(1)).includes('원작 제비를 읽고 남긴 생각'));
});

test('deep: cannot forge source text/labels/offsets, unknown prompt or excessive memo', () => {
  const f = fixture(deep); f.deepDiscuss();
  for (const value of [
    { text: '가'.repeat(501) }, { text: 't', anchor: { page: 'r02', start: -1, end: 20 } },
    { text: 't', anchor: { page: 'r02', start: 0, end: 100000 } },
    { text: 't', anchor: { page: 'r02', start: 0, end: 20, text: '가짜 원문' } },
    { text: 't', anchor: { page: 'r02', start: 0, end: 0 } },
  ]) assert.throws(() => f.put(f.body({ decision: value })), status(400));
  assert.throws(() => f.put(f.body({ secretMemo: { text: '개인 메모' } })), status(400));
});

test('disk failure, restart, teacher recovery, close/delete, old versions and retention preserve their boundaries', () => {
  const dir = mkdtempSync(join(tmpdir(), 'iyagi-reading-writing-')); let now = Date.now();
  try {
    const file = join(dir, 'rooms.json'), f = fixture(cases[1], { file, clock: () => now }); f.shortBranch();
    const p = readingWritingDefinition(f.state(0)).episode.passages.find(p => !p.readingOnly), body = f.body({ [p.id]: { text: '저장하는_감상' } });
    const persist = f.store.persist; f.store.persist = () => { throw Error('disk full'); };
    assert.throws(() => f.put(body), /disk full/); assert.equal(getStudentWriting(f.store, f.state(0).code, f.students[0].token).revision, 0);
    f.store.persist = persist; f.put(body);
    assert(readFileSync(file, 'utf8').includes('저장하는_감상'));
    const reopened = new RoomStore({ file, clock: () => now }); assert.equal(getTeacherWriting(reopened, f.code, f.teacher.token).records.length, 1);
    const recovered = recoverTeacher(f.store, f.code, { teacherKey: 'ABCD-EFGH-JKMN', requestId: randomUUID() });
    assert.throws(() => teacherWritingText(f.store, f.code, f.teacher.token), status(401));
    assert.equal(getTeacherWriting(f.store, f.code, recovered.token).records.length, 1);
    assert.throws(() => deleteTeacherWriting(f.store, f.code, recovered.token, { requestId: randomUUID() }), status(409));
    classroomCommand(f.store, f.code, recovered.token, { type: 'close', requestId: randomUUID() });
    deleteTeacherWriting(f.store, f.code, recovered.token, { requestId: randomUUID() });
    assert(!readFileSync(file, 'utf8').includes('저장하는_감상'));
    assert.throws(() => f.put(body), status(410)); assert.equal(getTeacherWriting(f.store, f.code, recovered.token).records.length, 0);
    const old = createClassroom(f.store, { ...cases[0], groups: 1, requestId: randomUUID() });
    assert(!old.snapshot.writingVersion); assert.throws(() => getTeacherWriting(f.store, old.snapshot.code, old.token), status(409));
    now += 31 * 24 * 3600000; f.store.sweep(); assert(!f.store.classrooms[f.code]);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
