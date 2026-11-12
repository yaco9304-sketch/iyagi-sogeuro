import { waitForAsyncCondition } from './wait-async-condition.mjs';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { createClassroom, joinClassroom, classroomCommand } from '../server/classroom-store.js';
import { readingActivity } from '../dist/reading-activity.js';
const out=process.env.IYAGI_QA_OUTPUT;await mkdir(out,{recursive:true});
const store=new RoomStore(),server=createServer({store});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin=`http://127.0.0.1:${server.address().port}`,browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const context=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:'reduce'}),p=await context.newPage();
const checks=[],errors=[],posts=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(r.method()==='POST')posts.push(r.postData()||'');});
async function idle(){await waitForAsyncCondition(p, async()=>{const r=(await import('/room-client.js')).roomClient;return !r.busy&&!r.pending;});}
async function next(){await p.locator('[data-reader="next"]:not(:disabled)').click();await idle();}
async function at(id){for(let n=0;n<100;n++){if(await p.locator('.reader-sheet').getAttribute('data-reader-position')===id)return;await next();}throw Error(id);}
async function choose(value){await p.locator(`[name="reader-choice"][value="${value}"]`).check();await p.locator('[data-reader="commit"]').click();await idle();}
async function poll(){await p.evaluate(async()=>await (await import('/room-client.js')).roomClient.poll());}
async function download(){const promise=p.waitForEvent('download');await p.locator('[data-reading-room="download"]').click();const stream=await (await promise).createReadStream();const chunks=[];for await(const c of stream)chunks.push(c);return Buffer.concat(chunks).toString();}
try{
 for(const run of [1,2]){
  const teacher=createClassroom(store,{episode:'happy-prince-v1',role:'prince-swallow',activityVersion:readingActivity,groups:1,requestId:randomUUID()});
  const peers=Array.from({length:3},(_,i)=>joinClassroom(store,teacher.snapshot.code,{group:1,nickname:`친구${i}`,requestId:randomUUID()}));
  const get=i=>store.get(peers[i].snapshot.code,peers[i].token,4);
  const act=(i,action,value)=>{const s=get(i);return store.command(s.code,peers[i].token,{type:'reading-action',action,...(value?{value}:{}),capacity:320,readingRevision:s.current.reader.revision,requestId:randomUUID(),protocol:4,activityVersion:s.activityVersion,instanceId:s.instanceId,contentDigest:s.contentDigest,version:s.version,round:s.round,beat:s.beat,configEpoch:s.configEpoch});};
  const peerAt=(i,id)=>{for(let n=0;n<100&&get(i).current.reader.position!==id;n++)act(i,'next');assert.equal(get(i).current.reader.position,id);};
  const teach=type=>classroomCommand(store,teacher.snapshot.code,teacher.token,{type,...(type==='reading-advance'?{group:1}:{}),requestId:randomUUID()});
  await p.goto(origin);await p.evaluate(async ({code,run})=>{const r=(await import('/room-client.js')).roomClient;r.forget();await r.enter('class',`학생${run}`,code,null,undefined,1);location.hash='#room';},{code:teacher.snapshot.code,run});
  for(let i=0;i<3;i++){const s=get(i);store.command(s.code,peers[i].token,{type:'ready',ready:true,requestId:randomUUID(),protocol:4,activityVersion:s.activityVersion,instanceId:s.instanceId,contentDigest:s.contentDigest,version:s.version,round:s.round,beat:s.beat,configEpoch:s.configEpoch});}
  await p.locator('[data-reading-room="ready"]').click();await idle();teach('start');await poll();
  for(let i=0;i<3;i++){peerAt(i,'d1');act(i,'commit','b');peerAt(i,'d2-first');act(i,'commit','seek');}
  await at('d1');await choose(run===1?'b':'a');await at('d2-first');await choose('leave');await poll();
  await p.locator('.reader-discussion-choices strong').first().waitFor();
  await p.locator('.reader-personal-note-decision summary').click();assert.equal(await p.locator('#reader-note-decision').inputValue(),'');
  await p.locator('#reader-note-decision').fill(`PRIVATE_STUDENT_${run}`);
  if(run===2){
   await p.evaluate(()=>{window.originalSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k.startsWith('iyagi-reading-note-v1:'))throw Error('quota');return window.originalSet.call(this,k,v);};});
   await p.locator('#reader-note-decision').fill('UNSAVED_PRIVATE');await p.getByText('기기에 보관하지 못했어요.',{exact:false}).waitFor();
   await p.evaluate(()=>Storage.prototype.setItem=window.originalSet);await p.locator('#reader-note-decision').fill('PRIVATE_STUDENT_2');
  }
  await p.locator('.reader-personal-note-decision summary').click();for(let i=0;i<3;i++)act(i,'next');await next();teach('reading-advance');await poll();
  await choose('leave');for(let i=0;i<3;i++){act(i,'commit','seek');while(!get(i).current.acknowledged.read)act(i,'next');}
  for(let n=0;n<30;n++){if(!await p.locator('[data-reader="next"]').count())break;await next();}await poll();
  for(let i=0;i<3;i++)for(let n=0;n<50;n++){try{act(i,'compare-done');break;}catch{act(i,'compare-next');}}
  await p.locator('[data-reading-room="compare-next"]').waitFor();
  while(!await p.locator('[data-reading-room="compare-done"]').count()){await p.locator('[data-reading-room="compare-next"]').click();await idle();}
  await p.locator('[data-reading-room="compare-done"]').click();await idle();teach('reading-advance');await poll();
  for(let i=0;i<3;i++)peerAt(i,'finish');await at('reflection');await p.locator('[data-question="change"]').click();await idle();
  assert(await p.locator('.reader-sharing').isVisible());await next();teach('close');await poll();
  await p.getByRole('link',{name:'내 읽기 기록',exact:true}).click();await p.locator('.reader-record').last().waitFor();
  for(const summary of await p.locator('.reader-record summary').all())await summary.click();
  const text=await p.locator('#experience').innerText(),json=await download();
  assert(text.includes(`PRIVATE_STUDENT_${run}`));assert(json.includes(`PRIVATE_STUDENT_${run}`));
  if(run===2){assert(!text.includes('PRIVATE_STUDENT_1'));assert(!json.includes('PRIVATE_STUDENT_1'));assert.equal(JSON.parse(json).records.filter(r=>r.privateNotes).length,1);}
  await p.screenshot({path:`${out}/student-${run}-records.png`,fullPage:true});
  checks.push(`student ${run}: actual enrollment through completion in same browser; current memo only in view/export`);
 }
 await p.evaluate(()=>{const k='iyagi-reading-note-v1:'+encodeURIComponent(JSON.stringify(['solo:old-orphan','decision']));localStorage.setItem(k,JSON.stringify({version:1,memo:'OLD_ORPHAN',passage:null}));});
 p.once('dialog',d=>d.accept());await p.locator('[data-reading-room="clear-device-notes"]').click();await p.getByText('기기에 저장된 읽기 메모를 지웠어요.', {exact:true}).waitFor();
 assert.equal(await p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('iyagi-reading-note-v1:')).length),0);
 await p.reload();await p.locator('.reader-record').first().waitFor();assert(!(await download()).includes('PRIVATE_STUDENT_'));
 assert(!posts.some(v=>v.includes('PRIVATE_STUDENT_')||v.includes('UNSAVED_PRIVATE')));assert(!JSON.stringify(store.rooms).includes('PRIVATE_STUDENT_'));assert.deepEqual(errors,[]);
 checks.push('explicit device-wide erasure removes old orphan keys and cached notes; free text never posted');
 await writeFile(`${out}/evidence.json`,JSON.stringify({result:'pass',checks,errors,method:'one real browser reused by two students; three peer seats and teacher driven through real store protocol in isolated in-memory server'},null,2));console.log('Shared-device regression: pass');
}catch(e){await p.screenshot({path:`${out}/failure.png`,fullPage:true});await writeFile(`${out}/failure.json`,JSON.stringify({error:e.stack,checks,errors,dom:await p.locator('body').innerText()},null,2));console.error(e);process.exitCode=1;}
finally{await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
