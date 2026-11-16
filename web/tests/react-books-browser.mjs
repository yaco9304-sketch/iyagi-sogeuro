import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { rolePaths } from '../dist/role-paths.js';
import { episodes } from '../dist/episode-registry.js';
import { openSoloBook, selectSoloRole } from './book-selection-journey.mjs';
const out=process.env.IYAGI_QA_OUTPUT; assert(out); await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()}); await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base=`http://127.0.0.1:${server.address().port}`, browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const report={cases:[],errors:[],scope:'System Chrome real book/role/media journeys; tablet/touch/keyboard emulation, no physical-device/learner study'};
async function pageFor(motion='reduce'){const context=await browser.newContext({viewport:{width:1024,height:768},hasTouch:true,reducedMotion:motion}),p=await context.newPage();p.setDefaultTimeout(10000);p.on('pageerror',e=>report.errors.push(e.message));return p;}
const history=p=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([key])=>/iyagi-(attempts|ensemble-solo|experience)/.test(key))));
async function noDuplicates(p){assert.deepEqual(await p.evaluate(()=>{const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);return ids.filter((id,i)=>id&&ids.indexOf(id)!==i);}),[]);}
try{
 for(const episode of episodes){
  const p=await pageFor();await p.goto(base+'/#solo');await p.getByRole('button',{name:episode.title,exact:true}).waitFor();const before=await history(p);
  await openSoloBook(p,episode.id);await p.locator('.work-introduction').waitFor();
  assert.equal(await p.locator('.introduction-part').count()>3,true);assert.equal(await p.locator('.introduction-still').count(),1);
  await p.locator('[data-introduction=synopsis]').click();await p.locator('#work-synopsis:modal').waitFor();await p.keyboard.press('Escape');
  assert(await p.locator('[data-introduction=synopsis]').evaluate(e=>e===document.activeElement));
  await p.locator('[data-introduction=continue]').click();await p.locator('#solo-role-dialog:modal').waitFor();
  assert.equal(await p.locator('.role-picker [name=role]').count(),1+rolePaths[episode.id].contrast.length);
  for(const id of [rolePaths[episode.id].main,...rolePaths[episode.id].contrast]){
   await selectSoloRole(p,id);await p.locator('.role-briefing-layout').waitFor();assert.equal(await p.locator('.role-picker').count(),0);await noDuplicates(p);
   const read=rolePaths[episode.id].reading[0];await p.locator(`[data-action=perspective-reading][data-role="${read}"]`).click();await p.locator('.perspective-reader:modal').waitFor();assert((await p.locator('.perspective-reader article').innerText()).length>25);
   if(await p.locator('[data-perspective=next]:enabled').count())await p.locator('[data-perspective=next]').click();
   await p.keyboard.press('Escape');assert(await p.locator(`[data-role="${read}"][data-action=perspective-reading]`).evaluate(e=>e===document.activeElement));
   await p.locator('#solo-role-dialog [data-action=read-synopsis]').click();await p.locator('#work-synopsis:modal').waitFor();await p.locator('[data-synopsis-close]').click();await p.locator('#work-synopsis:modal').waitFor({state:'hidden'});
   await p.keyboard.press('Escape');await p.locator('.role-picker').waitFor();assert(await p.locator(`[name=role][value="${id}"]`).isChecked());
  }
  assert.deepEqual(await history(p),before,'Book/role/reading must not create an attempt');
  await p.screenshot({path:`${out}/${episode.id}-roles.png`});
  await selectSoloRole(p,rolePaths[episode.id].main);await p.locator('[data-action=start-solo]').click();await p.waitForURL(/ensemble.html/);await p.locator('[data-first-reading=next]').waitFor();
  assert.equal(new URL(p.url()).searchParams.get('solo'),episode.id);assert.equal(new URL(p.url()).searchParams.get('seat'),'0');
  report.cases.push({work:episode.id,allSelectableRoles:1+rolePaths[episode.id].contrast.length,summaryAndPerspectiveModals:true,nativeFocusReturn:true,oneStepEscape:true,selectionCreatesNoAttempt:true,correctConnectedEntry:true});await p.context().close();
 }
 const p=await pageFor('no-preference');await p.goto(base+'/#solo');await p.locator('.solo-book-stage[data-shelf-art=true]').waitFor();
 await p.locator('[data-book="honggildong-v3"]').click();await p.locator('.solo-book-stage[data-stage=opening]').waitFor();
 await p.setViewportSize({width:1180,height:820});await p.locator('.solo-book-stage[data-stage=details]').waitFor();
 await p.locator('[data-introduction=pause]').click();const progress=await p.locator('.introduction-crawl').evaluate(e=>e.getAnimations()[0].currentTime);await p.setViewportSize({width:768,height:1024});
 await p.waitForFunction(()=>document.querySelector('.introduction-crawl').getAnimations()[0]?.playState==='paused');const after=await p.locator('.introduction-crawl').evaluate(e=>e.getAnimations()[0].currentTime);assert(Math.abs(after-progress)<1500);
 await p.locator('[data-introduction=pause]').click();await p.locator('[data-introduction=synopsis]').click();await p.keyboard.press('Escape');assert.equal(await p.locator('[data-introduction=pause]').textContent(),'계속 보기');
 await p.locator('[data-introduction=continue]').click();await p.locator('[name=role][value=father]').check();await p.locator('[data-action=show-role-situation]').click();
 await p.evaluate(()=>{window.qaRoleNode=document.querySelector('#chapter-title');});await p.evaluate(()=>document.documentElement.style.setProperty('--read-scale','1.25'));await p.waitForFunction(()=>document.querySelector('.solo-book-stage').dataset.large==='true');
 assert(await p.evaluate(()=>window.qaRoleNode===document.querySelector('#chapter-title')));
 for(const [width,height]of [[1024,768],[768,1024],[1366,600],[390,844]]){await p.setViewportSize({width,height});await p.evaluate(()=>document.documentElement.style.setProperty('--read-scale','1.25'));assert(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1));await p.locator('#solo-role-dialog [data-action=start-solo]').scrollIntoViewIfNeeded();const box=await p.locator('#solo-role-dialog').boundingBox();assert(box.x>=0&&box.x+box.width<=width+1&&box.y>=0&&box.y+box.height<=height+1);}
 await p.locator('#solo-role-dialog [data-action=pick-book]').click();await p.locator('.solo-book-stage[data-stage=pick]').waitFor();await noDuplicates(p);
 await p.getByRole('button',{name:'설정',exact:true}).click();await p.locator('#settings-dialog:modal').waitFor();await p.keyboard.press('Escape');await p.getByRole('button',{name:'교사 공간',exact:true}).click();await p.locator('#teacher-dialog:modal').waitFor();await p.keyboard.press('Escape');
 report.cases.push({openingSettlesOnResize:true,settingsAndTeacherControlsWork:true,crawlPauseAndRotatePreservesProgress:true,synopsisPausesMotion:true,roleDomStable:true,tabletAndLowLaptop125:true});await p.context().close();
 const video=await pageFor();await video.goto(base+'/#solo');await openSoloBook(video);await video.locator('[data-action=watch-tokki-recap]').click();await video.locator('#palace-recap').waitFor();
 await video.locator('.recap-start').click();await video.waitForFunction(()=>document.querySelector('#palace-recap video').currentTime>.4);await video.locator('.recap-controls [data-recap-control=play]').click();
 assert(await video.locator('#palace-recap video').evaluate(v=>v.paused));await video.locator('#palace-recap video').evaluate(v=>{v.currentTime=5;});await video.waitForFunction(()=>document.querySelector('.palace-recap-caption').textContent.includes('토끼의 간'));
 await video.locator('[data-recap-control=captions]').click();assert.equal(await video.locator('[data-recap-control=captions]').getAttribute('aria-pressed'),'false');await video.locator('[data-recap-control=captions]').click();await video.locator('[data-recap-control=mute]').click();assert(await video.locator('#palace-recap video').evaluate(v=>v.muted));
 await video.locator('[data-palace=recap-continue]').click();await video.locator('#solo-role-dialog:modal').waitFor();assert.equal(await video.locator('#palace-recap').count(),0);report.cases.push({recapActualPlaybackPauseSeekCaptionMute:true,noAutomaticRoleChoice:true});await video.context().close();
 assert.deepEqual(report.errors,[]);report.passed=true;
}catch(error){report.failure=error.stack;process.exitCode=1;}finally{await writeFile(out+'/results.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
