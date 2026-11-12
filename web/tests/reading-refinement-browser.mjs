import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
const out = process.env.IYAGI_QA_OUTPUT; await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()}); await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const context=await browser.newContext({viewport:{width:390,height:740},reducedMotion:'reduce'}), p=await context.newPage();
const checks=[],layout=[],errors=[];p.on('pageerror',e=>errors.push(e.message));
async function at(target,page=p){for(let i=0;i<100;i++){if(await page.locator('.reader-sheet').getAttribute('data-reader-position')===target)return;await page.locator('[data-reader="next"]').click();}throw Error(target);}
async function choose(value,page=p){await page.locator(`[name="reader-choice"][value="${value}"]`).check();await page.locator('[data-reader="commit"]').click();}
async function back(){while(!await p.locator('[data-reader="return"]').count())await p.locator('[data-reader="next"]').click();await p.locator('[data-reader="return"]').click();}
async function measure(name){const m=await p.evaluate(()=>{const e=document.querySelector('#experience');return {width:innerWidth,horizontal:Math.max(document.documentElement.scrollWidth-innerWidth,e.scrollWidth-e.clientWidth),vertical:e.scrollHeight-e.clientHeight};});layout.push({name,...m});assert(m.horizontal<=1);await p.screenshot({path:`${out}/${name}.png`,fullPage:true});}
try{
 await p.goto(`${origin}/#reading-preview`);await at('d1');await choose('b');await at('d2-first');await choose('take');
 await p.locator('.reader-dialogue-help summary').click();await p.locator('[data-reader="reread"][data-page="b1"]').click();
 const firstText=await p.locator('[data-reader-text]').allTextContents();await p.locator('[data-reader="mark-passage"]').focus();await p.keyboard.press('Enter');await back();
 await p.locator('.reader-personal-note-decision summary').click();assert.deepEqual(await p.locator('[data-saved-block]').allTextContents(),firstText);
 await p.locator('#reader-note-decision').fill('B경로_QA_메모');
 assert.equal(await p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('iyagi-reading-note-v1:')).length),0);
 await p.reload();await at('d1');await choose('a');await at('d2-first');await choose('leave');
 await p.locator('.reader-personal-note-decision summary').click();assert.equal(await p.locator('#reader-note-decision').inputValue(),'');assert.equal(await p.locator('[data-saved-block]').count(),0);
 const q=await context.newPage();await q.goto(`${origin}/#reading-preview`);await at('d1',q);await choose('c',q);await at('d2-first',q);await choose('seek',q);await q.locator('.reader-personal-note-decision summary').click();assert.equal(await q.locator('#reader-note-decision').inputValue(),'');await q.close();
 checks.push('solo reload/new tab starts with clean evidence and memo; no persisted orphan keys');
 await p.locator('.reader-personal-note-decision summary').click();await at('d2-final');await choose('leave');await at('reflection');
 assert((await p.locator('[data-question="change"]').innerText()).includes('무엇을 잃고'));await p.locator('[data-question="value"]').click();
 for(const width of [320,390,820,1280]){await p.setViewportSize({width,height:width<700?740:900});await measure(`reflection-${width}`);}
 for(const width of [320,1280]) for(const id of ['r01','o06','o07']){
  await p.setViewportSize({width,height:width<700?740:900});
  if(id==='r01' && !await p.locator('.reader-dialogue-help').getAttribute('open')){if(!await p.locator('[data-reader="reread"][data-page="r01"]').isVisible())await p.locator('.reader-dialogue-help summary').click();}
  await p.locator(`[data-reader="reread"][data-page="${id}"]`).click();
  const texts=await p.locator('[data-reader-text]').allTextContents(), kinds=await p.locator('[data-reader-text]').evaluateAll(nodes=>nodes.map(n=>n.dataset.kind));
  await p.locator('[data-reader="mark-passage"]').click();await back();
  if(!await p.locator('#reader-note-reflection-value').isVisible())await p.locator('.reader-personal-note-reflection-value summary').click();
  assert.deepEqual(await p.locator('.reader-personal-note-reflection-value [data-saved-block]').allTextContents(),texts);
  const labels=await p.locator('.reader-personal-note-reflection-value .reader-source-label').allTextContents();
  const expected=kinds.map(k=>({'editorial-summary':'원작 줄거리 · 제작진 요약','new-translation':'원작 대목 · 새 번역'})[k]);assert.deepEqual(labels,expected);
  await p.locator('.reader-personal-note-reflection-value summary').click();
 }
 checks.push('r01/o06/o07 at 320/1280px: exact visible paragraphs and source labels saved, without joined paragraphs');
 await p.locator('.reader-personal-note-reflection-value summary').click();await p.locator('#reader-note-reflection-value').fill('<script>내 감상</script>');
 p.once('dialog',d=>d.dismiss());await p.locator('[data-reader="clear-note"][data-slot="reflection:value"]').click();assert.equal(await p.locator('#reader-note-reflection-value').inputValue(),'<script>내 감상</script>');
 p.once('dialog',d=>d.accept());await p.locator('[data-reader="clear-note"][data-slot="reflection:value"]').click();assert.equal(await p.locator('#reader-note-reflection-value').inputValue(),'');
 await p.setViewportSize({width:320,height:740});await p.evaluate(()=>{document.documentElement.style.setProperty('--read-scale','2');document.documentElement.dataset.contrast='contrast';});await measure('reflection-320-expanded-200');
 checks.push('delete can be cancelled; explicit deletion clears evidence/memo; enlarged text remains horizontally contained');
 await p.evaluate(()=>{document.documentElement.style.removeProperty('--read-scale');delete document.documentElement.dataset.contrast;});
 await p.locator('#reader-note-reflection-value').fill('FINISHED_STUDENT_PRIVATE');await at('finish');
 await p.locator('.reader-turns a[href="#solo"]').click();await p.goBack();
 await p.locator('.reader-sheet[data-reader-position="cover"]').waitFor();
 assert(!(await p.locator('#experience').innerText()).includes('FINISHED_STUDENT_PRIVATE'));
 for(const destination of ['#solo','#reading-records']){
  await at('d1');await choose('b');await at('d2-first');await choose('take');
  await p.locator('.reader-personal-note-decision summary').click();assert.equal(await p.locator('#reader-note-decision').inputValue(),'');
  assert.equal(await p.locator('[data-saved-block]').count(),0);
  await p.locator('#reader-note-decision').fill('PREVIOUS_STUDENT_PRIVATE');
  if(destination==='#solo') await p.locator('a[href="#solo"]').first().click();
  else {
   await p.evaluate(()=>{location.hash='#reading-records';});
   p.once('dialog',d=>d.accept());await p.locator('[data-reading-room="clear-device-notes"]').click();
   await p.getByText('기기에 저장된 읽기 메모를 지웠어요.',{exact:true}).waitFor();
  }
  await p.goBack();await p.locator('.reader-sheet[data-reader-position="cover"]').waitFor();
 }
 await at('d1');await choose('a');await at('d2-first');await choose('leave');
 await p.locator('.reader-personal-note-decision summary').click();assert.equal(await p.locator('#reader-note-decision').inputValue(),'');
 assert.equal(await p.locator('[data-saved-block]').count(),0);
 checks.push('same-tab shelf exit/back, completed reading reentry, and device cleanup all restart solo at cover with empty notes');
 assert.deepEqual(errors,[]);await writeFile(`${out}/evidence.json`,JSON.stringify({result:'pass',checks,layout,errors},null,2));console.log('Reading refinement browser: pass');
}catch(e){await p.screenshot({path:`${out}/failure.png`,fullPage:true});await writeFile(`${out}/failure.json`,JSON.stringify({error:e.stack,checks,layout,errors},null,2));console.error(e);process.exitCode=1;}
finally{await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
