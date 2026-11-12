import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { episodes } from '../dist/episode-registry.js';
import { openSoloBook } from './book-selection-journey.mjs';
import { characterWorkFor } from '../dist/character-experience-data.js';
import { readingLayout } from './reading-layout.mjs';

const out=process.env.IYAGI_QA_OUTPUT; assert(out); await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()}); await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const page=await browser.newPage({viewport:{width:1366,height:900},reducedMotion:'reduce'});
const origin=`http://127.0.0.1:${server.address().port}`;
const errors=[],checks=[],layouts=[];page.on('pageerror',e=>errors.push(e.message));
const works=episodes.filter(e=>['happy-prince-v1','everlasting-shirt-v1','emperor-clothes-v1'].includes(e.id));
const pendingScene='prince-city'; // Explicit quota-blocked pair; keep this gap visible in the evidence.
const click=id=>page.locator(`[data-action="${id}"]`).click();
async function image(){const art=page.locator('.scene-illustration img');await art.waitFor();await art.evaluate(i=>i.decode());const value=await art.evaluate(i=>({src:i.getAttribute('src'),width:i.naturalWidth,height:i.naturalHeight}));assert(value.width>=1000);assert(value.height>400);return value;}
try{
 for(const size of [{width:1366,height:900},{width:820,height:1180},{width:390,height:844}]){
  await page.setViewportSize(size);
  for(const episode of works){
   await page.goto(`${origin}/#solo`);await openSoloBook(page,episode.id);await page.locator(`[name="role"][value="${episode.roles.find(r=>r.id!==characterWorkFor(episode.id).role).id}"]`).check();await click('start-solo');
   const seen=[];
   for(const [index,scene] of episode.scenes.entries()){
    await page.locator('.scene-reading').waitFor();
    const pending=scene.id===pendingScene;
    const before=pending?null:await image();
    if(pending)assert.equal(await page.locator('.scene-illustration').count(),0,'unpaired scene remains undeployed');
    else {assert.equal(before.src,`assets/scenes/${scene.id}-v1.webp`);seen.push(before.src);}
    const manual=await page.locator('[name="choice"]').count()>0;
    layouts.push({episode:episode.id,scene:scene.id,width:size.width,...await readingLayout(page,{maxScroll:64,action:manual?'[data-action="confirm"]':'[data-action="program"]'})});
    if(manual){await page.locator('[name="choice"]').first().check();await click('confirm');}else await click('program');
    if(pending)assert.equal(await page.locator('.scene-illustration').count(),0);
    else assert.deepEqual(await image(),before,'response retains its scene rather than borrowing another event');
    if(index===0)await page.screenshot({path:`${out}/${episode.id}-${size.width}.png`,fullPage:true});
    await click('next');
   }
   const expectedImages=episode.id==='happy-prince-v1'?3:4;
   assert.equal(new Set(seen).size,expectedImages,'each reviewed event has its own illustration');
   assert.equal(await page.locator('.scene-illustration').count(),0,'comparison does not borrow a fictional-event illustration');
   checks.push(`${episode.id} at ${size.width}: ${expectedImages} distinct images, same response image, reachable choices${expectedImages===3?'; prince-city awaits Argon quota reset':''}`);
  }
 }
 await page.evaluate(()=>{document.documentElement.style.setProperty('--read-scale','2');document.documentElement.dataset.contrast='contrast';});
 await page.goto(`${origin}/#solo`);await openSoloBook(page,'everlasting-shirt-v1');await page.locator('[name="role"]').nth(1).check();await click('start-solo');await image();
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));if(await page.locator('[name="choice"]').count()){await page.locator('[name="choice"]').first().check();await click('confirm');}else await click('program');await click('next');
 assert.deepEqual(errors,[]);await writeFile(`${out}/evidence.json`,JSON.stringify({result:'pass',checks,layouts,errors},null,2));console.log('New-book scene images: pass');
}catch(error){await page.screenshot({path:`${out}/failure.png`,fullPage:true});await writeFile(`${out}/failure.json`,JSON.stringify({error:error.stack,checks,layouts,errors},null,2));throw error;
}finally{await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
