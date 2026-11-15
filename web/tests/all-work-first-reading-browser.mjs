import assert from 'node:assert/strict';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
import {rolePaths} from '../dist/role-paths.js';
import {firstReadingFor} from '../dist/first-reading.js';
import {openSoloBook,selectSoloRole} from './book-selection-journey.mjs';
const focused=process.env.IYAGI_FIRST_READING_FOCUS==='1';
const out=process.env.IYAGI_QA_OUTPUT?pathToFileURL(process.env.IYAGI_QA_OUTPUT+'/'):new URL(`../../output/development/all-work-learning-2026-11-15/${focused?'expanded':'browser'}/`,import.meta.url);await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const result={checks:[],errors:[],scope:'Chrome emulated screens; no physical-device or student observation'};let page;
async function visibleClick(selector){const x=page.locator(selector).filter({visible:true}).first();if(await x.count()&&await x.isEnabled()){if(!await x.evaluate(el=>{const dialogs=[...document.querySelectorAll('dialog:modal')];return !dialogs.length||dialogs.at(-1).contains(el);}))return false;await x.click();return true;}return false;}
async function enterFirstReading(){
 await page.locator('.palace-sheet, #stage[data-phase]').first().waitFor();
 for(let i=0;i<12;i++){
 if(await page.locator('.first-reading-stage').count()||await page.locator('#stage[data-phase=entry_reading]').count())return;
 if(await visibleClick('[data-conversation=next]'))continue;
 if(await visibleClick('[data-character=begin], [data-palace=opening-next]'))continue;
 throw Error('Could not enter first reading '+await page.locator('body').innerText());
 }throw Error('Entry loop');
}
async function finishCharacter(){
 for(let i=0;i<70;i++){
  if(await page.locator('.palace-reflection').count())return;
  if(await visibleClick('[data-conversation=next]'))continue;
  if(await visibleClick('[data-conversation=choose]'))continue;
  if(await visibleClick('[data-palace=enter]'))continue;
  const radio=page.locator('[name=character-action]:visible, [name=palace-action]:visible').first();
  if(await radio.count()){await radio.check();if(await visibleClick('[data-character=commit], [data-palace=commit]'))continue;}
  if(await visibleClick('[data-character=original], [data-palace=original], [data-character=next], [data-palace=original-next]'))continue;
  throw Error('Story loop stopped '+await page.locator('body').innerText());
 }throw Error('Story loop limit');
}
try{
 for(const [width,height] of (focused?[[1024,768]]:[[1024,768],[1366,768],[390,844]]))for(const [work,roles] of Object.entries(rolePaths))for(const role of [roles.main,...roles.contrast]){
  if(focused&&role!==roles.main)continue;
  const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});page=await context.newPage();page.setDefaultTimeout(9000);page.on('pageerror',e=>result.errors.push(e.message));
  await page.goto(origin+'/#solo');await openSoloBook(page,work);await selectSoloRole(page,role);await page.locator('[data-action=start-solo]').click();await enterFirstReading();
  const prince=role==='prince-statue';
  if(focused){
   await page.getByRole('button',{name:'설정',exact:true}).click();
   await page.locator(prince?'[name=scale]':'#text-size').fill('125');await page.locator(prince?'[name=scale]':'#text-size').dispatchEvent('input');await page.keyboard.press('Escape');
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   await page.screenshot({path:fileURLToPath(new URL(`${role}-passage-125.png`,out)),fullPage:true});
  }
  while(await page.locator(prince?'[data-action=entry-next]':'[data-first-reading=next]').count())await page.locator(prince?'[data-action=entry-next]':'[data-first-reading=next]').click();
  const field=page.locator(prince?'#entry-note':'#first-reading-note'),note=`${role} 처음 눈에 들어온 말과 궁금한 점`;
  await field.fill(note);await page.locator(prince?'[data-action=entry-previous]':'[data-first-reading=previous]').click();
  await page.locator(prince?'[data-action=entry-next]':'[data-first-reading=next]').click();assert.equal(await field.inputValue(),note);
  await page.reload();await page.locator(prince?'#entry-note':'[data-record-action=resume], #first-reading-note').first().waitFor();
  if(!prince&&await page.locator('[data-record-action=resume]').count())await page.locator('[data-record-action=resume]').click();
  assert.equal(await field.inputValue(),note);
  await page.setViewportSize({width:height,height:width});assert.equal(await field.inputValue(),note);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.setViewportSize({width,height});
  await page.screenshot({path:fileURLToPath(new URL(`${role}-${width}.png`,out)),fullPage:true});
  const start=page.locator(prince?'[data-action=entry-start]':'[data-first-reading=start]');await start.focus();await page.keyboard.press('Enter');
  if(prince){await page.locator('#stage[data-phase=n1_context]').waitFor();}
  else{
   await finishCharacter();await page.locator('[data-reflection=resources]').click();
   const memory=page.locator('dialog:modal .first-reading-memory');await memory.locator('summary').first().click();assert((await memory.innerText()).includes(note));
   // Every role's existing same-start retry is exercised after its new first-reading step.
   if(role==='rabbit'){
    await page.locator('dialog:modal .palace-retry > summary').click();await page.locator('[data-palace=retry]').click();
   }else{await page.locator('[data-character=retry-picker]').click();await page.locator('dialog:modal [data-character=retry]').first().click();}
   await finishCharacter();await page.locator('[data-reflection=resources]').click();
   if(role!=='rabbit'){await page.locator('dialog:modal .palace-retry-comparison > summary').click();assert.match(await page.locator('dialog:modal .palace-retry-comparison').innerText(),/같은 갈림길/);}
   const retained=page.locator('dialog:modal .first-reading-memory');await retained.locator('summary').first().click();assert((await retained.innerText()).includes(note));
   if(focused){
    await page.keyboard.press('Escape');
    await visibleClick('[data-reflection=next]');await page.locator('[data-reflection=write]').click();
    const writingMemory=page.locator('dialog:modal .first-reading-memory');
    assert(await writingMemory.evaluate(el=>el.parentElement.firstElementChild===el));
    if(!await writingMemory.evaluate(el=>el.open))await writingMemory.locator('summary').first().click();
    assert((await writingMemory.innerText()).includes(note));
    await page.screenshot({path:fileURLToPath(new URL(`${role}-writing-125.png`,out)),fullPage:true});
   }
   const raw=await page.evaluate(()=>JSON.parse(localStorage.getItem('iyagi-experience-records-v1')));assert(raw.records.some(r=>r.status==='retried'&&r.ui.firstReading?.note===note));
  }
  result.checks.push({work,role,width,height,entry:true,noteBackReloadRotation:true,keyboardStart:true,reflection:!prince,retry:!prince});console.log(JSON.stringify(result.checks.at(-1)));await context.close();
 }
 assert.equal(result.checks.length,focused?5:33);assert.deepEqual(result.errors,[]);result.pass=true;
}catch(error){result.failure=error.stack;process.exitCode=1;if(page)await page.screenshot({path:fileURLToPath(new URL('failure.png',out)),fullPage:true});}
finally{await writeFile(new URL('results.json',out),JSON.stringify(result,null,2));console.log(JSON.stringify(result));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
