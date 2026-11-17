import { renderLegacy } from './render-legacy-scene.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { shirtFriendWork as work, shirtFriendReading as reading } from '../dist/shirt-friend-experience-data.js';
import { characterWorkFor, characterWorks } from '../dist/character-experience-data.js';
import { roleWorks } from '../dist/role-experience-data.js';
import { roleDepthWorks } from '../dist/role-depth-data.js';
import { seamstressWork } from '../dist/seamstress-experience-data.js';
import { groundedWorks, shirtFriendGroundedWork } from '../dist/branch-grounding-data.js';
import { characterScript, characterRecordRestorable } from '../dist/character-script.js';
import { CharacterExperience } from '../dist/character-experience.js';
import { ExperienceRecords, recordText } from '../dist/experience-records.js';
import { createCharacterAttempt, characterChoices, characterResult, speakAsCharacter, characterMoment } from '../dist/character-experience-engine.js';
import { dialogueDefinitions, dialogueForRole, replayDialogue, rosterVersion } from '../dist/dialogue-activity.js';
import { roleActivityInfo } from '../dist/role-activity-info.js';
import { episodes } from '../dist/episode-registry.js';
import { RoomStore } from '../server/room-store.js';
import { createClassroom, joinClassroom } from '../server/classroom-store.js';
import { readingWritingVersion } from '../dist/class-writing-policy.js';
import { choiceScene } from '../dist/discussion-engine.js';

const baseline = JSON.parse(readFileSync(new URL('../../output/development/revision-2026-11-07/phase-h-shirt-friend/baseline.json', import.meta.url)));
const paths = (attempt = createCharacterAttempt(work)) => characterResult(work, attempt) ? [attempt]
  : characterChoices(work, attempt).flatMap(choice => paths(speakAsCharacter(work, attempt, choice.id)));

test('the same twenty-role catalogue offers a composite friend with two real speaking turns on all nine paths', () => {
  // Phase K: v1 is now kept for saved rooms and records; new starts choose the grounded edition.
  assert.equal(characterWorkFor(work.episode, work.role), shirtFriendGroundedWork);
  assert.equal(dialogueDefinitions['shirt-friend-dialogue-v1'].work, work);
  assert.equal(characterWorkFor(work.episode).role, 'shirt-changnam');
  assert.equal(dialogueForRole(work.episode, work.role).activityVersion, 'shirt-friend-dialogue-v2');
  assert.match(roleActivityInfo(work.episode, work.role).situation, /새로 만든 한 친구/);
  assert.equal(episodes.reduce((n, e) => n + e.roles.length, 0), 20);
  const ends = paths(); assert.equal(ends.length, 9);
  for (const attempt of ends) {
    assert.equal(attempt.state.history.length, 2);
    assert(attempt.state.history.every(step => step.origin.kind === 'new'));
    assert.equal(characterMoment(work, attempt, reading.passage), attempt.state.history[1]);
    const ui = new CharacterExperience(); ui.configure(work); ui.attempt = attempt;
    assert(renderLegacy(ui, 'comparison').includes(attempt.state.last.text));
    assert(!/잘했|정답|좋은 선택|가난이 해결/.test(characterResult(work, attempt).text));
  }
});

test('prior jokes, care and waiting leave different responses without disclosing the household story at entry', () => {
  for (const choice of work.nodes.beside.choices) assert(!/어머니|불이 나|이웃|집 사정/.test(choice.reply.text));
  const halfway = work.nodes.beside.choices.map(first => speakAsCharacter(work, createCharacterAttempt(work), first.id));
  for (const second of work.nodes.answer.choices) {
    const replies = halfway.map(attempt => speakAsCharacter(work, attempt, second.id).state.last.text);
    assert.equal(new Set(replies).size, 3);
  }
  const joking = speakAsCharacter(work, halfway[0], 'cf-story'), cold = speakAsCharacter(work, halfway[1], 'cf-story'), waited = speakAsCharacter(work, halfway[2], 'cf-story');
  assert.match(halfway[0].state.last.text, /갈아입을 일은 없/); // Changnam can still make a joke.
  // Care or patience is not paid in household information: no path tells the story the original keeps for the next day.
  for (const first of halfway) for (const second of work.nodes.answer.choices) assert(!/어머니|불이 나|이웃|집 사정|큰불/.test(speakAsCharacter(work, first, second.id).state.last.text));
  assert.match(joking.state.last.text, /만년 셔츠는 원래 없어지지 않아.*말하고 싶지 않아/);
  // Asked kindly, he repeats the cover he gave the teacher, which the next day's story makes rereadable.
  assert.match(cold.state.last.text, /오늘하고 내일만 없어.*형님이 사 준대/);
  assert.match(waited.state.last.text, /말하지 않아도 된다고 했잖아.*지금은 안 할래/);
  // His own cheerfulness about the name he coined survives.
  assert.match(speakAsCharacter(work, halfway[0], 'cf-name').state.last.text, /내가 지은 이름/);
  assert.match(work.sourceExplanation, /털어놓지 않아요.*다음 날.*거듭 물은 뒤에야/);
  assert.match(work.opening.join(' '), /오늘하고 내일만 없고.*용기를 배우라고/);
});

test('the four original pages distinguish changing laughter, time and summary; the invented friend never speaks in the original', () => {
  assert.equal(reading.pages.length, 4); assert.equal(reading.comparePage, 1);
  const texts = reading.pages.map(page => page.map(block => block.text).join(' '));
  assert.match(texts[0], /쾌활.*우스운 말/);
  assert.match(texts[1], /깔깔 웃었다.*웃음도 갑자기 사라졌다/);
  assert.match(texts[2], /그다음 날.*크게 웃기/);
  assert.match(texts[3], /보지 못하십니다.*훌쩍/);
  assert.deepEqual([...new Set(reading.pages.flat().filter(block => block.kind === 'speech').map(block => block.speaker))].sort(), ['선생님', '창남', '학생들']);
  // His day-one cover, the teacher's praise, the nickname change, the kind of laughter, and his lies to his mother.
  // The comparison page still ends on the silence; his answer opens the next page.
  assert.match(texts[1], /모두 생각했다\.$/);
  assert.match(texts[2], /^선생님이 눈물을 씻고 다정히 물었다\. 창남아! 정말 셔츠가 없니\? 오늘하고 내일만 없습니다\. 모레는 인천에서 형님이/);
  assert.match(texts[2], /용기와 의기.*비행가.*만년 셔츠.*고아원 학생 같아/);
  assert.match(texts[3], /거짓말.*거짓말쟁이/);
  assert.equal(reading.pages.flat().filter(block => block.text.startsWith('줄거리 요약:')).length, 3);
  assert(reading.reading.includes('줄거리 요약:'));
  for (const node of Object.values(work.nodes)) for (const choice of node.choices) assert(!reading.reading.includes(choice.speech));
});

test('drafts and selected meanings restore separately and exports preserve the actually heard reply', () => {
  const values = new Map(), storage = { getItem: key => values.get(key) || null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) };
  // Restoring a draft is a current-edition flow; v1 records are read-only (tests/branch-grounding.test.js).
  const current = shirtFriendGroundedWork;
  const store = new ExperienceRecords(storage), ui = new CharacterExperience(store); ui.configure(current); ui.page = 'play';
  ui.selected = 'cf-joke'; ui.openComposer(); ui.writeDraft('<b>지금은 웃고 싶지 않아.</b>'); ui.chooseMeaning('cf-wait'); ui.persist();
  const saved = store.get(ui.attempt.id); assert(characterRecordRestorable(saved));
  const restored = new CharacterExperience(new ExperienceRecords(storage)); restored.configure(current); restored.restore(saved);
  assert.equal(restored.draft, ui.draft); assert.equal(restored.selected, 'cf-wait'); assert(restored.commitAction(0));
  assert.equal(restored.attempt.state.last.text, work.nodes.beside.choices[2].reply.text);
  assert.equal(restored.attempt.state.history[0].speech, ui.draft);
  restored.selected = 'cf-stand'; assert(restored.commitAction(1));
  const text = recordText(restored.record('finished')); assert(text.includes(ui.draft)); assert(text.includes(restored.attempt.state.last.text));
  const definition = dialogueForRole(work.episode, work.role);
  assert.equal(replayDialogue(restored.attempt.state.history.map(step => ({ action: step.action })), undefined, definition).state.last.text, restored.attempt.state.last.text);
});

test('earlier fifteen dialogue editions, twelve solo manuscripts and five episodes remain unchanged; old short friend classrooms stay short', () => {
  for (const old of baseline.dialogues) assert.equal(dialogueDefinitions[old.activityVersion].digest, old.digest, old.activityVersion);
  // Look editions up by version: the current edition of a role may move on (phase K) while the old object stays exact.
  const editions = [...characterWorks, ...groundedWorks, ...roleDepthWorks, ...roleWorks, seamstressWork, work];
  for (const old of baseline.solo) assert.equal(characterScript(editions.find(w => w.episode === old.episode && w.role === old.role && w.version === old.script.split('#')[0])), old.script, old.role);
  for (const e of episodes) assert.equal(createHash('sha256').update(JSON.stringify(e)).digest('hex'), baseline.episodes.find(old => old.id === e.id).sha256);
  const store = new RoomStore(), teacher = createClassroom(store, { episode: work.episode, role: work.role, groups: 1, writingVersion: readingWritingVersion, rosterVersion, requestId: randomUUID() });
  const guest = joinClassroom(store, teacher.snapshot.code, { nickname: '옛친구활동', group: 1, protocol: 8, requestId: randomUUID() });
  const state = store.get(guest.snapshot.code, guest.token, 8);
  assert.equal(state.activityVersion, 'same-character-v1'); assert.equal(state.sharedRole, 'shirt-friend');
  assert.equal(choiceScene(state.episode, state.sharedRole).choices.length, 2);
  assert.equal(store.classrooms[teacher.snapshot.code].writingVersion, readingWritingVersion);
  assert.equal(store.rooms[guest.snapshot.code].activityVersion, 'same-character-v1');
});
