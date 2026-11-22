// Shared in-memory class for the teacher grouping and progress tests. Not a test file itself.
import { randomUUID } from 'node:crypto';
import assert from 'node:assert/strict';
import { RoomStore } from '../server/room-store.js';
import { createClassroom, joinClassroom, classroomCommand, getClassroom, classroomInfo } from '../server/classroom-store.js';
import { readingActivity } from '../dist/reading-activity.js';
import { episodes, getEpisode } from '../dist/episode-registry.js';
import { choiceScene } from '../dist/discussion-engine.js';
import { characterWorkFor } from '../dist/character-experience-data.js';
import { rosterVersion } from '../dist/dialogue-activity.js';
import { ensembleVersion, ensembleWritingVersion } from '../dist/ensemble-content.js';

const gildong = characterWorkFor('honggildong-v3');
export const kinds = {
  dialogue: { input: { episode: gildong.episode, role: gildong.role, activityVersion: 'gildong-dialogue-v1', writingVersion: 'class-writing-v1', rosterVersion }, protocol: 7 },
  reading: { input: { episode: 'happy-prince-v1', role: 'prince-swallow', activityVersion: readingActivity, rosterVersion }, protocol: 7 },
  old: { input: { episode: episodes[1].id, role: episodes[1].roles[0].id, rosterVersion }, protocol: 7 },
  // A class saved before the roster edition: no rosterVersion, four per group.
  legacy: { input: { episode: episodes[1].id, role: episodes[1].roles[0].id }, protocol: 4 },
  ensemble: { input: { episode: 'honggildong-v3', role: 'gildong', activityVersion: ensembleVersion, writingVersion: ensembleWritingVersion }, protocol: 9 },
};
export const oldChoice = choiceScene(episodes[1].id, episodes[1].roles[0].id).choices[0].id;
export const rejected = (fn, status, pattern) => assert.throws(fn, e => e.status === status && (!pattern || pattern.test(e.message)), `expected ${status}${pattern ? ' ' + pattern : ''}`);

export function classFixture(kind, { groups = 2, counts = [], file = null } = {}) {
  let now = 1_000_000;
  const options = { clock: () => now, ...(file ? { file } : {}) };
  let store = new RoomStore(options);
  const { input, protocol } = kinds[kind];
  const teacher = createClassroom(store, { ...input, groups, requestId: randomUUID() });
  const code = teacher.snapshot.code, students = [];
  const f = {
    get store() { return store; }, teacher, code, students, protocol, kind,
    restart() { store = new RoomStore(options); },
    tick(ms) { now += ms; },
    now: () => now,
    join(group, nickname, extra = {}) {
      const body = { nickname, requestId: randomUUID(), ...(group === undefined ? {} : { group }), ...(protocol === 4 ? {} : { protocol }), ...extra };
      const result = joinClassroom(store, code, body);
      students.push({ ...result, body });
      return students.length - 1;
    },
    state: i => store.get(students[i].snapshot.code, students[i].token, protocol),
    room: group => store.rooms[store.classrooms[code].groups[group - 1]],
    names: group => f.room(group).players.filter(p => !p.left).map(p => p.nickname),
    view: () => getClassroom(store, code, teacher.token),
    info: () => classroomInfo(store, code),
    body(i, type, fields = {}) { const s = f.state(i); return { type, protocol, activityVersion: s.activityVersion, instanceId: s.instanceId, contentDigest: s.contentDigest, requestId: randomUUID(), round: s.round, beat: s.beat, configEpoch: s.configEpoch, version: s.version, ...fields }; },
    send: (i, type, fields) => store.command(students[i].snapshot.code, students[i].token, f.body(i, type, fields)),
    raw: input => classroomCommand(store, code, teacher.token, input),
    command: (type, fields = {}) => f.raw({ type, requestId: randomUUID(), ...fields }),
    ready(indices) { for (const i of indices) f.send(i, 'ready', { ready: true }); },
    playerId: i => f.state(i).me,
    // Fill each listed group with four ready students and start them with one class start.
    startGroups(numbers) {
      for (const g of numbers) { const added = []; for (let k = 0; k < 4; k++) added.push(f.join(g, `시작${g}${k}`)); f.ready(added); }
      f.command('start');
      for (const g of numbers) assert.equal(f.room(g).phase, 'playing');
    },
  };
  counts.forEach((n, g) => { for (let k = 0; k < n; k++) f.join(g + 1, `학생${g + 1}${k}`); });
  return f;
}

// Reading activity: one student's moves through a stage (from tests/class-roster.test.js).
export function readingStep(f, i, stage) {
  const act = (action, fields = {}) => f.send(i, 'reading-action', { action, readingRevision: f.state(i).current.reader.revision, capacity: 320, ...fields });
  const at = target => { for (let n = 0; n < 100; n++) { if (f.state(i).current.reader.position === target) return; act('next'); } throw Error(target); };
  if (stage === 'reading') { at('d1'); act('commit', { value: 'a' }); at('d2-first'); return act('commit', { value: 'take' }); }
  if (stage === 'discuss') return act('next');
  throw Error(stage);
}
export { getEpisode };
