import { renderLegacy } from './render-legacy-scene.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { brotherGroundedWork, mayorGroundedWork, mayorGroundedWorkV2 } from '../dist/branch-grounding-short-data.js';
import { groundedWorks } from '../dist/branch-grounding-data.js';
import { roleDepthWorks } from '../dist/role-depth-data.js';
import { roleWorks } from '../dist/role-experience-data.js';
import { shirtFriendWork } from '../dist/shirt-friend-experience-data.js';
import { seamstressWork } from '../dist/seamstress-experience-data.js';
import { characterWorkFor, characterWorks } from '../dist/character-experience-data.js';
import { characterScript, characterRecordRestorable } from '../dist/character-script.js';
import { createCharacterAttempt, characterChoices, speakAsCharacter, characterMoment, characterResult } from '../dist/character-experience-engine.js';
import { CharacterExperience } from '../dist/character-experience.js';
import { ExperienceRecords, recordText } from '../dist/experience-records.js';
import { dialogueDefinitions, dialogueForRole, dialogueDefinitionFor, replayDialogue } from '../dist/dialogue-activity.js';
import { roleActivityInfo } from '../dist/role-activity-info.js';
import { episodes, getEpisode } from '../dist/episode-registry.js';
import { choiceScene } from '../dist/discussion-engine.js';
import { RoomStore } from '../server/room-store.js';

// Phase K step B: new one-turn manuscripts for the brother and the mayor. The shared short scenes stay.
const baseline = JSON.parse(readFileSync(new URL('../../output/development/revision-2026-11-07/phase-k-branch-grounding/pre-stage-b-baseline.json', import.meta.url)));
const reviewed = JSON.parse(readFileSync(new URL('../../output/development/revision-2026-11-07/phase-k-branch-grounding/selected-cases.json', import.meta.url))).cases;
const sha = text => createHash('sha256').update(text).digest('hex');
const cases = [
  { work: brotherGroundedWork, classId: 'brother-grounded-dialogue-v1', shared: { episode: 'honggildong-v3', scene: 'brother' } },
  // Phase K remaining: v2 differs from v1 only in the reviewed picture and is now the current edition; v1 stays (tokki-grounded-medicine / mayor-art tests).
  { work: mayorGroundedWorkV2, classId: 'mayor-grounded-dialogue-v2', shared: { episode: 'happy-prince-v1', scene: 'prince-city' } },
];

test('the pre-stage-B baseline stays exact: eighteen class digests, thirteen solo manuscripts, five works and twenty roles', () => {
  for (const [id, old] of Object.entries(baseline.dialogue)) assert.equal(dialogueDefinitions[id].digest, old.digest, id);
  const editions = [...characterWorks, ...groundedWorks, ...roleDepthWorks, ...roleWorks, seamstressWork, shirtFriendWork];
  for (const old of baseline.solo) assert.equal(characterScript(editions.find(w => w.episode === old.episode && w.role === old.role && w.version === old.version)), old.script, old.version);
  assert.deepEqual(episodes.map(e => ({ episode: e.id, roles: e.roles.map(r => r.id) })), baseline.catalogue);
  // Brother and mayor, the resumed Phase K tokki court v2, the mayor picture edition v2, then the 2026-11-09 tokki court v3 and prince v2 reading editions.
  assert.equal(Object.keys(dialogueDefinitions).filter(id => !dialogueDefinitions[id].roleLearning).length, Object.keys(baseline.dialogue).length + 11);
});

test('the shared short scenes the review pointed at are unchanged for saved rooms, friend rooms and the other short activities', () => {
  for (const id of ['brother-helps-counterfactual', 'mayor-helps-counterfactual']) {
    const c = reviewed.find(item => item.id === id), [episode, , scene, , choice] = c.unitId.split('/');
    const text = getEpisode(episode).scenes.find(s => s.id === scene).choices.find(ch => ch.id === choice).response;
    assert.equal(sha(text), c.unitSha256, id);
  }
  assert.deepEqual(choiceScene('honggildong-v3', 'brother').choices.map(c => c.id), ['stand-with', 'plan-together']);
  assert.deepEqual(choiceScene('happy-prince-v1', 'prince-mayor').choices.map(c => c.id), ['visit-home', 'gather-city']);
  // Friend-room cards still describe the shared short scene they play.
  assert.match(roleActivityInfo('happy-prince-v1', 'prince-mayor', { shared: true }).situation, /^도시의 어려운 사정을 전해 들었어요/);
  assert.match(roleActivityInfo('honggildong-v3', 'brother', { shared: true }).label, /짧은 각색/);
});

test('new starts choose the one-turn manuscripts: one turn, two choices, each with its own reply and ending', () => {
  for (const { work, classId } of cases) {
    assert.equal(characterWorkFor(work.episode, work.role), work);
    assert.equal(dialogueForRole(work.episode, work.role).activityVersion, classId);
    assert.equal(dialogueDefinitions[classId].digest, characterScript(work));
    assert.deepEqual(Object.keys(work.nodes), ['start']);
    const choices = characterChoices(work, createCharacterAttempt(work));
    assert.equal(choices.length, 2);
    const results = choices.map(choice => speakAsCharacter(work, createCharacterAttempt(work), choice.id));
    assert.equal(new Set(results.map(a => a.state.last.text)).size, 2);
    assert.equal(new Set(results.map(a => a.state.end)).size, 2);
    for (const attempt of results) {
      assert(characterResult(work, attempt)); assert.equal(attempt.state.history.length, 1);
      assert.equal(characterMoment(work, attempt, work.readings[0].passage), attempt.state.history[0]);
      const typed = speakAsCharacter(work, createCharacterAttempt(work), attempt.state.history[0].action, '<b>내가 직접 쓴 말</b>');
      assert.equal(typed.state.last.text, attempt.state.last.text); assert.equal(typed.state.history[0].speech, '<b>내가 직접 쓴 말</b>');
      const ui = new CharacterExperience(); ui.configure(work); ui.attempt = attempt; ui.page = 'finish';
      assert(renderLegacy(ui, 'comparison').includes(attempt.state.last.text)); assert(!renderLegacy(ui).includes('undefined'));
    }
  }
});

test('the grounded manuscripts do not hand over knowledge the speaker could not have or settle the conflict', () => {
  const brother = JSON.stringify(brotherGroundedWork.nodes) + JSON.stringify(brotherGroundedWork.endings);
  // The brother learns no future plan; neither choice grants the name, reconciles or decides the leaving.
  assert(!/활빈|도적|허락|화해|떠나기로|남기로/.test(brother));
  assert.deepEqual(brotherGroundedWork.nodes.start.choices.map(c => c.label), ['아버지께 함께 말씀드리자고 하기', '집안을 생각해 조금 더 참으라고 하기']);
  const mayor = JSON.stringify(mayorGroundedWork.opening) + JSON.stringify(mayorGroundedWork.nodes) + JSON.stringify(mayorGroundedWork.endings);
  // Nobody in the square knows what the prince and the swallow did; citizens do not take on roles by themselves.
  assert(!/제비|재봉사|아픈 아이|도우려|소식|다음 날|주민들과 역할/.test(mayor));
  assert.match(mayorGroundedWork.opening.join(' '), /루비가 빠지고 두 눈이 없다\. 금빛도 사라졌다\. 동상 발치에는 죽은 새가 있다/);
  assert.match(mayorGroundedWork.endings.ask.text + mayorGroundedWork.endings.meet.text, /따라 했다[\s\S]*새 동상을 누구 모습으로/);
  // The original readings: the elder son's own words, and the councillors who always agree and later quarrel.
  assert.match(brotherGroundedWork.readings[0].reading, /첫째는 나라를 위하고, 둘째는 아버지를 위하고, 셋째는 집안을 지키기 위함이다/);
  assert.match(mayorGroundedWork.readings[0].reading, /늘 시장의 말에 맞장구치는[\s\S]*서기가 그 제안을 적어 두었다[\s\S]*여전히 다투고 있었다/);
});

test('records: a new one-turn record resumes; the comparison keeps the reply actually heard in the export', () => {
  for (const { work } of cases) {
    const values = new Map(), storage = { getItem: k => values.get(k) || null, setItem: (k, v) => values.set(k, v), removeItem: k => values.delete(k) };
    const store = new ExperienceRecords(storage), ui = new CharacterExperience(store); ui.configure(work);
    ui.attempt = speakAsCharacter(work, ui.attempt, work.nodes.start.choices[1].id, '내가 쓴 첫 말'); ui.page = 'finish'; ui.persist();
    const saved = new ExperienceRecords(storage).get(ui.attempt.id);
    assert(characterRecordRestorable(saved));
    const text = recordText(saved); assert(text.includes('내가 쓴 첫 말')); assert(text.includes(ui.attempt.state.last.text));
  }
});

const sender = (store, code, tokens) => (i, type, fields = {}) => {
  const s = store.get(code, tokens[i], 4);
  return store.command(code, tokens[i], { type, protocol: 4, activityVersion: s.activityVersion, instanceId: s.instanceId, contentDigest: s.contentDigest, requestId: randomUUID(), round: s.round, beat: s.beat, configEpoch: s.configEpoch, version: s.version, ...fields });
};

test('a shared short friend room for the brother or the mayor keeps its old scene through progress, a restart and the finish', () => {
  const dir = mkdtempSync(join(tmpdir(), 'iyagi-grounding-b-'));
  try {
    for (const { work, shared } of cases) {
      const file = join(dir, `${work.role}.json`);
      let store = new RoomStore({ file });
      const host = store.create({ nickname: '진행자', protocol: 4, episode: shared.episode, requestId: randomUUID() }), code = host.snapshot.code, tokens = [host.token];
      for (let i = 1; i < 4; i++) tokens.push(store.join(code, { protocol: 4, requestId: randomUUID(), nickname: '친구' + i }).token);
      let send = sender(store, code, tokens);
      send(0, 'set-role', { role: work.role });
      for (let i = 0; i < 4; i++) send(i, 'ready', { ready: true });
      send(0, 'start');
      const scene = choiceScene(shared.episode, work.role); assert.equal(scene.id, shared.scene);
      for (let i = 0; i < 4; i++) send(i, 'first', { action: scene.choices[0].id });
      // Restart from the saved file in the middle of the activity.
      store = new RoomStore({ file }); send = sender(store, code, tokens);
      const resumed = store.get(code, tokens[0], 4);
      assert.equal(resumed.activityVersion, 'same-character-v1'); assert.equal(dialogueDefinitionFor(resumed), null);
      if (resumed.paused) send(0, 'resume');
      for (let i = 0; i < 4; i++) send(i, 'discussion-done');
      send(0, 'open-final');
      for (let i = 0; i < 4; i++) send(i, 'final', { action: scene.choices[1].id });
      for (let i = 0; i < 4; i++) send(i, 'read');
      let state = store.get(code, tokens[0], 4); assert.equal(state.stage, 'compare');
      const last = getEpisode(shared.episode).scenes.length - 1;
      if (state.current.page !== last) send(0, 'compare-page', { page: last });
      for (let i = 0; i < 4; i++) send(i, 'compare-done');
      send(0, 'open-wrap');
      for (let i = 0; i < 4; i++) send(i, 'done');
      state = store.get(code, tokens[0], 4);
      assert.equal(state.stage, 'wrap'); assert.equal(state.current.counts.done, 4);
      // The room's paths name the shared scene's own choice ids; the grounded manuscript's ids never appear.
      assert(JSON.stringify(state.current).includes(scene.choices[1].id)); assert(!/"(bg|mg)-/.test(JSON.stringify(state)));
      assert.equal(state.contentDigest, resumed.contentDigest);
    }
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
