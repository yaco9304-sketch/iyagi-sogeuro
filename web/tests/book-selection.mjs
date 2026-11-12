import { openRoomCreate } from './room-entry-journey.mjs';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { openSoloBook } from './book-selection-journey.mjs';
import { chooseInterpretation } from './reading-steps.mjs';
const run = process.argv[2];
if (!run || !process.env.IYAGI_QA_OUTPUT?.startsWith('/')) throw Error('Disposable run and absolute unique IYAGI_QA_OUTPUT required');
const state = join(process.env.TMPDIR || tmpdir(), 'iyagi-verify', run);
const origin = `http://127.0.0.1:${(await readFile(join(state, 'port'), 'utf8')).trim()}`;
const out = resolve(process.env.IYAGI_QA_OUTPUT); await mkdir(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const proof = { run, origin, checks: [], errors: [], captures: [], fixture: 'Fresh browser contexts; WAAPI/browser lifecycle fault injection is explicitly labelled below.' };
const toolSHA256 = createHash('sha256').update(await readFile(new URL(import.meta.url))).digest('hex');
const contexts = [];
const action = (p, name) => p.locator(`[data-action="${name}"]`).click();
const records = p => p.evaluate(() => JSON.parse(localStorage.getItem('iyagi-attempts-v1'))?.attempts || []);
async function page(options = {}, fault = '') {
 const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, ...options }); contexts.push(context);
 await context.addInitScript(fault => {
  window.qaWrites = [];
  const set = Storage.prototype.setItem;
  Storage.prototype.setItem = function(k,v) { if (this === localStorage) window.qaWrites.push(k); return set.call(this,k,v); };
  window.qaHeadingFocus = 0;
  document.addEventListener('focusin', e => { if(e.target.matches('.solo-book-details h1')) window.qaHeadingFocus++; });
  if(fault === 'missing') Element.prototype.animate = undefined;
  if(fault === 'partial') { const animate=Element.prototype.animate;let count=0;Element.prototype.animate=function(...args){if(++count===4)throw Error('QA partial animation failure');return animate.apply(this,args);}; }
  if(fault === 'reject') { const animate=Element.prototype.animate;Element.prototype.animate=function(...args){const a=animate.apply(this,args);Object.defineProperty(a,'finished',{value:Promise.reject(Error('QA animation reject'))});return a;}; }
  if(fault === 'throw') Element.prototype.animate = () => { throw Error('QA animate failure'); };
  if(fault === 'unfinished') { const animate = Element.prototype.animate; Element.prototype.animate = function(...args) { const a = animate.apply(this,args); Object.defineProperty(a,'finished',{value:new Promise(()=>{})}); return a; }; }
  if(fault === 'no-promise') { const animate = Element.prototype.animate; Element.prototype.animate = function(...args) { const a = animate.apply(this,args); Object.defineProperty(a,'finished',{value:undefined}); return a; }; }
 }, fault);
 const p = await context.newPage(); p.on('pageerror', e => proof.errors.push(e.message));
 await p.goto(origin); await p.locator('[data-mode="solo"]').click(); await p.locator('[data-action="open-book"]').first().waitFor(); await p.evaluate(() => document.fonts.ready);
 return p;
}
async function shot(p, name) {
 const path = join(out, name + '.png');
 const stageAtCaptureStart = await p.locator('.solo-book-stage').getAttribute('data-stage').catch(()=>null);
 await p.screenshot({ path });
 proof.captures.push({ file: path, timestamp: new Date().toISOString(), toolSHA256, sourceURL: p.url(), tool: 'Playwright system Google Chrome screenshot', sha256: createHash('sha256').update(await readFile(path)).digest('hex'), viewport: p.viewportSize(), stageAtCaptureStart, readingScale: await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--read-scale').trim()), stage: await p.locator('.solo-book-stage').getAttribute('data-stage').catch(()=>null) });
}
async function unlocked(p) { await p.locator('.solo-book-details').waitFor({ state: 'visible' }); assert.equal(await p.locator('.solo-book-details').evaluate(e => e.inert), false); }
async function geometry(p, name) {
 const v = await p.evaluate(() => { const pane = document.querySelector('#experience'); return { doc: document.documentElement.scrollWidth, width: innerWidth, pane: pane.clientWidth, total: pane.scrollWidth, scroll: pane.scrollHeight-pane.clientHeight }; });
 assert(v.doc <= v.width && v.total <= v.pane + 1, `${name} overflow: ${JSON.stringify(v)}`);
 for (const b of await p.locator('#experience button:visible').all()) { await b.scrollIntoViewIfNeeded(); assert(await b.evaluate(e => { const r=e.getBoundingClientRect(); return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)); }), `${name}: settings/control overlap`); }
 for (const title of await p.locator('.book-title-slip:visible').all()) assert(await title.evaluate(e => { const r=e.getBoundingClientRect(),b=e.closest('.physical-book,.stationary-book').getBoundingClientRect(); return r.width<=b.width+1 && r.height<=b.height+1; }), `${name}: title doesn't fit book`);
 proof.checks.push({ geometry: name, ...v });
 await p.locator('#experience').evaluate(e=>e.scrollTop=0); await shot(p, name);
 if(await p.locator('#experience').evaluate(e=>e.scrollHeight>e.clientHeight+2)){await p.locator('#experience').evaluate(e=>e.scrollTop=e.scrollHeight);await shot(p,name+'-bottom');}
}
async function finish(p) {
 while (!await p.locator('[data-action="open-original"]').count()) { if(await p.locator('[name="choice"]').count()) {await p.locator('[name="choice"]').first().check();await action(p,'confirm');}else await action(p,'program');await action(p,'next'); }
 await chooseInterpretation(p); await action(p,'finish');
}
try {
 const p = await page();
 assert.deepEqual(await p.locator('[data-action="open-book"]').allTextContents(),['토끼전','홍길동전']);
 assert(await p.locator('.book-pile').evaluate(e => e.inert && e.getAttribute('aria-hidden') === 'true' && !e.querySelector('button,a,input,[tabindex],[data-action]')));
 assert.equal(await p.locator('.decor-book .book-title-slip').count(),0);
 assert.equal(await p.locator('.decor-book').count(),0);
 assert.equal(await p.locator('.physical-book').count(),2);
 assert(await p.locator('[data-action="open-book"]').evaluateAll(bs => bs.every(b => b.getBoundingClientRect().height >= 48)));
 proof.checks.push('Exactly two actual-work title buttons; inert/aria-hidden two DOM books, untitled painted decorations without interactive descendants');
 const shelf = await p.locator('.book-pile').evaluate(e => {
  const books = [...e.querySelectorAll('.pile-book')].filter(b => b.offsetWidth);
  return books.map(b => { const r=b.getBoundingClientRect(), spine=b.querySelector('.shelf-spine').getBoundingClientRect();return { bottom:r.bottom,width:r.width,height:r.height,spineWidth:spine.width,angle:new DOMMatrix(getComputedStyle(b.querySelector('.shelf-book-body')).transform).m11 }; });
 });
 assert(Math.max(...shelf.map(b=>b.bottom))-Math.min(...shelf.map(b=>b.bottom))<1,'Books share a horizontal shelf baseline');
 assert(new Set(shelf.map(b=>b.height)).size===2 && new Set(shelf.map(b=>b.width)).size===2,'Source books retain different heights and thicknesses');
 assert(shelf.every(b=>b.width/b.height>.4 && b.width/b.height<.55 && b.height>150 && Math.abs(b.width-b.spineWidth)<1 && Math.abs(b.angle)<.001),'Pick shows narrow spines, not front covers');
 assert.deepEqual(await p.locator('.physical-book .shelf-spine').allTextContents(),['','']);
 assert.equal(await p.locator('.decor-book .shelf-spine').allTextContents().then(a=>a.join('')),'');
 proof.checks.push({shelf,baseline:'Horizontal',front:'spines'});
 await shot(p,'initial-desktop-shelf');
 assert.equal(await p.locator('.solo-book-details').evaluate(e=>e.hidden && e.inert),true);
 await p.keyboard.press('Tab'); assert.equal(await p.locator('[data-book="palace-draft-v4"]').evaluate(e=>e===document.activeElement),true);
 await p.keyboard.press('Enter');
 assert.equal(await p.locator('.solo-book-stage').getAttribute('data-stage'),'opening');
 assert.equal(await p.locator('.solo-book-details').evaluate(e=>e.hidden&&e.inert),true);
 await p.waitForTimeout(100); await shot(p,'transition-forward');

 await unlocked(p); assert.equal(await p.evaluate(()=>window.qaHeadingFocus),1);
 assert.equal(await p.locator('[name="role"]:checked').inputValue(),'rabbit');
 assert.deepEqual(await p.evaluate(()=>window.qaWrites),[]);
 for(const [name,delay]of[['cover',850],['leaves',1040],['expansion',1240]]){await action(p,'pick-book');await p.locator('[data-book="palace-draft-v4"]').click();await p.waitForTimeout(delay);assert.equal(await p.locator('.solo-book-stage').getAttribute('data-stage'),'opening');await shot(p,'transition-'+name);await unlocked(p);}
 // Space/Enter are the native button actions; Tab alone stays on pick.
 await action(p,'pick-book'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); assert.equal(await p.locator('.solo-book-stage').getAttribute('data-stage'),'pick'); await p.keyboard.press('Space'); await unlocked(p); assert.equal(await p.locator('[name="role"]:checked').inputValue(),'gildong');
 proof.checks.push('Both books, native Enter/Space, Tab does not activate, hidden/inert body, default role, one heading focus, motion storage writes zero');
 // Cancel stays within the transitioning controls; its eventual hiding must move focus to heading.
 await action(p,'pick-book'); await p.locator('[data-book="palace-draft-v4"]').click(); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); assert.equal(await p.locator('[data-action="cancel-book"]').evaluate(e=>e===document.activeElement),true); await unlocked(p); assert.equal(await p.locator('#chapter-title').evaluate(e=>e===document.activeElement),true);
 await action(p,'pick-book'); await p.locator('[data-book="palace-draft-v4"]').click(); await action(p,'cancel-book'); await p.waitForTimeout(1000); assert.equal(await p.locator('.solo-book-stage').getAttribute('data-stage'),'pick');
 await p.locator('[data-book="palace-draft-v4"]').click(); await p.locator('[data-book="honggildong-v3"]').click(); await unlocked(p); assert.equal(await p.locator('[name="role"]:checked').inputValue(),'gildong'); await p.waitForTimeout(300); assert.equal(await p.locator('[name="role"]:checked').inputValue(),'gildong');
 assert.deepEqual(await p.evaluate(()=>window.qaWrites),[]);
 proof.checks.push('Cancel returns pick, cancel-button Tab focus settles heading, rapid last book wins, old callbacks cannot change settled work');
 for (const delay of [150,650,1320]) for (const next of ['cancel-book','open-book']) {
  const e=await page();
  await e.evaluate(()=>document.addEventListener('click',event=>{if(event.target.closest('[data-action="open-book"]'))window.qaActivated=performance.now();},{capture:true,once:true}));
  await e.locator('[data-book="palace-draft-v4"]').click();
  const probe=await e.evaluate(({delay,next})=>new Promise(resolve=>setTimeout(()=>{
   const stage=document.querySelector('.solo-book-stage').dataset.stage;
   const controls=[...document.querySelectorAll('[data-action="open-book"],[data-action="cancel-book"]')];
   const hits=controls.map(b=>{const r=b.getBoundingClientRect();return r.width>0&&r.height>0&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));});
   const elapsed=performance.now()-window.qaActivated;
   document.querySelector(next==='cancel-book'?'[data-action="cancel-book"]':'[data-action="open-book"][data-book="honggildong-v3"]').click();
   resolve({stage,hits,elapsed});
  },Math.max(0,delay-(performance.now()-window.qaActivated)))),{delay,next});
  assert.equal(probe.stage,'opening');assert(probe.hits.every(Boolean));assert(Math.abs(probe.elapsed-delay)<35);
  if(next==='cancel-book') {await e.waitForTimeout(1500);assert.equal(await e.locator('.solo-book-stage').getAttribute('data-stage'),'pick');}
  else {await unlocked(e);assert.equal(await e.locator('[name="role"]:checked').inputValue(),'gildong');}
  assert.equal(await e.locator('.book-settling-leaf').count(),0); assert.deepEqual(await e.evaluate(()=>window.qaWrites),[]);
  proof.checks.push({actionAtMs:delay,next,...probe,noStaleOverlay:true,writes:0,fixture:'Deadline-scheduled native title/cancel button click after elementFromPoint hit tests, without internal state access'});await e.close();
 }
 for (const panel of ['settings-dialog','tools-dialog']) {
  await action(p,'pick-book'); await p.locator('[data-book="palace-draft-v4"]').click(); await p.locator(`[data-dialog="${panel}"]`).click(); await unlocked(p); assert(await p.locator(`#${panel}`).evaluate(e=>e.contains(document.activeElement))); await p.waitForTimeout(1000); assert(await p.locator(`#${panel}`).evaluate(e=>e.contains(document.activeElement))); await p.keyboard.press('Escape');
 }
 proof.checks.push('Settings/tools settle immediately and retain dialog focus after stale animation deadline');
 for (const environment of ['resize','hidden','OS-reduce','app-reduce','contrast']) {
  const e = await page(); await e.locator('[data-book="palace-draft-v4"]').click();
  if(environment==='resize') await e.setViewportSize({width:1000,height:740});
  if(environment==='hidden') await e.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));});
  if(environment==='OS-reduce') await e.emulateMedia({reducedMotion:'reduce'});
  if(environment==='app-reduce') await e.evaluate(()=>document.documentElement.dataset.motion='reduce');
  if(environment==='contrast') await e.evaluate(()=>document.documentElement.dataset.contrast='contrast');
  await unlocked(e); assert.equal(await e.locator('.book-settling-leaf').count(),0); assert.equal(await e.locator('.solo-book-details').evaluate(e=>e.getAnimations({subtree:true}).length),0); assert.deepEqual(await e.evaluate(()=>window.qaWrites),[]); proof.checks.push({environment,unlocked:true,fixture:['hidden','app-reduce','contrast'].includes(environment)}); await e.close();
 }
 for (const fault of ['missing','throw','partial','reject','unfinished','no-promise']) { const e = await page({},fault); await e.locator('[data-book="honggildong-v3"]').click(); await unlocked(e); assert.equal(await e.locator('#chapter-title').evaluate(e=>e===document.activeElement),true); assert.deepEqual(await e.evaluate(()=>window.qaWrites),[]); assert.equal(await e.locator('.book-settling-leaf,[style*="will-change"]').count(),0); assert.equal(await e.locator('.solo-book-details').evaluate(e=>e.getAnimations({subtree:true}).length),0); proof.checks.push({WAAPIFault: fault, unlocked: true, fixture:true}); await e.close(); }
 // Same route role rerender preserves details; actual route re-entry resets to pick.
 await p.locator('[name="role"][value="turtle"]').check(); assert.equal(await p.locator('.solo-book-stage').getAttribute('data-stage'),'details');
 await p.locator('.chapter-nav a').first().click(); await p.locator('[data-mode="solo"]').click(); await p.waitForURL('**/#solo'); await p.locator('.solo-book-stage[data-stage="pick"]').waitFor(); assert.equal(await p.locator('.solo-book-stage').getAttribute('data-stage'),'pick'); await openSoloBook(p);
 await p.locator('[data-action="start-solo"]').dblclick(); await p.locator('.scene-reading').waitFor(); assert.equal((await records(p)).length,1);
 const original = structuredClone((await records(p))[0]);
 await p.locator('.chapter-nav a').first().click(); await p.locator('[data-mode="solo"]').click(); await action(p,'resume'); await p.locator('.scene-reading').waitFor(); assert.deepEqual((await records(p))[0],original);
 await finish(p); const saved = structuredClone((await records(p))[0]);
 await action(p,'retry'); await unlocked(p); assert.equal(await p.locator('[name="role"]:checked').inputValue(),saved.role === 'rabbit' ? 'turtle' : 'rabbit');
 await openSoloBook(p); assert.equal(await p.locator('[data-action="cancel-retry"]').count(),1); await action(p,'start-solo'); await p.locator('.scene-reading').waitFor(); assert.equal((await records(p)).length,2); assert.equal((await records(p))[1].parentId,saved.id); assert.deepEqual((await records(p))[0],saved);
 await finish(p); await action(p,'retry'); await openSoloBook(p,'honggildong-v3'); assert.equal(await p.locator('[data-action="cancel-retry"]').count(),0); await action(p,'start-solo'); await p.locator('.scene-reading').waitFor(); assert.equal((await records(p))[2].parentId,null);
 proof.checks.push('Same-route details retained; route re-entry pick; double-start one attempt; resume unchanged; retry direct details/default changed role; same-book parent preserved; other-book parent cleared');
 // Real form submission: one request, lost response, retry carries the identical request.
 const g = await page({reducedMotion:'reduce'}); await g.locator('.chapter-nav a').first().click(); await g.locator('[data-class-entry]').click();await g.locator('.class-entry-footer a[href="#group"]').click();
 const requests=[]; let drop=true, createdCode;
 await g.route('**/api/rooms',async route=>{ if(route.request().method()!=='POST')return route.continue(); requests.push(route.request().postDataJSON()); if(drop){drop=false;createdCode=(await (await route.fetch()).json()).snapshot.code;await route.abort('failed');}else await route.continue(); });
 await openRoomCreate(g, 'honggildong-v3'); await g.fill('#room-nickname','책친구'); assert.equal(await g.inputValue('#room-nickname'),'책친구'); assert.equal(await g.locator('.book-settling-leaf').count(),0);
 await g.locator('#room-entry button[type="submit"]').click(); await g.locator('[data-action="retry-room"]').waitFor(); assert.equal(requests.length,1); assert.equal(await g.inputValue('#room-nickname'),'책친구'); assert.match(await g.locator('#room-dialog-title').innerText(),/홍길동전/);
 await action(g,'retry-room'); await g.locator('.lobby-list').waitFor(); assert.equal(requests.length,2); assert.deepEqual(requests[0],requests[1]); assert.equal(await g.evaluate(()=>JSON.parse(sessionStorage.getItem('iyagi-room-v1')).code),createdCode);
 assert.equal(await g.locator('.book-settling-leaf').count(),0); proof.checks.push('Multi work buttons open dialog and preserve nickname, lost create response preserves form, retry identical request returns one existing room; lobby has no book motion');
 for (const [width,height] of [[1366,768],[768,1024],[375,667],[360,640]]) for(const scale of [1,1.25,2]) {
  const e=await page({viewport:{width,height},reducedMotion:'reduce'}); await e.evaluate(s=>document.documentElement.style.setProperty('--read-scale',s),scale); await geometry(e,`pick-${width}-${scale}`); await openSoloBook(e,'honggildong-v3'); await geometry(e,`details-${width}-${scale}`); await e.close();
 }
 const contrast=await page({reducedMotion:'reduce'}); await contrast.getByRole('button',{name:'설정',exact:true}).click(); await contrast.selectOption('#reading-background','contrast');await contrast.keyboard.press('Escape'); await openSoloBook(contrast,'honggildong-v3'); assert.equal(await contrast.locator('.solo-book-details .chapter-eyebrow').evaluate(e=>getComputedStyle(e).color),'rgb(0, 0, 0)'); await geometry(contrast,'high-contrast'); await action(contrast,'pick-book'); assert.equal(await contrast.locator('.book-cover').first().evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(255, 255, 255)'); await geometry(contrast,'high-contrast-books');
 const reduce=await page({reducedMotion:'reduce'}); await openSoloBook(reduce);await shot(reduce,'reduced-motion');
 assert.deepEqual(proof.errors,[]); proof.passed=true;
} catch(error) { proof.passed=false;proof.error=error.stack;console.error(error);for(const [i,c]of contexts.entries())for(const p of c.pages())await p.screenshot({path:join(out,`failure-${i}.png`)}).catch(()=>{});process.exitCode=1; }
finally { await writeFile(join(out,'evidence.json'),JSON.stringify(proof,null,2));await writeFile(join(out,'capture-provenance.json'),JSON.stringify(proof.captures,null,2));await browser.close(); }
console.log(JSON.stringify({passed:proof.passed,checks:proof.checks.length,captures:proof.captures.length,error:proof.error}));
