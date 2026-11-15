import assert from 'node:assert/strict';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {openSoloBook,selectSoloRole} from './book-selection-journey.mjs';
const out=new URL(process.env.IYAGI_PRINCE_OUTPUT || '../../output/development/completion-2026-11-13/carbon-fixes/prince-production/',import.meta.url);await mkdir(out,{recursive:true});
const server=createServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const result={scope:'Main headless Chrome, real book controls; not Cursor or physical devices',checks:[],errors:[]};let p;
async function beats(){for(let i=0;i<12&&await p.locator('[data-action=next-beat]').count();i++)await p.locator('[data-action=next-beat]').click();}
async function actions(items){for(const item of items){await beats();await p.locator(`[data-action=${item}]`).click();}}
async function book(){await p.goto(origin+'/index.html#solo');await openSoloBook(p,'happy-prince-v1');await selectSoloRole(p,'prince-statue');await p.locator('[data-action=start-solo]').click();}
async function checkSettingsClearance(){
 const measurement=await p.evaluate(()=>{
  const frame=document.querySelector('.prince-page').getBoundingClientRect(),icon=document.querySelector('.reading-settings').getBoundingClientRect();
  const items=[...document.querySelectorAll('.speech button,.provenance')];
  return {frameBottom:frame.bottom,iconTop:icon.top,overlaps:items.filter(el=>{
   const r=el.getBoundingClientRect();const top=Math.max(r.top,frame.top),bottom=Math.min(r.bottom,frame.bottom);
   return bottom>top && Math.min(r.right,icon.right)>Math.max(r.left,icon.left) && Math.min(bottom,icon.bottom)>Math.max(top,icon.top);
  }).map(el=>el.textContent)};
 });
 assert(measurement.frameBottom<=measurement.iconTop);assert.deepEqual(measurement.overlaps,[]);
 await p.locator('[data-action=confirm]').scrollIntoViewIfNeeded();
 assert(await p.locator('[data-action=confirm]').evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}));
}
try{
 for(const [width,height] of [[1024,768],[1366,768],[768,1024],[390,844]]){
  const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});p=await context.newPage();p.setDefaultTimeout(12000);p.on('pageerror',e=>result.errors.push(e.message));
  await book();await p.locator('#stage[data-phase=n1_context]').waitFor();assert.match(p.url(),/prince-three-nights/);
  assert(await p.locator('.scene img').evaluate(el=>el.complete&&el.naturalWidth>0));
  await actions(['request','continue','continue','continue','request','continue','continue','maintain']);
  await p.locator('#utterance-draft').fill('제비야, 내 눈의 보석을 전해 줄래?');await p.reload();assert.equal(await p.locator('#utterance-draft').inputValue(),'제비야, 내 눈의 보석을 전해 줄래?');
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await checkSettingsClearance();
  await p.screenshot({path:fileURLToPath(new URL(`writing-${width}.png`,out))});
  await p.locator('[aria-label=설정]').click();
  const settings=p.locator('#prince-reading-settings');await settings.locator('[name=scale]').focus();await p.keyboard.press('End');
  await settings.locator('[name=contrast]').selectOption('contrast');await settings.locator('[name=motion]').selectOption('reduce');
  await p.keyboard.press('Escape');assert(await p.locator('[aria-label=설정]').evaluate(el=>document.activeElement===el));
  assert.equal(await p.locator('html').getAttribute('data-contrast'),'contrast');
  assert.equal(await p.locator('#utterance-draft').inputValue(),'제비야, 내 눈의 보석을 전해 줄래?');
  await p.reload();assert.equal(await p.locator('html').getAttribute('data-contrast'),'contrast');assert.equal(await p.locator('.utterance').evaluate(el=>parseFloat(getComputedStyle(el).fontSize))>=27.5,true);
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await checkSettingsClearance();
  await p.screenshot({path:fileURLToPath(new URL(`settings-125-${width}.png`,out))});
  const colors=await p.locator('[data-action=confirm]').evaluate(el=>({bg:getComputedStyle(el).backgroundColor,fg:getComputedStyle(el).color}));
  assert.deepEqual(colors,{bg:'rgb(255, 255, 255)',fg:'rgb(0, 0, 0)'});
  await actions(['change_choice']);
  const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('iyagi-prince-three-nights-v1')));assert.equal(saved.attempts[0].record.state.history.at(-1).authored,'제비야, 내 눈의 보석을 전해 줄래?');
  assert.equal(await p.evaluate(()=>localStorage.getItem('iyagi-internal-prince-preview-v1')),null);
  if(width===1024){
   await actions(['continue','continue','finish_request','say_goodbye','read_original']);
   await p.locator('[data-action=reflection]').click();await p.locator('#reflection-draft').fill('부탁을 거두었을 때 제비의 말이 다르게 들렸다.');await p.locator('.evidence input').check();await p.locator('[data-action=finish]').click();
   const downloadEvent=p.waitForEvent('download');await p.locator('[data-action=download-records]').click();
   const download=await downloadEvent,text=await readFile(await download.path(),'utf8');
   assert.match(text,/제비야, 내 눈의 보석을 전해 줄래/);assert.match(text,/부탁을 거두었을 때 제비의 말이 다르게 들렸다/);assert.match(text,/이야기에 전한 뜻/);
   assert.match(text,/근거로 고른 대목: .+\(제작진 요약\+대사 현대어 옮김\)/);
   await p.locator('a[href="../index.html#records"]').click();
   assert(!await p.getByText('아직 기록이 없어요.',{exact:true}).count());await p.locator('a[href*="prince-three-nights/index.html#records"]').click();
   await p.locator('#records-dialog[open]').waitFor();await p.locator('[data-action=record-0]').click();assert.match(await p.locator('.result').innerText(),/부탁을 거두었을 때/);
   await p.locator('.result a').click();await p.locator('[data-character=begin], [data-record-action=resume]').first().waitFor();assert.match(p.url(),/prince-swallow/);
   await p.goto(origin+'/prince-three-nights/index.html#records');await p.locator('#records-dialog [data-action=delete-records]').click();
   const before=await p.evaluate(()=>localStorage.getItem('iyagi-prince-three-nights-v1'));
   assert(await p.locator('[data-action=cancel-delete]').evaluate(el=>el===document.activeElement));
   await p.locator('[data-action=cancel-delete]').click();assert.equal(await p.evaluate(()=>localStorage.getItem('iyagi-prince-three-nights-v1')),before);
   await p.locator('#records-dialog [data-action=delete-records]').click();await p.locator('[data-action=confirm-delete]').click();
   assert.equal(await p.evaluate(()=>localStorage.getItem('iyagi-prince-three-nights-v1')),null);await p.reload();await p.locator('#records-dialog[open]').waitFor();
   assert.equal(await p.evaluate(()=>localStorage.getItem('iyagi-prince-three-nights-v1')),null);
   result.checks.push('finish, export actual authored words/reflection, records empty-state, swallow entry, delete cancel/confirm/reload');
  }
  result.checks.push({bookEntry:true,viewport:[width,height],draftReload:true,withdrawalPreserved:true,readingSettings125ContrastReload:true});await context.close();
 }
 for(const edition of ['prince-conversation-v2','prince-conversation-v3']){
  const context=await browser.newContext({viewport:{width:1024,height:768},reducedMotion:'reduce'});p=await context.newPage();p.setDefaultTimeout(12000);await p.goto(origin);
  const previous=await p.evaluate(async edition=>{
   const {CharacterExperience}=await import('/character-experience.js');const {ExperienceRecords}=await import('/experience-records.js');
   const data=await import('/character-experience-data.js');const {characterChoices,speakAsCharacter}=await import('/character-experience-engine.js');
   const work=edition==='prince-conversation-v3'?data.princeConversationV3:data.characterWorks.find(w=>w.role==='prince-statue');
   const store=new ExperienceRecords(localStorage),ui=new CharacterExperience(store);ui.configure(work);ui.attempt=speakAsCharacter(work,ui.attempt,characterChoices(work,ui.attempt)[0].id,'예전에 남긴 왕자의 말');ui.page='play';ui.persist();return store.get(ui.attempt.id);
  },edition);
  assert(previous.script.startsWith(edition));
  await book();await p.locator('[data-record-action=resume]').click();assert(!p.url().includes('/prince-three-nights/'));
  await book();await p.locator('[data-record-action=start-new]').click();await p.locator('#stage[data-phase=n1_context]').waitFor();
  assert.deepEqual(await p.evaluate(async id=>(new (await import('/experience-records.js')).ExperienceRecords(localStorage)).get(id),previous.id),previous);
  await actions(['request']);await p.locator('a[href="../index.html#solo"]').click();
  await openSoloBook(p,'happy-prince-v1');await selectSoloRole(p,'prince-statue');await p.locator('[data-action=start-solo]').click();
  await p.locator('#stage[data-phase=acceptance]').waitFor();
  await p.reload();assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('iyagi-prince-three-nights-v1')).attempts.length),1);
  await p.goto(origin+'/index.html#records');await p.locator('[data-action=read-experience-record]').click();await p.locator('[data-record-action=resume]').click();
  await p.locator('[data-character-work="happy-prince-v1"]').waitFor();assert.equal(await p.locator('[data-character-work="happy-prince-v1"]').getAttribute('data-character-version'),edition);assert(!p.url().includes('/prince-three-nights/'));
  assert.match(await p.locator('body').innerText(),/왕자/);
  result.checks.push({explicitOldRecordResumeAfterNew:true,oldEdition:edition,resumeThenNew:true,oldRecordUnchanged:true,reloadNoDuplicate:true});await context.close();
 }
 assert.deepEqual(result.errors,[]);result.pass=true;
}catch(e){result.failure=e.stack;process.exitCode=1;if(p&&!p.isClosed())await p.screenshot({path:fileURLToPath(new URL('failure.png',out))});}
finally{console.log(JSON.stringify(result));await writeFile(new URL('results.json',out),JSON.stringify(result,null,2));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
