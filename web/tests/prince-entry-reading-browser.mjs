import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
import {createPreview,activeEntry,dispatchPreview} from '../experiments/prince-preview-state.js';
import {openSoloBook,selectSoloRole} from './book-selection-journey.mjs';
import {princeEntryReading} from '../experiments/prince-entry-reading.js';
const out=new URL('../../output/development/prince-entry-reading-2026-11-15/browser/',import.meta.url);await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin=`http://127.0.0.1:${server.address().port}`,key='iyagi-prince-three-nights-v1';
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const result={scope:'Chrome emulation; no physical device or student observation',checks:[],errors:[]};let page;
try{
 for(const [width,height] of [[1024,768],[1366,768],[768,1024],[390,844]]){
  const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});page=await context.newPage();page.setDefaultTimeout(10000);page.on('pageerror',e=>result.errors.push(e.message));
  await page.goto(origin+'/#solo');await openSoloBook(page,'happy-prince-v1');await selectSoloRole(page,'prince-statue');await page.locator('[data-action=start-solo]').click();
  await page.locator('#stage[data-phase=entry_reading]').waitFor();
  assert.equal(await page.locator('[data-action=request]').count(),0);
  for(let i=0;i<princeEntryReading.pages.length;i++){
   assert.equal(await page.locator('.entry-passage h2').textContent(),princeEntryReading.pages[i].title);
   assert((await page.locator('.entry-passage').textContent()).includes(princeEntryReading.pages[i].paragraphs[0]));
   if(i===1){await page.reload();await page.locator('#stage[data-phase=entry_reading]').waitFor();assert.equal(await page.locator('.entry-passage h2').textContent(),princeEntryReading.pages[i].title);}
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   await page.screenshot({path:fileURLToPath(new URL(`passage-${i}-${width}.png`,out)),fullPage:true});
   await page.locator('[data-action=entry-next]').click();
  }
  await page.getByLabel('지금 떠오른 생각 · 쓰지 않아도 괜찮아요.').fill('왕자는 높은 곳에서 담장 밖의 슬픔을 보았다.');
  await page.locator('[data-action=entry-previous]').click();await page.locator('[data-action=entry-next]').click();
  assert.match(await page.locator('#entry-note').inputValue(),/담장 밖/);
  await page.reload();assert.match(await page.locator('#entry-note').inputValue(),/담장 밖/);
  await page.getByRole('button',{name:'설정',exact:true}).click();
  await page.locator('[name=scale]').fill('125');await page.locator('[name=scale]').dispatchEvent('input');
  await page.keyboard.press('Escape');
  await page.setViewportSize({width:height,height:width});
  assert.match(await page.locator('#entry-note').inputValue(),/담장 밖/);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await page.locator('[data-action=entry-start]').focus();await page.keyboard.press('Enter');await page.locator('#stage[data-phase=n1_context]').waitFor();
  await page.locator('[data-action=entry-passages]').click();assert.equal(await page.locator('dialog:modal .entry-passage').count(),3);await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(()=>document.activeElement.dataset.action),'entry-passages');
  await page.locator('[data-action=request]').click();await page.locator('#stage[data-phase=n1_reply]').waitFor();await page.locator('[data-action=finish_request]').click();
  await page.locator('[data-action=say_goodbye]').click();
  while(await page.locator('[data-action=next-beat]').count())await page.locator('[data-action=next-beat]').click();
  await page.locator('[data-action=read_original]').click();
  await page.locator('.initial-thought summary').click();assert.match(await page.locator('.initial-thought').innerText(),/담장 밖/);
  await page.locator('[data-action=reflection]').click();await page.locator('#reflection-draft').fill('처음에는 모습만 보았는데, 왕자가 보는 것을 다시 생각했다.');await page.locator('[data-action=finish]').click();
  const event=page.waitForEvent('download');await page.locator('[data-action=download-records]').click();const download=await event;
  const text=await readFile(await download.path(),'utf8');assert.match(text,/체험 전 생각:.*담장 밖/);assert.match(text,/처음에는 모습만/);
  // An existing active attempt resumes without inserting the newly added step.
  let old=createPreview('saved');old=dispatchPreview(old,{type:'request',revision:activeEntry(old).record.state.revision});
  await page.evaluate(({key,old})=>localStorage.setItem(key,JSON.stringify(old)),{key,old});await page.reload();await page.locator('#stage[data-phase=n1_reply]').waitFor();
  assert.deepEqual(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),old);
  result.checks.push({width,height,bookEntry:true,positionAndThoughtReload:true,rotation125:true,originalAndLaterThought:true,export:true,legacyUnchanged:true});
  await context.close();
 }
 assert.deepEqual(result.errors,[]);result.pass=true;
}catch(error){result.failure=error.stack;process.exitCode=1;if(page)await page.screenshot({path:fileURLToPath(new URL('failure.png',out)),fullPage:true});}
finally{await writeFile(new URL('results.json',out),JSON.stringify(result,null,2));console.log(JSON.stringify(result));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
