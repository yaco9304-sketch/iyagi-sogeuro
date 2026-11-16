import assert from 'node:assert/strict';
import {mkdir, writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
const out=new URL('../../output/development/ui-renewal-2026-11-16/long-speech/',import.meta.url);
await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const results=[];
async function advance(p){for(let n=0;n<14;n++){const next=p.locator('[data-conversation=next]:visible');if(!await next.count())return;await next.click();}throw Error('reading stuck');}
async function checkOwnTypography(p){
  const sizes=await p.evaluate(()=>{
    const sample=root=>['.palace-spoken'].map(selector=>{
      const e=document.querySelector(`${root} ${selector}`),style=getComputedStyle(e);
      return {font:style.fontSize,lineHeight:style.lineHeight};
    });
    const d=document.querySelector('.conversation-own-dialog');
    return {bubble:sample('.conversation-mine'),dialog:sample('.conversation-own-dialog'),width:d.scrollWidth-d.clientWidth};
  });
  assert.deepEqual(sizes.dialog,sizes.bubble,'modal keeps speech typography at the selected text size');
  assert(sizes.width<=1,'full-size modal text does not overflow horizontally');
}
async function safeControls(p){
  const controls=p.locator('.conversation-actions label:visible,.conversation-actions button:visible');
  for(let i=0;i<await controls.count();i++){
    await controls.nth(i).scrollIntoViewIfNeeded();
    assert(await controls.nth(i).evaluate(e=>{const r=e.getBoundingClientRect();const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return e===hit||e.contains(hit);}), 'choice/action remains reachable when scrolled');
    assert(await controls.nth(i).evaluate(e=>{const r=e.getBoundingClientRect(),g=document.querySelector('.settings-launcher').getBoundingClientRect();return !(Math.min(r.bottom,g.bottom)>Math.max(r.top,g.top)&&Math.min(r.right,g.right)>Math.max(r.left,g.left));}),'settings must not cover any control');
  }
}
try{
 for(const viewport of [{width:1024,height:768},{width:768,height:1024},{width:1366,height:768}]){
  for(const size of [30,50,70,100])for(const dense of [false,true]){
   const c=await browser.newContext({viewport,reducedMotion:'reduce'}),p=await c.newPage();
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(`http://127.0.0.1:${server.address().port}/#character-experience:honggildong-v3/gildong`);
   await p.waitForSelector('.conversation-stage');await advance(p);await p.locator('[data-character=begin]').click();await advance(p);if(await p.locator('.first-reading-stage').count()){while(await p.locator('[data-first-reading=next]').count())await p.locator('[data-first-reading=next]').click();await p.locator('[data-first-reading=start]').click();await advance(p);}
   await p.locator('input[name=character-action]').last().check();await p.locator('[data-character=edit]').click();
   const text=(dense?'제이야기를먼저끝까지들어주시면좋겠습니다':'제 이야기를 먼저 끝까지 들어 주시면 좋겠습니다. ').repeat(8).slice(0,size);
   await p.locator('#character-authored').fill(text);await p.locator('[data-character=commit]').click();await advance(p);
   assert(await p.locator('.experience').evaluate(e=>e.scrollHeight-e.clientHeight<=1),'normal text fits without scrolling');
   await safeControls(p);
   if(size===100&&dense){
    await p.reload();await p.locator('[data-record-action=resume]').click();await advance(p);
    const own=p.getByRole('button',{name:'방금 내가 한 말 보기',exact:true});
    await own.click();assert((await p.getByRole('dialog',{name:'방금 내가 한 말',exact:true}).textContent()).includes(text));await checkOwnTypography(p);await p.keyboard.press('Escape');
    await p.setViewportSize(viewport.width===768?{width:1024,height:768}:{width:768,height:1024});
    await safeControls(p);
    await p.setViewportSize(viewport);
    await p.getByRole('button',{name:'설정',exact:true}).click();
    await p.locator('#text-size').fill('125');await p.locator('#line-spacing').selectOption('wide');await p.locator('#reading-background').selectOption('contrast');await p.keyboard.press('Escape');
    await advance(p);await safeControls(p);
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'enlarged text no horizontal overflow');
    await own.click();assert((await p.getByRole('dialog',{name:'방금 내가 한 말',exact:true}).textContent()).includes(text));await checkOwnTypography(p);await p.keyboard.press('Escape');
    await p.locator('[data-conversation=previous]').click();
    assert(await p.locator('.conversation-mine').evaluate(e=>getComputedStyle(e).borderTopWidth==='2px'),'high contrast own speech has visible border');
   }
   assert.deepEqual(errors,[]);results.push({viewport,size,dense,reloadRotateContrast:size===100&&dense});await c.close();
  }
 }
 console.log(`${results.length} length/spacing/viewport cases passed; 3 reload, rotation and 125% wide high contrast journeys`);
}finally{await writeFile(new URL('long-speech.json',out),JSON.stringify(results,null,2));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
