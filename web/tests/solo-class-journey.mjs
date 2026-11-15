import assert from 'node:assert/strict';
import {openSoloBook,selectSoloRole} from './book-selection-journey.mjs';

export async function prepareSolo(page,origin,work,role){
 const prince=role==='prince-statue',note='혼자비공개_'+role;
 const click=async selector=>{const b=page.locator(selector).filter({visible:true}).first();if(!await b.count()||!await b.isEnabled())return false;if(!await b.evaluate(el=>{const dialogs=[...document.querySelectorAll('dialog:modal')];return !dialogs.length||dialogs.at(-1).contains(el);}))return false;await b.click();return true;};
 await page.goto(origin+'/#solo');await openSoloBook(page,work);await selectSoloRole(page,role);await page.locator('[data-action=start-solo]').click();
 await page.locator('.palace-sheet, #stage[data-phase]').first().waitFor();
 for(let i=0;!await page.locator('.first-reading-stage, #stage[data-phase=entry_reading]').count();i++){
  assert(i<12,'reach first reading');
  assert(await click('[data-conversation=next], [data-character=begin], [data-palace=opening-next]'),'entry action exists');
 }
 while(await page.locator(prince?'[data-action=entry-next]':'[data-first-reading=next]').count())await page.locator(prince?'[data-action=entry-next]':'[data-first-reading=next]').click();
 await page.locator(prince?'#entry-note':'#first-reading-note').fill(note);await page.locator(prince?'[data-action=entry-start]':'[data-first-reading=start]').click();
 if(prince){
  await page.locator('[data-action=request]').click();await page.locator('[data-action=finish_request]').click();await page.locator('[data-action=say_goodbye]').click();
  while(await page.locator('[data-action=next-beat]').count())await page.locator('[data-action=next-beat]').click();
  await page.locator('[data-action=read_original]').click();
 }else{
  for(let i=0;!await page.locator('.palace-reflection').count();i++){
   assert(i<70,'reach solo reflection');
   if(await click('[data-conversation=next], [data-conversation=choose], [data-palace=enter]'))continue;
   const choice=page.locator('[name=character-action]:visible, [name=palace-action]:visible').first();
   if(await choice.count()){await choice.check();if(await click('[data-character=commit], [data-palace=commit]'))continue;}
   assert(await click('[data-character=original], [data-palace=original], [data-character=next], [data-palace=original-next]'),'story action exists');
  }
 }
 const key=prince?'iyagi-prince-three-nights-v1':'iyagi-experience-records-v1';
 await page.goto(origin);
 const value=await page.evaluate(key=>localStorage.getItem(key),key);assert(value?.includes(note));
 return {key,value,note};
}

export async function checkMemory(page,record,out,role,stage){
 const launch=page.locator('[data-solo-memory]');await launch.focus();await page.keyboard.press('Enter');
 const dialog=page.locator('[data-solo-memory-dialog]');await dialog.waitFor();
 await dialog.locator('select').selectOption('0');
 const content=dialog.locator('[data-solo-memory-content]');
 assert((await content.textContent()).includes(record.note));
 const history=content.locator(':scope > details').first();await history.locator('summary').first().click();
 assert(!(await history.innerText()).includes('아직 선택한 말이나 행동이 없어요.'));
 const thought=content.locator(':scope > details').filter({hasText:record.note}).first();await thought.locator('summary').first().click();
 for(const [width,height] of [[1024,768],[1366,768],[390,844]]){
  await page.setViewportSize({width,height});await page.evaluate(()=>document.documentElement.style.setProperty('--read-scale','1.25'));
  assert(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  if(stage==='discuss')await page.screenshot({path:`${out}/${role}-memory-${width}.png`,fullPage:true});
 }
 await page.keyboard.press('Escape');assert(await launch.evaluate(el=>document.activeElement===el));
 assert.equal(await page.evaluate(key=>localStorage.getItem(key),record.key),record.value,'recall preserves original solo record');
 await page.evaluate(()=>document.documentElement.style.removeProperty('--read-scale'));await page.setViewportSize({width:1366,height:900});
}

export async function checkJudgments(page,definition,first,final,out,suffix){
 const launch=page.locator('[data-discussion-launch]');await launch.click();
 const dialog=page.locator('[data-discussion-dialog]');const labels=definition.work.nodes[definition.work.start].choices;
 assert.deepEqual(await dialog.locator('[data-class-judgments] blockquote').allTextContents(),[first,final].map(id=>labels.find(c=>c.id===id).label));
 if(definition.learningSupport)await dialog.locator(`[name=discussion-thought-change][value=${first===final?'clearer':'changed'}]`).check();
 else assert.equal(await dialog.locator('[name=discussion-thought-change]').count(),0,'legacy edition remains text-only');
 await page.setViewportSize({width:1024,height:768});assert(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
 await page.screenshot({path:`${out}/${definition.role}-judgments-${suffix}.png`,fullPage:true});await page.keyboard.press('Escape');
 assert(await launch.evaluate(el=>document.activeElement===el));await page.setViewportSize({width:1366,height:900});
}
