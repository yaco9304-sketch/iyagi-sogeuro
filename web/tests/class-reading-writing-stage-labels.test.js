// Teacher TXT for class-reading-writing-v1 names the stage a student left at with the screen's own words,
// not an internal id. Real exclusion through the teacher command; in-memory RoomStore only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { RoomStore } from '../server/room-store.js';
import { createClassroom, joinClassroom, classroomCommand } from '../server/classroom-store.js';
import { teacherWritingText } from '../server/class-writing-store.js';
import { readingWritingVersion } from '../dist/class-writing-policy.js';
import { rosterVersion } from '../dist/dialogue-activity.js';
import { choiceScene } from '../dist/discussion-engine.js';
import { readingActivity } from '../dist/reading-activity.js';
import { stageNames } from '../dist/class-roster-ui.js';

function lesson(input) {
  let now = Date.now();
  const store = new RoomStore({ clock: () => now });
  const teacher = createClassroom(store, { ...input, writingVersion: readingWritingVersion, rosterVersion, groups: 1, teacherKey: 'ABCD-EFGH-JKMN', requestId: randomUUID() });
  const code = teacher.snapshot.code;
  const students = Array.from({ length: 4 }, (_, i) => joinClassroom(store, code, { group: 1, nickname: `학생${i}`, protocol: 8, requestId: randomUUID() }));
  const state = i => store.get(students[i].snapshot.code, students[i].token, 8);
  const send = (i, type, fields = {}) => { const s = state(i); return store.command(s.code, students[i].token, { protocol: 8, type, requestId: randomUUID(), activityVersion: s.activityVersion, instanceId: s.instanceId, contentDigest: s.contentDigest, round: s.round, beat: s.beat, configEpoch: s.configEpoch, version: s.version, ...fields }); };
  const command = (type, fields = {}) => classroomCommand(store, code, teacher.token, { type, requestId: randomUUID(), ...fields });
  const act = (i, action, fields = {}) => send(i, 'reading-action', { action, readingRevision: state(i).current.reader.revision, capacity: 320, ...fields });
  const at = (i, target) => { for (let n = 0; n < 100; n++) { if (state(i).current.reader.position === target) return; act(i, 'next'); } throw Error(target); };
  // Student 0 disconnects; the others keep polling; the teacher then excludes student 0.
  const exclude = () => {
    now += 13000; for (const i of [1, 2, 3]) state(i);
    const player = state(1).players.find(p => p.nickname === '학생0').id;
    command('exclude', { group: 1, player });
  };
  const begin = () => { for (let i = 0; i < 4; i++) send(i, 'ready', { ready: true }); command('start'); };
  const txt = () => teacherWritingText(store, code, teacher.token).text;
  return { store, state, send, command, act, at, exclude, begin, txt };
}

test('short: a student excluded at "branch" is named with the screen stage name in the teacher TXT', t => {
  const input = { episode: 'honggildong-v3', role: 'brother' }, f = lesson(input);
  f.begin();
  const action = choiceScene(input.episode, input.role).choices[0].id;
  for (let i = 0; i < 4; i++) f.send(i, 'first', { action });
  for (let i = 0; i < 4; i++) f.send(i, 'discussion-done');
  f.send(0, 'open-final');
  for (let i = 0; i < 4; i++) f.send(i, 'final', { action });
  assert.equal(f.state(1).stage, 'branch');
  f.exclude();
  const line = f.txt().split('\n').find(l => l.includes('빠짐'));
  assert(line, 'an exclusion line exists'); t.diagnostic(line);
  assert(line.includes(`학생0(${stageNames.branch} 단계에서)`), line);
  assert(!/\((branch|first|final|compare|wrap|discuss|reading|original)\)/.test(line), line);
});

test('deep: a student excluded at "discuss" is named with the screen stage name in the teacher TXT', t => {
  const f = lesson({ episode: 'happy-prince-v1', role: 'prince-swallow', activityVersion: readingActivity });
  f.begin();
  for (let i = 0; i < 4; i++) { f.at(i, 'd1'); f.act(i, 'commit', { value: 'a' }); f.at(i, 'd2-first'); f.act(i, 'commit', { value: 'take' }); }
  for (let i = 0; i < 4; i++) f.act(i, 'next');
  const stage = f.state(1).stage;
  assert(stageNames[stage], `known stage ${stage}`);
  f.exclude();
  const line = f.txt().split('\n').find(l => l.includes('빠짐'));
  assert(line, 'an exclusion line exists'); t.diagnostic(line);
  assert(line.includes(`학생0(${stageNames[stage]} 단계에서)`), line);
  assert(!line.includes(`(${stage})`), line);
});
