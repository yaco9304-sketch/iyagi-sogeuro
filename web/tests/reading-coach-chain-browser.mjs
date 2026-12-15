// Two live browsers, no production accounts or data.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {readingLesson,sharedLesson} from './reading-support-fixture.mjs';
import {openTeacherTask} from './teacher-navigation.mjs';
import {roomSessionKey} from '../dist/story-storage-keys.js';
import {reflectionChoices} from '../dist/ensemble-engine.js';
import {putStudentWriting,putTeacherFeedback,putFeedbackResponse,deleteTeacherWriting} from '../server/class-writing-store.js';

const browser=await chromium.launch({executablePath:process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const button=(element,name)=>element.getByRole('button',{name,exact:true});
const dir=process.env.IYAGI_QA_OUTPUT;
if(dir)await mkdir(dir,{recursive:true});
async function check(shared){
 const f=shared?sharedLesson():readingLesson();
 f.finish();
 const server=createServer({store:f.store});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+server.address().port;
 const teacher=await browser.newPage({viewport:{width:1366,height:768}});
 const pupil=await browser.newPage({viewport:{width:844,height:390},hasTouch:true});
 const errors=[], mode=shared?'same':'pair';
 for(const p of [teacher,pupil]){
  p.on('pageerror',error=>errors.push(error.message));
  p.setDefaultTimeout(11000);
 }
 const capture=async(page,name)=>dir && page.screenshot({path:dir+'/'+mode+'-'+name+'.jpg',quality:83,animations:'disabled'});
 try{
  const session={code:f.code,token:f.teacher.token};
  if(shared) {
   await teacher.addInitScript(s=>sessionStorage.setItem('iyagi-teacher-class-v1',JSON.stringify({session:s,pending:null})),{...session,teacherKey:'ABCD-EFGH-JKMN'});
   await teacher.goto(base+'/');
   await button(teacher,'메뉴 모음').click();
   await teacher.locator('#teacher-dialog').getByRole('button',{name:/수업 관리/}).click();
   await teacher.getByRole('button',{name:/^수업 중/}).click();
  } else {
   await teacher.addInitScript(s=>sessionStorage.setItem('iyagi-ensemble-teacher-v1',JSON.stringify(s)),{...session,key:''});
   await teacher.goto(base+'/teacher.html');
   await openTeacherTask(teacher,'during');
  }
  await button(teacher,'1모둠').click();
  await button(teacher,'1모둠 학생 글 확인').click();
  const participant=f.state(0).me;
  const row=teacher.locator(shared?'#writing-'+f.round+'-'+participant:'#teacher-writing-'+participant);
  await row.locator(':scope > summary').click();
  await row.getByText('후속 질문 보내기',{exact:true}).click();
  const prompt=row.getByLabel('보낼 질문');
  const draft='신하는 어떤 마음이었을까요?';
  await prompt.fill(draft);
  await prompt.evaluate(el=>el.setSelectionRange(1,3));
  let loads=0;
  const watch=req=>{if(req.url().endsWith('/writing'))loads++;};
  teacher.on('request',watch);
  const speech='빈 베틀을 보고도 그대로 말하지 못했어요.';
  const s=f.state(0),v=s.current;
  if(shared) putStudentWriting(f.store,f.room,f.seats[0].token,{requestId:randomUUID(),round:f.round,contentDigest:s.contentDigest,
   expectedRevision:0,speeches:[],reflections:{'emperor-fear':{text:speech,mark:{page:0,block:0},meaning:'겁이 났어요.'}}});
  else {
   const choice=reflectionChoices(v.episode,v.edition,v.events,v.seat)[0];
   f.cmd(0,{type:'ensemble-action',ensembleRevision:v.revision,action:'reflect-choice',choiceEvent:choice.id,reasonMode:'picked',sourceScene:choice.scene,speech});
  }
  await row.getByText(speech,{exact:true}).first().waitFor();
  assert.deepEqual(await prompt.evaluate(el=>[document.activeElement===el,el.value,el.selectionStart,el.selectionEnd]),[true,draft,1,3]);
  const question='신하가 마음속으로 한 말을 찾아볼래요?';
  putTeacherFeedback(f.store,f.code,f.teacher.token,{round:f.round,participant,writingRevision:1,expectedRevision:0,requestId:randomUUID(),text:question});
  const text='입 밖으로 한 말은 달랐어요.';
  putFeedbackResponse(f.store,f.room,f.seats[0].token,{requestId:randomUUID(),round:f.round,feedbackRevision:1,quote:'',keep:false,text});
  await row.getByText(text,{exact:true}).first().waitFor();
  assert.equal(loads,0);
  assert.equal(await prompt.inputValue(),draft);
  teacher.off('request',watch);
  console.log(mode,'live submission and reply, cursor, no full refresh');
  await pupil.addInitScript(([key,seat])=>sessionStorage.setItem(key,JSON.stringify(seat)),[roomSessionKey,{code:f.room,token:f.seats[0].token,protocol:f.protocol}]);
  await pupil.goto(shared?base+'/#room':base+'/ensemble.html?class='+f.code);
  const dialog=pupil.locator('dialog.reading-help[open]');
  for(const [value,id,answer] of [
   ['baseline','baseline-0','처음에는 무슨 말인지 몰라 걱정했을 거예요.'],
   ['initial','initial-0','임금님이 뭐라고 하실지 걱정이 됐을 거예요.'],
   ['guided','guided-0','벼슬을 잃을까 봐 겁이 났을 것 같아요.'],
   ['again','guided-0-2','속으로 놀랐지만 겉으로는 웃었을 거예요.'],
   ['fresh','fresh-0','눈길을 피하는 모습을 보고 망설였다고 생각해요.']
  ]) {
   console.log(mode,'asking',value);
   await row.getByRole('combobox',{name:/읽을 글/}).selectOption(value);
   if(value==='again') await prompt.fill('겉으로는 어떻게 행동했나요?');
   const sent=await prompt.inputValue();
   await button(row,'푸름에게만 보내기').click();
   const sentTask=row.locator('[data-reading-task="'+id+'"]');
   await sentTask.waitFor();
   await button(pupil,'선생님 질문 1').click();
   const task=dialog.locator('[data-question="'+id+'"]');
   await task.getByText(sent,{exact:true}).waitFor();
   if(value==='again'){
    await task.getByText('앞서 내가 보낸 답',{exact:true}).click();
    await task.getByText('벼슬을 잃을까 봐 겁이 났을 것 같아요.',{exact:true}).waitFor();
   }
   await task.getByRole('button').first().click();
   assert(await task.getByLabel('글에서 짚은 말').inputValue());
   await task.getByLabel('내 생각',{exact:true}).fill(answer);
   if(value==='fresh')await capture(pupil,'independent');
   await button(task,'선생님께 답 보내기').click();
   await task.locator(':scope > summary').filter({hasText:'답을 보냈어요'}).waitFor();
   await button(dialog,'닫기').click();
   await sentTask.getByText(answer,{exact:true}).waitFor();
   if(value==='again'||value==='fresh'){
    await sentTask.getByRole('checkbox').check();
    await sentTask.getByRole('combobox').selectOption('새로 관찰');
    await sentTask.locator(':scope > summary').filter({hasText:'새로 관찰'}).waitFor();
   }
  }
  const summary=teacher.getByText(/학습 결과 · 교사가/);
  await summary.click();
  await teacher.getByText(/인물의 마음.*전후 비교 1명 중 새로 관찰 1명/).click();
  const independent=teacher.getByText(/혼자 읽은 두 글을 비교한 학생 1명 중 새로 관찰 1명/);
  await independent.click();
  await independent.scrollIntoViewIfNeeded();
  await capture(teacher,'results');
  assert.equal(f.pupil(1).tasks.length,0);
  assert(!JSON.stringify(f.pupil(0)).includes('새로 관찰'));
  f.manage('close');
  deleteTeacherWriting(f.store,f.code,f.teacher.token,{requestId:randomUUID()});
  await teacher.getByText('서버 수집 글을 지웠습니다.',{exact:true}).waitFor();
  await pupil.locator('.reading-help-open').waitFor({state:'detached'});
  assert.equal(await teacher.locator('.reading-review').count(),0);
  assert.deepEqual(errors,[]);
  console.log(mode,'five tasks, same goal, teacher confirmation, separate summaries, deletion');
 } catch(error) {
  console.error(mode,errors);
  await capture(teacher,'failed-teacher'); await capture(pupil,'failed-pupil');
  throw error;
 } finally {
  await Promise.all([pupil.close(),teacher.close()]);
  server.closeAllConnections();
  await new Promise(resolve=>server.close(resolve));
 }
}
try { for(const shared of [false,true])await check(shared); }
finally{await browser.close();}
