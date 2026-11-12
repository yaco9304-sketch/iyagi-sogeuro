import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {harness,works,openWork,begin,edit,action,recordAction,resumeHidden,saved,collection,textDownload} from './n1-records-audit.mjs';
import {characterWorkFor} from '../dist/character-experience-data.js';
const h=await harness('n2-gildong'),{page,check,origin,out}=h,w=works[1];
const geometry=[];
async function measure(p,tag){const m=await p.evaluate(()=>{const e=document.querySelector('#experience');return {width:innerWidth,height:innerHeight,horizontal:Math.max(document.documentElement.scrollWidth-innerWidth,e.scrollWidth-e.clientWidth),vertical:e.scrollHeight-e.clientHeight,sourcePage:document.querySelector('.palace-source-text[data-source-page]')?.dataset.sourcePage,textareas:e.querySelectorAll('textarea').length};});geometry.push({tag,...m});assert(m.horizontal<=1,tag+' horizontal overflow');return m;}
try{
 await check('meaning-changes-preserve-the-same-draft',async()=>{
  const p=await page();await openWork(p,origin,w);await begin(p,w);await edit(p,w,'N2_내가쓰는말');
  assert.equal(await p.locator('#experience textarea').count(),1);
  await p.locator('[name=character-action][value=g-chance]').check();
  assert.equal(await p.locator('#character-authored').inputValue(),'N2_내가쓰는말');
  assert((await p.locator('[data-character=commit]').innerText()).includes('기회'));
  await p.locator('#character-authored').fill('가'.repeat(101));await p.locator('[name=character-action][value=g-hard]').check();
  assert(await p.locator('[data-character=commit]').isDisabled());assert.equal((await p.locator('#character-authored').inputValue()).length,101);
  await p.locator('#character-authored').fill('');await action(p,w,'cancel');await action(p,w,'edit');assert.equal(await p.locator('#character-authored').inputValue(),'');
  await p.locator('#character-authored').fill('N2_뜻을바꿔도남는초안');await saved(p,'N2_뜻을바꿔도남는초안');
  await action(p,w,'context');await action(p,w,'begin');assert.equal(await p.locator('#character-authored').inputValue(),'N2_뜻을바꿔도남는초안');
  await resumeHidden(p,w,'N2_뜻을바꿔도남는초안');assert.equal(await p.locator('[name=character-action]:checked').inputValue(),'g-hard');
  assert.equal(await p.locator('#character-authored').inputValue(),'N2_뜻을바꿔도남는초안');
  await p.locator('.character-stage img').evaluate(image=>image.decode());
  await measure(p,'composer');await p.screenshot({path:out+'/composer.png'});
  await action(p,w,'commit');await p.locator('.palace-utterance').waitFor();assert((await p.locator('.palace-utterance').innerText()).includes('무슨 말인지 들어 보자'));
  assert((await p.locator('.palace-my-line').innerText()).includes('N2_뜻을바꿔도남는초안'));
  for(const id of ['g-hear','g-quiet']){await p.locator(`[name=character-action][value=${id}]`).check();await action(p,w,'commit');}
  await action(p,w,'original');
  const seen=[],total=Number(await p.locator('.palace-source-text[data-source-pages]').getAttribute('data-source-pages'));
  assert(total>1&&total<=10);
  for(let i=0;i<total;i++){
   assert.equal(await p.locator('.palace-source-text[data-source-page]').getAttribute('data-source-page'),String(i+1));seen.push(await p.locator('.palace-source-text').innerText());
   for(const size of [{width:320,height:740},{width:390,height:844},{width:820,height:1180},{width:1366,height:768}]){await p.setViewportSize(size);await measure(p,`original-${i+1}-${size.width}`);if(size.width===320)await p.screenshot({path:`${out}/original-${i+1}-320.png`});}
   await action(p,w,'next');
  }
  assert.equal(await p.locator('#character-reflection').count(),1);assert(seen.join('').includes('눈물을 흘려 옷을 적셨다'));assert(seen.join('').includes('가엾었다'));
  await p.locator('#character-reflection').fill('N2_원작의말과속마음을읽은생각');await saved(p,'N2_원작의말과속마음을읽은생각');
  await action(p,w,'source-next');assert.equal(await p.locator('#character-reflection').inputValue(),'N2_원작의말과속마음을읽은생각');
  await action(p,w,'reread');await action(p,w,'next');assert.equal(await p.locator('.palace-source-text[data-source-page]').getAttribute('data-source-page'),'2');
  await resumeHidden(p,w,'N2_원작의말과속마음을읽은생각');assert.equal(await p.locator('.palace-source-text[data-source-page]').getAttribute('data-source-page'),'2');
  await action(p,w,'return');assert.equal(await p.locator('#character-reflection').inputValue(),'N2_원작의말과속마음을읽은생각');
  for(const size of [{width:320,height:740},{width:390,height:844},{width:1366,height:768}]){await p.setViewportSize(size);await measure(p,'comparison-'+size.width);}
  await recordAction(p,'finish-activity');const text=await textDownload(p);for(const required of ['N2_뜻을바꿔도남는초안','N2_원작의말과속마음을읽은생각','눈물을 흘려 옷을 적셨다','가엾었다','땅에 엎드려'])assert(text.includes(required));
  const c=await collection(p);assert(c.records.some(r=>r.script.startsWith(characterWorkFor(w.work).version+'#')&&r.status==='finished'));await p.context().close();
  return {oneCommitPerAction:true,draftKeptAcrossMeaningCancelContextReload:true,sourcePages:total,thoughtAndFullSourceExported:true,geometry};
 });
 await check('older-Gildong-record-is-readable-without-migration',async()=>{
  const raw=JSON.parse(await readFile(new URL('../../output/development/n2-gildong-2026-11-07/before/old-records.json',import.meta.url),'utf8'));const record=JSON.parse(raw['iyagi-experience-records-v1']).records[0];const p=await page();await p.goto(origin);await p.evaluate(values=>{for(const[k,v]of Object.entries(values))localStorage.setItem(k,v);},raw);await p.reload();await p.goto(origin+'/#experience-record:'+record.id);await p.locator('article.experience-record[data-record-script=changed]').waitFor();assert.equal(await p.locator('[data-record-action=resume]').count(),0);assert((await p.locator('article.experience-record').innerText()).includes('N2이전기록_내말'));assert((await textDownload(p)).includes('N2이전기록_쓰던말'));assert.equal(await p.evaluate(()=>localStorage.getItem('iyagi-experience-records-v1')),raw['iyagi-experience-records-v1']);await p.context().close();return {injection:'pre-N2 actual record fixture generated before modification',oldTextReadable:true,rawUnchanged:true,noResume:true};
 });
 await check('untouched-example-follows-the-new-meaning',async()=>{
  const p=await page();await openWork(p,origin,w);await begin(p,w);await p.locator('[value=g-name][name=character-action]').check();await action(p,w,'edit');
  const before=await p.locator('#character-authored').inputValue();await p.locator('[value=g-hard][name=character-action]').check();
  const expected=characterWorkFor(w.work).nodes.courtyard.choices.find(c=>c.id==='g-hard').speech;
  assert.notEqual(before,expected);assert.equal(await p.locator('#character-authored').inputValue(),expected);await action(p,w,'commit');
  const item=(await collection(p)).records.at(-1).attempt.state.history.at(-1);assert.equal(item.speech,expected);assert.equal(item.action,'g-hard');assert.equal(item.authored,false);
  assert(!(await p.locator('.palace-my-line').innerText()).includes('내가 쓴 말'));await p.context().close();return {untypedExampleUpdated:true,notClaimedAsStudentWriting:true};
 });
 await check('typed-text-even-equal-to-example-is-kept-as-student-writing',async()=>{
  const p=await page();await openWork(p,origin,w);await begin(p,w);await p.locator('[value=g-name][name=character-action]').check();await action(p,w,'edit');
  const field=p.locator('#character-authored'),original=await field.inputValue();await field.press('End');await field.pressSequentially('가');await field.press('Backspace');assert.equal(await field.inputValue(),original);
  await p.locator('[value=g-hard][name=character-action]').check();assert.equal(await field.inputValue(),original);await resumeHidden(p,w,original);assert.equal(await p.locator('#character-authored').inputValue(),original);await action(p,w,'commit');
  const item=(await collection(p)).records.at(-1).attempt.state.history.at(-1);assert.equal(item.speech,original);assert.equal(item.authored,true);await p.context().close();return {actualInputRetained:true,notInferredFromStringEquality:true};
 });
 await check('naming-and-rebuke-remain-the-first-comparison-focus',async()=>{
  const p=await page();await openWork(p,origin,w);await begin(p,w);for(const id of ['g-name','g-hear','g-quiet']){await p.locator(`[name=character-action][value=${id}]`).check();await action(p,w,'commit');}
  await action(p,w,'original');const first=await p.locator('.palace-source-text').innerText();assert(first.includes('대감')&&first.includes('소인'));assert(!first.includes('아버지의 자식으로'));
  for(let n=0;n<10&&await p.locator('[data-character-page=original]').count();n++)await action(p,w,'next');
  const mine=await p.locator('.palace-comparison').innerText();assert(mine.includes('아버지, 저도 이렇게 부르고 싶었습니다.'));assert(mine.includes('그 호칭은 삼가라'));assert(!mine.includes('오늘은 이만 물러가겠습니다.'));
  assert.equal(await p.locator('.palace-source-text').getAttribute('data-source-page'),'2');await p.context().close();return {importantEarlierExchangeShown:true,notOnlyLastReply:true,originalHonorificsKept:true};
 });
 await check('draft-v2-record-remains-readable-after-final-manuscript',async()=>{
  const raw=JSON.parse(await readFile(new URL('../../output/development/n2-gildong-2026-11-07/before/v2-records.json',import.meta.url),'utf8'));const record=JSON.parse(raw['iyagi-experience-records-v1']).records[0],p=await page();await p.goto(origin);await p.evaluate(values=>{for(const[k,v]of Object.entries(values))localStorage.setItem(k,v);},raw);await p.reload();await p.goto(origin+'/#experience-record:'+record.id);await p.locator('article.experience-record[data-record-script=changed]').waitFor();assert.equal(await p.locator('[data-record-action=resume]').count(),0);assert((await textDownload(p)).includes('N2v2기록_내말'));assert.equal(await p.evaluate(()=>localStorage.getItem('iyagi-experience-records-v1')),raw['iyagi-experience-records-v1']);await p.context().close();return {injection:'actual synthetic v2 record captured before Claude fixes',oldTextRetained:true,noUnsafeReplay:true};
 });
}finally{await h.close();}
