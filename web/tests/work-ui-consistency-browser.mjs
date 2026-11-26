import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
import {rolePaths} from '../dist/role-paths.js';
const out=process.env.IYAGI_QA_OUTPUT;assert(out);await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base=`http://127.0.0.1:${server.address().port}`,browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const result={short:[],connected:[],errors:[],scope:'Chrome viewport emulation, no student or physical device observation'};
async function toChoice(p){for(let n=0;n<30;n++){
 if(await p.locator('[name=character-action]:visible,[name=palace-action]:visible').count())return;
 const b=p.locator('[data-first-reading=next]:visible,[data-first-reading=start]:visible,[data-conversation=next]:visible,[data-character=begin]:visible,[data-palace=begin]:visible,[data-palace=opening-next]:visible').first();await b.waitFor();await b.click();
}throw Error('could not reach choice');}
try{
 for(const viewport of [{width:1024,height:768},{width:1366,height:768},{width:768,height:1024},{width:390,height:844}]){
  let geometry;
  for(const [id,path]of Object.entries(rolePaths))for(const role of [path.main,...path.contrast]){
   const c=await browser.newContext({viewport,reducedMotion:'reduce'}),p=await c.newPage();p.setDefaultTimeout(12000);p.on('pageerror',e=>result.errors.push(e.message));
   await p.goto(base+(role==='rabbit'?'/#tokki-experience':`/#character-experience:${id}/${role}`));await toChoice(p);
   assert.equal(await p.locator('.conversation-stage').count(),1);assert((await p.locator('.conversation-stage').evaluate(e=>getComputedStyle(e).fontFamily)).includes('Experience Reading'));assert(!p.url().includes('prince-three-nights'));
   assert.equal(await p.locator('.conversation-choice-dialog').count(),0);
   assert(await p.locator('.conversation-actions').isVisible());
   const dims=await p.locator('.conversation-stage').evaluate(e=>({display:getComputedStyle(e).display,columns:getComputedStyle(e).gridTemplateColumns.split(' ').length,art:e.querySelector('.conversation-art').getBoundingClientRect().width}));
   if(viewport.width>viewport.height){assert.equal(dims.columns,2);geometry??=dims.display;assert.equal(dims.display,geometry);}
   assert(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)),`${role}: overflow`);
   const radio=p.locator('[name=character-action]:visible,[name=palace-action]:visible').first();await radio.check();
   const send=p.locator('[data-character=commit]:visible,[data-palace=commit]:visible').first();await send.scrollIntoViewIfNeeded();assert(await send.isEnabled());await send.click();
   assert(await p.locator('.conversation-mine').isVisible());
   if(role===path.main)await p.screenshot({path:`${out}/${id}-${viewport.width}.png`,fullPage:true});
   result.short.push({id,role,...viewport,inlineChoices:true,commonColumns:dims.columns,sent:true});await c.close();
  }
 }
 for(const id of Object.keys(rolePaths))for(const seat of [0,1]){
  const c=await browser.newContext({viewport:{width:1024,height:768},reducedMotion:'reduce'}),p=await c.newPage();p.on('pageerror',e=>result.errors.push(e.message));
  await p.goto(`${base}/ensemble.html?solo=${id}&seat=${seat}`);await p.locator('.first-reading-stage').waitFor();
  while(await p.locator('[data-first-reading=next]').count())await p.locator('[data-first-reading=next]').click();
  if (await p.locator('#first-reading-note-summary').count()) await p.locator('#first-reading-note-summary').click();
  await p.locator('#first-reading-note').fill('처음 떠오른 생각');await p.locator('[data-first-reading=start]').click();await p.locator('#stage-title').waitFor();
  const before=await p.locator('#stage-title').innerText();await p.getByRole('button',{name:'설정',exact:true}).click();await p.locator('#experience-text-size').selectOption('125');await p.locator('#experience-spacing').selectOption('wide');await p.keyboard.press('Escape');
  assert.equal(await p.locator('#stage-title').innerText(),before);await p.reload();assert.equal(await p.evaluate(()=>document.documentElement.style.getPropertyValue('--read-scale')),'1.25');
  assert(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)));await p.goto(base+'/#solo');assert.equal(await p.locator('#text-size').inputValue(),'125');
  result.connected.push({id,seat,firstReading:true,settingsPersistedAcrossRoutes:true});await c.close();
 }
 assert.deepEqual(result.errors,[]);result.passed=true;
}finally{await writeFile(`${out}/results.json`,JSON.stringify(result,null,2));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
console.log(JSON.stringify({passed:result.passed,short:result.short.length,connected:result.connected.length,errors:result.errors}));
