import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
import {episodes} from '../dist/episode-registry.js';
import {rolePaths} from '../dist/role-paths.js';
import {ensembleWorks} from '../dist/ensemble-content.js';
import {createAttempt,submitAction,advance,validAttempt} from '../dist/story-engine.js';
import {openSoloBook,selectSoloRole,startLegacyScene} from './book-selection-journey.mjs';
const out=process.env.IYAGI_QA_OUTPUT;assert(out);await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base=`http://127.0.0.1:${server.address().port}`,browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const report={cases:[],errors:[],scope:'Actual legacy routes and engine-built historic attempts in isolated Chrome; USB native video and blob captions. Duplicate click is a diagnostic pair of queued clicks.'};
async function fresh(url){const context=await browser.newContext({viewport:{width:1024,height:768},reducedMotion:'reduce'}),page=await context.newPage();page.on('pageerror',e=>report.errors.push(e.message));page.setDefaultTimeout(10000);await page.goto(url);return page;}
try{
 for(const work of episodes){
  for(const role of [rolePaths[work.id].main,...rolePaths[work.id].contrast]){
   const page=await fresh(base+'/#solo');await openSoloBook(page,work.id);await selectSoloRole(page,role);
   const name=work.roles.find(r=>r.id===role).name,connected=ensembleWorks[work.id].roles.includes(name);
   const prince=work.id==='happy-prince-v1';
   if(connected&&!prince){
    await page.locator('.short-experience > summary').click();await page.locator('[data-action=show-scene-situation]').click();
    assert((await page.locator('#solo-role-dialog .chapter-eyebrow').innerText()).includes('한 장면'));
    await page.locator('[data-action=start-scene]').click();
   }else await startLegacyScene(page,work.id,role);
   await page.waitForFunction(()=>location.hash==='#tokki-experience'||location.hash.startsWith('#character-experience:'));
   await page.locator('[data-first-reading=next],[data-first-reading=start],[data-character=begin],[data-conversation=next],[data-palace=opening-next]').first().waitFor();
   const hash=new URL(page.url()).hash;assert(hash.includes(work.id)||hash==='#tokki-experience');if(role!=='rabbit'&&role!==rolePaths[work.id].main)assert(hash.includes(role));
   report.cases.push({work:work.id,role,legacySceneRoute:true,optionalShortScene:connected&&!prince,directLegacyRoute:prince});await page.context().close();
  }
  let parent=createAttempt('solo',rolePaths[work.id].main,null,work.id);
  for(const scene of work.scenes)parent=advance(submitAction(parent,scene.choices[0].id));
  parent={...parent,stage:'finish',memo:'구판 메모 유지',reflection:'구판 감상 유지',futureMetadata:{value:42}};assert(validAttempt(parent));
  const page=await fresh(base);await page.evaluate(parent=>localStorage.setItem('iyagi-attempts-v1',JSON.stringify({version:1,activeId:parent.id,attempts:[parent]})),parent);
  await page.goto(base+'/?fixture='+parent.id+'#story');await page.locator('[data-action=retry]').click();await page.locator('#solo-role-dialog:modal').waitFor();assert.equal(await page.locator('.role-picker [name=role]').count(),work.roles.length);
  if(work.id==='happy-prince-v1'){
   const stakes=page.locator('#solo-role-dialog .prince-role-stakes');
   for(const [role,expected] of [['prince-mother',/아픈 아이.*바느질/],['prince-mayor',/광장.*동상.*초라/]]){
    await selectSoloRole(page,role);
    const text=await stakes.innerText();
    assert.match(text,expected);
    assert.doesNotMatch(text,/이집트/);
   }
   const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem('iyagi-attempts-v1')));
   assert.deepEqual(stored.attempts,[parent]);
   report.cases.push({work:work.id,archivedSeamstressAndMayorHaveOwnStakes:true,selectingWithoutStartPreservesArchivedRecord:true});
  }
  const next=work.roles.find(r=>r.id!==parent.role);await selectSoloRole(page,next.id);await page.locator('[data-action=start-solo]').evaluate(button=>{button.click();button.click();});await page.waitForURL(/#story$/);await page.locator('#chapter-title').waitFor();
  const library=await page.evaluate(()=>JSON.parse(localStorage.getItem('iyagi-attempts-v1')));assert.equal(library.attempts.length,2);assert.deepEqual(library.attempts.find(a=>a.id===parent.id),parent);const child=library.attempts.find(a=>a.id!==parent.id);assert.equal(child.parentId,parent.id);assert.equal(child.role,next.id);assert.equal(child.episode,work.id);
  report.cases.push({work:work.id,historicParentAndMetadataIntact:true,allHistoricRolesAvailable:true,correctParentChild:true,duplicateStartSingleAttempt:true});await page.context().close();
 }
 const failed=await fresh(base+'/#solo');await failed.route('**/assets/video/tokki-recap-seek-v4.mp4',r=>r.abort());await openSoloBook(failed);await failed.locator('[data-action=watch-tokki-recap]').click();await failed.locator('.recap-start').click();await failed.locator('[data-recap-error]:visible').waitFor();await failed.locator('[data-palace=recap-continue]').click();await failed.locator('.role-picker').waitFor();report.cases.push({videoFailureStillAllowsRoleSelection:true});await failed.context().close();
 const usb=await fresh(new URL('../build/usb/index.html#solo',import.meta.url).href);await openSoloBook(usb);await usb.locator('[data-action=watch-tokki-recap]').click();await usb.locator('.recap-start').click();await usb.waitForFunction(()=>document.querySelector('#palace-recap video').currentTime>.2);await usb.locator('.recap-controls [data-recap-control=play]').click();await usb.locator('#palace-recap video').evaluate(v=>v.currentTime=5);await usb.waitForFunction(()=>document.querySelector('.palace-recap-caption').textContent.includes('토끼의 간'));
 await usb.setViewportSize({width:768,height:1024});assert.equal(await usb.locator('#palace-recap video').evaluate(v=>v.currentTime),5);assert(await usb.locator('#palace-recap video').evaluate(v=>v.paused));await usb.locator('#palace-recap video').evaluate(v=>{v.currentTime=v.duration-.15;return v.play();});await usb.waitForFunction(()=>document.querySelector('#palace-recap video').ended);assert.equal(await usb.locator('#solo-role-dialog:modal').count(),0);await usb.locator('[data-palace=recap-continue]').click();await usb.locator('#solo-role-dialog:modal').waitFor();report.cases.push({usbRecapVideoAndBlobCaptions:true,rotationPreservesTimeAndPause:true,endingWaitsForRoleContinue:true});await usb.context().close();
 assert.deepEqual(report.errors,[]);report.passed=true;
}catch(error){report.failure=error.stack;process.exitCode=1;}finally{await writeFile(out+'/results.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
