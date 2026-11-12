import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
import {openSoloBook} from './book-selection-journey.mjs';

export const recordKey='iyagi-experience-records-v1';
export const works=[
 {book:'palace-draft-v4',work:'tokki-palace',role:'rabbit',prefix:'palace',title:'토끼전'},
 {book:'honggildong-v3',work:'honggildong-v3',role:'gildong',prefix:'character',title:'홍길동전'},
 {book:'happy-prince-v1',work:'happy-prince-v1',role:'prince-statue',prefix:'character',title:'행복한 왕자'},
 {book:'everlasting-shirt-v1',work:'everlasting-shirt-v1',role:'shirt-changnam',prefix:'character',title:'만년 샤쓰'},
 {book:'emperor-clothes-v1',work:'emperor-clothes-v1',role:'emperor-minister',prefix:'character',title:'벌거벗은 임금님'},
];
export async function harness(name){
 const out=process.env.IYAGI_QA_OUTPUT||`/tmp/iyagi-n1/${name}`;await mkdir(out,{recursive:true});
 const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
 const origin=`http://127.0.0.1:${server.address().port}`,errors=[],results=[];
 async function page(context){const c=context||await browser.newContext({viewport:{width:1366,height:900},reducedMotion:'reduce',acceptDownloads:true});const p=await c.newPage();p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.message));return p;}
 async function check(id,fn){if(process.env.IYAGI_N1_CASES&&!process.env.IYAGI_N1_CASES.split(',').includes(id))return;try{const values=await fn();results.push({id,result:'pass',...values});console.log(id,'pass');}catch(e){results.push({id,result:'fail',error:e.stack});console.error(id,e.message);for(const [i,p]of browser.contexts().flatMap(c=>c.pages()).entries())await p.screenshot({path:`${out}/${id}-${i}.png`,fullPage:true}).catch(()=>{});}}
 async function close(){await writeFile(out+'/evidence.json',JSON.stringify({origin,results,errors,method:'Main-session independent real-UI audit. Normal journeys do not seed storage; fault cases explicitly identify their injected boundary data.'},null,2));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));if(errors.length||results.some(r=>r.result==='fail'))process.exitCode=1;}
 return {out,server,browser,origin,errors,results,page,check,close};
}
export async function click(p,selector){const b=p.locator(selector).first();const d=b.locator('xpath=ancestor::details[1]');if(await d.count()&&!await d.evaluate(e=>e.open))await d.locator('summary').click();await b.click();}
export const action=(p,w,id)=>click(p,`[data-${w.prefix}="${id}"]`);
export const recordAction=(p,id)=>click(p,`[data-record-action="${id}"]`);
export async function openWork(p,origin,w){await p.goto(origin);await p.locator('[data-mode=solo]').click();await openSoloBook(p,w.book);await p.locator(`[name=role][value="${w.role}"]`).check();await p.locator('[data-action=start-solo]').click();await p.locator('[data-palace-page],[data-character-page],[data-experience-entry]').first().waitFor();}
export async function begin(p,w){await action(p,w,w.prefix==='palace'?'opening-next':'begin');}
export async function edit(p,w,text){await (w.prefix==='palace'?p.locator('[name=palace-action][value=protest]'):p.locator(`[name="${w.prefix}-action"]`).first()).check();const selected=await p.locator(`[name="${w.prefix}-action"]:checked`).inputValue();await action(p,w,w.prefix==='palace'?'edit-speech':'edit');await p.locator(`#${w.prefix}-authored`).fill(text);return selected;}
export const collection=p=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),recordKey);
export async function saved(p,text){await p.waitForFunction(({key,text})=>(localStorage.getItem(key)||'').includes(text),{key:recordKey,text});}
export async function resumeHidden(p,w,text){await p.reload();await p.locator('[data-experience-entry=choose]').waitFor();assert(!(await p.locator('#experience').innerText()).includes(text),'previous writing must not appear before resume');assert.equal(await p.locator(`#${w.prefix}-authored, #${w.prefix}-reflection`).count(),0);await recordAction(p,'resume');}
export async function finishStory(p,w){
 let court=0;
 for(let turn=0;turn<55;turn++){
  if(await p.locator(`#${w.prefix}-reflection`).count())return;
  if(w.prefix==='palace'){
   if(await p.locator('[data-palace=enter]').count()){await action(p,w,'enter');continue;}
   if(await p.locator('[data-palace=original]').count()){await action(p,w,'original');continue;}
   if(await p.locator('[data-palace=original-next]').count()){await action(p,w,'original-next');continue;}
   if(await p.locator('[name=palace-action]').count()){const candidate=['claim','persist','escort'][court++];assert(candidate,'finite palace route');await p.locator(`[name=palace-action][value="${candidate}"]`).check();await action(p,w,'commit');continue;}
  }else{
   if(await p.locator('[name=character-action]').count()){await p.locator('[name=character-action]').first().check();await action(p,w,'commit');continue;}
   if(await p.locator('[data-character=original]').count()){await action(p,w,'original');continue;}
   if(await p.locator('[data-character=next]').count()){await action(p,w,'next');continue;}
  }
  throw Error('No expected next UI control at '+p.url());
 }
 throw Error('Story did not reach reflection within finite route');
}
export async function expandRecord(p){for(const d of await p.locator('article.experience-record details').all())if(await d.isVisible()&&!await d.evaluate(e=>e.open))await d.locator(':scope > summary').click();}
export async function textDownload(p){const ready=p.waitForEvent('download');await recordAction(p,'download-text');const d=await ready;const text=await readFile(await d.path(),'utf8');if(process.env.IYAGI_QA_OUTPUT)await writeFile(`${process.env.IYAGI_QA_OUTPUT}/download-${Date.now()}.txt`,text);return text;}

async function run(){const h=await harness('main-audit');const {page,check,origin,out}=h;
try{
 for(const w of works)await check('resume-'+w.role,async()=>{const p=await page();const speech=`검사_${w.role}_내가고친말`,thought=`검사_${w.role}_대목을읽은생각`;await openWork(p,origin,w);assert.equal(await p.locator('[data-experience-entry=choose]').count(),0);await begin(p,w);await edit(p,w,speech);await saved(p,speech);await resumeHidden(p,w,speech);assert.equal(await p.locator(`#${w.prefix}-authored`).inputValue(),speech);await action(p,w,'commit');await finishStory(p,w);await p.locator(`#${w.prefix}-reflection`).fill(thought);await saved(p,thought);await resumeHidden(p,w,thought);assert.equal(await p.locator(`#${w.prefix}-reflection`).inputValue(),thought);await recordAction(p,'finish-activity');await p.locator('[data-character-page=done],[data-palace-page=done]').waitFor();let c=await collection(p);assert(c.records.some(r=>r.status==='finished'&&JSON.stringify(r.responses).includes(thought)));const text=await textDownload(p);assert(text.includes(speech)&&text.includes(thought)&&text.includes(w.title));await recordAction(p,'open-record');await p.locator('article.experience-record').waitFor();await expandRecord(p);await p.reload();await p.locator('article.experience-record').waitFor();await expandRecord(p);assert((await p.locator('article.experience-record').innerText()).includes(thought));assert.equal(await p.locator('[data-record-action=resume]').count(),0);await click(p,'[data-action=records]');await p.locator('.record-item[data-record-kind=experience]').waitFor();await click(p,'[data-action=read-experience-record]');await expandRecord(p);assert((await p.locator('article.experience-record').innerText()).includes(thought));await p.screenshot({path:`${out}/${w.role}-record.png`,fullPage:true});await p.context().close();return {work:w.work,draftRestored:true,reflectionRestored:true,finished:true,exportContainsOwnWriting:true,recordPersistsAfterReload:true,recordReachableFromList:true};});
 for(const w of [works[0],works[1]])await check('draft-editing-'+w.role,async()=>{const p=await page();await openWork(p,origin,w);await begin(p,w);await edit(p,w,'처음쓰던문장을기억한다');const field=p.locator(`#${w.prefix}-authored`);await field.evaluate(e=>{e.focus();e.setSelectionRange(2,5);});await field.pressSequentially('고친');assert.equal(await field.inputValue(),'처음고친장을기억한다');assert(await field.evaluate(e=>e===document.activeElement));const invalid='가'.repeat(101);await field.fill(invalid);await saved(p,invalid);await resumeHidden(p,w,invalid);assert.equal(await p.locator(`#${w.prefix}-authored`).inputValue(),invalid);assert(await p.locator(`[data-${w.prefix}=commit]`).isDisabled());await p.context().close();return {typingKeepsFocus:true,invalidDraftRetainedForCorrection:true};});
 await check('new-start-preserves-previous',async()=>{const w=works[1],p=await page();await openWork(p,origin,w);await begin(p,w);await edit(p,w,'앞선문장_보관확인');await saved(p,'앞선문장_보관확인');const old=(await collection(p)).records.at(-1);await p.reload();await p.locator('[data-experience-entry=choose]').waitFor();await recordAction(p,'start-new');assert(!(await p.locator('#experience').innerText()).includes('앞선문장_보관확인'));await begin(p,w);await edit(p,w,'새로운문장_다른시도');await saved(p,'새로운문장_다른시도');const now=await collection(p);assert(now.records.some(r=>r.id===old.id&&JSON.stringify(r).includes('앞선문장_보관확인')));assert(now.records.some(r=>r.id!==old.id&&JSON.stringify(r).includes('새로운문장_다른시도')));await p.context().close();return {previousRetained:true,newAttempt:true};});
 await check('retry-parent-and-delete-scope',async()=>{const w=works[1],p=await page();await openWork(p,origin,w);await begin(p,w);await edit(p,w,'첫번째말');await action(p,w,'commit');await finishStory(p,w);await p.locator('#character-reflection').fill('앞선시도에남긴생각');await saved(p,'앞선시도에남긴생각');const parent=(await collection(p)).records.at(-1);await action(p,w,'retry');await edit(p,w,'다시해본말');await action(p,w,'commit');await saved(p,'다시해본말');await resumeHidden(p,w,'다시해본말');await finishStory(p,w);await p.locator('#character-reflection').fill('다시해보고남긴생각');await recordAction(p,'finish-activity');const c=await collection(p),child=c.records.find(r=>r.parentId===parent.id);assert(child);assert(c.records.some(r=>r.id===parent.id&&JSON.stringify(r).includes('앞선시도에남긴생각')));await p.goto(origin+'/#experience-record:'+parent.id);await p.locator('article.experience-record').waitFor();await expandRecord(p);assert((await p.locator('article.experience-record').innerText()).includes('앞선시도에남긴생각'));await recordAction(p,'delete-ask');await p.locator('[data-record-confirm]').waitFor();await recordAction(p,'delete-cancel');assert((await collection(p)).records.some(r=>r.id===parent.id));await recordAction(p,'delete-ask');await recordAction(p,'delete-confirm');assert(!(await collection(p)).records.some(r=>r.id===parent.id));const left=(await collection(p)).records.find(r=>r.id===child.id);assert(left);assert.equal(left.parentId,null);assert(JSON.stringify(left).includes('다시해보고남긴생각'));await p.context().close();return {retryRestored:true,parentThoughtRetained:true,cancelKeptRecord:true,onlyChosenRecordDeleted:true,childPreserved:true};});
 await check('blank-reflection-finishes',async()=>{const p=await page(),w=works[3];await openWork(p,origin,w);await begin(p,w);await finishStory(p,w);assert.equal(await p.locator('#character-reflection').inputValue(),'');await recordAction(p,'finish-activity');await p.locator('[data-character-page=done]').waitFor();assert((await collection(p)).records.some(r=>r.status==='finished'));await p.context().close();return {oralParticipationAllowed:true};});
 await check('two-tabs-preserve-distinct-attempts',async()=>{const p=await page(),q=await page(p.context()),w=works[1];await openWork(p,origin,w);await begin(p,w);await edit(p,w,'첫탭의문장');await saved(p,'첫탭의문장');const one=(await collection(p)).records.at(-1).id;await openWork(q,origin,w);await q.locator('[data-experience-entry=choose]').waitFor();await recordAction(q,'start-new');await begin(q,w);await edit(q,w,'두번째탭의문장');await saved(q,'두번째탭의문장');const two=(await collection(q)).records.find(r=>r.id!==one).id;await p.locator('#character-authored').fill('첫탭에서이어서쓴문장');await saved(p,'첫탭에서이어서쓴문장');const both=await collection(p);assert(both.records.some(r=>r.id===one&&JSON.stringify(r).includes('첫탭에서이어서쓴문장')));assert(both.records.some(r=>r.id===two&&JSON.stringify(r).includes('두번째탭의문장')));await p.context().close();return {distinctAttemptsNotOverwritten:true,noLiveSyncClaim:true};});
}finally{await h.close();}}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await run();
