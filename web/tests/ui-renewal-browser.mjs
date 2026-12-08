import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
import {ensembleWorks} from '../dist/ensemble-content.js';
import {openSoloBook,selectSoloRole} from './book-selection-journey.mjs';
const out=process.env.IYAGI_QA_OUTPUT;assert(out);await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const results=[],errors=[];
async function nextFrames(p){for(let i=0;i<20;i++){const n=p.locator('[data-conversation=next]:visible');if(!await n.count())return;await n.click();}}
try {
 for(const [width,height]of [[1024,768],[1366,768],[768,1024],[390,844]]){
  const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().includes('/api/'))errors.push(r.status()+':'+r.url());});
  await p.goto(base+'/#class');await p.locator('#class-code-input').fill('012345');
  assert(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)));
  await p.screenshot({path:`${out}/class-${width}.png`,fullPage:true});
  await p.locator('.class-entry-footer a[href="#group"]').click();await p.locator('[data-action=entry-create]').click();await p.locator('[data-action=room-work]').first().waitFor();await p.goto(base+'/#class');
  await p.getByRole('button',{name:'활동 기록·도움',exact:true}).click();const popup=p.waitForEvent('popup');await p.locator('.tools-teacher-link').click();const teacherTab=await popup;await teacherTab.locator('#create').waitFor();await teacherTab.close();await p.keyboard.press('Escape');await p.goto(base+'/teacher.html');await p.locator('#create').waitFor();await p.screenshot({path:`${out}/teacher-${width}.png`,fullPage:true});
  assert(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)));
  await p.goto(base+'/#character-experience:honggildong-v3/gildong');
  await p.locator('.conversation-stage').waitFor();await nextFrames(p);await p.locator('[data-character=begin]').click();await nextFrames(p);
  if(await p.locator('.first-reading-stage').count()){
   while(await p.locator('[data-first-reading=next]').count())await p.locator('[data-first-reading=next]').click();await p.locator('[data-first-reading=start]').click();await nextFrames(p);
  }
  await p.locator('[name=character-action]').last().check();await p.locator('[data-character=edit]').click();
  const authored='정말 너무하십니다. 제 말을 끝까지 들어 주세요.';
  await p.locator('#character-authored').fill(authored);assert(await p.locator('.conversation-writing-dialog .palace-meaning').isVisible());await p.locator('[data-character=commit]').click();
  assert.equal(await p.locator('.conversation-mine .palace-spoken').innerText(),authored);
  assert.equal(await p.locator('.conversation-mine .palace-meaning').count(),0);
  assert(!(await p.locator('.conversation-mine').innerText()).includes('내가 쓴 말:'));
  await p.screenshot({path:`${out}/dialogue-${width}.png`,fullPage:true});
  assert(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)));
  await nextFrames(p);assert(!(await p.locator('.conversation-lower').innerText()).includes('고른 뜻에 따른 장면'));
  await p.close();results.push({width,height,entry:true,dashboard:true,authoredSpeechPreserved:true});
 }
 const p=await browser.newPage({viewport:{width:1024,height:768},reducedMotion:'reduce'});p.on('pageerror',e=>errors.push(e.message));
 await p.goto(base+'/#solo');await openSoloBook(p,'honggildong-v3');await selectSoloRole(p,'father');
 assert.equal(await p.getByText('여러 사건 이어 체험하기',{exact:true}).count(),0);await p.locator('[data-action=start-solo]').click();await p.locator('.first-reading-stage').waitFor();assert.equal(new URL(p.url()).searchParams.get('seat'),'1');
 for(const id of Object.keys(ensembleWorks))for(const seat of [0,1]){
  await p.goto(`${base}/ensemble.html?solo=${id}&seat=${seat}`);
  await p.locator('.first-reading-stage').waitFor();
  while(await p.locator('[data-first-reading=next]').count())await p.locator('[data-first-reading=next]').click();
  if (await p.locator('#first-reading-note-summary').count()) await p.locator('#first-reading-note-summary').click();
  const thought=`${id}/${seat}: 처음 생각`;await p.locator('#first-reading-note').fill(thought);await p.reload();assert.equal(await p.locator('#first-reading-note').inputValue(),thought);
  await p.locator('[data-first-reading=start]').click();await p.locator('#stage-title').waitFor();assert((await p.locator('.progress').innerText()).includes(ensembleWorks[id].roles[seat]));
  assert(!(await p.locator('body').innerText()).includes('제작진'));
 }
 const records=await p.evaluate(()=>Object.keys(localStorage).filter(k=>/^iyagi-ensemble-solo-v1:.+:seat[01]$/.test(k)).map(k=>JSON.parse(localStorage[k])));
 assert.equal(records.length,10);assert(records.every(r=>r.firstReading.entered && r.firstReading.note.endsWith('처음 생각')));
 results.push({mainEntry:true,roles:10,firstReadingReload:true,separateRoleRecords:true});
 assert.deepEqual(errors,[]);
}finally{await writeFile(`${out}/results.json`,JSON.stringify({results,errors,scope:'Chrome viewport emulation; no physical devices/student observation'},null,2));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
console.log(JSON.stringify({passed:true,results}));
