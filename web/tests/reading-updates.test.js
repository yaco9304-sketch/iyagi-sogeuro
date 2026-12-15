import test from 'node:test';
import assert from 'node:assert/strict';
import {readingLesson,sharedLesson} from './reading-support-fixture.mjs';
import {readingSupport} from '../server/class-writing-store.js';
import {readingUpdates} from '../src/services/reading-updates.ts';
import {parseAid,parseLiveReading} from '../src/contracts/reading-coach.ts';

for(const make of [readingLesson,sharedLesson]) test(make.name+' · only changed reading evidence travels to the open teacher view',async()=>{
 const lesson=make(),{store,teacher,code,round,state}=lesson;
 const group=()=>({number:1,live:lesson.monitor().map(parseLiveReading)});
 const rows=state(0).players.map(({id})=>({participant:id,group:1,round,aid:parseAid({})}));
 const calls=[];
 const load=async body=>{
  calls.push(body);
  return readingSupport(store,code,teacher.token,true,body);
 };
 assert.equal(await readingUpdates(rows,[group()],null,load),null);
 lesson.finish();
 lesson.pupil(0,{type:'fact',choice:lesson.writing().guide.correct,text:'첫 설명을 한 학생'});
 assert(!JSON.stringify(group()).includes('첫 설명을 한 학생'));
 assert.equal(await readingUpdates(rows,[group()],2,load),null);
 assert.equal(calls.length,0);
 const updated=await readingUpdates(rows,[group()],1,load);
 assert.deepEqual(calls[0].seats,[{round,participant:state(0).me}]);
 assert.equal(updated[0].aid.first.text,'첫 설명을 한 학생');
 assert.equal(updated[1],rows[1]);
 assert.equal(await readingUpdates(updated,[group()],null,load),null);
 assert.equal(calls.length,1);
 lesson.teach(0,{type:'flag',status:'다음 차시 재확인',scene:0,reason:'근거를 물어보기'});
 const flagged=await readingUpdates(updated,[group()],null,load);
 assert.equal(flagged[0].aid.flags[0].reason,'근거를 물어보기');
 assert(!JSON.stringify(lesson.pupil(0)).includes('근거를 물어보기'));
 assert.throws(()=>readingSupport(store,code,lesson.seats[0].token,true,calls[0]));
 await assert.rejects(load({type:'updates',seats:[{round,participant:'없는 학생'}]}));
 await assert.rejects(load({type:'updates',seats:[{round:'다른 모둠',participant:state(0).me}]}));
 const old=await readingUpdates(flagged,[{...group(),live:[{id:state(0).me,supportRevision:20}]}],null,async()=>({updates:[{...rows[0],aid:{}}]}));
 assert.equal(old[0],flagged[0]);
});
