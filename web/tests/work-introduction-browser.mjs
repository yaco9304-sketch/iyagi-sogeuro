import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { workIntroductions } from '../dist/work-introduction-data.js';
import { rolePaths } from '../dist/role-paths.js';
import { connectedEntry } from '../dist/connected-entry.js';
import { soloRoleBriefing } from '../dist/solo-role-briefing.js';
const out = process.env.IYAGI_QA_OUTPUT;
assert(out); await mkdir(out, { recursive: true });
const server = createServer({ store: new RoomStore() });
await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
const browser = await chromium.launch({ executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless:true });
const result = { scope:'Chrome simulated viewports, not physical devices', cases:[], errors:[] };
try {
  for (const viewport of [{width:1024,height:768},{width:1366,height:768},{width:390,height:844}]) {
    const context = await browser.newContext({viewport});
    const page = await context.newPage();
    page.on('pageerror', error => result.errors.push(error.message));
    for (const [id, work] of Object.entries(workIntroductions)) {
      await page.goto(`http://127.0.0.1:${server.address().port}/#solo`);
      await page.locator(`[data-action="open-book"][data-book="${id}"]`).click();
      await page.waitForFunction(() => document.querySelector('.solo-book-stage')?.dataset.stage === 'details');
      const intro = page.locator('.work-introduction');
      assert(await intro.isVisible());
      assert(await page.locator('.solo-book-details > .book-back').isVisible());
      assert.equal(await intro.locator('h1').textContent(),work.title);
      assert(await intro.locator('[data-introduction="continue"]').isVisible());
      const pause = intro.locator('[data-introduction="pause"]');
      if (await pause.isVisible()) { await pause.click(); assert.equal(await pause.textContent(),'계속 보기'); }
      assert.equal(await intro.locator('.introduction-source').textContent(),'원작 요약');
      assert.deepEqual(await intro.locator('.introduction-line').allTextContents(),work.parts.map(part=>part.text));
      assert.equal(await intro.locator('.introduction-pager').count(),0);
      const time = await intro.locator('.introduction-crawl').evaluate(el=>el.getAnimations()[0].currentTime);
      await page.waitForTimeout(100);
      assert.equal(await intro.locator('.introduction-crawl').evaluate(el=>el.getAnimations()[0].currentTime),time);
      const top = await intro.locator('.introduction-part').first().evaluate(el=>el.getBoundingClientRect().top);
      assert(await intro.locator('.introduction-crawl').evaluate(el=>[...el.children].every((part,i,parts)=>!i || part.getBoundingClientRect().top>parts[i-1].getBoundingClientRect().top)));
      await pause.click();
      await page.waitForTimeout(100);
      assert(await intro.locator('.introduction-part').first().evaluate((el,y)=>el.getBoundingClientRect().top<y,top),'synopsis must move upward');
      assert(await intro.locator('.introduction-crawl').evaluate((el,t)=>el.getAnimations()[0].currentTime>t,time));
      await pause.click();
      await intro.locator('[data-introduction="synopsis"]').click();
      assert(await page.locator('#work-synopsis').evaluate(d=>d.open));
      assert.equal(await page.locator('#work-synopsis article section').count(),work.parts.length);
      assert((await page.locator('#work-synopsis article').textContent()).includes(work.parts.at(-1).text));
      const ending = page.locator('#work-synopsis article section').last();
      await ending.scrollIntoViewIfNeeded();
      assert(await ending.evaluate(el => {
        const bounds = el.getBoundingClientRect();
        const article = el.closest('article').getBoundingClientRect();
        return bounds.top >= article.top - 1 && bounds.bottom <= Math.min(article.bottom, innerHeight) + 1;
      }), `${id}: last synopsis section must be readable inside the dialog`);
      if (id === 'palace-draft-v4') await page.screenshot({path:`${out}/tokki-synopsis-ending-${viewport.width}.png`});
      await page.keyboard.press('Escape');
      await page.locator('#work-synopsis').waitFor({state:'hidden'});
      assert.equal(await page.evaluate(()=>document.activeElement?.dataset.introduction),'synopsis');

      await page.screenshot({path:`${out}/${id}-${viewport.width}.png`});
      await intro.locator('[data-introduction="continue"]').click();
      assert(await page.locator('#solo-role-dialog').evaluate(d=>d.open));
      for (const role of [rolePaths[id].main,...rolePaths[id].contrast]) {
        assert.equal(await page.locator('.role-detail').count(),0);
        assert.equal(await page.locator('[data-action=start-solo]').count(),0);
        await page.locator(`[name="role"][value="${role}"]`).check();
        await page.locator('[data-action=show-role-situation]').click();
        assert.equal(await page.locator('.role-picker').count(),0);
        assert.equal(await page.evaluate(()=>document.activeElement.id),'chapter-title');
        const briefing = await page.locator('.role-briefing-inline').innerText();
        for (const line of (connectedEntry(id,role)?.briefing ?? soloRoleBriefing(id,role)).lines) assert(briefing.includes(line));
        assert.equal(await page.locator('[data-action=role-context]').count(),0);
        await page.screenshot({path:`${out}/briefing-${id}-${role}-${viewport.width}.png`});
        await page.locator('[data-action=choose-role]').click();
        assert(await page.locator(`[name="role"][value="${role}"]`).isChecked());
        assert.equal(await page.evaluate(()=>document.activeElement.value),role);
      }
      await page.screenshot({path:`${out}/briefing-${id}-${viewport.width}.png`});
      await page.locator('[data-action="read-synopsis"]').click();
      await page.locator('[data-synopsis-close]').click();
      assert(await page.locator('#solo-role-dialog').evaluate(d=>d.open));
      assert.equal(await page.evaluate(()=>localStorage.getItem('iyagi-experience-records-v1')),null);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      if (id === 'palace-draft-v4') {
        await page.locator('[data-action="watch-tokki-recap"]').click();
        await page.locator('.recap-start').click();
        await page.waitForFunction(()=>document.querySelector('.palace-recap-entry video')?.readyState>=2);
        await page.locator('[data-palace="recap-continue"]').click();
        assert(await page.locator('#solo-role-dialog').evaluate(d=>d.open));
      }
      await page.locator('#solo-role-dialog [data-action="pick-book"]').click();
      result.cases.push({id,viewport,pass:true});
    }
    await context.close();
  }
  const context=await browser.newContext({viewport:{width:1024,height:768},reducedMotion:'reduce'});
  const page=await context.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/#solo`);
  await page.locator('[data-book="honggildong-v3"]').click();
  await page.waitForFunction(()=>document.querySelector('.solo-book-stage')?.dataset.stage==='details');
  assert.equal(await page.locator('.work-introduction').evaluate(el=>el.getAnimations({subtree:true}).length),0);
  assert.equal(await page.locator('[data-introduction="pause"]').isVisible(),false);
  await page.setViewportSize({width:768,height:1024});
  assert(await page.locator('[data-introduction="continue"]').isVisible());
  await context.close();
  const natural=await browser.newContext({viewport:{width:1024,height:768},reducedMotion:'no-preference'});
  const finishing=await natural.newPage();
  await finishing.goto(`http://127.0.0.1:${server.address().port}/#solo`);
  await finishing.locator('[data-book="happy-prince-v1"]').click();
  await finishing.locator('[data-introduction=pause]').waitFor();
  await finishing.locator('[data-introduction=pause]').focus();
  await finishing.locator('.introduction-crawl').evaluate(el=>el.getAnimations()[0].finish());
  await finishing.waitForFunction(()=>document.querySelector('[data-introduction=pause]').textContent==='처음부터 보기');
  assert.equal(await finishing.evaluate(()=>document.activeElement.dataset.introduction),'pause');
  await finishing.locator('[data-introduction=pause]').click();
  await finishing.waitForTimeout(100);
  assert(await finishing.locator('.introduction-crawl').evaluate(el=>el.getAnimations()[0].currentTime<1000));
  await finishing.screenshot({path:`${out}/replay.png`});
  result.fastForwardFinishAndReplay=true;await natural.close();
  assert.deepEqual(result.errors,[]);
  result.reducedMotionAndRotation=true;
} finally {
  await writeFile(`${out}/results.json`,JSON.stringify(result,null,2));
  await browser.close(); await new Promise(resolve=>server.close(resolve));
}
console.log(JSON.stringify({cases:result.cases.length,errors:result.errors}));
