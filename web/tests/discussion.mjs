import { openRoomCreate } from './room-entry-journey.mjs';
import { prepareDiscussion, ownThought } from './reading-steps.mjs';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { episodes } from '../dist/episode-registry.js';
import { historyOf } from '../dist/story-engine.js';
import { replayDiscussion, choiceScene } from '../dist/discussion-engine.js';
const run=process.argv[2], state=join(process.env.TMPDIR||tmpdir(),'iyagi-verify',run);
const origin=`http://127.0.0.1:${(await readFile(join(state,'port'),'utf8')).trim()}`;
const out=join((await readFile(join(state,'out'),'utf8')).trim(),'discussion');await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const proof={run,errors:[],steps:[],requests:[],startedAt:new Date().toISOString()},pages=[];
const click=(p,a)=>p.locator(`[data-action="${a}"]`).first().click();
async function cmd(p,type,extra='') {if(type==='discussion-done')await prepareDiscussion(p);const b=p.locator(`[data-command="${type}"]${extra}`);await b.waitFor({state:'attached'});const d=b.locator('xpath=ancestor::details[1]');if(await d.count()&&!await d.evaluate(e=>e.open))await d.locator('summary').click();if(type==='abort-round')p.once('dialog',dialog=>dialog.accept());await b.click();await p.waitForFunction(()=>!document.body.innerText.includes('전하고 있어요'));}
async function open(i){const c=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});await c.addInitScript(({i})=>{
 const raw=i===3?null:`{ "attempts" : [], "version" : 1, "activeId" : null, "unknown": ${i} }`;
 if(!sessionStorage.getItem('qa-initialized')){if(raw!==null)localStorage.setItem('iyagi-attempts-v1',raw);sessionStorage.setItem('qa-initialized','1');}
 window.qaV1Raw=raw;window.qaWrites=[];window.qaFail=false;
 const set=Storage.prototype.setItem,remove=Storage.prototype.removeItem;
 Storage.prototype.setItem=function(k,v){if(this===localStorage&&k==='iyagi-attempts-v1')window.qaWrites.push(k);if(this===localStorage&&k==='iyagi-discussion-records-v2'&&window.qaFail)throw new DOMException('quota','QuotaExceededError');return set.call(this,k,v);};
 Storage.prototype.removeItem=function(k){if(this===localStorage&&k==='iyagi-attempts-v1')window.qaWrites.push(k);return remove.call(this,k);};
 },{i});const p=await c.newPage();p.on('pageerror',e=>proof.errors.push(e.message));p.on('request',r=>{if(r.method()==='POST'&&r.url().includes('/api/rooms')){const body=r.postDataJSON();proof.requests.push(body);assert(!JSON.stringify(body).includes('PRIVATE-'));}});pages.push(p);return p;}
async function entry(p,episode,code){await p.goto(origin);await p.locator('[data-class-entry]').click();await p.locator('.class-entry-footer a[href="#group"]').click();if(code)await click(p,'entry-join');else await openRoomCreate(p, episode.id);await p.fill('#room-nickname',`학생${pages.indexOf(p)}`);if(code)await p.fill('#room-code',code);await p.locator('#room-entry button[type="submit"]').click();await p.waitForURL('**/#room');await p.locator('.lobby-list').waitFor();}
async function snapshot(p){const session=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('iyagi-room-v1')));return (await (await fetch(`${origin}/api/rooms/${session.code}?protocol=4`,{headers:{Authorization:`Bearer ${session.token}`}})).json()).snapshot;}
async function stage(students,name){await Promise.all(students.map(p=>p.waitForFunction(name=>document.body.innerText&&!document.body.innerText.includes('전하고 있어요')&&document.body.dataset.bgmDiscussion!==undefined,name)));for(const p of students)assert.equal((await snapshot(p)).stage,name);proof.steps.push({stage:name,participants:students.length});console.log('stage',name);}
async function reload(students){await Promise.all(students.map(p=>p.reload()));await Promise.all(students.map(p=>p.locator('#chapter-title').waitFor()));await Promise.all(students.map(p=>p.waitForFunction(()=>!document.body.innerText.includes('방을 불러오고 있어요'))));}
async function readingToChoice(p){while(await p.locator('[data-action="discussion-next"]').count())await click(p,'discussion-next');await p.locator('[name="discussion-choice"]').first().waitFor();}
async function branch(p){while(await p.locator('[data-action="discussion-next"]').count())await click(p,'discussion-next');await cmd(p,'read');}
async function invariants(students){for(const p of students){const v=await p.evaluate(()=>({raw:localStorage.getItem('iyagi-attempts-v1'),expected:window.qaV1Raw,writes:window.qaWrites,records:JSON.parse(localStorage.getItem('iyagi-discussion-records-v2'))?.attempts||[]}));assert.equal(v.raw,v.expected);assert.deepEqual(v.writes,[]);assert(v.records.every(a=>a.discussion.participant===v.records[0].discussion.participant));}}
async function geometry(p,name){const values=[];for(const [width,height] of [[1440,900],[1024,768],[390,844],[360,740]])for(const scale of [1,1.25,2,'contrast']){await p.setViewportSize({width,height});await p.evaluate(s=>{document.documentElement.style.setProperty('--read-scale',s==='contrast'?1:s);if(s==='contrast')document.documentElement.dataset.contrast='contrast';else delete document.documentElement.dataset.contrast;},scale);await p.evaluate(()=>document.fonts.ready);const v=await p.evaluate(()=>{const e=document.querySelector('#experience'),book=document.querySelector('.book-spread');return{width:innerWidth,doc:document.documentElement.scrollWidth,pane:e.clientWidth,scroll:e.scrollWidth,height:e.clientHeight,total:e.scrollHeight,book:book.getBoundingClientRect().width};});assert(v.doc<=width&&v.scroll<=v.pane+1,`${name}/${width}/${scale}: horizontal overflow`);for(const b of await p.locator('#experience button:visible').all()){await b.scrollIntoViewIfNeeded();assert(await b.evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}),`${name}: control covered`);}values.push({width,height,scale,...v});if(scale===1||width===360)await p.screenshot({path:join(out,`${name}-${width}-${scale}.png`)});}proof.steps.push({geometry:name,values});await p.setViewportSize({width:1440,height:900});await p.evaluate(()=>document.documentElement.style.setProperty('--read-scale',1));}
try{
 for(const [book,episode]of episodes.entries()){
  const students=[];for(let i=0;i<4;i++)students.push(await open(i));await entry(students[0],episode);const code=(await snapshot(students[0])).code;for(let i=1;i<4;i++)await entry(students[i],episode,code);
  const host=students[0],role=episode.roles[book?3:0];if(book){await host.locator(`[name="shared-role"][value="${role.id}"]`).check();for(const p of students.slice(1))await p.waitForFunction(name=>document.querySelector('.finish-role')?.textContent.includes(name),role.name);}
  for(const p of students)await cmd(p,'ready');await cmd(host,'start');await stage(students,'first');await reload(students);
  for(const p of students)await readingToChoice(p);await geometry(host,`${episode.id}-first`);
  const scene=choiceScene(episode.id,role.id), choices=scene.choices;
  // Temporary radio survives a different student's submission and polling redraw.
  await host.locator('[name="discussion-choice"]').first().check();await students[1].locator('[name="discussion-choice"]').nth(1).check();await cmd(students[1],'first');await host.waitForTimeout(1800);assert(await host.locator('[name="discussion-choice"]').first().isChecked());
  let s=await snapshot(host);assert(!s.current.firstChoices);assert(!JSON.stringify(s).includes(`"action":"${choices[1].id}"`));
  for(const i of [0,2,3]){await students[i].locator('[name="discussion-choice"]').nth(i%2).check();await cmd(students[i],'first');}
  await Promise.all(students.map(async p=>{await p.locator('.discussion-scene-reread').waitFor();await prepareDiscussion(p);await p.locator('[data-command="discussion-done"]').waitFor();}));await stage(students,'discuss');await reload(students);await geometry(host,`${episode.id}-discuss`);assert.equal(await host.evaluate(()=>document.body.dataset.bgmDiscussion),'true');
  // v2 quota failure keeps new text in memory, with explicit retry after leaving the polling path.
  await host.evaluate(()=>window.qaFail=true);await host.getByRole('button',{name:'도구모음',exact:true}).click();await host.getByText('내 메모',{exact:true}).click();await host.fill('#private-memo','PRIVATE-MEMO-'+episode.id);assert.match(await host.locator('#memo-status').innerText(),/보관하지 못/);await host.keyboard.press('Escape');await host.reload();
  // Reload is intentionally before new input: the failed unsaved value was not promised durable.
  await host.getByRole('button',{name:'도구모음',exact:true}).click();await host.getByText('내 메모',{exact:true}).click();await host.evaluate(()=>window.qaFail=true);await host.fill('#private-memo','PRIVATE-RETRY-'+episode.id);await host.keyboard.press('Escape');await host.locator('.chapter-nav a[href="#records"]').click();await host.waitForURL('**/#records');await host.locator('.record-item').waitFor();await host.locator('[data-action="retry-discussion-save"]').waitFor();await host.evaluate(()=>window.qaFail=false);await click(host,'retry-discussion-save');await host.goto(origin+'/#room');await host.waitForFunction(()=>!document.body.innerText.includes('방을 불러오고 있어요'));
  for(const p of students)await cmd(p,'discussion-done');await cmd(host,'open-final');await Promise.all(students.map(p=>p.locator('[name="discussion-choice"]').first().waitFor()));await stage(students,'final');await reload(students);for(const p of students)assert.equal(await p.locator('[name="discussion-choice"]:checked').count(),0);await geometry(host,`${episode.id}-final`);
  const bounds=await host.locator('.scene-illustration').boundingBox(),paper=await host.locator('.book-spread').boundingBox();
  for(let i=0;i<4;i++){await students[i].locator('[name="discussion-choice"]').nth(book?0:(i+1)%2).check();await cmd(students[i],'final');}
  await Promise.all(students.map(p=>p.locator('.scene-text').waitFor()));await stage(students,'branch');assert.deepEqual(await host.locator('.scene-illustration').boundingBox(),bounds);assert.equal((await host.locator('.book-spread').boundingBox()).width,paper.width);assert(!(await snapshot(host)).current.paths);await reload(students);await geometry(host,`${episode.id}-branch`);
  for(let i=0;i<4;i++){const record=(await snapshot(students[i])).current;assert.deepEqual(record.attempt.actions,replayDiscussion(episode.id,role.id,choices[book?0:(i+1)%2].id).actions);await branch(students[i]);}
  await Promise.all(students.map(p=>p.locator('.discussion-results').waitFor()));await stage(students,'compare');await reload(students);assert.equal(await host.locator('.scene-illustration').count(),0);assert((await host.locator('.book-spread').boundingBox()).width<=800.1);if(book){assert.match(await host.locator('#experience').innerText(),/우리의 선택은 같은 이야기로 이어졌어요/);assert(!/어떤 선택에서/.test(await host.locator('#experience').innerText()));}await geometry(host,`${episode.id}-compare`);
  while(!await host.locator('[data-command="compare-done"]').count()){await cmd(host,'compare-page',`[data-page="${(await snapshot(host)).current.page+1}"]`);}
  for(const p of students)await cmd(p,'compare-done');await cmd(host,'open-wrap');await stage(students,'wrap');await reload(students);await geometry(host,`${episode.id}-wrap`);
  // wrap review never mutates a shared snapshot, then original/private work remains in #room.
  await click(host,'discussion-review');assert.equal(await host.locator('.discussion-results').count(),1);await click(host,'discussion-review');
  for(let i=0;i<4;i++){
   const p=students[i];await click(p,'open-original');await p.locator('.original-columns').waitFor();await ownThought(p);await p.fill('#room-reflection',`PRIVATE-REFLECTION-${episode.id}-${i}`);await p.waitForTimeout(1600);assert.equal(await p.inputValue('#room-reflection'),`PRIVATE-REFLECTION-${episode.id}-${i}`);if(await p.locator('[data-action="reading-reason"]').count())await click(p,'reading-reason');await click(p,'group-finish');await p.locator('.finish-actions').waitFor();assert.equal(new URL(p.url()).hash,'#room');
  }
  await invariants(students);await reload(students);await host.locator('[data-command="next-round"]').waitFor();
  const records=await host.evaluate(()=>JSON.parse(localStorage.getItem('iyagi-discussion-records-v2')).attempts);assert.equal(records.at(-1).stage,'finish');assert.equal(records.at(-1).memo,'PRIVATE-RETRY-'+episode.id);
  await click(host,'read-record');const download=host.waitForEvent('download');await click(host,'download-record');const file=await(await download).path();const exported=await readFile(file,'utf8');assert.match(exported,/첫 선택:/);assert.match(exported,/다시 고른 행동:/);assert.match(exported,/원작 대목 · 현대어로 옮김:/);assert(exported.includes('PRIVATE-REFLECTION-'+episode.id+'-0'));
  await host.goto(origin+'/#room');await host.locator('[data-command="next-round"]').waitFor();await cmd(host,'next-round');await host.locator('.lobby-list').waitFor();assert.notEqual((await snapshot(host)).round,records.at(-1).discussion.round);await invariants(students);
  proof.steps.push({episode:episode.id,contexts:4,role:role.id,fullJourney:true,v1Writes:0,exportVerified:true});await Promise.all(students.map(p=>p.context().close()));
 }
 assert.deepEqual(proof.errors,[]);proof.result='pass';
}catch(e){proof.result='fail';proof.error=e.stack;for(const[i,p]of pages.entries())if(!p.isClosed())await p.screenshot({path:join(out,`failure-${i}.png`)}).catch(()=>{});console.error(e);}finally{proof.finishedAt=new Date().toISOString();await writeFile(join(out,'evidence.json'),JSON.stringify(proof,null,2));await browser.close();}process.exit(proof.result==='pass'?0:1);
