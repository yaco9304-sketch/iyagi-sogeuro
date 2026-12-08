import { waitForAsyncCondition } from './wait-async-condition.mjs';
import { prepareDiscussion, chooseInterpretation } from './reading-steps.mjs';
import { openRoomCreate, waitRoomEntry, openRoomRecovery } from './room-entry-journey.mjs';
import { openSoloBook } from './book-selection-journey.mjs';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { episodes } from '../dist/episode-registry.js';
const run=process.argv[2];assert(run);
const phase22=process.argv[3]==='phase22';
const state=join(process.env.TMPDIR||tmpdir(),'iyagi-verify',run);
const port=(await readFile(join(state,'port'),'utf8')).trim();assert.notEqual(port,'4173');
const origin=`http://127.0.0.1:${port}`,out=join(resolve(process.env.IYAGI_QA_OUTPUT||(await readFile(join(state,'out'),'utf8')).trim()),'followups');
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const proof={run,origin,checks:[],captures:[],errors:[],posts:[],startedAt:new Date().toISOString()},pages=[];
const click=(p,a)=>p.locator(`[data-action="${a}"]`).first().click();
async function settle(p){await waitForAsyncCondition(p, async()=>!(await import('/room-client.js')).roomClient.busy);}
async function poll(p){await p.evaluate(async()=>{await(await import('/room-client.js')).roomClient.poll();});}
async function snap(p){const s=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('iyagi-room-v1')));const r=await fetch(`${origin}/api/rooms/${s.code}?protocol=4`,{headers:{Authorization:`Bearer ${s.token}`}});assert(r.ok);return(await r.json()).snapshot;}
async function cmd(p,type,extra=''){if(type==='discussion-done'){await p.locator('.discussion-scene-reread').waitFor();await prepareDiscussion(p);}const b=p.locator(`[data-command="${type}"]${extra}`);await b.waitFor({state:'attached'});const d=b.locator('xpath=ancestor::details[1]');if(await d.count()&&!await d.evaluate(e=>e.open))await d.locator('summary').click();await p.waitForFunction(selector=>{const e=document.querySelector(selector);return e&&!e.disabled;},`[data-command="${type}"]${extra}`);await b.click();await settle(p);console.log('command',pages.indexOf(p),type,extra);}
async function shot(p,name){const file=join(out,`${name}.png`);await p.screenshot({path:file});proof.captures.push({file,url:p.url(),tool:'Playwright system Chrome screenshot',sha256:createHash('sha256').update(await readFile(file)).digest('hex'),evidence:join(out,'evidence.json')});}
async function settings(p){await p.getByRole('button',{name:'설정',exact:true}).click();await p.locator('[data-setting-page="reading"]').click();await p.locator('#text-size').fill('125');await p.keyboard.press('Escape');assert.equal(await p.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--read-scale').trim()),'1.25');}
async function tools(p,which){await p.getByRole('button',{name:'활동 기록·도움',exact:true}).click();const s=p.getByText(which,{exact:true});if(!await s.evaluate(e=>e.closest('details').open))await s.click();}
async function open(){const c=await browser.newContext({viewport:{width:360,height:560},reducedMotion:'reduce'});await c.addInitScript(()=>{window.qaFail=false;window.qaRemoveFail=false;const set=Storage.prototype.setItem,remove=Storage.prototype.removeItem;Storage.prototype.setItem=function(k,v){if(this===localStorage&&k==='iyagi-discussion-records-v2'&&window.qaFail)throw new DOMException('quota','QuotaExceededError');return set.call(this,k,v);};Storage.prototype.removeItem=function(k){if(this===sessionStorage&&k.startsWith('iyagi-room')&&window.qaRemoveFail)throw new DOMException('denied','SecurityError');return remove.call(this,k);};});const p=await c.newPage();track(p);await p.goto(origin);await settings(p);return p;}
function track(p){pages.push(p);p.on('pageerror',e=>proof.errors.push(e.stack));p.on('request',r=>{if(r.method()==='POST'&&r.url().includes('/api/rooms'))proof.posts.push({url:r.url(),body:r.postDataJSON()});});}
async function entry(p,episode,code){await p.goto(origin+'/#group');if(code)await click(p,'entry-join');else await openRoomCreate(p, episode.id);await p.fill('#room-nickname',`학생${pages.indexOf(p)}`);if(code)await p.fill('#room-code',code);await p.locator('#room-entry button[type="submit"]').click();await p.locator('.lobby-list').waitFor();}
async function ready(students){for(const p of students)await poll(p);for(const p of students)await cmd(p,'ready');await cmd(students[0],'start');for(const p of students)await poll(p);}
async function choice(p,type,n=0){while(await p.locator('[data-action="discussion-next"]').count())await click(p,'discussion-next');await p.locator('[name="discussion-choice"]').nth(n).check();await cmd(p,type);}
async function branch(students){for(const [i,p] of students.entries()){await choice(p,'first',0);if(i===0){assert.equal(await p.evaluate(()=>document.activeElement.id),'discussion-waiting');assert(await p.locator('#discussion-waiting').evaluate(e=>{const r=e.getBoundingClientRect(),p=document.querySelector('#experience').getBoundingClientRect();return r.top>=p.top-1&&r.bottom<=p.bottom+1&&parseFloat(getComputedStyle(e).outlineWidth)>0;}));}}for(const p of students)await poll(p);assert.match(await students[0].locator('.chapter-eyebrow').first().innerText(),/가상 장면/);for(const p of students)await cmd(p,'discussion-done');await cmd(students[0],'open-final');for(const p of students){await poll(p);assert.match(await p.locator('.chapter-eyebrow').first().innerText(),/가상 장면/);await choice(p,'final',0);}for(const p of students)await poll(p);}
async function read(p){while(await p.locator('[data-action="discussion-next"]').count())await click(p,'discussion-next');await cmd(p,'read');}
async function wrap(students){for(const p of students)await read(p);for(const p of students)await poll(p);const h=students[0];assert.match(await h.locator('.chapter-eyebrow').first().innerText(),/가상 장면/);while(!await h.locator('[data-command="compare-done"]').count())await cmd(h,'compare-page',`[data-page="${(await snap(h)).current.page+1}"]`);for(const p of students){await poll(p);await cmd(p,'compare-done');}await cmd(h,'open-wrap');for(const p of students)await poll(p);}
async function finish(students){for(const p of students){await chooseInterpretation(p);await click(p,'group-finish');await p.locator('.finish-actions').waitFor();}}
async function records(p){return p.evaluate(()=>JSON.parse(localStorage.getItem('iyagi-discussion-records-v2')).attempts);}
async function downloadRefused(p,id){return p.evaluate(id=>{let downloads=0;const original=URL.createObjectURL;URL.createObjectURL=()=>{downloads++;return'blob:forbidden';};try{const b=document.createElement('button');b.dataset.action='download-record';b.dataset.id=id;document.querySelector('#experience').append(b);b.click();b.remove();return downloads;}finally{URL.createObjectURL=original;}},id);}
async function radioFailure(p,index,name){await p.evaluate(()=>window.qaFail=false);if(await p.locator('[data-action="retry-discussion-save"]').count())await click(p,'retry-discussion-save');const r=p.locator('[name="interpretation"]').nth(index);await r.scrollIntoViewIfNeeded();await r.focus();await p.evaluate(()=>{window.qaFail=true;window.qaInput=document.activeElement;const p=document.querySelector('#experience');window.qaBefore={top:document.activeElement.getBoundingClientRect().top,scroll:p.scrollTop};window.qaScrollWrites=[];const descriptor=Object.getOwnPropertyDescriptor(Element.prototype,'scrollTop');Object.defineProperty(p,'scrollTop',{configurable:true,get(){return descriptor.get.call(this);},set(value){const before=descriptor.get.call(this);descriptor.set.call(this,value);window.qaScrollWrites.push({before,after:descriptor.get.call(this),radioTop:window.qaInput.getBoundingClientRect().top});}});});await p.keyboard.press('Space');
 const value=await p.evaluate(()=>{const e=document.activeElement,p=document.querySelector('#experience'),s=document.querySelector('#interpretation-save-status'),r=e.getBoundingClientRect(),b=s?.getBoundingClientRect(),pane=p.getBoundingClientRect();return{same:e===window.qaInput,top:r.top,scroll:p.scrollTop,before:window.qaBefore,visible:r.top>=pane.top-1&&r.bottom<=Math.min(innerHeight,pane.bottom)+1,statusVisible:b&&b.top>=pane.top-1&&b.bottom<=Math.min(innerHeight,pane.bottom)+1,text:s?.textContent,sibling:s?.previousElementSibling===e.closest('label'),scrollWrites:window.qaScrollWrites};});
 assert(value.same&&value.visible&&value.statusVisible&&value.sibling,JSON.stringify(value));assert.match(value.text,/보관하지 못/);
 assert(value.scrollWrites.length>=2, 'position compensation then minimal reveal are both observable');
 assert(Math.abs(value.scrollWrites[0].radioTop-value.before.top)<=1,`radio layout displacement after global-warning compensation: ${JSON.stringify(value)}`);
 const reveal=value.scrollWrites.at(-1);assert(Math.abs(value.top-value.before.top+reveal.after-reveal.before)<=1,`radio displacement excluding intended reveal: ${JSON.stringify(value)}`);
 await p.evaluate(()=>{delete document.querySelector('#experience').scrollTop;});
 await poll(p);assert(await p.evaluate(()=>document.activeElement===window.qaInput));
 await shot(p,name);proof.checks.push({radio:index,...value});
 await p.evaluate(()=>window.qaFail=false);await click(p,'retry-discussion-save');assert.equal(await p.locator('#interpretation-save-status').innerText(),'');}
async function textFailure(p,selector,name){await p.setViewportSize({width:720,height:450});const input=p.locator(selector);await input.focus();await p.evaluate(selector=>{const e=document.querySelector(selector),pane=document.querySelector('#experience');pane.scrollTop+=e.getBoundingClientRect().top-pane.getBoundingClientRect().top-8;window.qaInput=e;window.qaFail=true;},selector);await p.keyboard.type('PRIVATE-INPUT');const before=await input.inputValue();const first=await p.evaluate(selector=>{const e=document.querySelector(selector),s=document.getElementById(e.getAttribute('aria-describedby')),p=document.querySelector('#experience').getBoundingClientRect(),r=s.getBoundingClientRect();return{visible:r.top>=p.top-1&&r.bottom<=Math.min(innerHeight,p.bottom)+1,top:document.querySelector('#experience').scrollTop,caret:e.selectionStart,same:e===window.qaInput,focus:e===document.activeElement};},selector);assert(first.visible&&first.same&&first.focus,JSON.stringify(first));await input.press('ArrowLeft');await p.keyboard.type('한');await p.evaluate(selector=>{const e=document.querySelector(selector);e.dispatchEvent(new CompositionEvent('compositionstart',{bubbles:true,data:'글'}));window.qaCaret=[e.selectionStart,e.selectionEnd];e.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertCompositionText',isComposing:true,data:'글'}));},selector);await poll(p);const last=await p.evaluate(selector=>{const e=document.querySelector(selector);e.dispatchEvent(new CompositionEvent('compositionend',{bubbles:true,data:'글'}));return{same:e===window.qaInput,focus:e===document.activeElement,caret:[e.selectionStart,e.selectionEnd],expected:window.qaCaret,top:document.querySelector('#experience').scrollTop};},selector);assert(last.same&&last.focus);assert.deepEqual(last.caret,last.expected);assert.equal(last.top,first.top);await shot(p,name);proof.checks.push({textFailure:selector,first,last,before});await p.evaluate(()=>window.qaFail=false);await click(p,'retry-discussion-save');await p.setViewportSize({width:360,height:560});}
async function entryFeedback() {
 for(const mode of ['create','join','recover']) {
  const p=await open();await p.locator('[data-class-entry]').click();await p.locator('.class-entry-footer a[href="#group"]').click();await click(p,`entry-${mode}`);
  if(mode==='create')await openRoomCreate(p);
  if(mode!=='recover')await p.fill('#room-nickname','입장시험');
  if(mode!=='create')await p.fill('#room-code','000000');
  if(mode==='recover')await p.fill('#recovery-code','000000');
  let release;const gate=new Promise(done=>release=done);
  const match=url=>url.pathname==='/api/rooms'||/^\/api\/rooms\/\d{6}\/join$/.test(url.pathname);
  await p.route(match,async route=>{await gate;await route.abort();});
  await p.locator('#room-entry button[type="submit"]').click();
  await waitForAsyncCondition(p, async()=>(await import('/room-client.js')).roomClient.busy);
  assert(await p.locator('#room-entry button[type="submit"]').isDisabled());assert.match(await p.locator('#room-entry button[type="submit"]').innerText(),/전하고 있어요/);
  await shot(p,`entry-${mode}-busy`);release();await settle(p);await p.unroute(match);
  assert.match(await p.locator('.room-error[role="status"]').innerText(),/연결/);
  const pending=await p.evaluate(async()=>Boolean((await import('/room-client.js')).roomClient.pending));
  assert.equal(pending,mode!=='recover');assert.equal(await p.locator('[data-action="retry-room"]').count(),mode==='recover'?0:1);
  assert.equal(await p.locator('#room-entry button[type="submit"]').isDisabled(),pending);
  if(mode!=='recover')assert.equal(await p.inputValue('#room-nickname'),'입장시험');
  if(mode!=='create')assert.equal(await p.inputValue('#room-code'),'000000');
  if(mode==='recover')assert.equal(await p.inputValue('#recovery-code'),'000000');
  await shot(p,`entry-${mode}-network-error`);proof.checks.push({entryMode:mode,busyDisabled:true,errorStatus:true,pending,retry:pending,fieldsRetained:true});await p.context().close();
 }
}
// Phase22 reuses the real four-student journey above and stops after the affected UI paths.
async function phase22Check(episode, name, work) {
 try { await work(); proof.checks.push({episode:episode.id,phase22:name,result:'pass'}); }
 catch(error) { console.error(name,error); proof.checks.push({episode:episode.id,phase22:name,result:'fail',error:error.stack}); await shot(pages.at(-4),`${episode.id}-${name}-failure`).catch(()=>{}); }
}
async function focusedPoll(p) {
 await waitForAsyncCondition(p, async()=>!(await import('/room-client.js')).roomClient.polling);
 await poll(p);
}
async function editorState(p) {
 return p.evaluate(()=>({focus:{name:document.activeElement.name,value:document.activeElement.value},checked:[...document.querySelectorAll('[name="interpretation"]:checked')].map(e=>e.value),scroll:{top:document.querySelector('#experience').scrollTop,x:scrollX,y:scrollY},records:JSON.parse(localStorage.getItem('iyagi-discussion-records-v2'))}));
}
async function unchangedEditor(p, before) {
 const after=await editorState(p);
 assert.deepEqual(after,before,'selection, semantic radio focus, scroll and private writing must survive');
}
async function sameStatePoll(p) {
 await p.evaluate(()=>{window.qaRadio=document.activeElement;window.qaChapter=document.querySelector('#chapter-title');});
 const before=await editorState(p); await focusedPoll(p); await focusedPoll(p);
 assert(await p.evaluate(()=>document.activeElement===window.qaRadio&&document.querySelector('#chapter-title')===window.qaChapter),'same-state polls must retain DOM nodes');
 await unchangedEditor(p,before);
}
async function wrapConnection(episode,students) {
 const [host,guest]=students;
 await click(host,'open-original');await click(host,'interpret');
 await tools(host,'내 메모');await host.fill('#private-memo','PRIVATE-WRAP-FOCUS');await host.keyboard.press('Escape');
 await host.locator('details.host-tools > summary').click();
 const radio=host.locator('[name="interpretation"]').first();await radio.check();await radio.focus();
 const before=await editorState(host),guestId=(await snap(guest)).me;
 assert.equal(before.focus.name,'interpretation');assert.match(JSON.stringify(before.records),/PRIVATE-WRAP-FOCUS/);
 await sameStatePoll(host);
 await guest.context().setOffline(true);await host.waitForTimeout(13200);await focusedPoll(host);
 const disconnected=await snap(host);assert.equal(disconnected.players.find(p=>p.id===guestId).connected,false);
 const selector=`[data-command="reclaim-seat"][data-player="${guestId}"]`;
 const offlineCount=await host.locator(selector).count();await unchangedEditor(host,before);
 await shot(host,`${episode.id}-wrap-peer-offline-radio-focus`);
 // Record both edges even against the known baseline so one failure cannot mask the other path.
 await guest.context().setOffline(false);await focusedPoll(guest);await focusedPoll(host);
 assert.equal((await snap(host)).players.find(p=>p.id===guestId).connected,true);
 const onlineCount=await host.locator(selector).count();await unchangedEditor(host,before);await sameStatePoll(host);
 await shot(host,`${episode.id}-wrap-peer-online-radio-focus`);
 proof.checks.push({episode:episode.id,wrapConnection:{guestId,offlineCount,onlineCount,before,after:await editorState(host)}});
 assert.equal(offlineCount,1,'offline student recovery button must appear while host radio remains focused');assert.equal(onlineCount,0,'online student recovery button must disappear while host radio remains focused');
}
async function localForget(episode,students) {
 const [host,guest]=students,code=(await snap(host)).code,guestId=(await snap(guest)).me;
 await click(guest,'open-original');await click(guest,'interpret');await guest.locator('[name="interpretation"]').first().check();
 // Failed submit supplies a real pending command; the exit still must be entirely local.
 await guest.route('**/api/rooms/*/commands',route=>route.abort());await click(guest,'group-finish');await settle(guest);await guest.unroute('**/api/rooms/*/commands');
 assert(await guest.evaluate(async()=>Boolean((await import('/room-client.js')).roomClient.pending)));
 await tools(guest,'내 메모');await guest.evaluate(()=>window.qaFail=true);await guest.fill('#private-memo','PRIVATE-DIRTY-PHASE22');await guest.keyboard.press('Escape');
 const raw=await guest.evaluate(()=>localStorage.getItem('iyagi-discussion-records-v2'));
 await host.context().setOffline(true);await guest.waitForTimeout(13200);await focusedPoll(guest);
 assert.equal((await snap(guest)).players.find(p=>p.host).connected,false);
 const leave=guest.locator('[data-action="leave-room"]');assert(await leave.isEnabled());
 const postsBefore=proof.posts.length;await guest.evaluate(()=>window.qaRemoveFail=true);guest.once('dialog',d=>d.accept());await leave.click();await guest.waitForURL('**/#group');await waitRoomEntry(guest);
 assert.equal(proof.posts.length,postsBefore,'local forget makes zero POST requests');
 const warning=guest.locator('[role="status"]').filter({hasText:'방 연결을 지우지 못'});assert.equal(await warning.count(),1,'deletion warning must occur once');
 const bounds=await warning.evaluate(e=>{const r=e.getBoundingClientRect(),p=document.querySelector('#experience').getBoundingClientRect();return{box:{top:r.top,bottom:r.bottom,left:r.left,right:r.right},pane:{top:p.top,bottom:p.bottom,left:p.left,right:p.right},viewport:{width:innerWidth,height:innerHeight},visible:r.top>=Math.max(0,p.top)-1&&r.bottom<=Math.min(innerHeight,p.bottom)+1&&r.left>=Math.max(0,p.left)-1&&r.right<=Math.min(innerWidth,p.right)+1};});
 assert.match(await guest.locator('.discussion-save-warning').innerText(),/보관하지 못/);assert(await guest.evaluate(()=>Boolean(sessionStorage.getItem('iyagi-room-v1'))));assert.equal(await guest.evaluate(()=>localStorage.getItem('iyagi-discussion-records-v2')),raw);
 assert.deepEqual(await guest.evaluate(async()=>{const r=(await import('/room-client.js')).roomClient;return{session:r.session,pending:r.pending};}),{session:null,pending:null});
 await shot(guest,`${episode.id}-forget-delete-and-memo-failure`);proof.checks.push({episode:episode.id,localForget:{bounds,posts:proof.posts.length-postsBefore,dirtyPersistedBytesUnchanged:true,deletionWarningCount:await warning.count(),readScale:await guest.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--read-scale').trim())}});
 // Continue recovery before asserting geometry, to keep the dirty-write preservation proof available on baseline failures.
 await host.context().setOffline(false);await focusedPoll(host);if((await snap(host)).paused)await cmd(host,'resume');await cmd(host,'reclaim-seat',`[data-player="${guestId}"]`);
 const recovery=await host.locator('.recovery-code strong').innerText();await guest.evaluate(()=>{window.qaRemoveFail=false;window.qaFail=false;});
 await openRoomRecovery(guest);await guest.fill('#room-code',code);await guest.fill('#recovery-code',recovery);await guest.locator('#room-entry button[type="submit"]').click();await guest.waitForURL('**/#room');await focusedPoll(guest);
 assert.equal((await snap(guest)).me,guestId);await tools(guest,'내 메모');assert.equal(await guest.inputValue('#private-memo'),'PRIVATE-DIRTY-PHASE22');await guest.keyboard.press('Escape');assert.equal((await records(guest)).at(-1).memo,'PRIVATE-DIRTY-PHASE22');assert.equal(await guest.locator('.discussion-save-warning').count(),0);
 proof.checks.push({episode:episode.id,dirtyMemoRecovered:true});
 assert(bounds.visible,`deletion warning must fit pane and viewport at 360x560 / 125%: ${JSON.stringify(bounds)}`);
 await guest.reload();await focusedPoll(guest);
 // Normal local forget and normal join preserve the pre-existing form journey.
 await host.context().setOffline(true);await guest.waitForTimeout(13200);await focusedPoll(guest);const normalPosts=proof.posts.length;guest.once('dialog',d=>d.accept());await click(guest,'leave-room');await guest.waitForURL('**/#group');assert.equal(proof.posts.length,normalPosts);assert.equal(await guest.evaluate(()=>sessionStorage.getItem('iyagi-room-v1')),null);assert.equal(await guest.locator('[role="status"]').filter({hasText:'방 연결을 지우지 못'}).count(),0);
 const newcomer=await open();await entry(newcomer,episode);const freshCode=(await snap(newcomer)).code;const joiner=await open();await entry(joiner,episode,freshCode);assert.equal((await snap(joiner)).phase,'lobby');assert.equal((await snap(joiner)).players.length,2);await newcomer.context().close();await joiner.context().close();await host.context().setOffline(false);
 proof.checks.push({episode:episode.id,normalForgetPosts:0,normalJoin:true});
}
try{
 if(process.argv[3]==='phase22-entry')await entryFeedback();
 for(const episode of process.argv[3]==='phase22-entry'?[]:episodes){
  const students=[];for(let i=0;i<4;i++)students.push(await open());let [host,guest,other,last]=students;
  await entry(host,episode);const code=(await snap(host)).code;for(const p of students.slice(1))await entry(p,episode,code);
  await host.getByRole('button',{name:'설정',exact:true}).click();await host.locator('#reading-background').selectOption('contrast');await host.keyboard.press('Escape');
  await ready(students);await tools(host,'내 메모');assert.equal(await host.locator('#private-memo').isDisabled(),true);assert.equal(await host.locator('#private-memo').getAttribute('placeholder'),'첫 선택을 전하면 메모할 수 있어요.');assert.match(await host.locator('#memo-status').innerText(),/첫 선택을 전하면/);await host.keyboard.press('Escape');
  await branch(students);await host.getByRole('button',{name:'설정',exact:true}).click();await host.locator('#reading-background').selectOption('paper');await host.keyboard.press('Escape');await wrap(students);if(phase22){await phase22Check(episode,'wrap-connection',()=>wrapConnection(episode,students));await phase22Check(episode,'local-forget',()=>localForget(episode,students));await Promise.all(students.map(p=>p.context().close()));continue;}await finish(students);await poll(host);const old=(await records(host)).at(-1),oldRaw=await host.evaluate(()=>localStorage.getItem('iyagi-attempts-v1'));await cmd(host,'next-round');await ready(students);await branch(students);
  const current=(await records(host)).at(-1),raw=await host.evaluate(()=>localStorage.getItem('iyagi-discussion-records-v2'));
  let count=0;while(true){await tools(host,'사건 기록');const expected=await host.evaluate(async()=>{const r=(await import('/room-client.js')).roomClient;return(await import('/discussion-ui.js')).discussionReadLimit(r.snapshot);});assert.equal(await host.locator('#tool-history li').count(),expected);count++;await host.keyboard.press('Escape');if(!await host.locator('[data-action="discussion-next"]').count())break;await click(host,'discussion-next');}assert(count>1);
  await host.goto(`${origin}/#record:${current.id}`);await host.locator('#chapter-title').waitFor();assert.match(await host.locator('#chapter-title').innerText(),/다 읽으면/);assert.equal(await host.locator('[data-action="download-record"], [data-action="compare-record"]').count(),0);assert.equal(await downloadRefused(host,current.id),0);
  let release;const gate=new Promise(done=>release=done);await host.route('**/api/rooms/*?protocol=4',async route=>{await gate;await route.continue().catch(error=>{assert.match(error.message,/already handled|Invalid InterceptionId/);proof.checks.push({cancelledDelayedRequest:error.message});});});await host.reload();await host.waitForFunction(()=>document.body.dataset.bgmDiscussion==='false');assert.match(await host.locator('#chapter-title').innerText(),/다 읽으면/);assert.equal(await downloadRefused(host,current.id),0);await shot(host,`${episode.id}-first-snapshot-lock`);release();await waitForAsyncCondition(host, async()=>Boolean((await import('/room-client.js')).roomClient.snapshot));await host.unroute('**/api/rooms/*?protocol=4');await poll(host);
  await host.goto(`${origin}/#record:${old.id}`);await host.locator('[data-action="download-record"]').waitFor();await host.goto(`${origin}/#compare:${old.id}:${current.id}`);await host.locator('#chapter-title').waitFor();assert.equal(await host.locator('.attempt-columns').count(),0);
  await host.goto(origin+'/#records');const eyebrow=await host.locator('.record-item .chapter-eyebrow').innerText();assert.equal(eyebrow,'모둠 토의 · 시도 2 / 2');assert.doesNotMatch(await host.locator('[aria-label="기록 넘기기"]').innerText(),/최근|이전 기록/);
  await host.goto(origin+'/#room');await poll(host);await read(host);await host.goto(`${origin}/#record:${current.id}`);await host.locator('[data-action="download-record"]').waitFor();await host.goto(`${origin}/#compare:${old.id}:${current.id}`);await host.locator('.attempt-columns').waitFor();assert.match(await host.locator('.attempt-columns').innerText(),/시도 1/);assert.match(await host.locator('.attempt-columns').innerText(),/시도 2/);
  await host.goto(origin+'/#room');for(const p of students.slice(1))await read(p);for(const p of students)await poll(p);while(!await host.locator('[data-command="compare-done"]').count())await cmd(host,'compare-page',`[data-page="${(await snap(host)).current.page+1}"]`);for(const p of students){await poll(p);await cmd(p,'compare-done');}await cmd(host,'open-wrap');for(const p of students)await poll(p);
  await click(guest,'open-original');await click(guest,'interpret');await guest.locator('[name="interpretation"]').first().check();await guest.locator('[name="interpretation"]').first().focus();
  await guest.route('**/api/rooms/*?protocol=4',route=>route.abort());await poll(guest);assert.match(await guest.locator('.room-error').innerText(),/연결/);assert.equal(await guest.locator('[data-action="group-finish"]').isDisabled(),true);await guest.unroute('**/api/rooms/*?protocol=4');await poll(guest);assert.equal(await guest.locator('[data-action="group-finish"]').isEnabled(),true);
  await guest.locator('[name="interpretation"]').first().focus();await cmd(host,'pause');await poll(guest);assert.match(await guest.locator('.room-error').innerText(),/잠시 멈췄/);await cmd(host,'resume');await poll(guest);assert.equal(await guest.locator('[name="interpretation"]:checked').count(),1);proof.checks.push({interpretationFocusConnectionErrorVisible:true,interpretationFocusHostPauseVisible:true});
  await click(host,'open-original');await click(host,'interpret');for(const index of [0,1,2])await radioFailure(host,index,`${episode.id}-radio-${index}-failure`);
  await click(host,'think');await textFailure(host,'#room-reflection',`${episode.id}-text-720-failure`);
  // A read branch is now eligible for a private record comparison editor.
  const otherRecords=await records(other);await other.goto(`${origin}/#compare:${otherRecords.at(-1).id}:${otherRecords[0].id}:thought`);await other.locator('#comparison-reflection').waitFor();await textFailure(other,'#comparison-reflection',`${episode.id}-compare-text-720-failure`);await other.goto(origin+'/#room');await poll(other);
  assert.equal(await host.evaluate(()=>localStorage.getItem('iyagi-attempts-v1')),oldRaw);assert.equal(JSON.parse(raw).attempts[0].id,old.id);
  // Real failed command leaves pending while the host goes offline. No extra poll is a prerequisite to local exit.
  await guest.route('**/api/rooms/*/commands',route=>route.abort());await guest.locator('[name="interpretation"]').first().check();await click(guest,'group-finish');await settle(guest);await guest.unroute('**/api/rooms/*/commands');assert(await guest.evaluate(async()=>Boolean((await import('/room-client.js')).roomClient.pending)));
  await tools(guest,'내 메모');await guest.evaluate(()=>window.qaFail=true);await guest.fill('#private-memo','PRIVATE-DIRTY-EXIT');await guest.keyboard.press('Escape');const guestBefore=(await records(guest)).at(-1);const hostContext=host.context();await hostContext.setOffline(true);await guest.waitForTimeout(13100);await poll(guest);await guest.locator('[data-action="leave-room"]').waitFor();assert.equal(await guest.locator('[data-action="leave-room"]').isEnabled(),true);
  const postsBefore=proof.posts.length;guest.once('dialog',d=>{assert.match(d.message(),/방 연결.*자리.*복구코드/);d.dismiss();});await click(guest,'leave-room');assert(await guest.evaluate(()=>sessionStorage.getItem('iyagi-room-v1')));assert.equal(proof.posts.length,postsBefore);
  let releaseRetry;const retryGate=new Promise(resolve=>releaseRetry=resolve);await guest.route('**/api/rooms/*/commands',async route=>{await retryGate;await route.abort();});await click(guest,'retry-room');await waitForAsyncCondition(guest, async()=>(await import('/room-client.js')).roomClient.busy);const busyPosts=proof.posts.length;await guest.evaluate(()=>document.querySelector('[data-action="leave-room"]').click());assert.equal(proof.posts.length,busyPosts);assert(await guest.evaluate(()=>sessionStorage.getItem('iyagi-room-v1')));releaseRetry();await settle(guest);await guest.unroute('**/api/rooms/*/commands');
  const deleteFailure=episode.id===episodes[0].id;const preservedRaw=await guest.evaluate(()=>localStorage.getItem('iyagi-discussion-records-v2'));await guest.evaluate(deny=>window.qaRemoveFail=deny,deleteFailure);guest.once('dialog',d=>d.accept());await click(guest,'leave-room');await waitRoomEntry(guest);assert.equal(proof.posts.length,busyPosts);if(deleteFailure)assert.match(await guest.locator('#experience').innerText(),/방 연결을 지우지 못/);assert.match(await guest.locator('.discussion-save-warning').innerText(),/보관하지 못/);assert.equal(Boolean(await guest.evaluate(()=>sessionStorage.getItem('iyagi-room-v1'))),deleteFailure);assert.equal(await guest.evaluate(()=>localStorage.getItem('iyagi-discussion-records-v2')),preservedRaw);const memory=await guest.evaluate(async()=>{const r=(await import('/room-client.js')).roomClient;return{session:r.session,pending:r.pending};});assert.deepEqual(memory,{session:null,pending:null});
  await shot(guest,`${episode.id}-offline-exit-delete-failure`);
  await hostContext.setOffline(false);await host.reload();await poll(host);await host.waitForTimeout(13100);await poll(host);await cmd(host,'reclaim-seat',`[data-player="${guestBefore.discussion.participant}"]`);const recovery=await host.locator('.recovery-code strong').innerText();await guest.evaluate(()=>{window.qaRemoveFail=false;window.qaFail=false;});await openRoomRecovery(guest);await guest.fill('#room-code',code);await guest.fill('#recovery-code',recovery);await guest.locator('#room-entry button[type="submit"]').click();await guest.waitForURL('**/#room');await poll(guest);assert.equal((await snap(guest)).me,guestBefore.discussion.participant);await tools(guest,'내 메모');assert.equal(await guest.inputValue('#private-memo'),'PRIVATE-DIRTY-EXIT');await guest.keyboard.press('Escape');assert.equal((await records(guest)).at(-1).memo,'PRIVATE-DIRTY-EXIT');
  const responses=await snap(host);assert(!JSON.stringify(responses).includes('PRIVATE-'));for(const p of [host,other,last])assert(!await p.locator('#experience').innerText().then(s=>s.includes('PRIVATE-DIRTY-EXIT')));
  proof.checks.push({episode:episode.id,contexts:4,readPages:count,firstSnapshotLocked:true,oldRecordPreserved:true,downloadHandlerRefused:true,peerCompareRestricted:true,readReleased:true,pendingExitPosts:0,busyBlocked:true,deletionFailure:deleteFailure,deletionWarning:deleteFailure,dirtyMemoRecovered:true,seatRestored:true});
  await last.goto(origin+'/#solo');await openSoloBook(last,episode.id);await click(last,'start-solo');await last.locator('.scene-reading').waitFor();
  while(await last.evaluate(()=>JSON.parse(localStorage.getItem('iyagi-attempts-v1')).attempts.at(-1).stage!=='compare')){
    if(await last.locator('[name="choice"]').count()){await last.locator('[name="choice"]').first().check();await click(last,'confirm');}
    else if(await last.locator('[data-action="program"]').count())await click(last,'program');
    else await click(last,'next');
  }
  await click(last,'open-original');await click(last,'interpret');await last.locator('[name="interpretation"]').first().check();assert.equal(await last.locator('.interpretation-input-status').count(),0);await click(last,'finish');await last.locator('.finish-actions').waitFor();await last.locator('.chapter-nav a[href="#records"]').click();await last.locator('.record-item').waitFor();
  assert.equal(await last.locator('.record-item .chapter-eyebrow').innerText(),'모둠 토의 · 시도 2 / 2');await click(last,'older-record');await click(last,'older-record');assert.equal(await last.locator('.record-item .chapter-eyebrow').innerText(),'이야기 체험 · 시도 1 / 1');proof.checks.push({episode:episode.id,mixedKindNumbering:true,orderUnchanged:true});
  await Promise.all(students.map(p=>p.context().close()));
 }
 assert(!JSON.stringify(proof.posts).includes('PRIVATE-'));assert.deepEqual(proof.errors,[]);assert.equal(proof.checks.filter(c=>c.result==='fail').length,0,JSON.stringify(proof.checks.filter(c=>c.result==='fail')));proof.result='pass';
}catch(e){proof.result='fail';proof.error=e.stack;console.error(e);for(const[i,p]of pages.entries())if(!p.isClosed())await shot(p,`failure-${i}`).catch(()=>{});process.exitCode=1;}finally{proof.finishedAt=new Date().toISOString();await writeFile(join(out,'evidence.json'),JSON.stringify(proof,null,2)+'\n');await writeFile(join(out,'capture-provenance.json'),JSON.stringify(proof.captures,null,2)+'\n');await browser.close();console.log(`${proof.result}: ${out}`);}
