// Claude review of class-reading-writing-v1 boundaries. In-memory RoomStore only; no HTTP server, no real data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { RoomStore } from '../server/room-store.js';
import { createClassroom, joinClassroom, classroomCommand } from '../server/classroom-store.js';
import { putStudentWriting, getStudentWriting, teacherWritingText } from '../server/class-writing-store.js';
import { readingWritingVersion } from '../dist/class-writing-policy.js';
import { readingWritingDefinition } from '../server/class-reading-writing.js';
import { rosterVersion } from '../dist/dialogue-activity.js';
import { choiceScene } from '../dist/discussion-engine.js';

const status = code => e => e.status === code;
function shortClass(episode, role) {
  const store = new RoomStore(), teacher = createClassroom(store, { episode, role, writingVersion: readingWritingVersion, rosterVersion, groups: 1, teacherKey: 'ABCD-EFGH-JKMN', requestId: randomUUID() });
  const code = teacher.snapshot.code;
  const students = Array.from({ length: 4 }, (_, i) => joinClassroom(store, code, { group: 1, nickname: `학생${i}`, protocol: 8, requestId: randomUUID() }));
  const state = i => store.get(students[i].snapshot.code, students[i].token, 8);
  const send = (i, type, fields = {}, protocol = 8) => { const s = state(i); return store.command(s.code, students[i].token, { protocol, type, requestId: randomUUID(), activityVersion: s.activityVersion, instanceId: s.instanceId, contentDigest: s.contentDigest, round: s.round, beat: s.beat, configEpoch: s.configEpoch, version: s.version, ...fields }); };
  const body = (reflections, i = 0, requestId = randomUUID()) => ({ requestId, round: state(i).round, contentDigest: state(i).contentDigest, expectedRevision: getStudentWriting(store, state(i).code, students[i].token).revision, speeches: [], reflections });
  const put = (b, i = 0) => putStudentWriting(store, state(i).code, students[i].token, b);
  const toBranch = () => {
    for (let i = 0; i < 4; i++) send(i, 'ready', { ready: true });
    classroomCommand(store, code, teacher.token, { type: 'start', requestId: randomUUID() });
    const action = choiceScene(episode, role).choices[0].id;
    for (let i = 0; i < 4; i++) send(i, 'first', { action });
    for (let i = 0; i < 4; i++) send(i, 'discussion-done');
    send(0, 'open-final');
    for (let i = 0; i < 4; i++) send(i, 'final', { action });
  };
  return { store, teacher, code, students, state, send, body, put, toBranch };
}

test('short: a submission naming one passage keeps the passages it did not name; an explicit empty text clears', () => {
  const f = shortClass('honggildong-v3', 'brother'); f.toBranch();
  const [a, b] = readingWritingDefinition(f.state(0)).episode.passages.filter(p => !p.readingOnly);
  f.put(f.body({ [a.id]: { text: 'A_첫_감상' } }));
  const second = f.put(f.body({ [b.id]: { text: 'B_다른_기기' } }));
  const texts = Object.fromEntries(second.record.reflections.map(r => [r.passage, r.text]));
  assert.deepEqual(texts, { [a.id]: 'A_첫_감상', [b.id]: 'B_다른_기기' });
  const cleared = f.put(f.body({ [a.id]: { text: '' } }));
  assert.equal(cleared.record.reflections.find(r => r.passage === a.id).text, '');
  assert.equal(cleared.record.reflections.find(r => r.passage === b.id).text, 'B_다른_기기');
  assert(cleared.record.history.some(h => h.reflections.some(r => r.text === 'A_첫_감상')));
  // Nothing named at all changes nothing: same revision, no new history entry.
  const empty = f.put(f.body({}));
  assert.equal(empty.revision, cleared.revision);
});

test('short: the source label comes from the server passage, not a fixed "modern translation" claim', () => {
  for (const [episode, role] of [['honggildong-v3', 'brother'], ['happy-prince-v1', 'prince-mayor'], ['everlasting-shirt-v1', 'shirt-friend']]) {
    const f = shortClass(episode, role); f.toBranch();
    const p = readingWritingDefinition(f.state(0)).episode.passages.find(x => !x.readingOnly);
    const source = f.put(f.body({ [p.id]: { text: '감상' } })).record.reflections[0].source;
    assert.equal(source.text, p.reading);
    assert(source.label.includes(p.readingLabel), `${episode}: ${source.label} vs ${p.readingLabel}`);
    assert(teacherWritingText(f.store, f.code, f.teacher.token).text.includes(p.readingLabel));
  }
});

test('short: an older cached tab (protocol 7) cannot send commands to a class-reading-writing room', () => {
  const f = shortClass('happy-prince-v1', 'prince-mother');
  assert.throws(() => f.send(0, 'ready', { ready: true }, 7), status(409));
});

test('short: another student cannot reuse my requestId to read my receipt or write', () => {
  const f = shortClass('emperor-clothes-v1', 'emperor-child'); f.toBranch();
  const p = readingWritingDefinition(f.state(0)).episode.passages.find(x => !x.readingOnly);
  const mine = f.body({ [p.id]: { text: '학생0_비공개' } });
  f.put(mine);
  const theirs = { ...f.body({ [p.id]: { text: '학생0_비공개' } }, 1), requestId: mine.requestId };
  assert.throws(() => f.put(theirs, 1), status(400));
  assert.equal(getStudentWriting(f.store, f.state(1).code, f.students[1].token).record, null);
});
