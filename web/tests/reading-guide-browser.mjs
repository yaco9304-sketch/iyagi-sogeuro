import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
import {rolePaths} from '../dist/role-paths.js';
import {workReadingRoutes,lessonBudgets} from '../dist/work-reading-route.js';
const out=new URL('../../output/development/reading-route-2026-11-15/teacher-browser/',import.meta.url);await mkdir(out,{recursive:true});
const store=new RoomStore(),server=createServer({store});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin=`http://127.0.0.1:${server.address().port}`,browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'}),result={checks:[],errors:[],scope:'Chrome emulation, fresh in-memory classes; external destination content not checked by this test'};
try{
 for(const [id,work] of Object.entries(workReadingRoutes)){
  const context=await browser.newContext({viewport:{width:1024,height:768},reducedMotion:'reduce'}),page=await context.newPage();page.setDefaultTimeout(10000);page.on('pageerror',e=>result.errors.push(e.message));
  await page.goto(origin+'/classroom.html');await page.locator(`[name=episode][value="${id}"]`).check();await page.locator(`[name=role][value="${rolePaths[id].main}"]`).check();await page.fill('#teacher-groups','1');await page.locator('#teacher-create button[type=submit]').click();await page.locator('.join-code').waitFor();
  const code=await page.locator('.join-code').innerText(),before=JSON.stringify(store.classrooms[code.trim()]);
  const help=page.locator('.teacher-nav a[href="teacher-guide.html"]');
  const opened=context.waitForEvent('page');await help.focus();await page.keyboard.press('Enter');const guide=await opened;await guide.waitForLoadState();
  await guide.locator('a[href="reading-guide.html"]').click();
  await guide.locator(`nav[aria-label="작품별 운영안"] a[href="#${id}"]`).click();
  assert(guide.url().endsWith('#'+id));assert.equal(await guide.locator(`#${id} > section`).count(),4);
  for(const [width,height] of [[1024,768],[1366,768],[390,844]]){await guide.setViewportSize({width,height});await guide.locator('#'+id).scrollIntoViewIfNeeded();assert(await guide.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));if(width===1024)await guide.screenshot({path:fileURLToPath(new URL(id+'.png',out))});}
  assert(lessonBudgets.every(parts=>parts.reduce((total,[,minutes])=>total+minutes,0)===40));
  await guide.close();assert.equal(await page.locator('.join-code').innerText(),code);assert.equal(JSON.stringify(store.classrooms[code.trim()]),before);
  result.checks.push({work:id,targetedPlanNewTab:true,classUnchanged:true,plannedMinutes:160});await context.close();
 }
 // The static guide and its anchors also open without a server (USB-style file URL).
 const offline=await browser.newPage();await offline.goto(new URL('../dist/reading-guide.html',import.meta.url).href);assert.equal(await offline.locator('main > section[id]').count(),5);await offline.close();result.fileGuide=true;assert.deepEqual(result.errors,[]);result.pass=true;
}catch(error){result.failure=error.stack;process.exitCode=1;}
finally{await writeFile(new URL('results.json',out),JSON.stringify(result,null,2));console.log(JSON.stringify(result));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
