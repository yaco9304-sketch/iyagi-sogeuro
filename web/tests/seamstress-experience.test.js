import { renderLegacy } from './render-legacy-scene.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { seamstressWork as work, seamstressReading } from '../dist/seamstress-experience-data.js';
import { characterWorkFor, characterWorks } from '../dist/character-experience-data.js';
import { roleWorks } from '../dist/role-experience-data.js';
import { createCharacterAttempt, characterChoices, speakAsCharacter, characterMoment, characterResult } from '../dist/character-experience-engine.js';
import { characterScript, characterRecordRestorable } from '../dist/character-script.js';
import { CharacterExperience } from '../dist/character-experience.js';
import { ExperienceRecords } from '../dist/experience-records.js';
import { dialogueDefinitions, dialogueForRole, dialogueDefinitionFor, replayDialogue, rosterVersion } from '../dist/dialogue-activity.js';
import { episodes } from '../dist/episode-registry.js';
import { roleActivityInfo } from '../dist/role-activity-info.js';
import { RoomStore } from '../server/room-store.js';
import { createClassroom, joinClassroom, classroomCommand } from '../server/classroom-store.js';
import { putStudentWriting, getStudentWriting, getTeacherWriting, teacherWritingText } from '../server/class-writing-store.js';
import { choiceScene } from '../dist/discussion-engine.js';
import { readingWritingVersion } from '../dist/class-writing-policy.js';

const baseline = JSON.parse(readFileSync(new URL('../../output/development/revision-2026-11-07/phase-d-seamstress/baseline.json', import.meta.url)));
const paths = (attempt = createCharacterAttempt(work)) => characterResult(work, attempt) ? [attempt] : characterChoices(work, attempt).flatMap(c => paths(speakAsCharacter(work, attempt, c.id)));
const definition = dialogueForRole(work.episode, work.role);

test('the mother speaks twice in nine first-person paths; the first request affects an actual later reply', () => {
  assert.equal(characterWorkFor(work.episode, work.role), work);
  assert.equal(characterWorkFor(work.episode).role, 'prince-statue');
  assert.equal(paths().length, 9);
  assert.equal(new Set(paths().map(a => a.state.end)).size, 3);
  for (const attempt of paths()) {
    assert.equal(attempt.state.history.length, 2);
    assert.equal(characterMoment(work, attempt, seamstressReading.passage), attempt.state.history[1]);
    assert(attempt.state.history.every(h => h.origin.kind === 'new' && h.origin.note.includes('원작')));
    assert(!/나았다|완치|좋은 선택|정답/.test(characterResult(work, attempt).text));
    const ui = new CharacterExperience(); ui.configure(work); ui.attempt = attempt; ui.page = 'finish';
    const markup = renderLegacy(ui);
    assert(markup.includes(attempt.state.history[1].response));
    assert(markup.includes('잠들어 있어요') && markup.includes('현대어 옮김'));
    assert(!markup.includes('undefined'));
  }
  const replies = ['pm-fruit', 'pm-fan', 'pm-ask'].map(id => speakAsCharacter(work, speakAsCharacter(work, createCharacterAttempt(work), id), 'pm-pause').state.last.text);
  assert.equal(new Set(replies).size, 3);
});

test('the original mother has no invented speech; narration and the boy’s own assessment are distinguished', () => {
  const speeches = seamstressReading.pages.flat().filter(p => p.kind === 'speech');
  // Only people the original lets speak: the couple on the palace balcony and the boy. Never the mother.
  assert.deepEqual(speeches.map(p => p.speaker), ['연인', '아가씨', '아이']);
  assert(!speeches.some(p => /어머니|재봉사/.test(p.speaker)));
  // The balcony line the swallow hears on the way: the gown the mother is sewing, and what is said of seamstresses.
  assert.match(seamstressReading.reading, /시계꽃을 수놓으라고 맡겼는데, 재봉사들은 정말 게으르다니까/);
  assert.match(work.opening[0], /시계꽃/);
  // The comparison opens on the sleeping mother; the palace page is one page back.
  assert.match(seamstressReading.pages[seamstressReading.comparePage].map(p => p.text).join(' '), /몹시 지쳐 잠들어/);
  // The help asks; it does not settle what the boy's words mean.
  assert.match(seamstressReading.help, /알 수 있는 것과 아직 알 수 없는 것/);
  assert.match(seamstressReading.reading, /몹시 지쳐 잠들어 있었다/);
  assert.match(seamstressReading.reading, /골무 옆/);
  // “I must be getting better”: the boy's own guess, not a recovery; “a delicious slumber”, not a cure either.
  assert.match(seamstressReading.reading, /나아지고 있나 봐/);
  assert.match(seamstressReading.reading, /달콤한 잠에 빠져들었다/);
  assert(!/나았다|병이 다|완치/.test(seamstressReading.reading));
  // The page label fits every page: the swallow is no longer on the way once it reaches the house.
  assert(!/가는 길/.test(seamstressReading.time));
  // The lover's two “how wonderful” lines keep one shared word, as in the 1910 text.
  assert.match(seamstressReading.reading, /별들이 정말 멋지구나! 사랑의 힘도 정말 멋지지!/);
  // The opening keeps who the gown is for (“the loveliest of the Queen's maids-of-honour”), so students can link it themselves.
  assert.match(work.opening[0], /여왕의 시녀/);
  // Not every swallow reply promises help: the message path cannot promise what follows.
  assert.match(work.nodes.answer.choices.find(c => c.id === 'pm-message').reply.text, /약속할 수 없어요/);
  assert.match(work.sourceExplanation, /가상 체험/);
  assert.match(roleActivityInfo(work.episode, work.role).situation, /원작에서는 잠든/);
});

test('new writing keeps its own selected meaning and restores without silently replacing an old manuscript', () => {
  const values = new Map(), storage = { getItem: k => values.get(k) || null, setItem: (k, v) => values.set(k, v), removeItem: k => values.delete(k) };
  const store = new ExperienceRecords(storage), ui = new CharacterExperience(store); ui.configure(work);
  ui.page = 'play'; ui.selected = 'pm-fruit'; ui.openComposer(); ui.writeDraft('지금은 도움이 필요 없어요. <b>내가 쓴 말</b>'); ui.chooseMeaning('pm-fan');
  assert.equal(ui.draft, '지금은 도움이 필요 없어요. <b>내가 쓴 말</b>'); ui.persist();
  const saved = store.get(ui.attempt.id); assert(characterRecordRestorable(saved));
  const restored = new CharacterExperience(store); restored.configure(work); restored.restore(saved); assert.equal(restored.draft, ui.draft);
  assert(restored.commitAction(0));
  assert.equal(restored.attempt.state.history[0].action, 'pm-fan'); assert.equal(restored.attempt.state.history[0].speech, ui.draft);
  assert(!characterRecordRestorable({ ...saved, script: 'older-edition#different' }));
});

test('all previously shipped source objects, solo digests and twelve dialogue editions remain exact', () => {
  for (const e of episodes) assert.equal(createHash('sha256').update(JSON.stringify(e)).digest('hex'), baseline.episodes[e.id], e.id);
  for (const w of [...characterWorks, ...roleWorks]) assert.equal(characterScript(w), baseline.solo.find(b => b.episode === w.episode && b.role === w.role).script, w.role);
  for (const [id, digest] of Object.entries(baseline.dialogue)) assert.equal(dialogueDefinitions[id].digest, digest, id);
  assert.equal(episodes.length, 5); assert.equal(episodes.flatMap(e => e.roles).length, 20);
});

function fixture({ legacy = false } = {}) {
  const store = new RoomStore(), teacher = createClassroom(store, { episode: work.episode, role: work.role, groups: 1, requestId: randomUUID(), rosterVersion,
    ...(legacy ? { writingVersion: readingWritingVersion } : { activityVersion: definition.activityVersion, writingVersion: 'class-writing-v1' }) });
  const students = Array.from({ length: 4 }, (_, i) => joinClassroom(store, teacher.snapshot.code, { group: 1, nickname: `학생${i}`, protocol: 8, requestId: randomUUID() }));
  const state = i => store.get(students[i].snapshot.code, students[i].token, 8);
  const send = (i, type, fields = {}) => { const s = state(i); return store.command(s.code, students[i].token, { type, protocol: 8, instanceId: s.instanceId, contentDigest: s.contentDigest, activityVersion: s.activityVersion, requestId: randomUUID(), round: s.round, beat: s.beat, configEpoch: s.configEpoch, version: s.version, ...fields }); };
  for (let i = 0; i < 4; i++) send(i, 'ready', { ready: true });
  classroomCommand(store, teacher.snapshot.code, teacher.token, { type: 'start', requestId: randomUUID() });
  return { store, teacher, students, state, send };
}

test('a new teacher class replays the same mother paths and collects only explicitly submitted writing under its new edition', () => {
  assert.equal(definition.activityVersion, 'seamstress-dialogue-v1'); assert.equal(definition.digest, characterScript(work));
  const f = fixture(), firsts = ['pm-fruit', 'pm-fan', 'pm-ask', 'pm-fruit'];
  for (let i = 0; i < 4; i++) f.send(i, 'first', { action: firsts[i] });
  for (let i = 0; i < 4; i++) f.send(i, 'discussion-done');
  for (let i = 0; i < 4; i++) f.send(i, 'final', { action: firsts[i] });
  for (let i = 0; i < 4; i++) { f.send(i, 'dialogue-action', { action: 'pm-pause', dialogueRevision: 1 }); f.send(i, 'read'); }
  assert.equal(f.state(0).stage, 'compare');
  assert.equal(getTeacherWriting(f.store, f.teacher.snapshot.code, f.teacher.token).records.length, 0);
  const state = f.state(0), actions = state.current.dialogue.actions;
  const value = putStudentWriting(f.store, state.code, f.students[0].token, { requestId: randomUUID(), round: state.round, contentDigest: definition.digest, expectedRevision: 0,
    speeches: [{ requestId: actions[0].requestId, text: '아이가 먹고 싶은 것을 부탁하고 싶었어요.' }], reflections: { [seamstressReading.passage]: '원작에서는 어머니의 부탁을 듣지 못했어요.' } });
  assert.equal(value.record.script, definition.digest);
  assert.equal(getStudentWriting(f.store, f.state(1).code, f.students[1].token).record, null);
  const exported = teacherWritingText(f.store, f.teacher.snapshot.code, f.teacher.token).text;
  for (const line of seamstressReading.reading.split('\n\n')) assert(exported.includes(line));
  assert(exported.includes('원작에서는 어머니의 부탁을 듣지 못했어요.'));
  assert(!JSON.stringify(f.state(1)).includes('원작에서는 어머니의 부탁을 듣지 못했어요.'));
  assert.deepEqual(replayDialogue(actions, undefined, definition).state.history.map(h => h.response), state.current.paths[0].steps.map(h => h.response));
});

test('a preserved short mother classroom still offers its original choices and original three sources', () => {
  const f = fixture({ legacy: true }), state = f.state(0);
  assert.equal(dialogueDefinitionFor(state), null); assert.equal(state.activityVersion, 'same-character-v1');
  const choice = choiceScene(work.episode, work.role).choices[0]; assert.equal(choice.id, 'food-first');
  for (let i = 0; i < 4; i++) f.send(i, 'first', { action: choice.id });
  assert.equal(f.state(0).stage, 'discuss');
  assert.equal(f.state(0).contentDigest, state.contentDigest);
  assert.deepEqual(episodes.find(e => e.id === work.episode).passages.map(p => p.id), ['prince-feet', 'prince-night', 'prince-useful']);
});
