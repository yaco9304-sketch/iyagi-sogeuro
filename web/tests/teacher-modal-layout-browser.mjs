import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium,webkit} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
const out=process.env.IYAGI_QA_OUTPUT;assert(out);await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin=process.env.IYAGI_TEST_ORIGIN??`http://127.0.0.1:${server.address().port}`;
const results=[],errors=[];
async function bounds(page){
 const value=await page.locator('#teacher-dialog').evaluate(d=>{const w=d.querySelector('.teacher-workspace'),r=d.getBoundingClientRect(),b=w.getBoundingClientRect();return{height:r.height,body:b.height,top:r.top,bottom:r.bottom,right:r.right,left:r.left,width:innerWidth,viewport:innerHeight,overflow:w.scrollWidth-w.clientWidth};});
 assert(value.left>=8&&value.right<=value.width-8&&value.top>=8&&value.bottom<=value.viewport-8,JSON.stringify(value));
 assert(value.body>=Math.min(180,value.viewport*.3),`usable body: ${JSON.stringify(value)}`);assert(value.overflow<=1,JSON.stringify(value));return value;
}
async function reachable(page,selector){
 const control=page.locator(selector);await control.scrollIntoViewIfNeeded();
 const visible=await control.evaluate(e=>{const r=e.getBoundingClientRect(),d=e.closest('dialog').getBoundingClientRect();return r.bottom>d.top&&r.top<d.bottom&&r.bottom<=d.bottom+1;});assert(visible,selector);
 await control.click();
}
try{
 for(const [name,type,options]of[['chromium',chromium,{executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'}],['webkit',webkit,{}]]){
  const browser=await type.launch({headless:true,...options});
  try{
   const context=await browser.newContext({viewport:{width:1024,height:768},reducedMotion:'reduce'}),page=await context.newPage();page.setDefaultTimeout(10000);page.on('pageerror',e=>errors.push(`${name}: ${e.message}`));
   let release;const hold=new Promise(r=>release=r);let requested;const requestSeen=new Promise(r=>requested=r);
   await page.route('**/react/teacher-workspace.js',async route=>{requested();await hold;await route.continue();});
   await page.goto(origin);await page.locator('[data-open-teacher]').click();await requestSeen;
   const loading=await bounds(page);assert.equal(await page.locator('.teacher-loading').innerText(),'교사 공간을 불러오고 있어요.');await page.screenshot({path:`${out}/${name}-loading.png`});release();
   await page.locator('.teacher-task').first().waitFor();assert.equal(await page.locator('.teacher-loading').count(),0);results.push({name,kind:'delayed-load',loading,ready:await bounds(page)});
   for(const [width,height]of[[1180,820],[820,1180],[1366,620],[1009,519],[390,844]])for(const scale of[1,2]){
    await page.setViewportSize({width,height});await page.evaluate(s=>document.documentElement.style.setProperty('--read-scale',s),String(scale));
    for(const mode of['ensemble','classroom']){
     await page.locator(`[data-teacher-mode=${mode}]`).check();
     const prefix=mode==='ensemble'?'data-teacher-view':'data-class-view';
     const layout=await bounds(page);const home=page.locator('.teacher-workspace');await home.evaluate(e=>e.scrollTop=0);
     const tasks=page.locator(`.teacher-task[${prefix}]`);assert.equal(await tasks.count(),3);
     if(scale===1&&width>=820){for(const task of await tasks.all()){const a=await task.boundingBox(),b=await home.boundingBox();assert(a.y>=b.y&&a.y+a.height<=b.y+b.height+1,JSON.stringify({name,width,height,mode,a,b}));}}
     await reachable(page,`.teacher-task[${prefix}=before]`);await reachable(page,`.teacher-task[${prefix}=create]`);await bounds(page);
     const last=mode==='ensemble'?'#create button[type=submit]':'#teacher-create button[type=submit]';await page.locator(last).scrollIntoViewIfNeeded();await bounds(page);
     const close=page.locator('.teacher-return'),c=await close.boundingBox(),d=await page.locator('#teacher-dialog').boundingBox();assert(c.y>=d.y&&c.y+c.height<=d.y+d.height);
     if(width===1180&&scale===1&&mode==='ensemble')await page.screenshot({path:`${out}/${name}-create.png`});
     await page.keyboard.press('Escape');await page.locator('#teacher-dialog').waitFor({state:'hidden'});assert(await page.locator('[data-open-teacher]').evaluate(e=>e===document.activeElement),JSON.stringify({name,width,height,scale,mode,active:await page.evaluate(()=>document.activeElement.outerHTML.slice(0,400))}));await page.locator('[data-open-teacher]').click();assert(await page.locator(last).isVisible());
     while(await page.locator('.teacher-back').count())await page.locator('.teacher-back').click();
     if(mode==='classroom'){while(await page.locator('[data-class-back]').count())await page.locator('[data-class-back]').click();}
     results.push({name,width,height,scale,mode,...layout});
    }
   }
   await page.setViewportSize({width:1180,height:820});await page.evaluate(()=>document.documentElement.style.setProperty('--read-scale','1'));await page.locator('[data-teacher-mode=ensemble]').check();await page.locator('.teacher-workspace').evaluate(e=>e.scrollTop=0);await page.screenshot({path:`${out}/${name}-home.png`});await context.close();
  }finally{await browser.close();}
 }
 assert.deepEqual(errors,[]);
}finally{await writeFile(`${out}/layout-results.json`,JSON.stringify({results,errors,scope:'Headless Chromium and Playwright WebKit, CSS read-scale. Not physical iPad/Safari or browser zoom.'},null,2));server.closeAllConnections();await new Promise(r=>server.close(r));}
console.log(JSON.stringify({passed:true,cases:results.length}));
