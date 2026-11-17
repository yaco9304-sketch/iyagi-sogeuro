import { renderLegacy } from './render-legacy-scene.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomUUID, createHash } from 'node:crypto';
import { mayorGroundedWork, mayorGroundedWorkV2 } from '../dist/branch-grounding-short-data.js';
import { additionalSceneArt } from '../dist/scene-art-assets.js';
import { characterWorkFor } from '../dist/character-experience-data.js';
import { characterScript, characterRecordRestorable } from '../dist/character-script.js';
import { speakAsCharacter } from '../dist/character-experience-engine.js';
import { CharacterExperience } from '../dist/character-experience.js';
import { ExperienceRecords, recordText } from '../dist/experience-records.js';
import { dialogueDefinitions, dialogueForRole, dialogueDefinitionFor, rosterVersion } from '../dist/dialogue-activity.js';
import { RoomStore } from '../server/room-store.js';
import { createClassroom, joinClassroom, classroomCommand } from '../server/classroom-store.js';
import { putStudentWriting, teacherWritingText } from '../server/class-writing-store.js';

// Phase K remaining: the reviewed winter-square picture enters as a new edition. v1 (and its picture) stays for
// saved solo records and classes opened before; only new solo starts and new classes take v2.
const before = JSON.parse(readFileSync(new URL('../../output/development/revision-2026-11-07/phase-k-branch-grounding/remaining-claude/pre-art-digests.json', import.meta.url)));
const webp = new URL('../dist/assets/scenes/mayor-square-winter-pov-v2.webp', import.meta.url);

test('v2 differs from v1 only in its version and picture; every existing class digest stays', () => {
  const { version, art, ...rest } = mayorGroundedWorkV2, { version: v1, art: art1, ...rest1 } = mayorGroundedWork;
  assert.equal(version, 'mayor-grounded-conversation-v2'); assert.equal(v1, 'mayor-grounded-conversation-v1');
  assert.deepEqual(rest, rest1);
  assert.equal(art1.src, additionalSceneArt['happy-prince-v1']['prince-city'].src, 'v1 keeps the picture it was played with');
  assert.equal(art.src, 'assets/scenes/mayor-square-winter-pov-v2.webp'); assert(existsSync(webp));
  assert.equal(createHash('sha256').update(readFileSync(webp)).digest('hex'), 'fb49405c1486263779a957a55586ecf6b38f5d45d2b98d5b891f0204975a84ea');
  for (const [id, digest] of Object.entries(before.dialogues)) assert.equal(dialogueDefinitions[id].digest, digest, id);
  assert.deepEqual(Object.keys(dialogueDefinitions).filter(id => !dialogueDefinitions[id].roleLearning).filter(id => !before.dialogues[id]), ['mayor-grounded-dialogue-v2', 'child-grounded-dialogue-v1', 'swallow-grounded-dialogue-v1', 'tokki-court-dialogue-v3', 'prince-dialogue-v2', 'minister-dialogue-v2', 'changnam-dialogue-v2', 'teacher-perspective-dialogue-v2']);
  assert.equal(characterScript(mayorGroundedWork), 'mayor-grounded-conversation-v1#0c5ad524');
  assert.equal(characterWorkFor('happy-prince-v1', 'prince-mayor'), mayorGroundedWorkV2);
  assert.equal(dialogueForRole('happy-prince-v1', 'prince-mayor').activityVersion, 'mayor-grounded-dialogue-v2');
});

test('a v1 solo record stays readable as written; a new solo start shows the new picture and resumes', () => {
  const values = new Map(), storage = { getItem: k => values.get(k) || null, setItem: (k, v) => values.set(k, v), removeItem: k => values.delete(k) };
  const store = new ExperienceRecords(storage), old = new CharacterExperience(store); old.configure(mayorGroundedWork);
  old.attempt = speakAsCharacter(mayorGroundedWork, old.attempt, 'mg-ask', '내가 쓴 시장의 말'); old.page = 'finish'; old.persist();
  const saved = new ExperienceRecords(storage).get(old.attempt.id);
  assert(!characterRecordRestorable(saved), 'a v1 record is read-only now');
  assert(recordText(saved).includes('내가 쓴 시장의 말')); assert(recordText(saved).includes('알아봐야지요! 꼭 알아봐야지요!'));
  const now = new CharacterExperience(store); now.configure('happy-prince-v1', 'prince-mayor'); now.page = 'opening';
  assert(renderLegacy(now).includes('mayor-square-winter-pov-v2.webp')); assert(!renderLegacy(now).includes('prince-city-pov-v1.webp'));
  now.attempt = speakAsCharacter(mayorGroundedWorkV2, now.attempt, 'mg-meet'); now.page = 'finish'; now.persist();
  assert(characterRecordRestorable(new ExperienceRecords(storage).get(now.attempt.id)));
});

function classroom(store, activityVersion) {
  const teacher = createClassroom(store, { episode: 'happy-prince-v1', role: 'prince-mayor', groups: 1, requestId: randomUUID(), rosterVersion, activityVersion, writingVersion: 'class-writing-v1' });
  const students = Array.from({ length: 4 }, (_, i) => joinClassroom(store, teacher.snapshot.code, { group: 1, nickname: `학생${i}`, protocol: 8, requestId: randomUUID() }));
  return { teacher, students };
}
const sender = (store, students) => (i, type, fields = {}) => {
  const s = store.get(students[i].snapshot.code, students[i].token, 8);
  return store.command(s.code, students[i].token, { type, protocol: 8, instanceId: s.instanceId, contentDigest: s.contentDigest, activityVersion: s.activityVersion, requestId: randomUUID(), round: s.round, beat: s.beat, configEpoch: s.configEpoch, version: s.version, ...fields });
};
function play(store, students) {
  const send = sender(store, students);
  for (let i = 0; i < 4; i++) send(i, 'final', { action: 'mg-ask' });
  for (let i = 0; i < 4; i++) send(i, 'read');
}
const writing = (store, student, digest, revision = 0, text = '보석이 어디 갔는지 알아보겠소') => {
  const s = store.get(student.snapshot.code, student.token, 8);
  return putStudentWriting(store, student.snapshot.code, student.token, { requestId: randomUUID(), round: s.round, contentDigest: digest, expectedRevision: revision,
    speeches: [{ requestId: s.current.dialogue.actions[0].requestId, text }], reflections: { 'mayor-shabby-statue': '시의원들은 따라 하기만 한다.' } });
};

test('a v1 class in progress keeps v1 through a restart: writing is accepted and the teacher download keeps it; a new class takes v2', () => {
  const dir = mkdtempSync(join(tmpdir(), 'iyagi-mayor-art-'));
  try {
    const file = join(dir, 'rooms.json');
    let store = new RoomStore({ file });
    const { teacher, students } = classroom(store, 'mayor-grounded-dialogue-v1');
    let send = sender(store, students);
    for (let i = 0; i < 4; i++) send(i, 'ready', { ready: true });
    classroomCommand(store, teacher.snapshot.code, teacher.token, { type: 'start', requestId: randomUUID() });
    for (let i = 0; i < 4; i++) send(i, 'first', { action: 'mg-ask' });
    for (let i = 0; i < 4; i++) send(i, 'discussion-done');
    store = new RoomStore({ file }); send = sender(store, students);
    assert.equal(store.get(students[0].snapshot.code, students[0].token, 8).pauseReason, 'server-restart');
    classroomCommand(store, teacher.snapshot.code, teacher.token, { type: 'resume', requestId: randomUUID() });
    play(store, students);
    const room = store.get(students[0].snapshot.code, students[0].token, 8);
    assert.equal(room.activityVersion, 'mayor-grounded-dialogue-v1'); assert.equal(room.contentDigest, before.dialogues['mayor-grounded-dialogue-v1']);
    assert.equal(dialogueDefinitionFor(room).work, mayorGroundedWork);
    assert.equal(writing(store, students[0], room.contentDigest).revision, 1);
    store = new RoomStore({ file });
    assert.equal(writing(store, students[0], room.contentDigest, 1, '다시 고쳐 쓴 시장의 말').revision, 2);
    const { text } = teacherWritingText(store, teacher.snapshot.code, teacher.token);
    assert(text.includes('다시 고쳐 쓴 시장의 말')); assert(text.includes('시의원들은 따라 하기만 한다.')); assert(text.includes('mayor-grounded-conversation-v1'));

    const fresh = new RoomStore(), current = classroom(fresh, dialogueForRole('happy-prince-v1', 'prince-mayor').activityVersion), go = sender(fresh, current.students);
    for (let i = 0; i < 4; i++) go(i, 'ready', { ready: true });
    classroomCommand(fresh, current.teacher.snapshot.code, current.teacher.token, { type: 'start', requestId: randomUUID() });
    for (let i = 0; i < 4; i++) go(i, 'first', { action: 'mg-ask' });
    for (let i = 0; i < 4; i++) go(i, 'discussion-done');
    play(fresh, current.students);
    const now = fresh.get(current.students[0].snapshot.code, current.students[0].token, 8);
    assert.equal(now.activityVersion, 'mayor-grounded-dialogue-v2'); assert.equal(dialogueDefinitionFor(now).work.art.src, 'assets/scenes/mayor-square-winter-pov-v2.webp');
    assert.equal(writing(fresh, current.students[0], now.contentDigest).revision, 1);
    // A submission naming the other edition is refused, as before.
    assert.throws(() => writing(fresh, current.students[1], before.dialogues['mayor-grounded-dialogue-v1']), /판본/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
