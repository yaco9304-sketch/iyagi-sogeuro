// Focused Phase32 proof: actual DOM animation frames and image boundary faults.
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
const run = process.argv[2];
assert(run && process.env.IYAGI_QA_OUTPUT?.startsWith('/'));
const state = join(process.env.TMPDIR || tmpdir(),'iyagi-verify',run);
const origin = `http://127.0.0.1:${(await readFile(join(state,'port'),'utf8')).trim()}`;
assert.notEqual(new URL(origin).port,'4173');
const out = resolve(process.env.IYAGI_QA_OUTPUT); await mkdir(out,{recursive:true});
const proof = {run,origin,checks:[],frames:[],errors:[],note:'Frames freeze real WAAPI animations at labelled timeline milliseconds; 404, delayed decode, unsupported polygon and high contrast are labelled browser fault injections.'};
const browser = await chromium.launch({executablePath:process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const ids = ['palace-draft-v4','honggildong-v3'];
const shot = (p,name) => p.screenshot({path:join(out,name+'.png')});
const geo = p => p.locator('.book-pile').evaluate(e=>[e.getBoundingClientRect(),...e.querySelectorAll('.physical-book')].map(x=>{const b=x.getBoundingClientRect ? x.getBoundingClientRect():x;return [b.x,b.y,b.width,b.height];}));
async function open(mode='solo',options={},fault='') {
 const p=await browser.newPage({viewport:{width:1180,height:820},...options}); p.setDefaultTimeout(7000);
 p.on('pageerror',e=>proof.errors.push(e.message));
 if(fault==='unsupported')await p.addInitScript(()=>{const supports=CSS.supports.bind(CSS);CSS.supports=(...args)=>args[0]==='clip-path'?false:supports(...args);});
 if(fault.startsWith('404:'))await p.route('**/assets/shelf/*',r=>r.request().url().includes(fault.slice(4))?r.fulfill({status:404,body:''}):r.continue());
 await p.goto(origin,{waitUntil:'domcontentloaded'}); await p.locator(`[data-mode="${mode}"]`).click();await p.locator('.solo-book-stage').waitFor();await p.evaluate(()=>document.fonts.ready);
 return p;
}
try {
 const p=await open(); await p.locator('[data-shelf-art="true"]').waitFor();
 assert.equal(await p.evaluate(()=>getComputedStyle(document.body,'::before').filter),'none');
 const centers=await p.evaluate(()=>[...document.querySelectorAll('[data-action="open-book"]')].map((e,i)=>{const button=e.getBoundingClientRect(),book=document.querySelector(`.book-${i}`).getBoundingClientRect();return Math.abs(button.x+button.width/2-book.x-book.width/2);}));
 assert(centers.every(delta=>delta<5));
 await p.locator('.book-pile').screenshot({path:join(out,'shelf-720.png')});
 for(const [index,id] of ids.entries())for(const time of [0,160,320,640,1000,1300]) {
  const before=await geo(p);
  await p.locator(`[data-book="${id}"]`).click();
  const frame=await p.evaluate(({index,time})=>{
   const stage=document.querySelector('.solo-book-stage'),pile=stage.querySelector('.book-pile');
   for(const a of stage.getAnimations({subtree:true})){a.pause();a.currentTime=time;}
   const selected=stage.querySelector(`.book-${index}`),neighbor=stage.querySelector(`.book-${1-index}`);
   const crop=selected.querySelector('.shelf-spine');
   return {time,stage:stage.dataset.stage,art:stage.dataset.shelfArt,backdrop:getComputedStyle(pile,'::before').backgroundImage,neighbor:neighbor.getBoundingClientRect().toJSON(),crop:getComputedStyle(crop,'::before').clipPath,bodyClip:getComputedStyle(selected.querySelector('.shelf-book-body')).clipPath,spine:crop.getBoundingClientRect().toJSON()};
  },{index,time});
  assert.equal(frame.stage,'opening');assert.equal(frame.art,'true');assert(frame.backdrop.includes('shelf-empty-v2.webp'));assert.equal(frame.bodyClip,'none');
  const expected=before[2-index];for(const [n,k]of['x','y','width','height'].entries())assert(Math.abs(frame.neighbor[k]-expected[n])<1);
  await shot(p,`animation-${index}-${time}`);proof.frames.push(frame);
  await p.locator('[data-action="cancel-book"]').click();assert.equal(await p.locator('.solo-book-stage').getAttribute('data-stage'),'pick');
 }
 proof.checks.push('Both books: real spine-first DOM animation at 0/160/320/640/1000/1300ms, static empty backdrop, fixed neighbor geometry, crop on spine only, cancel restores pick.');
 for(const width of [614,1180,390]){
  const zoom=await open('solo',{viewport:{width,height:900},deviceScaleFactor:2});await zoom.locator('[data-shelf-art="true"]').waitFor();
  if(width===614)await zoom.locator('.book-pile').evaluate(e=>e.style.width='590px');
  await zoom.locator('.book-pile').screenshot({path:join(out,`shelf-2x-${width}.png`)});await zoom.close();
 }
 proof.checks.push('Native2x boundary captures:590px board (explicit test width at614 viewport),720px board,390 viewport. Solo titles align with corresponding book centers.');
 await p.locator(`[data-book="${ids[0]}"]`).click();await p.locator('.solo-book-details').waitFor({state:'visible'});
 assert.equal(await p.evaluate(()=>getComputedStyle(document.body,'::before').filter),'blur(7px)');
 proof.checks.push('Selection-only neutral veil; role details retain original blur.');await p.close();
 for(const fault of ['404:complete','404:empty','unsupported']){
  const q=await open('solo',{},fault);await q.waitForTimeout(150);
  assert.equal(await q.locator('.solo-book-stage').getAttribute('data-shelf-art'),'false');
  assert.deepEqual(await q.locator('[data-action="open-book"]').allTextContents(),['토끼전','홍길동전']);
  await shot(q,fault.replace(':','-'));await q.locator(`[data-book="${ids[1]}"]`).click();await q.locator('.solo-book-details').waitFor({state:'visible'});await q.close();
 }
 proof.checks.push('Either image404 or unsupported polygon keeps complete fallback, named native buttons, usable selection.');
 for(const id of ids){
  const q=await browser.newPage({viewport:{width:1180,height:820}});let release;const gate=new Promise(r=>release=r);
  await q.route('**/assets/shelf/*',async r=>{await gate;await r.continue();});
  await q.goto(origin,{waitUntil:'domcontentloaded'});await q.locator('[data-mode="solo"]').click();await q.evaluate(()=>document.fonts.ready);
  const before=await geo(q);await q.locator(`[data-book="${id}"]`).click();release();await q.waitForTimeout(300);
  assert.equal(await q.locator('.solo-book-stage').getAttribute('data-shelf-art'),'false');await shot(q,'late-opening-'+id);
  await q.locator('.solo-book-details').waitFor({state:'visible'});await q.locator('[data-action="pick-book"]:not([data-book-back-nav])').click();await q.locator('[data-shelf-art="true"]').waitFor();
  assert.deepEqual(await geo(q),before);await shot(q,'late-ready-'+id);await q.close();
 }
 proof.checks.push('Late decode for both choices never changes opening skin; next pick uses art with identical book and pile geometry.');
 for(const [width,height,scale]of[[1440,900,1],[390,844,1],[1280,800,2],[390,844,2]]){
  const q=await open('group',{viewport:{width,height},reducedMotion:'reduce'});await q.locator('[data-shelf-art="true"]').waitFor();await q.evaluate(s=>document.documentElement.style.setProperty('--read-scale',s),scale);
  const labels=await q.locator('.shelf-label').evaluateAll(es=>es.map(e=>({text:e.textContent,box:e.getBoundingClientRect().toJSON(),button:e.closest('button').getBoundingClientRect().toJSON()})));
  assert(labels[0].box.right<labels[1].box.left);for(const label of labels){assert(label.button.width>=48&&label.button.height>=48);assert(label.box.left>=0&&label.box.right<=width);}
  assert.equal(await q.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await shot(q,`group-labels-${width}-${scale}`);
  const focused=q.locator(`[data-work="${ids[1]}"]`);
  async function assertFocusLabel() {
   const indicator=await focused.evaluate(button=>{
    const label=button.querySelector('.shelf-label'),spine=button.querySelector('.shelf-spine'),s=spine.getBoundingClientRect(),l=label.getBoundingClientRect(),ss=getComputedStyle(spine),ls=getComputedStyle(label),bs=getComputedStyle(button);
    return {parentOutline:bs.outlineStyle,width:parseFloat(ss.outlineWidth),offset:parseFloat(ss.outlineOffset),color:ss.outlineColor,underline:ls.textDecorationLine,underlineOffset:ls.textUnderlineOffset,separate:s.bottom+parseFloat(ss.outlineWidth)+parseFloat(ss.outlineOffset)<l.top,background:bs.backgroundColor,shadow:bs.boxShadow};
   });
   assert.equal(indicator.parentOutline,'none');assert(indicator.width>=2&&indicator.offset>=3&&indicator.separate,JSON.stringify(indicator));assert.equal(indicator.underline,'underline');assert.equal(indicator.underlineOffset,'5px');
   return indicator;
  }
  for(let tabs=0;!await focused.evaluate(e=>e===document.activeElement);tabs++){assert(tabs<30);await q.keyboard.press('Tab');}
  await assertFocusLabel();await q.keyboard.press('Enter');await assertFocusLabel();assert.equal(await q.locator('#room-nickname').evaluate(e=>e===document.activeElement),true);await q.keyboard.press('Escape');assert.equal(await q.locator(`[data-work="${ids[1]}"]`).evaluate(e=>e===document.activeElement),true);
  await q.evaluate(()=>document.documentElement.dataset.contrast='contrast');const contrast=await assertFocusLabel();assert.equal(contrast.color,'rgb(0, 0, 0)');assert.equal(contrast.background,'rgba(0, 0, 0, 0)');assert.equal(contrast.shadow,'none');await shot(q,`group-contrast-${width}-${scale}`);await q.close();
 }
 const fallback=await open('group',{viewport:{width:390,height:844}},'404:empty');assert.deepEqual(await fallback.locator('.shelf-label').allTextContents(),['토끼전','홍길동전']);await shot(fallback,'group-image404');await fallback.close();
 proof.checks.push('390 and200% labels wrap without overlap,48px targets, modal nickname focus and Escape return, highcontrast and404 visible HTML titles.');
 assert.deepEqual(proof.errors,[]);proof.result='pass';
}catch(error){proof.result='fail';proof.error=error.stack;console.error(error);}finally{await writeFile(join(out,'evidence.json'),JSON.stringify(proof,null,2));await browser.close();console.log(JSON.stringify({result:proof.result,checks:proof.checks.length,frames:proof.frames.length,out}));}
process.exit(proof.result==='pass'?0:1);
