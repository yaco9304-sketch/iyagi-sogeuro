import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { RoomStore } from '../server/room-store.js';
import { createClassroom, joinClassroom, classroomCommand, getClassroom } from '../server/classroom-store.js';
import { readingActivity, legacyReadingActivity, secondReadingActivity, readingComparisons, readingContent, manuscriptForReading } from '../dist/reading-activity.js';

import { readingDigestFor } from '../server/reading-flow.js';
const manuscript = JSON.parse(readFileSync(new URL('../dist/literary-reader-data.json', import.meta.url)));

function setup(options = {}, version = readingActivity) {
  let store = new RoomStore(options);
  const teacher = createClassroom(store, { episode: 'happy-prince-v1', role: 'prince-swallow', activityVersion: readingActivity, groups: 1, requestId: randomUUID() });
  if (version !== readingActivity) {
    store.classrooms[teacher.snapshot.code].activityVersion = version;
    for (const code of store.classrooms[teacher.snapshot.code].groups) { store.rooms[code].activityVersion = version; store.rooms[code].contentDigest = readingDigestFor(version); }
  }
  const students = Array.from({ length: 4 }, (_, i) => joinClassroom(store, teacher.snapshot.code, { group: 1, nickname: `학생${i}`, requestId: randomUUID() }));
  const get = i => store.get(students[i].snapshot.code, students[i].token, 4);
  const body = (i, type, fields = {}) => {
    const s = get(i);
    return { type, requestId: randomUUID(), protocol: 4, activityVersion: s.activityVersion, instanceId: s.instanceId, contentDigest: s.contentDigest, version: s.version, round: s.round, beat: s.beat, configEpoch: s.configEpoch, ...(type === 'reading-action' ? { readingRevision: s.current.reader.revision, capacity: 320 } : {}), ...fields };
  };
  const raw = (i, input) => store.command(students[i].snapshot.code, students[i].token, input);
  const send = (i, type, fields = {}) => raw(i, body(i, type, fields));
  const act = (i, action, fields = {}) => send(i, 'reading-action', { action, ...fields });
  const command = (type, fields = {}) => classroomCommand(store, teacher.snapshot.code, teacher.token, { type, requestId: randomUUID(), ...fields });
  const at = (i, target) => { for (let n = 0; n < 100; n++) { if (get(i).current.reader.position === target) return; act(i, 'next'); } throw Error(target); };
  const first = (i, choice = 'a', initial = 'take') => { at(i, 'd1'); act(i, 'commit', { value: choice }); at(i, 'd2-first'); act(i, 'commit', { value: initial }); };
  const discuss = () => { for (let i = 0; i < 4; i++) act(i, 'next'); command('reading-advance', { group: 1 }); };
  const finishResult = (i, final = 'take') => {
    act(i, 'commit', { value: final });
    for (let n = 0; n < 20 && !get(i).current.acknowledged.read; n++) act(i, 'next');
  };
  for (let i = 0; i < 4; i++) send(i, 'ready', { ready: true }); command('start');
  return { get store() { return store; }, replace: value => { store = value; }, teacher, students, get, body, raw, send, act, command, at, first, discuss, finishResult };
}
test('new edition preserves private first judgment and final result until each checkpoint', () => {
  const f = setup(); f.first(0, 'b', 'seek');
  assert.equal(f.get(1).current.firstChoices, undefined);
  assert.equal(f.get(1).current.reader.choices.first, null);
  assert.equal(f.get(0).current.reader.choices.first, 'b');
  assert.throws(() => f.act(0, 'next'), /현재/);
  for (let i = 1; i < 4; i++) f.first(i, 'c', 'leave');
  assert.equal(f.get(0).stage, 'discuss'); assert.equal(f.get(0).current.firstChoices[0].action, 'seek');
  assert.throws(() => f.command('reading-advance', { group: 1 }), /모두/);
  assert.throws(() => f.send(0, 'reading-advance'), /선생님/);
  assert.throws(() => f.send(0, 'first', { action: 'take' }), /사용할/);
  f.discuss(); f.finishResult(0, 'leave');
  assert.equal(f.get(0).current.reader.position, 'leave-result'); assert.equal(f.get(0).current.paths, undefined);
  for (let i = 1; i < 4; i++) f.finishResult(i, 'seek');
  assert.equal(f.get(0).stage, 'compare'); assert.equal(f.get(0).current.paths[0].final, 'leave');
  for (let i = 0; i < 4; i++) { for (let n = 0; n < 20; n++) { try { f.act(i, 'compare-done'); break; } catch { f.act(i, 'compare-next'); } } }
  f.command('reading-advance', { group: 1 });
  for (let i = 0; i < 4; i++) f.at(i, 'finish');
  assert.equal(f.get(0).stage, 'wrap'); f.command('close');
  assert(f.get(0).current.acknowledged.done);
  const teacher = JSON.stringify(getClassroom(f.store, f.teacher.snapshot.code, f.teacher.token));
  for (const privateKey of ['firstChoices','choices','paths','question','reader']) assert(!teacher.includes(`"${privateKey}"`));
});
test('all nine first/final combinations preserve personal path and exact reread return', () => {
  for (const first of ['a','b','c']) for (const final of ['take','seek','leave']) {
    const f = setup(); for (let i = 0; i < 4; i++) f.first(i, first, 'seek');
    const before = structuredClone(f.get(0).current.reader);
    f.act(0, 'reread', { page: `${first}2` }); f.act(0, 'next', { capacity: 180 });
    f.act(0, 'return'); assert.equal(f.get(0).current.reader.position, before.position); assert.deepEqual(f.get(0).current.reader.choices, before.choices);
    f.discuss(); for (let i = 0; i < 4; i++) f.finishResult(i, final);
    assert(f.get(0).current.paths.every(p => p.first === first && p.final === final));
  }
});
test('duplicate requests replay while stale tabs, forged navigation and prose are rejected', () => {
  const f = setup(), input = f.body(0, 'reading-action', { action: 'next' });
  f.raw(0, input); const revision = f.get(0).current.reader.revision;
  f.raw(0, input); assert.equal(f.get(0).current.reader.revision, revision);
  assert.throws(() => f.raw(0, { ...input, requestId: randomUUID() }), /상황/);
  assert.throws(() => f.act(0, 'reread', { page: 'o07' }), /현재/);
  assert.throws(() => f.act(0, 'next', { memo: '개인 글' }), /형식/);
  f.at(0, 'd1'); assert.throws(() => f.act(0, 'next'), /현재/);
  f.command('pause'); assert.throws(() => f.act(0, 'commit', { value: 'a' }), /멈췄/);
  f.command('resume'); f.act(0, 'commit', { value: 'a' });
  f.act(0, 'previous'); assert.throws(() => f.act(0, 'commit', { value: 'b' }), /확정/);
});
test('atomic disk failure, restart pause, recovery and revoked token preserve own reading', () => {
  const directory = mkdtempSync(join(tmpdir(), 'reading-class-')); let now = 1000;
  try {
    const file = join(directory, 'test.json'), f = setup({ file, clock: () => now });
    f.first(0, 'b', 'leave'); f.act(0, 'reread', { page: 'b2' }); f.act(0, 'next', { capacity: 180 });
    const before = structuredClone(f.get(0).current.reader);
    const persist = f.store.persist; f.store.persist = () => { throw Error('disk full'); };
    assert.throws(() => f.act(0, 'return'), /disk full/); assert.deepEqual(f.get(0).current.reader, before); f.store.persist = persist;
    f.replace(new RoomStore({ file, clock: () => now }));
    assert(f.get(0).paused); assert.deepEqual(f.get(0).current.reader, before);
    now += 20000; f.store.sweep();
    const recovery = f.command('recover', { group: 1, player: f.students[0].snapshot.me }).recovery;
    const restored = f.store.join(recovery.room, { protocol: 4, requestId: randomUUID(), recoveryCode: recovery.code });
    assert.deepEqual(restored.snapshot.current.reader, before); assert.throws(() => f.get(0), /다른 기기/);
    f.students[0] = restored; f.command('resume'); f.act(0, 'return'); assert.equal(f.get(0).current.reader.position, 'reconsider');
  } finally { rmSync(directory, { recursive: true, force: true }); }
});
test('wrong work or role cannot create the new edition; old rooms reject reading commands', () => {
  const store = new RoomStore();
  assert.throws(() => createClassroom(store, { episode: 'happy-prince-v1', role: 'prince-statue', activityVersion: readingActivity, groups: 1, requestId: randomUUID() }), /판본/);
  const room = store.create({ protocol: 4, episode: 'happy-prince-v1', nickname: '나', requestId: randomUUID() });
  const s = room.snapshot;
  assert.equal(s.activityVersion, 'same-character-v1');
  assert.throws(() => store.command(s.code, room.token, { protocol: 4, type: 'reading-action', action: 'next', requestId: randomUUID() }), /확인/);
});
test('teacher-led reading does not depend on the first student acting as a facilitator', () => {
  let now = 1000; const f = setup({ clock: () => now });
  now += 20000; for (let i = 1; i < 4; i++) f.get(i); f.store.sweep();
  assert.equal(f.get(1).paused, false); f.act(1, 'next');
  assert.equal(f.get(1).current.reader.position, 'r01');
  assert.throws(() => f.command('reading-advance', { group: 1 }), /모두/);
  f.command('recover', { group: 1, player: f.students[0].snapshot.me });
});

for (const version of [legacyReadingActivity, secondReadingActivity, readingActivity]) test(`${version}: comparison preserves all paths and edition-specific completion across restart`, () => {
  const directory = mkdtempSync(join(tmpdir(), 'reading-comparison-'));
  try {
    const file = join(directory, 'rooms.json'), f = setup({ file }, version);
    for (let i = 0; i < 4; i++) f.first(i, ['a','b','c','a'][i]);
    f.discuss(); for (let i = 0; i < 4; i++) f.finishResult(i, 'seek');
    const before = f.get(0);
    assert.equal(before.activityVersion, version);
    assert(!before.contentChanged);
    assert.equal(before.current.paths.length, 4);
    const groups = readingComparisons(before.current.paths, manuscript, version);
    assert.equal(groups.length, version === legacyReadingActivity ? 4 : 1);
    assert.equal(groups.flatMap(g => g.paths).length, 4);
    assert.throws(() => f.act(0, 'compare-done'), /함께/);
    f.act(0, 'compare-next'); const anchor = f.get(0).current.reader.comparison;
    f.replace(new RoomStore({ file })); f.command('resume');
    assert.deepEqual(f.get(0).current.reader.comparison, anchor);
    for (let i = 0; i < 4; i++) {
      for (let n = 0; n < 40; n++) { try { f.act(i, 'compare-done'); break; } catch { f.act(i, 'compare-next'); } }
      assert.equal(f.get(i).current.reader.comparison.index, groups.length - 1);
    }
    f.command('reading-advance', { group: 1 }); f.at(0, 'reflection');
    f.act(0, 'question', { value: 'value' }); f.act(0, 'reread', { page: 'o06' });
    if (version !== legacyReadingActivity) { f.act(0, 'reread', { page: 'o07' }); assert.equal(f.get(0).current.reader.position, 'o07'); }
    else assert.throws(() => f.act(0, 'reread', { page: 'o07' }), /현재/);
    f.act(0, 'return'); assert.equal(f.get(0).current.reader.position, 'reflection');
    assert.equal(f.get(0).current.reader.question, 'value');
  } finally { rmSync(directory, { recursive: true, force: true }); }
});
test('mixed results group exact bodies only and preserve first/initial/final choices', () => {
  const paths = ['take','seek','take','leave'].map((final, i) => ({ id: String(i), first: ['a','b','c','a'][i], initial: 'leave', final }));
  const groups = readingComparisons(paths, manuscript);
  assert.deepEqual(groups.map(g => g.paths.map(p => p.id)), [['0','2'],['1'],['3']]);
  assert.deepEqual(groups[0].paths[1], paths[2]);
  const changed = structuredClone(manuscript); changed.pages.find(p => p.id === 'seek-result').blocks = structuredClone(changed.pages.find(p => p.id === 'take-result').blocks);
  assert.equal(readingComparisons(paths, changed).length, 2);
});

test('v3 expands evidence to the actual first path without exposing another path; older editions unchanged', () => {
  for (const version of [legacyReadingActivity, secondReadingActivity, readingActivity]) {
    const f = setup({}, version); for (let i = 0; i < 4; i++) f.first(i, 'b');
    if (version === readingActivity) {
      f.act(0, 'reread', { page: 'b1' }); f.act(0, 'return');
      f.act(0, 'reread', { page: 'r04' });
      const before = f.get(0).current.reader.anchor;
      f.act(0, 'next', { capacity: 180 }); assert(f.get(0).current.reader.anchor > before);
      f.act(0, 'return'); assert.equal(f.get(0).current.reader.position, 'reconsider');
    } else assert.throws(() => f.act(0, 'reread', { page: 'b1' }), /현재/);
    assert.throws(() => f.act(0, 'reread', { page: 'a1' }), /현재/);
  }
});
test('original v1 and v2 content serializations remain identical; v3 changes only the intended literary material', () => {
  for (const version of [legacyReadingActivity, secondReadingActivity]) {
    const edition = `happy-prince-swallow-reading-${version.split('-').at(-1)}`;
    assert.equal(readingContent(manuscript, version), JSON.stringify({readingActivity:version,readingEdition:edition,manuscript}));
  }
  const current = manuscriptForReading(manuscript);
  assert(current.pages.find(p=>p.id==='o02').blocks.some(b=>b.text.includes('명령하는 대로')));
  assert(current.reflection.prompts[0].text.includes('무엇을 잃고'));
  assert.deepEqual(manuscriptForReading(manuscript, legacyReadingActivity),manuscript);
});
