import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
import {openSoloBook,selectSoloRole} from './book-selection-journey.mjs';
const out=process.env.IYAGI_QA_OUTPUT;assert(out);await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const results={cases:[],errors:[],scope:'Local Chrome emulation; actual controls, no student study'};let page;
async function clickVisible(selector){const el=page.locator(selector).filter({visible:true}).first();if(await el.count()){await el.click();return true;}return false;}
async function readToChoices(){for(let i=0;i<10;i++){if(!await clickVisible('[data-conversation=next]'))return;}throw Error('Too many reading frames');}
async function choose(id,action=false){
  await readToChoices();const radio=page.locator(`[name=character-action][value="${id}"]`);await radio.waitFor();
  await radio.focus();await page.keyboard.press('Space');
  const commit=page.locator('[data-character=commit]');
  assert.equal(await commit.innerText(),action?'이렇게 하기':'이렇게 말하기');
  if(action)assert(!await page.locator('[data-character=edit]').isVisible());
  await commit.focus();await page.keyboard.press('Enter');
}
async function finishReading(){
  for(let i=0;i<16;i++){
    if(await page.locator('.palace-reflection').count())return;
    if(await clickVisible('[data-conversation=next]'))continue;
    if(await clickVisible('[data-character=original], [data-character=next]'))continue;
    throw Error('Could not reach reflection');
  }throw Error('Reading did not finish');
}
try{
  for(const [width,height] of [[1024,768],[1366,768],[390,844]])for(const ending of ['delivered','holding','waiting-eye']){
    const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});page=await context.newPage();page.setDefaultTimeout(12000);page.on('pageerror',e=>results.errors.push(e.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/#solo`);await openSoloBook(page,'happy-prince-v1');await selectSoloRole(page,'prince-swallow');await page.locator('[data-action=start-solo]').click();
    for(let i=0;i<8&&!await page.locator('.first-reading-stage').count();i++){
      if(await clickVisible('[data-conversation=next]'))continue;
      if(await clickVisible('[data-character=begin]'))continue;
      await page.locator('.palace-sheet').waitFor();
    }
    await page.locator('.first-reading-stage').waitFor();
    while(await page.locator('[data-first-reading=next]').count())await page.locator('[data-first-reading=next]').click();
    await page.locator('#first-reading-note').fill('머물겠다는 말만으로 전달한 것은 아니다.');await page.locator('[data-first-reading=start]').click();
    await choose('sw-task');await choose(ending==='waiting-eye'?'sw-refuse':'sw-agree');
    if(ending==='waiting-eye')await choose('sw-wait-eye',true);
    else{
      await choose('sw-carry-eye',true);await readToChoices();
      assert(await page.locator('.conversation-art img[src$="prince-writer-observation-v1.png"]').isVisible());
      // Resume after taking the eye, before deciding whether to place it.
      await page.reload();await page.locator('[data-record-action=resume]').waitFor();await page.locator('[data-record-action=resume]').click();await readToChoices();
      const active=await page.evaluate(()=>JSON.parse(localStorage.getItem('iyagi-experience-records-v1')).records.find(r=>r.status==='active'));
      assert.equal(active.attempt.state.facts.eyes,1);assert.equal(active.attempt.state.facts.deliveredEye,false);
      await choose(ending==='delivered'?'sw-place-eye':'sw-hold-eye',true);
    }
    await readToChoices();
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    assert((await page.locator('.palace-sheet').innerText()).includes('내가 한 행동'));
    await page.screenshot({path:`${out}/${ending}-${width}.png`,fullPage:true});
    await finishReading();
    const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('iyagi-experience-records-v1')).records.find(r=>r.status==='active'));
    assert.equal(saved.attempt.state.end,ending);assert.equal(saved.attempt.state.facts.deliveredEye,ending==='delivered');
    assert.equal(saved.attempt.state.facts.eyes,ending==='waiting-eye'?2:1);
    if(ending==='delivered'){
      await page.locator('[data-reflection=resources]').click();await page.locator('[data-character=retry-picker]').click();
      await page.locator('dialog:modal [data-character=retry][data-retry-index="3"]').click();
      await choose('sw-hold-eye',true);await readToChoices();await finishReading();
      const records=await page.evaluate(()=>JSON.parse(localStorage.getItem('iyagi-experience-records-v1')).records);
      const retried=records.find(r=>r.parentId===saved.id);assert(retried);
      assert.equal(retried.attempt.state.facts.eyes,1);assert.equal(retried.attempt.state.facts.deliveredEye,false);
      assert.deepEqual(retried.attempt.state.history.slice(0,3),saved.attempt.state.history.slice(0,3));
    }
    results.cases.push({width,height,ending,keyboardActions:true,reloadBeforeDelivery:ending!=='waiting-eye',sameCheckpointRetry:ending==='delivered',originalReading:true});console.log(JSON.stringify(results.cases.at(-1)));await context.close();
  }
  assert.equal(results.cases.length,9);assert.deepEqual(results.errors,[]);results.pass=true;
}catch(error){results.failure=error.stack;process.exitCode=1;if(page)await page.screenshot({path:`${out}/failure.png`,fullPage:true});}
finally{await writeFile(`${out}/results.json`,JSON.stringify(results,null,2));console.log(JSON.stringify({pass:results.pass,count:results.cases.length,errors:results.errors,failure:results.failure}));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
