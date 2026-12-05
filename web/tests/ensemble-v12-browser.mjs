import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium,webkit} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
import {createEnsembleWorld,ensembleNode,ensembleStep,validEnsembleWorld} from '../dist/ensemble-engine.js';
import {ensembleWork} from '../dist/ensemble-content.js';
import {openDecision,sendAction} from './ensemble-student-journey.mjs';

// Solo ensemble-v12 (The Happy Prince): the first-night departure and the swallow who offers to stay.
const output=process.env.IYAGI_QA_OUTPUT;
assert(output);
await mkdir(output,{recursive:true});
const server=createServer({store:new RoomStore()});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base=`http://127.0.0.1:${server.address().port}`;
const edition='ensemble-v12', work='happy-prince-v1';
const actors=Object.fromEntries(Object.entries(ensembleWork(work,edition).nodes).map(([id,node])=>[id,node.actor]));
const cases=[
 // The prince plays alone after the swallow leaves on the first night; the program plays the swallow.
 {name:'prince-winter-after-first-night',seat:0,history:['scope','leave'],
  actions:{'departure-witness':'city','prince-winter':'regret','winter-window':'tell','winter-memory':'remember-town','spring-meeting':'ask-news','spring-alone':'wait'},
  expect:{'departure-witness':'대리석 천사','winter-window':'루비가 그대로','spring-meeting':'창 이야기부터 하기로 했다','spring-alone':'들려줄 제비는 오지 않았다'}},
 // The swallow who offered to stay hears that the jewel is an eye before taking it.
 {name:'swallow-offers-to-stay',seat:1,history:['request','accept','deliver','fan','report','stay','stop','let-go'],
  actions:{'farewell-1':'stay','eye-final':'deliver'},stopAfter:'eye-final',
  expect:{'eye-final':'그렇게 못 해요'}},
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
   for(const {name,seat,history,actions,expect,stopAfter} of cases){
    const context=await browser.newContext({viewport,reducedMotion:'reduce'});
    const page=await context.newPage(),errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    page.setDefaultTimeout(12000);
    const initial=createEnsembleWorld(work,seat===0?['me','peer']:['peer','me'],edition);
    const world=history.reduce((state,id)=>ensembleStep(state,ensembleNode(state).actor,id),initial);
    assert.equal(ensembleNode(world).actor,seat,name);
    const key=`iyagi-ensemble-solo-v1:${work}:seat${seat}`;
    await page.goto(base);
    await page.evaluate(({key,world})=>localStorage.setItem(key,JSON.stringify({id:'v12-browser-'+world.episode,world})),{key,world});
    await page.goto(`${base}/ensemble.html?solo=${work}&seat=${seat}`);
    // A saved run with history asks whether to resume.
    await page.getByRole('button',{name:'이어하기',exact:true}).click({timeout:4000}).catch(()=>{});
    const visited=[],seen=new Set(),shots=[];
    for(let turn=0;turn<12;turn++){
     const saved=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).world,key);
     assert(validEnsembleWorld(saved));
     const node=saved.node;
     if(!ensembleNode(saved))break;
     const text=await passageText(page).catch(error=>{throw Error(`${name}: no passage at ${node}: ${error.message.split('\n')[0]}`);});
     if(expect[node]){assert(text.includes(expect[node]),`${name}: ${node} shows ${expect[node]}`);seen.add(node);}
     const shot=`${output}/${browserType}-${name}-${turn+1}.png`;
     await page.screenshot({path:shot,fullPage:true});
     shots.push(shot);
     const action=actions[node];
     assert(action,`${name}: no scripted action at ${node}`);
     visited.push(`${node}/${action}`);
     await openDecision(page);
     await page.locator(`[name=action][value="${action}"]`).check();
     await sendAction(page);
     if(node===stopAfter)break;
     // Wait until the program has played the partner and the turn is the student's again.
     await page.waitForFunction(({key,revision,seat,actors})=>{const w=JSON.parse(localStorage.getItem(key)).world;return w.revision>revision&&(w.node==='end'||actors[w.node]===seat);},{key,revision:saved.revision,seat,actors});
     await page.waitForTimeout(400);
    }
    assert(Object.keys(expect).some(node=>seen.has(node)),`${name}: no expected passage was seen`);
    assert.deepEqual(errors,[]);
    report.push({browser:browserType,viewport,case:name,seat,visited,checked:[...seen],shots});
    await context.close();
   }
  }finally{await browser.close();}
 }
 await writeFile(`${output}/v12-browser.json`,JSON.stringify({edition,report},null,2)+'\n');
 console.log(JSON.stringify({edition,cases:report.length,visited:report.map(item=>item.visited.join(' > '))},null,1));
}finally{server.close();}
