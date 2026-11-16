import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
import {attemptFixture} from './record-fixtures.mjs';
const out=process.env.IYAGI_QA_OUTPUT;assert(out);await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'}),p=await browser.newPage({viewport:{width:1024,height:768},reducedMotion:'reduce'}),report={scope:'Chrome emulation; tools and comparison thought at tablet/laptop sizes and small-screen compatibility, not physical devices',cases:[],errors:[]};p.setDefaultTimeout(10000);p.on('pageerror',e=>report.errors.push(e.message));
const a=attemptFixture(),b=attemptFixture('palace-draft-v4','rabbit',true,a.id),base=`http://127.0.0.1:${server.address().port}/`;
await p.addInitScript(({a,b})=>{if(!localStorage.getItem('iyagi-attempts-v1'))localStorage.setItem('iyagi-attempts-v1',JSON.stringify({version:1,activeId:a.id,attempts:[a,b]}));},{a,b});
try{
 for(const mode of ['tools','thought']){
  await p.goto(mode==='tools'?base+'#story':`${base}#compare:${b.id}:${a.id}:thought`);
  if(mode==='tools'){await p.locator('[data-activity-tools]').click();await p.locator('[data-tool-memo] summary').click();}
  for(const viewport of [{width:1024,height:768},{width:768,height:1024},{width:1366,height:768},{width:390,height:844},{width:320,height:568}])for(const scale of [1,2]){
   await p.setViewportSize(viewport);await p.evaluate(scale=>document.documentElement.style.setProperty('--read-scale',String(scale)),scale);assert(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1));
   if(mode==='tools'){const dialog=p.locator('#tools-dialog:modal'),bounds=await dialog.evaluate(d=>{const r=d.getBoundingClientRect(),f=d.querySelector('.tools-footer').getBoundingClientRect(),body=d.querySelector('.dialog-body');return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,footer:f.bottom,width:innerWidth,height:innerHeight,overflow:body.scrollWidth-body.clientWidth};});assert(bounds.left>=-1&&bounds.right<=bounds.width+1&&bounds.top>=-1&&bounds.bottom<=bounds.height+1&&bounds.footer<=bounds.height+1&&bounds.overflow<=1,JSON.stringify(bounds));}
   else{await p.locator('#comparison-reflection').fill('同じ入力欄で考えを続ける。原作と比べて考えた。');await p.locator('#comparison-reflection').scrollIntoViewIfNeeded();assert(await p.locator('#comparison-reflection').evaluate(e=>e.getBoundingClientRect().width<=innerWidth));}
   if(viewport.width===768&&scale===2)await p.screenshot({path:`${out}/${mode}-portrait-200.png`});report.cases.push({mode,viewport,scale,horizontalOverflow:false,controlReachable:true});
  }
  if(mode==='tools')await p.keyboard.press('Escape');
 }
 assert.deepEqual(report.errors,[]);report.passed=true;
}catch(e){report.failure=e.stack;process.exitCode=1;}finally{await writeFile(`${out}/results.json`,JSON.stringify(report,null,2));console.log(JSON.stringify({passed:report.passed,cases:report.cases.length,failure:report.failure,errors:report.errors}));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
