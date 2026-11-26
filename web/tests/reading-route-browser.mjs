import assert from 'node:assert/strict';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
import {workReadingRoutes} from '../dist/work-reading-route.js';
import {rolePaths} from '../dist/role-paths.js';
import {characterWorkFor} from '../dist/character-experience-data.js';
import {openSoloBook,selectSoloRole} from './book-selection-journey.mjs';
const out=process.env.IYAGI_QA_OUTPUT?pathToFileURL(process.env.IYAGI_QA_OUTPUT+'/'):new URL('../../output/development/reading-route-2026-11-15/browser/',import.meta.url);await mkdir(out,{recursive:true});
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
 if(await visibleClick('[data-character=begin], [data-palace=begin], [data-palace=opening-next]'))continue;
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
 for(const [work,roles] of Object.entries(rolePaths))for(const role of [roles.main,...roles.contrast]){
  const context=await browser.newContext({viewport:{width:1024,height:768},reducedMotion:'reduce'});page=await context.newPage();page.setDefaultTimeout(9000);page.on('pageerror',e=>result.errors.push(e.message));
  await page.goto(origin+'/#solo');await openSoloBook(page,work);
  if(work!=='happy-prince-v1'){
   const openSynopsis=page.locator('[data-action=read-synopsis]');
   await openSynopsis.click();
   const synopsis=page.locator('#work-synopsis .work-reading-route');await synopsis.locator(':scope > summary').focus();await page.keyboard.press('Enter');assert(await synopsis.evaluate(el=>el.open));assert((await synopsis.innerText()).includes(workReadingRoutes[work].next));
   await page.keyboard.press('Escape');assert(await openSynopsis.evaluate(el=>el===document.activeElement));
  }
  await selectSoloRole(page,role);
  // Shelf starts now use the connected edition. Open the standalone editions directly to exercise their retained work guides and drafts.
  const prince=role==='prince-statue';
  if(prince) await page.goto(origin+'/prince-three-nights/index.html');
  else if(role==='rabbit') await page.goto(origin+'/#tokki-experience');
  else await page.goto(`${origin}/#character-experience:${work}${characterWorkFor(work)?.role===role?'':'/'+role}`);
  await enterFirstReading();
  const note=`${role} 처음에는 이 말이 궁금했다.`,draft=`${role} 다시 읽어도 내 생각은 같다. 작품의 말에서 까닭을 찾았다.`;
  while(await page.locator(prince?'[data-action=entry-next]':'[data-first-reading=next]').count())await page.locator(prince?'[data-action=entry-next]':'[data-first-reading=next]').click();
  await page.locator(prince?'#entry-note':'#first-reading-note').fill(note);await page.locator(prince?'[data-action=entry-start]':'[data-first-reading=start]').click();
  if(prince){
   await page.locator('[data-action=request]').click();await page.locator('[data-action=finish_request]').click();await page.locator('[data-action=say_goodbye]').click();
   while(await page.locator('[data-action=next-beat]').count())await page.locator('[data-action=next-beat]').click();
   await page.locator('[data-action=read_original]').click();
  }else await finishCharacter();
  const question=await page.locator(prince?'.reading-question':'.reflection-heading').innerText();
  const focus=({'rabbit':'분명합니다','turtle':'나를 위해','king':'분명합니다','gildong':'아버지를 아버지라','father':'내 앞에 나오지 못할 것이다','prince-statue':'제비야','prince-swallow':'한밤 더','shirt-changnam':'만년 샤쓰','shirt-teacher':'벗어랏','emperor-minister':'아무것도 보이지 않잖아','emperor-king':'아주 아름답구나'})[role];
  assert(question.includes(focus),role+': '+question);
  await page.locator(prince?'[data-action=contents]':'[data-reflection=resources]').click();
  if(!prince)await page.locator('dialog:modal .palace-reference-tools > summary').click();
  const route=page.locator('dialog:modal .work-reading-route');assert.equal(await route.count(),1);
  await route.locator(':scope > summary').focus();await page.keyboard.press('Enter');assert(await route.evaluate(el=>el.open));
  assert((await route.innerText()).includes(workReadingRoutes[work].book));await route.locator('details > summary').click();
  const link=route.locator('a');assert.equal(await link.getAttribute('href'),workReadingRoutes[work].url);assert.equal(await link.getAttribute('target'),'_blank');
  assert((await route.innerText()).includes(workReadingRoutes[work].sourceLabel));await page.screenshot({path:fileURLToPath(new URL(`${role}-route.png`,out)),fullPage:true});
  await page.keyboard.press('Escape');
  await page.locator('dialog:modal').waitFor({state:'hidden'});
  if(!prince)await visibleClick('[data-reflection=next]');
  const open=prince?'[data-action=reflection]':'[data-reflection=write]';
  if(prince)await page.locator(open).click();else await page.locator(open).press('Enter');
  let dialog=page.locator('dialog:modal'),field=dialog.locator('textarea');
  assert.equal(await dialog.locator('#reflection-writing-focus').innerText(),question);
  const hint=dialog.locator('#reflection-writing-hint');assert.match(await hint.innerText(),/생각이 그대로여도/);
  assert.match(await field.getAttribute('aria-describedby'),/reflection-writing-focus reflection-writing-hint/);
  const memory=dialog.locator(prince?'.initial-thought':'.first-reading-memory');
  if(!await memory.evaluate(el=>el.open))await memory.locator('summary').first().click();assert((await memory.innerText()).includes(note));
  await field.fill(draft);
  for(const [width,height] of [[1024,768],[1366,768],[390,844]]){
   await page.setViewportSize({width,height});assert.equal(await field.inputValue(),draft);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   assert(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   if(width!==1366)await page.screenshot({path:fileURLToPath(new URL(`${role}-${width}.png`,out)),fullPage:true});
  }
  await page.keyboard.press('Escape');await page.locator(open).click();assert.equal(await field.inputValue(),draft);
  const next=dialog.locator(prince?'[data-action=writing-next]':'[data-reflection=source-next]');let paging=false;
  if(await next.count()&&await next.isEnabled()){
   if(!prince && !await next.isVisible())await dialog.locator('.reflection-reference > summary').first().click();
   await next.click();dialog=page.locator('dialog:modal');field=dialog.locator('textarea');assert.equal(await field.inputValue(),draft);assert.match(await field.getAttribute('aria-describedby'),/reflection-writing-hint/);paging=true;
  }
  await page.keyboard.press('Escape');await page.reload();
  if(!prince){await page.locator('[data-record-action=resume]').click();await visibleClick('[data-reflection=next]');}
  await page.locator(open).click();assert.equal(await page.locator('dialog:modal textarea').inputValue(),draft);
  const retained=page.locator(prince?'dialog:modal .initial-thought':'dialog:modal .first-reading-memory');assert((await retained.textContent()).includes(note));
  result.checks.push({work,role,question,firstThoughtInEditor:true,draftCloseResizeReload:true,sourcePaging:paging,sizes:[[1024,768],[1366,768],[390,844]]});console.log(role+' pass');await context.close();
 }
 assert.equal(result.checks.length,11);
 const guide=await browser.newPage();
 await guide.goto(origin+'/teacher-guide.html');await guide.getByRole('link',{name:'다섯 작품의 읽기 범위와 4차시 시간 배분'}).click();
 for(const [id,w] of Object.entries(workReadingRoutes)){
  await guide.locator(`nav[aria-label="작품별 운영안"] a[href="#${id}"]`).click();assert(guide.url().endsWith('#'+id));
  assert.equal(await guide.locator(`#${id} > section`).count(),4);assert((await guide.locator('#'+id).innerText()).includes(w.adjust));
 }
 for(const width of [1024,1366,390]){await guide.setViewportSize({width,height:768});assert(await guide.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));}
 await guide.screenshot({path:fileURLToPath(new URL('guide-mobile.png',out)),fullPage:true});await guide.close();
 result.teacherGuide={works:5,lessonsPerWork:4,anchors:true,responsive:true};
 assert.deepEqual(result.errors,[]);result.pass=true;
}catch(error){result.failure=error.stack;process.exitCode=1;if(page)await page.screenshot({path:fileURLToPath(new URL('failure.png',out)),fullPage:true});}
finally{await writeFile(new URL('results.json',out),JSON.stringify(result,null,2));console.log(JSON.stringify(result));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
