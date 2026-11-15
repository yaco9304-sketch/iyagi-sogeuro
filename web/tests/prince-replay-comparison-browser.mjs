import assert from 'node:assert/strict';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
import {createPreview,activeEntry,dispatchPreview} from '../experiments/prince-preview-state.js';
import {princePrototypeActions} from '../experiments/prince-three-nights.js';
const out=process.env.IYAGI_QA_OUTPUT?pathToFileURL(process.env.IYAGI_QA_OUTPUT+'/'):new URL('../../output/development/prince-entry-reading-2026-11-15/replay/',import.meta.url);await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin=`http://127.0.0.1:${server.address().port}`,key='iyagi-prince-three-nights-v1';
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
let bundle=createPreview('first',{entryReading:true});activeEntry(bundle).ui.entryReading.entered=true;activeEntry(bundle).ui.entryReading.note='담장 밖의 슬픔을 보았다.';
for(let i=0;i<60&&activeEntry(bundle).record.state.phase!=='reading';i++){
 const e=activeEntry(bundle),type=princePrototypeActions(e.record).find(a=>['request','ask_stay','continue','maintain','confirm','ask_city_report','read_original'].includes(a));assert(type);bundle=dispatchPreview(bundle,{type,revision:e.record.state.revision});
}
assert.equal(activeEntry(bundle).record.state.phase,'reading');activeEntry(bundle).ui.completed=true;const original=structuredClone(activeEntry(bundle));
const result={scope:'Chrome emulation, not physical-device or student observation',checks:[],errors:[]};let page;
try{
 for(const [width,height] of [[1024,768],[1366,768],[390,844]]){
 const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});page=await context.newPage();page.setDefaultTimeout(10000);page.on('pageerror',e=>result.errors.push(e.message));
 await page.goto(origin);await page.evaluate(({key,bundle})=>localStorage.setItem(key,JSON.stringify(bundle)),{key,bundle});await page.goto(origin+'/prince-three-nights/index.html');
 await page.locator('[data-action=retry-night]').click();await page.locator('#stage[data-phase=n2_context]').waitFor();
 for(let i=0;i<35;i++){
  const phase=await page.locator('#stage').getAttribute('data-phase');if(phase==='reading')break;
  if(await page.locator('[data-action=next-beat]').count()){await page.locator('[data-action=next-beat]').click();continue;}
  const wanted=['n3_context','target_choice'].includes(phase)&&await page.locator('[data-action=finish_request]').count()?'finish_request':null;
  if(wanted){await page.locator(`[data-action=${wanted}]`).click();continue;}
  let clicked=false;for(const a of ['withdraw','request','continue','say_goodbye','read_original'])if(await page.locator(`[data-action=${a}]`).count()){await page.locator(`[data-action=${a}]`).click();clicked=true;break;}assert(clicked,phase);
 }
 await page.locator('[data-action=compare-replay]').click();const dialog=page.locator('dialog:modal');
 assert.match(await dialog.innerText(),/같은 출발 상황.*눈의 사파이어 2개/);
 assert.match(await dialog.locator('section.own').nth(0).innerText(),/사파이어 1개/);
 assert.match(await dialog.locator('section.own').nth(1).innerText(),/사파이어 2개/);
 for(const detail of await dialog.locator('details').all())await detail.locator('summary').click();
 assert.match(await dialog.innerText(),/청년/);assert(await dialog.locator('.source').count());
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 await page.screenshot({path:fileURLToPath(new URL(`comparison-${width}.png`,out)),fullPage:true});
 await page.keyboard.press('Escape');assert.equal(await page.evaluate(()=>document.activeElement.dataset.action),'compare-replay');
 const saved=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);assert.deepEqual(saved.attempts[0],original);
 await page.reload();await page.locator('[data-action=compare-replay]').waitFor();await page.locator('.initial-thought summary').click();assert.match(await page.locator('.initial-thought').innerText(),/담장 밖/);
 result.checks.push({width,height,retryActualUI:true,matchingStart:true,actualOutcome:true,source:true,focusReturn:true,parentUnchanged:true,reload:true});await context.close();
 }
 assert.deepEqual(result.errors,[]);result.pass=true;
}catch(error){result.failure=error.stack;process.exitCode=1;if(page)await page.screenshot({path:fileURLToPath(new URL('failure.png',out)),fullPage:true});}
finally{await writeFile(new URL('results.json',out),JSON.stringify(result,null,2));console.log(JSON.stringify(result));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
