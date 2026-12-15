import {checkTabRecovery} from './class-tab-recovery-browser.mjs';
import {checkReadingResume} from './class-reading-resume-browser.mjs';
import {prepareSolo,checkMemory,checkJudgments} from './solo-class-journey.mjs';
import {checkTeacherFeedback} from './teacher-feedback-browser.mjs';
import {soloFixture} from './fixtures/solo-thought.mjs';
import assert from 'node:assert/strict';import {mkdir,writeFile,readFile} from 'node:fs/promises';import {chromium} from 'playwright-core';
import {RoomStore} from '../server/room-store.js';import {createServer} from '../server.js';
import {characterMoment} from '../dist/character-experience-engine.js';
import {dialogueDefinitions,dialogueForRole,dialogueNextIds,replayDialogue} from '../dist/dialogue-activity.js';
import {firstSpeechVisibility} from './comparison-reading-visibility.mjs';
const compareViewports=process.env.IYAGI_COMPARE_VIEWPORTS?JSON.parse(process.env.IYAGI_COMPARE_VIEWPORTS):[{width:320,height:740},{width:390,height:844},{width:820,height:1180},{width:1366,height:768}];
assert(Array.isArray(compareViewports)&&compareViewports.length&&compareViewports.every(size=>Number.isInteger(size.width)&&size.width>0&&Number.isInteger(size.height)&&size.height>0),'valid comparison viewport list');
const integration=process.env.IYAGI_SOLO_JOURNEY==='1';
const hasTouch=process.env.IYAGI_TOUCH==='1';
// Optional regression mode: the before-change frontend opens a class; the current frontend then continues it.
const oldFrontendRoot=process.env.IYAGI_OLD_FRONTEND_ROOT;
const oldFrontendFiles=new Map(oldFrontendRoot?await Promise.all(['tokki-experience.js','tokki-court-class.js','representative-readings.js','character-experience-data.js','character-script.js','character-experience.js','dialogue-activity.js'].map(async f=>[f,await readFile(`${oldFrontendRoot}/${f}`)])):[]);
let oldFrontend=false;
const out=process.env.IYAGI_QA_OUTPUT||'/tmp/iyagi-final/n4b';await mkdir(out,{recursive:true});let clockOffset=0;const clock=()=>Date.now()+clockOffset;let store=new RoomStore({clock}),server=createServer({store});await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'}),errors=[],checks=[],geometry=[],requests=[],imeChecks=[];
const paths=(d,h=[])=>replayDialogue(h,undefined,d).state.place==='ended'?[h]:dialogueNextIds(h,d).flatMap(action=>paths(d,[...h,{action}]));
async function page(existingContext){const c=existingContext||await browser.newContext({viewport:{width:1366,height:900},hasTouch,reducedMotion:'reduce',acceptDownloads:true}),p=await c.newPage();if(oldFrontendRoot)await p.route('**/*.js',async route=>{const file=new URL(route.request().url()).pathname.split('/').at(-1);if(oldFrontend&&oldFrontendFiles.has(file))await route.fulfill({contentType:'text/javascript',body:oldFrontendFiles.get(file)});else await route.continue();});if(process.env.IYAGI_DIALOGUE_MODULE_OVERRIDE)await p.route('**/classroom-dialogue.js',async route=>route.fulfill({contentType:'text/javascript',body:await readFile(process.env.IYAGI_DIALOGUE_MODULE_OVERRIDE,'utf8')}));p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(r.url().includes('/api/'))requests.push({url:r.url(),body:r.postData()||''});});return p;}
async function ref(p){await p.evaluate(async()=>{window.__classClient=(await import('/room-client.js')).roomClient;});}
const snap=p=>p.evaluate(()=>window.__classClient.snapshot);
async function poll(p){await p.evaluate(()=>window.__classClient.poll());}
async function setGroupPaused(teacher, student, paused) {
  const command = paused ? 'pause' : 'resume';
  const response = teacher.waitForResponse(r => r.url().endsWith('/commands') && r.request().method() === 'POST');
  await teacher.locator('[data-class-command=' + command + '][data-group="1"]').click();
  assert((await response).ok());
  await poll(student);
  await student.locator('[data-character=commit]' + (paused ? ':disabled' : ':enabled')).waitFor();
}
async function stage(p,value){await ref(p);await poll(p);await p.waitForFunction(v=>window.__classClient.snapshot?.stage===v,value);await p.waitForFunction(()=>!window.__classClient.busy);await p.locator('[data-dialogue-stage="'+value+'"]').waitFor();}
async function action(p,id){await p.locator(`[data-dialogue=${id}]`).click();await p.waitForFunction(()=>!window.__classClient.busy);}
async function readToAction(p,target='[name=character-action]:visible, [data-conversation=choose]:visible') {
  const next=p.locator('[data-conversation=next]:visible'), done=p.locator(target).first();
  for(let n=0;n<40;n++) {
    await next.or(done).first().waitFor();
    if(await done.isVisible()) return;
    await next.click();
  }
  assert.fail('conversation did not reach '+target);
}
async function choose(p,id){const begin=p.locator('[data-character=begin]');if(await begin.isVisible())await begin.click();const radio=`[name=character-action][value="${id}"]`;
 await readToAction(p,radio+':visible');
 await p.locator(radio).check();const reason=p.locator('[name=lens]:visible').first();if(await reason.count())await reason.check();await p.locator('[data-character=commit]').click();await p.waitForFunction(()=>!window.__classClient.busy);}
async function measure(p,tag){await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));const g=await p.evaluate(()=>{const pane=document.querySelector('#experience'),grid=document.querySelector('.palace-compare-grid'),control=document.querySelector('[data-dialogue=compare-done]'),r=control?.getBoundingClientRect(),box=pane.getBoundingClientRect();return{width:innerWidth,height:innerHeight,horizontal:Math.max(document.documentElement.scrollWidth-innerWidth,pane.scrollWidth-pane.clientWidth),vertical:pane.scrollHeight-pane.clientHeight,columns:grid?getComputedStyle(grid).gridTemplateColumns:null,primaryActionInViewport:Boolean(r&&r.top>=Math.max(0,box.top)&&r.bottom<=Math.min(innerHeight,box.bottom)),sourcePage:document.querySelector('.palace-source-text')?.dataset.sourcePage};});geometry.push({tag,...g});assert(g.horizontal<=1,tag+' horizontal overflow');if(process.env.IYAGI_RESPONSIVE==='1'&&g.width>=768)assert(g.primaryActionInViewport,tag+' primary action remains visible');}
async function activate(p, selector) { const button=p.locator(selector);if(hasTouch)await button.tap();else await button.click(); }
async function compareInteraction(p,size,privateText) {
 await activate(p,'[data-comparison-pane=source]');
 const source=p.locator('[data-comparison-panel=source]');
 assert(await source.isVisible(),'read position is measured on the visible source panel');
 const before=await p.locator('.palace-source-text').getAttribute('data-source-page');
 await source.evaluate(el=>el.scrollTop=80);const scroll=await source.evaluate(el=>el.scrollTop);
 for(const pane of ['experience','friends','source']) {
  await activate(p,`[data-comparison-pane=${pane}]`);
  assert(await p.locator(`[data-comparison-panel=${pane}]`).isVisible());
  assert.equal(await p.locator(`[data-comparison-pane=${pane}]`).getAttribute('aria-pressed'),'true');
  if(pane==='friends')assert(!(await p.locator('.dialogue-peer-moments').innerText()).includes(privateText));
 }
 assert.equal(await p.locator('.palace-source-text').getAttribute('data-source-page'),before);
 assert.equal(await source.evaluate(el=>el.scrollTop),scroll,'material switch keeps reading position');
 await p.locator('[data-dialogue=compare-done]').focus();
 assert(await p.locator('[data-dialogue=compare-done]').evaluate(el=>document.activeElement===el));
 // A second text setting retains the whole source; use the same unscrolled viewport as the baseline.
 await p.evaluate(()=>document.documentElement.style.setProperty('--read-scale','1.25'));
 await p.evaluate(()=>document.querySelector('#experience').scrollTop=0);
 await measure(p,'125%-'+size.width+'x'+size.height);
 await p.screenshot({path:out+'/compare-125-'+size.width+'x'+size.height+'.png',fullPage:true});
 await p.evaluate(()=>document.documentElement.style.removeProperty('--read-scale'));
}
async function paperFrame(p, filename) {
 const book = p.locator('.dialogue-class.paper-book');
 const geometry = await book.evaluate(el => {
  const outer = el.getBoundingClientRect(), spread = el.querySelector('.paper-spread').getBoundingClientRect();
  return [outer.x, outer.y, outer.width, outer.height, spread.width, spread.height].map(n => Math.round(n));
 });
 if(filename) await p.screenshot({path:out+'/'+filename+'.png'});
 return geometry;
}
try{
 for(const d of Object.values(dialogueDefinitions).filter(d=>process.env.IYAGI_ACTIVITIES?process.env.IYAGI_ACTIVITIES.split(',').includes(d.activityVersion):dialogueForRole(d.episode,d.role)===d)){
  oldFrontend=Boolean(oldFrontendRoot);
  let teacher=await page();teacher.on('dialog',d=>d.accept());await teacher.goto(origin+'/classroom.html');await teacher.locator(`[name=episode][value="${d.episode}"]`).check();await teacher.locator(`[name=role][value="${d.role}"]`).check();await teacher.fill('#teacher-groups','1');
  if(process.env.IYAGI_ARCHIVED_DIALOGUE==='1'){const response=await fetch(origin+'/api/classes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({episode:d.episode,role:d.role,activityVersion:d.activityVersion,writingVersion:'class-writing-v1',groups:1,requestId:crypto.randomUUID()})});assert.equal(response.status,201);const created=await response.json();await teacher.evaluate(v=>sessionStorage.setItem('iyagi-teacher-class-v1',JSON.stringify({session:{code:v.snapshot.code,token:v.token},pending:null})),created);await teacher.reload();}else{assert((await teacher.locator('[data-lesson-description]').innerText()).includes(d.labels.lesson));await teacher.locator('#teacher-create button[type=submit]').click();}await teacher.locator('.join-code').waitFor();const notice=teacher.locator('#class-stage-notice');assert.equal(await notice.getAttribute('role'),'status');assert.equal(await notice.getAttribute('aria-live'),'polite');const noticeBox=await notice.boundingBox();assert(noticeBox.width<=1&&noticeBox.height<=1,'stage notice is visually hidden');assert((await teacher.locator('#dialogue-teacher-guide').textContent()).includes(d.labels.prompt));assert((await teacher.locator('#dialogue-teacher-guide').textContent()).includes(d.labels.comparePrompt));const code=(await teacher.locator('.join-code').innerText()).trim();assert.equal(store.classrooms[code].activityVersion,d.activityVersion);
  if(oldFrontendRoot){oldFrontend=false;await teacher.reload();await teacher.locator('.join-code').waitFor();assert.equal((await teacher.locator('.join-code').innerText()).trim(),code,'the current teacher frontend recovers the old class');assert.equal(store.classrooms[code].activityVersion,d.activityVersion);}
  const all=paths(d),picked=[all[0],all.at(-1),all[Math.floor(all.length/2)],all[1]],students=[];
  let soloRecord;const initial=picked.map(p=>p[0].action);if(integration||d.roleLearning)initial[1]=all.find(p=>p[0].action!==picked[1][0].action)[0].action;
  for(let i=0;i<4;i++){const p=await page();students.push(p);if(integration&&i===0)soloRecord=await prepareSolo(p,origin,d.episode,d.role);await p.goto(origin);await p.locator('[data-class-entry]').click();await p.fill('#class-code-input',code);await p.locator('#class-code button').click();await p.fill('#class-name','친구'+i);await p.selectOption('#class-group','1');await p.locator('#class-join button').click();await p.locator('[data-dialogue=ready]').waitFor();await ref(p);await p.waitForFunction(()=>Boolean(window.__classClient.snapshot));assert.equal((await snap(p)).sharedRole,d.role);await action(p,'ready');}
  const paper = process.env.IYAGI_CLASS_PAPER === '1';
  const lobbyFrame = paper ? await paperFrame(students[0],d.role+'-lobby') : null;
  await teacher.locator('[data-class-command=start]').click();for(const p of students){await stage(p,'first');await p.locator('[data-character=begin]').click();await readToAction(p);assert(await p.locator('.palace-choices').isVisible(),'first choice is reachable after the visible narration');assert((await p.locator('.palace-choices').innerText()).includes(d.labels.firstSpeaker+'의 대답은 토의 뒤에 나와요.')); }
  if(paper) {
    assert.deepEqual(await paperFrame(students[0],d.role+'-decision'),lobbyFrame);
    assert.equal(await students[0].locator('.paper-spread > .paper-illustration').count(),1);
  }
  if(d.roleLearning){
    const p=students[0];await p.locator('[data-role-preparation]').focus();await p.keyboard.press('Enter');
    await p.locator('[data-role-preparation-dialog] .story-info-trigger').first().click();
    assert((await p.locator('.story-info-dialog:modal').innerText()).includes(d.roleFrame.constraint));
    await p.keyboard.press('Escape');
    await p.keyboard.press('Escape');assert(await p.locator('[data-role-preparation]').evaluate(el=>document.activeElement===el));
    if(process.env.IYAGI_DELAYED_CLOSE==='1'){await p.locator('[data-solo-memory]').click();const dialog=p.locator('[data-solo-memory-dialog]');await dialog.waitFor();await dialog.evaluate(el=>el.dispatchEvent(new Event('close')));await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));assert(await dialog.evaluate(el=>el.open));await p.keyboard.press('Escape');checks.push({activity:d.activityVersion,nativeDelayedClose:true,result:'pass'});}
  }
  if(integration){await checkMemory(students[0],soloRecord,out,d.role,'first');await students[0].reload();await stage(students[0],'first');assert.equal(await students[0].locator('[data-solo-memory]').count(),1);}
  for(let i=0;i<4;i++){await choose(students[i],initial[i]);if(i<3){assert.equal((await snap(students[0])).current.firstChoices,undefined);assert.equal((await snap(students[0])).current.paths,undefined);}}
  for(const p of students)await stage(p,'discuss');
  const sharedChoices=students[0].locator('.dialogue-first-choices li');
  await sharedChoices.nth(3).waitFor();
  assert.equal(await sharedChoices.count(),4);
  if(paper) assert.deepEqual(await paperFrame(students[0],d.role+'-discuss'),lobbyFrame);
  if(integration){await checkMemory(students[0],soloRecord,out,d.role,'discuss');assert(!requests.some(r=>r.body.includes(soloRecord.note)),'recall is never uploaded');assert(!(await students[1].locator('body').textContent()).includes(soloRecord.note));}
  for(const p of students)await action(p,'discussion-done');for(const p of students){await stage(p,'final');assert.equal(await p.locator('[name=character-action]:checked').count(),0);}
  if(paper) assert.deepEqual(await paperFrame(students[0],d.role+'-reselect'),lobbyFrame);
  let a=students[0];const privateText='실제작성_'+d.role;let thought='내느낌_'+d.role;
  await readToAction(a);await a.locator(`[name=character-action][value="${picked[0][0].action}"]`).check();await a.locator('[data-character=edit]').click();if(process.env.IYAGI_EMPTY_SPEECH==='1'){await a.fill('#character-authored','');assert(await a.locator('[data-character=commit]').isDisabled());assert.equal(await a.locator('#character-authored').getAttribute('aria-invalid'),'true');assert((await a.locator('#class-speech-error').innerText()).includes('할 말을 써 주세요.'));}await a.fill('#character-authored',privateText);
  let ime;if(process.env.IYAGI_REAL_IME==='1'){await a.locator('#character-authored').focus();await a.evaluate(()=>{window.classroomEditor=document.querySelector('#character-authored');});ime=await a.context().newCDPSession(a);await ime.send('Input.imeSetComposition',{text:'함',selectionStart:1,selectionEnd:1});}
  await setGroupPaused(teacher, a, true);
  if(ime){assert(await a.evaluate(()=>window.classroomEditor===document.querySelector('#character-authored')&&document.activeElement===window.classroomEditor));await ime.send('Input.insertText',{text:'함'});await a.fill('#character-authored',privateText);}assert.equal(await a.inputValue('#character-authored'),privateText);assert(await a.locator('[data-character=commit]').isDisabled());await setGroupPaused(teacher, a, false);
  if(ime){assert(await a.evaluate(()=>window.classroomEditor===document.querySelector('#character-authored')));imeChecks.push({activity:d.activityVersion,realKoreanComposition:true,stableEditorAndFocusOnPause:true,stableEditorOnResume:true});await ime.detach();}
  for(let i=1;i<4;i++)await choose(students[i],picked[i][0].action);await poll(a);assert.equal(await a.inputValue('#character-authored'),privateText);await a.locator('[data-character=commit]').click();await a.waitForFunction(()=>!window.__classClient.busy);for(const p of students)await stage(p,'branch');
  const visibleOwnLine=a.locator('.conversation-mine:visible');
  assert.equal(await visibleOwnLine.count(),1,'one visible sent line, excluding the closed history dialog');
  assert((await visibleOwnLine.innerText()).includes(privateText));
  for(let i=0;i<4;i++){const p=students[i];for(let n=1;n<picked[i].length;n++)await choose(p,picked[i][n].action);await readToAction(p,'[data-dialogue=read]:visible');assert.equal(await p.locator('[data-original-kind]').count(),0);if(i===0){
    await p.fill('#character-reflection',thought);
    if(store.classrooms[code].reflectionForm){
      assert.equal(await p.locator('[data-writing-submit]').count(),0);
      await p.getByText(/지금 쓴 감상은 이 기기에/).waitFor();
    }
  }
  await action(p,'read');}
  for(const p of students)await stage(p,'compare');assert.equal(await a.locator('#character-reflection').count(),0);assert.equal(await a.locator('.palace-comparison').count(),1);const compared=characterMoment(d.work,replayDialogue(picked[0],(_item,n)=>n===0?privateText:undefined,d),d.work.readings[0].passage);await a.locator('[data-comparison-pane=experience]').click();const shown=await a.locator('.palace-comparison').innerText();await a.locator('[data-comparison-pane=source]').click();assert(shown.includes(compared.speech)&&shown.includes(compared.response));assert.equal(await a.locator('.dialogue-peer-moments').count(),1);
  const shared = a.locator('[data-class-fork]');
  assert.equal(await shared.count(), 1);
  const shownReplies = await shared.locator('blockquote').allTextContents();
  const pathSteps = (await snap(a)).current.paths.map(path => path.steps);
  assert(pathSteps.some(steps => steps.some(mine => shownReplies.every(reply =>
    pathSteps.some(other => other.some(turn => turn.node === mine.node && reply.endsWith(turn.response)))))));
  if (shownReplies.length === 1) assert(pathSteps.every(steps => shownReplies[0].endsWith(steps[0].response)));
  else assert.equal(shownReplies.length, 2);

  if(d.work.readings[0].context){const note=a.locator('.palace-source-lead');assert.equal(await note.count(),1,'one labelled production context at the actual comparison page');assert((await note.innerText()).includes('안내'));}
  if(paper) {
    assert.deepEqual(await paperFrame(a,d.role+'-compare'),lobbyFrame);
    checks.push({activity:d.activityVersion,stablePaperBook:true,result:'pass'});
  }
  for(const size of compareViewports){await a.setViewportSize(size);if(process.env.IYAGI_COMPARE_VIEWPORTS)await a.evaluate(()=>document.querySelector('#experience').scrollTop=0);await measure(a,d.role+'-compare-'+size.width+'x'+size.height);if(size.width===390||process.env.IYAGI_COMPARE_VIEWPORTS)await a.screenshot({path:out+'/'+d.role+'-compare-'+size.width+(process.env.IYAGI_COMPARE_VIEWPORTS?'x'+size.height:'')+'.png',fullPage:true});if(process.env.IYAGI_RESPONSIVE==='1'){await compareInteraction(a,size,privateText);}if(hasTouch){await a.locator('[data-comparison-pane=source]').tap();const next=a.locator('.palace-compare-grid [data-character=source-next]'),back=a.locator('.palace-compare-grid [data-character=source-prev]'),before=await a.locator('.palace-source-text').getAttribute('data-source-page');if(await next.count()){if(await next.isEnabled()){await next.tap();await back.tap();}else if(await back.isEnabled()){assert(await next.isDisabled(),'last source page has no next page');await back.tap();await next.tap();}else{assert(await next.isDisabled());assert(await back.isDisabled());}assert.equal(await a.locator('.palace-source-text').getAttribute('data-source-page'),before);}}}
  // The 2026-11-09 reading editions: the optional later passage in a new class is the new reading, on the page it compares from.
  {const later={'tokki-court-dialogue-v3':{topic:2,page:'요술인 줄 몰랐더냐',before:'두 동강'},'prince-dialogue-v2':{topic:2,page:'더는 쓸모가 없군',before:'금이 자기들을 행복하게'}}[d.previousActivityVersion || d.activityVersion];if(later){await a.setViewportSize({width:1180,height:820});await a.locator('.character-extra-readings > summary').click();await a.locator(`[data-character=topic][data-topic="${later.topic}"]`).click();await a.locator('[data-comparison-pane=source]').click();let text=await a.locator('[data-comparison-panel=source]').innerText();assert(text.includes(later.page),'compares from the new page');assert.equal(text.includes('안내 · 중간의 일부 내용은 생략했어요.'),(d.previousActivityVersion || d.activityVersion)==='prince-dialogue-v2','only the prince excerpt names its gap');assert.equal(await a.locator('.character-extra-readings').evaluate(e=>e.open),false,'choosing a passage folds the list');checks.push({activity:d.activityVersion,comparePage:text.slice(0,400)});for(const size of [{width:820,height:1180},{width:1366,height:768},{width:1180,height:820}]){await a.setViewportSize(size);await a.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));await a.evaluate(()=>{for(const selector of ['#experience','.dialogue-class .paper-copy','[data-comparison-panel=source]']){const pane=document.querySelector(selector);if(pane)pane.scrollTop=0;}});const seen=await firstSpeechVisibility(a);geometry.push({tag:d.role+'-later-opens-on-speech',...size,...seen});assert(seen.whole||seen.lines>=2,d.role+' later reading '+size.width+'x'+size.height+': only '+seen.lines+' line(s) of the first speech show');await a.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));await a.waitForTimeout(400);await a.screenshot({path:out+'/'+d.role+'-later-reading-'+size.width+'x'+size.height+'.png'});}await a.locator('[data-comparison-panel=source] [data-character=source-prev]').click();text=await a.locator('[data-comparison-panel=source]').innerText();assert(text.includes(later.before),'earlier page of the same reading');await a.locator('[data-character=topic][data-topic="0"]').click();}}
  const restart=async()=>{
    const snapshot=JSON.parse(JSON.stringify({version:3,rooms:store.rooms,classrooms:store.classrooms}));
    const port=server.address().port;server.closeAllConnections();await new Promise(r=>server.close(r));
    clockOffset+=25*60*60*1000;store=new RoomStore({snapshot,clock});store.sweep();
    server=createServer({store});await new Promise(r=>server.listen(port,'127.0.0.1',r));
  };
  if(process.env.IYAGI_OVERNIGHT==='1')checks.push(await checkReadingResume({teacher,students,definition:d,out,restart}));
  if(process.env.IYAGI_CLOSED_TABS==='1'){teacher=await checkTabRecovery({teacher,students,definition:d,out,restart,page,origin,checks});a=students[0];}
  for(const p of students)await action(p,'compare-done');
  let sourceEvidence='';
  for(const p of students){
    await stage(p,'wrap');
    const mark=p.locator('[data-character=evidence-mark]');
    if(await mark.count()){
      await mark.click();
      const quote=p.locator('[data-class-source-mark]').first();
      if(p===a)sourceEvidence=(await quote.innerText()).trim();
      await quote.click();
      await p.locator('#evidence-meaning').fill('이 말에서 상대의 처지를 생각하고 있다는 것을 알 수 있어요.');
      if(p!==a)await p.locator('#character-reflection').fill('고른 행동에 따라 이야기가 어떻게 달라졌는지 생각했어요.');
    }
  }
  assert.equal(await a.inputValue('#character-reflection'),thought);
  {assert.equal(await a.locator('.dialogue-peer-return').count(),1);await a.locator('[data-comparison-pane=friends]').click();await a.locator('.dialogue-peer-return > summary').click();await a.locator('.dialogue-peer-moment > summary').first().click();assert(!(await a.locator('.dialogue-peer-moments').innerText()).includes(privateText));await poll(a);assert.equal(await a.inputValue('#character-reflection'),thought);await a.screenshot({path:out+'/'+d.role+'-peer-wrap-proposal.png',fullPage:true});}

  if(process.env.IYAGI_RESPONSIVE==='1'){
    await a.locator('#character-reflection').focus();await a.locator('#character-reflection').evaluate(el=>el.setSelectionRange(1,3));
    for(const size of [...compareViewports,{width:820,height:480}]){await a.setViewportSize(size);assert.equal(await a.inputValue('#character-reflection'),thought);assert.deepEqual(await a.locator('#character-reflection').evaluate(el=>[el.selectionStart,el.selectionEnd]),[1,3]);assert(await a.locator('#character-reflection').evaluate(el=>document.activeElement===el));if(size.height===480){await a.evaluate(()=>new Promise(requestAnimationFrame));assert(await a.locator('#character-reflection').evaluate(el=>{const r=el.getBoundingClientRect(),p=document.querySelector('#experience').getBoundingClientRect();return r.top>=p.top&&r.bottom<=Math.min(innerHeight,p.bottom);}), 'focused writing remains in the shortened reading viewport');}}
    if(process.env.IYAGI_WRAP_200==='1'){await a.locator('#character-reflection').focus();await a.evaluate(()=>{window.wrapEditor=document.querySelector('#character-reflection');window.wrapEditor.setSelectionRange(1,3);});for(const size of compareViewports)for(const scale of[1,2]){await a.setViewportSize(size);await a.evaluate(n=>document.documentElement.style.setProperty('--read-scale',n),scale);assert.equal(await a.inputValue('#character-reflection'),thought);assert(await a.evaluate(()=>document.querySelector('#character-reflection')===window.wrapEditor));await a.locator('[data-dialogue=done]').scrollIntoViewIfNeeded();assert(await a.locator('[data-dialogue=done]').evaluate(el=>{const b=el.getBoundingClientRect();return el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));}));assert(await a.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(await a.locator('#character-reflection').evaluate(el=>[el.selectionStart,el.selectionEnd]),[1,3]);geometry.push({tag:d.role+'-wrap-input',...size,scale,stableEditor:true,finishReachable:true});}await a.evaluate(()=>document.documentElement.style.setProperty('--read-scale',1));}
    await a.setViewportSize({width:820,height:1180});
    await activate(a,'[data-comparison-pane=source]');const sourcePage=await a.locator('.palace-source-text').getAttribute('data-source-page');
    await activate(a,'[data-comparison-pane=experience]');await activate(a,'[data-comparison-pane=source]');
    assert.equal(await a.locator('.palace-source-text').getAttribute('data-source-page'),sourcePage);assert.equal(await a.inputValue('#character-reflection'),thought);
  }
  if(process.env.IYAGI_RETURN_CURSOR==='1'){await a.setViewportSize({width:1024,height:768});await a.locator('#character-reflection').focus();await a.locator('#character-reflection').evaluate(el=>el.setSelectionRange(1,3));await a.locator('[data-comparison-pane=source]').click();await a.locator('[data-character=reread]').click();await a.locator('[data-character=return]').click();await a.locator('#character-reflection').waitFor();await a.waitForFunction(()=>document.activeElement?.id==='character-reflection');assert.equal(await a.inputValue('#character-reflection'),thought);assert.deepEqual(await a.locator('#character-reflection').evaluate(el=>[el.selectionStart,el.selectionEnd]),[1,3]);checks.push({activity:d.activityVersion,originalReturnCursor:true,result:'pass'});await a.setViewportSize({width:1366,height:900});}
  let discussionReason='';
  if(d.roleLearning){
    assert(sourceEvidence,'an original line was marked before writing');
    for(const [i,change] of [[0,'clearer'],[1,'changed']]){
      const p=students[i];await p.locator('[data-discussion-launch]').click();
      assert.deepEqual(await p.locator('[data-class-judgments] blockquote').allTextContents(),[initial[i],picked[i][0].action].map(id=>d.work.nodes[d.work.start].choices.find(c=>c.id===id).label));
      await p.locator(`[name=discussion-thought-change][value=${change}]`).check();
      const reason=`토의근거_${d.role}_${i}: 친구는 인물의 제약을 이야기했고 나는 ${i?'다르게 골랐다':'처음 판단을 유지했다'}.`;
      if(i===0)discussionReason=reason;
      await p.locator('#discussion-reason').fill(reason);await poll(p);assert.equal(await p.inputValue('#discussion-reason'),reason);
      assert(!requests.some(r=>r.body.includes(reason)),'private reason is only a local draft');
      for(const size of [{width:1024,height:768},{width:1366,height:768},{width:390,height:844}]){
        await p.setViewportSize(size);assert.equal(await p.inputValue('#discussion-reason'),reason);
        const modal=p.locator('[data-discussion-dialog]');assert(await modal.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
        if(i===0)await p.screenshot({path:out+'/'+d.role+'-reason-'+size.width+'.png'});
      }
      await p.keyboard.press('Escape');assert(await p.locator('[data-discussion-launch]').evaluate(el=>document.activeElement===el));
      await p.reload();await stage(p,'wrap');await p.locator('[data-discussion-launch]').click();assert.equal(await p.inputValue('#discussion-reason'),reason);
      await p.keyboard.press('Escape');await p.setViewportSize({width:1366,height:900});
    }
    await a.locator('[data-character=reading-support]').click();assert((await a.locator('[data-reading-mark-status]').innerText()).includes(sourceEvidence));await a.keyboard.press('Escape');
  }
  if(integration){
    await checkJudgments(students[0],d,initial[0],picked[0][0].action,out,'maintained');
    await checkJudgments(students[1],d,initial[1],picked[1][0].action,out,'changed');
  }
  if(process.env.IYAGI_SOLO_IMPORT==='1'||integration){
    const note='혼자비공개_'+d.role,fixture=integration?soloRecord:soloFixture(d.episode,d.role,note);
    if(!integration)await a.evaluate(f=>localStorage.setItem(f.key,f.value),fixture);
    const launch=a.locator('[data-solo-thought-for="character-reflection"]');
    await launch.click();await a.locator('#solo-thought-select').selectOption('0');
    assert.equal(await a.inputValue('#solo-thought-text'),note);
    assert(!requests.some(r=>r.body.includes(note)),'opening the picker never uploads personal writing');
    await a.keyboard.press('Escape');assert.equal(await a.inputValue('#character-reflection'),thought);
    await launch.click();await a.locator('#solo-thought-select').selectOption('0');
    await a.locator('[name=myWriting]').check();
    await a.locator('#solo-thought-text').fill('x'.repeat(1001));
    await a.getByRole('button',{name:'쓰던 글 뒤에 가져오기',exact:true}).click();
    assert.match(await a.locator('.solo-thought-dialog [role=alert]').innerText(),/쓰던 글은 그대로/);
    await a.locator('#solo-thought-text').fill(note);
    await a.screenshot({path:out+'/'+d.role+'-solo-import.png',fullPage:true});
    await a.getByRole('button',{name:'쓰던 글 뒤에 가져오기',exact:true}).click();
    thought=await a.inputValue('#character-reflection');assert(thought.includes(note)&&thought.includes('내느낌_'+d.role));
    assert.equal(await a.evaluate(f=>localStorage.getItem(f.key),fixture),fixture.value,'source record is unchanged');
    assert(!requests.some(r=>r.body.includes(note)),'copy to draft is not submission');
    await poll(a);assert.equal(await a.inputValue('#character-reflection'),thought);
  }
  await a.reload();await ref(a);await stage(a,'wrap');assert.equal(await a.inputValue('#character-reflection'),thought);for(const p of students)await action(p,'done');
  const studentRoomURL=a.url();
  await a.locator('a[href="#records"]').first().click();const classRecord=a.locator('.record-item[data-record-kind=experience]').filter({hasText:'함께 읽는 수업'}).first();
  if(integration){await classRecord.waitFor();await classRecord.locator('[data-action=read-experience-record]').click();}else{await a.locator('.record-item[data-record-kind=experience]').first().waitFor();await a.locator('[data-action=read-experience-record]').first().click();}await a.locator('article.experience-record').waitFor();assert.equal(await a.locator('[data-record-action=resume]').count(),0);
  const ready=a.waitForEvent('download');await a.locator('[data-record-action=download-text]').click();const txt=await readFile(await(await ready).path(),'utf8');assert(txt.includes(privateText)&&txt.includes(thought));if(d.roleLearning)assert(txt.includes(discussionReason)&&txt.includes(sourceEvidence),'local TXT retains reason and original evidence');await writeFile(out+'/'+d.role+'-record.txt',txt);
  await teacher.locator('#writing-load').click();await teacher.locator('#writing-content details').first().waitFor();await teacher.locator('#writing-content details > summary').first().click();assert((await teacher.locator('#writing-content').innerText()).includes(privateText));assert((await teacher.locator('#writing-content').textContent()).includes(thought));const teacherDownload=teacher.waitForEvent('download');await teacher.locator('#writing-download').click();const submitted=JSON.parse(await readFile(await(await teacherDownload).path(),'utf8'));assert(submitted.records.some(r=>r.speeches.some(x=>x.text===privateText)&&r.reflections.some(x=>x.text===thought)));if(d.roleLearning){assert(submitted.records.some(r=>r.reflections.some(v=>v.discussionReason===discussionReason&&v.mark?.text===sourceEvidence)),JSON.stringify({discussionReason,sourceEvidence,submitted:submitted.records.map(r=>r.reflections)}));assert((await teacher.locator('#writing-content').textContent()).includes(discussionReason));}await writeFile(out+'/'+d.role+'-teacher-collection.json',JSON.stringify(submitted,null,2));
  if(process.env.IYAGI_TEACHER_FEEDBACK==='1') await checkTeacherFeedback({teacher,student:a,peer:students[1],store,code,roomURL:studentRoomURL,out,role:d.role});
  await teacher.locator('#class-ending > summary').click();await teacher.locator('#class-ending [data-class-command=close]').click();await teacher.locator('#class-forget').waitFor();assert.equal(store.classrooms[code].closed,true);await teacher.locator('#writing-load').click();await teacher.locator('#writing-delete').waitFor();await teacher.locator('#writing-delete').click();await teacher.getByText('서버 수집 글을 지웠습니다.',{exact:true}).waitFor();assert.equal(Object.keys(store.classrooms[code].writings).length,0);if(process.env.IYAGI_TEACHER_FEEDBACK==='1')assert.equal(Object.keys(store.classrooms[code].feedback).length,0);
  assert(!requests.some(r=>!r.url.endsWith('/writing')&&(r.body.includes(privateText)||r.body.includes(thought))));assert.equal(store.classrooms[code].writingDeleted,true);assert(!JSON.stringify(store.rooms).includes(privateText));
  checks.push({activity:d.activityVersion,role:d.role,result:'pass',firstPrivacy:true,individualPaths:picked.map(p=>p.length),realWritingLocal:true,pauseResume:true,sharedComparison:true,refreshReflection:true,recordExport:true,teacherReadExportDelete:true,teacherFeedback:process.env.IYAGI_TEACHER_FEEDBACK==='1',soloImport:process.env.IYAGI_SOLO_IMPORT==='1'||integration,roleLearning:Boolean(d.roleLearning),sourceAndDiscussionReason:Boolean(discussionReason&&sourceEvidence),actualSoloJourney:integration,maintainedAndChanged:integration||Boolean(d.roleLearning)});console.log(d.activityVersion,'pass');for(const p of [...students,teacher])await p.context().close();
 }
 assert.deepEqual(errors,[]);
}catch(e){checks.push({result:'fail',error:e.stack});for(const [i,p]of browser.contexts().flatMap(c=>c.pages()).entries())await p.screenshot({path:out+'/failure-'+i+'.png',fullPage:true}).catch(()=>{});throw e;
}finally{if(!checks.length){checks.push({result:'fail',error:'No selected classroom definitions executed'});process.exitCode=1;}await writeFile(out+'/evidence.json',JSON.stringify({candidateModuleOverride:process.env.IYAGI_DIALOGUE_MODULE_OVERRIDE||null,origin,checks,errors,geometry,imeChecks,hasTouch,compareViewports,requestCount:requests.length,privateTextOutsideWritingEndpoint:requests.some(r=>!r.url.endsWith('/writing')&&/실제작성_|내느낌_/.test(r.body)),teacherCollectionVerified:checks.some(c=>c.teacherReadExportDelete===true)&&!checks.some(c=>c.result==='fail'),scope:(process.env.IYAGI_ARCHIVED_DIALOGUE==='1'?'archived class creation via actual API and teacher session restore; ':'current teacher creation; ')+'selected class definitions, independent Chrome contexts, teacher/student UI actions; viewport/touch emulation, no actual pupils or native tablet keyboard'},null,2));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
