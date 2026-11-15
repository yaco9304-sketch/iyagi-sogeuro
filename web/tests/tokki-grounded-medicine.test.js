import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { createExperience, enterCourt, availableActions, applyAction, outcome, legacyVersion, currentVersion } from '../dist/tokki-experience-engine.js';
import * as legacyData from '../dist/tokki-experience-data.js';
import * as groundedData from '../dist/tokki-experience-data-v5.js';
import { TokkiExperience, tokkiScript } from '../dist/tokki-experience.js';
import { contentDigest } from '../dist/content-digest.js';
import { ExperienceRecords, recordText } from '../dist/experience-records.js';
import { tokkiCourtWork, tokkiCourtWorkV2 } from '../dist/tokki-court-class.js';
import { characterScript } from '../dist/character-script.js';
import { dialogueDefinitions, dialogueForRole, dialogueDefinitionFor, replayDialogue, dialogueNextIds, rosterVersion } from '../dist/dialogue-activity.js';
import { RoomStore } from '../server/room-store.js';
import { createClassroom, joinClassroom, classroomCommand } from '../server/classroom-store.js';

// Phase K resume: in the base scan the Dragon King says every medicine has failed (PDF 20) and the Taoist named
// only the rabbit's liver (PDF 3). v5 keeps the student's other-medicine proposal but the King no longer grants it.
const before = JSON.parse(readFileSync(new URL('../../output/development/revision-2026-11-07/phase-k-branch-grounding/resume-claude/pre-change-digests.json', import.meta.url)));
const medicine = ['help', 'search', 'clarify'];
const leaves = (a, trail = []) => outcome(a) ? [[trail, a]]
  : [...(a.state.place === 'foyer' ? leaves(enterCourt(a), trail) : []), ...availableActions(a).flatMap(id => leaves(applyAction(a, id), [...trail, id]))];

test('the v4 solo manuscript, the v1 court class and every other class digest stay exactly as before', () => {
  assert.equal(`${legacyData.version}#${contentDigest({ ...legacyData })}`, before.tokkiScript);
  assert.equal(characterScript(tokkiCourtWork), before.tokkiCourtV1);
  for (const [id, digest] of Object.entries(before.dialogues)) assert.equal(dialogueDefinitions[id].digest, digest, id);
  // The later mayor picture edition (Phase K remaining) is the only other addition.
  assert.deepEqual(Object.keys(dialogueDefinitions).filter(id => !dialogueDefinitions[id].roleLearning).filter(id => !before.dialogues[id]), ['tokki-court-dialogue-v2', 'mayor-grounded-dialogue-v2', 'child-grounded-dialogue-v1', 'swallow-grounded-dialogue-v1', 'tokki-court-dialogue-v3', 'prince-dialogue-v2', 'minister-dialogue-v2', 'changnam-dialogue-v2', 'teacher-perspective-dialogue-v2']);
  assert.match(tokkiScript, /^tokki-palace-experience-v5#/); assert.notEqual(tokkiScript, before.tokkiScript);
});

test('v5 differs from v4 only where the rabbit offers another medicine; no such route sends the rabbit away', () => {
  const old = leaves(createExperience(legacyVersion)), now = leaves(createExperience(currentVersion));
  assert.equal(old.length, 108); assert.equal(now.length, 108);
  const byTrail = new Map(old.map(([trail, a]) => [trail.join(' '), a]));
  let changed = 0;
  for (const [trail, a] of now) {
    const legacy = byTrail.get(trail.join(' ')); assert(legacy, trail.join(' '));
    a.state.history.forEach((h, i) => {
      const was = legacy.state.history[i];
      assert.equal(h.action, was.action); assert.equal(h.speech, was.speech);
      if (medicine.includes(h.action)) { if (h.response !== was.response) changed++; }
      else assert.equal(h.response, was.response, `${trail.join(' ')} #${i}`);
    });
    if (trail.includes('search')) { assert.equal(outcome(legacy).id, 'search'); assert.equal(outcome(a).id, 'refused'); assert.equal(a.state.agreement, null); }
    else assert.equal(outcome(a).id, outcome(legacy).id);
    if (trail.some(id => medicine.includes(id)) && outcome(a).id === 'escort') assert(trail.includes('claim'), 'only the liver claim can lead to departure');
  }
  assert(changed > 0);
  for (const [, a] of now) assert(!a.state.history.some(h => /알아보거라|자라도 함께 가라/.test(h.response)));
});

test('the King answers only with what he knows: failed medicines, the Taoist and what the turtle said aloud', () => {
  const help = applyAction(enterCourt(createExperience()), 'help');
  assert.equal(help.state.last.text, groundedData.medicineReplies.help);
  assert.match(help.state.last.text, /온갖 약이 듣지 않았다/); assert.match(help.state.last.text, /도사/);
  assert.equal(help.state.last.origin.kind, 'adapted'); assert.match(help.state.last.origin.location, /PDF 3·20쪽/);
  const refused = applyAction(help, 'search');
  assert.equal(refused.state.place, 'ended'); assert.equal(outcome(refused).id, 'refused');
  assert.equal(refused.state.last.origin.kind, 'new');
  assert(outcome(refused).text.startsWith(refused.state.last.text.split(' 용왕')[0]));
  assert.match(outcome(refused).text, /용궁에 남았다/);
  // "Inside" reaches the King only after the turtle says it in court.
  let a = enterCourt(applyAction(createExperience(), 'protest'));
  assert(!a.state.heard.king.includes('inside'));
  a = applyAction(a, 'claim'); assert.equal(a.state.suspicion, 2);
  a = applyAction(a, 'clarify');
  assert.match(a.state.last.text, /몸 안에 있겠구나/); assert.deepEqual(availableActions(a), ['search', 'stop']);
  assert.equal(outcome(applyAction(a, 'search')).id, 'refused');
});

test('a saved v4 solo record stays readable and downloadable as it was, while a v5 record resumes', () => {
  const values = new Map(), storage = { getItem: k => values.get(k) || null, setItem: (k, v) => values.set(k, v), removeItem: k => values.delete(k) };
  const store = new ExperienceRecords(storage), ui = new TokkiExperience(store);
  ui.attempt = applyAction(applyAction(enterCourt(createExperience(legacyVersion)), 'help'), 'search'); ui.page = 'finish';
  const legacyScript = `${legacyData.version}#${contentDigest({ ...legacyData })}`;
  store.put({ ...ui.record('finished'), script: legacyScript });
  const saved = new ExperienceRecords(storage).get(ui.attempt.id);
  assert.equal(saved.script, legacyScript); assert(!new TokkiExperience().restorable(saved));
  const text = recordText(saved);
  assert(text.includes('“약이 듣는지 먼저 확인한다면 알아보거라. 자라도 함께 가라.”')); assert(!text.includes(groundedData.medicineReplies.search));
  const current = new TokkiExperience(store);
  current.attempt = applyAction(applyAction(enterCourt(createExperience()), 'help'), 'search'); current.page = 'finish'; current.persist();
  assert(new TokkiExperience().restorable(new ExperienceRecords(storage).get(current.attempt.id)));
});

test('court class v1 keeps the v4 routes; v2 and v3 follow v5, and v3 is the one new classes open', () => {
  const ends = d => { const out = new Set(); const walk = h => { const a = replayDialogue(h, undefined, d); if (a.state.place === 'ended') { out.add(a.state.end); return; } for (const action of dialogueNextIds(h, d)) walk([...h, { action, requestId: randomUUID() }]); }; walk([]); return [...out].sort(); };
  const v1 = dialogueDefinitions['tokki-court-dialogue-v1'], v2 = dialogueDefinitions['tokki-court-dialogue-v2'];
  assert.equal(v1.work, tokkiCourtWork); assert.equal(v2.work, tokkiCourtWorkV2);
  assert.deepEqual(ends(v1), ['end-escort', 'end-hold', 'end-search']);
  assert.deepEqual(ends(v2), ['end-escort', 'end-hold', 'end-refused']);
  const v3 = dialogueDefinitions['tokki-court-dialogue-v3'];
  assert.deepEqual(ends(v3), ends(v2));
  assert.equal(dialogueForRole('palace-draft-v4', 'rabbit').work, v3.work);
  assert.deepEqual(v3.work.readings.find(r => r.id === 'class-tokki-shore').actions, ['escort']);
  assert.deepEqual(v2.work.readings.find(r => r.id === 'class-tokki-shore').actions, ['escort']);
  assert.equal(v2.labels.lesson, v1.labels.lesson);
  assert.equal(v3.labels.lesson, v1.labels.lesson);
});

function classroom(store, activityVersion) {
  const teacher = createClassroom(store, { episode: 'palace-draft-v4', role: 'rabbit', groups: 1, requestId: randomUUID(), rosterVersion, activityVersion, writingVersion: 'class-writing-v1' });
  const students = Array.from({ length: 4 }, (_, i) => joinClassroom(store, teacher.snapshot.code, { group: 1, nickname: `학생${i}`, protocol: 8, requestId: randomUUID() }));
  return { teacher, students };
}
const sender = (store, students) => (i, type, fields = {}) => {
  const s = store.get(students[i].snapshot.code, students[i].token, 8);
  return store.command(s.code, students[i].token, { type, protocol: 8, instanceId: s.instanceId, contentDigest: s.contentDigest, activityVersion: s.activityVersion, requestId: randomUUID(), round: s.round, beat: s.beat, configEpoch: s.configEpoch, version: s.version, ...fields });
};
function playUntilRestart(store, activityVersion) {
  const { teacher, students } = classroom(store, activityVersion), send = sender(store, students);
  for (let i = 0; i < 4; i++) send(i, 'ready', { ready: true });
  classroomCommand(store, teacher.snapshot.code, teacher.token, { type: 'start', requestId: randomUUID() });
  for (let i = 0; i < 4; i++) send(i, 'first', { action: 'help' });
  for (let i = 0; i < 4; i++) send(i, 'discussion-done');
  for (let i = 0; i < 4; i++) send(i, 'final', { action: 'help' });
  send(0, 'dialogue-action', { action: 'search', dialogueRevision: 1 });
  return { teacher, students };
}

test('an old v1 court class keeps the v4 reply through progress, a server restart and completion; a new class refuses', () => {
  const dir = mkdtempSync(join(tmpdir(), 'iyagi-tokki-grounding-'));
  try {
    const file = join(dir, 'rooms.json');
    let store = new RoomStore({ file });
    const { teacher, students } = playUntilRestart(store, 'tokki-court-dialogue-v1');
    store = new RoomStore({ file }); const send = sender(store, students);
    assert.equal(store.get(students[0].snapshot.code, students[0].token, 8).pauseReason, 'server-restart');
    classroomCommand(store, teacher.snapshot.code, teacher.token, { type: 'resume', requestId: randomUUID() });
    const resumed = store.get(students[0].snapshot.code, students[0].token, 8);
    assert.equal(resumed.activityVersion, 'tokki-court-dialogue-v1'); assert.equal(resumed.contentDigest, before.dialogues['tokki-court-dialogue-v1']);
    for (let i = 1; i < 4; i++) send(i, 'dialogue-action', { action: 'search', dialogueRevision: 1 });
    for (let i = 0; i < 4; i++) send(i, 'read');
    const done = store.get(students[0].snapshot.code, students[0].token, 8);
    assert.equal(done.stage, 'compare');
    const old = replayDialogue(done.current.dialogue.actions, undefined, dialogueDefinitionFor(done));
    assert.equal(old.state.end, 'end-search'); assert.match(old.state.last.text, /알아보거라/);

    const fresh = new RoomStore(), current = playUntilRestart(fresh, dialogueForRole('palace-draft-v4', 'rabbit').activityVersion), send2 = sender(fresh, current.students);
    for (let i = 1; i < 4; i++) send2(i, 'dialogue-action', { action: 'search', dialogueRevision: 1 });
    for (let i = 0; i < 4; i++) send2(i, 'read');
    const now = fresh.get(current.students[0].snapshot.code, current.students[0].token, 8);
    assert.equal(now.activityVersion, 'rabbit-role-learning-dialogue-v1'); assert.equal(now.stage, 'compare');
    const replayed = replayDialogue(now.current.dialogue.actions, undefined, dialogueDefinitionFor(now));
    assert.equal(replayed.state.end, 'end-refused'); assert.equal(replayed.state.last.text, groundedData.medicineReplies.search);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
