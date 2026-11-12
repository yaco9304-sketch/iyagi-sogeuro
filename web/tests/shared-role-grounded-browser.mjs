import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { createHash } from 'node:crypto';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { sharedRoleGroundedWorks } from '../dist/shared-role-grounded-data.js';
import { createCharacterAttempt, speakAsCharacter } from '../dist/character-experience-engine.js';
import { openSoloBook } from './book-selection-journey.mjs';

const out=resolve(process.env.IYAGI_QA_OUTPUT||'output/development/revision-2026-11-07/phase-l-shared-grounding/implementation/browser');
await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const proof={scope:'Actual fresh book/role entry, both exchanges, source reread, comparison, typed reflection and downloaded record. Chrome touch emulation, no student/native IME claim.',origin,cases:[],errors:[],writes:[],screenshots:[]};
const shot=async(page,name)=>{const filename=`${name}.png`;await page.screenshot({path:join(out,filename),fullPage:true});proof.screenshots.push({filename,tool:'Playwright system Chrome screenshot',sha256:createHash('sha256').update(await readFile(join(out,filename))).digest('hex')});};
try{
  for(const w of sharedRoleGroundedWorks)for(const [width,height]of [[1180,820],[820,1180],[1366,768]])for(let i=0;i<3;i++){
    const context=await browser.newContext({viewport:{width,height},hasTouch:width===820,reducedMotion:'reduce',acceptDownloads:true});
    const page=await context.newPage();page.setDefaultTimeout(15000);page.on('pageerror',e=>proof.errors.push(e.message));page.on('request',r=>{if(['POST','PUT','DELETE','PATCH'].includes(r.method()))proof.writes.push(r.url());});
    try{
      await page.goto(origin);await page.locator('[data-mode="solo"]').click();await openSoloBook(page,w.episode);
      await page.locator(`[name="role"][value="${w.role}"]`).check();await page.locator('[data-action="start-solo"]').click();
      await page.locator(`[data-character-version="${w.version}"]`).waitFor();
      await page.locator(`img[src$="${w.art.src.split('/').at(-1)}"]`).evaluate(img=>img.decode());
      if(i===0)await shot(page,`${w.role}-${width}-opening`);
      await page.locator('[data-character="begin"]').click();
      const first=w.nodes[w.start].choices[i];
      await page.locator(`[name="character-action"][value="${first.id}"]`).check();
      if(width===820){await page.locator('[data-character="edit"]').click();await page.fill('#character-authored','내가 직접 쓴 첫 번째 말');}
      await page.locator('[data-character="commit"]').click();
      let expected=speakAsCharacter(w,createCharacterAttempt(w),first.id);
      assert((await page.locator('.palace-dialogue').innerText()).includes(expected.state.last.text));
      const final=w.nodes.answer.choices[(i+1)%3];
      await page.locator(`[name="character-action"][value="${final.id}"]`).check();
      if(width===820){
        await page.locator('[data-character="edit"]').click();await page.fill('#character-authored','내가 직접 쓴 다음 말');
        if(i===0){await page.setViewportSize({width:1180,height:820});assert.equal(await page.inputValue('#character-authored'),'내가 직접 쓴 다음 말');assert(await page.locator(`[name="character-action"][value="${final.id}"]`).isChecked());await page.setViewportSize({width,height});}
      }
      await page.locator('[data-character="commit"]').click();expected=speakAsCharacter(w,expected,final.id);
      assert((await page.locator('.palace-dialogue').innerText()).includes(expected.state.last.text));
      if(i===0)await shot(page,`${w.role}-${width}-ending`);
      await page.locator('[data-character="original"]').click();
      for(const sourcePage of w.readings[0].pages) {assert((await page.locator('.palace-source-text').innerText()).includes(sourcePage[0].text));await page.locator('[data-character="next"]').click();}
      await page.locator('.palace-compare-grid').waitFor();
      await page.locator('[data-comparison-pane="experience"]').click();assert((await page.locator('.palace-comparison').innerText()).includes(expected.state.last.text));
      if(width===820)assert((await page.locator('.palace-comparison').innerText()).includes('내가 직접 쓴 다음 말'));
      await page.locator('[data-comparison-pane="source"]').click();
      assert.equal(await page.locator('.palace-compare-grid .palace-source-text').getAttribute('data-source-page'),String(w.readings[0].comparePage+1));
      await page.fill('#character-reflection','원작의 말과 내가 들은 대답을 함께 읽었어요.');
      if(i===0)await shot(page,`${w.role}-${width}-comparison`);
      await page.locator('[data-record-action="finish-activity"]').click();await page.locator('[data-character-page="done"]').waitFor();
      const download=page.waitForEvent('download');await page.locator('[data-record-action="download-text"]').click();const text=await readFile(await(await download).path(),'utf8');
      assert(text.includes(expected.state.last.text));assert(text.includes('원작의 말과 내가 들은 대답'));if(width===820)assert(text.includes('내가 직접 쓴 다음 말'));
      for(const p of w.readings[0].pages.flat())assert(text.includes(p.text));
      const geometry=await page.evaluate(()=>({horizontal:document.documentElement.scrollWidth-innerWidth}));assert(geometry.horizontal<=1);
      proof.cases.push({role:w.role,width,height,first:first.id,final:final.id,reply:expected.state.last.text,sourcePages:w.readings[0].pages.length,typed:width===820,orientationDraftPreserved:width===820&&i===0,reflectionAndExport:true,geometry});
      console.log(`${w.role}/${width}/${first.id}/${final.id}`);
    }finally{await context.close();}
  }
  assert.deepEqual(proof.errors,[]);assert.deepEqual(proof.writes,[]);proof.result='pass';
}catch(e){proof.result='fail';proof.error=e.stack;process.exitCode=1;console.error(e);for(const [i,p]of browser.contexts().flatMap(c=>c.pages()).entries())await shot(p,`failure-${i}`).catch(()=>{});}
finally{await writeFile(join(out,'evidence.json'),JSON.stringify(proof,null,2)+'\n');await browser.close();server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
