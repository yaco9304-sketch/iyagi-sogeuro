import { seedLegacyRoom } from './legacy-room.js';
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {RoomStore} from '../server/room-store.js';
import {createServer} from '../server.js';
import {episodes} from '../dist/episode-registry.js';
import {createAttempt} from '../dist/story-engine.js';
const output=process.env.IYAGI_QA_OUTPUT||'../output/development/phase-14/large-text-proof';await mkdir(output,{recursive:true});
const store=new RoomStore({disconnectMs:30000}),server=createServer({store});await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});const results=[];
try {
 for(const episode of episodes)for(const width of [360,768])for(const scale of [125,200]){
  const context=await browser.newContext({viewport:{width,height:844},reducedMotion:'reduce'});
  await context.addInitScript(scale=>localStorage.setItem('iyagi-reading-settings',JSON.stringify({scale:125,motion:'reduce',contrast:'contrast'})),scale);
  const page=await context.newPage();
  for(const route of ['solo','scene','lobby','room']){
   await page.goto(origin+'/#solo');
   if(route==='solo')await page.locator('#work-choice [name="work"][value="' + episode.id + '"]').check();
   else if(route==='scene'){
    const attempt=createAttempt('solo',episode.roles[0].id,null,episode.id);await page.evaluate(a=>localStorage.setItem('iyagi-attempts-v1',JSON.stringify({version:1,activeId:a.id,attempts:[a]})),attempt);await page.goto(origin+'/#story');await page.reload();
   }else{
    const host=seedLegacyRoom(store, {nickname:'진행자',episode:episode.id,protocol:3,requestId:crypto.randomUUID()}),code=host.snapshot.code;
    const send=(type,fields={})=>{const s=store.get(code,host.token);return store.command(code,host.token,{type,...fields,version:s.version,round:s.round,requestId:crypto.randomUUID()});};
    send('role',{role:episode.roles[0].id});send('ready',{ready:true});for(const r of episode.roles.slice(1))send('npc',{role:r.id});if(route==='room')send('start');
    await page.evaluate(s=>sessionStorage.setItem('iyagi-room-v1',JSON.stringify(s)),{code,token:host.token});await page.goto(origin+'/#room');await page.reload();
   }
   await page.locator(route==='lobby'?'.lobby-list':route==='solo'?'.role-options':'.scene-reading').waitFor();
   await page.evaluate(scale=>document.documentElement.style.setProperty('--read-scale',scale/100),scale);
   if(route==='scene')await page.locator('[name="choice"]').first().check();
   if(route==='room')await page.locator('[name="room-choice"]').first().check();
   const m=await page.evaluate(()=>{
    window.scrollTo(0,document.documentElement.scrollHeight);const s=document.querySelector('.settings-launcher'),r=s.getBoundingClientRect();
    const labels=[...document.querySelectorAll('.role-option')].map(l=>{const a=l.getBoundingClientRect(),b=l.querySelector('span').getBoundingClientRect();return {name:l.innerText.trim(),fits:b.left>=a.left&&b.right<=a.right,whiteSpace:getComputedStyle(l.querySelector('span')).whiteSpace};});
    const clear=[...document.querySelectorAll('#experience button:not(:disabled),#experience a')].filter(e=>e!==s).every(e=>{const b=e.getBoundingClientRect(),pane=document.querySelector('#experience').getBoundingClientRect(),top=Math.max(b.top,pane.top),bottom=Math.min(b.bottom,pane.bottom);if(b.width===0||b.height===0||bottom<=top)return true;return !(b.left<r.right&&b.right>r.left&&top<r.bottom&&bottom>r.top);});
    return {width:innerWidth,scrollWidth:document.documentElement.scrollWidth,clear,hit:s.contains(document.elementFromPoint(r.x+24,r.y+24)),labels};
   });
   assert(m.scrollWidth<=width,JSON.stringify({episode:episode.id,width,scale,route,m}));if(!m.clear||!m.hit){await page.screenshot({path:`${output}/failure.png`,fullPage:true});await writeFile(output+'/failure.json',JSON.stringify({episode:episode.id,width,scale,route,m},null,2));}assert(m.clear&&m.hit,JSON.stringify({episode:episode.id,width,scale,route,m}));assert(m.labels.every(l=>l.fits));
   for(const control of await page.locator('#experience button:not(:disabled),#experience a').all()){if(!await control.isVisible())continue;await control.scrollIntoViewIfNeeded();assert(await control.evaluate(e=>{const b=e.getBoundingClientRect();return e.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));}),'visible control must be reachable after scrolling');}
   await page.screenshot({path:`${output}/${episode.id}-${route}-${width}-${scale}.png`,fullPage:true});results.push({episode:episode.id,route,scale,...m});
   await page.evaluate(()=>sessionStorage.clear());
  }
  await context.close();
 }
 await writeFile(output+'/results.json',JSON.stringify(results,null,2));console.log('32 enlarged-text layouts: both works, solo names, four-seat lobby, solo action and room action, settings hit targets passed. 200% applied as CSS stress scale beyond the 125% product setting.');
}finally{await browser.close();await new Promise(r=>server.close(r));}
