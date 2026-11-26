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
  await openSoloBook(p,episode.id);
  const sheet=p.locator('#solo-role-dialog:modal');
  await sheet.getByRole('heading',{name:'누가 되어 볼까요?'}).waitFor();
  const paths=rolePaths[episode.id];
  const prince=episode.id==='happy-prince-v1';
  const selectable=[paths.main,...paths.contrast];
  assert.deepEqual(await sheet.locator('.role-picker [name=role]').evaluateAll(inputs=>inputs.map(input=>input.value).sort()),selectable.toSorted());
  for(const id of selectable){
   await selectSoloRole(p,id);
   assert(await sheet.locator(`[name=role][value="${id}"]`).isChecked());
   const role=episode.roles.find(role=>role.id===id);
   if(prince){
    assert(await sheet.locator('.prince-role-stakes').isVisible());
    assert.equal(await sheet.locator('[data-role-briefing], .prince-role-context, [data-action=read-synopsis], [data-action=perspective-reading], .short-experience').count(),0);
    assert(await sheet.locator('[data-action=start-solo]').isVisible());
    await noDuplicates(p);
    continue;
   }
   await sheet.getByRole('heading',{name:`지금, 나 · ${role.name}`}).waitFor();
   assert((await sheet.locator('.role-card-detail').innerText()).length>role.name.length);
   await noDuplicates(p);
   const synopsis=sheet.locator('[data-action=read-synopsis]');
   await synopsis.click();
   const summary=p.locator('#work-synopsis:modal');
   await summary.getByRole('heading',{name:`${episode.title} · 줄거리`}).waitFor();
   assert(await summary.locator('article > section').count()>3);
   await summary.getByRole('button',{name:'줄거리 닫기'}).click();
   await summary.waitFor({state:'hidden'});
   assert(await synopsis.evaluate(e=>e===document.activeElement));
   for(const read of paths.reading){
    const trigger=sheet.locator(`[data-action=perspective-reading][data-role="${read}"]`);
    await trigger.click();
    const perspective=p.locator('.perspective-reader:modal'), article=perspective.locator('article');
    await article.waitFor();
    const first=await article.innerText();
    assert(first.length>25);
    if(await perspective.locator('[data-perspective=next]:enabled').count()){
     await perspective.locator('[data-perspective=next]').click();
     await p.waitForFunction(first=>document.querySelector('.perspective-reader article').innerText!==first,first);
    }
    await p.keyboard.press('Escape');await perspective.waitFor({state:'hidden'});
    assert(await trigger.evaluate(e=>e===document.activeElement));
    assert(await sheet.isVisible());
    assert(await sheet.locator(`[name=role][value="${id}"]`).isChecked());
   }
  }
  await p.keyboard.press('Escape');
  const shelfWork=p.getByRole('button',{name:episode.title,exact:true});
  await shelfWork.waitFor();
  assert(await shelfWork.evaluate(e=>e===document.activeElement));
  await shelfWork.press('Enter');
  await sheet.waitFor();
  assert.deepEqual(await history(p),before,'Book/role/reading must not create an attempt');
  await p.screenshot({path:`${out}/${episode.id}-roles.png`});
  await selectSoloRole(p,rolePaths[episode.id].main);await p.locator('[data-action=start-solo]').click();await p.waitForURL(/ensemble.html/);await p.locator('[data-first-reading=start]').waitFor();
  assert.equal(new URL(p.url()).searchParams.get('solo'),episode.id);assert.equal(new URL(p.url()).searchParams.get('seat'),'0');
  report.cases.push({work:episode.id,allSelectableRoles:1+rolePaths[episode.id].contrast.length,summaryAndPerspectiveModals:!prince,focusedPrincePicker:prince,nativeFocusReturn:true,oneStepEscape:true,selectionCreatesNoAttempt:true,correctConnectedEntry:true});await p.context().close();
 }
 const p=await pageFor('no-preference');await p.goto(base+'/#solo');await p.locator('.solo-book-stage[data-shelf-art=true]').waitFor();
 await p.locator('[data-book="honggildong-v3"]').click();await p.locator('.solo-book-stage[data-stage=opening]').waitFor();
 await p.setViewportSize({width:1180,height:820});
 const sheet=p.locator('#solo-role-dialog:modal');
 await sheet.waitFor();
 assert.equal(await p.locator('.solo-book-stage').getAttribute('data-stage'),'details');
 await sheet.locator('[name=role][value=father]').check();
 await sheet.getByRole('heading',{name:'지금, 나 · 아버지'}).waitFor();
 await p.setViewportSize({width:768,height:1024});
 assert(await sheet.locator('[name=role][value=father]').isChecked());
 const read=sheet.locator('[data-action=perspective-reading][data-role=mother]');
 await read.click();
 const article=p.locator('.perspective-reader:modal article');
 await article.waitFor();
 const reading=await article.innerText();
 await p.setViewportSize({width:1180,height:820});
 assert.equal(await article.innerText(),reading);
 await p.keyboard.press('Escape');
 assert(await read.evaluate(e=>e===document.activeElement));
 await sheet.locator('.short-experience summary').click();
 await sheet.locator('[data-action=show-scene-situation]').click();
 await sheet.locator('.role-briefing-layout').waitFor();
 await p.evaluate(()=>{window.qaRoleNode=document.querySelector('#chapter-title');document.documentElement.style.setProperty('--read-scale','1.25');});
 await p.waitForFunction(()=>document.querySelector('.solo-book-stage').dataset.large==='true');
 assert(await p.evaluate(()=>window.qaRoleNode===document.querySelector('#chapter-title')));
 for(const [width,height]of [[1024,768],[768,1024],[1366,600],[390,844]]){await p.setViewportSize({width,height});assert(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1));await sheet.locator('[data-action=start-scene]').scrollIntoViewIfNeeded();const box=await sheet.boundingBox();assert(box.x>=0&&box.x+box.width<=width+1&&box.y>=0&&box.y+box.height<=height+1);}
 await p.keyboard.press('Escape');
 await sheet.locator('[name=role][value=father]:checked').waitFor();
 await p.locator('#solo-role-dialog [data-action=pick-book]').click();await p.locator('.solo-book-stage[data-stage=pick]').waitFor();await noDuplicates(p);
 await p.getByRole('button',{name:'설정',exact:true}).click();await p.locator('#settings-dialog[open]').waitFor();await p.keyboard.press('Escape');await p.getByRole('button',{name:'메뉴 모음',exact:true}).click();await p.locator('#teacher-dialog:modal').waitFor();await p.keyboard.press('Escape');
 report.cases.push({openingSettlesOnResize:true,settingsAndTeacherControlsWork:true,readingAndRolePreservedOnRotate:true,sceneEscapePreservesRole:true,roleDomStable:true,tabletAndLowLaptop125:true});await p.context().close();
 const video=await pageFor();await video.goto(base+'/#solo');await openSoloBook(video);await video.locator('[data-action=watch-tokki-recap]').click();await video.locator('#palace-recap').waitFor();
 await video.locator('.recap-start').click();await video.waitForFunction(()=>document.querySelector('#palace-recap video').currentTime>.4);await video.locator('.recap-controls [data-recap-control=play]').click();
 assert(await video.locator('#palace-recap video').evaluate(v=>v.paused));await video.locator('#palace-recap video').evaluate(v=>{v.currentTime=5;});await video.waitForFunction(()=>document.querySelector('.palace-recap-caption').textContent.includes('토끼의 간'));
 await video.locator('[data-recap-control=captions]').click();assert.equal(await video.locator('[data-recap-control=captions]').getAttribute('aria-pressed'),'false');await video.locator('[data-recap-control=captions]').click();await video.locator('[data-recap-control=mute]').click();assert(await video.locator('#palace-recap video').evaluate(v=>v.muted));
 await video.locator('[data-palace=recap-continue]').click();await video.locator('#solo-role-dialog:modal').waitFor();assert.equal(await video.locator('#palace-recap').count(),0);report.cases.push({recapActualPlaybackPauseSeekCaptionMute:true,noAutomaticRoleChoice:true});await video.context().close();
 assert.deepEqual(report.errors,[]);report.passed=true;
}catch(error){report.failure=error.stack;process.exitCode=1;}finally{await writeFile(out+'/results.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
