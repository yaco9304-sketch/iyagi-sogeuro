import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
const out=process.env.IYAGI_QA_OUTPUT;assert(out);await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'}),errors=[],checks=[];
page.on('pageerror',e=>errors.push(e.message));
const click=id=>page.locator(`[data-palace="${id}"]`).click();
const dialog=()=>page.locator('#palace-observe');
async function shot(name){await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(i=>i.closest('.palace-sheet')).map(i=>i.decode()));});await page.screenshot({path:`${out}/${name}.png`});}
async function focusAt(id){assert.equal(await page.evaluate(()=>document.activeElement.dataset.palace),id);}
try {
 await page.goto(`http://127.0.0.1:${server.address().port}/#tokki-experience`);await click('begin');await click('opening-next');
 await page.locator('[value="ask-turtle"]').check();
 const before=await page.locator('.palace-sheet').getAttribute('data-palace-revision');
 await shot('foyer');await click('observe');assert(await dialog().evaluate(e=>e.matches(':modal')));
 assert((await dialog().innerText()).includes('자라는 용왕이 있는 쪽'));await focusAt('close-observe');
 await page.keyboard.press('Tab');assert(await page.evaluate(()=>document.activeElement.closest('#palace-observe')!==null||document.activeElement===document.body));
 await page.keyboard.press('Tab');assert(await page.evaluate(()=>!!document.activeElement.closest('#palace-observe')));
 await shot('observe');await page.keyboard.press('Escape');assert(!(await dialog().isVisible()));await focusAt('observe');
 assert(await page.locator('[value="ask-turtle"]').isChecked());assert.equal(await page.locator('.palace-sheet').getAttribute('data-palace-revision'),before);
 await click('edit-speech');await page.locator('#palace-authored').fill('돌아갈 길을 알고 싶어.');await click('observe');await click('close-observe');await focusAt('observe');assert.equal(await page.locator('#palace-authored').inputValue(),'돌아갈 길을 알고 싶어.');
 await click('observe');await page.mouse.click(2,2);assert(!(await dialog().isVisible()));await focusAt('observe');
 await click('cancel-draft');await click('enter');await click('observe');assert((await dialog().innerText()).includes('몸을 앞으로'));await click('close-observe');
 checks.push('modal semantics, focused close, keyboard loop, Escape/button/backdrop close, focus return, selection/revision/draft preserved, current scene observation');
 for(const width of [390,320]) {
  await page.setViewportSize({width,height:740});
  for(const scale of [1,2]) {
   await page.evaluate(scale=>document.documentElement.style.setProperty('--read-scale',scale),scale);await click('observe');
   const m=await dialog().evaluate(e=>{const r=e.getBoundingClientRect();return{left:r.left,right:r.right,width:innerWidth,overflow:e.scrollWidth-e.clientWidth,height:r.height,viewport:innerHeight};});
   assert(m.left>=0&&m.right<=m.width&&m.overflow<=1&&m.height<m.viewport);await shot(`observe-${width}-${scale}`);await page.keyboard.press('Escape');await focusAt('observe');
  }
 }
 await page.evaluate(()=>{document.documentElement.dataset.contrast='contrast';document.documentElement.dataset.spacing='wide';});await click('observe');await shot('observe-accessible');await click('close-observe');
 assert.deepEqual(errors,[]);await writeFile(`${out}/evidence.json`,JSON.stringify({result:'pass',checks,errors},null,2));console.log('Observe modal: pass');
} finally {await browser.close();await new Promise(r=>server.close(r));}
