import test from 'node:test';
import assert from 'node:assert/strict';
import {createPreview,createPreviewStore,activeEntry,dispatchPreview,restorePreview,retryPreview} from '../experiments/prince-preview-state.js';
import {princePrototypeActions} from '../experiments/prince-three-nights.js';
const go=(b,type)=>dispatchPreview(b,{type,revision:activeEntry(b).record.state.revision});

test('new reading preserves source position and initial thought before story actions become available',()=>{
 const b=createPreview('reading',{entryReading:true});
 assert.equal(go(b,'request'),b);
 const first=activeEntry(b).ui.entryReading;
 first.page=3;first.note='궁전 담장 밖을 전에는 보지 않았어요.';
 const restored=restorePreview(JSON.parse(JSON.stringify(b)));
 assert.deepEqual(activeEntry(restored).ui.entryReading,first);
 first.entered=true;
 assert.equal(activeEntry(go(b,'request')).record.state.phase,'n1_reply');
 assert.equal(activeEntry(b).record.state.phase,'n1_context');
});

test('reading is opt-in for new attempts and does not inject a step into saved editions',()=>{
 const old=createPreview('old');activeEntry(old).ui.beat=1;
 const values=new Map([['key',JSON.stringify(old)]]);
 const storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)};
 const restored=createPreviewStore(storage,'key',{entryReading:true});
 assert.deepEqual(restored.snapshot(),old);
 assert.equal(activeEntry(restored.snapshot()).ui.entryReading,undefined);
 assert.equal(activeEntry(go(restored.snapshot(),'request')).record.state.phase,'n1_reply');
});

test('invalid reading data and narrative progress without entry are rejected, not overwritten',()=>{
 for(const patch of [{page:-1},{page:4},{note:42},{note:'x'.repeat(2001)},{version:'unknown'},{entered:'true'}]){
  const b=createPreview('bad',{entryReading:true});Object.assign(activeEntry(b).ui.entryReading,patch);assert.equal(restorePreview(b),null);
 }
 let b=createPreview('advanced',{entryReading:true});activeEntry(b).ui.entryReading.entered=true;b=go(b,'request');
 activeEntry(b).ui.entryReading.entered=false;assert.equal(restorePreview(b),null);
});

test('quota failure and stale tab preserve initial thoughts and reading position',()=>{
 const values=new Map();let fail=false;
 const storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>{if(fail)throw Error('quota');values.set(k,v);}};
 const a=createPreviewStore(storage,'key',{entryReading:true});assert(a.save(a.snapshot()).ok);
 const b=createPreviewStore(storage,'key',{entryReading:true}),next=a.snapshot();
 activeEntry(next).ui.entryReading.note='내가 처음 짚은 말';activeEntry(next).ui.entryReading.page=2;
 fail=true;assert.equal(a.save(next).reason,'storage');assert.equal(activeEntry(a.snapshot()).ui.entryReading.page,0);
 fail=false;assert(a.save(next).ok);assert.equal(b.save(b.snapshot()).reason,'conflict');
 assert.equal(activeEntry(createPreviewStore(storage,'key').snapshot()).ui.entryReading.note,'내가 처음 짚은 말');
});

test('second-night replay retains the parent initial thought without restarting the entry reading',()=>{
 let b=createPreview('parent',{entryReading:true});activeEntry(b).ui.entryReading.entered=true;activeEntry(b).ui.entryReading.note='빛나는 모습과 슬픔이 함께 있다.';
 for(let i=0;i<50&&activeEntry(b).record.state.phase!=='reading';i++){
  const action=princePrototypeActions(activeEntry(b).record).find(x=>['request','ask_stay','maintain','confirm','continue','ask_city_report','read_original'].includes(x));
  assert(action);b=go(b,action);
 }
 assert.equal(activeEntry(b).record.state.phase,'reading');
 const snapshot=structuredClone(b),retried=retryPreview(b,'retry');assert(retried);
 assert.deepEqual(b,snapshot);assert.deepEqual(retried.attempts[0],b.attempts[0]);
 assert.equal(activeEntry(retried).ui.entryReading,undefined);
 assert.equal(activeEntry(retried).record.state.phase,'n2_context');
 assert(restorePreview(retried));
});
