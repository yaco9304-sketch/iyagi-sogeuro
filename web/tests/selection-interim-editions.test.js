import { renderLegacy } from './render-legacy-scene.mjs';
// The r2 wording and court v3 served before two lines were corrected: what was saved or opened on them stays on them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { TokkiExperience, tokkiScript, tokkiScriptR1, tokkiScriptInterim } from '../dist/tokki-experience.js';
import { ExperienceRecords } from '../dist/experience-records.js';
import { enterCourt, applyAction } from '../dist/tokki-experience-engine.js';
import { characterScript } from '../dist/character-script.js';
import { tokkiCourtWorkV3, tokkiCourtWorkV3Interim } from '../dist/tokki-court-class.js';
import { dialogueDefinitions, dialogueDefinitionFor, dialogueForRole, dialogueRecordCurrent, dialogueStartIds, dialogueNextIds, replayDialogue, rosterVersion } from '../dist/dialogue-activity.js';
import { RoomStore } from '../server/room-store.js';
import { createClassroom, joinClassroom, classroomCommand } from '../server/classroom-store.js';
import { putStudentWriting, teacherWritingText } from '../server/class-writing-store.js';

const interimDigest = 'tokki-court-class-v3#8a7bca43', correctedDigest = 'tokki-court-class-v3#c09282bb';
const interimSolo = 'tokki-palace-experience-v5#5831082a', correctedSolo = 'tokki-palace-experience-v5#345703e2';
const interimLine = '왕께서 병을 고치실 수 있으니', correctedLine = '보탬이 되니';
const activityVersion = 'tokki-court-dialogue-v3';
const memory = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }; };

test('the interim reading is the file that was served, and reproduces the digests it was served under', () => {
  const sha = createHash('sha256').update(readFileSync(new URL('../dist/tokki-experience-data-v5r2-interim.js', import.meta.url))).digest('hex');
  assert.equal(sha, '5c38c7b86afdc28263b44056a41abce616e5d6c88c33aff3616deed361e330f0');
  assert.equal(tokkiScriptInterim, interimSolo); assert.equal(tokkiScript, correctedSolo); assert.equal(tokkiScriptR1, 'tokki-palace-experience-v5#05cb3927');
  assert.equal(characterScript(tokkiCourtWorkV3Interim), interimDigest); assert.equal(characterScript(tokkiCourtWorkV3), correctedDigest);
});

for (const [name, script, expected, pages] of [['r1', tokkiScriptR1, '수궁으로 돌아간다', 3], ['interim r2', tokkiScriptInterim, interimLine, 4], ['corrected r2', tokkiScript, correctedLine, 4]]) {
  test(`solo ${name}: resumes its own reading and saves back to it`, () => {
    const storage = memory(), store = new ExperienceRecords(storage), old = new TokkiExperience(store);
    old.script = script; old.attempt = enterCourt(old.attempt);
    old.attempt = applyAction(old.attempt, 'claim', old.attempt.state.revision, '내가 전한 말');
    old.page = 'play'; old.selected = 'ask-turtle'; old.editing = true; old.drafts[old.draftKey()] = '쓰던 초안'; old.draftEdits[old.draftKey()] = true; old.persist();
    const saved = store.get(old.attempt.id);
    const now = new TokkiExperience(store); assert(now.restorable(saved)); now.restore(saved);
    assert.equal(now.script, script); assert.equal(now.drafts[now.draftKey()], '쓰던 초안'); assert.equal(now.selected, 'ask-turtle');
    assert.equal(now.attempt.state.history[0].speech, '내가 전한 말');
    assert.equal(now.originalPages.length, pages); assert(JSON.stringify(now.originalPages).includes(expected));
    now.drafts[now.draftKey()] = '더 쓴 초안'; now.persist();
    assert.equal(store.get(old.attempt.id).script, script, 'saving again stays on the same reading');
    now.reset(); assert.equal(now.script, correctedSolo, 'a new activity reads the corrected r2');
    assert.equal(new TokkiExperience(store).restorable({ ...saved, script: 'tokki-palace-experience-v5#00000000' }), false, 'an unknown reading is not resumed');
  });
}

test('only an exact registered digest of the same activity, work and role selects the earlier class manuscript', () => {
  const base = { activityVersion, episode: 'palace-draft-v4', role: 'rabbit' };
  assert.equal(dialogueDefinitionFor(base).digest, correctedDigest, 'without a stored digest, as when opening a class, it is the current one');
  assert.equal(dialogueDefinitionFor({ ...base, contentDigest: correctedDigest }).digest, correctedDigest);
  assert.equal(dialogueDefinitionFor({ ...base, contentDigest: interimDigest }).digest, interimDigest);
  assert.equal(dialogueDefinitionFor({ ...base, contentDigest: interimDigest }).work, tokkiCourtWorkV3Interim);
  for (const contentDigest of ['tokki-court-class-v3#00000000', 'tokki-court-class-v1#48d5f94f', '', undefined]) assert.equal(dialogueDefinitionFor({ ...base, contentDigest }).work, tokkiCourtWorkV3, 'an unlisted digest never picks an old manuscript');
  assert.equal(dialogueDefinitionFor({ ...base, role: 'king', contentDigest: interimDigest }), null);
  assert.equal(dialogueDefinitionFor({ ...base, episode: 'happy-prince-v1', contentDigest: interimDigest }), null);
  assert.equal(dialogueDefinitionFor({ activityVersion: 'tokki-court-dialogue-v2', episode: 'palace-draft-v4', role: 'rabbit', contentDigest: interimDigest }).digest, 'tokki-court-class-v2#4dc2031f', 'another activity id ignores it');
  assert.equal(Object.keys(dialogueDefinitions).filter(id => !dialogueDefinitions[id].roleLearning).length, 29); assert.equal(dialogueDefinitions[activityVersion].digest, correctedDigest);
  assert.equal(dialogueForRole('palace-draft-v4', 'rabbit').digest, correctedDigest, 'new classes use the corrected manuscript');
  const record = script => ({ kind: 'classroom-dialogue', work: 'palace-draft-v4', role: 'rabbit', script });
  assert(dialogueRecordCurrent(record(interimDigest))); assert(dialogueRecordCurrent(record(correctedDigest)));
  assert.equal(dialogueRecordCurrent(record('tokki-court-class-v2#4dc2031f')), false, 'older class records stay as they were');
  assert.equal(dialogueRecordCurrent(record('tokki-court-class-v3#00000000')), false);
});

const openClass = (store, digest) => {
  const teacher = createClassroom(store, { episode: 'palace-draft-v4', role: 'rabbit', groups: 1, requestId: randomUUID(), rosterVersion, activityVersion, writingVersion: 'class-writing-v1' });
  const code = store.classrooms[teacher.snapshot.code].groups[0];
  assert.equal(store.rooms[code].contentDigest, correctedDigest, 'a class opened now is always the corrected one');
  if (digest) store.rooms[code].contentDigest = digest; // canonical fixture: a room as the interim build stored it
  const students = Array.from({ length: 4 }, (_, i) => joinClassroom(store, teacher.snapshot.code, { group: 1, nickname: `학생${i}`, protocol: 8, requestId: randomUUID() }));
  return { teacher, students, code };
};
const sender = (store, students) => (i, type, fields = {}) => {
  const s = store.get(students[i].snapshot.code, students[i].token, 8);
  return store.command(s.code, students[i].token, { type, protocol: 8, instanceId: s.instanceId, contentDigest: s.contentDigest, activityVersion: s.activityVersion, requestId: randomUUID(), round: s.round, beat: s.beat, configEpoch: s.configEpoch, version: s.version, ...fields });
};

for (const [name, digest, stored, line, other] of [['interim', interimDigest, interimDigest, interimLine, correctedLine], ['corrected', undefined, correctedDigest, correctedLine, interimLine]]) {
  test(`a ${name} v3 class runs on its own manuscript through a restart, writing and the teacher's text`, () => {
    const dir = mkdtempSync(join(tmpdir(), 'iyagi-interim-'));
    try {
      const file = join(dir, 'rooms.json');
      let store = new RoomStore({ file });
      const { teacher, students, code } = openClass(store, digest);
      store.persist(store.rooms);
      let send = sender(store, students);
      for (let i = 0; i < 4; i++) send(i, 'ready', { ready: true });
      classroomCommand(store, teacher.snapshot.code, teacher.token, { type: 'start', requestId: randomUUID() });
      const definition = dialogueDefinitionFor(store.rooms[code]);
      assert.equal(definition.digest, stored);
      const first = dialogueStartIds(definition)[0];
      for (let i = 0; i < 4; i++) send(i, 'first', { action: first });
      for (let i = 0; i < 4; i++) send(i, 'discussion-done');
      for (let i = 0; i < 4; i++) send(i, 'final', { action: first });
      store = new RoomStore({ file }); send = sender(store, students);
      classroomCommand(store, teacher.snapshot.code, teacher.token, { type: 'resume', requestId: randomUUID() });
      const resumed = store.get(students[0].snapshot.code, students[0].token, 8);
      assert.equal(resumed.contentDigest, stored); assert.equal(resumed.contentChanged, undefined);
      const walk = i => { for (let guard = 0; guard < 8; guard++) { const s = store.get(students[i].snapshot.code, students[i].token, 8), next = dialogueNextIds(s.current.dialogue.actions, definition); if (!next.length) break; send(i, 'dialogue-action', { action: next[0], dialogueRevision: s.current.dialogue.actions.length }); } };
      for (let i = 0; i < 4; i++) walk(i);
      for (let i = 0; i < 4; i++) send(i, 'read');
      const compare = store.get(students[0].snapshot.code, students[0].token, 8);
      assert.equal(compare.stage, 'compare');
      assert(replayDialogue(compare.current.dialogue.actions, undefined, dialogueDefinitionFor(compare)).state.history.length);
      const reading = definition.work.readings[2], passageId = reading.id || reading.passage;
      assert(JSON.stringify(reading.pages).includes(line)); assert(!JSON.stringify(reading.pages).includes(other));
      const body = { requestId: randomUUID(), round: compare.round, contentDigest: compare.contentDigest, expectedRevision: 0, speeches: [], reflections: { [passageId]: '토끼 말이 시원하면서 불안했다' } };
      const accepted = putStudentWriting(store, compare.code, students[0].token, body);
      assert.equal(accepted.script ?? stored, stored);
      assert.equal(Object.values(store.classrooms[teacher.snapshot.code].writings)[0].script, stored, 'the collected writing names the manuscript the class read');
      const wrong = { ...body, requestId: randomUUID(), expectedRevision: 1, contentDigest: stored === interimDigest ? correctedDigest : interimDigest };
      assert.throws(() => putStudentWriting(store, compare.code, students[0].token, wrong), /판본/);
      const text = teacherWritingText(store, teacher.snapshot.code, teacher.token).text;
      assert(text.includes('토끼 말이 시원하면서 불안했다')); assert(text.includes(line), 'the teacher reads the passage the class read'); assert(!text.includes(other));
      assert(!text.includes('제출 당시 판본이 지금 판본과 달라요'));
      classroomCommand(store, teacher.snapshot.code, teacher.token, { type: 'close', group: 1, requestId: randomUUID() });
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });
}

test('a room holding an unlisted digest is flagged as changed, not run on either manuscript', () => {
  const store = new RoomStore(), teacher = createClassroom(store, { episode: 'palace-draft-v4', role: 'rabbit', groups: 1, requestId: randomUUID(), rosterVersion, activityVersion, writingVersion: 'class-writing-v1' });
  store.rooms[store.classrooms[teacher.snapshot.code].groups[0]].contentDigest = 'tokki-court-class-v3#00000000';
  assert.throws(() => joinClassroom(store, teacher.snapshot.code, { group: 1, nickname: '학생', protocol: 8, requestId: randomUUID() }), /작품 자료가 바뀌었어요/);
});

test('the excerpt note is rendered text only: the prince manuscripts are unchanged and it stays out of the source lines', async () => {
  const { CharacterExperience } = await import('../dist/character-experience.js');
  const { characterWorkFor, princeConversationV3 } = await import('../dist/character-experience-data.js');
  assert.equal(characterScript(princeConversationV3), 'prince-conversation-v3#7121f818');
  const v2 = characterWorkFor('happy-prince-v1'); assert.equal(characterScript(v2), 'prince-conversation-v2#aec51b80');
  const note = 'data-source-note="excerpt"';
  const ui = new CharacterExperience(); ui.configure(princeConversationV3); ui.originalIndex = 2; ui.topic = 2; ui.sourcePage = 1;
  const rendered = renderLegacy(ui, 'source');
  assert.equal(rendered.split(note).length, 2); assert(rendered.includes('안내 · 중간의 일부 내용은 생략했어요.'));
  assert(rendered.indexOf(note) > rendered.lastIndexOf('data-original-kind'), 'it follows the excerpt');
  assert(!JSON.stringify(princeConversationV3.readings).includes('중간의 일부 내용'));
  for (let i = 0; i < 2; i++) { ui.topic=i; assert(!renderLegacy(ui, 'source').includes(note), 'other readings carry no note'); }
  const old = new CharacterExperience(); old.configure(v2);
  old.work.readings.forEach((_, i) => { old.topic=i; old.sourcePage = 0; assert(!renderLegacy(old, 'source').includes(note), 'the v2 reading is displayed as it was'); });
});
