import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { rolePaths } from '../dist/role-paths.js';
import { soloRoleBriefing } from '../dist/solo-role-briefing.js';
import { openSoloBook, selectSoloRole } from './book-selection-journey.mjs';

const out = process.env.IYAGI_QA_OUTPUT;
assert(out); await mkdir(out, {recursive:true});
const server = createServer({store:new RoomStore()});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser = await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const results={scope:'Chrome emulation; no physical-device or student study',cases:[],errors:[]};
let page;
try {
  for (const [width,height] of [[1024,768],[1366,768],[390,844]]) {
    const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
    page=await context.newPage();page.setDefaultTimeout(12000);
    page.on('pageerror',e=>results.errors.push(e.message));
    for (const [work,paths] of Object.entries(rolePaths)) for (const role of [paths.main,...paths.contrast]) {
      await page.goto(`http://127.0.0.1:${server.address().port}/#solo`);
      await openSoloBook(page,work);await selectSoloRole(page,role);
      const expected=soloRoleBriefing(work,role),facts=page.locator('[data-role-briefing]');
      assert(await facts.isVisible());
      for (const key of ['known','purpose','constraint']) assert((await facts.innerText()).includes(expected.frame[key]));
      const more=page.locator('[data-action=role-context]');
      await more.focus();await page.keyboard.press('Enter');
      const detail=page.locator('#role-context');
      assert.equal(await detail.locator('[data-role-unknown]').innerText(),expected.frame.unknown);
      for(const line of expected.lines)assert((await detail.innerText()).includes(line));
      await page.keyboard.press('Escape');
      await detail.waitFor({state:'detached'});
      assert.equal(await detail.count(),0);
      assert.equal(await page.evaluate(()=>document.activeElement.dataset.action),'role-context');
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      assert(await facts.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      if(width>=900 && role===paths.main)assert(await page.locator('[data-action=start-solo]').evaluate(el=>{const r=el.getBoundingClientRect();return r.top>=0 && r.bottom<=innerHeight;}),'Primary start must fit the default landscape entry');
      if(role===paths.main)await page.screenshot({path:`${out}/${role}-${width}.png`,fullPage:true});
      await page.locator('[data-action=start-solo]').click();
      for(let i=0;i<16;i++) {
        if(await page.locator('.first-reading-stage, #stage[data-phase=entry_reading]').count())break;
        const next=page.locator('[data-conversation=next]:visible, [data-character=begin]:visible, [data-palace=opening-next]:visible').first();
        await next.waitFor();await next.click();
      }
      await page.locator('.first-reading-stage, #stage[data-phase=entry_reading]').waitFor();
      const prince=role==='prince-statue';
      while(await page.locator(prince?'[data-action=entry-next]':'[data-first-reading=next]').count())await page.locator(prince?'[data-action=entry-next]':'[data-first-reading=next]').click();
      const field=page.locator(prince?'#entry-note':'#first-reading-note');
      await field.fill('원작을 읽었지만 인물이 아직 모르는 일도 있다.');
      const boundary=page.locator('.first-reading-role-boundary');
      await boundary.locator(':scope > summary').focus();await page.keyboard.press('Enter');
      assert((await boundary.innerText()).includes(expected.frame.constraint));
      await boundary.locator('.role-briefing-context > summary').click();
      assert((await boundary.innerText()).includes(expected.frame.unknown));
      await page.setViewportSize({width:height,height:width});
      assert.equal(await field.inputValue(),'원작을 읽었지만 인물이 아직 모르는 일도 있다.');
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      await page.setViewportSize({width,height});
      await boundary.locator(':scope > summary').click();
      await page.locator(prince?'[data-action=entry-start]':'[data-first-reading=start]').click();
      assert.equal(await page.locator('.first-reading-stage, #stage[data-phase=entry_reading]').count(),0);
      results.cases.push({work,role,width,height,briefing:true,keyboardDisclosure:true,firstReadingBoundary:true,draftSurvivesRotation:true,start:true});
      console.log(`${width}: ${work}/${role} PASS`);
    }
    await context.close();
  }
  assert.equal(results.cases.length,33);assert.deepEqual(results.errors,[]);results.pass=true;
} catch(error) {
  results.failure=error.stack;process.exitCode=1;
  if(page)await page.screenshot({path:`${out}/failure.png`,fullPage:true});
} finally {
  await writeFile(`${out}/results.json`,JSON.stringify(results,null,2));
  console.log(JSON.stringify({pass:results.pass,count:results.cases.length,failure:results.failure,errors:results.errors}));
  await browser.close();server.closeAllConnections();await new Promise(resolve=>server.close(resolve));
}
