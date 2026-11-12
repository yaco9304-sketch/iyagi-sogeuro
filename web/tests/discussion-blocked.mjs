import { waitRoomEntry } from './room-entry-journey.mjs';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
const run=process.argv[2],state=join(process.env.TMPDIR||tmpdir(),'iyagi-verify',run),origin=`http://127.0.0.1:${(await readFile(join(state,'port'),'utf8')).trim()}`;
const session=JSON.parse(await readFile(join(state,'blocked-session.json'),'utf8')),original=await readFile(join(state,'rooms.json'));
const out=join((await readFile(join(state,'out'),'utf8')).trim(),'blocked');await mkdir(out,{recursive:true});
const record={id:'record-participant',episode:'palace-draft-v3',role:'rabbit',mode:'group',parentId:null,activityVersion:'same-character-v1',actions:[],stage:'scene',memo:'내 글 보존',reflection:'',stance:'',discussion:{round:'record',participant:'participant',first:'plead',final:null,branchReached:false,aborted:false}};
const raw=JSON.stringify({version:2,activeId:null,attempts:[record]}),future='{ "version": 99, "unknown": "keep exact" }';
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true}),proof={steps:[],errors:[]};
try{
 for(const value of [raw,future]){
  const c=await browser.newContext({viewport:{width:360,height:740},reducedMotion:'reduce'});await c.addInitScript(({session,value})=>{sessionStorage.setItem('iyagi-room-v1',JSON.stringify(session));localStorage.setItem('iyagi-discussion-records-v2',value);window.qaWrites=0;const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(this===localStorage&&k==='iyagi-discussion-records-v2')window.qaWrites++;return set.call(this,k,v);};},{session,value});
  const p=await c.newPage();p.on('pageerror',e=>proof.errors.push(e.message));await p.goto(origin+'/#room');await p.getByRole('button',{name:'다른 방으로',exact:true}).waitFor();assert.match(await p.locator('#experience').innerText(),/작품 자료가 바뀌었어요/);assert.equal(await p.locator('[data-action="reload"]').count(),0);assert.equal(await p.evaluate(()=>localStorage.getItem('iyagi-discussion-records-v2')),value);assert.equal(await p.evaluate(()=>window.qaWrites),0);
  await p.screenshot({path:join(out,value===raw?'blocked-keeps-local-record.png':'future-schema-kept.png')});if(value===future){await p.goto(origin+'/#group');p.once('dialog',d=>d.accept());await p.locator('[data-action="leave-room"]').click();}else await p.getByRole('button',{name:'다른 방으로',exact:true}).click();await waitRoomEntry(p);assert.equal(await p.evaluate(()=>sessionStorage.getItem('iyagi-room-v1')),null);assert.equal(await p.evaluate(()=>localStorage.getItem('iyagi-discussion-records-v2')),value);proof.steps.push({futureSchema:value===future,blockedBeforeMissingEdition:true,localRecordPreserved:true,localForget:true,writes:0});await c.close();
 }
 assert.deepEqual(await readFile(join(state,'rooms.json')),original);assert.deepEqual(proof.errors,[]);proof.result='pass';
}catch(e){proof.result='fail';proof.error=e.stack;console.error(e);}finally{await writeFile(join(out,'evidence.json'),JSON.stringify(proof,null,2));await browser.close();}process.exit(proof.result==='pass'?0:1);
