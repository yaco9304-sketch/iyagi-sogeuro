import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createPreview,activeEntry,dispatchPreview,restorePreview,retryPreview} from '../experiments/prince-preview-state.js';
import {createPrincePrototype,princePrototypeActions,advancePrincePrototype,restorePrincePrototype} from '../experiments/prince-three-nights.js';
import {firstRequestBeats,firstRequestView} from '../experiments/prince-first-request.js';
import {sceneBeats,actionLabel,readingQuestion,firstReadingPage} from '../experiments/prince-preview-content.js';
const manuscript=JSON.parse(await readFile(new URL('../../output/development/numeric-game-review-2026-11-12/manuscript/dialogue-draft.json',import.meta.url)));
const go=(b,type)=>dispatchPreview(b,{type,revision:activeEntry(b).record.state.revision});
test('observing is optional, persistent and does not grant agreement or spend gems',()=>{
 const b=createPreview('observe'),e=activeEntry(b),before=structuredClone(e.record);
 e.ui.firstLook='window'; const restored=restorePreview(JSON.parse(JSON.stringify(b)));
 assert.equal(activeEntry(restored).ui.firstLook,'window');assert.deepEqual(activeEntry(restored).record,before);
 const asked=go(createPreview('direct'),'request'),s=activeEntry(asked).record.state;
 assert.equal(s.phase,'n1_reply');assert.deepEqual([s.ruby,s.eyes,s.agreedNights],[1,2,0]);
 assert.equal(go(asked,'continue'),asked,'hearing Egypt cannot automatically renew my request');
 assert.deepEqual(princePrototypeActions(activeEntry(asked).record),['ask_stay','finish_request']);
});
test('renewing and withdrawing after Egypt have distinct consequences and rereading questions',()=>{
 const b=go(createPreview('reply'),'request');
 const renewed=go(b,'ask_stay'),stopped=go(b,'finish_request');
 assert.equal(activeEntry(renewed).record.state.agreedNights,1);
 assert.deepEqual([activeEntry(stopped).record.state.ruby,activeEntry(stopped).record.state.agreedNights],[1,0]);
 assert.match(readingQuestion({id:'first-request'},activeEntry(renewed).record),/다시 부탁/);
 assert.match(readingQuestion({id:'first-request'},activeEntry(stopped).record),/부탁을 거두/);
 assert.equal(firstReadingPage(activeEntry(renewed).record),0);
});
test('all 22 v4 endings have source display, actions, replay and resources consistent; legacy v3 still has 20',()=>{
 function paths(record){
  assert.deepEqual(restorePrincePrototype(JSON.parse(JSON.stringify(record))),record);
  const s=record.state;
  if(s.phase==='reading')return [record];
  const beats=firstRequestBeats(s,sceneBeats(manuscript,s),3);
  for(const [i,beat] of beats.entries()){const view=firstRequestView(s,i,beat,3,'swallow');assert((view||beat).text);}
  return princePrototypeActions(record).filter(a=>!['write','change_target','change_choice'].includes(a)).flatMap(type=>{
   assert(actionLabel(type,s));const next=advancePrincePrototype(record,{type,revision:s.revision});assert.notEqual(next,record);assert(next.state.ruby>=0&&next.state.eyes>=0);return paths(next);
  });
 }
 assert.equal(paths(createPrincePrototype('v4')).length,22);
 assert.equal(paths(createPrincePrototype('v3',null,'prince-three-nights-prototype-v3')).length,20);
});
test('v4 second-night replay retains first decision; old records retain their edition and drafts',()=>{
 for(const edition of ['prince-three-nights-prototype-v2','prince-three-nights-prototype-v3','prince-three-nights-prototype-v4']){
  let b=createPreview(edition);activeEntry(b).record.edition=edition;
  if(edition.endsWith('v4'))b=go(go(b,'request'),'ask_stay');else {activeEntry(b).ui.firstRequestPresentation=2;b=go(b,'request');}
  for(let i=0;i<3;i++)b=go(b,'continue');
  assert.equal(activeEntry(b).record.state.phase,'n2_context');
  const retry=retryPreview(b,'again');assert.equal(activeEntry(retry).record.edition,edition);assert.deepEqual(retry.attempts[0],activeEntry(b));assert(restorePreview(retry));
 }
});
