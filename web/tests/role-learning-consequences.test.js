import { renderLegacy, legacyStore } from './render-legacy-scene.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { characterWorkFor, swallowDeliveryV2 } from '../dist/character-experience-data.js';
import { swallowGroundedWork } from '../dist/shared-role-grounded-data.js';
import { characterChoices, createCharacterAttempt, speakAsCharacter, characterResult, characterMoment, retryCharacter } from '../dist/character-experience-engine.js';
import { characterScript, characterRecordRestorable, replayCharacterAttempt } from '../dist/character-script.js';
import { createExperience, enterCourt, applyAction, availableActions } from '../dist/tokki-experience-engine.js';
import { createPrincePrototype, advancePrincePrototype, princePrototypeActions, restorePrincePrototype } from '../experiments/prince-three-nights.js';
import { CharacterExperience } from '../dist/character-experience.js';
import { ExperienceRecords, recordText } from '../dist/experience-records.js';
import { dialogueForRole, dialogueDefinitions } from '../dist/dialogue-activity.js';

const witnesses = [];
const play = (work, actions) => actions.reduce((attempt, action) => {
  const next = speakAsCharacter(work, attempt, action);
  assert.notEqual(next, attempt, `legal action: ${action}`); return next;
}, createCharacterAttempt(work));
const record = (work, attempt) => ({kind:'character-experience', work:work.episode, role:work.role, script:characterScript(work), attempt});
const witness = (work, reason, paths) => witnesses.push({work, reason, paths});

test('rabbit: what the turtle heard outside changes the court response and the next legal actions', () => {
  const quiet = applyAction(enterCourt(createExperience()), 'claim');
  const spoken = applyAction(enterCourt(applyAction(createExperience(), 'protest')), 'claim');
  assert.equal(quiet.state.suspicion, 1); assert.equal(spoken.state.suspicion, 2);
  assert.deepEqual(spoken.state.heard.turtle, ['inside','mountain']);
  assert.deepEqual(spoken.state.heard.king, ['mountain']);
  assert(availableActions(spoken).includes('clarify'));
  assert(!availableActions(quiet).includes('clarify'));
  assert.notEqual(quiet.state.last.text, spoken.state.last.text);
  witness('토끼전','밖에서 자라만 들은 말이 확인 질문과 가능한 대응을 바꿈',[quiet,spoken]);
});

test('Gildong: telling the departure intent opens the mother’s objection and a new decision; not telling does not', () => {
  const work = characterWorkFor('honggildong-v3','gildong');
  const heard = play(work,['g-name','g-why','g-sorrow','gd-leave']);
  const unspoken = play(work,['g-name','g-why','g-sorrow','gd-pause']);
  assert.equal(heard.state.facts.departureTold,true);
  assert.equal(unspoken.state.facts.departureTold,undefined);
  assert.equal(heard.state.node,'leaving-answer');
  assert(characterChoices(work,heard).some(c=>c.id==='gd-stay-today'));
  assert.equal(unspoken.state.end,'left-unsaid');
  assert.match(heard.state.last.text,/어미의 마음/);
  witness('홍길동전','어머니에게 떠날 뜻을 전한 경우에만 그 뜻에 대한 반응과 후속 판단이 생김',[heard,unspoken]);
});

test('Changnam: disclosing the shirt is separate from disclosing the fire; delaying leaves the teacher uninformed', () => {
  const work = characterWorkFor('everlasting-shirt-v1','shirt-changnam');
  const short = play(work,['s-private','s-short-truth']);
  const wait = play(work,['s-private','s-wait-alone']);
  const fire = speakAsCharacter(work,short,'s-fire');
  assert.equal(short.state.facts.noShirtKnown,true); assert.equal(short.state.facts.fireTold,undefined);
  assert.equal(wait.state.facts.noShirtKnown,undefined); assert.equal(wait.state.end,'unresolved');
  assert(characterChoices(work,short).some(c=>c.id==='s-boundary'));
  assert.equal(fire.state.facts.fireTold,true); assert.equal(fire.state.node,'after-story');
  assert.deepEqual(fire.state.history.at(-1).listeners,['teacher','classmates']);
  witness('만년 샤쓰','알려 준 사정의 범위가 상대가 아는 것과 다음 선택을 바꿈',[short,wait,fire]);
});

test('minister: hearing details changes what can be reported and whether another question follows', () => {
  const work = characterWorkFor('emperor-clothes-v1','emperor-minister');
  const detailed = play(work,['e-detail','e-leave','e-report-praise']);
  const without = play(work,['e-praise','e-leave','e-report-praise']);
  assert.equal(detailed.state.facts.descriptionKnown,true); assert.equal(detailed.state.end,'praised');
  assert.equal(without.state.facts.descriptionKnown,undefined); assert.equal(without.state.node,'describe');
  assert(characterChoices(work,without).some(c=>c.id==='e-ask-detail'));
  witness('벌거벗은 임금님','같은 칭찬을 보고해도 설명을 들었는지에 따라 후속 물음이 달라짐',[detailed,without]);
});

const prince = commands => commands.reduce((attempt,type)=>{
  const next=advancePrincePrototype(attempt,{type,revision:attempt.state.revision});
  assert.notEqual(next,attempt,type);return next;
},createPrincePrototype());
test('prince: giving the two eyes removes sight and changes the final choices; retaining an eye retains sight', () => {
  const first=['request','ask_stay','continue','continue','continue'];
  const second=['request','continue','continue','maintain','confirm','continue','continue'];
  const both=prince([...first,...second,'request','continue','maintain','confirm','continue','continue']);
  const one=prince([...first,...second,'request','continue','withdraw','continue']);
  assert.equal(both.state.eyes,0);assert.equal(one.state.eyes,1);
  assert(princePrototypeActions(both).includes('ask_city_report'));
  assert(!princePrototypeActions(one).includes('ask_city_report'));
  assert.equal(both.state.deliveries.length,3);assert.equal(one.state.deliveries.length,2);
  assert(restorePrincePrototype(both));assert(restorePrincePrototype(one));
  witness('행복한 왕자 · 왕자','보석을 보낸 행동이 남은 시야·전달 대상·마지막 행동에 이어짐',[both,one]);
});

test('swallow: saying yes, taking the eye, and actually delivering it are distinct persistent conditions', () => {
  const work=swallowDeliveryV2;
  const yes=play(work,['sw-task','sw-agree']);
  assert.equal(yes.state.facts.eyes,2);assert.equal(yes.state.facts.deliveredEye,false);
  const take=speakAsCharacter(work,yes,'sw-carry-eye');
  assert.equal(take.state.facts.eyes,1);assert.equal(take.state.facts.carryingEye,true);assert.equal(take.state.facts.deliveredEye,false);
  const deliver=speakAsCharacter(work,take,'sw-place-eye');
  const hold=speakAsCharacter(work,take,'sw-hold-eye');
  const wait=speakAsCharacter(work,yes,'sw-wait-eye');
  assert.equal(deliver.state.facts.deliveredEye,true);assert.equal(deliver.state.facts.carryingEye,false);
  assert.equal(hold.state.facts.deliveredEye,false);assert.equal(hold.state.facts.carryingEye,true);
  assert.equal(wait.state.facts.eyes,2);
  assert.equal(deliver.state.last.speaker,'writer');assert.notEqual(hold.state.last.speaker,'writer');
  for(const attempt of [deliver,hold,wait])assert(characterRecordRestorable(record(work,attempt)));
  const retry=retryCharacter(work,deliver,3);
  assert.deepEqual(retry.state,take.state);
  const alternative=speakAsCharacter(work,retry,'sw-hold-eye');
  assert.equal(alternative.state.facts.eyes,1);assert.equal(alternative.state.facts.deliveredEye,false);
  assert.deepEqual(alternative.state.history.slice(0,3),deliver.state.history.slice(0,3));
  witness('행복한 왕자 · 제비','응답만으로 전달하지 않음. 보석을 떼고도 전하지 않을 수 있으며 눈은 자동 복구되지 않음',[yes,take,deliver,hold,wait,alternative]);
});

test('all 21 swallow paths terminate, replay, point to the actual experienced turn, and preserve old records/classes', () => {
  const work=swallowDeliveryV2;
  const walk=attempt=>{
    assert(attempt.state.history.length<=4);
    if(characterResult(work,attempt))return [attempt];
    const choices=characterChoices(work,attempt);assert(choices.length);
    return choices.flatMap(c=>walk(speakAsCharacter(work,attempt,c.id)));
  };
  const ends=walk(createCharacterAttempt(work));assert.equal(ends.length,21);
  for(const attempt of ends){
    assert.deepEqual(replayCharacterAttempt(work,attempt).state,attempt.state);
    assert(characterMoment(work,attempt,work.readings[0].passage));
    assert(!characterResult(work,attempt).text.includes('감사'));
  }
  const old=play(swallowGroundedWork,['sw-task','sw-agree']);
  assert.equal(old.state.end,'staying');assert.equal(old.state.history.length,2);
  assert(characterRecordRestorable(record(swallowGroundedWork,old)));
  assert.equal(dialogueDefinitions['swallow-grounded-dialogue-v1'].work,swallowGroundedWork);
  assert.equal(dialogueForRole(work.episode,work.role).work,work);
});

test('physical actions cannot be submitted as authored dialogue, and UI/export label them as actions', () => {
  const work=swallowDeliveryV2;
  const ui=new CharacterExperience();ui.configure(work);ui.attempt=play(work,['sw-task','sw-agree']);ui.page='play';
  ui.chooseMeaning('sw-carry-eye');ui.openComposer();assert.equal(ui.editing,false);
  assert.equal(ui.commitLabel(ui.selectedChoice()),'이렇게 하기');
  assert(!renderLegacy(ui, 'actions').includes('data-character="edit"'));
  assert.equal(speakAsCharacter(work,ui.attempt,'sw-carry-eye','무엇이든 말하기'),ui.attempt);
  const a=speakAsCharacter(work,ui.attempt,'sw-carry-eye');
  ui.attempt=a;assert.equal(ui.snapshot().lines.findLast(l=>l.kind==='mine').label,'내가 한 행동');
  assert(legacyStore(ui).getSnapshot().screen.frames.every(f=>f.kind!=='speech'));assert.doesNotMatch(renderLegacy(ui),/palace-utterance/);
  const values=new Map(),storage={getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
  ui.store=new ExperienceRecords(storage);ui.persist();
  const saved=new ExperienceRecords(storage).get(a.id);assert(saved);assert(characterRecordRestorable(saved));
  assert.match(recordText(saved),/내가 한 행동/);
});

test('save the checked causal paths when an evidence directory is requested', () => {
  if(!process.env.IYAGI_CAUSAL_EVIDENCE)return;
  assert.equal(witnesses.length,6);
  mkdirSync(process.env.IYAGI_CAUSAL_EVIDENCE,{recursive:true});
  writeFileSync(`${process.env.IYAGI_CAUSAL_EVIDENCE}/p2-causal-witnesses.json`,JSON.stringify({scope:'engine executions; not student observations',witnesses},null,2));
});
