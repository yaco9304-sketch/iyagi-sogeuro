import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
const out=new URL('../../output/development/father-and-reading-ux-2026-11-11/verification/',import.meta.url);
await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const errors=[],checks=[];
const context=await browser.newContext({viewport:{width:1024,height:768},reducedMotion:'reduce'}),p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));
async function read(){for(let n=0;n<15&&await p.locator('[data-conversation=next]:visible').count();n++)await p.locator('[data-conversation=next]').click();}
async function writing(){const next=p.locator('[data-reflection=next]:visible');if(await next.count())await next.click();await p.locator('[data-reflection=write]').click();await p.locator('[data-reflection-writing]:modal').waitFor();}
async function shot(name){await p.screenshot({path:fileURLToPath(new URL(name+'.png',out))});}
try{
 await p.goto(`http://127.0.0.1:${server.address().port}/#character-experience:honggildong-v3/gildong`);
 await read();await p.locator('[data-character=begin]').click();
 for(let n=0;n<15;n++){await read();if(await p.locator('[data-character=original]').count()){await shot('father-before');await p.locator('[data-character=original]').click();break;}await p.locator('[name=character-action]:visible').first().check();await p.locator('[data-character=commit]').click();}
 for(let n=0;n<20&&!await p.locator('.palace-reflection').count();n++)await p.locator('[data-character=next]').click();
 for(const [width,height] of [[1024,768],[1440,900],[1366,768],[390,844]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(100);
  assert(!await p.locator('.experience-finish textarea').isVisible());
  const geometry=await p.locator('.reflection-stage').evaluate(el=>{
   const panel=el.querySelector('[data-comparison-panel=source]'),footer=el.querySelector('.reflection-footer'),r=panel.getBoundingClientRect(),f=footer.getBoundingClientRect();
   return {panelHeight:r.height,footerBottom:f.bottom,screenHeight:innerHeight,documentWidth:document.documentElement.scrollWidth,screenWidth:innerWidth};
  });
  assert(geometry.panelHeight>=300,JSON.stringify(geometry));assert(geometry.footerBottom<=height+1,JSON.stringify(geometry));assert(geometry.documentWidth<=width+1);
  await shot(`read-${width}`);await writing();await shot(`write-${width}`);
  await p.keyboard.press('Escape');assert(await p.locator('[data-reflection=write]').evaluate(e=>e===document.activeElement));
  checks.push({width,height,...geometry,modalEscapeReturnsFocus:true});
  await p.locator('[data-comparison-pane=source]').click();
 }
 await p.setViewportSize({width:1024,height:768});await writing();
 const text='아버지의 꾸짖는 말 뒤에 걱정도 있었을까? 길동의 처지도 함께 생각했다.';
 await p.locator('.experience-finish textarea').fill(text);await p.keyboard.press('Escape');await writing();assert.equal(await p.locator('.experience-finish textarea').inputValue(),text);
 await p.setViewportSize({width:768,height:1024});assert.equal(await p.locator('.experience-finish textarea').inputValue(),text);await shot('write-portrait');
 await p.evaluate(()=>document.documentElement.style.setProperty('--read-scale','2'));
 await p.locator('[data-record-action=finish-activity]').scrollIntoViewIfNeeded();await shot('write-200-percent');
 assert(await p.locator('[data-reflection-writing]').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'200% text fits modal width');
 await p.evaluate(()=>document.documentElement.style.setProperty('--read-scale','1'));await p.setViewportSize({width:1024,height:768});
 await p.locator('[data-character=reading-support]').click();await p.locator('[data-reading-support]:modal').waitFor();await p.keyboard.press('Escape');assert(await p.locator('[data-character=reading-support]').evaluate(e=>e===document.activeElement));
 await p.locator('[data-character=reading-support]').click();await p.locator('[data-character=mark-line]').first().click();
 assert(await p.locator('[data-reflection-writing]:modal').isVisible());assert.equal(await p.locator('.experience-finish textarea').inputValue(),text);await shot('write-marked');
 await p.keyboard.press('Escape');await p.locator('[data-reflection=resources]').click();await shot('resources');await p.keyboard.press('Escape');assert(await p.locator('[data-reflection=resources]').evaluate(e=>e===document.activeElement));
 await p.locator('[data-comparison-pane=source]').click();await p.locator('[data-character=reread]').first().click();await p.locator('[data-character=return]').click();
 assert(await p.locator('[data-reflection-writing]:modal').isVisible());assert.equal(await p.locator('.experience-finish textarea').inputValue(),text);
 await p.reload();await p.locator('[data-record-action=resume]').click();await writing();assert.equal(await p.locator('.experience-finish textarea').inputValue(),text);
 assert(await p.locator('[data-marked-line]').isVisible());await p.locator('[data-record-action=finish-activity]').click();assert(await p.locator('.experience-done').isVisible());
 assert.deepEqual(errors,[]);console.log('Reflection: 4 responsive layouts, modal focus, nested marking, draft/reload and finish passed.');
}finally{await writeFile(new URL('reflection-results.json',out),JSON.stringify({checks,errors},null,2));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
