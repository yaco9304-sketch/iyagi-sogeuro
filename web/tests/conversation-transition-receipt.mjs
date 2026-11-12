import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
const out=new URL('../../output/development/solo-ux-clarity-2026-11-11/implementation/main-followup/',import.meta.url);
await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const results=[];const errors=[];
const cases=[
 {route:'happy-prince-v1/prince-statue',actions:['p-ruby','p-night'],transition:'제비가 날아간 뒤'},
 {route:'emperor-clothes-v1/emperor-minister',actions:['e-unseen','e-who','e-report-seen'],transition:'임금은 한동안 말이 없다'},
];
async function read(page){for(let n=0;n<14;n++){const next=page.locator('[data-conversation=next]:visible');if(!await next.count())return;await next.click();}throw Error('reading loop');}
try{
 for(const viewport of [{width:1024,height:768},{width:1366,height:768},{width:768,height:1024},{width:390,height:844}])for(const test of cases)for(const authored of [false,true]){
  const context=await browser.newContext({viewport,reducedMotion:'reduce'}),page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/#character-experience:${test.route}`);await page.locator('[data-character=begin]').click();
  let sentence;
  for(let i=0;i<test.actions.length;i++){
   await read(page);const option=page.locator(`input[name=character-action][value="${test.actions[i]}"]`);await option.check();sentence=await option.evaluate(e=>e.labels[0].querySelector('[data-choice-speech]').textContent);
   if(authored&&i===test.actions.length-1){await page.locator('[data-character=edit]').click();sentence='제가 보고 들은 일을 생각해 보았습니다. '+ '조금 더 제 말을 들어 주시겠습니까? '.repeat(5);sentence=sentence.slice(0,100);await page.locator('#character-authored').fill(sentence);}
   await page.locator('[data-character=commit]').click();
  }
  await page.evaluate(()=>document.fonts.ready);await page.locator('.conversation-art img').evaluate(e=>e.decode());
  const label=`${test.route.split('/')[1]}-${viewport.width}-${authored?'authored':'example'}`;
  assert((await page.locator('.conversation-narration').innerText()).includes(test.transition),label+' correct branch');
  await page.screenshot({path:fileURLToPath(new URL(`${label}.png`,out))});
  assert(await page.locator('.conversation-mine').isVisible(),label+' sent speech must appear before a silent/time transition');
  assert((await page.locator('.conversation-mine').innerText()).includes(sentence),label+' preserve actual sent speech');
  const measure=await page.evaluate(()=>{const mine=document.querySelector('.conversation-mine').getBoundingClientRect(),narration=document.querySelector('.conversation-narration').getBoundingClientRect(),pane=document.querySelector('.experience');return {mineBottom:mine.bottom,narrationTop:narration.top,horizontal:document.documentElement.scrollWidth-innerWidth,scroll:pane.scrollHeight-pane.clientHeight,transitionFont:parseFloat(getComputedStyle(document.querySelector('.character-transition')).fontSize)};});
  assert(measure.mineBottom<=measure.narrationTop,label+' chronological order');assert.equal(measure.horizontal,0,label+' no horizontal overflow');assert(measure.transitionFont>=22,label+' transition uses readable body type');if(viewport.width>=1000)assert(measure.scroll<=1,label+' no default desktop scroll');
  assert(await page.locator('.conversation-mine').evaluate(e=>document.activeElement===e),label+' focus starts with sent speech');
  await page.locator('[data-conversation=next]').click();await page.locator('[data-conversation=previous]').click();assert(await page.locator('.conversation-mine').isVisible(),label+' reread restores own speech');
  await read(page);assert(!await page.locator('.conversation-mine').isVisible(),label+' later situation does not repeat sent speech');
  await page.locator('[data-conversation=own-line]').click();assert((await page.locator('.conversation-own-dialog').innerText()).includes(sentence),label+' own speech remains available');await page.keyboard.press('Escape');
  results.push({label,...measure});await context.close();
 }
 assert.deepEqual(errors,[]);console.log(`${results.length} silent/time-transition journeys passed`);
}finally{await writeFile(new URL('transition-results.json',out),JSON.stringify({results,errors},null,2));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
