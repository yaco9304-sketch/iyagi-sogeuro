import { dismissUnexpectedReactionFilms, openDecision, sendAction } from './ensemble-student-journey.mjs';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium,webkit} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
import {connectedEntriesV1} from '../dist/connected-entry-data-v1.js';
const out=process.env.IYAGI_QA_OUTPUT;assert(out);await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base=`http://127.0.0.1:${server.address().port}`,cases=[],errors=[],entries=Object.values(connectedEntriesV1).filter(e=>e.seat===0);assert.equal(entries.length,5);
async function checkModal(page,button,expected){
 await button.focus();await page.keyboard.press('Enter');const modal=page.locator('dialog.story-info-dialog:modal');await modal.waitFor();assert((await modal.innerText()).includes(expected));
 const r=await modal.evaluate(e=>{const b=e.getBoundingClientRect();return{left:b.left,right:b.right,top:b.top,bottom:b.bottom,width:innerWidth,height:innerHeight,overflow:e.scrollWidth-e.clientWidth};});
 assert(r.left>=8&&r.right<=r.width-8&&r.top>=8&&r.bottom<=r.height-8,JSON.stringify(r));assert(r.overflow<=1,JSON.stringify(r));
 await modal.locator('.story-info-body').evaluate(e=>e.scrollTop=e.scrollHeight);const footer=await modal.locator('.story-info-footer button').boundingBox();assert(footer.y>=r.top&&footer.y+footer.height<=r.bottom+1);await page.keyboard.press('Escape');await modal.waitFor({state:'hidden'});assert(await button.evaluate(e=>e===document.activeElement));
}
try{for(const [name,type,launch]of[['chromium',chromium,{executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'}],['webkit',webkit,{}]]){
 const browser=await type.launch({headless:true,...launch});
 try{for(const entry of entries){
  const context=await browser.newContext({viewport:{width:1180,height:820},reducedMotion:'reduce'}),page=await context.newPage();page.setDefaultTimeout(10000);page.on('pageerror',e=>errors.push(`${name}: ${e.message}`));
  await dismissUnexpectedReactionFilms(page);
  await page.goto(`${base}/ensemble.html?solo=${entry.work}&seat=0`);
  await page.locator('[data-first-reading=next]').waitFor();while(await page.locator('[data-first-reading=next]').count())await page.locator('[data-first-reading=next]').click();
  const note=`${entry.work}의 상황을 생각했어요.`;await page.locator('#first-reading-note').fill(note);
  for(const [width,height]of[[1180,820],[820,1180],[1024,768],[390,844]])for(const scale of[1,2]){
   await page.setViewportSize({width,height});await page.evaluate(s=>document.documentElement.style.setProperty('--read-scale',s),String(scale));
   await checkModal(page,page.getByRole('button',{name:'인물의 처지 보기',exact:true}),entry.briefing.frame.known);
   await checkModal(page,page.getByRole('button',{name:'장면의 상황 보기',exact:true}),entry.briefing.frame.unknown);
   assert.equal(await page.locator('#first-reading-note').inputValue(),note);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));cases.push({name,work:entry.work,width,height,scale,modals:true,draftPreserved:true});
  }
  await page.setViewportSize({width:1180,height:820});await page.evaluate(()=>document.documentElement.style.setProperty('--read-scale','1'));await page.locator('[data-first-reading=start]').click();await page.locator('#stage-title').waitFor();
  const image=page.locator('[data-scene-image]');await image.waitFor();await page.waitForFunction(()=>document.querySelector('[data-scene-image]')?.naturalWidth>0);
  const ratio=await image.evaluate(e=>e.getBoundingClientRect().width/e.closest('.stage').getBoundingClientRect().width);assert(ratio>=.4&&ratio<=.52,String(ratio));
  if(entry.work==='happy-prince-v1')await page.screenshot({path:`${out}/${name}-scene.png`,fullPage:true});
  if(!await page.locator('.turn-handoff').count()){await openDecision(page);await page.locator('[name=action]').first().check();await sendAction(page);}
  if(await page.locator('.turn-handoff').count()){
   assert(await page.locator('.turn-handoff h2').isVisible());assert.equal(await page.locator('.received').count(),0);
   const key=`iyagi-ensemble-solo-v1:${entry.work}:seat0`,revision=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).world.revision,key);
   if(entry.work==='happy-prince-v1')await page.screenshot({path:`${out}/${name}-handoff.png`,fullPage:true});
   await page.locator('.turn-handoff [data-do=npc]').click();const after=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).world.revision,key);assert.equal(after,revision+1);
  }
  for(const [width,height]of[[820,1180],[1024,768]]){await page.setViewportSize({width,height});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));}
  cases.push({name,work:entry.work,artRatio:ratio,actionAndReaction:true});await context.close();
 }}finally{await browser.close();}
}assert.deepEqual(errors,[]);}finally{await writeFile(`${out}/results.json`,JSON.stringify({cases,errors,scope:'Chromium / Playwright WebKit viewport and CSS text scaling; not physical iPad or Safari app'},null,2));server.closeAllConnections();await new Promise(r=>server.close(r));}
console.log(JSON.stringify({passed:true,cases:cases.length}));
