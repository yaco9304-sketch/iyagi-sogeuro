// Phase C: three-person groups by teacher decision and continuing without a student who left
// (state contract: output/development/revision-2026-11-07/phase-c/state-contract.md).
// Every store here is in memory or a temporary file; HTTP servers listen on port 0.
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { RoomStore } from '../server/room-store.js';
import { createClassroom, joinClassroom, classroomCommand, getClassroom, classroomInfo } from '../server/classroom-store.js';
import { getTeacherWriting, teacherWritingText, putStudentWriting } from '../server/class-writing-store.js';
import { createServer } from '../server.js';
import { readingActivity } from '../dist/reading-activity.js';
import { episodes } from '../dist/episode-registry.js';
import { choiceScene } from '../dist/discussion-engine.js';
import { characterWorkFor } from '../dist/character-experience-data.js';
import { rosterVersion } from '../dist/dialogue-activity.js';

const work = characterWorkFor('honggildong-v3');
const routes = [['g-name', 'g-mother', 'g-near'], ['g-chance', 'g-why', 'g-sorrow'], ['g-hard', 'g-hear', 'g-mother-later', 'g-outside'], ['g-name', 'g-why', 'g-quiet']];
const oldChoice = choiceScene(episodes[1].id, episodes[1].roles[0].id).choices[0].id;
const rejected = (fn, status, pattern) => assert.throws(fn, e => e.status === status && (!pattern || pattern.test(e.message)), `expected ${status}`);

// Stage order and how one student, and the teacher or facilitator, finish each stage.
const engines = {
  dialogue: {
    input: { episode: work.episode, role: work.role, activityVersion: 'gildong-dialogue-v1', writingVersion: 'class-writing-v1' },
    stages: ['first', 'discuss', 'final', 'branch', 'compare', 'wrap'],
    step(f, i, stage) {
      const route = routes[i % 4];
      if (stage === 'first' || stage === 'final') return f.send(i, stage, { action: route[0] });
      if (stage === 'discuss') return f.send(i, 'discussion-done');
      if (stage === 'branch') {
        for (let n = f.state(i).current.dialogue.revision; n < route.length; n++) f.send(i, 'dialogue-action', { action: route[n], dialogueRevision: n });
        return f.send(i, 'read');
      }
      if (stage === 'compare') return f.send(i, 'compare-done');
      return f.send(i, 'done');
    },
    gate() {},
  },
  reading: {
    input: { episode: 'happy-prince-v1', role: 'prince-swallow', activityVersion: readingActivity },
    stages: ['reading', 'discuss', 'final', 'compare', 'original'],
    step(f, i, stage) {
      const act = (action, fields = {}) => f.send(i, 'reading-action', { action, readingRevision: f.state(i).current.reader.revision, capacity: 320, ...fields });
      const at = target => { for (let n = 0; n < 100; n++) { if (f.state(i).current.reader.position === target) return; act('next'); } throw Error(target); };
      if (stage === 'reading') { at('d1'); act('commit', { value: 'a' }); at('d2-first'); return act('commit', { value: 'take' }); }
      if (stage === 'discuss') return act('next');
      if (stage === 'final') { act('commit', { value: 'take' }); for (let n = 0; n < 20 && !f.state(i).current.acknowledged.read; n++) act('next'); return; }
      if (stage === 'compare') { for (let n = 0; n < 30; n++) { try { return act('compare-done'); } catch { act('compare-next'); } } throw Error('compare'); }
      return at('finish');
    },
    gate(f, stage) { if (['discuss', 'compare'].includes(stage)) f.command('reading-advance', { group: 1 }); },
  },
  old: {
    input: { episode: episodes[1].id, role: episodes[1].roles[0].id },
    stages: ['first', 'discuss', 'final', 'branch', 'compare', 'wrap'],
    step(f, i, stage) {
      if (stage === 'first' || stage === 'final') return f.send(i, stage, { action: oldChoice });
      return f.send(i, { discuss: 'discussion-done', branch: 'read', compare: 'compare-done', wrap: 'done' }[stage]);
    },
    gate(f, stage, members) {
      if (!['discuss', 'compare'].includes(stage)) return;
      const host = members.find(i => f.state(i).host);
      f.send(host, stage === 'discuss' ? 'open-final' : 'open-wrap');
    },
  },
};

function fixture(kind, { counts = [4, 4], file = null, roster = true } = {}) {
  let now = 1_000_000;
  const options = { clock: () => now, ...(file ? { file } : {}) };
  let store = new RoomStore(options);
  const engine = engines[kind];
  const teacher = createClassroom(store, { ...engine.input, groups: counts.length, requestId: randomUUID(), ...(roster ? { rosterVersion } : {}) });
  const code = teacher.snapshot.code, protocol = roster ? 7 : engine.input.writingVersion ? 6 : 4;
  const students = [];
  counts.forEach((n, g) => { for (let k = 0; k < n; k++) students.push({ group: g + 1, ...joinClassroom(store, code, { group: g + 1, nickname: `학생${g + 1}${k}`, requestId: randomUUID(), ...(protocol === 4 ? {} : { protocol }) }) }); });
  const f = {
    get store() { return store; }, engine, teacher, code, students, protocol, kind,
    restart() { store = new RoomStore(options); },
    tick(ms) { now += ms; },
    state: i => store.get(students[i].snapshot.code, students[i].token, protocol),
    room: (group = 1) => store.rooms[store.classrooms[code].groups[group - 1]],
    teacherView: () => getClassroom(store, code, teacher.token),
    group1: () => students.map((s, i) => i).filter(i => students[i].group === 1),
    body(i, type, fields = {}) { const s = f.state(i); return { type, protocol, activityVersion: s.activityVersion, instanceId: s.instanceId, contentDigest: s.contentDigest, requestId: randomUUID(), round: s.round, beat: s.beat, configEpoch: s.configEpoch, version: s.version, ...fields }; },
    raw: (i, input) => store.command(students[i].snapshot.code, students[i].token, input),
    send: (i, type, fields) => f.raw(i, f.body(i, type, fields)),
    command: (type, fields = {}) => classroomCommand(store, code, teacher.token, { type, requestId: randomUUID(), ...fields }),
    // Student `i` stops polling; everyone else keeps polling.
    drop(i) { f.tick(13000); students.forEach((s, n) => { if (n !== i && !f.gone?.has(n)) f.state(n); }); (f.gone ||= new Set()).add(i); },
    ready(indices) { for (const i of indices) f.send(i, 'ready', { ready: true }); },
  };
  return f;
}
// Finish every remaining stage with the given members, the gates included.
function finish(f, members, fromStage) {
  const stages = f.engine.stages;
  for (const stage of stages.slice(stages.indexOf(fromStage))) {
    if (f.room().stage !== stage) continue;
    for (const i of members) {
      const s = f.state(i);
      const own = f.kind === 'dialogue' ? { first: s.current.first, final: s.current.final, discuss: s.current.acknowledged.discussed, branch: s.current.acknowledged.read, compare: s.current.acknowledged.compared, wrap: s.current.acknowledged.done }[stage]
        : f.kind === 'old' ? { first: s.current.first, final: s.current.final, discuss: s.current.acknowledged.discussed, branch: s.current.acknowledged.read, compare: s.current.acknowledged.compared, wrap: s.current.acknowledged.done }[stage]
        : { reading: s.current.reader.choices.initial, discuss: s.current.acknowledged.discussed, final: s.current.acknowledged.read, compare: s.current.acknowledged.compared, original: s.current.acknowledged.done }[stage];
      if (!own) f.engine.step(f, i, stage);
    }
    f.engine.gate(f, stage, members);
  }
}
const ownState = (room, id) => structuredClone({ submissions: room.submissions[id] || null, acks: Object.fromEntries(Object.entries(room.acks).map(([k, v]) => [k, Boolean(v[id])])), dialogue: room.dialogue?.[id] || null, reader: room.readers?.[id] || null });

for (const kind of Object.keys(engines)) {
  test(`${kind}: a three-person group starts only by the teacher's decision and finishes as complete`, () => {
    const f = fixture(kind, { counts: [3, 4] });
    f.ready([0, 1, 2]); f.ready([3, 4, 5, 6]);
    let view = f.teacherView();
    assert.equal(view.groups[0].canStart, false); assert.equal(view.groups[0].canStartThree, true); assert.equal(view.groups[1].canStartThree, false);
    f.command('start');
    assert.equal(f.room(1).phase, 'lobby', 'the class-wide start leaves a three-person group waiting');
    assert.equal(f.room(2).phase, 'playing');
    const ids = f.room(1).players.map(p => p.id);
    const request = { type: 'start-three', group: 1, players: ids, requestId: randomUUID() };
    classroomCommand(f.store, f.code, f.teacher.token, request);
    const once = structuredClone(f.room(1));
    assert.deepEqual(classroomCommand(f.store, f.code, f.teacher.token, request).snapshot.groups[0].phase, 'playing');
    assert.deepEqual(f.room(1), once, 'the same request does not start twice');
    rejected(() => classroomCommand(f.store, f.code, f.teacher.token, { ...request, players: [...ids].reverse() }), 400);
    assert.deepEqual(f.room(1).startedWith.count, 3); assert.equal(f.room(1).startedWith.decision, 'teacher-three');
    assert.equal(f.state(0).participation.count, 3); assert.equal(f.state(0).participation.me, 'active');
    rejected(() => joinClassroom(f.store, f.code, { group: 1, nickname: '늦음', requestId: randomUUID(), protocol: 7 }), 409);
    finish(f, [0, 1, 2], f.engine.stages[0]);
    assert.equal(f.room(1).stage, 'wrap');
    if (kind !== 'reading') for (const i of [0, 1, 2]) if (!f.state(i).current.acknowledged.done) f.send(i, 'done');
    const firsts = kind === 'reading' ? f.state(0).current.firstChoices : f.state(0).current.firstChoices;
    assert.equal(firsts.length, 3); assert.equal(f.state(0).current.paths.length, 3);
    f.command('close', { group: 1 });
    assert.equal(f.room(1).phase, 'closed'); assert.equal(f.room(1).aborted, false);
    assert.equal(f.room(2).phase, 'playing', 'closing one group leaves the other');
  });

  test(`${kind}: two or fewer cannot start, and an outdated three-person decision is refused`, () => {
    const f = fixture(kind, { counts: [2, 4] });
    f.ready([0, 1]);
    const two = f.room(1).players.map(p => p.id);
    rejected(() => f.command('start-three', { group: 1, players: [...two, f.room(2).players[0].id] }), 409, /2명 이하/);
    assert.equal(f.teacherView().groups[0].canStartThree, false);
    // A third joins, the teacher looks; then a fourth joins before the teacher presses.
    const third = joinClassroom(f.store, f.code, { group: 1, nickname: '셋째', requestId: randomUUID(), protocol: 7 });
    const seen = [...two, third.snapshot.me];
    const fourth = joinClassroom(f.store, f.code, { group: 1, nickname: '넷째', requestId: randomUUID(), protocol: 7 });
    assert(fourth.token);
    rejected(() => f.command('start-three', { group: 1, players: seen }), 409, /인원이 바뀌었어요/);
    assert.equal(f.room(1).phase, 'lobby');
    // Without the roster edition, nothing about the count changes.
    const legacy = fixture(kind, { counts: [3], roster: false });
    legacy.ready([0, 1, 2]);
    rejected(() => legacy.command('start-three', { group: 1, players: legacy.room(1).players.map(p => p.id) }), 409, /새로 연 수업/);
    assert.equal(legacy.teacherView().groups[0].canStartThree, undefined);
  });

  for (const stage of engines[kind].stages) for (const before of [2, 3]) {
    test(`${kind}: one of four leaves during ${stage} (${before} others done first); three finish, nothing is invented`, () => {
      const out = 0, rest = [1, 2, 3];
      const g = fixture(kind); g.ready([0, 1, 2, 3, 4, 5, 6, 7]); g.command('start');
      const stages = g.engine.stages;
      const outId = g.room(1).players[0].id;
      for (const s of stages.slice(0, stages.indexOf(stage))) { for (const i of [0, 1, 2, 3]) g.engine.step(g, i, s); g.engine.gate(g, s, [0, 1, 2, 3]); }
      assert.equal(g.room().stage, stage);
      for (const i of rest.slice(0, before)) g.engine.step(g, i, stage);
      const firstShared = g.room().firstPublished, finalShared = g.room().finalPublished, beforeExclusion = ownState(g.room(), outId);
      g.drop(out);
      rejected(() => g.command('exclude', { group: 1, player: g.room(2).players[0].id }), 409);
      rejected(() => g.command('exclude', { group: 1, player: g.room(1).players[1].id }), 409, /연결이 끊긴/);
      const request = { type: 'exclude', group: 1, player: outId, requestId: randomUUID() };
      classroomCommand(g.store, g.code, g.teacher.token, request);
      const once = structuredClone(g.room());
      classroomCommand(g.store, g.code, g.teacher.token, request);
      assert.deepEqual(g.room(), once, 'a repeated exclusion request changes nothing');
      rejected(() => g.command('exclude', { group: 1, player: outId }), 409, /이미/);
      assert.equal(g.room().excluded[outId].stage, stage);
      assert.notEqual(g.room().hostId, outId, 'the facilitator role moves to a participant');
      if (g.room().paused) g.command('resume', { group: 1 });
      const view = g.teacherView().groups[0];
      assert.equal(view.participation.count, 3); assert.equal(view.participation.excluded[0].nickname, '학생10');
      assert.equal(view.participation.canExclude, false, 'three left: nobody else can be excluded');
      finish(g, rest, stage);
      const final = g.room();
      assert.equal(final.stage, kind === 'reading' ? 'wrap' : 'wrap');
      if (kind !== 'reading') for (const i of rest) if (!g.state(i).current.acknowledged.done) g.send(i, 'done');
      assert.deepEqual(ownState(g.room(), outId), beforeExclusion, 'the excluded seat gained no choice, acknowledgement, dialogue step or page');
      // Published lists hold the participants of the moment they were published.
      const peer = g.state(1).current;
      assert.equal(peer.firstChoices.some(p => p.id === outId), firstShared);
      assert.equal(peer.firstChoices.length, firstShared ? 4 : 3);
      assert.equal(peer.paths.some(p => p.id === outId), finalShared);
      const mine = g.state(1).participation; assert.deepEqual(mine.absent.map(a => a.id), [outId]);
      g.command('close', { group: 1 });
      assert.equal(g.room().aborted, false);
      // The other group did not move and lost nobody.
      assert.equal(g.room(2).stage, stages[0]); assert.deepEqual(g.room(2).excluded, {}); assert.equal(g.room(2).roster.length, 4);
    });
  }

  test(`${kind}: the excluded student coming back is not readmitted by reconnecting, and sees only what they were part of`, () => {
    const f = fixture(kind, { counts: [4] }); f.ready([0, 1, 2, 3]); f.command('start');
    const stage = f.engine.stages[0], outId = f.room().players[3].id;
    f.engine.step(f, 3, stage);
    const oldCommand = f.body(3, f.kind === 'reading' ? 'reading-action' : f.kind === 'dialogue' ? 'discussion-done' : 'discussion-done');
    f.drop(3); f.command('exclude', { group: 1, player: outId });
    // Undo is possible while the step has not changed.
    assert.equal(f.teacherView().groups[0].participation.excluded[0].readmittable, true);
    const again = f.state(3);
    assert.equal(again.participation.me, 'excluded'); assert.equal(again.participation.readmittable, true);
    f.command('readmit', { group: 1, player: outId });
    assert.equal(f.state(3).participation.me, 'active');
    rejected(() => f.command('readmit', { group: 1, player: outId }), 409);
    // Excluded again, then the others move on: no way back for this activity.
    f.drop(3); f.command('exclude', { group: 1, player: outId });
    for (const i of [0, 1, 2]) f.engine.step(f, i, stage);
    assert.notEqual(f.room().stage, stage);
    rejected(() => f.command('readmit', { group: 1, player: outId }), 409, /다시 넣을 수 없어요/);
    const back = f.state(3);
    assert.equal(back.participation.me, 'excluded'); assert.equal(back.participation.readmittable, false);
    assert.equal(back.current.firstChoices, undefined, 'choices published after leaving are not shown to the one who left');
    assert.equal(f.state(0).current.firstChoices.some(p => p.id === outId), false, 'a choice confirmed before the list was published stays private');
    assert(f.kind === 'reading' ? f.room().readers[outId].choices.initial : f.room().submissions[outId].first, 'the confirmed choice is kept in storage');
    rejected(() => f.raw(3, { ...oldCommand, requestId: randomUUID() }), 409);
    rejected(() => f.engine.step(f, 3, f.room().stage), 409);
    // A recovery code gives the seat back on a new device; it stays excluded.
    f.tick(13000); for (const i of [0, 1, 2]) f.state(i);
    const recovery = f.command('recover', { group: 1, player: outId }).recovery;
    const moved = f.store.join(recovery.room, { protocol: 7, requestId: randomUUID(), recoveryCode: recovery.code });
    const view = f.store.get(recovery.room, moved.token, 7);
    assert.equal(view.participation.me, 'excluded');
    assert.equal(f.teacherView().groups[0].participation.excluded[0].connected, true);
  });

  test(`${kind}: exclusion survives a restart from a temporary file, and the three finish after the teacher resumes`, () => {
    const dir = mkdtempSync(join(tmpdir(), 'iyagi-roster-')), file = join(dir, 'rooms.json');
    try {
      const f = fixture(kind, { counts: [4, 4], file }); f.ready([0, 1, 2, 3, 4, 5, 6, 7]); f.command('start');
      const stage = f.engine.stages[0], outId = f.room().players[2].id;
      for (const i of [0, 1]) f.engine.step(f, i, stage);
      f.drop(2); f.command('exclude', { group: 1, player: outId });
      const saved = JSON.parse(readFileSync(file, 'utf8')).rooms[f.room().code];
      assert.equal(saved.excluded[outId].stage, stage); assert.equal(saved.rosterVersion, rosterVersion);
      f.restart();
      assert.equal(f.room().excluded[outId].stage, stage);
      assert.equal(f.room().paused, true);
      f.command('resume', { group: 1 });
      for (const i of [0, 1, 3]) f.state(i);
      finish(f, [0, 1, 3], stage);
      if (kind !== 'reading') for (const i of [0, 1, 3]) if (!f.state(i).current.acknowledged.done) f.send(i, 'done');
      f.command('close', { group: 1 }); assert.equal(f.room().aborted, false);
      f.restart(); assert.equal(f.room().phase, 'closed');
      // A file whose exclusion names someone outside the roster is refused and kept as it is.
      const broken = JSON.parse(readFileSync(file, 'utf8')); broken.rooms[f.room(2).code].excluded = { nobody: { stage: 'first', beat: 1, at: 1 } };
      writeFileSync(file, JSON.stringify(broken)); const bytes = readFileSync(file);
      assert.throws(() => new RoomStore({ file }), e => e.status === 500);
      assert.deepEqual(readFileSync(file), bytes);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });
}

test('a three-person group cannot lose another student; the teacher can close it instead', () => {
  const f = fixture('dialogue', { counts: [3] }); f.ready([0, 1, 2]);
  f.command('start-three', { group: 1, players: f.room().players.map(p => p.id) });
  f.drop(2);
  rejected(() => f.command('exclude', { group: 1, player: f.room().players[2].id }), 409, /3명보다 적어/);
  assert.equal(f.teacherView().groups[0].participation.canExclude, false);
  f.command('close', { group: 1 }); assert.equal(f.room().aborted, true);
});

test('roster edition rooms need protocol 7; rooms without it keep accepting their own protocol and 7', () => {
  const f = fixture('dialogue', { counts: [4] });
  assert.equal(classroomInfo(f.store, f.code).rosterVersion, rosterVersion);
  rejected(() => joinClassroom(f.store, f.code, { group: 1, nickname: '옛화면', requestId: randomUUID(), protocol: 6 }), 409);
  rejected(() => f.store.get(f.students[0].snapshot.code, f.students[0].token, 6), 409);
  rejected(() => f.raw(0, { ...f.body(0, 'ready', { ready: true }), protocol: 6 }), 409);
  assert.equal(f.state(0).protocol, 7);
  const legacy = fixture('dialogue', { counts: [4], roster: false });
  assert.equal(legacy.protocol, 6);
  assert.equal(legacy.store.get(legacy.students[0].snapshot.code, legacy.students[0].token, 7).protocol, 6);
  const plain = legacy.state(0); assert.equal(plain.participation, undefined); assert.equal(plain.rosterVersion, undefined);
  const teacher = legacy.teacherView(); assert.equal(teacher.rosterVersion, undefined);
  for (const key of ['participation', 'canStartThree', 'rosterVersion']) assert.equal(key in teacher.groups[0], false);
  rejected(() => createClassroom(legacy.store, { ...engines.dialogue.input, groups: 1, requestId: randomUUID(), rosterVersion: 'class-roster-v9' }), 400);
});

test('collected writing carries participation as recorded; an early leaver cannot submit a reflection', () => {
  const f = fixture('dialogue', { counts: [4] }); f.ready([0, 1, 2, 3]); f.command('start');
  for (const i of [0, 1, 2, 3]) f.engine.step(f, i, 'first');
  const outId = f.room().players[3].id;
  f.drop(3); f.command('exclude', { group: 1, player: outId });
  finish(f, [0, 1, 2], 'discuss');
  const s = f.state(0), passage = work.readings[0].id || work.readings[0].passage;
  putStudentWriting(f.store, s.code, f.students[0].token, { requestId: randomUUID(), round: s.round, contentDigest: s.contentDigest, expectedRevision: 0, speeches: [], reflections: { [passage]: '남은 세 명이 함께 읽었어요.' } });
  rejected(() => putStudentWriting(f.store, s.code, f.students[3].token, { requestId: randomUUID(), round: s.round, contentDigest: s.contentDigest, expectedRevision: 0, speeches: [], reflections: { [passage]: '읽지 않은 대목' } }), 409, /읽은 뒤/);
  putStudentWriting(f.store, s.code, f.students[3].token, { requestId: randomUUID(), round: s.round, contentDigest: s.contentDigest, expectedRevision: 0, speeches: [], reflections: {} });
  const json = getTeacherWriting(f.store, f.code, f.teacher.token);
  assert.equal(json.rosterVersion, rosterVersion);
  assert.equal(json.participation[0].startedWith.count, 4); assert.equal(json.participation[0].excluded[0].stage, 'discuss');
  assert.deepEqual(json.records.find(r => r.participant === outId).participation.status, 'excluded');
  assert.deepEqual(json.records.find(r => r.participant !== outId).participation, { status: 'active' });
  const text = teacherWritingText(f.store, f.code, f.teacher.token).text;
  assert.match(text, /\[모둠 참여 인원 · 서버 기록\]/); assert.match(text, /1모둠 · 4명으로 시작 · 빠짐 학생13\(함께 이야기 단계에서/);
  assert.match(text, /참여: 함께 이야기 단계에서 이번 활동에서 빠짐/); assert.match(text, /빠진 학생 대신 프로그램이 고른 것은 없어요/);
  const legacy = fixture('dialogue', { counts: [4], roster: false });
  assert.equal(teacherWritingText(legacy.store, legacy.code, legacy.teacher.token).text.includes('모둠 참여 인원'), false);
  assert.equal('participation' in getTeacherWriting(legacy.store, legacy.code, legacy.teacher.token), false);
});

test('over HTTP: teacher roster commands are authorized, idempotent and scoped to one group', async () => {
  let now = 1_000_000; const store = new RoomStore({ clock: () => now });
  const server = createServer({ store }); await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (path, body, token) => { const r = await fetch(base + path, { method: body ? 'POST' : 'GET', headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) }); return { status: r.status, value: await r.json() }; };
  try {
    const created = await call('/api/classes', { ...engines.dialogue.input, groups: 2, rosterVersion, requestId: randomUUID() });
    assert.equal(created.status, 201);
    const code = created.value.snapshot.code, token = created.value.token, seats = [];
    for (let i = 0; i < 7; i++) seats.push((await call(`/api/classes/${code}/join`, { group: i < 3 ? 1 : 2, nickname: `학생${i}`, protocol: 7, requestId: randomUUID() })).value);
    const old = await call(`/api/classes/${code}/join`, { group: 2, nickname: '옛탭', protocol: 6, requestId: randomUUID() });
    assert.equal(old.status, 409);
    for (const seat of seats) {
      const s = (await call(`/api/rooms/${seat.snapshot.code}?protocol=7`, null, seat.token)).value.snapshot;
      assert.equal((await call(`/api/rooms/${s.code}/commands`, { type: 'ready', ready: true, protocol: 7, activityVersion: s.activityVersion, instanceId: s.instanceId, contentDigest: s.contentDigest, requestId: randomUUID(), round: s.round, beat: s.beat, configEpoch: s.configEpoch, version: s.version }, seat.token)).status, 200);
    }
    const ids = seats.slice(0, 3).map(s => s.snapshot.me), request = { type: 'start-three', group: 1, players: ids, requestId: randomUUID() };
    assert.equal((await call(`/api/classes/${code}/commands`, request, seats[0].token)).status, 401, 'a student token is not a teacher');
    const first = await call(`/api/classes/${code}/commands`, request, token);
    assert.equal(first.status, 200); assert.equal(first.value.snapshot.groups[0].phase, 'playing'); assert.equal(first.value.snapshot.groups[1].phase, 'lobby');
    assert.deepEqual((await call(`/api/classes/${code}/commands`, request, token)).value.snapshot.groups[0].participation, first.value.snapshot.groups[0].participation);
    assert.equal((await call(`/api/classes/${code}/commands`, { ...request, players: ids.slice(0, 2) }, token)).status, 400);
    assert.equal((await call(`/api/classes/${code}/commands`, { type: 'exclude', group: 1, player: ids[0], requestId: randomUUID() }, token)).status, 409);
  } finally { await new Promise(r => server.close(r)); }
});
