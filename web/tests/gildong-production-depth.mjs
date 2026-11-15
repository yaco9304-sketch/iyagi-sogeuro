import assert from 'node:assert/strict';
import {mkdir, writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
import {openSoloBook, selectSoloRole} from './book-selection-journey.mjs';

const out = new URL(process.env.IYAGI_DEPTH_OUTPUT || '../../output/development/completion-2026-11-13/main-integration/', import.meta.url);
await mkdir(out, {recursive:true});
const store = new RoomStore(), server = createServer({store});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({headless:true, executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const result = {scope:'Main, actual app in headless Chrome; no physical device or student observation', checks:[], errors:[]};
const context = await browser.newContext({viewport:{width:1024,height:768}, reducedMotion:'reduce'});
const page = await context.newPage(); page.setDefaultTimeout(12000);
page.on('pageerror', error => result.errors.push(error.message));
async function read() {
  for(let i=0; i<12 && await page.locator('[data-conversation=next]:visible').count(); i++) await page.locator('[data-conversation=next]').click();
}
async function capture(name) {
  await page.screenshot({path:fileURLToPath(new URL(name+'.png', out))});
}
try {
  await page.goto(origin+'/#solo'); await openSoloBook(page,'honggildong-v3'); await selectSoloRole(page,'gildong');
  await page.locator('[data-action=start-solo]').click(); await read(); await page.locator('[data-character=begin]').click();
  for(const action of ['g-hard','gd-end-early','gd-leave','gd-hope']) {
    await read();
    if(await page.locator('[data-conversation=choose]:visible').count()) await page.locator('[data-conversation=choose]').click();
    await page.locator(`[name=character-action][value=${action}]`).check(); await page.locator('[data-character=commit]').click();
  }
  await read(); await page.locator('[data-character=original]').click();
  for(let i=0; i<10 && !await page.locator('.experience-finish').count(); i++) await page.locator('[data-character=next]').click();
  result.checks.push('Actual book/role selection and four-turn linked conversation reached original reading');
  for(const topic of [1,2]) {
    await page.locator('[data-reflection=resources]').click();
    await page.locator('.character-extra-readings > summary').click();
    await page.locator(`[data-character=topic][data-topic="${topic}"]`).click();
    const text = await page.locator('.palace-source-text').innerText();
    assert.match(text, topic===1 ? /어머니 곁을 떠나려/ : /소인|소자/);
    await capture('source-topic-'+topic);
    if(topic===1) {
      await page.locator('[data-character=source-next]').click();
      assert.match(await page.locator('.palace-source-text').innerText(),/마음을 태우느냐/);
      await capture('mother-response-source');
    }
    if(topic===2) {
      assert.match(await page.locator('[data-comparison-panel=source]').innerText(), /앞서 고른 말의 결과가 아니에요|체험보다 뒤/);
      for (const viewport of [{width:1024,height:768},{width:1366,height:768},{width:390,height:844}]) {
        await page.setViewportSize(viewport);
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        const panel=page.locator('[data-comparison-panel=source]');
        await panel.evaluate(el=>el.scrollTop=0);
        await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
        const visible=await panel.evaluate(el=>{
          const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let quote;
          while(walker.nextNode()){if(walker.currentNode.textContent.includes('소자가 품은 한')){quote=walker.currentNode;break;}}
          const range=document.createRange();if(quote)range.selectNodeContents(quote);
          const box=quote?range.getBoundingClientRect():null,bounds=el.getBoundingClientRect();
          return {quote:box?{top:box.top,bottom:box.bottom}:null,panel:{top:bounds.top,bottom:bounds.bottom}};
        });
        assert(visible.quote && visible.quote.top>=visible.panel.top && visible.quote.bottom<=visible.panel.bottom,'소자 대목은 스크롤 전에 보여야 한다');
        result.checks.push({keyPassageBeforeScroll:visible,viewport});
        await capture('key-passage-'+viewport.width);
        await panel.focus(); await page.keyboard.press('End');
        await page.waitForFunction(() => {
          const el=document.querySelector('[data-comparison-panel=source]');
          return el.scrollHeight-el.clientHeight-el.scrollTop < 2;
        });
        const metrics=await panel.evaluate(el=>({width:innerWidth,height:innerHeight,scrollHeight:el.scrollHeight,clientHeight:el.clientHeight,scrollTop:el.scrollTop,scrollbarWidth:el.offsetWidth-el.clientWidth}));
        assert(metrics.scrollHeight-metrics.clientHeight-metrics.scrollTop < 2);
        result.checks.push({readingEnd:metrics});
        await capture('reading-end-'+viewport.width);
      }
      await page.setViewportSize({width:1024,height:768});
      await page.locator('[data-character=source-prev]').click();
      assert.match(await page.locator('.palace-source-text').innerText(),/소인/);await capture('farewell-first-page');
      await page.locator('[data-character=source-next]').click();
      assert.match(await page.locator('.palace-source-text').innerText(),/소자/);
      await page.locator('[data-character=source-next]').click();
      assert.match(await page.locator('.palace-source-text').innerText(),/어머니|이별/);
      await capture('farewell-mother');
    }
  }
  result.checks.push('Mother source and later permission/farewell pages displayed through actual controls');
  const next = page.locator('[data-reflection=next]:visible'); if(await next.count()) await next.click();
  await page.locator('[data-reflection=write]').click();
  const thought='달밤과 이별할 때 아버지를 부르는 말이 다르게 들린다.';
  await page.locator('#character-reflection').fill(thought); await capture('writing');
  await page.reload(); await page.locator('[data-record-action=resume]').click();
  if(await page.locator('[data-reflection=next]:visible').count()) await page.locator('[data-reflection=next]').click();
  await page.locator('[data-reflection=write]').click(); assert.equal(await page.locator('#character-reflection').inputValue(),thought);
  await page.locator('[data-record-action=finish-activity]').click();
  await page.locator('.experience-done').waitFor();
  await page.locator('.perspective-after > summary').click();
  assert(await page.locator('a[href="#character-experience:honggildong-v3/father"]').isVisible());
  await page.locator('a[href="#character-experience:honggildong-v3/father"]').click();
  await page.locator('[data-character=begin]').waitFor();await read();await page.locator('[data-character=begin]').click();await read();
  assert(await page.locator('[name=character-action]').count()>0);
  result.checks.push('Father perspective link opened actual playable conversation');
  await page.goto(origin+'/#records');await page.locator('[data-action=read-experience-record]').click();await page.reload();
  assert.match(await page.locator('#experience').innerText(),new RegExp(thought));
  result.checks.push('Thought survived reload, finish and saved-record reopening; father perspective link available');

  const oldContext=await browser.newContext({viewport:{width:1024,height:768},reducedMotion:'reduce'});
  const oldPage=await oldContext.newPage();oldPage.setDefaultTimeout(12000);await oldPage.goto(origin);
  const oldRecord=await oldPage.evaluate(async()=>{
    const {CharacterExperience}=await import('/character-experience.js');const {ExperienceRecords}=await import('/experience-records.js');
    const {gildongConversationV3}=await import('/character-experience-data.js');const {speakAsCharacter,characterChoices}=await import('/character-experience-engine.js');
    const store=new ExperienceRecords(localStorage),ui=new CharacterExperience(store);ui.configure(gildongConversationV3);
    ui.attempt=speakAsCharacter(ui.work,ui.attempt,characterChoices(ui.work,ui.attempt)[0].id,'예전에 아버지께 한 말');ui.page='play';ui.persist();return store.get(ui.attempt.id);
  });
  assert(oldRecord?.script.startsWith('gildong-conversation-v3#'));
  await oldPage.reload();
  for(const action of ['resume','start-new']){
    await oldPage.goto(origin+'/#solo');await openSoloBook(oldPage,'honggildong-v3');await selectSoloRole(oldPage,'gildong');await oldPage.locator('[data-action=start-solo]').click();
    await oldPage.locator(`[data-record-action=${action}]`).click();
    if(action==='resume')assert.match(await oldPage.locator('#experience').innerText(),/길동|아버지/);
  }
  await oldPage.locator('[data-character=begin]').waitFor();
  const oldTransition=await oldPage.evaluate(async id=>{
    const {ExperienceRecords}=await import('/experience-records.js');const {characterWorkFor}=await import('/character-experience-data.js');
    return {previous:new ExperienceRecords(localStorage).get(id),current:characterWorkFor('honggildong-v3','gildong').version};
  },oldRecord.id);
  assert.deepEqual(oldTransition.previous,oldRecord);assert.equal(oldTransition.current,'gildong-linked-scenes-v2');
  await oldPage.screenshot({path:fileURLToPath(new URL('old-resume-then-new.png',out))});
  result.checks.push('Old Gildong v3 resumed via book controls; new start retains old record and selects linked v2');
  const teacherContext = await browser.newContext({viewport:{width:1366,height:768},reducedMotion:'reduce'});
  const teacher = await teacherContext.newPage(); teacher.setDefaultTimeout(12000);
  await teacher.goto(origin+'/classroom.html');
  await teacher.locator('[name=episode][value=honggildong-v3]').check();
  await teacher.locator('[name=role][value=gildong]').check(); await teacher.fill('#teacher-groups','1');
  await teacher.locator('#teacher-create button[type=submit]').click(); await teacher.locator('.join-code').waitFor();
  const code=(await teacher.locator('.join-code').innerText()).trim();
  assert.equal(Object.values(store.classrooms)[0].activityVersion,'gildong-dialogue-v1');
  const student = await (await browser.newContext({viewport:{width:1024,height:768}})).newPage(); student.setDefaultTimeout(12000);
  await student.goto(origin); await student.locator('[data-class-entry]').click();
  await student.fill('#class-code-input',code); await student.locator('#class-code button').click();
  await student.fill('#class-name','검증학생'); await student.selectOption('#class-group','1'); await student.locator('#class-join button').click();
  await student.locator('[data-dialogue=ready]').waitFor(); await student.reload(); await student.locator('[data-dialogue=ready]').waitFor();
  const snapshot=await student.evaluate(async()=>(await import('/room-client.js')).roomClient.snapshot);
  assert.equal(snapshot.contentDigest,'gildong-conversation-v3#7e3980f8');
  await student.screenshot({path:fileURLToPath(new URL('class-rejoined.png',out))});
  result.checks.push('Teacher created actual Gildong classroom; student joined and reloaded with unchanged classroom digest');
  assert.deepEqual(result.errors,[]); result.pass=true;
} catch(error) {
  result.failure=error.stack; await capture('failure'); process.exitCode=1;
} finally {
  await writeFile(new URL('depth-results.json',out),JSON.stringify(result,null,2));
  console.log(JSON.stringify(result)); await browser.close(); server.closeAllConnections(); await new Promise(resolve=>server.close(resolve));
}
