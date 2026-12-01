import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium,webkit} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
import {createEnsembleWorld,ensembleEnding,ensembleNode,ensembleStep,validEnsembleWorld} from '../dist/ensemble-engine.js';
import {openDecision,sendAction} from './ensemble-student-journey.mjs';

// Solo ensemble-v11: paths that used to end early continue to the last scene.
const output=process.env.IYAGI_QA_OUTPUT;
assert(output);
await mkdir(output,{recursive:true});
const server=createServer({store:new RoomStore()});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base=`http://127.0.0.1:${server.address().port}`;
const edition='ensemble-v11';
const night=['hurt','comfort','reason','wish','where','ask-shelter','offer','stay'];
const cases=[
 {name:'gildong-stays-home',work:'honggildong-v3',seat:0,history:[...night,'hide'],prose:'조용히 덮였다',steps:[
  {action:'stay-again',next:'household-gildong',title:'집 안에서 맞은 날들',prose:'산정에서 지낸다'},
  {action:'mother',next:'end',title:'집 안에서 맞은 날들',ending:'home-mother'},
 ]},
 {name:'father-morning-then-farewell',work:'honggildong-v3',seat:1,history:night,prose:'숨기지 못하고',steps:[
  {action:'expel',next:'permission',title:'위협 뒤의 작별',prose:'받는 대우는 그대로라며'},
 ]},
 {name:'minister-reports-the-weavers',work:'emperor-clothes-v1',seat:0,history:['look','truth','delay'],prose:'비단과 금실을 더 달라고',steps:[
  // Solo plays one program turn after the student's action; the king's deadline choice comes back as inspection.
  {action:'empty',next:'inspection',title:'보고를 받은 임금'},
 ]},
 {name:'king-after-the-empty-loom',work:'emperor-clothes-v1',seat:1,history:['look','praise','inspect','admit','own','own-report'],prose:'처음 한 칭찬부터 바로잡겠다고',steps:[
  {action:'speak',next:'end',title:'빈 베틀이 드러난 뒤',ending:'spoke-plainly'},
 ]},
 {name:'king-remembers-the-empty-loom',work:'emperor-clothes-v1',seat:1,history:['look','truth','inspect','delay','empty'],prose:'베틀 위에 오르지 않았다고 아뢴다',steps:[
  {action:'march',next:'king-hears',title:'행진과 아이의 말',prose:'내 눈으로 확인한 빈 베틀이 떠올랐다'},
 ]},
 {name:'changnam-exercises-without-sharing-more',work:'everlasting-shirt-v1',seat:0,history:['ask','shoes','tell','listen','wait','ask','mother','ask'],prose:'지금 꺼낼 수 있다',steps:[
  {action:'stop',next:'classroom-practice',title:'다음 날, 바지와 짚신',prose:'겉옷은 그대로 입어도 된다'},
  {action:'line',next:'end',title:'다음 날, 바지와 짚신',ending:'partial'},
 ]},
 {name:'teacher-makes-room-for-changnam',work:'everlasting-shirt-v1',seat:1,history:['ask','shoes','tell','listen','wait','ask','limit'],prose:'왜 그런 차림으로 왔는지는 알 수 없다',steps:[
  {action:'revise',next:'after-class',title:'다음 날, 바지와 짚신',prose:'줄로 돌아오자 옆 아이가 한 발짝 비켜 주었다'},
  {action:'door',next:'end',title:'다음 날, 바지와 짚신',ending:'kept'},
 ]},
 {name:'rabbit-held-in-the-palace',work:'palace-draft-v4',seat:0,history:['liver','quote','escort','delay'],prose:'배를 가르고 보자',steps:[
  {action:'hold-out',next:'palace-rabbit',title:'용궁에 붙들린 토끼',prose:'바위의 생김새'},
  {action:'bargain',next:'end',title:'용궁에 붙들린 토끼',ending:'held-bargain'},
 ]},
 {name:'swallow-goes-to-egypt',work:'happy-prince-v1',seat:1,history:['request','accept','deliver','watch','report'],prose:'루비를',steps:[
  {action:'leave',next:'egypt',title:'이집트로 간 제비',prose:'루비를 어머니의 집에 놓고 왔다'},
  {action:'tell',next:'spring-choice',title:'이집트로 간 제비',prose:'왕자 이야기를 했다'},
  {action:'return',next:'end',title:'제비가 떠난 겨울',ending:'spring-return'},
 ]},
];
const report=[];
const passageText=async page=>{
 const passage=page.locator('[data-scene-passage]');
 await passage.waitFor();
 const nextPage=page.getByRole('navigation',{name:'장면의 쪽 넘기기'}).getByRole('button',{name:'다음 쪽',exact:true});
 let text=await passage.textContent();
 while(await nextPage.count()){await nextPage.click();text+=await passage.textContent();}
 return text;
};
try{
 for(const [browserType,engine,viewport] of [
  ['chromium',chromium,{width:1024,height:768}],
  ['webkit',webkit,{width:390,height:844}],
 ]){
  const browser=await engine.launch(browserType==='chromium'?{executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'}:{});
  try{
   for(const {name,work,seat,history,prose,steps} of cases){
    const context=await browser.newContext({viewport,reducedMotion:'reduce'});
    const page=await context.newPage(),errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    page.setDefaultTimeout(12000);
    const initial=createEnsembleWorld(work,seat===0?['me','peer']:['peer','me'],edition);
    const world=history.reduce((state,id)=>ensembleStep(state,ensembleNode(state).actor,id),initial);
    assert.equal(ensembleNode(world).actor,seat,name);
    const key=`iyagi-ensemble-solo-v1:${work}:seat${seat}`;
    await page.goto(base);
    await page.evaluate(({key,world})=>localStorage.setItem(key,JSON.stringify({id:'v11-browser-'+world.episode,world})),{key,world});
    await page.goto(`${base}/ensemble.html?solo=${work}&seat=${seat}`);
    assert((await passageText(page)).includes(prose),name);
    const shots=[];
    for(const [index,{action,next,title,prose:after,ending}] of steps.entries()){
     await openDecision(page);
     await page.locator(`[name=action][value="${action}"]`).check();
     await sendAction(page);
     await page.waitForFunction(({key,next})=>JSON.parse(localStorage.getItem(key)).world.node===next,{key,next});
     const saved=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).world,key);
     assert(validEnsembleWorld(saved));
     if(ending){
      assert.equal(ensembleEnding(saved).id,ending);
      await page.getByText(ensembleEnding(saved).title,{exact:true}).first().waitFor();
     }else{
      if(after)assert((await passageText(page)).includes(after),`${name}: ${after}`);
      else await page.locator('#stage-title').first().waitFor();
     }
     const heading=await page.locator('#stage-title').first().textContent().catch(()=>null);
     if(heading!==null)assert.equal(heading.trim(),title,`${name} step ${index}`);
     const shot=`${output}/${browserType}-${name}-${index+1}.png`;
     await page.screenshot({path:shot,fullPage:true});
     shots.push(shot);
    }
    await page.reload();
    await page.locator('#stage-title, #open-reading, [data-do=npc]').first().waitFor();
    assert.deepEqual(errors,[]);
    report.push({browser:browserType,viewport,case:name,work,seat,steps:steps.map(step=>step.action),shots});
    await context.close();
   }
  }finally{await browser.close();}
 }
 await writeFile(`${output}/v11-browser.json`,JSON.stringify({edition,report},null,2)+'\n');
 console.log(JSON.stringify({edition,cases:report.length}));
}finally{
 server.close();
}
