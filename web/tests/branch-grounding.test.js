import { renderLegacy } from './render-legacy-scene.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { fatherGroundedWork, shirtFriendGroundedWork, groundedWorks } from '../dist/branch-grounding-data.js';
import { roleDepthWorks } from '../dist/role-depth-data.js';
import { roleWorks } from '../dist/role-experience-data.js';
import { shirtFriendWork } from '../dist/shirt-friend-experience-data.js';
import { seamstressWork } from '../dist/seamstress-experience-data.js';
import { characterWorkFor, characterWorks } from '../dist/character-experience-data.js';
import { characterScript, characterRecordRestorable } from '../dist/character-script.js';
import { createCharacterAttempt, characterChoices, speakAsCharacter, characterMoment } from '../dist/character-experience-engine.js';
import { CharacterExperience } from '../dist/character-experience.js';
import { ExperienceRecords, recordText } from '../dist/experience-records.js';
import { dialogueDefinitions, dialogueForRole, dialogueDefinitionFor, replayDialogue, rosterVersion } from '../dist/dialogue-activity.js';
import { episodes } from '../dist/episode-registry.js';
import { RoomStore } from '../server/room-store.js';
import { createClassroom, joinClassroom, classroomCommand } from '../server/classroom-store.js';

// Phase K case A: two new editions change one reply each. Everything else, including the previous editions, stays.
const baseline = JSON.parse(readFileSync(new URL('../../output/development/revision-2026-11-07/phase-k-branch-grounding/pre-implementation-baseline.json', import.meta.url)));
const fatherV2 = roleDepthWorks.find(work => work.role === 'father');
const cases = [
  { now: fatherGroundedWork, before: fatherV2, first: 'hf-rule', second: 'hf-hear', classNow: 'father-perspective-dialogue-v3', classBefore: 'father-perspective-dialogue-v2',
    text: '아까 법도를 넘는 말은 삼가라 하셨습니다. 어디까지 여쭈어도 되는지 몰라… 말씀을 고르기 어렵습니다.' },
  { now: shirtFriendGroundedWork, before: shirtFriendWork, first: 'cf-cold', second: 'cf-name', classNow: 'shirt-friend-dialogue-v2', classBefore: 'shirt-friend-dialogue-v1',
    text: '춥냐고 묻더니 이제는 이름 이야기구나. 좋아, 불러. 내가 지은 이름이니까. 그래도 오늘하고 내일까지만이야.' },
];
const route = (work, first, second, authored) => speakAsCharacter(work, speakAsCharacter(work, createCharacterAttempt(work), first), second, authored);

test('the pre-implementation baseline stays exact: sixteen class digests, thirteen solo manuscripts, five works and twenty roles', () => {
  for (const [id, old] of Object.entries(baseline.dialogue)) assert.equal(dialogueDefinitions[id].digest, old.digest, id);
  const editions = [...characterWorks, ...groundedWorks, ...roleDepthWorks, ...roleWorks, seamstressWork, shirtFriendWork];
  for (const old of baseline.solo) {
    const work = editions.find(w => w.episode === old.episode && w.role === old.role && w.version === old.version);
    assert(work, old.version); assert.equal(characterScript(work), old.script, old.version);
  }
  assert.deepEqual(episodes.map(e => ({ episode: e.id, roles: e.roles.map(r => r.id) })), baseline.catalogue);
  // Step A added two class definitions, step B two more (brother, mayor), the resumed step one (tokki court v2), the mayor picture edition v2 and the 2026-11-09 reading editions (tokki court v3, prince v2); none replaced an earlier one.
  assert.equal(Object.keys(dialogueDefinitions).filter(id => !dialogueDefinitions[id].roleLearning).length, Object.keys(baseline.dialogue).length + 13);
});

test('each new edition differs from its predecessor only in its version and the one reviewed reply', () => {
  for (const c of cases) {
    const expected = structuredClone(c.before); expected.version = c.now.version;
    expected.nodes.answer.choices.find(choice => choice.id === c.second).after[c.first].text = c.text;
    assert.deepEqual(c.now, expected, c.now.version);
    assert.notEqual(c.before.nodes.answer.choices.find(choice => choice.id === c.second).after[c.first].text, c.text);
    assert.equal(c.now.nodes.answer.choices.find(choice => choice.id === c.second).after[c.first].origin.kind, 'new');
  }
});

test('new starts choose the new editions; the previous class definitions remain for rooms that saved them', () => {
  for (const c of cases) {
    assert.equal(characterWorkFor(c.now.episode, c.now.role), c.now);
    assert.equal(dialogueForRole(c.now.episode, c.now.role).activityVersion, c.now.role === 'father' ? 'father-role-learning-dialogue-v1' : c.classNow);
    assert.equal(dialogueDefinitions[c.classNow].digest, characterScript(c.now));
    assert.equal(dialogueDefinitions[c.classBefore].work, c.before);
    assert.equal(dialogueDefinitionFor({ activityVersion: c.classBefore, episode: c.now.episode, role: c.now.role }).work, c.before);
  }
});

test('every choice combination hears the same reply as before except the reviewed one, in example and authored modes', () => {
  for (const c of cases) {
    for (const first of characterChoices(c.now, createCharacterAttempt(c.now))) {
      const halfway = speakAsCharacter(c.now, createCharacterAttempt(c.now), first.id);
      for (const second of characterChoices(c.now, halfway)) {
        const now = route(c.now, first.id, second.id), before = route(c.before, first.id, second.id);
        const reviewed = first.id === c.first && second.id === c.second;
        assert.equal(now.state.last.text, reviewed ? c.text : before.state.last.text, `${first.id}/${second.id}`);
        assert.equal(now.state.end, before.state.end);
        // Typed words keep the selected meaning; the reply follows the meaning, not an understanding of the words.
        const typed = route(c.now, first.id, second.id, '<b>내가 쓴 말</b>');
        assert.equal(typed.state.last.text, now.state.last.text); assert.equal(typed.state.history[1].speech, '<b>내가 쓴 말</b>');
        assert.equal(characterMoment(c.now, now, c.now.readings[0].passage).response, now.state.last.text);
      }
    }
    const ui = new CharacterExperience(); ui.configure(c.now); ui.attempt = route(c.now, c.first, c.second);
    assert(renderLegacy(ui, 'comparison').includes(c.text));
  }
});

test('a record saved under the previous edition stays readable and downloadable but is never replayed with the new reply', () => {
  for (const c of cases) {
    const values = new Map(), storage = { getItem: k => values.get(k) || null, setItem: (k, v) => values.set(k, v), removeItem: k => values.delete(k) };
    const store = new ExperienceRecords(storage), old = new CharacterExperience(store); old.configure(c.before);
    old.attempt = route(c.before, c.first, c.second); old.page = 'finish'; old.persist();
    const saved = store.get(old.attempt.id);
    assert(!characterRecordRestorable(saved), 'a previous-edition record is read-only now');
    const text = recordText(saved), oldReply = c.before.nodes.answer.choices.find(choice => choice.id === c.second).after[c.first].text;
    assert(text.includes(oldReply)); assert(!text.includes(c.text));
    const current = new CharacterExperience(new ExperienceRecords(storage)); current.configure(c.now);
    current.attempt = route(c.now, c.first, c.second); current.page = 'finish'; current.persist();
    assert(characterRecordRestorable(new ExperienceRecords(storage).get(current.attempt.id)), 'a new-edition record resumes');
  }
});

function classroom(store, c, activityVersion) {
  const teacher = createClassroom(store, { episode: c.now.episode, role: c.now.role, groups: 1, requestId: randomUUID(), rosterVersion, activityVersion, writingVersion: 'class-writing-v1' });
  const students = Array.from({ length: 4 }, (_, i) => joinClassroom(store, teacher.snapshot.code, { group: 1, nickname: `학생${i}`, protocol: 8, requestId: randomUUID() }));
  return { teacher, students };
}
const sender = (store, students) => (i, type, fields = {}) => {
  const s = store.get(students[i].snapshot.code, students[i].token, 8);
  return store.command(s.code, students[i].token, { type, protocol: 8, instanceId: s.instanceId, contentDigest: s.contentDigest, activityVersion: s.activityVersion, requestId: randomUUID(), round: s.round, beat: s.beat, configEpoch: s.configEpoch, version: s.version, ...fields });
};

test('an old-edition class keeps its definition through progress, a server restart and completion; a new class uses the new edition', () => {
  const dir = mkdtempSync(join(tmpdir(), 'iyagi-grounding-'));
  try {
    for (const c of cases) {
      const file = join(dir, `${c.now.role}.json`);
      let store = new RoomStore({ file });
      const { teacher, students } = classroom(store, c, c.classBefore);
      let send = sender(store, students);
      for (let i = 0; i < 4; i++) send(i, 'ready', { ready: true });
      classroomCommand(store, teacher.snapshot.code, teacher.token, { type: 'start', requestId: randomUUID() });
      for (let i = 0; i < 4; i++) send(i, 'first', { action: c.first });
      for (let i = 0; i < 4; i++) send(i, 'discussion-done');
      for (let i = 0; i < 4; i++) send(i, 'final', { action: c.first });
      send(0, 'dialogue-action', { action: c.second, dialogueRevision: 1 });
      // Restart the server from the saved file in the middle of the dialogue.
      store = new RoomStore({ file }); send = sender(store, students);
      // A restart pauses the class ('server-restart'); the teacher resumes it, as in a real lesson.
      assert.equal(store.get(students[0].snapshot.code, students[0].token, 8).pauseReason, 'server-restart');
      classroomCommand(store, teacher.snapshot.code, teacher.token, { type: 'resume', requestId: randomUUID() });
      const resumed = store.get(students[0].snapshot.code, students[0].token, 8);
      assert.equal(resumed.activityVersion, c.classBefore); assert.equal(resumed.contentDigest, dialogueDefinitions[c.classBefore].digest);
      for (let i = 1; i < 4; i++) send(i, 'dialogue-action', { action: c.second, dialogueRevision: 1 });
      for (let i = 0; i < 4; i++) send(i, 'read');
      const done = store.get(students[0].snapshot.code, students[0].token, 8);
      assert.equal(done.stage, 'compare');
      const heard = replayDialogue(done.current.dialogue.actions, undefined, dialogueDefinitionFor(done)).state.last.text;
      assert.equal(heard, c.before.nodes.answer.choices.find(choice => choice.id === c.second).after[c.first].text);
      assert.notEqual(heard, c.text);

      const fresh = classroom(new RoomStore(), c, dialogueForRole(c.now.episode, c.now.role).activityVersion);
      assert.equal(fresh.students[0].snapshot.activityVersion, c.now.role === 'father' ? 'father-role-learning-dialogue-v1' : c.classNow);
    }
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
