// The teacher's live choice panel (server/class-insights.js), built from rooms played through the real
// engines and read back through the teacher's classroom view.
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { RoomStore } from '../server/room-store.js';
import { createClassroom, joinClassroom, classroomCommand, getClassroom, classroomInfo } from '../server/classroom-store.js';
import { classInsight } from '../server/class-insights.js';
import { episodes } from '../dist/episode-registry.js';
import { choiceScene } from '../dist/discussion-engine.js';
import { characterWorkFor } from '../dist/character-experience-data.js';
import { readingActivity } from '../dist/reading-activity.js';
import { ensembleWork, ensembleWritingVersion } from '../dist/ensemble-content.js';
import { rosterVersion } from '../dist/dialogue-activity.js';

// Fields left undefined still count in direct store calls; send what an HTTP body would carry.
const clean = value => JSON.parse(JSON.stringify(value));
function classroom(create, groups, protocol = 4) {
  const store = new RoomStore(), teacher = createClassroom(store, { groups, requestId: randomUUID(), ...create }), code = teacher.snapshot.code;
  const students = [];
  const join = (group, nickname) => students.push(joinClassroom(store, code, { group, nickname, requestId: randomUUID(), ...(protocol === 4 ? {} : { protocol }) }));
  const state = i => store.get(students[i].snapshot.code, students[i].token, protocol);
  const send = (i, type, fields = {}) => {
    const s = state(i);
    return store.command(s.code, students[i].token, clean({ type, requestId: randomUUID(), protocol, activityVersion: s.activityVersion, instanceId: s.instanceId, contentDigest: s.contentDigest, version: s.version, round: s.round, beat: s.beat, configEpoch: s.configEpoch, ...fields }));
  };
  const command = (type, fields = {}) => classroomCommand(store, code, teacher.token, { type, requestId: randomUUID(), ...fields });
  const insight = group => getClassroom(store, code, teacher.token).groups[group - 1].insight;
  return { store, teacher, code, students, join, state, send, command, insight };
}
const fill = (f, group, from) => { for (let n = 0; n < 4; n++) f.join(group, `학생${from + n}`); };
const ready = (f, indexes) => { for (const i of indexes) f.send(i, 'ready', { ready: true }); };
const byLabel = insight => Object.fromEntries(insight.options.map(o => [o.label, [o.first, o.final]]));
// Nothing the teacher panel holds reaches a student: not the field, not the class-level tallies.
function assertStudentsBlind(f) {
  for (let i = 0; i < f.students.length; i++) {
    const view = JSON.stringify(f.state(i));
    assert(!view.includes('"insight"'), `student ${i} view has no insight`);
    assert(!view.includes('"students"') && !view.includes('"endings"'), `student ${i} view has no class tally`);
  }
  assert(!JSON.stringify(classroomInfo(f.store, f.code)).includes('"insight"'), 'the join screen has no insight');
}

test('same-character discussion: first and re-choice counts, changes, partial and unstarted groups', () => {
  const episode = episodes[1], role = episode.roles[0].id, choices = choiceScene(episode.id, role).choices;
  const [a, b] = choices.map(c => c.label);
  const f = classroom({ episode: episode.id, role }, 3);
  fill(f, 1, 1); fill(f, 2, 5); f.join(3, '혼자');
  assert.equal(f.insight(1), null, 'no insight before a group starts');
  ready(f, [0, 1, 2, 3]); f.command('start');
  assert.deepEqual(f.insight(1), { kind: 'choice', total: 4, first: 0, final: 0, changed: 0,
    options: choices.map(c => ({ label: c.label, first: 0, final: 0 })),
    original: [{ label: '원작 대목을 짚어 글 제출', count: 0 }],
    students: [1, 2, 3, 4].map(n => ({ nickname: `학생${n}`, first: null, final: null })) });
  // Partial: two of four have chosen; the group is still waiting.
  f.send(0, 'first', { action: choices[0].id }); f.send(1, 'first', { action: choices[1].id });
  let g = f.insight(1);
  assert.equal(g.first, 2); assert.deepEqual(byLabel(g), { [a]: [1, 0], [b]: [1, 0] });
  assert.deepEqual(g.students.map(s => s.first), [a, b, null, null]);
  // 2–2 split, then two students change their mind after talking.
  f.send(2, 'first', { action: choices[0].id }); f.send(3, 'first', { action: choices[1].id });
  for (let i = 0; i < 4; i++) f.send(i, 'discussion-done');
  f.send(0, 'open-final');
  for (const [i, c] of [[0, 1], [1, 1], [2, 0], [3, 0]]) f.send(i, 'final', { action: choices[c].id });
  g = f.insight(1);
  assert.deepEqual(byLabel(g), { [a]: [2, 2], [b]: [2, 2] });
  assert.equal(g.final, 4); assert.equal(g.changed, 2);
  assert.deepEqual(g.students.map(s => [s.first, s.final]), [[a, b], [b, b], [a, a], [b, a]]);
  assert.equal(f.insight(2), null, 'a full group the teacher has not started');
  assert.equal(f.insight(3), null, 'a group of one');
  // The panel carries labels, never the raw choice ids or request ids.
  const teacher = JSON.stringify(getClassroom(f.store, f.code, f.teacher.token));
  for (const hidden of [...choices.map(c => `"${c.id}"`), 'requestId', 'submissions']) assert(!teacher.includes(hidden), hidden);
  assertStudentsBlind(f);
});

test('dialogue class: choice summary and the original reading the group finished together', () => {
  const work = characterWorkFor('honggildong-v3');
  const f = classroom({ episode: work.episode, role: work.role, activityVersion: 'gildong-dialogue-v1' }, 1);
  fill(f, 1, 1); ready(f, [0, 1, 2, 3]); f.command('start');
  const routes = [['g-name', 'g-mother', 'g-near'], ['g-chance', 'g-why', 'g-sorrow'], ['g-hard', 'g-hear', 'g-mother-later', 'g-outside'], ['g-name', 'g-why', 'g-quiet']];
  routes.forEach((route, i) => f.send(i, 'first', { action: route[0] }));
  let g = f.insight(1);
  const label = id => work.nodes[work.start].choices.find(c => c.id === id).gist;
  assert.deepEqual(byLabel(g), { [label('g-name')]: [2, 0], [label('g-chance')]: [1, 0], [label('g-hard')]: [1, 0] });
  for (let i = 0; i < 4; i++) f.send(i, 'discussion-done');
  // Student 4 changes from g-name to g-chance.
  routes.forEach((route, i) => f.send(i, 'final', { action: i === 3 ? 'g-chance' : route[0] }));
  g = f.insight(1);
  assert.equal(g.changed, 1);
  assert.deepEqual(g.students[3], { nickname: '학생4', first: label('g-name'), final: label('g-chance') });
  assert.deepEqual(g.original, [{ label: '원작 함께 읽기 마침', count: 0 }, { label: '원작 대목을 짚어 글 제출', count: 0 }]);
  // Each student finishes their own dialogue; two of four then finish reading the original together.
  routes.forEach((route, i) => (i === 3 ? routes[1] : route).slice(1).forEach((action, n) => f.send(i, 'dialogue-action', { action, dialogueRevision: n + 1 })));
  for (let i = 0; i < 4; i++) f.send(i, 'read');
  f.send(0, 'compare-done'); f.send(2, 'compare-done');
  assert.deepEqual(f.insight(1).original[0], { label: '원작 함께 읽기 마침', count: 2 });
  assertStudentsBlind(f);
});

test('reading class: the second request first and again, and who finished the original', () => {
  const f = classroom({ episode: 'happy-prince-v1', role: 'prince-swallow', activityVersion: readingActivity }, 1);
  fill(f, 1, 1); ready(f, [0, 1, 2, 3]); f.command('start');
  const act = (i, action, fields = {}) => f.send(i, 'reading-action', { action, readingRevision: f.state(i).current.reader.revision, capacity: 320, ...fields });
  const at = (i, target) => { for (let n = 0; n < 100 && f.state(i).current.reader.position !== target; n++) act(i, 'next'); };
  for (const [i, initial] of [[0, 'take'], [1, 'take'], [2, 'seek'], [3, 'leave']]) { at(i, 'd1'); act(i, 'commit', { value: 'a' }); at(i, 'd2-first'); act(i, 'commit', { value: initial }); }
  const g = f.insight(1);
  assert.equal(g.first, 4); assert.equal(g.final, 0);
  assert.deepEqual(g.options.map(o => o.first), [2, 1, 1]);
  assert.deepEqual(g.original, [{ label: '원작 읽기 마침', count: 0 }, { label: '원작 대목을 짚어 글 제출', count: 0 }]);
  assertStudentsBlind(f);
});

// Plays one pair to the end. `pick` chooses among the actor's offered choices.
function playPair(f, seats, pick) {
  for (let n = 0; n < 60; n++) {
    const i = seats.find(s => f.state(s).current.myTurn);
    if (i === undefined) return;
    const c = f.state(i).current;
    f.send(i, 'ensemble-action', { action: pick(c.choices).id, ensembleRevision: c.revision });
  }
  throw Error('pair did not finish');
}
function ensembleClass(episode, role, edition) {
  const f = classroom({ episode, role, activityVersion: edition, writingVersion: ensembleWritingVersion }, 2, 9);
  fill(f, 1, 1); fill(f, 2, 5); ready(f, [0, 1, 2, 3]); f.command('start');
  return f;
}
const ensembleAction = (f, i, action, fields = {}) => f.send(i, 'ensemble-action', { action, ensembleRevision: f.state(i).current.revision, ...fields });

for (const [episode, role] of [['palace-draft-v4', 'rabbit'], ['everlasting-shirt-v1', 'shirt-changnam']]) {
  test(`ensemble-v5 ${episode}: each pair's meters as the pair sees them, and the ending it reached`, () => {
    const f = ensembleClass(episode, role, 'ensemble-v5'), work = ensembleWork(episode, 'ensemble-v5');
    let g = f.insight(1);
    assert.equal(g.kind, 'ensemble');
    assert.deepEqual(g.endings, work.endings.map(e => e.title));
    assert.deepEqual(g.pairs.map(p => [p.ended, p.ending, p.steps.length]), [[false, null, 0], [false, null, 0]]);
    assert.deepEqual(g.pairs[0].meters.map(m => [m.label, m.value]), work.meters.map(m => [m.label, m.start]));
    assert.deepEqual(g.pairs[0].members.map(m => m.nickname), ['학생1', '학생2']);
    // Pair 1 plays to the end; pair 2 is mid-story.
    playPair(f, [0, 1], choices => choices[0]);
    const first = f.state(2).current;
    ensembleAction(f, first.myTurn ? 2 : 3, (first.myTurn ? first : f.state(3).current).choices.at(-1).id);
    g = f.insight(1);
    const seen = f.state(0).current;
    assert.equal(g.pairs[0].ended, true);
    assert.equal(g.pairs[0].ending, seen.ending.title, 'the teacher sees the ending the pair reads');
    assert.deepEqual(g.pairs[0].meters.map(m => m.value), seen.board.meters.map(m => m.value), 'and the same meters');
    assert.equal(g.pairs[0].steps.length, seen.events.length);
    assert.equal(g.pairs[1].ended, false); assert.equal(g.pairs[1].ending, null); assert.equal(g.pairs[1].steps.length, 1);
    assert.deepEqual(g.pairs[1].meters.map(m => m.value), f.state(2).current.board.meters.map(m => m.value));
    // Pair 2 finishes another way; everyone reads the original, one student writes.
    playPair(f, [2, 3], choices => choices.at(-1));
    g = f.insight(1);
    assert.equal(g.pairs[1].ending, f.state(2).current.ending.title);
    assert(g.pairs.every(p => work.endings.some(e => e.title === p.ending)));
    for (let i = 0; i < 4; i++) ensembleAction(f, i, 'read-original');
    ensembleAction(f, 0, 'reflect', { speech: '원작의 말을 근거로 한 내 생각', sourceScene: 0 });
    assert.deepEqual(f.insight(1).original, [{ label: '결말 원작 대목 확인함', count: 4 }, { label: '원작 대목을 짚어 감상 제출', count: 1 }]);
    assert.equal(f.insight(2), null, 'the second group has not started');
    assert(!JSON.stringify(f.insight(1)).includes('원작의 말을 근거로'), 'no written words in the panel');
    assertStudentsBlind(f);
  });
}

test('ensemble-v4 room: choices only, no meters or endings', () => {
  const f = ensembleClass('honggildong-v3', 'gildong', 'ensemble-v4');
  playPair(f, [0, 1], choices => choices[0]);
  const g = f.insight(1);
  assert.deepEqual(g.endings, []);
  assert(g.pairs.every(p => p.meters.length === 0 && p.ending === null));
  assert.equal(g.pairs[0].ended, true);
  assert(g.pairs[0].steps.length > 0 && g.pairs[0].steps.every(s => s.nickname && s.role && s.label));
  assertStudentsBlind(f);
});

test('test seats are marked so the teacher never mistakes them for students', () => {
  const episode = episodes[1], role = episode.roles[0].id;
  const f = classroom({ episode: episode.id, role }, 1);
  f.command('test-students', { group: 1 }); f.command('start');
  assert(f.insight(1).students.every(s => s.test === true));
});

test('a room whose manuscript no longer matches gives no insight instead of failing the teacher view', () => {
  const episode = episodes[1], role = episode.roles[0].id;
  const f = classroom({ episode: episode.id, role }, 1);
  fill(f, 1, 1); ready(f, [0, 1, 2, 3]); f.command('start');
  const room = structuredClone(f.store.rooms[f.store.classrooms[f.code].groups[0]]);
  room.episode = 'missing-work';
  assert.equal(classInsight(room, f.store.classrooms[f.code]), null);
});

test('an excluded student keeps their choice on the list but leaves the counts', () => {
  const episode = episodes[1], role = episode.roles[0].id, choices = choiceScene(episode.id, role).choices;
  let now = Date.now();
  const store = new RoomStore({ clock: () => now });
  const teacher = createClassroom(store, { episode: episode.id, role, rosterVersion, groups: 1, requestId: randomUUID() }), code = teacher.snapshot.code;
  const students = Array.from({ length: 4 }, (_, i) => joinClassroom(store, code, { group: 1, nickname: `학생${i + 1}`, protocol: 8, requestId: randomUUID() }));
  const state = i => store.get(students[i].snapshot.code, students[i].token, 8);
  const send = (i, type, fields = {}) => { const s = state(i); return store.command(s.code, students[i].token, clean({ protocol: 8, type, requestId: randomUUID(), activityVersion: s.activityVersion, instanceId: s.instanceId, contentDigest: s.contentDigest, round: s.round, beat: s.beat, configEpoch: s.configEpoch, version: s.version, ...fields })); };
  const command = (type, fields = {}) => classroomCommand(store, code, teacher.token, { type, requestId: randomUUID(), ...fields });
  const insight = () => getClassroom(store, code, teacher.token).groups[0].insight;
  for (let i = 0; i < 4; i++) send(i, 'ready', { ready: true });
  command('start');
  send(0, 'first', { action: choices[0].id });
  // Student 1 chose, then lost the connection; the others keep polling and the teacher excludes them.
  now += 13000; for (const i of [1, 2, 3]) state(i);
  command('exclude', { group: 1, player: state(1).players.find(p => p.nickname === '학생1').id });
  if (state(1).paused) command('resume', { group: 1 });
  let g = insight();
  assert.equal(g.total, 3, 'the excluded student is not counted');
  assert.equal(g.first, 0, 'nor is the choice they made before leaving');
  assert(g.options.every(o => o.first === 0));
  assert.deepEqual(g.students[0], { nickname: '학생1', first: choices[0].label, final: null, excluded: true }, 'their choice stays visible, marked');
  assert(g.students.slice(1).every(s => !s.excluded));
  for (const i of [1, 2, 3]) send(i, 'first', { action: choices[1].id });
  g = insight();
  assert.equal(g.first, 3, 'the three who stayed fill the step');
  assert.deepEqual(g.options.map(o => o.first), choices.map((_, n) => (n === 1 ? 3 : 0)));
});
