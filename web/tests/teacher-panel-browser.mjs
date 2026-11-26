import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
import {ensembleWorks} from '../dist/ensemble-content.js';
import {openTeacherTask} from './teacher-navigation.mjs';
const out=process.env.IYAGI_QA_OUTPUT;assert(out);await mkdir(out,{recursive:true});
const store=new RoomStore(),server=createServer({store});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base=`http://127.0.0.1:${server.address().port}`,browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const checks=[],errors=[];
async function frameFits(panel,width,height){const f=await panel.boundingBox();assert(f.x>=-1&&Math.abs(f.y)<=1&&Math.abs(f.x+f.width-width)<=1&&Math.abs(f.height-height)<=1);assert(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));return f;}
try{
 for(const [width,height] of [[1366,768],[1024,768],[768,1024],[846,1530],[390,844],[320,568]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});page.setDefaultTimeout(15000);page.on('pageerror',e=>errors.push(e.message));await page.goto(base+'/');
  const url=page.url(),entry=page.getByRole('button',{name:'메뉴 모음',exact:true});await entry.click();const panel=page.locator('#teacher-dialog');
  await panel.getByRole('heading',{name:'메뉴 모음',exact:true}).waitFor();
  assert(await panel.evaluate(e=>e.matches(':modal')));await panel.locator('#teacher-management').waitFor();await frameFits(panel,width,height);
  assert.equal(await panel.locator('.teacher-home button').count(),3);
  assert.equal(await panel.locator('[data-teacher-mode]').count(),0);
  await panel.getByRole('button',{name:/교사용 매뉴얼/}).click();
  await panel.getByRole('heading',{name:'교사용 매뉴얼'}).waitFor();
  await panel.getByText('연결이 끊겼을 때',{exact:true}).click();
  await panel.getByText(/교사 복구 열쇠로 이어받으세요/).waitFor();
  await panel.getByRole('button',{name:'← 메뉴 모음',exact:true}).click();
  await panel.getByRole('button',{name:/학생용 매뉴얼/}).click();
  await panel.getByRole('heading',{name:'학생용 매뉴얼'}).waitFor();
  await panel.getByText('수업에 들어가기',{exact:true}).click();
  await panel.getByText(/우리 모둠 번호를 골라/).waitFor();
  await panel.getByRole('button',{name:'← 메뉴 모음',exact:true}).click();
  await panel.locator('#teacher-management').click();
  assert.equal(await panel.locator('.teacher-task').count(),3);assert.equal(await panel.locator('#create,#recover-teacher,.teacher-group,#teacher-writing').count(),0,'home contains choices only');
  assert.equal(await panel.locator('.teacher-view').count(),1);assert(/^rgba\(.+, 0\./.test(await panel.evaluate(e=>getComputedStyle(e,'::backdrop').backgroundColor)));
  await page.screenshot({path:`${out}/home-${width}.png`});
  const before=panel.locator('[data-teacher-view=before]');
  await before.click();
  await panel.locator('#create').waitFor();
  assert.equal(await panel.locator('[data-teacher-view=create]').count(),0);
  await panel.locator('select[name=episode]').selectOption('honggildong-v3');
  await panel.locator('[name=groups]').fill('2');
  await panel.locator('[data-teacher-view=recover]').click();
  await panel.locator('#recover-teacher').waitFor();
  await panel.locator('[data-teacher-back]').click();
  assert.equal(await page.evaluate(()=>document.activeElement.id),'teacher-open-recover');
  await panel.locator('[data-teacher-back]').click();
  assert.equal(await page.evaluate(()=>document.activeElement.id),'teacher-open-before');
  await page.keyboard.press('Enter');
  assert.equal(await panel.locator('[name=episode]').inputValue(),'honggildong-v3');
  assert.equal(await panel.locator('[name=groups]').inputValue(),'2');
  const background=await page.evaluate(()=>({x:scrollX,y:scrollY}));await panel.locator('.teacher-workspace').evaluate(e=>e.scrollTop=e.scrollHeight);const f=await frameFits(panel,width,height),close=panel.getByRole('button',{name:'메뉴 모음 닫기',exact:true}),box=await close.boundingBox();assert(box.y>=f.y&&box.y+box.height<=f.y+f.height);assert.deepEqual(await page.evaluate(()=>({x:scrollX,y:scrollY})),background);
  await page.screenshot({path:`${out}/create-${width}.png`});await close.click();assert(await entry.evaluate(e=>e===document.activeElement));assert.equal(await page.locator('#teacher-dialog[open]').count(),0);
  await entry.click();assert.equal(await panel.locator('[name=episode]').inputValue(),'honggildong-v3');await page.keyboard.press('Escape');assert.equal(page.url(),url);assert.equal(page.context().pages().length,1);
  checks.push({width,height,layeredMenu:true,oneViewOnly:true,backFocus:true,draftAcrossBack:true,draftAcrossClose:true,boundedModal:true});await page.context().close();
 }
 for(const [i,[width,height]] of [[1024,768],[768,1024],[1366,768],[390,844],[320,568]].entries()){
  const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'}),page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  let loseCreate=i===0,reads=0;const requests=[];page.on('request',r=>{if(/\/api\/classes\/\d{6}$/.test(r.url())&&r.method()==='GET')reads++;});
  await page.route('**/api/classes',async route=>{if(route.request().method()!=='POST')return route.continue();requests.push(route.request().postDataJSON());if(loseCreate){loseCreate=false;await route.fetch();await route.abort();}else await route.continue();});
  await page.goto(base+'/#solo');if(i>0){await page.getByRole('button',{name:'설정',exact:true}).click();await page.locator('#text-size').fill('125');if(i===2)await page.locator('#reading-background').selectOption('contrast');await page.keyboard.press('Escape');}
  const entry=page.getByRole('button',{name:'메뉴 모음',exact:true});await entry.click();const panel=page.locator('#teacher-dialog');await openTeacherTask(page,'create');assert.equal(await panel.locator('[name=episode] option').count(),5);assert.equal(await panel.locator('a[href*=guide],iframe').count(),0);
  const work=Object.keys(ensembleWorks)[i];await panel.locator('[name=episode]').selectOption(work);await panel.locator('#create button').click();
  if(i===0){await panel.locator('[data-do=teacher-retry]').waitFor();assert.equal(Object.keys(store.classrooms).length,1);await panel.locator('[data-do=teacher-retry]').click();await panel.locator('.code').waitFor();assert.equal(requests.length,2);assert.equal(requests[0].requestId,requests[1].requestId);assert.equal(Object.keys(store.classrooms).length,1);}
  await panel.locator('.code').waitFor();const code=await panel.locator('.code').innerText();assert((await panel.locator('.teacher-context').innerText()).includes(ensembleWorks[work].title));assert.equal(await panel.locator('.teacher-group').count(),0);
  assert.match(await panel.getByRole('link',{name:'학생 참가 화면 열기',exact:true}).getAttribute('href'),/ensemble\.html\?class=\d{6}$/);
  await openTeacherTask(page,'monitor');assert.equal(await panel.locator('.teacher-group').count(),1);assert.equal(await panel.locator('#create,#recover-teacher,#teacher-storage').count(),0);await panel.locator('#teacher-live-writing').click();assert.equal(await panel.locator('[data-teacher-screen=writing]').count(),1);await panel.locator('[data-teacher-back]').click();assert.equal(await page.evaluate(()=>document.activeElement.id),'teacher-live-writing');
  await openTeacherTask(page,'key');const key=await panel.locator('#teacher-recovery-key strong').innerText();assert(key);await openTeacherTask(page,'storage');assert.equal(await panel.locator('[data-do=writing-delete]').count(),0);
  await openTeacherTask(page,'monitor');await frameFits(panel,width,height);await page.screenshot({path:`${out}/monitor-${width}.png`});assert.equal(new URL(page.url()).hash,'#solo');assert.equal(context.pages().length,1);
  await panel.locator('.teacher-return').click();const stoppedAt=reads;await page.waitForTimeout(1800);assert.equal(reads,stoppedAt);assert(await entry.evaluate(e=>e===document.activeElement));
  await page.reload();await page.getByRole('button',{name:'메뉴 모음',exact:true}).click();await openTeacherTask(page,'prepare');await panel.locator('.code').waitFor();assert.equal(await panel.locator('.code').innerText(),code);
  if(i===0){const recovered=await browser.newPage({viewport:{width,height}});recovered.on('pageerror',e=>errors.push(e.message));await recovered.goto(base+'/');await recovered.getByRole('button',{name:'메뉴 모음',exact:true}).click();await openTeacherTask(recovered,'recover');await recovered.locator('[name=class-code]').fill(code);await recovered.locator('[name=teacher-key]').fill(key);await recovered.locator('#recover-teacher button').click();await recovered.locator('.code').waitFor();assert.equal(await recovered.locator('.code').innerText(),code);await recovered.context().close();}
  checks.push({width,height,work,layeredOperations:true,create:true,lostResponseRetry:i===0,teacherRecovery:i===0,reload:true,closeStopsPolling:true});await context.close();
 }
 const routes=['#tokki-experience',...Object.keys(ensembleWorks).filter(id=>id!=='palace-draft-v4').map(id=>`#character-experience:${id}`)];
 for(const hash of routes)for(const [width,height]of [[1024,768],[768,1024],[390,844]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});page.setDefaultTimeout(15000);page.on('pageerror',e=>errors.push(e.message));await page.goto(base+'/'+hash);await page.locator('#experience:not([hidden]) h1').first().waitFor();const content=await page.locator('#experience').innerText(),entry=page.getByRole('button',{name:'메뉴 모음',exact:true});await entry.click();await openTeacherTask(page,'before');await page.locator('.teacher-return').click();assert.equal(new URL(page.url()).hash,hash);assert.equal(await page.locator('#experience').innerText(),content);assert(await entry.evaluate(e=>e===document.activeElement));checks.push({hash,width,height,studentStatePreserved:true});await page.context().close();
 }
 const direct=await browser.newPage({viewport:{width:1024,height:768},reducedMotion:'reduce'});
 direct.setDefaultTimeout(12000);
 direct.on('pageerror',error=>errors.push(error.message));
 await direct.goto(base+'/teacher.html');
 await direct.getByRole('navigation',{name:'메뉴 모음'}).waitFor();
 await openTeacherTask(direct,'create');
 const work=direct.locator('#create select[name=episode]');
 assert.equal(await work.locator('option').count(),5);
 await direct.locator('#create input[name=groups]').fill('2');
 await direct.locator('#create button[type=submit]').click();
 const directCode=await direct.locator('.code').innerText();
 const invite=direct.getByRole('link',{name:'학생 참가 화면 열기',exact:true});
 const studentPopup=direct.waitForEvent('popup');
 await invite.click();
 const student=await studentPopup;
 assert.equal(new URL(student.url()).origin,base);
 assert.equal(await student.locator('#class-code-input').inputValue(),directCode);
 await student.locator('#class-code button').click();
 const groups=student.locator('#class-group');
 assert.equal(await groups.inputValue(),'');
 await student.locator('#class-name').fill('둘째모둠');
 await groups.selectOption('2');
 await student.getByRole('button',{name:'참가',exact:true}).click();
 await student.waitForURL('**/ensemble.html');
 assert(await student.waitForFunction(async()=> {
   const {roomClient}=await import('/room-client.js');
   return roomClient.snapshot?.group===2;
 }));
 await student.close();
 await direct.getByRole('button',{name:'← 메뉴 모음',exact:true}).click();
 await direct.getByRole('button',{name:'모둠 진행 바로 보기',exact:true}).click();
 assert.equal(await direct.locator('.teacher-group').count(),2);
 checks.push({sameOriginTeacherPage:true,teacherCreatedClass:true,explicitGroupInvite:true,quickMonitor:true});
 await direct.context().close();
 assert.deepEqual(errors,[]);
}finally{await writeFile(`${out}/results.json`,JSON.stringify({checks,errors,scope:'Chrome viewport emulation; no physical devices/student observation'},null,2));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
console.log(JSON.stringify({passed:true,checks:checks.length}));
