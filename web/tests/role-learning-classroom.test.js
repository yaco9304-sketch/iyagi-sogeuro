import {recordContentMarkup} from './render-record-content.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { RoomStore } from '../server/room-store.js';
import { createClassroom, joinClassroom, classroomCommand } from '../server/classroom-store.js';
import { putStudentWriting, getStudentWriting, getTeacherWriting, teacherWritingText } from '../server/class-writing-store.js';
import { dialogueDefinitions, dialogueForRole, dialogueNextIds, replayDialogue } from '../dist/dialogue-activity.js';
import { ClassroomDialogue } from '../dist/classroom-dialogue.js';
import { readingMark } from '../dist/reading-support.js';
import { validClassroomDialogueRecord, recordText } from '../dist/experience-records.js';

const definitions = Object.values(dialogueDefinitions).filter(d => d.roleLearning);
const roles = ['rabbit', 'king', 'gildong', 'father', 'prince-statue', 'prince-swallow', 'shirt-changnam', 'shirt-teacher', 'emperor-minister', 'emperor-king'];
function fixture(d) {
  let store = new RoomStore();
  const teacher = createClassroom(store, { episode:d.episode, role:d.role, activityVersion:d.activityVersion, groups:1, writingVersion:'class-writing-v1', requestId:randomUUID() });
  const students = Array.from({length:4}, (_,i) => joinClassroom(store, teacher.snapshot.code, {group:1,nickname:`학생${i}`,protocol:8,requestId:randomUUID()}));
  const state = i => store.get(students[i].snapshot.code, students[i].token, 8);
  const send = (i,type,extra={}) => { const s=state(i); return store.command(s.code, students[i].token, {protocol:8,type,requestId:randomUUID(),version:s.version,activityVersion:s.activityVersion,instanceId:s.instanceId,contentDigest:s.contentDigest,round:s.round,beat:s.beat,configEpoch:s.configEpoch,...extra}); };
  const starts = d.work.nodes[d.work.start].choices;
  for(let i=0;i<4;i++) send(i,'ready',{ready:true});
  classroomCommand(store, teacher.snapshot.code, teacher.token, {type:'start',requestId:randomUUID()});
  for(let i=0;i<4;i++) send(i,'first',{action:starts[0].id});
  for(let i=0;i<4;i++) send(i,'discussion-done');
  for(let i=0;i<4;i++) send(i,'final',{action:starts[i%2 ? 1 : 0].id});
  for(let i=0;i<4;i++) {
    for(let n=0;!state(i).current.dialogue.ended;n++) {
      assert(n<20);
      const s=state(i), choices=dialogueNextIds(s.current.dialogue.actions,d);
      send(i,'dialogue-action',{action:choices[0],dialogueRevision:s.current.dialogue.actions.length});
    }
    send(i,'read');
  }
  assert.equal(state(0).stage,'compare');
  return { get store(){return store;},teacher,students,state,send,
    restart(){store=new RoomStore({snapshot:structuredClone({version:3,rooms:store.rooms,classrooms:store.classrooms})});} };
}
function disk() { const values=new Map();return {getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)}; }
function sourceMark(ui) {
  const passage=ui.passage(0);
  for(let page=0;page<(passage.pages?.length||0);page++) for(let block=0;block<passage.pages[page].length;block++) {
    const mark={page,block};if(readingMark(ui.work,ui.attempt,passage,mark))return mark;
  }
  assert.fail('a real original passage is available');
}
test('five works opt into exactly ten new dialogue classes while earlier activity ids remain intact',()=>{
  assert.deepEqual(definitions.map(d=>d.role).sort(),[...roles].sort());
  assert.equal(new Set(definitions.map(d=>d.episode)).size,5);
  assert.equal(Object.keys(dialogueDefinitions).length,39);
  for(const d of definitions){
    assert.equal(dialogueForRole(d.episode,d.role),d);
    const old=dialogueDefinitions[d.previousActivityVersion];assert(old&&!old.roleLearning);
    assert(d.learningSupport&&Object.values(d.roleFrame).every(v=>typeof v==='string'&&v.length));
    if(d.role==='prince-swallow') {assert.equal(old.work.version,'swallow-grounded-conversation-v1');assert.equal(d.work.version,'swallow-delivery-v2');}
    else assert.equal(d.work,old.work,'new support does not rewrite existing dialogue');
  }
});

for(const d of definitions)test(`${d.role}: four individual judgments, optional reason and source survive local restore, private submission and server restart`,()=>{
  const f=fixture(d), storage=disk(), room={snapshot:f.state(0)}, ui=new ClassroomDialogue(room,storage);ui.sync();
  const id=ui.passage(0).id, reason=`친구는 ${d.role}의 제약을 이야기했다. 나는 그 까닭을 듣고도 내 판단을 유지했다. <b>내 글</b>`;
  ui.annotations[id]={discussionReason:reason,discussionChange:'clearer',change:'same',mark:sourceMark(ui)};
  ui.annotationChanged(id);ui.persist();
  const held=ui.store.get(ui.recordId);assert(validClassroomDialogueRecord(held));assert(recordText(held).includes(reason));
  assert(recordContentMarkup(held,{restorable:true}).includes('&lt;b&gt;내 글&lt;/b&gt;'));
  const restored=new ClassroomDialogue(room,storage);restored.sync();assert.equal(restored.annotations[id].discussionReason,reason);
  const draft=restored.writingBody(room.snapshot);assert.equal(draft.reflections[id].discussionReason,reason);
  assert.equal(getStudentWriting(f.store,room.snapshot.code,f.students[0].token).record,null,'draft never uploads');
  const body={...draft,requestId:randomUUID(),expectedRevision:0};
  const post=b=>putStudentWriting(f.store,room.snapshot.code,f.students[0].token,b);
  const first=post(body);assert.equal(post(body).revision,1,'same receipt is idempotent');
  const mark=first.record.reflections[0].mark;assert(mark.text&&!mark.text.includes('undefined'));
  assert.equal(first.record.first,first.record.final,'keeping a choice is valid');
  const peer=f.state(1);assert.notEqual(peer.current.first,peer.current.final,'a peer can independently change');
  assert(!JSON.stringify(peer).includes(reason));assert.equal(getStudentWriting(f.store,peer.code,f.students[1].token).record,null);
  assert.throws(()=>getTeacherWriting(f.store,f.teacher.snapshot.code,f.students[0].token),e=>e.status===401);
  const second=post({...body,requestId:randomUUID(),expectedRevision:1,reflections:{[id]:{...draft.reflections[id],discussionReason:'다른 까닭을 덧붙였다.'}}});
  assert.equal(second.revision,2,'reason-only changes create a revision');
  assert.equal(second.record.history[0].reflections[0].discussionReason,reason);
  f.restart();assert.equal(getTeacherWriting(f.store,f.teacher.snapshot.code,f.teacher.token).records[0].reflections[0].discussionReason,'다른 까닭을 덧붙였다.');
  const exported=teacherWritingText(f.store,f.teacher.snapshot.code,f.teacher.token).text;assert(exported.includes(reason)&&exported.includes(mark.text));
  const recovered=new ClassroomDialogue(room,disk());recovered.sync();recovered.fillFromServer(first.record);assert.equal(recovered.annotations[id].discussionReason,reason);
  recovered.annotations[id].discussionReason='';recovered.annotationChanged(id);recovered.fillFromServer(first.record);assert.equal(recovered.annotations[id].discussionReason,'','a locally cleared draft is not overwritten');
  assert.throws(()=>post({...body,requestId:randomUUID(),expectedRevision:2,reflections:{[id]:{text:'',discussionReason:'가'.repeat(1001)}}}),e=>e.status===400);
  assert.throws(()=>post({...body,requestId:randomUUID(),expectedRevision:2,reflections:{[id]:{text:'',mark:{page:999,block:0}}}}),e=>e.status===400);
  const cleared=post({...body,requestId:randomUUID(),expectedRevision:2,reflections:{[id]:{text:'',discussionReason:''}}});
  assert.equal(cleared.record.reflections[0].discussionReason,'');assert.equal(cleared.record.history.at(-1).reflections[0].discussionReason,'다른 까닭을 덧붙였다.');
  if(d.role==='prince-swallow'){
    const s=f.state(0), steps=replayDialogue(s.current.dialogue.actions,undefined,d).state.history;
    const index=steps.findIndex(h=>h.kind==='action');assert(index>=0);
    assert.throws(()=>post({...body,requestId:randomUUID(),expectedRevision:3,speeches:[{requestId:s.current.dialogue.actions[index].requestId,text:'물건 행동을 대사로 위조'}]}),e=>e.status===400);
  }
});

test('a lost writing response resends the same reason without advancing revision twice or uploading newer draft',async()=>{
  const d=definitions.find(d=>d.role==='gildong'), f=fixture(d), storage=disk();let lose=true;
  const room={snapshot:f.state(0),session:{token:f.students[0].token},connected:true,
    async request(_url,options){if(options.method==='POST'){const result=putStudentWriting(f.store,this.snapshot.code,this.session.token,options.body);if(lose){lose=false;throw Error('reply lost');}return result;}return getStudentWriting(f.store,this.snapshot.code,this.session.token);}};
  const ui=new ClassroomDialogue(room,storage);ui.sync();const id=ui.passage(0).id;
  ui.annotations[id]={discussionReason:'제출한 까닭'};ui.annotationChanged(id);ui.persist();
  assert.equal(await ui.submitWriting(),false);assert(ui.pendingFor(ui.recordId));
  ui.annotations[id].discussionReason='아직 안 보낸 수정';ui.persist();
  const restored=new ClassroomDialogue(room,storage);restored.sync();assert.equal(await restored.submitWriting({resendOnly:true}),true);
  assert.equal(restored.annotations[id].discussionReason,'아직 안 보낸 수정');
  const server=getStudentWriting(f.store,room.snapshot.code,room.session.token);assert.equal(server.revision,1);assert.equal(server.record.reflections[0].discussionReason,'제출한 까닭');
});

test('older learning-support classes reject the new reason field but still accept their original writing shape',()=>{
  const d=dialogueDefinitions['teacher-perspective-dialogue-v2'],f=fixture(d),s=f.state(0),id=d.work.readings[0].id;
  const body={requestId:randomUUID(),round:s.round,contentDigest:s.contentDigest,expectedRevision:0,speeches:[],reflections:{[id]:{text:'',discussionChange:'same',discussionReason:'새 필드'}}};
  assert.throws(()=>putStudentWriting(f.store,s.code,f.students[0].token,body),e=>e.status===400);
  delete body.reflections[id].discussionReason;
  assert.equal(putStudentWriting(f.store,s.code,f.students[0].token,body).revision,1);
});
