import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {harness,works,openWork,begin,action,recordAction,resumeHidden,saved,collection,textDownload,finishStory,recordKey} from './n1-records-audit.mjs';
const h=await harness('n3-representatives'),{page,check,origin,out}=h;
const geometry=[];
const sample=works.filter(w=>w.role!=='gildong');
const input=w=>`#${w.prefix}-authored`;
const radio=w=>`[name=${w.prefix}-action]`;
const editName=w=>w.prefix==='palace'?'edit-speech':'edit';
const cancelName=w=>w.prefix==='palace'?'cancel-draft':'cancel';
async function measure(p,tag){const g=await p.evaluate(()=>({width:innerWidth,horizontal:Math.max(document.documentElement.scrollWidth-innerWidth,document.querySelector('#experience').scrollWidth-document.querySelector('#experience').clientWidth),height:document.querySelector('#experience').scrollHeight,visibleHeight:document.querySelector('#experience').clientHeight,vertical:document.querySelector('#experience').scrollHeight-document.querySelector('#experience').clientHeight,textareas:document.querySelectorAll('#experience textarea').length}));geometry.push({tag,...g});assert(g.horizontal<=1,tag+' horizontal overflow');}
try{
 for(const w of sample){
  await check('typed-journey-'+w.role,async()=>{
   const p=await page();await openWork(p,origin,w);await begin(p,w);
   const ids=await p.locator(radio(w)).evaluateAll(es=>es.map(e=>e.value));assert(ids.length>=2);
   await p.locator(radio(w)+`[value=${ids[0]}]`).check();await action(p,w,editName(w));
   const field=p.locator(input(w)),draft=`N3_뜻바꿔도남는말_${w.role}`;
   await field.fill(draft);await p.locator(radio(w)+`[value=${ids[1]}]`).check();assert.equal(await field.inputValue(),draft);
   await field.fill('가'.repeat(101));assert(await p.locator(`[data-${w.prefix}=commit]`).isDisabled());
   await field.fill('');await action(p,w,cancelName(w));await action(p,w,editName(w));assert.equal(await field.inputValue(),'');
   await field.fill(draft);await saved(p,draft);await resumeHidden(p,w,draft);assert.equal(await p.locator(input(w)).inputValue(),draft);
   assert.equal(await p.locator(radio(w)+':checked').inputValue(),ids[1]);
   await measure(p,w.role+'-composer');await action(p,w,'commit');
   let c=await collection(p),item=c.records.at(-1).attempt.state.history.at(-1);assert.equal(item.speech,draft);assert.equal(item.action,ids[1]);assert.equal(item.authored,true);
   await finishStory(p,w);assert.equal(await p.locator(`#${w.prefix}-reflection`).count(),1);
   assert((await p.locator('.palace-comparison').innerText()).includes('대답')||(w.role==='rabbit'));
   const thought='N3_같은대목에서다르게느낀생각';await p.locator(`#${w.prefix}-reflection`).fill(thought);await saved(p,thought);
   for(const size of [{width:320,height:740},{width:390,height:844},{width:820,height:1180},{width:1366,height:768}]){await p.setViewportSize(size);await measure(p,w.role+'-comparison-'+size.width);if(size.width===390)await p.screenshot({path:out+'/'+w.role+'-comparison.png',fullPage:true});}
   await action(p,w,'reread');const seen=[];
   for(let n=0;n<8;n++){
    seen.push(await p.locator('.palace-source-text').innerText());for(const size of [{width:320,height:740},{width:390,height:844},{width:820,height:1180},{width:1366,height:768}]){await p.setViewportSize(size);await measure(p,w.role+'-reading-'+n+'-'+size.width);}
    if(w.prefix==='palace'){await action(p,w,'reading-return');break;}
    const current=Number(await p.locator('.palace-source-text').getAttribute('data-source-page')),total=Number(await p.locator('.palace-source-text').getAttribute('data-source-pages'));
    if(current===total){await action(p,w,'return');break;}await action(p,w,'next');
   }
   assert.equal(await p.locator(`#${w.prefix}-reflection`).inputValue(),thought);
   await resumeHidden(p,w,thought);assert.equal(await p.locator(`#${w.prefix}-reflection`).inputValue(),thought);
   await action(p,w,'retry');await finishStory(p,w);await recordAction(p,'finish-activity');
   const text=await textDownload(p);assert(text.includes(draft));assert(text.includes(thought));assert(text.includes('N3_')&&text.includes(w.title));
   assert((await collection(p)).records.some(r=>r.parentId));await p.context().close();return {meaningChangeDraft:true,blankAnd101Blocked:true,resume:true,reRead:true,retry:true,exportRetainsBothAttempts:true,geometry:geometry.filter(g=>g.tag.startsWith(w.role))};
  });
  await check('example-and-input-'+w.role,async()=>{
   const p=await page();await openWork(p,origin,w);await begin(p,w);const ids=await p.locator(radio(w)).evaluateAll(es=>es.map(e=>e.value));
   await p.locator(radio(w)+`[value=${ids[0]}]`).check();await action(p,w,editName(w));const before=await p.locator(input(w)).inputValue();
   await p.locator(radio(w)+`[value=${ids[1]}]`).check();assert.notEqual(await p.locator(input(w)).inputValue(),before);
   await action(p,w,'commit');assert.equal((await collection(p)).records.at(-1).attempt.state.history.at(-1).authored,false);
   await p.context().close();
   const q=await page();await openWork(q,origin,w);await begin(q,w);await q.locator(radio(w)).first().check();await action(q,w,editName(w));const f=q.locator(input(w)),example=await f.inputValue();await f.press('End');await f.pressSequentially('가');await f.press('Backspace');assert.equal(await f.inputValue(),example);
   await q.locator(radio(w)).nth(1).check();assert.equal(await f.inputValue(),example);await action(q,w,'commit');assert.equal((await collection(q)).records.at(-1).attempt.state.history.at(-1).authored,true);
   await finishStory(q,w);await recordAction(q,'finish-activity');assert((await collection(q)).records.some(r=>r.status==='finished'));await q.context().close();return {untypedNotAuthored:true,typedEqualExampleAuthored:true,blankReflectionAllowed:true};
  });
 }
 await check('rabbit-composer-touch-and-source-placement',async()=>{
  const w=works[0],p=await page();await openWork(p,origin,w);await begin(p,w);await action(p,w,'enter');
  await p.locator('[name=palace-action][value=claim]').check();await action(p,w,'edit-speech');
  const touch=[];
  for(const size of [{width:320,height:740},{width:390,height:844},{width:1366,height:768}]){
   await p.setViewportSize(size);await measure(p,'rabbit-composer-touch-'+size.width);
   const styles=await p.locator('.palace-composer .palace-choices label').evaluateAll(es=>es.map(e=>({display:getComputedStyle(e).display,height:e.getBoundingClientRect().height,width:e.getBoundingClientRect().width})));
   assert(styles.length>=3);assert(styles.every(s=>s.display==='flex'&&s.height>=46));touch.push({width:size.width,styles});
   if(size.width===390)await p.screenshot({path:out+'/rabbit-composer-390.png',fullPage:true});
  }
  await action(p,w,'commit');assert.equal(await p.locator('.palace-performance .character-origin').count(),0);assert.equal(await p.locator('.palace-tools .palace-memory .character-origin').count(),1);
  for(const id of ['persist','escort']){await p.locator(`[name=palace-action][value=${id}]`).check();await action(p,w,'commit');}
  await finishStory(p,w);assert.equal(await p.locator('.palace-comparison .character-origin').count(),1);await recordAction(p,'finish-activity');await p.context().close();return {touch,sourceKeptInHistoryAndFinish:true,playNotInterrupted:true};
 });
 await check('old-four-records-readable-and-exportable-without-replay',async()=>{
  const raw=await readFile(new URL('../../output/development/n3-four-readings-2026-11-07/before-records.json',import.meta.url),'utf8');const data=JSON.parse(raw),p=await page();await p.goto(origin);await p.evaluate(({key,raw})=>localStorage.setItem(key,raw),{key:recordKey,raw});await p.reload();
  for(const r of data.records.filter(r=>r.work!=='honggildong-v3')){
   await p.goto(origin+'/#experience-record:'+r.id);await p.locator('article.experience-record[data-record-script=changed]').waitFor();assert.equal(await p.locator('[data-record-action=resume]').count(),0);
   const text=await textDownload(p);for(const mark of ['N3이전기록_내말','N3이전기록_내생각','N3이전기록_쓰던말'])assert(text.includes(mark));
   assert.equal(await p.evaluate(k=>localStorage.getItem(k),recordKey),raw);
  }
  await recordAction(p,'delete-ask');await recordAction(p,'delete-cancel');assert.equal((await collection(p)).records.length,5);await recordAction(p,'delete-ask');await recordAction(p,'delete-confirm');assert.equal((await collection(p)).records.length,4);await p.context().close();return {fourChangedRecords:true,rawUnchangedUntilExplicitDeletion:true,oldDraftsExported:true};
 });
 await check('accessibility-and-missing-image',async()=>{
  const p=await page();const w=sample[2];await p.emulateMedia({forcedColors:'active',reducedMotion:'reduce'});await openWork(p,origin,w);await begin(p,w);await p.setViewportSize({width:320,height:740});await p.evaluate(()=>document.documentElement.style.fontSize='125%');
  const first=p.locator(radio(w)).first();await first.focus();await first.press('Space');assert(await first.isChecked());await action(p,w,editName(w));await measure(p,'forced-colors-125-percent-composer');
  await p.route('**/assets/**/*.webp',route=>route.abort());await p.reload();await recordAction(p,'resume');await p.locator(input(w)).waitFor();assert(await p.locator(input(w)).isVisible());await p.screenshot({path:out+'/high-contrast-320.png',fullPage:true});await action(p,w,'commit');await finishStory(p,w);await recordAction(p,'finish-activity');await p.context().close();return {keyboard:true,forcedColors:true,reducedMotion:true,rootFont125Percent:true,imageNetworkFailureDoesNotBlock:true,nativeIME:'not tested'};
 });
}finally{await writeFile(out+'/geometry.json',JSON.stringify(geometry,null,2));await h.close();}
