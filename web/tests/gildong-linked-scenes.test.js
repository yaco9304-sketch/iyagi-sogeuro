import test from 'node:test';
import {branchBasisFor} from '../dist/branch-basis.js';
import assert from 'node:assert/strict';
import {createGildongLinkedScenes} from '../dist/gildong-linked-scenes.js';
import {gildongConversationV3,gildongLinkedScenesV2,characterWorkFor} from '../dist/character-experience-data.js';
import {createCharacterAttempt,characterChoices,speakAsCharacter,characterResult} from '../dist/character-experience-engine.js';
import {replayCharacterAttempt} from '../dist/character-script.js';
const old=gildongConversationV3,mother=characterWorkFor('honggildong-v3','mother').readings[0];
const work=gildongLinkedScenesV2;
function ends(attempt=createCharacterAttempt(work)){
 assert(attempt.state.history.length<10);
 return characterResult(work,attempt)?[attempt]:characterChoices(work,attempt).flatMap(c=>ends(speakAsCharacter(work,attempt,c.id)));
}
test('linked edition preserves old text, changes days explicitly and every route terminates reproducibly',()=>{
 const snapshot=JSON.stringify(old);createGildongLinkedScenes(old,mother);assert.equal(JSON.stringify(old),snapshot);
 const paths=ends();assert.equal(paths.length,105);
 for(const attempt of paths){
  assert(replayCharacterAttempt(work,attempt));
  const h=attempt.state.history;const firstMother=h.findIndex(t=>t.speaker==='mother');assert(firstMother>0);
  assert.equal(h[firstMother].node,'leaving-day');assert(h.slice(0,firstMother).every(t=>t.speaker==='father'));
  if(h.at(-1).action==='gd-pause'){assert.equal(attempt.state.end,'left-unsaid');assert(!attempt.state.facts?.departureTold);}
 }
 assert.equal(new Set(paths.map(p=>p.state.end)).size,4);
});
test('later original permission and farewell are source reading, never a choice outcome',()=>{
 const reading=work.readings.at(-1);assert.match(reading.context,/앞서 고른 말의 결과가 아니에요/);
 assert.match(reading.context,/해치려는 일/);assert.match(reading.reading,/허락한다/);assert.match(reading.reading,/길동은 절하고 집을 나섰다/);
 assert.deepEqual(reading.actions,[]);assert.equal(work.nodes.mother,undefined);
});

test('every actual reply in all105 paths matches its recorded creation basis',()=>{for(const attempt of ends()){const basis=branchBasisFor(work,attempt);assert.equal(basis.status,'draft-with-source-links');assert.equal(basis.entries.length,attempt.state.history.length);assert(basis.ending);}});

test('leaving reading introduces names before the mother reacts and keeps Gildong perspective',()=>{
 const reading=work.readings[1];
 assert.match(reading.reading,/옛날 길산이라는 사람/);
 assert.match(reading.reading,/아버지의 첩 초란/);
 assert.match(reading.reading,/자기와 어머니를 원수처럼/);
 assert(reading.reading.indexOf('큰 화를 당할까')<reading.reading.indexOf('어머니도 슬퍼했다'));
 assert.match(reading.help,/내가 어머니께 들은 대답/);
 assert.doesNotMatch(reading.help,/어머니가 다른 방법으로 답한 내 체험/);
});
