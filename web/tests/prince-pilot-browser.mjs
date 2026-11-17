import {princeProseEdition,princeProseText} from '../dist/prince-pilot-prose.js';
import assert from 'node:assert/strict';
import{mkdir,writeFile}from'node:fs/promises';
import{chromium,webkit}from'playwright-core';
import{createServer}from'../server.js';
import{RoomStore}from'../server/room-store.js';
import{createEnsembleWorld,ensembleWorldView,ensembleChoices,ensembleNode,ensembleStep}from'../dist/ensemble-engine.js';
import{newConnectedReading}from'../dist/connected-entry.js';
const out=process.env.IYAGI_QA_OUTPUT;assert(out);await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin=`http://127.0.0.1:${server.address().port}`,key='iyagi-ensemble-solo-v1:happy-prince-v1:seat0',worlds=new Map(),cases=[],errors=[];
for(const seat of[0,1]){let w=createEnsembleWorld('happy-prince-v1',seat?['partner','me']:['me','partner']);
while(w.node!=='end'){assert(w.revision<80);const v=ensembleWorldView(w,'me');if(v.myTurn&&!worlds.has(`${seat}-${v.scene}`))worlds.set(`${seat}-${v.scene}`,{seat,scene:v.scene,world:w});w=ensembleStep(w,ensembleNode(w).actor,ensembleChoices(w)[0].id);}}assert.equal(worlds.size,8);for(const[k,v]of [...worlds])worlds.set(k+'-expanded',{...v,proseEdition:princeProseEdition});
async function visibleWithoutScroll(page,selector){const r=await page.locator(selector).evaluate(e=>{const r=e.getBoundingClientRect();return{top:r.top,bottom:r.bottom,height:innerHeight,left:r.left,right:r.right,width:innerWidth,client:e.clientHeight,scroll:e.scrollHeight};});assert(r.top>=0&&r.bottom<=r.height+1&&r.left>=0&&r.right<=r.width+1,JSON.stringify({selector,r}));assert(r.scroll<=r.client+1,JSON.stringify({selector,r}));}
try{for(const[name,type,options]of[['chromium',chromium,{executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'}],['webkit',webkit,{}]]){
 const browser=await type.launch({headless:true,...options});try{for(const {scene,world,seat,proseEdition}of worlds.values()){const key=`iyagi-ensemble-solo-v1:happy-prince-v1:seat${seat}`;
  const context=await browser.newContext({viewport:{width:1024,height:578},reducedMotion:'reduce'}),page=await context.newPage();page.setDefaultTimeout(10000);page.on('pageerror',e=>errors.push(e.message));await page.goto(origin);
  const reading=newConnectedReading('happy-prince-v1',seat?'prince-swallow':'prince-statue');reading.entered=true;const record={id:`pilot-${scene}`,world,entryReading:reading,...(proseEdition?{proseEdition}:{})};await page.evaluate(({key,record})=>localStorage.setItem(key,JSON.stringify(record)),{key,record});await page.goto(origin+`/ensemble.html?solo=happy-prince-v1&seat=${seat}`);await page.locator('.prince-pilot').waitFor();
  for(const[width,height]of[[1024,578],[1180,820],[820,1180],[1366,620]]){
   await page.setViewportSize({width,height});await page.locator('.prince-phase-nav button').first().click();
   let original='';for(let i=0;i<20;i++){
    await visibleWithoutScroll(page,'.prince-passage-copy');await visibleWithoutScroll(page,'.prince-reading-nav');original+=await page.locator('[data-prince-passage]').textContent();
    const next=page.getByRole('button',{name:'다음 부분 →',exact:true});if(!await next.count())break;await next.click();
   }
   assert.equal(original,princeProseText(ensembleWorldView(world,'me'),proseEdition));
   await page.locator('.prince-phase-nav button').nth(1).click();await visibleWithoutScroll(page,'.prince-action-panel');await visibleWithoutScroll(page,'#act>.primary');
   assert(await page.evaluate(()=>document.scrollingElement.scrollHeight<=innerHeight+1&&document.scrollingElement.scrollWidth<=innerWidth+1));
   if(seat===0&&scene===1&&width===1024)await page.screenshot({path:`${out}/${name}-${proseEdition??'legacy'}-decision.png`});cases.push({name,seat,scene,width,height,proseEdition:proseEdition??'legacy',readingAndDecisionNoScroll:true});
  }
  await page.locator('[name=action]').first().check();const choice=await page.locator('[name=action]:checked').inputValue();await page.getByRole('button',{name:'내 말로 덧붙이기 보기',exact:true}).click();await page.locator('#speech').fill('나는 그 처지를 함께 생각해 보고 싶어.');await page.keyboard.press('Escape');
  await page.locator('.prince-phase-nav button').first().click();await page.setViewportSize({width:768,height:1024});await page.locator('.prince-phase-nav button').nth(1).click();assert.equal(await page.locator('[name=action]:checked').inputValue(),choice);assert.equal(await page.locator('#speech').inputValue(),'나는 그 처지를 함께 생각해 보고 싶어.');
  assert.deepEqual(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).world,key),world);
  await page.setViewportSize({width:1024,height:578});await page.locator('#act>.primary').click();await page.waitForFunction(({key,revision})=>JSON.parse(localStorage.getItem(key)).world.revision===revision+1,{key,revision:world.revision});
  const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).world,key);assert.equal(saved.revision,world.revision+1);assert.equal(saved.events.at(-1).speech,'나는 그 처지를 함께 생각해 보고 싶어.');await context.close();
 }
 const p=await browser.newPage();await p.goto(origin+'/ensemble.html?solo=palace-draft-v4&seat=0');await p.locator('.first-reading-stage').waitFor();assert.equal(await p.locator('.prince-pilot').count(),0);await p.close();
 }finally{await browser.close();}
}assert.deepEqual(errors,[]);}finally{await writeFile(`${out}/results.json`,JSON.stringify({cases,errors,scope:'Happy Prince solo prototype only; Chromium and Playwright WebKit emulation, no physical-device claim'},null,2));server.closeAllConnections();await new Promise(r=>server.close(r));}
console.log(JSON.stringify({passed:true,cases:cases.length}));
