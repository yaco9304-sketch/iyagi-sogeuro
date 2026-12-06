import { openDecision } from './ensemble-student-journey.mjs';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
import {ensembleWorks,ensembleVersion} from '../dist/ensemble-content.js';
import {ensembleStateKey} from './ensemble-state-key.js';
import {createEnsembleWorld,ensembleChoices,ensembleStep,ensembleNode,ensembleWorldView} from '../dist/ensemble-engine.js';
const out=process.env.IYAGI_QA_OUTPUT;assert(out);await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true}),base=`http://127.0.0.1:${server.address().port}`;
const report={scope:'Chrome emulation, not physical devices or observed students',legacyUpgrades:[],layouts:[],errors:[]};
function longestSituation(id){
 const seen=new Set(),stateKey=ensembleStateKey(ensembleWorks[id]);let longest=null;
 function walk(w){
  const k=stateKey(w);if(seen.has(k)||w.node==='end')return;seen.add(k);
  const n=ensembleNode(w),text=ensembleWorldView(w,w.members[n.actor]).text;
  if(w.revision>0&&(!longest||text.length>longest.text.length))longest={world:w,text,seat:n.actor};
  for(const c of ensembleChoices(w))walk(ensembleStep(w,n.actor,c.id));
 }
 walk(createEnsembleWorld(id,['me','partner']));return longest;
}
async function skipEntry(p){
 while(await p.locator('[data-first-reading=next]').count())await p.locator('[data-first-reading=next]').click();
 if(await p.locator('[data-first-reading=start]').count())await p.locator('[data-first-reading=start]').click();
}
try{
 for(const id of Object.keys(ensembleWorks)){
  const context=await browser.newContext({viewport:{width:1024,height:768}}),p=await context.newPage();p.on('pageerror',e=>report.errors.push(e.message));
  let world=createEnsembleWorld(id,['me','partner'],'ensemble-v1');world=ensembleStep(world,ensembleNode(world).actor,ensembleChoices(world)[0].id);
  const saved={id:`legacy-${id}`,world},key=`iyagi-ensemble-solo-v1:${id}:seat0`;
  await p.goto(base);await p.evaluate(({key,saved})=>localStorage.setItem(key,JSON.stringify(saved)),{key,saved});
  await p.goto(`${base}/ensemble.html?solo=${id}&seat=0`);await p.getByRole('button',{name:'확장판으로 새로 시작'}).waitFor();
  assert.equal(await p.evaluate(key=>JSON.parse(localStorage.getItem(key)).world.edition,key),'ensemble-v1');
  await p.getByRole('button',{name:'확장판으로 새로 시작'}).click();
  const storage=await p.evaluate(({key,id})=>({current:JSON.parse(localStorage.getItem(key)),archive:JSON.parse(localStorage.getItem(`iyagi-ensemble-archive:legacy-${id}`))}),{key,id});
  assert.deepEqual(storage.archive,saved);assert.equal(storage.current.world.edition,ensembleVersion);assert.notEqual(storage.current.id,saved.id);
  await skipEntry(p);await p.reload();await p.locator('#stage-title').waitFor();assert.equal(await p.getByRole('button',{name:'확장판으로 새로 시작'}).count(),0);
  report.legacyUpgrades.push({id,continuedLegacy:true,archiveExact:true,newEdition:ensembleVersion,reload:true});await context.close();
  const {world:sample,text,seat}=longestSituation(id);sample.members=seat===0?['me','partner']:['partner','me'];
  for(const viewport of [{width:1024,height:768},{width:768,height:1024},{width:1366,height:768},{width:390,height:844}]){
   const c=await browser.newContext({viewport}),p=await c.newPage();p.on('pageerror',e=>report.errors.push(e.message));
   await p.goto(base);await p.evaluate(({id,sample,seat})=>localStorage.setItem(`iyagi-ensemble-solo-v1:${id}:seat${seat}`,JSON.stringify({id:`layout-${id}`,world:sample})),{id,sample,seat});
   await p.goto(`${base}/ensemble.html?solo=${id}&seat=${seat}`);
   const paragraph=p.locator('[data-scene-passage]');
   const next=p.getByRole('navigation',{name:'장면의 쪽 넘기기'}).getByRole('button',{name:'다음 쪽',exact:true});
   let read=await paragraph.textContent();
   while(await next.count()){await next.click();read+=await paragraph.textContent();}
   assert.equal(read,text);
   const lastPage=await paragraph.textContent();
   for(const scale of [1,2]){
    await p.evaluate(scale=>document.documentElement.style.setProperty('--read-scale',scale),scale);
    assert(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),`${id}/${viewport.width}/${scale}: horizontal overflow`);
    const prose=await paragraph.evaluate(e=>({height:e.clientHeight,scroll:e.scrollHeight}));assert(prose.scroll<=prose.height+1);
    await openDecision(p);
    await p.locator('#act .primary').scrollIntoViewIfNeeded();const button=await p.locator('#act .primary').boundingBox();if(!(button.y>=-1&&button.y+button.height<=viewport.height+1)){await p.screenshot({path:`${out}/layout-failure.png`,fullPage:true});throw Error(JSON.stringify({id,viewport,scale,button,scroll:await p.evaluate(()=>({y:scrollY,max:document.documentElement.scrollHeight-innerHeight}))}));}
    await p.getByRole('button',{name:'장면 다시 읽기',exact:true}).click();
    assert.equal(await paragraph.textContent(),lastPage);
    report.layouts.push({id,node:sample.node,viewport,scale,fullText:true,keptReadingPage:true,actionReachable:true,horizontalOverflow:false});
   }
   if(viewport.width===768){await p.evaluate(()=>document.documentElement.style.setProperty('--read-scale',1));await p.screenshot({path:`${out}/${id}-long-situation-portrait.png`,fullPage:true});}
   await c.close();
  }
 }
 assert.deepEqual(report.errors,[]);report.passed=true;
}finally{await writeFile(`${out}/edition-browser.json`,JSON.stringify(report,null,2));await browser.close();await new Promise(r=>server.close(r));}
console.log(JSON.stringify({passed:report.passed,legacyUpgrades:report.legacyUpgrades.length,layouts:report.layouts.length,errors:report.errors}));
