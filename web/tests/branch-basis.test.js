import { renderLegacy } from './render-legacy-scene.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkBranchBasis } from '../../tools/check_branch_basis.mjs';
import { gildongBranchBasis } from '../dist/gildong-branch-basis-data.js';
import { branchBasisFor } from '../dist/branch-basis.js';
import { gildongConversationV3, gildongLinkedScenesV1, gildongLinkedScenesV2, characterWorkFor } from '../dist/character-experience-data.js';
import { characterScript, replayCharacterAttempt } from '../dist/character-script.js';
import { createCharacterAttempt, speakAsCharacter } from '../dist/character-experience-engine.js';
import { dialogueDefinitions } from '../dist/dialogue-activity.js';
import { CharacterExperience } from '../dist/character-experience.js';

const work = gildongConversationV3;
const run = (actions, authored) => actions.reduce((attempt, action) => speakAsCharacter(work, attempt, action, authored), createCharacterAttempt(work));

test('all reachable Gildong reactions and endings have source-bound production records', async () => {
  const result = await checkBranchBasis();
  assert.equal(result.responseVariants, 15);
  assert.equal(result.endings, 4);
  assert(result.paths.length > 15);
  assert.equal(result.literaryReview, 'pending');
});

test('an earlier choice selects its own conditional warrant; unrelated and unwitnessed branches stay out', () => {
  const specific = branchBasisFor(work, run(['g-hard', 'g-hear', 'g-quiet']));
  assert.equal(specific.entries[1].id, 'answer/g-hear/g-hard');
  const ordinary = branchBasisFor(work, run(['g-name', 'g-hear', 'g-quiet']));
  assert.equal(ordinary.entries[1].id, 'answer/g-hear/default');
  const ui=new CharacterExperience();ui.configure(work);ui.attempt=run(['g-hard','g-hear','g-quiet']);const markup=renderLegacy(ui,'sources');
  assert(!markup.includes('data-branch-basis-id="mother/'));
  assert.match(markup, /문학 검수 전/);
});

test('typed speech keeps the selected meaning and source mapping after serializing and replaying', () => {
  const attempt = run(['g-chance', 'g-why', 'g-quiet'], '<b>내 생각</b>');
  const restored = replayCharacterAttempt(work, JSON.parse(JSON.stringify(attempt)));
  assert(restored);
  assert.equal(branchBasisFor(work, restored).entries[1].id, 'answer/g-why/g-chance');
  const ui = new CharacterExperience(); ui.configure(work); ui.attempt = attempt;
  assert.match(renderLegacy(ui, 'sources'), /data-branch-basis/);
  assert(!renderLegacy(ui, 'sources').includes('<b>내 생각</b>'));
});

test('missing conditional evidence, source changes and manuscript drift fail the production check', async () => {
  const missing = structuredClone(gildongBranchBasis);
  missing.entries = missing.entries.filter(entry => entry.id !== 'answer/g-hear/g-hard');
  await assert.rejects(checkBranchBasis(work, missing));
  const source = structuredClone(gildongBranchBasis); source.source.sha256 = 'invalid';
  await assert.rejects(checkBranchBasis(work, source), /원작 파일 변경/);
  const changed = structuredClone(work); changed.nodes.courtyard.choices[0].reply.text = '차별은 모두 사라졌다.';
  await assert.rejects(checkBranchBasis(changed), /반응·이동 변경/);
  assert.equal(branchBasisFor(changed, run(['g-name'])).status, 'stale');
  const fabricated = run(['g-name']); fabricated.state.history[0].response = '바뀐 대답';
  assert.equal(branchBasisFor(work, fabricated).status, 'stale');
});

test('the sidecar does not rewrite solo or classroom editions, nor attach Gildong evidence to other roles', () => {
  const baseline = JSON.parse(readFileSync(new URL('../../output/development/literary-depth-reset-2026-11-11/implementation/baseline.json', import.meta.url)));
  assert.equal(characterScript(work), baseline.solo);
  assert.deepEqual(Object.fromEntries(Object.entries(dialogueDefinitions).filter(([, d]) => !d.roleLearning).map(([id, definition]) => [id, definition.digest])), baseline.classroom);
  const other = characterWorkFor('honggildong-v3', 'father');
  assert.equal(branchBasisFor(other, createCharacterAttempt(other)), null);
  assert.equal(branchBasisFor({ ...work, version: 'earlier-edition' }, createCharacterAttempt(work)), null);
});


test('both linked editions audit all105 paths and explain ending construction instead of repeating student text', async()=>{
 const {gildongLinkedBasis,gildongLinkedBasisV2}=await import('../dist/gildong-linked-basis-data.js');
 for(const [work,basis] of [[gildongLinkedScenesV1,gildongLinkedBasis],[gildongLinkedScenesV2,gildongLinkedBasisV2]]){
  const result=await checkBranchBasis(work,basis);assert.equal(result.paths.length,105);
  for(const [id,entry] of Object.entries(basis.endings))assert.notEqual(entry.reason,work.endings[id].text);
  let attempt=createCharacterAttempt(work);
  for(const action of ['g-hard','gd-end-early','gd-pause'])attempt=speakAsCharacter(work,attempt,action);
  const ui=new CharacterExperience();ui.configure(work);ui.attempt=attempt;assert.match(renderLegacy(ui,'sources'),/떠날 뜻을 듣지 못한 어머니/);
  const broken=structuredClone(basis);delete broken.endings['left-unsaid'].snapshot;
  await assert.rejects(checkBranchBasis(work,broken),/마무리 변경/);
 }
});
