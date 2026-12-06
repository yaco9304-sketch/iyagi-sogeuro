import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {mkdir,writeFile} from 'node:fs/promises';
import {landingMusic} from '../dist/music-registry.js';
import {createServer} from '../server.js';
const out=process.env.IYAGI_QA_OUTPUT||'../output/development/landing-music-autoplay-2026-11-15';
await mkdir(out,{recursive:true});
const server=createServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin=`http://127.0.0.1:${server.address().port}`,checks=[],errors=[],browsers=[];
async function inspect(p,fn){const c=await p.context().newCDPSession(p);try{return (await c.send('Runtime.evaluate',{expression:`(${fn.toString()})()`,returnByValue:true,userGesture:false,awaitPromise:true})).result.value;}finally{await c.detach();}}
const audio=p=>inspect(p,()=>{const a=document.querySelector('#background-music');return {count:document.querySelectorAll('#background-music').length,paused:a?.paused??true,time:a?.currentTime??0,volume:a?.volume,src:a?.getAttribute('src')??null,message:document.querySelector('#music-status').textContent};});
const playing=p=>p.waitForFunction(()=>{const a=document.querySelector('#background-music');return a&&!a.paused&&a.currentTime>.1;});
const off=p=>p.waitForFunction(()=>{const a=document.querySelector('#background-music');return (!a||a.paused)&&document.querySelector('#music-toggle').textContent==='음악 켜기';});
async function settings(p){await p.getByRole('button',{name:'설정',exact:true}).click();await p.locator('[data-setting-page=sound]').click();}
async function open(browser,options={}){const c=await browser.newContext({viewport:{width:1366,height:768},...options});const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));return p;}
try {
 for(const policy of ['no-user-gesture-required','document-user-activation-required']) {
  const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:[`--autoplay-policy=${policy}`]});browsers.push(browser);
  const p=await open(browser);await p.goto(origin);await p.locator('#music-toggle:not([disabled])').waitFor({state:'attached'});
  if(policy==='no-user-gesture-required') {
   await playing(p);const before=await audio(p);assert.equal(before.volume,.3);assert(before.src.endsWith(landingMusic.src));assert(Math.abs(before.time - landingMusic.startAt) < 5, 'the first audible phrase starts at the landing cue');
   const transform=()=>p.locator('.art-drift').evaluate(el=>getComputedStyle(el).transform);
   assert.equal(await transform(),'none');await p.mouse.move(60,200);await p.mouse.move(1250,500);await p.waitForTimeout(700);assert.equal(await transform(),'none');
   assert((await audio(p)).time>before.time);checks.push({policy,startupWithoutGesture:true,mouseParallaxRemoved:true,audio:await audio(p)});
   await settings(p);await p.locator('#music-volume').fill('47');await p.reload();await playing(p);assert.equal((await audio(p)).volume,.47);
   await settings(p);const pausedAt=(await audio(p)).time;await p.locator('#music-toggle').click();await off(p);await p.keyboard.press('Escape');await p.mouse.click(800,200);await off(p);
   await settings(p);await p.locator('#music-toggle').click();await playing(p);assert((await audio(p)).time >= pausedAt - .1, 'enabling music again continues from the paused position');await p.keyboard.press('Escape');
   await p.locator('[data-class-entry]').click();await off(p);await p.mouse.click(800,200);await off(p);
   assert.equal((await audio(p)).src,null);checks.push({manualOffRespected:true,classEntryStopsMusic:true,volumeAfterReload:47});
   await p.goto(origin);await playing(p);
   await p.evaluate(async()=>{const v=document.querySelector('.story-video');v.muted=false;await v.play();});await off(p);checks.push({videoStopsMusic:true});
   await p.goto(origin);await playing(p);await settings(p);await p.locator('#reset-settings').click();await off(p);assert.equal((await audio(p)).volume,.3);
   await p.keyboard.press('Escape');await p.mouse.click(800,200);await off(p);checks.push({resetStaysOff:true});
  } else {
   await p.waitForFunction(()=>document.querySelector('#music-status').textContent.includes('브라우저'));assert.equal((await audio(p)).paused,true);
   await inspect(p,()=>document.body.dispatchEvent(new Event('click',{bubbles:true})));await off(p);
   await p.mouse.click(800,200);await playing(p);assert.equal((await audio(p)).count,1);
   checks.push({policy,blockedBeforeGesture:true,syntheticClickIgnored:true,firstMouseClickPlays:true});
   const keyboard=await open(browser);await keyboard.goto(origin);await keyboard.waitForFunction(()=>document.querySelector('#music-status').textContent.includes('브라우저'));await keyboard.keyboard.press('Tab');await playing(keyboard);
   const touch=await open(browser,{hasTouch:true,viewport:{width:1024,height:768}});await touch.goto(origin);await touch.waitForFunction(()=>document.querySelector('#music-status').textContent.includes('브라우저'));await touch.touchscreen.tap(800,200);await playing(touch);
   checks.push({firstKeyboardGesturePlays:true,firstTouchPlays:true});
  }
  const group=await open(browser);await group.goto(origin+'/#class');await group.locator('#music-toggle:not([disabled])').waitFor({state:'attached'});await off(group);assert.equal((await audio(group)).count,0);await group.mouse.click(800,200);await off(group);
  checks.push({policy,directClassEntrySilent:true});await p.screenshot({path:`${out}/${policy}.png`});await browser.close();
 }
 assert.deepEqual(errors,[]);console.log(JSON.stringify({checks,errors},null,2));
} catch(e) {checks.push({failure:e.stack});throw e;}
finally {await writeFile(`${out}/evidence.json`,JSON.stringify({checks,errors,scope:'System Chrome, real audio currentTime and policy flags. No native Safari/iPad or physical listening claim.'},null,2));for(const b of browsers)await b.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
