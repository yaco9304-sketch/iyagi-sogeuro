import {enterPrinceScene} from './prince-entry-reading-journey.mjs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
import {openSoloBook} from './book-selection-journey.mjs';
import {workMusic} from '../dist/music-registry.js';
import {createPreview} from '../experiments/prince-preview-state.js';
const out=new URL(process.env.IYAGI_INQUIRY_OUTPUT || '../../output/development/prince-inquiry-2026-11-15/browser/',import.meta.url);await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const proof={scope:'Isolated Chrome emulation, local memory server, real media playback clocks. No human listening, physical device or student observation.',checks:[],errors:[]};
const context=await browser.newContext({viewport:{width:1024,height:768},reducedMotion:'reduce'});const p=await context.newPage();p.setDefaultTimeout(12000);p.on('pageerror',e=>proof.errors.push(e.message));
const key='iyagi-prince-three-nights-v1';const snapshot=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)).attempts.at(-1),key);
const act=async action=>{while(await p.locator('[data-action=next-beat]').count())await p.locator('[data-action=next-beat]').click();await p.locator(`[data-action=${action}]`).click();};
try{
 await p.goto(origin);await p.getByRole('button',{name:'설정',exact:true}).click();await p.locator('[data-setting-page=sound]').click();await p.locator('#music-toggle').click();
 await p.waitForFunction(()=>document.querySelector('#background-music')?.currentTime>.1);assert.match(await p.locator('#background-music').getAttribute('src'),/solstice/);await p.keyboard.press('Escape');await p.locator('[data-mode=solo]').click();
 for(const [work,track] of Object.entries(workMusic)){
  await openSoloBook(p,work);
  await p.waitForFunction(src=>{const a=document.querySelector('#background-music');return a?.getAttribute('src')===src&&!a.paused&&a.currentTime>.15;},track.src);
  const time=await p.locator('#background-music').evaluate(a=>a.currentTime);await p.waitForTimeout(150);assert(await p.locator('#background-music').evaluate((a,t)=>a.currentTime>t,time));
  assert.match(await p.locator('#music-credit').textContent(),new RegExp(track.title.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));
  proof.checks.push({work,track:track.title,timeAdvances:true});
 }
 await p.goto(origin+'/prince-three-nights/index.html');await enterPrinceScene(p);await p.locator('#stage[data-phase=n1_context]').waitFor();
 await act('look-window');assert.match(await p.locator('.utterance').innerText(),/바느질/);assert.equal(await p.locator('[data-action=look-window]').getAttribute('aria-pressed'),'true');
 await p.reload();await p.locator('#stage[data-phase=n1_context]').waitFor();assert.equal((await snapshot()).ui.firstLook,'window');assert.match(await p.locator('.utterance').innerText(),/바느질/);
 for(const [name,width,height,scale] of [['tablet',1024,768,100],['laptop',1366,768,100],['phone',390,844,125],['tablet-large',1024,768,125]]){
  await p.setViewportSize({width,height});await p.evaluate(scale=>document.documentElement.style.setProperty('--read-scale',String(scale/100)),scale);await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  const geometry=await p.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth,buttons:[...document.querySelectorAll('.observations button,.speech .actions button')].map(b=>({label:b.textContent,width:b.getBoundingClientRect().width,height:b.getBoundingClientRect().height}))}));
  assert(geometry.width<=width+1);assert(geometry.buttons.every(b=>b.height>=44));
  if(name==='phone'){await act('look-ruby');assert.match(await p.locator('.utterance').innerText(),/직접/);await act('look-window');await p.locator('[data-action=request]').scrollIntoViewIfNeeded();assert(await p.locator('[data-action=request]').evaluate(b=>{const r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}));}
  await p.screenshot({path:fileURLToPath(new URL(`${name}.png`,out)),fullPage:true});proof.checks.push({name,scale,geometry});
 }
 await p.setViewportSize({width:1024,height:768});await p.evaluate(()=>document.documentElement.style.setProperty('--read-scale','1'));
 await act('request');await p.locator('#stage[data-phase=n1_reply]').waitFor();assert.match(await p.locator('.utterance').innerText(),/이집트/);assert.equal((await snapshot()).record.state.agreedNights,0);assert.equal(await p.locator('[data-action=next-beat]').count(),0);
 await p.reload();await p.locator('#stage[data-phase=n1_reply]').waitFor();
 await p.locator('[data-action=finish_request]').focus();await p.keyboard.press('Enter');assert.equal((await snapshot()).record.state.ruby,1);await act('say_goodbye');await act('read_original');
 assert.match(await p.locator('.reading-question').innerText(),/부탁을 거두/);assert.match(await p.locator('.reading-question').innerText(),/말|까닭/);proof.checks.push('observation→reload→Egypt reply→reload→keyboard withdrawal→source rereading, ruby kept');
 // New separate attempt: a renewed request is required before the swallow agrees.
 await p.evaluate(k=>localStorage.removeItem(k),key);await p.reload();await enterPrinceScene(p);await p.locator('#stage[data-phase=n1_context]').waitFor();
 await act('request');await act('ask_stay');assert.equal((await snapshot()).record.state.agreedNights,1);
 for(let i=0;i<3;i++)await act('continue');assert.equal((await snapshot()).record.state.phase,'n2_context');assert.equal((await snapshot()).record.state.ruby,0);proof.checks.push('renewal→agreement→actual ruby delivery→second night');
 const old=createPreview('legacy');old.attempts[0].record.edition='prince-three-nights-prototype-v3';old.attempts[0].ui={firstRequestPresentation:2,beat:1,page:0,reflection:'남겨 둔 생각',evidence:null,completed:false};
 await p.evaluate(({key,old})=>localStorage.setItem(key,JSON.stringify(old)),{key,old});await p.reload();await p.locator('#stage[data-phase=n1_context]').waitFor();assert.equal((await snapshot()).ui.beat,1);assert.equal((await snapshot()).ui.reflection,'남겨 둔 생각');await act('request');assert.equal((await snapshot()).record.state.phase,'acceptance');proof.checks.push('legacy v3 saved beat, text and original acceptance flow preserved');
 assert.deepEqual(proof.errors,[]);proof.pass=true;
}catch(e){proof.failure=e.stack;process.exitCode=1;await p.screenshot({path:fileURLToPath(new URL('failure.png',out)),fullPage:true});}
finally{await writeFile(new URL('results.json',out),JSON.stringify(proof,null,2));console.log(JSON.stringify(proof));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
