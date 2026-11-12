import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir,writeFile } from 'node:fs/promises';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
const out=process.env.IYAGI_QA_OUTPUT;await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const checks=[],errors=[];
try {
 for(const scenario of ['keyboard','cancel','resize','motion','missing-animation','throw-animation','rejected-animation','missing-images','contrast']) {
  const c=await browser.newContext({viewport:{width:1280,height:900}});
  await c.addInitScript(s=>{
   window.bindingWrites=[];const set=Storage.prototype.setItem;
   Storage.prototype.setItem=function(k,v){window.bindingWrites.push(k);return set.call(this,k,v);};
   if(s==='missing-animation')Element.prototype.animate=undefined;
   if(s==='throw-animation')Element.prototype.animate=()=>{throw Error('injected animation fault');};
   if(s==='rejected-animation'){const animate=Element.prototype.animate;Element.prototype.animate=function(...args){const a=animate.apply(this,args);Object.defineProperty(a,'finished',{value:Promise.reject(Error('injected rejection'))});return a;};}
  },scenario);
  const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));
  if(scenario==='missing-images')await p.route('**/assets/shelf/binding-*.webp',r=>r.abort());
  await p.goto(origin);await p.locator('[data-mode="solo"]').click();
  if(scenario!=='missing-images')await p.waitForFunction(()=>document.querySelector('.solo-book-stage')?.dataset.shelfArt==='true');
  if(scenario==='contrast')await p.evaluate(()=>document.documentElement.dataset.contrast='contrast');
  const button=p.getByRole('button',{name:'행복한 왕자',exact:true});await button.focus();
  assert.equal(await p.getByRole('button',{name:'행복한 왕자',exact:true}).count(),1);
  await p.keyboard.press('Enter');
  if(scenario==='cancel'){await p.locator('[data-action="cancel-book"]').click();assert.equal(await p.locator('.book-title-button:visible').count(),5);await button.click();}
  if(scenario==='resize')await p.setViewportSize({width:390,height:740});
  if(scenario==='motion')await p.evaluate(()=>document.documentElement.dataset.motion='reduce');
  await p.locator('.solo-book-details').waitFor({state:'visible'});
  assert.equal(await p.locator('.role-option').count(),4);
  assert((await p.locator('.solo-book-details').innerText()).includes('행복한 왕자'));
  assert.equal(await p.evaluate(()=>document.activeElement===document.querySelector('.solo-book-details h1')),true);
  assert.deepEqual(await p.evaluate(()=>window.bindingWrites.filter(k=>/attempt|room/.test(k))),[]);
  await p.locator('[data-action="pick-book"]:not([data-book-back-nav])').click();assert.equal(await p.locator('.book-title-button:visible').count(),5);
  if(scenario==='missing-images'||scenario==='contrast'){
   await p.setViewportSize({width:390,height:740});
   await p.waitForTimeout(650);
   await p.locator('.chapter-nav a[href="#"]').click();await p.locator('[data-class-entry]').click();await p.locator('.class-entry-footer a[href="#group"]').click();
   await p.locator('.book-title-button').first().waitFor({state:'visible'});
   assert.equal(await p.locator('.book-title-button:visible').count(),5);
   for(const b of await p.locator('.book-title-button').all()){await b.scrollIntoViewIfNeeded();assert(await b.evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}));}
   await p.getByRole('button',{name:'행복한 왕자',exact:true}).click();await p.locator('#room-nickname').waitFor({state:'visible'});await p.keyboard.press('Escape');
   await p.screenshot({path:`${out}/${scenario}.png`});
  }
  checks.push(scenario);await c.close();
 }
 assert.deepEqual(errors,[]);await writeFile(out+'/evidence.json',JSON.stringify({result:'pass',checks,errors},null,2));console.log('Bindings pass: nine keyboard, lifecycle and fallback scenarios; no learning/room writes');
}catch(e){console.error(e);await writeFile(out+'/failure.json',JSON.stringify({error:e.stack,checks,errors},null,2));process.exitCode=1;}finally{await browser.close();server.closeAllConnections();server.close();}
