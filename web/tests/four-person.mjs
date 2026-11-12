import { seedLegacyRoom } from './legacy-room.js';
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {RoomStore} from '../server/room-store.js';
import {createServer} from '../server.js';
import {episodes} from '../dist/episode-registry.js';
import {chooseInterpretation} from './reading-steps.mjs';
const output=process.env.IYAGI_QA_OUTPUT||'../output/development/phase-14/four-person-proof';await mkdir(output,{recursive:true});
const store=new RoomStore({disconnectMs:30000});const server=createServer({store});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});const results=[];
try {
 for(const episode of episodes){
  const input=()=>({protocol:3,episode:episode.id,nickname:'학생',requestId:crypto.randomUUID()});const host=seedLegacyRoom(store, input()),code=host.snapshot.code;
  const users=[host,...episode.roles.slice(1).map(()=>store.join(code,input()))];
  function send(i,type,fields={}){const s=store.get(code,users[i].token);return store.command(code,users[i].token,{type,...fields,version:s.version,round:s.round,requestId:crypto.randomUUID()});}
  for(const [i,role]of episode.roles.entries()){send(i,'role',{role:role.id});send(i,'ready',{ready:true});}send(0,'start');
  const contexts=await Promise.all(users.map(async u=>{const c=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});await c.addInitScript(s=>sessionStorage.setItem('iyagi-room-v1',JSON.stringify(s)),{code,token:u.token});return c;}));
  const pages=await Promise.all(contexts.map(c=>c.newPage()));await Promise.all(pages.map(p=>p.goto(origin+'/#room')));
  for(const [i,scene]of episode.scenes.entries()){
   const actor=episode.roles.findIndex(r=>r.id===scene.actor),page=pages[actor];await page.locator('[name="room-choice"]').first().waitFor();
   for(const [j,p]of pages.entries())if(j!==actor){await p.locator('.waiting-turn').waitFor();assert.equal(await p.locator('[name="room-choice"]').count(),0);}
   await page.locator('[name="room-choice"]').first().check();await page.locator('[data-command="action"]').click();
   await Promise.all(pages.map(p=>p.locator('.chosen-action').waitFor()));
   const texts=await Promise.all(pages.map(p=>p.locator('.scene-text').innerText()));assert.equal(new Set(texts).size,1);
   for(const p of pages){assert.equal(await p.locator('.action-role-label').innerText(), `${episode.roles[actor].name}의 행동`);assert.equal(await p.locator('.chosen-action').innerText(),scene.choices[0].label);}
   for(const p of pages){const typography=await p.evaluate(()=>{const css=s=>getComputedStyle(document.querySelector(s));return {label:parseFloat(css('.action-role-label').fontSize),action:parseFloat(css('.chosen-action').fontSize),response:parseFloat(css('.scene-text').fontSize),weight:Number(css('.chosen-action').fontWeight)};});assert(typography.label<typography.action);assert.equal(typography.action,typography.response);assert(typography.weight>=700);}
   if(i===3){await page.reload();await page.locator('.chosen-action').waitFor();await page.screenshot({path:`${output}/${episode.id}-fourth-response.png`});}
   await pages[0].locator('[data-command="advance"]').click();
  }
  for(const [i,page]of pages.entries()){
   await chooseInterpretation(page);await page.locator('[data-action="group-finish"]').click();
   await page.waitForFunction(()=>JSON.parse(localStorage.getItem('iyagi-attempts-v1')).attempts.some(a=>a.stage==='finish'));
   const records=await page.evaluate(()=>JSON.parse(localStorage.getItem('iyagi-attempts-v1')).attempts);assert.equal(records[0].role,episode.roles[i].id);assert.equal(records[0].actions.length,4);
  }
  results.push({episode:episode.id,independentBrowsers:4,actors:episode.scenes.map(s=>s.actor),completed:true});await Promise.all(contexts.map(c=>c.close()));
 }
 await writeFile(output+'/results.json',JSON.stringify(results,null,2));console.log('Both works: four independent browsers, four owned turns, fourth-player reload and four personal completions passed.');
}finally{await browser.close();await new Promise(r=>server.close(r));}
