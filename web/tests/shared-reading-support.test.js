import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { sharedLesson,sharedRoles } from './reading-support-fixture.mjs';
import { classroomCommand } from '../server/classroom-store.js';
import { deleteTeacherWriting,teacherWritingText } from '../server/class-writing-store.js';

for(const d of sharedRoles) test(d.role+' · same-role questions follow progress and stay private',()=>{
 const f=sharedLesson(d);
 const {guide,records,support}=f.writing();
 assert.equal(support.length,4);
 assert.equal(records.length,0);
 assert(guide.excerpt && guide.sceneQuestions.length===6 && guide.sceneQuestions.every(q=>typeof q==='string' && q.length));
 assert.equal(f.state(0).readingNotice.available,false);
 const ask={type:'ask',scene:0};
 f.pupil(0,ask); f.pupil(0,ask);
 assert.deepEqual(f.monitor()[0].requests,[0]);
 f.teach(0,{type:'resolve',scene:0});
 f.teach(0,{type:'flag',scene:0,status:'확인 전',reason:'교사 전용 확인 기록'});
 assert(!JSON.stringify(f.state(0)).includes('교사 전용 확인 기록'));
 assert.deepEqual(f.monitor()[0].requests,[]);
 const early={type:'assign',mode:'guided',goal:0,prompt:'인물의 마음을 짐작해 볼까요?'};
 f.teach(1,early);
 assert.equal(f.pupil(1).tasks,undefined);
 assert.throws(()=>f.pupil(0,{type:'fact',choice:0,text:'이른 답변'}));
 f.finish();
 assert.deepEqual(f.monitor()[0].answered,[0,1,2,3]);
 if(d.short) {
  assert.equal(f.state(0).readingNotice.available,false);
  for(let i=0;i<4;i++) f.cmd(i,{type:'compare-done'});
  f.cmd(0,{type:'open-wrap'});
 }
 assert.equal(f.state(0).readingNotice.available,true);
 assert.equal(f.pupil(1).tasks[0].prompt,early.prompt);
 assert.equal(f.pupil(0).tasks.length,0);
 f.pupil(0,{type:'fact',choice:guide.correct,text:'내가 처음 짚은 말'});
 const assign={type:'assign',mode:'guided',goal:2,prompt:'어떤 말이 눈에 들어왔나요?'};
 f.teach(0,assign);f.teach(0,assign);
 const answer={type:'answer',id:'guided-2',quote:guide.excerpt.slice(0,5),text:'학생이 보탠 근거'};
 assert.throws(()=>f.pupil(1,answer));
 f.pupil(0,answer);f.pupil(0,answer);
 f.teach(0,{type:'review',id:answer.id,review:'새로 관찰',comparable:true});
 assert.equal(f.writing().support[0].aid.tasks[0].before,'내가 처음 짚은 말');
 assert(!JSON.stringify(f.monitor()).includes(answer.text));
 assert(!JSON.stringify(f.pupil(1)).includes(answer.text));
 assert(!JSON.stringify(f.pupil(0)).includes('새로 관찰'));
 assert(teacherWritingText(f.store,f.code,f.teacher.token).text.includes(answer.text));
 if(!d.short) for(let i=0;i<4;i++) f.cmd(i,{type:'compare-done'});
 assert.equal(f.monitor()[0].scene,5);
 f.manage('close');
 assert.equal(f.pupil(0).tasks.length,1);
 deleteTeacherWriting(f.store,f.code,f.teacher.token,{requestId:randomUUID()});
 assert.throws(()=>f.pupil(0));
 assert(!JSON.stringify(f.writing()).includes(answer.text));
});

test('shared assignments and participation omit withdrawn seats',()=>{
 const f=sharedLesson();
 const player=f.state(3).me;
 const now=f.store.clock(); f.store.clock=()=>now+90000;
 for(let i=0;i<3;i++) f.state(i);
 classroomCommand(f.store,f.code,f.teacher.token,{type:'exclude',group:1,player,requestId:randomUUID()});
 f.teach(0,{type:'assign',mode:'guided',goal:1,prompt:'어떤 일이 생겼나요?',group:true});
 assert.equal(f.monitor().length,3);
 assert.equal(f.writing().support.filter(r=>r.aid.tasks?.length).length,3);
 assert.throws(()=>f.pupil(3));
});
