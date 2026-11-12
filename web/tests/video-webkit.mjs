import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {webkit} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
const out=new URL('../../output/development/literary-refinement-2026-11-12/webkit/',import.meta.url);
await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await webkit.launch({headless:true}),checks=[],requests=[],errors=[];
const page=await browser.newPage({viewport:{width:1024,height:768},reducedMotion:'no-preference'});
page.on('pageerror',e=>errors.push(e.message));
page.on('response',r=>{if(/\.(mp4|webm)(\?|$)/.test(r.url()))requests.push({path:new URL(r.url()).pathname,status:r.status(),range:r.headers()['content-range']});});
try{
 await page.goto(`http://127.0.0.1:${server.address().port}/`);
 try { await page.waitForFunction(()=>[...document.querySelectorAll('video')].some(v=>!v.paused&&v.currentTime>0.3),null,{timeout:10000});checks.push({landingAutoplay:true}); }
 catch { checks.push({landingAutoplay:false,diagnostic:await page.evaluate(()=>({visibility:document.visibilityState,body:document.body.className,motion:document.documentElement.dataset.motion,videos:[...document.querySelectorAll('video')].map(v=>({src:v.currentSrc,paused:v.paused,ready:v.readyState,error:v.error?.message,time:v.currentTime,display:getComputedStyle(v).display}))}))}); }
 for(const pass of ['first','reload']){
  await page.goto(`http://127.0.0.1:${server.address().port}/#solo`);
  if(pass==='reload')await page.reload();
  await page.locator('[data-action="open-book"][data-book="palace-draft-v4"]').click();
  const video=page.locator('#palace-recap video');await video.waitFor();
  await page.locator('.recap-start').click();
  await page.waitForFunction(()=>document.querySelector('#palace-recap video')?.currentTime>0.4);
  await page.locator('.recap-controls [data-recap-control="play"]').focus();
  await page.keyboard.press('Enter');
  await page.waitForFunction(()=>document.querySelector('#palace-recap video')?.paused);
  await page.locator('.recap-controls input').fill('500');
  await page.waitForFunction(()=>document.querySelector('#palace-recap video')?.currentTime>30);
  await page.locator('.recap-controls [data-recap-control="play"]').focus();
  await page.keyboard.press('Enter');
  await page.waitForFunction(()=>{const v=document.querySelector('#palace-recap video');return v&&!v.paused&&v.readyState>=2;});
  checks.push({pass,playing:true,seek:true,duration:await video.evaluate(v=>v.duration)});
 }
 assert.deepEqual(errors,[]);console.log(JSON.stringify({checks,requests}));
}catch(error){checks.push({failure:String(error)});throw error;}
finally{await writeFile(new URL('results.json',out),JSON.stringify({engine:'Playwright WebKit on macOS, not physical Safari/iPad',checks,requests,errors},null,2));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
