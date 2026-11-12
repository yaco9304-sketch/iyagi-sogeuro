import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
import {episodes} from '../dist/episode-registry.js';
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const results={completed:[],errors:[]};const origin=`http://127.0.0.1:${server.address().port}`;
const output=process.env.IYAGI_QA_OUTPUT || new URL('../../output/development/solo-ux-clarity-2026-11-11/implementation/verification/completion.json',import.meta.url);
async function read(p){for(let n=0;n<12&&await p.locator('[data-conversation=next]:visible').count();n++)await p.locator('[data-conversation=next]').click();}
try{
 for(const e of episodes)for(const r of e.roles){
  const rabbit=e.id==='palace-draft-v4'&&r.id==='rabbit';const ctx=await browser.newContext({viewport:{width:1024,height:768},reducedMotion:'reduce'});const p=await ctx.newPage();p.on('pageerror',x=>results.errors.push(x.message));
  await p.goto(`${origin}/${rabbit?'#tokki-experience':`#character-experience:${e.id}/${r.id}`}`);
  if(rabbit)await p.locator('[data-palace=begin]').click();await p.waitForSelector('.conversation-stage');await read(p);await p.locator(rabbit?'[data-palace=opening-next]':'[data-character=begin]').click();
  let ended=false;
  for(let turn=0;turn<15;turn++){
   await read(p);
   const original=p.locator('[data-character=original], [data-palace=original]');
   if(await original.count()){await original.click();ended=true;break;}
   const options=p.locator(`input[name="${rabbit?'palace':'character'}-action"]:visible`);
   if(await options.count()){await options.first().check();await p.locator(rabbit?'[data-palace=commit]':'[data-character=commit]').click();}
   else await p.locator('[data-palace=enter]').click();
  }
  assert(ended,`${r.id} reached ending`);assert.equal(await p.locator('.conversation-stage').count(),0);
  for(let n=0;n<30;n++){
   if(await p.locator('.experience-finish').count())break;
   await p.locator(rabbit?'[data-palace=original-next]':'[data-character=next]').click();
  }
  const compareNext=p.locator('[data-reflection=next]:visible');
  if(await compareNext.count())await compareNext.click();
  await p.locator('[data-reflection=write]').click();
  await p.locator('.experience-finish textarea').fill('인물의 말과 처지를 함께 생각해 보았다.');
  await p.locator('[data-record-action=finish-activity]').click();
  assert(await p.locator('.experience-done').isVisible());
  const record=await p.evaluate(()=>JSON.parse(localStorage.getItem('iyagi-experience-records-v1')).records.at(-1));
  assert.equal(record.status,'finished');assert(Object.values(record.responses).includes('인물의 말과 처지를 함께 생각해 보았다.'));
  await p.locator('[data-record-action=open-record]').click();await p.reload();await p.waitForSelector('#chapter-title');assert((await p.locator('.experience').textContent()).includes('인물의 말과 처지를 함께 생각해 보았다.'));
  results.completed.push({work:e.id,role:r.id,history:record.attempt.state.history.length,script:record.script});await ctx.close();
 }
 assert.equal(results.completed.length,20);assert.deepEqual(results.errors,[]);console.log('20 roles: ending → original reading → interpretation → finish → saved record reopened');
}finally{await writeFile(output,JSON.stringify(results,null,2)+'\n');await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
