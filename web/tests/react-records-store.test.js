import test from 'node:test';
import assert from 'node:assert/strict';
import { createRecordsStore } from '../src/services/records-store.ts';
import { createToolsStore } from '../src/services/tools-store.ts';
import { experienceComparisonHref } from '../dist/experience-comparison.js';
import { validClassroomDialogueRecord } from '../dist/experience-records.js';
import { recordTargets,experienceFixture,attemptFixture,classroomFixture } from './record-fixtures.mjs';
import { activityVersion,choiceScene,replayDiscussion } from '../dist/discussion-engine.js';
import {validDiscussionRecord} from '../dist/discussion-records.js';
function setup(experiences,attempts=[],currentIds=experiences.map(r=>r.id)){
 const input={experiences,attempts,currentIds,blockedIds:[],warning:'',discussionWarning:'',canRetry:false,prince:null},calls=[];
 const store=createRecordsStore({read:()=>input,navigate:hash=>calls.push(['navigate',hash]),resume:id=>calls.push(['resume',id]),remove:id=>{calls.push(['remove',id]);return !input.fail;},download:(kind,id)=>calls.push(['download',kind,id]),update:(id,values)=>{const a=input.attempts.find(r=>r.id===id);Object.assign(a,values);calls.push(['update',id,values]);return true;},retrySave:()=>calls.push(['retry'])},'#records');
 return {store,input,calls};
}
for(const [work,role,other] of recordTargets)test(`${work}: frozen role snapshots, eligibility, delete failure and current-edition resume`,()=>{
 const a=experienceFixture(work,role),b=experienceFixture(work,other),active=experienceFixture(work,role,'active'),original=JSON.stringify([a,b,active]),{store,input,calls}=setup([a,b,active]);
 store.refresh(`#experience-record:${a.id}`);assert.equal(store.getSnapshot().screen.kind,'experience');assert.match(store.getSnapshot().screen.record.snapshot.readings.find(r=>r.response)?.response,/<img/);
 store.refresh(experienceComparisonHref(a.id,b.id));let s=store.getSnapshot().screen;assert.equal(s.kind,'perspectives');assert.equal(s.partner.id,b.id);assert.equal(s.selected,b.id);assert.equal(s.partners.length,1);
 store.refresh(experienceComparisonHref(a.id,'removed'));s=store.getSnapshot().screen;assert(s.missing);assert.equal(s.partner,null);
 store.refresh(`#experience-record:${a.id}`);store.askDelete();assert.equal(store.getSnapshot().screen.deletion,'confirm');store.cancelDelete();assert.equal(store.getSnapshot().screen.deletion,'idle');input.fail=true;store.askDelete();store.delete();assert.equal(store.getSnapshot().screen.deletion,'failed');assert(!calls.some(c=>c[0]==='navigate'));input.fail=false;store.delete();assert.deepEqual(calls.at(-1),['navigate','#records']);
 store.refresh(`#experience-record:${active.id}`);store.resume();assert.deepEqual(calls.at(-1),['resume',active.id]);input.currentIds=[];store.refresh();const n=calls.length;store.resume();assert.equal(calls.length,n);assert.equal(JSON.stringify([a,b,active]),original);
});
test('classroom snapshots stay read-only and cannot enter solo partner comparisons',()=>{
 const a=experienceFixture('honggildong-v3','gildong'),c=classroomFixture(a);assert(validClassroomDialogueRecord(c));const {store,calls}=setup([a,c]);store.refresh(`#experience-record:${c.id}`);assert.equal(store.getSnapshot().screen.record.kind,'classroom-dialogue');store.resume();assert.deepEqual(calls,[]);store.refresh(experienceComparisonHref(c.id));assert.equal(store.getSnapshot().screen.kind,'missing');
});
for(const [work,role]of recordTargets)test(`${work}: old attempt history and comparison edits use the original edition`,()=>{
 const a=attemptFixture(work,role),b=attemptFixture(work,role,true,a.id),{store,input,calls}=setup([],[a,b]),before=JSON.stringify([a.actions,b.actions]);
 store.refresh(`#record:${a.id}`);assert.equal(store.getSnapshot().screen.kind,'attempt');store.turn(1);assert.equal(store.getSnapshot().screen.page,1);store.refresh(`#compare:${b.id}:${a.id}`);assert.equal(store.getSnapshot().screen.kind,'comparison');
 store.refresh(`#compare:${b.id}:${a.id}:thought`);store.write({reflection:'새 생각 <script>',stance:'확장'});assert.equal(store.getSnapshot().screen.record.reflection,'새 생각 <script>');assert.equal(b.stance,'확장');assert.equal(JSON.stringify([a.actions,b.actions]),before);assert.equal(calls.at(-1)[0],'update');
 input.blockedIds=[b.id];store.refresh(`#record:${b.id}`);assert.equal(store.getSnapshot().screen.kind,'locked');store.refresh(`#compare:${a.id}:${b.id}`);assert.equal(store.getSnapshot().screen.kind,'missing');
});
test('tools only show read-through history and preserve the private memo on failed storage',()=>{
 const attempt=attemptFixture(),input={attempt,editable:true,viewingRecord:false,beforeFirst:false,limit:1,warning:''};let fail=false;
 const store=createToolsStore({read:()=>input,writeMemo:value=>{attempt.memo=value;return !fail;}});assert.equal(store.getSnapshot().history.length,1);store.memo('メモ <태그>');assert.equal(store.getSnapshot().memo.value,'メモ <태그>');assert.match(store.getSnapshot().memo.status,/남겼어요/);fail=true;store.memo('잃지 않을 글');assert.match(store.getSnapshot().memo.status,/보관하지 못했어요/);assert.equal(store.getSnapshot().memo.value,'잃지 않을 글');
 input.editable=false;input.viewingRecord=true;store.refresh();store.memo('이 글은 쓰면 안 됨');assert.equal(attempt.memo,'잃지 않을 글');assert.match(store.getSnapshot().memo.status,/바꿀 수 없어요/);store.panel('help');store.refresh();assert.equal(store.getSnapshot().panel,'help');
});
test('real discussion editions keep first-only records readable and unreached branch outcomes locked',()=>{
 const scene=choiceScene('palace-draft-v4','rabbit'),action=scene.choices[0].id;
 const first={id:'discussion-first',episode:'palace-draft-v4',mode:'group',role:'rabbit',parentId:null,activityVersion,actions:[],stage:'scene',memo:'처음의 메모',reflection:'',stance:'',discussion:{round:'round-first',participant:'seat',first:action,final:null,branchReached:false,aborted:false}};
 const later={...replayDiscussion('palace-draft-v4','rabbit',action),id:'discussion-later',mode:'group',parentId:first.id,activityVersion,memo:'분기 뒤 메모',reflection:'',stance:'',discussion:{round:'round-later',participant:'seat',first:action,final:action,branchReached:true,aborted:false}};
 assert(validDiscussionRecord(first));assert(validDiscussionRecord(later));const {store,input}=setup([],[first,later]);store.refresh(`#record:${first.id}`);assert.equal(store.getSnapshot().screen.kind,'attempt');assert.equal(store.getSnapshot().screen.record.events.length,0);assert(store.getSnapshot().screen.record.trace.first);
 input.blockedIds=[later.id];store.refresh(`#record:${later.id}`);assert.equal(store.getSnapshot().screen.kind,'locked');store.refresh(`#compare:${later.id}:${first.id}`);assert.equal(store.getSnapshot().screen.kind,'locked');
});
