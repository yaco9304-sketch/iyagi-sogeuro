import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
import {ensembleWorks} from '../dist/ensemble-content.js';
import {openTeacherTask} from './teacher-navigation.mjs';
const out=process.env.IYAGI_QA_OUTPUT;assert(out);await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base=`http://127.0.0.1:${server.address().port}`,browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const report={scope:'Chrome emulation; no physical devices or student observation',works:[],errors:[]};
async function pageFor(viewport={width:1024,height:768}){const c=await browser.newContext({viewport});const p=await c.newPage();p.setDefaultTimeout(12000);p.on('pageerror',e=>report.errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().includes('/api/'))report.errors.push(`${r.status()} ${r.url()}`);});return p;}
const snapshot=p=>p.evaluate(async()=>{window.qaRoom=(await import('./room-client.js')).roomClient;return window.qaRoom.snapshot;});
async function original(p){await p.locator('.learning-bridge').waitFor();await p.locator('[data-do=reading]').click();await p.keyboard.press('Escape');assert.equal(await p.evaluate(()=>document.activeElement.id),'open-reading');await p.locator('[data-do=reading]').click();while(await p.locator('[data-page="1"]').isEnabled())await p.locator('[data-page="1"]').click();await p.locator('#reading form button').click();await p.locator('[data-do=read]').click();}
try{
 for(const [id,w]of Object.entries(ensembleWorks)){
  const t=await pageFor({width:1366,height:768});await t.goto(`${base}/teacher.html`);await openTeacherTask(t,'create');await t.locator('select[name=episode]').selectOption(id);await t.locator('#create button').click();await t.locator('.code').waitFor();const code=(await t.locator('.code').innerText()).trim();
  const ps=[];for(let i=0;i<4;i++){const p=await pageFor();ps.push(p);await p.goto(`${base}/ensemble.html?class=${code}`);await p.locator('#nickname').fill(`학생${i+1}`);await p.locator('#join button').click();await p.locator('[data-do=ready]').click();}
  await t.locator('[data-command=start]').click();await ps[0].locator('#stage-title').waitFor();
  let turns=0;for(let pair=0;pair<2;pair++){
   let s=await snapshot(ps[pair*2]);while(s.current.node!=='end'){
    assert(++turns<120);const p=ps[pair*2+s.current.actor];try{await p.waitForFunction(()=>document.querySelector('#act')||document.querySelector('[data-do=confirm-role]'));if(await p.locator('[data-do=confirm-role]').count())await p.locator('[data-do=confirm-role]').click();}catch(e){console.log('WAIT',id,pair,turns,s.current,await snapshot(p),await p.locator('body').innerText());await p.screenshot({path:`${out}/failure.png`,fullPage:true});throw e;}
    if(turns===1){const rect=await p.locator('#act .primary').boundingBox();assert(rect.y+rect.height<=768,`${id}: primary action below tablet viewport`);await p.screenshot({path:`${out}/${id}-active-tablet.png`});}
    await p.locator('[name=action]').first().check();
    if(turns===1){await p.locator('#write-own summary').click();await p.locator('#speech').fill('첫째 쌍의 개인 대사');await p.reload();await p.locator('#write-own summary').click();assert.equal(await p.locator('#speech').inputValue(),'첫째 쌍의 개인 대사');assert(await p.locator('[name=action]').first().isChecked());}
    const old=s.current.revision;await snapshot(p);await p.locator('#act .primary').click();if(await p.locator('[data-lens]').count())await p.locator('[data-lens]').first().click();await p.waitForFunction(old=>window.qaRoom.snapshot.current.revision>old,old);
    await ps[pair*2].waitForFunction(old=>window.qaRoom.snapshot.current.revision>old,old);s=await snapshot(ps[pair*2]);
   }
  }
  for(const p of ps)await original(p);
  for(let i=0;i<4;i++){const p=ps[i];await p.locator('#source-scene').selectOption('1');await p.locator('#open-reading').click();await p.locator('#reading [data-source-pick]').first().click();await p.keyboard.press('Escape');await p.locator('#reflection-meaning').fill(`짚은 말에서 알 수 있는 것 ${i}`);await p.locator('#reflection-text').fill(`내 해석 ${i}: 원작의 말과 내 행동을 견주었다.`);await p.locator('#source-scene').selectOption('1');await p.setViewportSize({width:390,height:844});assert.equal(await p.locator('#source-scene').inputValue(),'1');assert(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)));await p.locator('#reflection .primary').click();await p.getByText('선생님에게 제출했어요.',{exact:false}).waitFor();}
  for(const p of ps.slice(2))assert(!(await p.locator('body').innerText()).includes('첫째 쌍의 개인 대사'));
  await openTeacherTask(t,'writing');await t.locator('[data-do=writing-load]').click();await t.locator('details').last().waitFor();assert((await t.locator('body').innerText()).includes('학생4'));
  await ps[0].screenshot({path:`${out}/${id}-finish-mobile.png`,fullPage:true});
  t.on('dialog',d=>d.accept());await openTeacherTask(t,'monitor');await t.locator('[data-command=close]').click();await openTeacherTask(t,'storage');await t.locator('[data-do=writing-delete]').click();await t.getByText('서버 수집 글을 지웠습니다.').waitFor();
  report.works.push({id,turns,multiplayer:true,authoredDraftReload:true,privateReflection:true,deletion:true});for(const p of [...ps,t])await p.context().close();
 }
 for(const id of Object.keys(ensembleWorks))for(const seat of [0,1]){
  const p=await pageFor();await p.goto(`${base}/ensemble.html?solo=${id}`);await p.locator(`[data-seat="${seat}"]`).click();while(await p.locator('[data-first-reading=next]').count())await p.locator('[data-first-reading=next]').click();await p.locator('[data-first-reading=start]').click();let count=0;
  while(!await p.locator('[data-do=download]').count()){
   assert(++count<65);
   if(await p.locator('[data-do=confirm-role]').count()){
    await p.locator('[data-do=confirm-role]').click();
    continue;
   }
   if(await p.locator('#act').count()){
    if(await p.locator('[data-prince-phase=reading]').count()){
     await p.getByRole('navigation',{name:'지금의 장면'})
      .getByRole('button',{name:'행동 고르기'}).click();
    }
    await p.locator('[name=action]').first().check();
    await p.locator('#act .primary').click();
    if(await p.locator('[data-lens]').count())await p.locator('[data-lens]').first().click();
   }else await p.locator('[data-do=npc]').click();
   if(count===2){await p.screenshot({path:`${out}/${id}-seat${seat}.png`,fullPage:true});await p.reload();await p.locator('#stage-title').waitFor();}
  }
  await original(p);await p.locator('#open-reading').click();await p.locator('#reading [data-source-pick]').first().click();await p.keyboard.press('Escape');await p.locator('#reflection-meaning').fill('짚은 말에서 알 수 있는 것');await p.locator('#reflection-text').fill('原作과 내 선택을 견주며 읽었다.');await p.locator('#reflection .primary').click();await p.getByText('이 기기에 보관했어요.').waitFor();await p.reload();await p.getByText('내가 제출한 생각').waitFor();await p.context().close();
 }
 assert.deepEqual(report.errors,[]);report.soloRoles=10;report.passed=true;
}finally{await writeFile(`${out}/browser.json`,JSON.stringify(report,null,2));await browser.close();await new Promise(r=>server.close(r));}
console.log(JSON.stringify(report));
