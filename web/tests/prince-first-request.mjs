import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
const out=new URL('../../output/development/immersion-reassessment-2026-11-14/first-request/opus-fixes/main-browser/',import.meta.url);
await mkdir(out,{recursive:true});
const server=createServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const result={scope:'Main Chrome emulation; no physical device or student observation',checks:[],errors:[],httpErrors:[]};
let page;
async function state(){return page.evaluate(()=>{const b=JSON.parse(localStorage.getItem('iyagi-prince-three-nights-v1'));return b.attempts.find(e=>e.record.id===b.activeId)?.record.state || b.attempts.at(-1).record.state;});}
async function click(action){await page.locator(`[data-action="${action}"]`).click();}
async function finishBeats(){while(await page.locator('[data-action=next-beat]').count())await click('next-beat');}
async function capture(name){await page.screenshot({path:fileURLToPath(new URL(name+'.png',out)),fullPage:true});}
async function visibleControls(){
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'no horizontal overflow');
 for(const button of await page.locator('.speech button').all()){
  assert(await button.evaluate(el=>{const r=el.getBoundingClientRect();return r.height>=44&&r.top>=0&&r.bottom<=innerHeight&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}),'action visible and unobscured');
 }
}
try{
 for(const [width,height] of [[1024,768],[1366,768],[768,1024],[390,844]]){
  const ctx=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
  page=await ctx.newPage();page.on('pageerror',e=>result.errors.push(e.message));page.on('response',r=>{if(r.status()>=400)result.httpErrors.push({status:r.status(),url:r.url()});});
  await page.goto(origin+'/prince-three-nights/index.html');await page.locator('[data-action=look-swallow]').waitFor();
  assert.match(await page.locator('.scene-note').innerText(),/움직일 수 없다/);
  await visibleControls();await capture(`start-${width}`);
  const before=await state();
  await page.locator('[data-action=next-beat]').focus();await page.keyboard.press('Enter');
  await page.locator('.scene[data-view=window]').waitFor();
  await page.waitForFunction(()=>{const el=document.querySelector('.scene img');return el?.complete&&el.naturalWidth>0;});
  assert.match(await page.locator('.utterance').innerText(),/강물밖에 없다/);
  assert.deepEqual(await state(),before,'looking must not send a ruby or advance a story event');
  await page.reload();await page.locator('.scene[data-view=window]').waitFor();
  await visibleControls();await capture(`window-${width}`);
  if(width===1024){
   await page.setViewportSize({width:768,height:1024});
   await page.locator('.scene[data-view=window]').waitFor();
   assert.deepEqual(await state(),before,'rotation preserves observation and story state');
   await page.setViewportSize({width,height});
  }
  await click('next-beat');await page.locator('.scene[data-view=swallow]').waitFor();
  await visibleControls();await capture(`choice-${width}`);
  await click('request');assert.equal((await state()).ruby,1);
  assert.match(await page.locator('.my-request').innerText(),/루비.*가져다주겠니/);
  assert.match(await page.locator('.utterance').innerText(),/이집트/);
  if(width>760)await visibleControls();
  await click('next-beat');assert.match(await page.locator('.utterance').innerText(),/심부름.*목이 마르고/);
  await click('next-beat');assert.match(await page.locator('.utterance').innerText(),/하룻밤 머물며/);
  await click('continue');assert.equal((await state()).ruby,1);
  assert.equal(await page.locator('.ruby-trace').getAttribute('data-ruby'),'present');
  await capture(`before-send-${width}`);
  if(width===1024){
   await page.evaluate(()=>{window.savedSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='iyagi-prince-three-nights-v1')throw Error('test quota');return window.savedSetItem.call(this,k,v);};});
   await click('continue');assert.equal((await state()).ruby,1);assert.equal(await page.locator('.ruby-trace').getAttribute('data-ruby'),'present');
   await page.evaluate(()=>{Storage.prototype.setItem=window.savedSetItem;});await click('retry-save');
  }else await click('continue');
  assert.equal((await state()).ruby,0);assert.equal((await state()).deliveries.length,1);
  await page.locator('.scene[data-view=away]').waitFor();
  assert.equal(await page.locator('.ruby-trace').getAttribute('data-ruby'),'sent');
  await visibleControls();await capture(`away-${width}`);
  await page.reload();assert.equal((await state()).ruby,0);
  await page.locator('.scene[data-view=away]').waitFor();
  await click('next-beat');await page.locator('.scene[data-view=swallow]').waitFor();await capture(`returned-${width}`);
  await finishBeats();await click('continue');
  assert.equal((await state()).phase,'n2_context');
  assert.equal(await page.locator('.ruby-trace').getAttribute('data-ruby'),'sent');
  if(width===1024){
   for(const action of ['request','continue','continue','maintain','confirm','continue','continue','request','continue','maintain','confirm','continue','continue','ask_city_report','read_original']){await finishBeats();await click(action);}
   await page.locator('[data-action=reflection]').waitFor();
   assert(await page.locator('[data-action=reflection]').evaluate(el=>{const r=el.getBoundingClientRect();return r.top>=0&&r.bottom<innerHeight;}));
   await click('reflection');await page.locator('#reflection-draft').fill('원작의 부탁과 내가 한 부탁을 견주어 보았다.');await page.keyboard.press('Escape');
   await capture('full-delivery-reading');
   result.checks.push('Full three-night delivery to reading; reflection in first viewport; failed delivery save preserves ruby until one successful retry');
  }
  result.checks.push({viewport:[width,height],windowKeyboardReload:true,observationDoesNotSend:true,rubyChangesOnlyOnDelivery:true,nextNightCarriesTrace:true});
  await ctx.close();
 }
 const ctx=await browser.newContext({viewport:{width:1024,height:768},reducedMotion:'no-preference'});page=await ctx.newPage();
 await page.goto(origin+'/prince-three-nights/index.html');await page.locator('[data-action=look-swallow]').waitFor();
 await click('look-swallow');assert.match(await page.locator('.utterance').innerText(),/アイ|아이.*어머니.*루비/);await click('finish_request');assert.equal((await state()).ruby,1);
 assert.equal(await page.locator('.ruby-trace').getAttribute('data-ruby'),'present');
 await page.reload();assert.equal((await state()).ruby,1);await capture('stop-with-ruby');
 const zoom=await browser.newContext({viewport:{width:1024,height:768},reducedMotion:'no-preference'});page=await zoom.newPage();
 await page.goto(origin+'/prince-three-nights/index.html');await page.locator('[data-action=look-swallow]').waitFor();
 await page.getByRole('button',{name:'설정',exact:true}).click();
 await page.locator('#prince-reading-settings [name=scale]').focus();await page.keyboard.press('End');
 await page.locator('#prince-reading-settings [name=contrast]').selectOption('contrast');
 await page.locator('#prince-reading-settings [name=motion]').selectOption('reduce');await page.keyboard.press('Escape');
 await click('next-beat');await page.locator('.scene[data-view=window]').waitFor();
 assert.equal(await page.locator('.scene img').evaluate(el=>getComputedStyle(el).animationName),'none');
 assert.equal(await page.locator('.ruby-trace').evaluate(el=>getComputedStyle(el).color),'rgb(0, 0, 0)');
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 await page.locator('[data-action=next-beat]').scrollIntoViewIfNeeded();await click('next-beat');
 await page.locator('[data-action=request]').scrollIntoViewIfNeeded();await click('request');
 assert.equal((await state()).phase,'acceptance');assert.equal((await state()).ruby,1);
 await capture('zoom-contrast-request');result.checks.push('125% text / high contrast / reduced motion keep actions reachable; rotation keeps observation');
 assert.deepEqual(result.errors,[]);result.checks.push('Look shortcut and stop keep ruby, including reload; no forced delivery');result.pass=true;
}catch(e){result.failure=e.stack;process.exitCode=1;if(page&&!page.isClosed())await capture('failure');}
finally{await writeFile(new URL('results.json',out),JSON.stringify(result,null,2));console.log(JSON.stringify(result));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
