import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createPreview,activeEntry,dispatchPreview,retryPreview,restorePreview,createPreviewStore,previewKey} from '../experiments/prince-preview-state.js';
import {princePrototypeActions} from '../experiments/prince-three-nights.js';
import {sceneBeats,readingRelation,actionLabel,firstReadingPage,readingQuestion,readingOwnWords} from '../experiments/prince-preview-content.js';
const manuscript=JSON.parse(await readFile(new URL('../../output/development/numeric-game-review-2026-11-12/manuscript/dialogue-draft.json',import.meta.url)));
const go=(b,type,value)=>dispatchPreview(b,{type,value,revision:activeEntry(b).record.state.revision});
const terminal=(b=createPreview('test'))=>{
 for(let i=0;i<40&&activeEntry(b).record.state.phase!=='reading';i++){
  const actions=princePrototypeActions(activeEntry(b).record);
  b=go(b,actions.find(a=>['request','maintain','confirm','continue','ask_city_report','read_original'].includes(a)));
 }
 return b;
};
test('all finite event paths have matching manuscript, labels and no unresolved templates',()=>{
 const visit=(b)=>{
  const record=activeEntry(b).record,s=record.state;
  if(s.phase==='reading')return 1;
  const beats=sceneBeats(manuscript,s);assert(beats.length);assert(beats.every(b=>b.text&&!/[{}]/.test(b.text)));
  let count=0;
  for(const action of princePrototypeActions(record).filter(a=>!['write','change_choice','change_target'].includes(a))){assert(actionLabel(action,s));count+=visit(go(b,action));}
  return count;
 };
 assert.equal(visit(createPreview('paths')),20);
});
test('reading, draft and second-night retry preserve the original completed record',()=>{
 const bundle=terminal(),entry=activeEntry(bundle);
 assert.equal(entry.record.state.phase,'reading');
 Object.assign(entry.ui,{page:12,reflection:'시장은 금빛을 보았지만 천사는 납 심장을 골랐다.',evidence:12,completed:true});
 const before=JSON.stringify(bundle),retry=retryPreview(bundle,'retry');
 assert.equal(JSON.stringify(bundle),before);assert.deepEqual(retry.attempts[0],entry);
 assert.equal(activeEntry(retry).record.state.phase,'n2_context');assert.equal(activeEntry(retry).record.parentId,'test');
 assert.equal(activeEntry(retry).ui.reflection,'');assert(restorePreview(retry));
});
test('corrupt records, invalid page and duplicate IDs are rejected without replacing old data',()=>{
 const b=createPreview('test');b.attempts[0].ui.page=13;assert.equal(restorePreview(b),null);
 const c=createPreview('test');c.attempts.push(c.attempts[0]);assert.equal(restorePreview(c),null);
 const storage=new Map([[previewKey,'broken'],['student-v1','original']]);
 assert.throws(()=>createPreviewStore({getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}));
 assert.equal(storage.get(previewKey),'broken');assert.equal(storage.get('student-v1'),'original');
});
test('failed save and stale tab cannot advance current state; same-tab recovery is allowed',()=>{
 const data=new Map([['student-v1','original']]);let fail=false;
 const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>{if(fail)throw Error('Quota');data.set(k,v);}};
 const a=createPreviewStore(storage);assert(a.save(a.snapshot()).ok);const b=createPreviewStore(storage),initial=a.snapshot();
 fail=true;assert.equal(a.save(go(initial,'request')).reason,'storage');assert.deepEqual(a.snapshot(),initial);
 fail=false;assert(a.save(go(initial,'request')).ok);assert.equal(b.save(go(b.snapshot(),'finish_request')).reason,'conflict');
 assert.equal(data.get('student-v1'),'original');
 const restored=createPreviewStore(storage);assert.equal(activeEntry(restored.snapshot()).record.state.phase,'acceptance');
});
test('reading distinguishes changed, matching and unexperienced nights',()=>{
 const b=go(createPreview('stop'),'finish_request'),r=activeEntry(b).record;
 assert.match(readingRelation({id:'first-request'},r),/다르게/);
 assert.match(readingRelation({id:'third-night'},r),/이어 가지 않은/);
 assert.match(readingRelation({id:'first-request'},activeEntry(terminal()).record),/같은 곳/);
});

test('rereading begins at the first changed night in ten event histories',()=>{
 for(const [actions,targets,expected] of [
  ['F',[],0],['DF',['seamstress'],2],['DKF',['seamstress','writer'],2],
  ['DKK',['seamstress','writer','writer'],2],['DKD',['seamstress','writer','matchgirl'],2],
  ['DKD',['seamstress','writer','writer'],2],['DDF',['seamstress','writer'],4],
  ['DDK',['seamstress','writer','matchgirl'],4],['DDD',['seamstress','writer','matchgirl'],6],
  ['DDD',['seamstress','writer','writer'],4],
 ])assert.equal(firstReadingPage({state:{history:[...actions].map((action,i)=>({night:i+1,action,target:targets[i]})),closureAction:'ask_city_report'}}),expected);
});

test('closure pages name experienced words accurately for all four endings',()=>{
 for(const closureAction of ['ask_city_report','ask_about_egypt','ask_leave_for_egypt','say_goodbye']){
  const record={state:{closureAction,history:[]}};
  assert.equal(readingRelation({id:'looking-and-listening'},record).includes('내가 한 말'),['ask_city_report','ask_about_egypt'].includes(closureAction));
  assert.equal(readingRelation({id:'stay-or-go'},record).includes('내가 한 말'),closureAction==='ask_leave_for_egypt');
 }
});

test('maintaining and withdrawing compare different actions with the same source words',()=>{
 const page={id:'words-of-request',question:'원작의 부탁은 어떻게 들리나요?'};
 const a={state:{history:[{night:2,action:'D',authored:'청년에게 전해 줄래?'}]}};
 const b={state:{history:[{night:2,action:'K'}]}};
 assert.notEqual(readingQuestion(page,a),readingQuestion(page,b));
 assert.match(readingOwnWords(page,a),/청년에게 전해 줄래/);assert.match(readingOwnWords(page,b),/거두기/);
});

test('production record key never reads or overwrites internal previews or existing student records', async()=>{
 const {princeStorageKey,princeRecordSummary}=await import('../experiments/prince-records.js');
 const internal=JSON.stringify(createPreview('internal'));
 const data=new Map([[previewKey,internal],['iyagi-experience-records-v1','old student records']]);
 const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 assert.equal(princeRecordSummary(storage),null);
 const production=createPreviewStore(storage,princeStorageKey);assert(production.save(production.snapshot()).ok);
 assert.deepEqual(princeRecordSummary(storage),{count:1,finished:0});
 assert.equal(data.get(previewKey),internal);assert.equal(data.get('iyagi-experience-records-v1'),'old student records');
 const loaded=createPreviewStore(storage,princeStorageKey);assert.deepEqual(loaded.snapshot(),production.snapshot());
 data.set(princeStorageKey,'damaged');assert.deepEqual(princeRecordSummary(storage),{unreadable:true});
 assert.throws(()=>createPreviewStore(storage,princeStorageKey));assert.equal(data.get(princeStorageKey),'damaged');
});
