import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {createPreview,dispatchPreview,activeEntry} from '../experiments/prince-preview-state.js';
const out=new URL(process.env.IYAGI_REVIEW_OUTPUT || '../../output/development/completion-2026-11-13/opus-fixes/after/',import.meta.url);
await mkdir(out,{recursive:true});
const fixtures=[];let bundle=createPreview('review-fixture');
for(const type of ['request','continue','continue','continue','request','continue','continue','maintain','confirm','continue','continue','request','continue','maintain','confirm','continue']){
 bundle=dispatchPreview(bundle,{type,revision:activeEntry(bundle).record.state.revision});
 const s=activeEntry(bundle).record.state;
 if((s.night===1&&s.phase==='acceptance')||s.phase==='n2_eye_offer'||(s.night===3&&s.phase==='return_response'))fixtures.push(structuredClone(bundle));
}
assert.equal(fixtures.length,3);
const server=createServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const result={scope:'Main Chrome headless, synthetic valid event-replayed records; not physical devices or student study',measurements:[],errors:[]};
try{
 for(const [width,height] of [[1024,768],[1366,768],[768,1024],[390,844]])for(const scale of [100,125]){
  const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'}),page=await context.newPage();
  page.on('pageerror',e=>result.errors.push(e.message));
  await page.goto(origin);
  for(const fixture of fixtures){
   await page.evaluate(({fixture,scale})=>{
    localStorage.setItem('iyagi-prince-three-nights-v1',JSON.stringify(fixture));
    localStorage.setItem('iyagi-reading-settings',JSON.stringify({scale,contrast:scale===125?'contrast':'paper',motion:'reduce',spacing:'comfortable'}));
   },{fixture,scale});
   await page.goto(origin+'/prince-three-nights/index.html');
   await page.locator('.speech .actions button').last().waitFor();
   await page.waitForFunction(()=>[...document.querySelectorAll('.scene img')].every(i=>i.complete&&i.naturalWidth>0));
   const phase=activeEntry(fixture).record.state.phase;
   const measurement=await page.evaluate(()=>{
    const frame=document.querySelector('.prince-page'),button=document.querySelector('.speech .actions button:last-child'),img=document.querySelector('.scene img');
    const f=frame.getBoundingClientRect(),b=button.getBoundingClientRect();
    return {scrollTop:frame.scrollTop,frameBottom:f.bottom,buttonBottom:b.bottom,buttonTop:b.top,fullyVisible:b.top>=f.top&&b.bottom<=f.bottom,image:img?{naturalWidth:img.naturalWidth,objectFit:getComputedStyle(img).objectFit}:null,overflow:document.documentElement.scrollWidth-innerWidth};
   });
   await page.screenshot({path:fileURLToPath(new URL(`${phase}-${width}-${scale}.png`,out))});
   await page.locator('.speech .actions button').last().evaluate(el=>el.scrollIntoView({block:'end'}));
   measurement.reachable=await page.locator('.speech .actions button').last().evaluate(el=>{
    const r=el.getBoundingClientRect(),f=document.querySelector('.prince-page').getBoundingClientRect();
    return r.top>=f.top&&r.bottom<=f.bottom+1&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
   });
   result.measurements.push({width,height,scale,phase,...measurement});
  }
  await context.close();
 }
 if(process.env.IYAGI_CAPTURE_BASELINE!=='1'){
  for(const m of result.measurements){assert(m.reachable,JSON.stringify(m));assert(m.overflow<=1,JSON.stringify(m));if([1024,1366].includes(m.width)&&m.scale===100)assert(m.fullyVisible,JSON.stringify(m));}
  assert.deepEqual(result.errors,[]);
 }
 result.pass=result.measurements.every(m=>m.reachable&&m.overflow<=1&&(![1024,1366].includes(m.width)||m.scale!==100||m.fullyVisible));
}catch(e){result.failure=e.stack;process.exitCode=1;}
finally{await writeFile(new URL('results.json',out),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
