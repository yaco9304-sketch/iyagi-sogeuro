import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';import {RoomStore} from '../server/room-store.js';
const s=createServer({store:new RoomStore()});await new Promise(r=>s.listen(0,'127.0.0.1',r));const b=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});const records=[];
async function advance(p){while(await p.locator('[data-conversation=next]:visible').count())await p.locator('[data-conversation=next]').click()}
try{
 for(const blocked of [false,true]){
  const c=await b.newContext({viewport:{width:768,height:1024},reducedMotion:'reduce'});const p=await c.newPage();
  if(blocked)await p.addInitScript(()=>{Storage.prototype.setItem=function(){throw new DOMException('test quota','QuotaExceededError')}});
  await p.goto(`http://127.0.0.1:${s.address().port}/#character-experience:honggildong-v3/father`);await p.waitForSelector('.conversation-stage');await advance(p);await p.locator('[data-character=begin]').click();await advance(p);
  const radio=p.locator('input[name=character-action]').first();await radio.focus();await p.keyboard.press('Space');assert(await radio.isVisible());assert(await radio.evaluate(e=>document.activeElement===e));await p.locator('[data-character=edit]').click();
  assert(await p.locator('.conversation-writing-dialog').isVisible());assert.equal(await p.evaluate(()=>document.activeElement.id),'character-authored');
  await p.locator('#character-authored').fill('제 이야기를 먼저 들어 주세요.');await p.keyboard.press('Escape');assert.equal(await p.locator('.conversation-writing-dialog').count(),0);await p.locator('[data-character=edit]').click();assert.equal(await p.locator('#character-authored').inputValue(),'제 이야기를 먼저 들어 주세요.');
  await p.locator('[data-character=commit]').click();await advance(p);
  if(blocked){assert(await p.locator('[data-experience-save]').isVisible());assert(await p.locator('[data-record-action=download-text]').isVisible());}
  await p.evaluate(()=>{document.documentElement.dataset.contrast='contrast';document.documentElement.dataset.spacing='wide';document.documentElement.style.setProperty('--read-scale','1.25')});
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  const text=await p.locator('.conversation-stage').textContent();await p.setViewportSize({width:1024,height:768});assert.equal(await p.locator('.conversation-stage').textContent(),text);
  const visible=p.locator('input[name=character-action]:visible');if(await visible.count()){await visible.first().check();await p.locator('[data-character=edit]').click();assert(await p.evaluate(()=>{const d=document.querySelector('dialog[open]').getBoundingClientRect();return d.left>=0&&d.right<=innerWidth&&d.top>=0&&d.bottom<=innerHeight}));await p.keyboard.press('Escape');}
  records.push({blockedStorage:blocked,keyboard:true,escapePreservesDraft:true,highContrast125:true,rotationPreservesText:true,saveNotice:blocked});await c.close();
 }
 console.log('keyboard, dialog Escape/draft, 125% wide high contrast, rotation, blocked storage passed');
}finally{await writeFile(new URL('../../output/development/solo-ux-clarity-2026-11-11/implementation/verification/accessibility.json',import.meta.url),JSON.stringify(records,null,2));await b.close();s.closeAllConnections();await new Promise(r=>s.close(r));}
