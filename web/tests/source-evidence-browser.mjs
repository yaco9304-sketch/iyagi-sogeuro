import assert from 'node:assert/strict';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
import {ExperienceRecords} from '../dist/experience-records.js';
import {CharacterExperience} from '../dist/character-experience.js';
import {TokkiExperience} from '../dist/tokki-experience.js';
import {characterWorkFor} from '../dist/character-experience-data.js';
import {rolePaths} from '../dist/role-paths.js';
import {createCharacterAttempt,speakAsCharacter,characterChoices,characterResult} from '../dist/character-experience-engine.js';
import {createExperience,applyAction,enterCourt} from '../dist/tokki-experience-engine.js';
import {createPreview,activeEntry,dispatchPreview} from '../experiments/prince-preview-state.js';
import {princePrototypeActions} from '../experiments/prince-three-nights.js';
const princeKey='iyagi-prince-three-nights-v1';
function fixture(work,role){
 if(role==='prince-statue'){
  let bundle=createPreview('evidence-prince',{entryReading:true});activeEntry(bundle).ui.entryReading.entered=true;activeEntry(bundle).ui.entryReading.note='처음에는 부탁의 무게를 몰랐어요.';
  for(let i=0;i<60&&activeEntry(bundle).record.state.phase!=='reading';i++){
   const e=activeEntry(bundle),type=princePrototypeActions(e.record).find(a=>['request','ask_stay','continue','maintain','confirm','ask_city_report','read_original'].includes(a));assert(type);bundle=dispatchPreview(bundle,{type,revision:e.record.state.revision});
  }
  assert.equal(activeEntry(bundle).record.state.phase,'reading');activeEntry(bundle).ui.page=3;return {[princeKey]:JSON.stringify(bundle)};
 }
 const data={},store=new ExperienceRecords({getItem:k=>data[k]??null,setItem:(k,v)=>data[k]=v});
 const ui=role==='rabbit'?new TokkiExperience(store):new CharacterExperience(store);
 if(role==='rabbit'){ui.attempt=['claim','persist','escort'].reduce((a,id)=>applyAction(a,id),enterCourt(createExperience()));ui.topic='shore';}
 else {const w=characterWorkFor(work,role);ui.configure(w);let a=createCharacterAttempt(w);for(let i=0;i<40&&!characterResult(w,a);i++)a=speakAsCharacter(w,a,characterChoices(w,a)[0].id);assert(characterResult(w,a));ui.attempt=a;}
 ui.page='finish';ui.firstReading.entered=true;ui.firstReading.note='처음에는 인물의 사정을 다 몰랐어요.';ui.persist();assert(store.get(ui.attempt.id));return data;
}
const out=process.env.IYAGI_QA_OUTPUT;assert(out);await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const result={checks:[],errors:[],scope:'Engine-generated completed experiences; actual source marking, writing, reload, rotation and text download in Chrome emulation. Not student or physical-device observation.'};let page;
async function openWriting(prince){if(!prince){const next=page.locator('[data-reflection=next]');if(await next.isVisible())await next.click();}await page.locator(prince?'[data-action=reflection]':'[data-reflection=write]').click();}
async function pick(prince){
 if(prince){const d=page.locator('dialog:modal .evidence-quotes');if(!await d.evaluate(el=>el.open))await d.locator('summary').click();const b=d.locator('[data-action=mark-evidence]').first();await b.focus();await page.keyboard.press('Enter');return;}
 await page.locator('dialog:modal [data-reflection=find-source]').click();const b=page.locator('dialog:modal [data-source-mark]').first();await b.focus();await page.keyboard.press('Enter');
}
try{
 for(const [width,height] of [[1024,768],[1366,768],[390,844]])for(const [work,roles] of Object.entries(rolePaths))for(const role of [roles.main,...roles.contrast]){
  const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',acceptDownloads:true});page=await context.newPage();page.setDefaultTimeout(10000);page.on('pageerror',e=>result.errors.push(e.message));
  const prince=role==='prince-statue',rabbit=role==='rabbit',note=`${role}: 말과 행동을 함께 읽으니 이렇게 생각했어요. <근거>`,data=fixture(work,role);
  await page.goto(origin);await page.evaluate(data=>{for(const [k,v] of Object.entries(data))localStorage.setItem(k,v);},data);
  await page.goto(origin+(prince?'/prince-three-nights/index.html':rabbit?'/#tokki-experience':`/#character-experience:${work}/${role}`));
  if(!prince){await page.reload();await page.locator('[data-record-action=resume]').click();}
  await openWriting(prince);await pick(prince);
  const selected=page.locator(prince?'dialog:modal [data-selected-evidence]':'dialog:modal .reflection-selected-line'),field=page.locator(prince?'#reflection-draft':rabbit?'#palace-reflection':'#character-reflection');
  const marked=await selected.innerText();assert.match(marked,/원작/);assert(!marked.includes('가상 체험'));
  await field.fill(note);await page.locator(prince?'[name=prince-thought-change][value=clearer]':'[name=reading-thought-change][value=clearer]').check();
  const turn=page.locator(prince?'dialog:modal [data-action=writing-previous]':'dialog:modal [data-reflection=source-prev]');let paged=false;
  if(await turn.count()&&await turn.isEnabled()){await turn.click();paged=true;assert.equal(await field.inputValue(),note);assert.equal(await selected.innerText(),marked);}
  await page.setViewportSize({width:height,height:width});assert.equal(await field.inputValue(),note);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.setViewportSize({width,height});
  await page.reload();if(!prince)await page.locator('[data-record-action=resume]').click();await openWriting(prince);
  assert.equal(await field.inputValue(),note);assert.equal(await selected.innerText(),marked);assert(await page.locator(prince?'[name=prince-thought-change][value=clearer]':'[name=reading-thought-change][value=clearer]').isChecked());
  await page.locator(prince?'[data-action=clear-evidence-mark]':'[data-reflection=clear-source-mark]').click();assert.equal(await field.inputValue(),note);await pick(prince);const finalMark=await selected.innerText();
  assert(await page.locator(prince?'[name=prince-thought-change][value=clearer]':'[name=reading-thought-change][value=clearer]').isChecked());
  await page.screenshot({path:`${out}/${role}-${width}.png`,fullPage:true});
  await page.locator(prince?'[data-action=finish]':'dialog:modal [data-record-action=finish-activity]').click();
  const [download]=await Promise.all([page.waitForEvent('download'),page.locator(prince?'[data-action=download-records]':'[data-record-action=download-text]').first().click()]);
  const text=await readFile(await download.path(),'utf8');assert(text.includes(note));assert(text.includes('까닭이 더 분명'));assert(text.includes('원작'));assert(text.includes(finalMark.split(' · ').at(-1)));
  result.checks.push({work,role,width,height,sourceMark:true,thoughtChange:true,replaceClear:true,sourcePaging:paged,reload:true,rotation:true,download:true});console.log(JSON.stringify(result.checks.at(-1)));await context.close();
 }
 assert.equal(result.checks.length,33);assert.deepEqual(result.errors,[]);result.pass=true;
}catch(e){result.failure=e.stack;process.exitCode=1;if(page)await page.screenshot({path:`${out}/failure.png`,fullPage:true});}
finally{await writeFile(`${out}/results.json`,JSON.stringify(result,null,2));console.log(JSON.stringify({pass:result.pass,count:result.checks.length,failure:result.failure,errors:result.errors}));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
