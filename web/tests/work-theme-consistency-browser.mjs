import { dismissUnexpectedReactionFilms, openDecision, sendAction } from './ensemble-student-journey.mjs';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
import {ensembleWorks} from '../dist/ensemble-content.js';
import {openSoloBook,selectSoloRole} from './book-selection-journey.mjs';
const out=process.env.IYAGI_QA_OUTPUT;assert(out);await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const base=`http://127.0.0.1:${server.address().port}`,results=[],errors=[];
const roles=['rabbit','gildong','prince-statue','shirt-changnam','emperor-minister'];
async function signature(p,selector){return p.locator(selector).first().evaluate(e=>{const c=getComputedStyle(e);return {font:c.fontFamily,size:c.fontSize,weight:c.fontWeight,color:c.color};});}
try{
 for(const viewport of [{width:1024,height:768},{width:768,height:1024}]){
  let reference;
  for(const [index,id]of Object.keys(ensembleWorks).entries()){
   const c=await browser.newContext({viewport,reducedMotion:'reduce'}),p=await c.newPage();p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.message));
   await dismissUnexpectedReactionFilms(p);
   await p.goto(base+'/#solo');await openSoloBook(p,id);await p.locator('.work-introduction').waitFor();await p.evaluate(()=>document.fonts.ready);
   const intro=await signature(p,'.introduction-line');await p.screenshot({path:`${out}/${id}-intro-${viewport.width}.png`});
   await selectSoloRole(p,roles[index]);const briefing=await signature(p,'.role-detail');const start=await signature(p,'[data-action=start-solo]');await p.locator('[data-action=start-solo]').click();await p.locator('.first-reading-stage').waitFor();
   const first=await signature(p,'.first-reading-passage');while(await p.locator('[data-first-reading=next]').count())await p.locator('[data-first-reading=next]').click();await p.locator('[data-first-reading=start]').click();await p.locator('#stage-title').waitFor();
   let steps=0;while(!await p.locator('[data-do=download]').count()){
    assert(++steps<65);if(await p.locator('[data-do=confirm-role]').count()){await p.locator('[data-do=confirm-role]').click();continue;}
    if(await p.locator('[data-do=npc]').count())await p.locator('[data-do=npc]').click();else{await openDecision(p);await p.locator('[name=action]').first().check();await sendAction(p);}
   }
   await p.locator('[data-do=reading]').click();const source=await signature(p,'#reading-body .prose');while(await p.locator('[data-page="1"]').isEnabled())await p.locator('[data-page="1"]').click();await p.locator('#reading form button').click();await p.locator('[data-do=read]').click();
   const covered=await p.locator('#source-scene').evaluate(e=>{const a=e.getBoundingClientRect(),b=document.querySelector('.experience-settings-launcher').getBoundingClientRect();return Math.min(a.right,b.right)>Math.max(a.left,b.left)&&Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top);});assert(!covered,'settings must not cover the source selector');
   await p.locator('.learning-source summary').first().click();await p.locator('.learning-source [data-source-pick]').first().click();await p.locator('#reflection-text').waitFor();
   const reflection=await signature(p,'#reflection-text'),submit=await signature(p,'#reflection .primary');await p.screenshot({path:`${out}/${id}-reflection-${viewport.width}.png`,fullPage:true});
   const current={intro,briefing,start,first,source,reflection,submit};reference??=current;assert.deepEqual(current,reference,`${id}: typography and controls match across all phases`);
   assert(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)));
   results.push({id,...viewport,phases:current,steps});await c.close();
  }
 }
 assert.deepEqual(errors,[]);
}finally{await writeFile(`${out}/results.json`,JSON.stringify({results,errors,scope:'Chrome viewport emulation, no student observation'},null,2));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
console.log(JSON.stringify({passed:true,journeys:results.length}));
