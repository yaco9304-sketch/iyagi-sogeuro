import { openRoomCreate } from './room-entry-journey.mjs';
import {chromium} from 'playwright-core';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
const run=process.argv[2],state=join(process.env.TMPDIR||tmpdir(),'iyagi-verify',run),origin=`http://127.0.0.1:${(await readFile(join(state,'port'),'utf8')).trim()}`,out=join((await readFile(join(state,'out'),'utf8')).trim(),'entry');
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true}),evidence={steps:[],errors:[]};
try{
 const p=await browser.newPage();p.on('pageerror',e=>evidence.errors.push(e.message));
 for(const [width,height]of[[1440,900],[1024,768],[390,844],[360,740]])for(const scale of[1,2]){
  await p.setViewportSize({width,height});await p.goto(origin);await p.locator('[data-class-entry]').click();await p.locator('.class-entry-footer a[href="#group"]').click();await p.evaluate(s=>document.documentElement.style.setProperty('--read-scale',s),scale);await p.locator('[data-action="entry-recover"]').click();await p.locator('#recovery-code').waitFor();assert.equal(await p.locator('#recovery-code').getAttribute('inputmode'),'numeric');await p.fill('#room-code','123456');await p.fill('#recovery-code','654321');await p.locator('#recovery-code').focus();await p.waitForTimeout(1600);assert.equal(await p.inputValue('#recovery-code'),'654321');
  for(const screen of['recovery','create','lobby']){
   if(screen==='create'){await p.locator('[data-action="entry-create"]').click();await openRoomCreate(p);await p.fill('#room-nickname','학생');}
   if(screen==='lobby'){await p.locator('#room-entry button[type="submit"]').click();await p.locator('.lobby-list').waitFor();}
   const v=await p.evaluate(()=>{const e=document.querySelector('#experience');return{width:innerWidth,doc:document.documentElement.scrollWidth,pane:e.clientWidth,scroll:e.scrollWidth};});assert(v.doc<=width&&v.scroll<=v.pane+1);
   for(const b of await p.locator((screen==='create'?'#room-create-dialog':'#experience')+' button:visible').all()){await b.scrollIntoViewIfNeeded();assert(await b.evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}));}
   await p.screenshot({path:join(out,`${screen}-${width}-${scale}.png`)});evidence.steps.push({screen,width,height,scale,...v});
  }
  await p.evaluate(()=>sessionStorage.clear());
 }
 assert.deepEqual(evidence.errors,[]);evidence.result='pass';
}catch(e){evidence.result='fail';evidence.error=e.stack;console.error(e);}finally{await writeFile(join(out,'evidence.json'),JSON.stringify(evidence,null,2));await browser.close();}process.exit(evidence.result==='pass'?0:1);
