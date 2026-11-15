import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createPreview as createCurrentPreview,activeEntry,dispatchPreview,retryPreview,restorePreview,createPreviewStore,previewKey} from '../experiments/prince-preview-state.js';
import {firstRequestBeats,firstRequestView} from '../experiments/prince-first-request.js';
import {princePrototypeActions} from '../experiments/prince-three-nights.js';
import {observationArt,writingHelp,sceneBeats,readingRelation,actionLabel,firstReadingPage,readingQuestion,readingOwnWords} from '../experiments/prince-preview-content.js';
const createPreview = id => { const b = createCurrentPreview(id); b.attempts[0].record.edition = 'prince-three-nights-prototype-v3'; b.attempts[0].ui.firstRequestPresentation = 2; return b; };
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
 const restored=createPreviewStore(storage);assert.equal(activeEntry(restored.snapshot()).record.state.phase,'n1_reply');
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

test('closing reading shows the actual final utterance and does not continue an invented departure into the original',()=>{
 for(const [closureAction,eyes,words] of [
  ['ask_city_report',0,'제비야, 도시를 날아다니며 무엇이 보이는지 들려주겠니?'],
  ['ask_leave_for_egypt',0,'아니야, 제비야. 너는 이집트로 가야 해.'],
  ['ask_about_egypt',2,'네가 갈 곳 이야기를 들려주겠니?'],
  ['say_goodbye',1,'잘 가, 제비야.'],
 ]){
  const record={state:{closureAction,eyes,night:3,history:[]}};
  for(const id of ['stay-or-go','looking-and-listening'])assert.equal(readingOwnWords({id},record,manuscript),id==='stay-or-go'&&closureAction==='ask_city_report'?'내가 들은 제비의 말: 이제 네가 앞을 볼 수 없으니, 언제나 네 곁에 있을게.':`내가 한 말: ${words}`);
  assert.equal(readingRelation({id:'quarrel'},record),'원작에서 이어지는 이야기');
  if(closureAction==='ask_city_report')assert.equal(readingRelation({id:'stay-or-go'},record),'내가 들은 제비의 말과 견주어 읽기');
 }
});


test('authored words never become an inferred speech summary and remain separate from the selected meaning',()=>{
 const page={id:'words-of-request'};
 for(const action of ['D','K']) {
  const record={state:{history:[{night:2,action,authored:'보석은 전하지 마. 오늘은 부탁을 거둘게.'}]}};
  assert.doesNotMatch(readingQuestion(page,record),/나는.*했어요/);
  assert.match(readingOwnWords(page,record,manuscript),/내가 쓴 말: 보석은 전하지 마/);
  assert.match(readingOwnWords(page,record,manuscript),/이야기에 전한 뜻:/);
 }
 const withdrawn={state:{history:[{night:1,action:'D'},{night:2,action:'K',target:'writer'}]}};
 assert.match(readingOwnWords(page,withdrawn,manuscript),/내가 한 말: 그 부탁은 거둘게/);
});


test('restored v2 withdrawal warning matches its preserved discard contract',async()=>{
 const record=JSON.parse(await readFile(new URL('./fixtures/prince-v2-withdraw.json',import.meta.url)));
 let bundle=createPreview(record.id);bundle.attempts[0].record=record;
 assert.match(writingHelp('prince-three-nights-prototype-v2'),/지워져요/);
 assert.doesNotMatch(writingHelp('prince-three-nights-prototype-v2'),/그대로 남아요/);
 assert.match(writingHelp('prince-three-nights-prototype-v3'),/그대로 남아요/);
 assert(restorePreview(bundle));
 for(const type of ['continue','continue','target_writer','request','continue','maintain'])bundle=go(bundle,type);
 assert.equal(activeEntry(bundle).record.state.phase,'utterance_preview');
 bundle=go(bundle,'write','남기지 않는 구판의 초안');
 bundle=go(bundle,'change_choice');
 assert.equal(activeEntry(bundle).record.state.draft,'');
 assert.equal(activeEntry(bundle).record.edition,'prince-three-nights-prototype-v2');
});

test('clearing prince records preserves unrelated data and refuses stale-tab or failed deletion',()=>{
 const values=new Map([['other-student-record','keep']]);let fail=false;
 const storage={getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value),removeItem:key=>{if(fail)throw Error('denied');values.delete(key);}};
 const first=createPreviewStore(storage);assert(first.save(first.snapshot()).ok);
 const stale=createPreviewStore(storage);assert(first.save(first.snapshot()).ok);
 assert.deepEqual(stale.clear(),{ok:false,reason:'conflict'});assert(values.has(previewKey));
 fail=true;assert.deepEqual(first.clear(),{ok:false,reason:'storage'});assert(values.has(previewKey));
 fail=false;assert(first.clear().ok);assert(!values.has(previewKey));assert.equal(values.get('other-student-record'),'keep');
 assert(first.save(first.snapshot()).ok);assert.equal(first.snapshot().attempts.length,1);
});


test('new first-request presentation never reinterprets the saved beat of legacy v2/v3 attempts',()=>{
 for(const edition of ['prince-three-nights-prototype-v2','prince-three-nights-prototype-v3']) {
  let b=createPreview('legacy-'+edition);activeEntry(b).record.edition=edition;
  delete activeEntry(b).ui.firstRequestPresentation;
  b=go(b,'request');b=go(b,'continue');b=go(b,'continue');
  activeEntry(b).ui.beat=1;
  const before=structuredClone(b),restored=restorePreview(b);assert.deepEqual(restored,before);
  const entry=activeEntry(restored),old=sceneBeats(manuscript,entry.record.state);
  assert.equal(firstRequestBeats(entry.record.state,old,entry.ui.firstRequestPresentation)[entry.ui.beat].text,old[1].text);
 }
 const b=createPreview('new');assert.equal(activeEntry(b).ui.firstRequestPresentation,2);
 let current=go(b,'request'),entry=activeEntry(current);
 const replies=firstRequestBeats(entry.record.state,sceneBeats(manuscript,entry.record.state),entry.ui.firstRequestPresentation);
 assert.match(replies[0].text,/이집트/);assert.match(replies[1].text,/목이 마르고/);assert.match(replies[2].text,/하룻밤 머물며/);
 current=go(go(current,'continue'),'continue');entry=activeEntry(current);
 const returned=firstRequestBeats(entry.record.state,sceneBeats(manuscript,entry.record.state),entry.ui.firstRequestPresentation);
 assert.equal(returned[0].scene,'away');assert.equal(returned[1].scene,'swallow');assert.match(returned[1].text,/돌아와/);
 activeEntry(b).ui.firstRequestPresentation=99;assert.equal(restorePreview(b),null);
});

test('observation art never shows the unhelped writer after delivery or a visible city after blindness',()=>{
 const state={phase:'n2_context',eyes:2,deliveries:[]};
 assert.match(observationArt(state,1,null).file,/writer/);
 assert.equal(observationArt({...state,deliveries:[{recipient:'writer'}]},1,null),null);
 assert.equal(observationArt({...state,eyes:0},1,null),null);
 assert.equal(observationArt(state,0,null),null);
 assert.match(observationArt({...state,phase:'n1_context'},1,{scene:'window'}).file,/window/);
 assert.equal(observationArt({...state,phase:'return_response'},1,{scene:'window'}),null);
});

test('ruby and matchgirl pictures follow the visible moment across every finite story path',()=>{
 const seen=new Set();
 function visit(bundle){
  const entry=activeEntry(bundle),s=entry.record.state;
  if(s.phase==='reading')return;
  const beats=firstRequestBeats(s,sceneBeats(manuscript,s),entry.ui.firstRequestPresentation);
  for(const [index,beat] of beats.entries()){
   const view=firstRequestView(s,index,beat,entry.ui.firstRequestPresentation);
   const art=observationArt(s,index,view);
   if(s.eyes===0)assert.equal(art,null);
   if(art?.file.includes('ruby-before')){
    assert.equal(s.ruby,1);assert.equal(s.night,1);
    assert(['n1_context','acceptance','delivery_pending'].includes(s.phase));seen.add('ruby');
   }
   if(s.phase==='n3_context'&&index===(s.eyes===1?1:2)){
    assert.match(art.file,/matchgirl/);assert.match(beat.text,/성냥/);seen.add('matchgirl-eyes-'+s.eyes);
   }
   if(s.ruby===0)assert(!art?.file.includes('ruby-before'));
   if(s.night>1&&s.eyes>0){
    assert(art,'sighted later nights keep a first-person image');
    if(!art.file.includes('writer')&&!art.file.includes('matchgirl'))assert.match(art.file,/ruby-returned/);
    if(s.phase==='closure_response'&&['say_goodbye','ask_about_egypt'].includes(s.closureAction)&&index===beats.length-1){
     const departed=observationArt(s,index,{...view,scene:'away'});assert.match(departed.file,/ruby-away/);assert.match(departed.alt,/제비는 떠났고/);seen.add('departed');
    }
    seen.add('later-night-eyes-'+s.eyes);
   }
   if(s.phase==='return_response'&&s.night===1){
    assert.equal(s.ruby,0);
    assert.match(art.file,index===0?/ruby-away/:/ruby-returned/);
   }
  }
  for(const action of princePrototypeActions(entry.record).filter(a=>!['write','change_choice','change_target'].includes(a)))visit(go(bundle,action));
 }
 visit(createPreview('art-paths'));
 assert.deepEqual([...seen].sort(),['departed','later-night-eyes-1','later-night-eyes-2','matchgirl-eyes-1','matchgirl-eyes-2','ruby']);
 const helped={phase:'n3_context',eyes:1,deliveries:[{recipient:'matchgirl'}]};
 assert.equal(observationArt(helped,1,null),null);
 assert.equal(observationArt({...helped,eyes:0},1,null),null);
 assert.equal(observationArt({phase:'return_response',night:1,ruby:0,eyes:2,deliveries:[]},0,null),null);
});
