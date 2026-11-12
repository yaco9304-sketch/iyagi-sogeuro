import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
const out=new URL('../../output/development/learning-depth-completion-2026-11-11/browser-flow/',import.meta.url);
await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const results=[],errors=[];
async function read(page){for(let n=0;n<14;n++){const next=page.locator('[data-conversation=next]:visible');if(!await next.count())return;await next.click();}throw Error('reading loop');}
async function writing(p){const next=p.locator('[data-reflection=next]:visible');if(await next.count())await next.click();await p.locator('[data-reflection=write]').click();}
const records=p=>p.evaluate(async()=>{const {ExperienceRecords}=await import('/experience-records.js');return new ExperienceRecords(localStorage).list();});
try {
 for(const [width,height] of [[1024,768],[390,844]]) {
  const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'}),p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));
  await p.goto(`http://127.0.0.1:${server.address().port}/#character-experience:emperor-clothes-v1/emperor-minister`);await p.locator('[data-character=begin]').click();
  for(const id of ['e-detail','e-check','e-report-praise']) {await read(p);await p.locator(`[name=character-action][value="${id}"]`).check();await p.locator('[data-character=commit]').click();}
  await read(p);await p.locator('[data-character=original]').click();
  for(let i=0;i<10&&await p.locator('[data-character=next]').count();i++)await p.locator('[data-character=next]').click();
  await writing(p);await p.locator('[data-character=reading-support]').click();await p.locator('[data-reading-support]:modal').waitFor();
  assert((await p.locator('[data-character=mark-line]').count())<=4);
  await p.keyboard.press('Escape');assert(await p.locator('[data-character=reading-support]').evaluate(e=>e===document.activeElement));
  await p.locator('[data-character=reading-support]').click();await p.locator('[data-character=mark-line]').first().click();
  const marked=await p.locator('[data-marked-line]').innerText();assert(marked.length>0);assert(await p.locator('[data-character=reading-support]').evaluate(e=>e===document.activeElement));
  await p.locator('.palace-reading-support > details > summary').click();await p.locator('[name=reading-thought-change][value=clearer]').check();
  const before=(await records(p))[0];assert(Object.values(before.annotations).some(a=>a.change==='clearer'));assert(Object.values(before.responses).every(t=>!t));
  await p.reload();await p.locator('[data-record-action=resume]').click();await writing(p);await p.locator('[data-marked-line]').waitFor();assert.equal(await p.locator('[data-marked-line]').innerText(),marked);
  await p.keyboard.press('Escape');await p.locator('[data-reflection=resources]').click();await p.locator('[data-character=retry-picker]').click();await p.locator('[data-retry-picker]:modal').waitFor();
  await p.screenshot({path:fileURLToPath(new URL(`retry-${width}.png`,out))});await p.locator('[data-character=retry][data-retry-index="2"]').click();await read(p);
  const all=await records(p),next=all.find(r=>r.parentId===before.id),original=all.find(r=>r.id===before.id);
  assert(next);assert.equal(next.attempt.state.history.length,2);assert.deepEqual(original.annotations,before.annotations);assert.deepEqual(original.attempt,before.attempt);
  await p.locator('[name=character-action][value=e-report-seen]').check();await p.locator('[data-character=commit]').click();await read(p);
  assert.deepEqual(errors,[]);results.push({width,marked,parent:before.id,child:next.id,originalPreserved:true});await context.close();
 }
 {
  const context=await browser.newContext({viewport:{width:1024,height:768},reducedMotion:'reduce'}),p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));
  await p.goto(`http://127.0.0.1:${server.address().port}/#tokki-experience`);
  await p.locator('[data-palace=begin]').click();await read(p);await p.locator('[data-palace=opening-next]').click();await read(p);await p.locator('[data-palace=enter]').click();
  for(const id of ['claim','persist','escort']){await read(p);await p.locator(`[name=palace-action][value=${id}]`).check();await p.locator('[data-palace=commit]').click();}
  await read(p);await p.locator('[data-palace=original]').click();
  for(let i=0;i<12&&await p.locator('[data-palace=original-next]').count();i++)await p.locator('[data-palace=original-next]').click();
  await writing(p);await p.locator('[data-palace=reading-support]').click();assert((await p.locator('[data-palace=mark-line]').count())<=4);await p.locator('[data-palace=mark-line]').last().click();
  const marked=await p.locator('[data-marked-line]').innerText();const before=(await records(p))[0];
  await p.reload();await p.locator('[data-record-action=resume]').click();await writing(p);assert.equal(await p.locator('[data-marked-line]').innerText(),marked);
  await p.locator('[data-palace=reading-support]').click();await p.locator('[data-palace=clear-mark]').click();assert.equal(await p.locator('[data-marked-line]').count(),0);
  assert(Object.values((await records(p))[0].annotations).every(a=>!a.mark));assert.deepEqual((await records(p))[0].attempt,before.attempt,'clearing a mark does not change the path');
  results.push({role:'rabbit',marked,reloadAndClear:true});await context.close();
 }
 assert.deepEqual(errors,[]);console.log(`${results.length} saved annotation/retry journeys passed`);
}finally{await writeFile(new URL('results.json',out),JSON.stringify({results,errors},null,2));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
