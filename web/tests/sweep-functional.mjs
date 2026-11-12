import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { episodes } from '../dist/episode-registry.js';
import { characterWorks } from '../dist/character-experience-data.js';
import { createCharacterAttempt, speakAsCharacter } from '../dist/character-experience-engine.js';
import { openSoloBook } from './book-selection-journey.mjs';
import { chooseInterpretation } from './reading-steps.mjs';
const out=process.env.IYAGI_QA_OUTPUT;assert(out);await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const p=await browser.newPage({viewport:{width:1366,height:900},reducedMotion:'reduce'});p.setDefaultTimeout(15000);
const errors=[],roles=[],paths=[],reader=[];p.on('pageerror',e=>errors.push(e.message));
const click=a=>p.locator(`[data-action="${a}"]`).click();const char=a=>p.locator(`[data-character="${a}"]`).click();const palace=a=>p.locator(`[data-palace="${a}"]`).click();
async function openRole(e,role){await p.goto(origin);await p.locator('[data-mode="solo"]').click();await openSoloBook(p,e.id);await p.locator(`[name="role"][value="${role.id}"]`).check();await click('start-solo');}
function cover(work){const all=[];function visit(node,path){for(const c of work.nodes[node].choices){const next=[...path,c.id];if(work.endings[c.next])all.push(next);else visit(c.next,next);}}visit(work.start,[]);const unseen=new Set(all.flat()),selected=[];while(unseen.size){all.sort((a,b)=>b.filter(x=>unseen.has(x)).length-a.filter(x=>unseen.has(x)).length);const best=all.shift();selected.push(best);best.forEach(x=>unseen.delete(x));}return selected;}
try{
 for(const e of episodes)for(const role of e.roles){
  await openRole(e,role);const work=characterWorks.find(w=>w.episode===e.id&&w.role===role.id);
  if(work){await char('begin');const sequence=cover(work)[0];for(const id of sequence){await p.locator(`[name="character-action"][value="${id}"]`).check();await char('commit');}await char('original');for(let n=0;n<10&&await p.locator('[data-character-page=original]').count();n++)await char('next');await p.locator('#character-reflection').fill(`${e.title} ${role.name} 감상`);roles.push({episode:e.id,role:role.id,mode:'new-character',finished:true});}
  else if(e.id==='palace-draft-v4'&&role.id==='rabbit'){
   await palace('opening-next');await p.locator('[name="palace-action"][value="protest"]').check();await palace('commit');await palace('enter');for(const id of ['claim','persist','escort']){await p.locator(`[name="palace-action"][value="${id}"]`).check();await palace('commit');}await palace('original');while(await p.locator('[data-palace="original-next"]').count())await palace('original-next');await p.locator('#palace-reflection').fill('토끼의 말에서 느낀 점');roles.push({episode:e.id,role:role.id,mode:'new-tokki',finished:true});
  }else{
   await p.locator('.scene-reading').waitFor();const manual=[];
   for(let i=0;i<e.scenes.length;i++){const has=await p.locator('[name="choice"]').count();manual.push(Boolean(has));if(has){await p.locator('[name="choice"]').last().check();await click('confirm');}else await click('program');await click('next');}
   assert(manual.some(Boolean),`${e.id}/${role.id} gets an actual turn`);
   await click('next-event');await click('previous-event');await chooseInterpretation(p);await p.locator('#reflection').fill(`검사_${e.id}_${role.id}`);await click('finish');await p.locator('.finish-actions').waitFor();
   await click('read-record');const download=p.waitForEvent('download');await click('download-record');const content=await readFile(await(await download).path(),'utf8');assert(content.includes(`검사_${e.id}_${role.id}`));
   await p.goto(origin+'/#story');await click('retry');await p.locator(`[name="role"][value="${role.id}"]`).check();await click('cancel-retry');
   roles.push({episode:e.id,role:role.id,mode:'existing-role',actualTurn:manual,finished:true,export:true,retryCancel:true});
  }
  console.log('role',e.id,role.id);
 }
 // Choose finite paths that collectively click EVERY new-work action at least once.
 for(const work of characterWorks){const e=episodes.find(e=>e.id===work.episode);for(const sequence of cover(work)){
   // N1: an unfinished earlier path is offered first; each path here starts new.
   await openRole(e,e.roles.find(r=>r.id===work.role));await p.locator('.character-work').waitFor();if(await p.locator('[data-experience-entry="choose"]').count())await p.locator('[data-record-action="start-new"]').click();await char('begin');let expected=createCharacterAttempt(work);
   for(const id of sequence){await p.locator(`[name="character-action"][value="${id}"]`).check();await char('commit');expected=speakAsCharacter(work,expected,id);assert((await p.locator('.palace-utterance').innerText()).includes(expected.state.last.text));}
   await char('original');for(let n=0;n<10&&await p.locator('[data-character-page=original]').count();n++)await char('next');await p.locator('#character-reflection').fill('원작 대목과 연결한 내 생각');
   for(let topic=1;topic<work.readings.length;topic++){const d=p.locator('.character-extra-readings');if(!await d.evaluate(e=>e.open))await d.locator('summary').click();await p.locator(`[data-character="topic"][data-topic="${topic}"]`).click();await char('reread');await char('return');}
   paths.push({episode:work.episode,actions:sequence,end:expected.state.end,UIResponsesVerified:true});
  }}
 // Exercise all nine reader choices' final combinations; layout failures are measured by the separate strict suite.
 for(const first of ['a','b','c'])for(const ending of ['take','seek','leave']){
  await p.goto(origin+'/#reading-preview');let guard=0;
  while(await p.locator('.reader-sheet').getAttribute('data-reader-position')!=='finish'&&guard++<150){
   const at=await p.locator('.reader-sheet').getAttribute('data-reader-position');
   if(['d1','d2-first','d2-final'].includes(at)){await p.locator(`[name="reader-choice"][value="${at==='d1'?first:ending}"]`).check();await p.locator('[data-reader="commit"]').click();}
   else await p.locator('[data-reader="next"]').click();
  }
  assert(guard<150);reader.push({first,ending,completed:true});
 }
 assert.equal(roles.length,20);assert.deepEqual(errors,[]);console.log('All 20 roles, every new-work action, nine reader outcomes: pass');
}catch(error){console.error(error);await p.screenshot({path:out+'/failure.png',fullPage:true});process.exitCode=1;await writeFile(out+'/error.json',JSON.stringify({error:error.stack,body:await p.locator('body').innerText()},null,2));}
finally{await writeFile(out+'/evidence.json',JSON.stringify({roles,paths,reader,errors},null,2));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
