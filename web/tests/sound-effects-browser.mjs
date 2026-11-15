import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {rolePaths} from '../dist/role-paths.js';
import {openSoloBook,selectSoloRole} from './book-selection-journey.mjs';
const out=process.env.IYAGI_QA_OUTPUT||'../output/development/sound-effects-2026-11-15/browser';await mkdir(out,{recursive:true});
const server=createServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const result={checks:[],errors:[],scope:'Chrome desktop/tablet/touch emulation; real UI actions and media playback events. Context interruption/error cases dispatch diagnostic signals. No physical listening.'};let page;
async function click(selector){const x=page.locator(selector).filter({visible:true}).first();if(await x.count()&&await x.isEnabled()){await x.click();return true;}return false;}
async function signals(){return page.evaluate(()=>window.effectSignals);}
async function settings(){await page.getByRole('button',{name:'설정',exact:true}).click();const tab=page.locator('[data-setting-page=sound]');if(await tab.count())await tab.click();}
try{
 for(const [work,roles] of Object.entries(rolePaths)){
  const context=await browser.newContext({viewport:{width:1024,height:768},hasTouch:true,reducedMotion:work==='honggildong-v3'?'no-preference':'reduce'});
  await context.addInitScript(()=>{window.effectSignals=[];document.addEventListener('iyagi-sound',e=>window.effectSignals.push(e.detail));document.addEventListener('playing',e=>{if(e.target.id==='interface-sound')window.effectSignals.push('playing:'+e.target.src.split('/').at(-1));},true);});
  page=await context.newPage();page.setDefaultTimeout(10000);page.on('pageerror',e=>result.errors.push(e.message));
  await page.goto(origin+'/#solo');await page.locator('#effects-toggle').waitFor({state:'attached'});
  assert.equal(await page.locator('#interface-sound').count(),0);
  if(work==='honggildong-v3')await page.locator('.solo-book-stage[data-shelf-art=true]').waitFor();
  await openSoloBook(page,work);await selectSoloRole(page,roles.main);
  const opening=await signals();assert(opening.includes('lift'));
  if(work==='honggildong-v3'){assert(opening.includes('open'));assert(opening.includes('playing:book-riffle.mp3'));}
  await page.locator('[data-action=start-solo]').click();
  const prince=roles.main==='prince-statue';
  await page.locator('.palace-sheet, #stage[data-phase]').first().waitFor();
  for(let i=0;i<12;i++){
   if(await page.locator('.first-reading-stage, #stage[data-phase=entry_reading]').count())break;
   if(await click('[data-conversation=next]'))continue;
   if(await click('[data-character=begin], [data-palace=opening-next]'))continue;
   throw Error('Entry stalled: '+work);
  }
  const next=prince?'[data-action=entry-next]':'[data-first-reading=next]';
  await page.locator(next).click();await page.waitForFunction(()=>window.effectSignals.includes('playing:page-turn.mp3'));
  while(await page.locator(next).count()){await page.waitForTimeout(140);await page.locator(next).click();}
  await page.locator(prince?'[data-action=entry-start]':'[data-first-reading=start]').click();
  let committed=false;
  for(let i=0;i<25;i++){
   if(prince){
    if(await click('[data-action=confirm], [data-action=request]')){committed=true;break;}
    if(await click('[data-action=next-beat], [data-action=request], [data-action=ask_stay]'))continue;
   }else{
    if(await click('[data-conversation=next], [data-conversation=choose], [data-palace=enter]'))continue;
    const radio=page.locator('[name=character-action]:visible, [name=palace-action]:visible').first();
    if(await radio.count()){await radio.check();await page.waitForTimeout(140);if(await click('[data-character=commit], [data-palace=commit]')){committed=true;break;}}
   }
   throw Error('Choice stalled: '+work+' '+await page.locator('body').innerText());
  }
  assert(committed);await page.waitForFunction(()=>window.effectSignals.includes('playing:confirm.mp3'));
  await settings();await page.locator('#effects-volume').fill('40');await page.locator('#effects-toggle').click();
  assert.equal(await page.locator('#effects-toggle').textContent(),'효과음 켜기');
  await page.reload();await page.locator('#effects-toggle').waitFor({state:'attached'});
  assert.equal(await page.locator('#effects-toggle').textContent(),'효과음 켜기');assert.equal(await page.locator('#effects-volume').inputValue(),'40');
  await settings();await page.locator('#effects-toggle').click();
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await page.screenshot({path:`${out}/${work}-settings.png`,fullPage:true});await page.keyboard.press('Escape');
  const emit=()=>page.evaluate(()=>document.dispatchEvent(new CustomEvent('iyagi-sound',{detail:'page'})));
  await emit();await page.waitForFunction(()=>{const a=document.querySelector('#interface-sound');return a&&!a.paused&&a.currentTime>0;});
  await page.evaluate(()=>{document.body.dataset.bgmDiscussion='true';});
  await page.waitForFunction(()=>document.querySelector('#interface-sound').getAttribute('src')===null);await emit();
  assert.equal(await page.locator('#interface-sound').getAttribute('src'),null);
  await page.evaluate(()=>{document.body.dataset.bgmDiscussion='false';});
  await settings();await page.locator(prince?'#prince-reset-settings':'#reset-settings').click();
  assert.equal(await page.locator('#effects-toggle').textContent(),'효과음 켜기');
  assert.equal(await page.locator('#effects-volume').inputValue(),'25');
  result.checks.push({work,role:roles.main,opening:true,readingSound:true,confirmedSpeechSound:true,preferencesReload:true,discussionStops:true,resetOff:true});console.log(work+' passed');await context.close();
 }
 const context=await browser.newContext();page=await context.newPage();page.setDefaultTimeout(5000);page.on('pageerror',e=>result.errors.push(e.message));
 await page.goto(origin);await page.locator('#effects-toggle').waitFor({state:'attached'});await settings();
 for(const [width,height] of [[390,844],[1366,768]]){
  await page.setViewportSize({width,height});
  await page.evaluate(()=>document.documentElement.style.setProperty('--read-scale','1.25'));
  for(const selector of ['#effects-toggle','#effects-volume']){
   const control=page.locator(selector);await control.scrollIntoViewIfNeeded();const box=await control.boundingBox();assert(box.x>=0&&box.x+box.width<=width+1);
  }
  await page.screenshot({path:`${out}/settings-${width}-125.png`,fullPage:true});
 }
 await page.keyboard.press('Escape');
 await page.route('**/assets/sounds/page-turn.mp3',route=>route.fulfill({status:404,body:'missing for test'}));
 await page.evaluate(()=>document.dispatchEvent(new CustomEvent('iyagi-sound',{detail:'page'})));
 await page.waitForFunction(()=>document.querySelector('#interface-sound')?.getAttribute('src')===null);
 await page.locator('[data-mode=solo]').click();await page.locator('.solo-book-stage').waitFor();
 result.checks.push({smallAndLaptop125:true,missingFileStillAllowsNavigation:true});await context.close();
 assert.deepEqual(result.errors,[]);result.pass=true;
}catch(error){result.failure=error.stack;result.signals=await signals();result.audio=await page.locator('#interface-sound').evaluate(a=>({src:a.src,error:a.error?.message,paused:a.paused})).catch(()=>null);process.exitCode=1;if(page)await page.screenshot({path:out+'/failure.png',fullPage:true});}
finally{await writeFile(out+'/results.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
