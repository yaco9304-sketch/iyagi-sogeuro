import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
import {rolePaths} from '../dist/role-paths.js';
import {soloFixture} from './fixtures/solo-thought.mjs';
const out=new URL('../../output/development/solo-class-integration-2026-11-15/memory-browser/',import.meta.url);await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin=`http://127.0.0.1:${server.address().port}`,browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const result={checks:[],errors:[],posts:[],scope:'Real memory module/CSS with valid storage fixtures, Chrome emulated screens; full user journey tested separately'};
try{
 for(const [episode,roles] of Object.entries(rolePaths))for(const width of [1024,1366,390]){
  const context=await browser.newContext({viewport:{width,height:768},reducedMotion:'reduce'}),page=await context.newPage();
  page.on('pageerror',e=>result.errors.push(e.message));page.on('request',r=>{if(r.method()==='POST')result.posts.push(r.url());});
  await page.goto(origin);const fixture=soloFixture(episode,roles.main,'내 생각 <img src=x> '+ '그 말의 까닭을 다시 생각했다. '.repeat(35));
  await page.evaluate(async({fixture,episode,role})=>{
   const {getEpisode}=await import('/episode-registry.js'),{applyPresentation}=await import('/book-presentation.js');applyPresentation(document.body,getEpisode(episode).presentation);
   localStorage.setItem(fixture.key,fixture.value);document.documentElement.style.setProperty('--read-scale','1.25');
   const root=document.createElement('section');root.className='palace-sheet';document.body.prepend(root);window.memoryAbort=new AbortController();
   const {mountSoloMemory}=await import('/solo-class-memory.js');mountSoloMemory(document.body,{episode,role,signal:window.memoryAbort.signal});
  },{fixture,episode,role:roles.main});
  const launch=page.locator('[data-solo-memory]');await launch.click();const dialog=page.locator('[data-solo-memory-dialog]');
  await dialog.locator('select').selectOption('0');assert.equal(await dialog.locator('img').count(),0,'stored HTML is plain text');
  const note=dialog.locator('[data-solo-memory-content] > details').filter({hasText:'내 생각 <img src=x>'}).first();await note.locator('summary').first().click();
  await note.locator('details > summary').click();await dialog.evaluate(el=>el.scrollTop=el.scrollHeight);
  const close=dialog.getByRole('button',{name:'수업으로 돌아가기',exact:true});
  assert(await close.evaluate(el=>{const r=el.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight;}),'touch close remains visible at end of long record');
  assert(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+1));await page.screenshot({path:fileURLToPath(new URL(`${roles.main}-${width}.png`,out))});
  await close.click();assert(await launch.evaluate(el=>document.activeElement===el));
  assert.equal(await page.evaluate(f=>localStorage.getItem(f.key),fixture),fixture.value);
  await launch.click();await page.evaluate(()=>window.memoryAbort.abort());assert.equal(await dialog.count(),0,'leaving the classroom stage removes its modal');
  await page.evaluate(async({episode,role})=>{
   const {dialogueForRole}=await import('/dialogue-activity.js'),{ClassroomDialogue}=await import('/classroom-dialogue.js');
   const definition=dialogueForRole(episode,role),choices=definition.work.nodes[definition.work.start].choices;
   const ui=new ClassroomDialogue({snapshot:{stage:'wrap',current:{first:choices[0].id,final:choices.at(-1).id}}},null);ui.configure(definition.work);ui.definition=definition;
   const holder=document.createElement('section');holder.innerHTML=ui.discussionTools();document.body.append(holder);holder.querySelector('dialog').showModal();
  },{episode,role:roles.main});
  const judgments=page.locator('[data-discussion-dialog]');await judgments.evaluate(el=>el.scrollTop=el.scrollHeight);
  assert(await judgments.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  for(const label of await judgments.locator('fieldset label').all())assert(await label.evaluate(el=>el.getBoundingClientRect().height>=48));
  const back=judgments.getByRole('button',{name:'돌아가기',exact:true});assert(await back.evaluate(el=>{const r=el.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight;}));
  await page.screenshot({path:fileURLToPath(new URL(`${roles.main}-judgments-${width}.png`,out))});await back.click();
  result.checks.push({episode,width,scale:125,closeVisible:true,focusReturn:true,sourceUnchanged:true,abortCloses:true,judgmentLayout:true});await context.close();
 }
 assert.deepEqual(result.errors,[]);assert.deepEqual(result.posts,[]);result.pass=true;
}catch(error){result.failure=error.stack;process.exitCode=1;}
finally{await writeFile(new URL('results.json',out),JSON.stringify(result,null,2));console.log(JSON.stringify(result));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
