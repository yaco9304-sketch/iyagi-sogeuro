import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
const out=new URL('../../output/development/learning-depth-completion-2026-11-11/browser/',import.meta.url);
await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const results=[],errors=[];
async function read(page){for(let n=0;n<14;n++){const next=page.locator('[data-conversation=next]:visible');if(!await next.count())return;await next.click();}throw Error('reading loop');}
try {
 for(const [width,height] of [[1024,768],[1366,768],[768,1024],[390,844]])for(const c of [
 {route:'everlasting-shirt-v1/shirt-changnam',action:'s-joke'},
 {route:'everlasting-shirt-v1/shirt-teacher',action:'st-command'},
 {route:'emperor-clothes-v1/emperor-minister',action:'e-detail'},
 {route:'happy-prince-v1/prince-statue',action:'p-ruby'},
 ]){
 const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'}),page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
 await page.goto(`http://127.0.0.1:${server.address().port}/#character-experience:${c.route}`);await page.locator('[data-character=begin]').click();await read(page);
 await page.locator(`[name=character-action][value="${c.action}"]`).check();await page.locator('[data-character=commit]').click();await read(page);
 await page.evaluate(()=>document.fonts.ready);await page.locator('.conversation-art img').evaluate(e=>e.decode());
 assert(await page.locator('.conversation-other').isVisible(),'NPC stays present while choosing '+c.route);
 const metric=await page.evaluate(()=>{const p=document.querySelector('.experience'),i=document.querySelector('.conversation-art img'),a=i.getBoundingClientRect(),s=document.querySelector('.conversation-stage');return {overflow:document.documentElement.scrollWidth-innerWidth,scroll:p.scrollHeight-p.clientHeight,image:{width:a.width,height:a.height,fit:getComputedStyle(i).objectFit},step:s.dataset.step,buttons:[...s.querySelectorAll('button')].filter(e=>e.checkVisibility()).map(e=>{const r=e.getBoundingClientRect();return {text:e.textContent,w:r.width,h:r.height};})};});
 assert.equal(metric.overflow,0);assert.equal(metric.image.fit,'contain');assert(metric.image.height>=120);
 for(const b of metric.buttons)assert(b.h>=44,JSON.stringify(b));
 const label=`${c.route.split('/')[1]}-${width}`;await page.screenshot({path:fileURLToPath(new URL(`${label}.png`,out))});results.push({label,...metric});await context.close();
 }
 assert.deepEqual(errors,[]);console.log(`${results.length} dialog layouts passed`);
}finally{await writeFile(new URL('results.json',out),JSON.stringify({results,errors},null,2));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
