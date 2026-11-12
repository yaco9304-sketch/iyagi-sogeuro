import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
const out=process.env.IYAGI_QA_OUTPUT;
if(!out) throw Error('IYAGI_QA_OUTPUT required');
await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const checks=[],errors=[],geometry=[];
async function measure(p,tag){
 const m=await p.evaluate(()=>{const e=document.querySelector('#experience'), sheet=document.querySelector('.reader-sheet');return {position:sheet?.dataset.readerPosition,part:document.querySelector('[data-reader-part]')?.dataset.readerPart,overflow:document.documentElement.scrollWidth>innerWidth+1||e.scrollWidth>e.clientWidth+1,vertical:Math.max(0,e.scrollHeight-e.clientHeight),text:[...document.querySelectorAll('[data-reader-text]')].map(x=>x.textContent).join(''),focus:document.activeElement.id};});
 geometry.push({tag,...m});assert(!m.overflow,`${tag} horizontal ${m.position}`);if(/^(320|360|390|820|1280)$/.test(tag)) assert(m.vertical <= 48,`${tag} ${m.position} excessive scroll: ${m.vertical}`);return m;
}
async function next(p){await p.locator('[data-reader="next"]').click();}
async function finish(p,first,initial,final,tag){
 const seen=[];
 for(let n=0;n<100;n++){
  const m=await measure(p,tag);seen.push(m.position);
  if(m.position==='finish') break;
  if(['d1','d2-first','d2-final'].includes(m.position)){
   const choice=m.position==='d1'?first:m.position==='d2-first'?initial:final;
   await p.locator(`[name="reader-choice"][value="${choice}"]`).check();
   await p.locator('[data-reader="commit"]').click();
  }else await next(p);
 }
 assert.equal(seen.at(-1),'finish');assert(seen.includes('original'));assert(seen.includes(`${first}1`));assert(seen.includes(`${final}-result`));
 assert(!seen.includes(`${initial}-result`)||initial===final);
 assert.deepEqual(await p.evaluate(()=>window.readerWrites.filter(k=>!/music|reading-settings/.test(k))),[]);
 checks.push({tag,first,initial,final,screenCount:seen.length,finished:true});
}
try {
 for(const width of process.env.IYAGI_READER_WIDTHS?.split(',').map(Number)||[320,360,390,820,1280]){
  const context=await browser.newContext({viewport:{width,height:width<500?740:900},reducedMotion:'reduce'});
  await context.addInitScript(()=>{window.readerWrites=[];const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){window.readerWrites.push(k);return set.call(this,k,v);};});
  const p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));
  const posts=[];p.on('request',r=>{if(r.method()==='POST')posts.push(r.url());});
  await p.goto(`${origin}/#reading-preview`);await p.locator('[data-reader="next"]').waitFor();await p.evaluate(()=>document.fonts.ready);
  await p.screenshot({path:`${out}/${width}-cover.png`});await next(p);
  await p.screenshot({path:`${out}/${width}-reading.png`});
  // Re-reading is navigation, not a new decision.
  await p.locator('[data-reader="previous"]').click();assert.equal(await p.locator('.reader-sheet').getAttribute('data-reader-position'),'cover');
  await finish(p,'b','take','seek',String(width));
  await p.screenshot({path:`${out}/${width}-finish.png`});assert.deepEqual(posts,[]);
  await context.close();
 }
 for(const first of ['a','b','c'])for(const final of ['take','seek','leave']){
  const context=await browser.newContext({viewport:{width:1280,height:900}});await context.addInitScript(()=>{window.readerWrites=[];});
  const p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(`${origin}/#reading-preview`);await p.locator('[data-reader="next"]').waitFor();await p.evaluate(()=>document.fonts.ready);
  await finish(p,first,final,final,`${first}-${final}`);await context.close();
 }
 const c=await browser.newContext({viewport:{width:390,height:740}});await c.addInitScript(()=>{window.readerWrites=[];});const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));
 await p.goto(`${origin}/#reading-preview`);await p.locator('[data-reader="next"]').waitFor();await p.evaluate(()=>document.fonts.ready);
 await p.locator('[data-reader="next"]').focus();await p.keyboard.press('Enter');assert.equal(await p.locator('#chapter-title').evaluate(e=>document.activeElement===e),true);
 // Existing settings apply to the preview; text remains available at 200%.
 await p.locator('.settings-launcher').click();await p.locator('#reading-background').selectOption('contrast');await p.locator('#settings-dialog [data-close]').first().click();
 await p.evaluate(()=>document.documentElement.style.setProperty('--read-scale','2'));await measure(p,'200%');
 for(const b of await p.locator('.reader-turns button').all()){await b.scrollIntoViewIfNeeded();assert(await b.evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}));}
 await p.screenshot({path:`${out}/390-large-contrast.png`});
 await finish(p,'c','seek','leave','200%');
 await c.close();
 assert.deepEqual(errors,[]);
 await writeFile(out+'/evidence.json',JSON.stringify({result:'pass',checks,geometry,errors},null,2));console.log('Reader routes, five widths, keyboard, enlargement, contrast: pass');
}catch(error){const p=browser.contexts().flatMap(c=>c.pages()).at(-1);if(p)await p.screenshot({path:out+'/failure.png',fullPage:true});await writeFile(out+'/failure.json',JSON.stringify({error:error.stack,checks,geometry,errors},null,2));console.error(error);process.exitCode=1;}finally{await browser.close();server.closeAllConnections();server.close();}
