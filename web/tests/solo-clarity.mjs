import assert from 'node:assert/strict';
import {mkdir, writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
import {episodes} from '../dist/episode-registry.js';
const out=new URL('../../output/development/solo-ux-clarity-2026-11-11/implementation/verification/',import.meta.url);
await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const result={checks:[],layouts:[],errors:[]};
async function advance(p){for(let i=0;i<12;i++){const next=p.locator('[data-conversation=next]:visible');if(!await next.count())return;await next.click();}throw Error('reading loop');}
async function measure(p,label,strict){
 await p.evaluate(()=>document.fonts.ready);
 const data=await p.evaluate(()=>{
  const pane=document.querySelector('.experience');
  const els=[...document.querySelectorAll('.conversation-mine,.conversation-other,.conversation-narration,.conversation-actions')].filter(e=>e.checkVisibility());
  const boxes=els.map(e=>({name:e.className,top:e.getBoundingClientRect().top,bottom:e.getBoundingClientRect().bottom}));
  return {scroll:pane.scrollHeight-pane.clientHeight,overflow:document.documentElement.scrollWidth-innerWidth,boxes};
 });
 result.layouts.push({label,...data});assert(data.overflow<=1,label+' horizontal overflow');
 if(strict && data.scroll>1) await p.screenshot({path:fileURLToPath(new URL('overflow.png',out))});
 if(strict)assert(data.scroll<=1,label+' vertical scroll '+data.scroll);
 const own=data.boxes.find(b=>b.name==='conversation-mine'),other=data.boxes.find(b=>b.name==='conversation-other');
 if(own&&other)assert(own.bottom<=other.top,label+' own speech before response');
}
try{
 for(const viewport of [{width:1024,height:768},{width:1366,height:768},{width:768,height:1024},{width:390,height:844}]){
  for(const episode of episodes)for(const role of episode.roles){
   if(viewport.width===390&&!['shirt-changnam','father','rabbit','emperor-minister'].includes(role.id))continue;
   const context=await browser.newContext({viewport,reducedMotion:'reduce'}),p=await context.newPage();p.on('pageerror',e=>result.errors.push(e.message));
   const rabbit=episode.id==='palace-draft-v4'&&role.id==='rabbit';
   const prefix=rabbit?'palace':'character';const key=`${viewport.width}-${role.id}`;
   await p.goto(`http://127.0.0.1:${server.address().port}/${rabbit?'#tokki-experience':`#character-experience:${episode.id}/${role.id}`}`);
   if(rabbit)await p.locator('[data-palace=begin]').click();
   await p.waitForSelector('.conversation-stage');await advance(p);
   await measure(p,key+'/opening',viewport.width>=1000);
   await p.locator(rabbit?'[data-palace=opening-next]':'[data-character=begin]').click();await advance(p);
   await measure(p,key+'/choose',viewport.width>=1000);
   const radios=p.locator(`input[name=${prefix}-action]:visible`);const count=await radios.count();assert(count>0,key);
   const spans=p.locator('form.palace-choices [data-choice-speech]');
   assert(await spans.evaluateAll(ns=>ns.every(n=>n.textContent===n.dataset.choiceSpeech)),key+' exact sentences');
   const commit=p.locator(`[data-${prefix}=commit]`);assert(await commit.isDisabled(),key+' no default');
   const rev=()=>p.locator('.palace-sheet').getAttribute(`data-${prefix}-revision`);const before=await rev();
   await radios.first().focus();await p.keyboard.press('Space');
   assert.equal(await rev(),before,key+' selection is not submission');
   assert.equal(await radios.count(),count,key+' choices remain');
   assert(await radios.first().evaluate(e=>document.activeElement===e),key+' keep radio focus');
   if(count>1){await p.keyboard.press('ArrowRight');assert(await radios.nth(1).isChecked(),key+' native arrows');}
   const sentence=await p.locator(`input[name=${prefix}-action]:checked`).evaluate(e=>e.labels[0].querySelector('span').textContent);
   if(role.id==='shirt-changnam'&&viewport.width===1024)await p.screenshot({path:fileURLToPath(new URL('changnam-choice.png',out))});
   await commit.click();
   assert.notEqual(await rev(),before,key+' explicit submission');
   // Some branches narrate an action before the speaker replies; advance only to that reply.
   for(let i=0;i<6&&!await p.locator('.conversation-other').isVisible();i++){
    const next=p.locator('[data-conversation=next]:visible');if(!await next.count())break;await next.click();
   }
   assert((await p.locator('.conversation-mine').textContent()).includes(sentence),key+' sent sentence unchanged');
   await measure(p,key+'/reply',viewport.width>=1000);
   if(role.id==='shirt-changnam'&&viewport.width===1024)await p.screenshot({path:fileURLToPath(new URL('changnam-response.png',out))});
   await advance(p);
   if(await p.locator(`input[name=${prefix}-action]:visible`).count()){
    await p.locator(`input[name=${prefix}-action]:visible`).first().check();
    await p.locator(rabbit?'[data-palace=edit-speech]':'[data-character=edit]').click();
    const input=p.locator(rabbit?'#palace-authored':'#character-authored');assert(await input.isVisible());
    const draft='제 이야기를 먼저 끝까지 들어 주세요.';await input.fill(draft);
    await p.setViewportSize({...viewport,width:viewport.width-20});assert.equal(await input.inputValue(),draft);await p.setViewportSize(viewport);
    if(role.id==='shirt-changnam'){await p.reload();await p.locator('[data-record-action=resume]').click();assert.equal(await input.inputValue(),draft);}
    await p.keyboard.press('Escape');assert(!await p.locator('dialog[open]').count());
    await p.locator(rabbit?'[data-palace=edit-speech]':'[data-character=edit]').click();assert.equal(await input.inputValue(),draft);
    const draftRevision=await rev();await input.fill('');assert(await p.locator(`[data-${prefix}=commit]`).isDisabled());assert.equal(await rev(),draftRevision);
    await input.fill(draft);await p.locator(`[data-${prefix}=commit]`).click();
    assert((await p.locator('.conversation-mine').textContent()).includes(draft),key+' authored speech saved');
   }
   result.checks.push(key);await context.close();
  }
 }
 assert.deepEqual(result.errors,[]);console.log(result.checks.length+' role/viewport journeys passed');
}finally{await writeFile(new URL('results.json',out),JSON.stringify(result,null,2));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
