import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir,writeFile } from 'node:fs/promises';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
const out=process.env.IYAGI_QA_OUTPUT; await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()}); await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const checks=[],errors=[];
try {
 for(const width of [360,390,820,1280]) {
  const c=await browser.newContext({viewport:{width,height:width<500?800:900}});const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));
  await p.goto(origin+'/classroom.html');await p.locator('.work-index-row').first().waitFor();await p.evaluate(()=>document.fonts.ready);
  assert.equal(await p.locator('[name="episode"]').count(),5);assert.equal(await p.locator('[name="role"]').count(),4);assert.equal(await p.locator('select').count(),0);
  const geometry=await p.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,scroll:document.documentElement.scrollHeight-innerHeight,controls:[...document.querySelectorAll('.work-index-row,.teacher-role-list label,.group-count-controls button,.setup-footer button')].map(e=>{const r=e.getBoundingClientRect();return {w:r.width,h:r.height,reachable:e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))};})}));
  assert(!geometry.overflow);assert(geometry.scroll<=1,JSON.stringify({width,...geometry}));for(const e of geometry.controls)assert(e.w>=44&&e.h>=44&&e.reachable,JSON.stringify(e));
  await p.screenshot({path:`${out}/setup-${width}.png`});
  await p.locator('[name="episode"]').first().focus();await p.keyboard.press('ArrowDown');assert.equal(await p.locator('[name="episode"]:checked').inputValue(),'honggildong-v3');assert.equal(await p.locator('[name="episode"]:checked').evaluate(e=>e===document.activeElement),true);
  await p.locator('[name="role"]').last().check();assert.equal(await p.locator('[name="role"]:checked').count(),1);
  await p.locator('#groups-less').click();assert.equal(await p.inputValue('#teacher-groups'),'5');assert((await p.locator('#group-capacity').innerText()).includes('20명'));
  await p.fill('#teacher-groups','1');await p.locator('h1').click();assert(await p.locator('#groups-less').isDisabled());await p.fill('#teacher-groups','10');await p.locator('h1').click();assert(await p.locator('#groups-more').isDisabled());
  await p.fill('#teacher-groups','0');await p.locator('.setup-footer button').click();assert.equal(await p.locator('.join-code').count(),0);
  await p.fill('#teacher-groups','2');await p.locator('.setup-footer button').click();await p.locator('.join-code').waitFor();assert.equal(await p.locator('.class-group').count(),2);
  checks.push({width,geometry,keyboard:true,stepperBounds:true,realCreation:true}); await c.close();
 }
 assert.deepEqual(errors,[]);await writeFile(out+'/evidence.json',JSON.stringify({result:'pass',checks,errors},null,2));console.log('Setup UI pass: four widths, all works visible, keyboard, stepper, validation, creation');
} catch(e){console.error(e);await writeFile(out+'/failure.json',JSON.stringify({error:e.stack,checks,errors},null,2));process.exitCode=1;} finally {await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
