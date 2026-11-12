import { readingLayout } from './reading-layout.mjs';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir,writeFile } from 'node:fs/promises';
const base=process.env.IYAGI_PREVIEW_URL || 'http://127.0.0.1:4173';
const out=process.env.IYAGI_PROOF_DIR || '../output/development/phase-18/comparison-proof';await mkdir(out,{recursive:true});
const b=await chromium.launch({channel:'chrome',headless:true});const p=await b.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});const errors=[];p.on('pageerror',e=>errors.push(e.message));
try {
 await p.goto(base);
 const ids=await p.evaluate(async()=>{
  const {createAttempt,submitAction,advance,episodeFor,validAttempt}=await import('/story-engine.js');
  const make=(actions,parent=null)=>{let a=createAttempt('solo','rabbit',parent);const picks=actions.length===3?[...actions,episodeFor(a).scenes[3].choices[0].id]:actions;for(const action of picks)a=advance(submitAction(a,action));return a;};
  const first=make(['plead','check','listen']);first.stage='finish';first.memo='첫 메모';
  const second=make(['ask','check','listen'],first.id);second.stage='finish';second.memo='두 번째 메모';
  const third=make(['ask']);third.role='turtle';
  if(![first,second,third].every(validAttempt))throw Error('comparison fixture must be a valid saved attempt');
  localStorage.setItem('iyagi-attempts-v1',JSON.stringify({version:1,activeId:second.id,attempts:[first,second,third]}));
  return {first:first.id,second:second.id,third:third.id};
 });
 await p.goto(`${base}/#story`);await p.reload();await p.locator('[data-action="compare-record"]').click();
 assert.equal(await p.locator('[name="comparison-partner"]:checked').inputValue(),ids.first);
 const historyLength=await p.evaluate(()=>history.length);
 await p.locator('.comparison-select summary').click();
 await p.locator('[name="comparison-partner"]:checked').focus();
 await p.keyboard.press('ArrowDown');
 assert.equal(await p.locator('[name="comparison-partner"]:checked').inputValue(),ids.third);
 assert.deepEqual(await p.evaluate(()=>({name:document.activeElement.name,value:document.activeElement.value})),{name:'comparison-partner',value:ids.third});
 assert.equal(await p.evaluate(()=>history.length),historyLength);
 const choose=async id=>{
  const details=p.locator('.comparison-select');
  if(!await details.evaluate(e=>e.open))await details.locator('summary').click();
  await p.locator(`[name="comparison-partner"][value="${id}"]`).check();
  assert.equal(await p.evaluate(()=>document.activeElement.value),id);
 };
 await choose(ids.first);

 const original=await p.evaluate(()=>localStorage.getItem('iyagi-attempts-v1'));
 await p.locator('[data-action="next-comparison"]').click();
 assert.match(await p.locator('.comparison-difference').innerText(),/같은 행동, 반응은 달라요/);
 assert.equal(await p.locator('.attempt-column').count(),2);
 await choose(ids.third);
 assert.match(await p.locator('.comparison-scene').innerText(),/^1 \/ 4/);
 await p.locator('[data-action="next-comparison"]').click();
 assert.match(await p.locator('.attempt-column').first().innerText(),/아직 행동하지 않았어요/);
 await p.reload();assert.equal(await p.locator('[name="comparison-partner"]:checked').inputValue(),ids.third);
 await p.locator('[data-dialog="tools-dialog"]').click();await p.getByText('내 메모',{exact:true}).click();
 assert(await p.locator('#private-memo').isDisabled());assert.equal(await p.locator('#private-memo').inputValue(),'두 번째 메모');await p.keyboard.press('Escape');
 await choose(ids.first);
 await p.locator('.comparison-select summary').click();
 const layouts=[];
 for(const [width,height] of [[1366,768],[390,844],[360,740]]){
  await p.setViewportSize({width,height});await p.evaluate(()=>document.fonts.ready);
  const size=await readingLayout(p,{maxScroll:'half-page',action:'[data-action="next-comparison"]'});layouts.push({viewport:{width,height},...size});
  await p.evaluate(async()=>{window.scrollTo(0,0);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
  await p.screenshot({path:`${out}/compare-${width}.png`,fullPage:true});
  for (let step=1;step<4;step++) {
    await p.locator('[data-action="next-comparison"]').click();
    await p.waitForFunction(step=>document.querySelector('.comparison-scene')?.textContent.startsWith(`${step+1} /`),step);
    layouts.push({viewport:{width,height},step:step+1,...await readingLayout(p,{maxScroll:'half-page',action:'[data-action="next-comparison"]'})});
  }
  for (let step=2;step>=0;step--) { await p.locator('[data-action="previous-comparison"]').click(); await p.waitForFunction(step=>document.querySelector('.comparison-scene')?.textContent.startsWith(`${step+1} /`),step); }

  await p.evaluate(()=>document.documentElement.style.setProperty('--read-scale',2));assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await p.locator('[data-action="next-comparison"]').scrollIntoViewIfNeeded();await p.evaluate(()=>document.documentElement.style.setProperty('--read-scale',1));
 }
 await p.locator('.book-copy').evaluate(e=>{const probe=document.createElement('div');probe.id='overflow-proof';probe.style.height='1500px';e.append(probe);});
 await assert.rejects(()=>readingLayout(p,{maxScroll:'half-page'}),/reading pane vertical overflow/);
 await p.locator('#overflow-proof').evaluate(e=>e.remove());
 assert.equal(await p.evaluate(()=>localStorage.getItem('iyagi-attempts-v1')),original);
 await p.locator('[data-action="read-record"]').click();await p.waitForFunction(() => document.querySelector('#chapter-title')?.textContent === '토끼의 기록');
 await p.goto(`${base}/#compare:missing`);await p.waitForFunction(() => document.querySelector('#chapter-title')?.textContent === '비교할 기록이 없어요');
 assert.deepEqual(errors,[]);await writeFile(`${out}/results.json`,JSON.stringify({passed:true,layouts,errors},null,2));console.log('Comparison parent/default, prior-context responses, partial records, selection/reload, readonly private memo, unchanged records, responsive 360–1366px and 200% text passed.');
}finally{await b.close()}
