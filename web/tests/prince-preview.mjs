import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
import {createPreviewServer} from '../tools/preview-prince.mjs';
import {createPrincePrototype as createCurrentPrincePrototype,princePrototypeActions,advancePrincePrototype} from '../experiments/prince-three-nights.js';
import {previewEntry} from '../experiments/prince-preview-state.js';
const createPrincePrototype=(id='legacy',parent=null)=>createCurrentPrincePrototype(id,parent,'prince-three-nights-prototype-v3');
const out=new URL(process.env.IYAGI_REVIEW_OUT || '../../output/development/reading-and-three-nights-2026-11-12/verification/',import.meta.url);await mkdir(out,{recursive:true});
const server=createPreviewServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const errors=[],checks=[];let context,p;
function paths(r=createPrincePrototype('walk'),path=[]){
 if(r.state.phase==='reading')return [path];
 return princePrototypeActions(r).filter(a=>!['write','change_target','change_choice'].includes(a)).flatMap(type=>paths(advancePrincePrototype(r,{type,revision:r.state.revision}),[...path,type]));
}
async function nextBeats(){for(let i=0;i<10&&await p.locator('[data-action=next-beat]').count();i++)await p.locator('[data-action=next-beat]').click();}
async function shot(name){await p.screenshot({path:fileURLToPath(new URL(name+'.png',out))});}
async function start(){
 if(context)await context.close();context=await browser.newContext({viewport:{width:1024,height:768},reducedMotion:'reduce'});p=await context.newPage();await p.addInitScript(saved=>{if(localStorage.getItem('iyagi-internal-prince-preview-v1')===null)localStorage.setItem('iyagi-internal-prince-preview-v1',JSON.stringify(saved));},{version:1,revision:0,activeId:'legacy',attempts:[previewEntry(createPrincePrototype())]});p.on('pageerror',e=>errors.push(e.message));await p.goto(origin);await p.locator('#stage[data-phase=n1_context]').waitFor();
}
try{
 const allPaths=paths();assert.equal(allPaths.length,20);
 for(let i=0;i<allPaths.length;i++){
  await start();
  for(const action of allPaths[i]){await nextBeats();await p.locator(`[data-action=${action}]`).click();}
  await p.locator('#stage[data-phase=reading]').waitFor();
  assert.equal(await p.locator('#save-status').textContent(),'');
  checks.push({path:i+1,actions:allPaths[i],reading:true});
 }
 await start();await shot('prince-first-night');
 for(const action of ['request','continue','continue','continue','request','continue','continue','maintain']){await nextBeats();await p.locator(`[data-action=${action}]`).click();}
 const authored='제비야 <script>alert(1)</script> 내 눈의 보석을 청년에게 전해 줄래?';
 await p.locator('#utterance-draft').fill(authored);await p.reload();assert.equal(await p.locator('#utterance-draft').inputValue(),authored);
 for(const action of ['confirm','continue','continue','request','continue','maintain','confirm','continue','continue']){await nextBeats();await p.locator(`[data-action=${action}]`).click();}
 assert.equal(await p.locator('#stage img').count(),0);await shot('prince-blind');
 for(const action of ['ask_city_report','read_original']){await nextBeats();await p.locator(`[data-action=${action}]`).click();}
 for(const [width,height] of [[1024,768],[1366,768],[768,1024],[390,844]]){
  await p.setViewportSize({width,height});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await shot('prince-reading-'+width);await p.locator('[data-action=reflection]').click();
  assert(await p.locator('dialog:modal .source').isVisible());
  await p.locator('#reflection-draft').fill('금빛이 사라진 뒤에도 나는 왕자를 다르게 보았다.');
  await shot('prince-writing-'+width);assert(await p.locator('dialog:modal').evaluate(d=>d.scrollWidth<=d.clientWidth+1));
  await p.keyboard.press('Escape');await p.waitForFunction(()=>document.querySelector('[data-action=reflection]')===document.activeElement);
 }
 await p.setViewportSize({width:1024,height:768});
 await p.locator('[data-action=contents]').click();assert.equal(await p.locator('.contents button').count(),13);await p.locator('[data-action=page-12]').click();
 await p.locator('[data-action=reflection]').click();await p.locator('.evidence input[type=checkbox]').check();
 const revisedReflection='금빛이 사라진 뒤에도 나는 왕자를 다르게 보았다. 제비가 들려준 이야기가 마음에 남는다.';
 await p.locator('#reflection-draft').fill(revisedReflection);await p.keyboard.press('Escape');
 await p.locator('[data-action=reflection]').click();
 assert.equal(await p.locator('#reflection-draft').inputValue(),revisedReflection,'reopening without reload restores the newest reflection');
 assert(await p.locator('.evidence input[type=checkbox]').isChecked(),'reopening restores the selected evidence');
 const finalQuestion=await p.locator('dialog:modal .writing-question').textContent();
 await p.locator('[data-action=writing-previous]').click();
 assert.equal(await p.locator('#reflection-draft').inputValue(),revisedReflection);
 assert.notEqual(await p.locator('dialog:modal .writing-question').textContent(),finalQuestion);
 await p.locator('[data-action=writing-next]').click();
 assert.equal(await p.locator('dialog:modal .writing-question').textContent(),finalQuestion);
 assert.equal(await p.locator('#reflection-draft').inputValue(),revisedReflection);
 assert(await p.locator('.evidence input[type=checkbox]').isChecked(),'source paging preserves the selected evidence');

 await p.keyboard.press('Escape');await p.reload();
 assert.equal(await p.locator('#stage > .reading-layout .source h2').textContent(),'다른 기준의 귀중함');
 await p.locator('[data-action=reflection]').click();assert.equal(await p.locator('#reflection-draft').inputValue(),revisedReflection);assert(await p.locator('.evidence input[type=checkbox]').isChecked());
 await p.locator('[data-action=finish]').click();const old=await p.evaluate(()=>JSON.parse(localStorage.getItem('iyagi-internal-prince-preview-v1')).attempts[0]);
 await p.locator('[data-action=retry-night]').click();assert.equal(await p.locator('#stage').getAttribute('data-phase'),'n2_context');
 assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('iyagi-internal-prince-preview-v1')).attempts[0]),old);
 await p.locator('#records').click();await p.locator('[data-action=record-0]').click();assert(await p.locator('.result').isVisible());await shot('prince-completed');
 checks.push({draftReload:true,sourceReferenceWhileWriting:true,all13PagesReachable:true,rotationPreservesDraft:true,retryKeepsOriginal:true,blindViewHasNoCityImage:true,authoredTextLiteral:true});
 // Storage failure keeps the current scene and recovers on an explicit retry.
 await start();await nextBeats();await p.evaluate(()=>{window.originalSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new DOMException('Full','QuotaExceededError');};});
 await p.locator('[data-action=request]').click();assert.equal(await p.locator('#stage').getAttribute('data-phase'),'n1_context');assert(await p.locator('[data-action=request]').isDisabled());
 await p.evaluate(()=>{Storage.prototype.setItem=window.originalSetItem;});await p.locator('[data-action=retry-save]').click();assert.equal(await p.locator('#stage').getAttribute('data-phase'),'acceptance');
 // Another tab's save must not be overwritten.
 await nextBeats();const second=await context.newPage();await second.goto(origin);await second.locator('#stage[data-phase=acceptance]').waitFor();
 await nextBeats();await p.locator('[data-action=continue]').click();assert.equal(await p.locator('#stage').getAttribute('data-phase'),'delivery_pending');await second.locator('[data-action=continue]').click();assert.match(await second.locator('#save-status').textContent(),/다른 탭/);
 checks.push({saveFailureNoAdvance:true,recovery:true,staleTabBlocked:true});
 // Continue editing while storage is full: recovery must keep the newest text, including deletion.
 await start();
 for(const action of ['request','continue','continue','continue','request','continue','continue','maintain']){await nextBeats();await p.locator(`[data-action=${action}]`).click();}
 await p.evaluate(()=>{window.originalSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new DOMException('Full','QuotaExceededError');};});
 await p.locator('#utterance-draft').fill('첫 초안');
 const latest='제비야, 내 눈의 보석을 청년에게 전해 줄래? 다시 생각해서 쓴 말이야.';
 await p.locator('#utterance-draft').fill(latest);
 await p.evaluate(()=>{Storage.prototype.setItem=window.originalSetItem;});await p.locator('[data-action=retry-save]').click();
 assert.equal(await p.locator('#utterance-draft').inputValue(),latest,'storage recovery must preserve the latest edit');
 await p.locator('#utterance-draft').fill('');await p.reload();
 assert.equal(await p.locator('#utterance-draft').inputValue(),'','an intentionally cleared draft must remain empty');
 checks.push({latestDraftAfterFailedSave:true,emptyDraftReload:true});
 await p.locator('[data-action=change_choice]').click();
 assert.equal(await p.locator('#stage').getAttribute('data-phase'),'withdraw_response','v3 withdraws directly from the writing screen');
 assert.equal(await p.locator('[data-action=withdraw]').count(),0,'no second withdrawal confirmation is needed');
 for(const action of ['continue','continue','finish_request','say_goodbye','read_original']){await nextBeats();await p.locator(`[data-action=${action}]`).click();}
 await p.locator('[data-action=reflection]').click();
 await p.evaluate(()=>{window.originalSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new DOMException('Full','QuotaExceededError');};});
 await p.locator('#reflection-draft').fill('저장하지 못한 첫 생각');
 await p.locator('#reflection-draft').fill('제비의 말에서 망설임을 느꼈다. 다시 쓴 마지막 생각.');
 assert(await p.locator('dialog:modal [data-action=retry-save]').isEnabled(),'recovery must be operable within the modal');
 assert(await p.locator('dialog:modal form[method=dialog] button').isEnabled(),'touch users can still close the dialog');
 await p.evaluate(()=>{Storage.prototype.setItem=window.originalSetItem;});await p.locator('dialog:modal [data-action=retry-save]').click();
 assert.equal(await p.locator('dialog:modal #reflection-draft').inputValue(),'제비의 말에서 망설임을 느꼈다. 다시 쓴 마지막 생각.');
 checks.push({modalSaveRecoveryReachable:true,latestReflectionPreserved:true});
 assert.deepEqual(errors,[]);console.log('Prince archived v3 preview: 20 ending paths, four viewports, authored text/reload, blindness, reading/writing, retry isolation and storage failure/conflict passed.');
}finally{await writeFile(new URL('prince-preview-results.json',out),JSON.stringify({checks,errors},null,2));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
