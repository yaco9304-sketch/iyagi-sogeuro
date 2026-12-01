import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium,webkit} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
import {createEnsembleWorld,ensembleEnding,ensembleNode,ensembleStep,validEnsembleWorld} from '../dist/ensemble-engine.js';
import {openDecision,sendAction} from './ensemble-student-journey.mjs';

const output=process.env.IYAGI_QA_OUTPUT;
const edition=process.env.IYAGI_QA_EDITION ?? 'ensemble-v9';
const revised=edition==='ensemble-v10';
assert(revised || edition==='ensemble-v9');
assert(output);
await mkdir(output,{recursive:true});
const server=createServer({store:new RoomStore()});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base=`http://127.0.0.1:${server.address().port}`;
const cases=[
 {work:'honggildong-v3',seat:0,history:['hurt','comfort','reason','wish','where','ask-shelter','offer'],action:'stay',next:'end',ending:'sheltered',prose:'방을 내어 주고'},
 {work:'palace-draft-v4',seat:1,history:['liver','quote','escort','mission','ask-safety'],action:'hold',next:'end',ending:'harbor',prose:'바다를 건너는 일'},
 {work:'happy-prince-v1',seat:1,history:['request','accept','deliver','watch','report','stay','request','deliver','detail','heard','stay','request','deliver','detail','urge-leave'],action:'leave',next:'end',ending:'departed-without-sight',prose:revised?'이집트로 떠나라고':'이집트로 가라고'},
 {work:'everlasting-shirt-v1',seat:1,history:['ask','private','private','defer','wait','space','limit'],action:'thanks',absent:'ask',next:'end',ending:'kept',prose:'재촉하지 않고'},
 {work:'emperor-clothes-v1',seat:1,history:['look','praise','inspect','praise','keep'],action:'ask',next:'king-final-word',partner:'minister-procession/correct',prose:'별다른 말을 붙이지 않고'},
];
if(revised){
 cases[3]={work:'everlasting-shirt-v1',seat:0,history:['ask','private','private','defer','mother','remember','mother','ask'],action:'mother-sight',absent:'mother',next:'end',ending:'partial',prose:'아직 말하지 않은 일'};
 cases[4]={work:'emperor-clothes-v1',seat:1,history:['look','praise','inspect','praise','keep','ask','continue'],action:'pause',next:'end',ending:'late-stop',prose:'신하는 새 말을 보태지 않고'};
}
const report=[];
try{
 for(const [browserType,engine,viewport] of [
  ['chromium',chromium,{width:1024,height:768}],
  ['webkit',webkit,{width:390,height:844}],
 ]){
  const browser=await engine.launch(browserType==='chromium'?{executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'}:{});
  try{
   for(const scenario of cases){
    const {work,seat,history,action,next,ending,prose,absent,partner}=scenario;
    const context=await browser.newContext({viewport,reducedMotion:'reduce'});
    const page=await context.newPage(),errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    page.setDefaultTimeout(12000);
    const initial=createEnsembleWorld(work,seat===0?['me','peer']:['peer','me'],edition);
    const world=history.reduce((state,id)=>ensembleStep(state,ensembleNode(state).actor,id),initial);
    const key=`iyagi-ensemble-solo-v1:${work}:seat${seat}`;
    await page.goto(base);
    await page.evaluate(({key,world})=>localStorage.setItem(key,JSON.stringify({id:'v9-browser-'+world.episode,world})),{key,world});
    await page.goto(`${base}/ensemble.html?solo=${work}&seat=${seat}`);
    const passage=page.locator('[data-scene-passage]');
    await passage.waitFor();
    const nextPage=page.getByRole('navigation',{name:'장면의 쪽 넘기기'}).getByRole('button',{name:'다음 쪽',exact:true});
    let text=await passage.textContent();
    while(await nextPage.count()){
     await nextPage.click();
     text+=await passage.textContent();
    }
    assert(text.includes(prose),work);
    await openDecision(page);
    if(absent)assert.equal(await page.locator(`[name=action][value="${absent}"]`).count(),0);
    await page.locator(`[name=action][value="${action}"]`).check();
    await sendAction(page);
    await page.waitForFunction(({key,next})=>JSON.parse(localStorage.getItem(key)).world.node===next,{key,next});
    const saved=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).world,key);
    assert(validEnsembleWorld(saved));
    assert.equal(saved.events[world.revision].action,action);
    if(partner)assert.equal(saved.events.slice(world.revision+1).map(event=>event.node+'/'+event.action).join(','),partner);
    if(ending){
     assert.equal(ensembleEnding(saved).id,ending);
     await page.getByText(ensembleEnding(saved).title,{exact:true}).first().waitFor();
     if(revised){
      await page.getByText('체험 기록 보기',{exact:true}).click();
      await page.locator('[data-do=history]').click();
      await page.getByRole('dialog').getByText(/^프로그램의 /).first().waitFor();
      await page.keyboard.press('Escape');
     }
    }
    await page.reload();
    await page.locator('#stage-title, #open-reading, [data-do=npc]').first().waitFor();
    assert.deepEqual(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).world,key),saved);
    assert.deepEqual(errors,[]);
    report.push({edition,browserType,work,node:world.node,action,next,ending:ending??null,restored:true});
    await context.close();
   }
  }finally{await browser.close();}
 }
}finally{
 await writeFile(`${output}/branch-browser.json`,JSON.stringify(report,null,2)+'\n');
 server.closeAllConnections();
 await new Promise(resolve=>server.close(resolve));
}
console.log(JSON.stringify(report));
