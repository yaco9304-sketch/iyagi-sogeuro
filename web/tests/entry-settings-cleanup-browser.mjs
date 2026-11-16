import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {openTeacherTask} from './teacher-navigation.mjs';
const out=process.env.IYAGI_QA_OUTPUT;assert(out);await mkdir(out,{recursive:true});
const server=createServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'}),cases=[],errors=[];
try{
 for(const [width,height]of [[1024,768],[768,1024],[1366,768],[390,844],[320,568]]){
  const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});p.on('pageerror',e=>errors.push(e.message));await p.goto(`http://127.0.0.1:${server.address().port}/`);
  assert.equal((await p.locator('.subtitle').innerText()).replace(/\s+/g,' '),'인물이 되어 만나고, 나의 선택으로 다시 읽는 이야기');
  const launch=p.getByRole('button',{name:'설정',exact:true});await launch.click();const dialog=p.locator('#settings-dialog');assert.equal(await dialog.locator('[data-tool-panel]').count(),0);
  for(const scale of [100,125]){
   await p.locator('[data-setting-page=reading]').click();await p.locator('#text-size').fill(String(scale));assert.equal(await p.locator('#text-size-output').innerText(),scale+'%');await p.locator('#line-spacing').selectOption('wide');
   for(const tab of ['reading','screen','sound']){
    await p.locator(`[data-setting-page=${tab}]`).click();assert(await p.locator(`[data-settings-section=${tab}]`).isVisible());
    const bounds=await dialog.evaluate(e=>{const r=e.getBoundingClientRect(),f=e.querySelector('.dialog-footer').getBoundingClientRect(),b=e.querySelector('.dialog-body');return{left:r.left,right:r.right,bottom:r.bottom,footer:f.bottom,overflow:b.scrollWidth-b.clientWidth};});assert(bounds.left>=0&&bounds.right<=width&&bounds.bottom<=height&&bounds.footer<=height&&bounds.overflow<=1);
   }
  }
  await p.locator('[data-setting-page=reading]').click();await p.screenshot({path:`${out}/settings-${width}.png`});await p.keyboard.press('Escape');assert(await launch.evaluate(e=>e===document.activeElement));
  await p.goto(`http://127.0.0.1:${server.address().port}/#class`);await p.locator('#class-code-input').waitFor();assert.equal(await p.getByText('선생님 수업 관리',{exact:true}).filter({visible:true}).count(),0);assert.equal(await p.locator('.chapter-nav a[href="#records"]').count(),0);
  const teacher=p.getByRole('button',{name:'교사 공간',exact:true});await teacher.click();const panel=p.locator('#teacher-dialog');assert(await panel.isVisible());assert.equal(await panel.locator('form').count(),1);await openTeacherTask(p,'create');assert.equal(await panel.locator('select[name=episode] option').count(),5);assert.equal(await panel.locator('a[href*="guide"]').count(),0);assert.equal(await panel.locator('[data-tool-panel]').count(),0);await p.screenshot({path:`${out}/teacher-${width}.png`});await p.keyboard.press('Escape');assert(await teacher.evaluate(e=>e===document.activeElement));
  await p.getByRole('button',{name:'활동 기록·도움',exact:true}).click();assert.equal(await p.locator('#tools-dialog [data-open-teacher]').count(),0);await p.locator('#tools-activity summary').first().click();await p.locator('[data-tool-link][href="#records"]').click();await p.locator('[data-action=pick-book],#chapter-title').first().waitFor();assert.equal(new URL(p.url()).hash,'#records');
  cases.push({width,height,scales:[100,125],settingsTabs:3,teacherSpace:true,recordsReachable:true});await p.close();
 }
 assert.deepEqual(errors,[]);
}finally{await writeFile(`${out}/results.json`,JSON.stringify({cases,errors,scope:'Chrome viewport emulation'},null,2));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
console.log(JSON.stringify({pass:true,cases:cases.length}));
