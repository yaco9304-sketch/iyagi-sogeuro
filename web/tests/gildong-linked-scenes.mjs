import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
const out=new URL('../../output/development/literary-refinement-2026-11-12/gildong-candidate/',import.meta.url);await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'}),errors=[],checks=[];
async function next(p){for(let n=0;n<12&&await p.locator('[data-conversation=next]:visible').count();n++)await p.locator('[data-conversation=next]').click();}
try{
 for(const [width,height] of [[1024,768],[1366,768],[390,844]]){
  const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'}),p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));
  await p.goto(`http://127.0.0.1:${server.address().port}/#character-experience:honggildong-v3/gildong`);
  await p.locator('.conversation-stage').waitFor();
  await p.evaluate(async()=>{
   const [{CharacterExperience},{characterWorkFor},{createGildongLinkedScenes},{mountConversationStage}]=await Promise.all([import('/character-experience.js'),import('/character-experience-data.js'),import('/gildong-linked-scenes.js'),import('/conversation-stage.js')]);
   const work=createGildongLinkedScenes(characterWorkFor('honggildong-v3','gildong'),characterWorkFor('honggildong-v3','mother').readings[0]);
   const root=document.querySelector('#experience');
   const ui=new CharacterExperience();ui.configure(work);ui.page='play';window.candidate=ui;
   function draw(){root.innerHTML=ui.view();ui.mount(root,draw);mountConversationStage(root,ui);}draw();
  });
  await next(p);await p.locator('[name=character-action][value=g-hard]').check();await p.locator('[data-character=commit]').click();await next(p);
  await p.locator('[name=character-action][value=gd-end-early]').check();await p.locator('[data-character=commit]').click();
  assert.match(await p.locator('.conversation-art img').getAttribute('src'),/father-pov/,'previous reply remains with father');
  assert.match(await p.locator('.conversation-other').innerText(),/父|아버지/);
  await p.locator('.conversation-art img').evaluate(img=>img.decode());
  assert(await p.locator('.conversation-art img').isVisible());
  await p.screenshot({path:fileURLToPath(new URL(`father-reply-${width}.png`,out))});
  await next(p);assert.match(await p.locator('.conversation-art img').getAttribute('src'),/mother-pov/);
  assert.match(await p.locator('.conversation-narration').innerText(),/다른 날, 어머니 방/);
  assert.match(await p.locator('.conversation-narration').innerText(),/그날 내가 한 말: 말씀드리고 싶은/);
  await p.locator('.conversation-art img').evaluate(img=>img.decode());
  assert(await p.locator('.conversation-art img').isVisible());
  await p.screenshot({path:fileURLToPath(new URL(`mother-next-day-${width}.png`,out))});
  await p.locator('[name=character-action][value=gd-pause]').check();await p.locator('[data-character=commit]').click();await next(p);
  assert.match(await p.locator('.conversation-narration').innerText(),/떠날 뜻을 말하지 않은/);
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  checks.push({width,height,previousReplyImage:true,nextDayImage:true,withheldIntent:true});await context.close();
 }
 assert.deepEqual(errors,[]);console.log('Linked-scene candidate: three viewports preserve prior speaker image and switch at next-day narration.');
}finally{await writeFile(new URL('results.json',out),JSON.stringify({scope:'Candidate component harness, not production route',checks,errors},null,2));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
