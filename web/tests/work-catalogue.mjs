import {rolePaths} from '../dist/role-paths.js';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { episodes } from '../dist/episode-registry.js';
import { openSoloBook, showShelfWork } from './book-selection-journey.mjs';
import { openRoomCreate } from './room-entry-journey.mjs';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
const out = process.env.IYAGI_QA_OUTPUT || '../output/development/phase-38/proof/catalogue';
await mkdir(out,{recursive:true});
const server = createServer({store:new RoomStore()});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const checks=[],errors=[];
async function checkControls(page){
 const result=await page.evaluate(()=>{
  const pane=document.querySelector('#experience');
  const controls=[...pane.querySelectorAll('.book-title-button,.shelf-pagination button')].filter(e=>e.getClientRects().length);
  return {overflow:document.documentElement.scrollWidth>innerWidth || pane.scrollWidth>pane.clientWidth+1, controls:controls.map(e=>{const r=e.getBoundingClientRect();return {text:e.textContent.trim(),w:r.width,h:r.height,visible:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight,reachable:e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))};})};
 });
 assert(!result.overflow,JSON.stringify(result));
 for(const c of result.controls){assert(c.w>=48 && c.h>=48,JSON.stringify(c));assert(c.visible&&c.reachable,JSON.stringify(c));}
 return result;
}
try{
 for(const width of [360,390,820,1280]){
  const context=await browser.newContext({viewport:{width,height:width<500?740:900},reducedMotion:'reduce'});
  const p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));
  for(const mode of ['solo','group']){
   await p.goto(origin);
   if(mode==='solo') await p.locator('[data-mode="solo"]').click();
   else {
    await p.locator('[data-class-entry]').click();
    await p.locator('.class-entry-footer a[href="#group"]').click();
   }
   await p.locator('.book-title-button').first().waitFor({state:'visible'});
   assert.equal(await p.locator('.book-title-button:visible').count(),episodes.length);
   assert.equal(await p.locator('.shelf-pagination, [data-action="shelf-page"]').count(),0);
   await p.evaluate(()=>document.fonts.ready);
   const geometry=await checkControls(p);
   const titles=await p.locator('.book-title-button:visible').allTextContents();
   assert.deepEqual(titles,episodes.map(e=>e.title));
   const boxes=await p.locator('.book-title-button').evaluateAll(items=>items.map(e=>e.getBoundingClientRect().toJSON()));
   for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){const a=boxes[i],b=boxes[j];assert(a.right<=b.left || b.right<=a.left || a.bottom<=b.top || b.bottom<=a.top,'titles overlap');}
   await p.screenshot({path:`${out}/${width}-${mode}-all-works.png`});
   checks.push({width,mode,titles,geometry,allVisibleTogether:true,noPagination:true});
   for(const episode of episodes){
    if(mode==='group'){
     await openRoomCreate(p,episode.id);assert((await p.locator('#room-dialog-title').innerText()).includes(episode.title));
     await p.keyboard.press('Escape');assert(await p.locator(`[data-work="${episode.id}"]`).evaluate(e=>e===document.activeElement));
    }else{
     await openSoloBook(p,episode.id);assert.equal(await p.locator('.role-option').count(),1+rolePaths[episode.id].contrast.length);assert.equal(await p.locator('#solo-role-dialog [data-action=perspective-reading]').count(),episode.id==='happy-prince-v1'?0:rolePaths[episode.id].reading.length);
     assert((await p.locator('.solo-book-details').innerText()).includes(episode.title));
     await p.locator('[data-action="pick-book"]:not([data-book-back-nav])').click();assert.equal(await p.locator('.book-title-button:visible').count(),5);
    }
   }
  }
  await context.close();
 }
 const c=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:'no-preference'});const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));
 await p.goto(origin);await p.locator('[data-mode="solo"]').click();
 await p.waitForFunction(()=>document.querySelector('.solo-book-stage')?.dataset.shelfArt==='true');
 for(const episode of episodes){
  await showShelfWork(p,`[data-book="${episode.id}"]`);
  await p.locator(`[data-book="${episode.id}"]`).click();
  await p.waitForFunction(()=>document.querySelector('.solo-book-stage')?.dataset.stage==='opening');
  assert(await p.locator('.pile-book').evaluateAll(items=>new Set(items.map(e=>e.offsetLeft)).size===5),'five distinct shelf slots');
  await p.locator('.solo-book-details').waitFor({state:'visible'});
  await p.locator('[data-action="pick-book"]:not([data-book-back-nav])').click();assert.equal(await p.locator('.book-title-button:visible').count(),5);
 }
 await p.setViewportSize({width:360,height:740});await p.evaluate(()=>document.documentElement.style.setProperty('--read-scale','2'));
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 for(const b of await p.locator('.book-title-button:visible').all()){await b.scrollIntoViewIfNeeded();assert(await b.evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}));}
 await p.screenshot({path:`${out}/360-large-catalogue.png`,fullPage:true});
 await c.close();
 const retryContext=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
 const retryPage=await retryContext.newPage();let lose=true;
 await retryPage.route('**/api/rooms',async route=>{
   if(route.request().method()==='POST' && lose){lose=false;await route.fetch();await route.abort('failed');return;}
   await route.continue();
 });
 await retryPage.goto(origin);await retryPage.locator('[data-class-entry]').click();await retryPage.locator('.class-entry-footer a[href="#group"]').click();await openRoomCreate(retryPage,'emperor-clothes-v1');
 await retryPage.fill('#room-nickname','새 작품');await retryPage.locator('#room-entry button[type="submit"]').click();
 await retryPage.locator('[data-action="retry-room"]').waitFor();await retryPage.reload();
 await retryPage.locator('[data-action="room-work"][data-work="emperor-clothes-v1"]').waitFor({state:'visible'});
 assert.equal(await retryPage.locator('.book-title-button:visible').count(),5);
 await retryPage.locator('[data-action="retry-room"]').click();await retryPage.locator('.lobby-list').waitFor();
 assert.equal(await retryPage.evaluate(async () => (await import('/room-client.js')).roomClient.snapshot.episode), 'emperor-clothes-v1');
 await retryPage.screenshot({path:`${out}/last-work-retry.png`});await retryContext.close();
 assert.deepEqual(errors,[]);checks.push({animation:true,backPreservesPage:true,enlargedText:true,lostCreationResponseRetainsAllWorks:true,retrySameWork:true});
 await writeFile(`${out}/evidence.json`,JSON.stringify({result:'pass',checks,errors},null,2));console.log('Catalogue pass: five works visible at once, no pagination, all five animations, modal focus, four widths, 200%, room retry');
}catch(e){await writeFile(`${out}/failure.json`,JSON.stringify({error:e.stack,checks,errors},null,2));console.error(e);process.exitCode=1;}finally{await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
