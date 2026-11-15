import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
import {ExperienceRecords} from '../dist/experience-records.js';
import {CharacterExperience} from '../dist/character-experience.js';
import {TokkiExperience} from '../dist/tokki-experience.js';
import {characterWorkFor} from '../dist/character-experience-data.js';
import {createCharacterAttempt,speakAsCharacter} from '../dist/character-experience-engine.js';
import {createExperience,applyAction,enterCourt} from '../dist/tokki-experience-engine.js';
const cases=[
 {work:'honggildong-v3',role:'gildong',path:['g-name','g-why','g-sorrow','gd-pause'],index:3,change:['gd-leave']},
 {work:'everlasting-shirt-v1',role:'shirt-changnam',path:['s-private','s-wait-alone'],index:1,change:['s-short-truth']},
 {work:'emperor-clothes-v1',role:'emperor-minister',path:['e-detail','e-leave','e-report-praise'],index:2,change:['e-report-seen']},
 {work:'happy-prince-v1',role:'prince-swallow',path:['sw-task','sw-agree','sw-carry-eye','sw-place-eye'],index:3,change:['sw-hold-eye']},
 {work:'palace-draft-v4',role:'rabbit',change:['claim','persist','escort']},
];
function fixture(c){
 const data={};const storage={getItem:k=>data[k]??null,setItem:(k,v)=>data[k]=v};const store=new ExperienceRecords(storage);
 const rabbit=c.role==='rabbit';const ui=rabbit?new TokkiExperience(store):new CharacterExperience(store);
 if(rabbit){let a=enterCourt(applyAction(createExperience(),'protest'));for(const id of ['claim','clarify','search'])a=applyAction(a,id);ui.attempt=a;ui.topic='claim';}
 else{const work=characterWorkFor(c.work,c.role);ui.configure(work);ui.attempt=c.path.reduce((a,id)=>speakAsCharacter(work,a,id),createCharacterAttempt(work));}
 ui.firstReading.entered=true;ui.firstReading.note='처음 생각은 보존한다.';ui.page='finish';ui.persist();assert(store.get(ui.attempt.id),'fixture saved');return {data,id:ui.attempt.id};
}
const out=process.env.IYAGI_QA_OUTPUT;assert(out);await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const result={checks:[],errors:[],scope:'Engine-generated parent records; actual retry controls in local Chrome emulation; no physical-device/student study'};let page;
async function visibleClick(selector){const el=page.locator(selector).filter({visible:true}).first();if(await el.count()){await el.click();return true;}return false;}
async function read(){for(let i=0;i<15;i++){if(await visibleClick('[data-conversation=next]'))continue;if(await visibleClick('[data-conversation=choose]'))return;return;}throw Error('reading loop');}
async function reflection(){for(let i=0;i<18;i++){if(await page.locator('.palace-reflection').count())return;if(await visibleClick('[data-conversation=next]'))continue;if(await visibleClick('[data-character=original], [data-palace=original], [data-character=next], [data-palace=original-next]'))continue;throw Error('reflection blocked');}throw Error('reflection loop');}
try{
 for(const [width,height] of [[1024,768],[1366,768],[390,844]])for(const c of cases){
  const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});page=await context.newPage();page.setDefaultTimeout(10000);page.on('pageerror',e=>result.errors.push(e.message));
  const seed=fixture(c),rabbit=c.role==='rabbit';await page.goto(origin);await page.evaluate(data=>{for(const [k,v] of Object.entries(data))localStorage.setItem(k,v);},seed.data);
  const route=rabbit?'#tokki-experience':`#character-experience:${c.work}/${c.role}`;await page.goto(origin+'/'+route);await page.reload();
  await page.locator('[data-record-action=resume]').click();await page.locator('[data-reflection=resources]').click();
  if(rabbit){await page.locator('dialog:modal .palace-retry > summary').click();await page.locator('[data-palace=retry]').click();}
  else {await page.locator('[data-character=retry-picker]').click();await page.locator(`dialog:modal [data-character=retry][data-retry-index="${c.index}"]`).click();}
  for(const id of c.change){await read();const radio=page.locator(`[name=${rabbit?'palace':'character'}-action][value="${id}"]`);await radio.focus();await page.keyboard.press('Space');await page.locator(`[data-${rabbit?'palace':'character'}=commit]`).click();}
  await reflection();const compare=page.locator('[data-reflection=retry-comparison]');await compare.focus();await page.keyboard.press('Enter');const pair=page.locator('dialog:modal .palace-retry-comparison');
  assert(await pair.locator('[data-retry-context]').isVisible());assert.equal(await pair.locator('[data-retry-next]').count(),2);
  assert.match(await pair.innerText(),/이후의 선택으로 생긴 일은 이 비교에 넣지 않았어요/);
  const text=await pair.innerText();
  for(const detail of await pair.locator('[data-retry-next] details').all()){await detail.locator('summary').focus();await page.keyboard.press('Enter');assert(await detail.locator('ul').isVisible());}
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await page.screenshot({path:`${out}/${c.role}-${width}.png`,fullPage:true});
  await page.keyboard.press('Escape');assert.equal(await page.evaluate(()=>document.activeElement.dataset.reflection),'retry-comparison');
  const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem('iyagi-experience-records-v1')));const parent=stored.records.find(r=>r.id===seed.id);
  assert.equal(parent.ui.firstReading.note,'처음 생각은 보존한다.');assert.equal(parent.status,'retried');
  await page.reload();await page.locator('[data-record-action=resume]').click();await page.locator('[data-reflection=retry-comparison]').click();
  const restored=page.locator('dialog:modal .palace-retry-comparison');assert.equal(await restored.innerText(),text);
  result.checks.push({role:c.role,width,height,commonContext:true,immediateOutcomes:true,keyboard:true,directComparison:true,focusReturned:true,parentNote:true,reload:true});console.log(JSON.stringify(result.checks.at(-1)));await context.close();
 }
 assert.deepEqual(result.errors,[]);result.pass=true;
}catch(e){result.failure=e.stack;process.exitCode=1;if(page)await page.screenshot({path:`${out}/failure.png`,fullPage:true});}
finally{await writeFile(`${out}/results.json`,JSON.stringify(result,null,2));console.log(JSON.stringify({pass:result.pass,count:result.checks.length,failure:result.failure,errors:result.errors}));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
