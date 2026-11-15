import test from 'node:test';
import assert from 'node:assert/strict';
import {createPrincePrototype,advancePrincePrototype,retryPrinceSecondNight,princePrototypeActions} from '../experiments/prince-three-nights.js';
import {princeReplayComparison} from '../experiments/prince-replay-comparison.js';
import {createPreview,previewEntry,initialEntryReading} from '../experiments/prince-preview-state.js';
const go=(r,type)=>advancePrincePrototype(r,{type,revision:r.state.revision});
function start(edition='prince-three-nights-prototype-v4'){
 let r=go(createPrincePrototype('first',null,edition),'request');if(edition.endsWith('v4'))r=go(r,'ask_stay');
 for(let i=0;i<3;i++)r=go(r,'continue');assert.equal(r.state.phase,'n2_context');return r;
}
function choose(r,choice){
 const commands=choice==='F'?['finish_request']:['request','continue','continue',...(choice==='K'?['withdraw']:['maintain','confirm','continue'])];
 for(const type of commands)r=go(r,type);assert(r.state.history.some(t=>t.night===2));return r;
}
test('replay compares equal starts and actual second-night outcomes without mutating either record',()=>{
 for(const edition of ['prince-three-nights-prototype-v2','prince-three-nights-prototype-v3','prince-three-nights-prototype-v4']){
  const parent=choose(start(edition),'D'),child=choose(retryPrinceSecondNight(parent,'second'),'K'),copy=structuredClone([parent,child]);
  const c=princeReplayComparison(parent,child);assert(c);assert.deepEqual([c.start.ruby,c.start.eyes],[0,2]);
  assert.equal(c.before.result.eyes,1);assert.equal(c.after.result.eyes,2);assert.equal(c.sameAction,false);assert.deepEqual([parent,child],copy);
 }
});
test('same choice remains a valid comparison; stopping is not described as donating',()=>{
 const parent=choose(start(),'F'),child=choose(retryPrinceSecondNight(parent,'second'),'F'),c=princeReplayComparison(parent,child);
 assert(c.sameAction);assert.equal(c.after.result.eyes,2);assert.equal(c.after.result.deliveries.filter(d=>d.night===2).length,0);
});
test('unrelated records, incomplete second nights and different first-night conditions are excluded',()=>{
 const parent=choose(start(),'D'),child=retryPrinceSecondNight(parent,'second');assert.equal(princeReplayComparison(parent,child),null);
 const completed=choose(child,'K');assert.equal(princeReplayComparison({...parent,id:'unrelated'},completed),null);
 const altered=structuredClone(completed);altered.state.eyes=99;assert.equal(princeReplayComparison(parent,altered),null);
 assert.equal(princeReplayComparison(parent,choose(start(),'K')),null);
});
test('later decisions do not alter the immediate second-night comparison',()=>{
 const parent=choose(start(),'D');let child=choose(retryPrinceSecondNight(parent,'second'),'D');const earlier=princeReplayComparison(parent,child);
 for(let i=0;i<30&&child.state.phase!=='reading';i++){
  const type=princePrototypeActions(child).find(a=>['continue','request','maintain','confirm','ask_city_report','read_original'].includes(a));assert(type);child=go(child,type);
 }
 assert.equal(child.state.phase,'reading');assert.deepEqual(princeReplayComparison(parent,child),earlier);
});
test('repeated replay still retrieves the first reading thought, while missing parents terminate safely',()=>{
 const b=createPreview('first',{entryReading:true});b.attempts[0].ui.entryReading.note='처음의 생각';
 const parent=choose(start(),'D'),child=choose(retryPrinceSecondNight(parent,'second'),'K'),third=retryPrinceSecondNight(child,'third');
 b.attempts.push(previewEntry(child),previewEntry(third));b.activeId='third';assert.equal(initialEntryReading(b).note,'처음의 생각');
 b.attempts[1].record.parentId='missing';assert.equal(initialEntryReading(b),null);
});
