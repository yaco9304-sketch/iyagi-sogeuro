import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
import {rolePaths} from '../dist/role-paths.js';
import {soloFixture} from './fixtures/solo-thought.mjs';
const out='output/development/solo-class-connection-2026-11-15/picker';await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const checks=[],errors=[],posts=[];
try{
 for(const [width,height] of [[1024,768],[1366,768],[390,844]])for(const [episode,roles] of Object.entries(rolePaths)){
  const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'}),page=await context.newPage();
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.method()==='POST')posts.push(r.url());});
  await page.goto(origin);const fixture=soloFixture(episode,roles.main,'내가 처음 생각한 것 <img src=x>');
  await page.evaluate(async ({fixture,episode,role})=>{
   localStorage.setItem(fixture.key,fixture.value);document.documentElement.style.setProperty('--read-scale','1.25');
   const root=document.createElement('section');root.id='picker-test';const field=document.createElement('textarea');field.id='sample-thought';field.maxLength=1000;field.value='지금 쓰던 생각';root.append(field);document.body.prepend(root);
   window.pickerAllowed=true;
   const {mountSoloThoughtPicker}=await import('/solo-to-class.js');mountSoloThoughtPicker(root,{selector:'#sample-thought',episode,role,allowed:()=>window.pickerAllowed});
  },{fixture,episode,role:roles.main});
  const launch=page.locator('[data-solo-thought-for]');await launch.click();await page.locator('#solo-thought-select').selectOption('0');
  assert.equal(await page.locator('.solo-thought-dialog img').count(),0);
  await page.getByRole('button',{name:'쓰던 글 뒤에 가져오기',exact:true}).click();assert(await page.locator('.solo-thought-dialog').isVisible());
  await page.locator('[name=myWriting]').check();await page.locator('#solo-thought-text').fill('고른 부분');
  await page.screenshot({path:`${out}/${roles.main}-${width}.png`,fullPage:true});
  assert(await page.locator('.solo-thought-dialog').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await page.keyboard.press('Escape');assert.equal(await page.inputValue('#sample-thought'),'지금 쓰던 생각');assert(await launch.evaluate(el=>document.activeElement===el));
  await launch.click();await page.locator('#solo-thought-select').selectOption('0');await page.locator('[name=myWriting]').check();
  await page.evaluate(()=>window.pickerAllowed=false);await page.getByRole('button',{name:'쓰던 글 뒤에 가져오기',exact:true}).click();assert.match(await page.locator('.solo-thought-dialog [role=alert]').innerText(),/화면이 바뀌/);
  assert.equal(await page.inputValue('#sample-thought'),'지금 쓰던 생각');await page.evaluate(()=>window.pickerAllowed=true);
  await page.locator('#solo-thought-text').fill('실제로 가져온 생각');await page.getByRole('button',{name:'쓰던 글 뒤에 가져오기',exact:true}).click();assert((await page.inputValue('#sample-thought')).endsWith('실제로 가져온 생각'));
  assert.equal(await page.evaluate(f=>localStorage.getItem(f.key),fixture),fixture.value);
  checks.push({episode,width,height,scale:125,cancelFocus:true,ownershipRequired:true,staleContextRejected:true,sourceUnchanged:true});await context.close();
 }
 assert.deepEqual(errors,[]);assert.deepEqual(posts,[]);
}finally{await writeFile(out+'/results.json',JSON.stringify({checks,errors,posts,scope:'Shared picker harness with real module/CSS and valid storage fixtures. Full classroom submission is covered separately.'},null,2));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
