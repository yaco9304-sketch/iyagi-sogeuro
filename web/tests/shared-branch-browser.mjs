import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { createHash } from 'node:crypto';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { openSoloBook } from './book-selection-journey.mjs';

const base=resolve('output/development/revision-2026-11-07/phase-l-shared-grounding');
const out=join(base,'browser');await mkdir(out,{recursive:true});
const cases=JSON.parse(await readFile(join(base,'reachable-cases.json'),'utf8')).cases;
const server=createServer({store:new RoomStore()});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const proof={scope:'Actual fresh solo entry for every remaining shared role and own choice. Memory store/port0. Synthetic QA, not student observations or literary approval; class UI is not exercised.',origin,cases:[],errors:[],screenshots:[]};
try{
  for(const item of cases){
    const context=await browser.newContext({viewport:{width:1180,height:820},reducedMotion:'reduce'});
    const page=await context.newPage();page.on('pageerror',e=>proof.errors.push(e.message));
    try{
      await page.goto(origin);await page.locator('[data-mode="solo"]').click();await openSoloBook(page,item.episode);
      await page.locator(`[name="role"][value="${item.role}"]`).check();await page.locator('[data-action="start-solo"]').click();
      await page.locator('.scene-reading').waitFor();
      const observed=[];
      for(const step of item.steps){
        assert.equal(await page.locator('.scene-reading .scene-text').innerText(),step.situation);
        if(step.actor===item.role){await page.locator(`[name="choice"][value="${step.action}"]`).check();await page.locator('[data-action="confirm"]').click();}
        else await page.locator('[data-action="program"]').click();
        const response=await page.locator('.scene-reading .scene-text').innerText();assert.equal(response,step.response);
        observed.push({scene:step.scene,actor:step.actor,action:step.action,response});
        if(step===item.steps.at(-1)){
          const file=`${item.role}-${item.choice}.png`;await page.screenshot({path:join(out,file),fullPage:true});
          proof.screenshots.push({filename:file,tool:'Playwright system Chrome screenshot',sha256:createHash('sha256').update(await readFile(join(out,file))).digest('hex')});
        }
        await page.locator('[data-action="next"]').click();
      }
      const saved=await page.evaluate(()=>{const l=JSON.parse(localStorage.getItem('iyagi-attempts-v1'));return l.attempts.find(a=>a.id===l.activeId);});
      assert.deepEqual(saved.actions,item.actions);assert.equal(saved.stage,'compare');assert.equal(saved.role,item.role);
      proof.cases.push({episode:item.episode,role:item.role,choice:item.choice,url:page.url(),observed,saved:{role:saved.role,actions:saved.actions,stage:saved.stage}});
      console.log(`${item.role}/${item.choice}`);
    }finally{await context.close();}
  }
  assert.deepEqual(proof.errors,[]);proof.result='pass';
}catch(error){proof.result='fail';proof.error=error.stack;process.exitCode=1;console.error(error);}
finally{await writeFile(join(out,'evidence.json'),JSON.stringify(proof,null,2)+'\n');await browser.close();await new Promise(resolve=>server.close(resolve));}
