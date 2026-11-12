import { openRoomCreate } from './room-entry-journey.mjs';
import { ownThought } from './reading-steps.mjs';
import { openSoloBook, ensureSoloBook } from './book-selection-journey.mjs';
import { legacyCreation } from './legacy-browser.mjs';
import { chromium } from 'playwright-core';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import assert from 'node:assert/strict';
const run = process.argv[2];
const state = join(process.env.TMPDIR || tmpdir(), 'iyagi-verify', run);
const port = (await readFile(join(state, 'port'), 'utf8')).trim();
const origin = `http://127.0.0.1:${port}`;
const out = `output/verify/${run}/redesign`;
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const evidence = { screenshots: [], errors: [], result: 'running' };
const sizes = [[1440,900],[1024,768],[390,844],[360,740]];
const variants = ['normal','contrast','125','200'];
const click = (p,a) => p.locator(`[data-action="${a}"]`).click();
async function captureFrame(p,name,prefix) {
  await p.evaluate(async()=>{window.scrollTo(0,0);await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
  const data = await p.evaluate(()=>{
    const text=[]; const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    while(walker.nextNode()) {
      const n=walker.currentNode,e=n.parentElement;
      if(!n.textContent.trim() || !e.closest('#experience, .utility-nav') || e.closest('[hidden], .sr-only, [aria-hidden="true"], script, style'))continue;
      if(!e.checkVisibility({checkVisibilityCSS:true,checkOpacity:true}))continue;
      const st=getComputedStyle(e); if(st.visibility!=='visible'||st.display==='none'||st.opacity==='0')continue;
      const range=document.createRange();range.selectNodeContents(n);
      for(const raw of range.getClientRects()){ const clip=e.closest('#experience')?.getBoundingClientRect(); const r={x:raw.x,y:Math.max(raw.y,clip?.top??0),width:raw.width,height:Math.max(0,Math.min(raw.bottom,clip?.bottom??innerHeight)-Math.max(raw.top,clip?.top??0))};if(r.width>1&&r.height>1)text.push({text:n.textContent.trim(),color:st.color,fontSize:parseFloat(st.fontSize),fontWeight:parseInt(st.fontWeight)||400,rect:{x:r.x+scrollX,y:r.y+scrollY,w:r.width,h:r.height}});}
    }
    const layers=document.querySelector('.preparation-page .book-copy');
    return {experienceWidth:document.querySelector('#experience').clientWidth,experienceScrollWidth:document.querySelector('#experience').scrollWidth,text,width:innerWidth,height:innerHeight,documentWidth:document.documentElement.scrollWidth,documentHeight:document.documentElement.scrollHeight,layers:layers?[...layers.children].filter(e=>e.getBoundingClientRect().height>0).map(e=>e.className):null,background:getComputedStyle(document.body,'::before').backgroundImage,videoPaused:document.querySelector('.story-video').paused};
  });
  assert(data.documentWidth<=data.width, `${prefix}/${name}: horizontal overflow ${data.documentWidth}`);
  assert(data.experienceScrollWidth<=data.experienceWidth+1, `${prefix}/${name}: reading pane horizontal overflow`);
  assert(data.text.every(t=>t.rect.x>=-1&&t.rect.x+t.rect.w<=data.width+1), `${prefix}/${name}: text extends outside viewport`);
  if(data.layers)assert(data.layers.length<=5, `preparation has ${data.layers.length} layers`);
  if(!name.startsWith('landing'))assert(data.videoPaused,'inner page video must pause');
  const file=`${prefix}-${name}`;
  await p.screenshot({path:`${out}/${file}.png`,fullPage:true});
  if(!name.startsWith('landing')){
    const style=await p.addStyleTag({content:'#experience *, .utility-nav * {color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;}'});
    await p.screenshot({path:`${out}/${file}-background.png`,fullPage:true});await style.evaluate(e=>e.remove());
  }
  evidence.screenshots.push({file,name,...data});
  await writeFile(`${out}/evidence.json`,JSON.stringify(evidence,null,2));
}
async function capture(p,name,prefix) {
 const selectors={characters:'.role-picker',scene:'.scene-reading',response:'.chosen-action',retrospect:'.event-page',original:'.original-columns',interpretation:'.interpretation-picker, .interpretation-passage',thought:'#reflection',finish:'.finish-actions',record:'.event-page',records:'.record-item','group-entry':'[data-action="room-work"]',lobby:'.lobby-list','group-scene':'.scene-reading'};
 if(name==='record')await p.waitForURL(/#record:/);
 if(name==='records')await p.waitForURL('**/#records');
 if(selectors[name])await p.locator(selectors[name]).first().waitFor();
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const size=await p.evaluate(()=>{const e=document.querySelector('#experience');e.scrollTop=0;return {height:e.clientHeight,total:e.scrollHeight};});
 await captureFrame(p,name,prefix);
 if(name==='landing')return;
 let index=1;
 for(let top=Math.max(1,size.height-100);top<size.total;top+=Math.max(1,size.height-100)){
  const actual=await p.evaluate(y=>{const e=document.querySelector('#experience');e.scrollTop=y;return e.scrollTop;},top);
  await captureFrame(p,`${name}-scroll-${index++}`,prefix);
  if(actual+size.height>=size.total-1)break;
 }
 await p.evaluate(()=>document.querySelector('#experience').scrollTop=0);
}
async function settings(p,variant){
 if(variant==='normal')return;
 await p.getByRole('button',{name:'설정',exact:true}).click();
 if(variant==='contrast'){await p.locator('[data-setting-page="reading"]').click();await p.selectOption('#reading-background','contrast');}
 else {await p.locator('#text-size').fill('125');await p.locator('#text-size').dispatchEvent('input');}
 await p.keyboard.press('Escape');
 if(variant==='200')await p.evaluate(()=>document.documentElement.style.setProperty('--read-scale','2'));
}
async function command(p,type,role){
 const l=p.locator(`[data-command="${type}"]${role?`[data-role="${role}"]`:''}`);
 const d=l.locator('xpath=ancestor::details[1]');if(await d.count()&&!await d.evaluate(e=>e.open))await d.locator('summary').click();
 await l.click();await p.waitForFunction(()=>!document.body.innerText.includes('전하고 있어요'));
}
try{
 for(const [width,height] of sizes)for(const variant of variants){
  const prefix=`${width}x${height}-${variant}`;
  const c=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});const p=await c.newPage();await legacyCreation(p);p.on('pageerror',e=>evidence.errors.push(e.message));
  await p.goto(origin);await settings(p,variant);
  if(process.argv[3]==='supplemental'){
   const ids=await p.evaluate(async()=>{
    const {createAttempt,submitAction,advance,episodeFor,validAttempt}=await import('/story-engine.js');
    const make=(role,parent=null,finish=true)=>{let a=createAttempt('solo',role,parent);const count=finish?episodeFor(a).scenes.length:1;for(let i=0;i<count;i++)a=advance(submitAction(a,episodeFor(a).scenes[i].choices[0].id));if(finish)a.stage='finish';return a;};
    const first=make('rabbit'),second=make('turtle',first.id),third=make('king',null,false);
    second.memo='친구의 말을 듣고 생각을 바꾸었어요.';
    if(![first,second,third].every(validAttempt))throw Error('invalid supplemental fixture');
    localStorage.setItem('iyagi-attempts-v1',JSON.stringify({version:1,activeId:third.id,attempts:[first,second,third]}));return {first:first.id,second:second.id};
   });
   await p.reload();if(variant==='200')await p.evaluate(()=>document.documentElement.style.setProperty('--read-scale','2'));
   await p.locator('[data-mode="solo"]').click();await p.locator('[data-action="resume"]').waitFor();await capture(p,'resume',prefix);
   await p.goto(`${origin}/#compare:${ids.second}:${ids.first}`);await p.locator('.comparison-select').waitFor();await capture(p,'compare',prefix);
   await p.locator('.comparison-select summary').click();await capture(p,'compare-picker',prefix);await p.locator('.comparison-select summary').click();
   while(!await p.locator('[data-action="next-comparison"]').isDisabled())await click(p,'next-comparison');
   await click(p,'comparison-thought');await p.locator('#comparison-reflection').waitFor();await capture(p,'compare-thought',prefix);
   await c.close();console.log(prefix,'supplemental captured');continue;
  }
  if(variant==='normal')await capture(p,'landing',prefix);
  await p.locator('[data-mode="solo"]').click();await openSoloBook(p);await p.locator('.role-picker').waitFor();await capture(p,'characters',prefix);
  await click(p,'start-solo');await p.locator('.scene-reading').waitFor();await capture(p,'scene',prefix);
  await p.locator('[name="choice"]').first().check();await click(p,'confirm');await capture(p,'response',prefix);await click(p,'next');
  for(let i=0;i<3;i++){await click(p,'program');await click(p,'next');}
  await capture(p,'retrospect',prefix);await click(p,'open-original');await capture(p,'original',prefix);await ownThought(p);await capture(p,'interpretation',prefix);
  await p.fill('#reflection','친구의 말을 듣고 다시 생각했어요.');await capture(p,'thought',prefix);
  await click(p,'reading-reason');await click(p,'finish');await capture(p,'finish',prefix);await click(p,'retry');await p.locator('[data-action="cancel-retry"]').waitFor();await capture(p,'retry',prefix);await click(p,'cancel-retry');await p.locator('.finish-actions').waitFor();await click(p,'read-record');await capture(p,'record',prefix);
  await p.locator('.chapter-nav a[href="#records"]').click();await capture(p,'records',prefix);
  await p.locator('.chapter-nav a[href="#"]').click();await p.locator('[data-class-entry]').click();await p.locator('.class-entry-footer a[href="#group"]').click();await capture(p,'group-entry',prefix);
  await openRoomCreate(p);await p.fill('#room-nickname','하나');await p.locator('#room-entry button[type="submit"]').click();await p.locator('.lobby-list').waitFor();
  await command(p,'role','rabbit');await capture(p,'lobby',prefix);
  const code=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('iyagi-room-v1')).code);
  const guestContext=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});const guest=await guestContext.newPage();guest.on('pageerror',e=>evidence.errors.push(e.message));
  await guest.goto(origin);await settings(guest,variant);await guest.locator('[data-class-entry]').click();await guest.locator('.class-entry-footer a[href="#group"]').click();await click(guest,'entry-join');await guest.locator('#room-code').waitFor();await capture(guest,'group-join',prefix);
  await guest.fill('#room-nickname','두나');await guest.fill('#room-code',code);await guest.locator('#room-entry button[type="submit"]').click();await guest.locator('.lobby-list').waitFor();await command(guest,'role','turtle');await capture(guest,'guest-lobby',prefix);
  assert.equal(await guest.locator('.story-button.primary').innerText(),'준비됐어요');
  await command(guest,'ready');await capture(guest,'guest-ready',prefix);
  // Two real browsers and two existing program seats; test:four verifies four humans.
  await p.locator('.lobby-row').filter({has:p.locator('[data-portrait="turtle"]')}).getByText('준비됨',{exact:true}).waitFor();
  for(const role of ['king','minister']){await command(p,'npc',role);await p.locator(`[data-command="release-npc"][data-role="${role}"]`).waitFor();}
  await command(p,'ready');await capture(p,'host-ready',prefix);await command(p,'start');await p.locator('.scene-reading').waitFor();await capture(p,'group-scene',prefix);await guest.locator('.scene-reading').waitFor();await capture(guest,'guest-waiting',prefix);
  await p.locator('[name="room-choice"]').first().check();await command(p,'action');await guest.locator('.chosen-action').waitFor();await capture(guest,'guest-response',prefix);
  await command(p,'pause');await guest.locator('.room-error').waitFor();await capture(guest,'guest-paused',prefix);await capture(p,'host-paused',prefix);
  await guestContext.close();
  await c.close();console.log(prefix,'captured');
 }
 assert.deepEqual(evidence.errors,[]);evidence.result='pass';
}catch(e){evidence.result='fail';evidence.error=e.stack;console.error(e);process.exitCode=1;}
finally{await writeFile(`${out}/evidence.json`,JSON.stringify(evidence,null,2));await browser.close();}
