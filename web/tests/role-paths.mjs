import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
import {openSoloBook} from './book-selection-journey.mjs';
import {rolePaths} from '../dist/role-paths.js';
const out=new URL('../../output/development/literary-refinement-2026-11-12/roles/',import.meta.url);await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'}),checks=[],errors=[];
try{
 for(const [width,height] of [[1024,768],[1366,768],[768,1024],[390,844]]){
  const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'}),p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));
  for(const [id,plan] of Object.entries(rolePaths)){
   await p.goto(`http://127.0.0.1:${server.address().port}/?role-check=${id}#solo`);await openSoloBook(p,id);
   assert.equal(await p.locator('[name=role]:visible').count(),1);assert(await p.locator(`[name=role][value="${plan.main}"]`).isChecked());
   await p.screenshot({path:fileURLToPath(new URL(`${id}-${width}-folded.png`,out))});
   await p.locator('.role-source-perspectives summary').click();
   for(const role of plan.reading){
    const open=p.locator(`[data-action=perspective-reading][data-role="${role}"]`);await open.click();await p.locator('.perspective-reader:modal').waitFor();
    assert.equal(await p.locator('.perspective-reader [name=role]').count(),0);
    assert.equal(await p.locator('dialog:modal').count(),1);
    assert((await p.locator('.perspective-time').innerText()).length);
    assert((await p.locator('.perspective-question').innerText()).length);
    await p.screenshot({path:fileURLToPath(new URL(`${role}-${width}-reading.png`,out))});
    for(let n=0;n<10&&await p.locator('[data-perspective=next]').isEnabled();n++)await p.locator('[data-perspective=next]').click();
    assert(await p.locator('.perspective-reader').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    await p.keyboard.press('Escape');await p.waitForFunction(role=>document.activeElement?.dataset.role===role,role);
   }
   await p.locator('.role-source-perspectives summary').click();await p.locator('.role-alternatives summary').click();
   for(const role of plan.contrast){await p.locator(`[name=role][value="${role}"]`).check();assert(await p.locator(`[name=role][value="${role}"]`).isChecked());}
   await p.locator(`[name=role][value="${plan.main}"]`).check();
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   await p.screenshot({path:fileURLToPath(new URL(`${id}-${width}.png`,out))});
   checks.push({id,width,height,readings:plan.reading.length});
  }
  await context.close();
 }
 assert.deepEqual(errors,[]);console.log('Role paths: 20 book/viewport journeys, all nine source perspectives, one modal, close/focus and contrast selection passed.');
}finally{await writeFile(new URL('results.json',out),JSON.stringify({checks,errors},null,2));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
