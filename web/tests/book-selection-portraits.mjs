import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { episodes } from '../dist/episode-registry.js';
import { chooseInterpretation } from './reading-steps.mjs';
const run=process.argv[2], out=process.env.IYAGI_QA_OUTPUT;
if(!run || !out?.startsWith('/')) throw Error('Disposable run and absolute unique IYAGI_QA_OUTPUT required');
await mkdir(out,{recursive:true});
const origin=`http://127.0.0.1:${(await readFile(join(process.env.TMPDIR||tmpdir(),'iyagi-verify',run,'port'),'utf8')).trim()}`;
const sha=b=>createHash('sha256').update(b).digest('hex');
const toolSHA=sha(await readFile(new URL(import.meta.url)));
const proof={run,origin,toolSHA,checks:[],captures:[],errors:[],fixtures:'200% read-scale is CSS stress injection beyond existing 125% settings maximum; all work/role/story/retry/resume transitions use real UI.'};
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
let active;
const records=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('iyagi-attempts-v1'))?.attempts||[]);
const click=(p,a)=>p.locator(`[data-action="${a}"]`).click();
async function page(width=1366,height=768,reducedMotion='reduce'){
 const context=await browser.newContext({viewport:{width,height},reducedMotion}); const p=await context.newPage();active=p;
 p.on('pageerror',e=>proof.errors.push(e.message));
 await p.goto(origin);await p.locator('[data-mode="solo"]').click();await p.locator('.book-title-button').first().waitFor();await p.evaluate(()=>document.fonts.ready);return p;
}
async function shot(p,name){
 const path=resolve(out,name+'.png');await p.screenshot({path});
 proof.captures.push({path,url:p.url(),timestamp:new Date().toISOString(),viewport:p.viewportSize(),toolSHA,imageSHA:sha(await readFile(path)),tool:'Playwright system Google Chrome',readScale:await p.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--read-scale').trim()),stage:await p.locator('.solo-book-stage').getAttribute('data-stage')});
}
async function open(p,id){await p.locator(`[data-book="${id}"]`).click();await p.locator('.solo-book-details').waitFor({state:'visible'});}
async function layout(p,name){
 const v=await p.evaluate(()=>{const e=document.querySelector('#experience');return {viewport:innerWidth,doc:document.documentElement.scrollWidth,pane:e.clientWidth,scrollWidth:e.scrollWidth,scroll:e.scrollHeight-e.clientHeight};});
 assert(v.doc<=v.viewport && v.scrollWidth<=v.pane+1,`${name}: horizontal overflow ${JSON.stringify(v)}`);
 for(const control of await p.locator('#experience button:visible,.solo-book-details .role-option:visible').all()){
  await control.scrollIntoViewIfNeeded();assert(await control.evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}),`${name}: control clipped or overlapped`);
 }
 await p.locator('#experience').evaluate(e=>e.scrollTop=0);await shot(p,name);proof.checks.push({layout:name,...v});
 if(v.scroll>2){await p.locator('#experience').evaluate(e=>e.scrollTop=e.scrollHeight);await shot(p,name+'-bottom');}
}
async function portraits(p,episode){
 assert.deepEqual(await p.locator('.solo-book-details [name="role"]').evaluateAll(es=>es.map(e=>e.value)),episode.roles.map(r=>r.id));
 for(const role of episode.roles){
  const radio=p.getByRole('radio',{name:role.name,exact:true});assert.equal(await radio.count(),1);
  const stamp=p.locator(`.solo-book-details [data-portrait="${role.id}"]`);
  const v=await stamp.evaluate(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return {url:s.backgroundImage,width:r.width,height:r.height,font:s.fontSize,border:s.borderTopWidth};});
  assert(v.url.includes(`/assets/portraits/${role.id}.jpg`) && v.width>=64 && v.height>=64 && v.font==='0px' && v.border==='0px',`${role.id}: actual portrait must replace initial stamp ${JSON.stringify(v)}`);
  assert.equal((await p.request.get(`${origin}/assets/portraits/${role.id}.jpg`)).status(),200);
  await stamp.evaluate(async e=>{const img=new Image();img.src=getComputedStyle(e).backgroundImage.slice(5,-2);await img.decode();});
 }
}
async function finish(p){
 for(let n=0;n<32 && !await p.locator('[data-action="open-original"]').count();n++){
  if(await p.locator('[name="choice"]').count()){await p.locator('[name="choice"]').first().check();await click(p,'confirm');}else await click(p,'program');await click(p,'next');
 }
 await chooseInterpretation(p);await click(p,'finish');await p.locator('[data-action="retry"]').waitFor();
}
try {
 for(const episode of episodes){
  const p=await page(1366,768,'no-preference');
  const shelf=await p.locator('.pile-book').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,work:e.dataset.work||null};}));
  assert.equal(shelf.length,18);assert.equal(shelf.filter(e=>e.work).length,2);
  assert(shelf.filter(e=>e.work).every(e=>e.w>=38),'Actual work thickness independent from decoration position');
  assert(shelf.at(-1).x+shelf.at(-1).w-shelf[0].x>500,'Shelf visually filled');
  await p.locator(`[data-book="${episode.id}"]`).click();await p.waitForTimeout(100);
  assert.equal(await p.locator('.solo-book-stage').getAttribute('data-stage'),'opening');
  for(const delay of [0,500,300]){
   if(delay)await p.waitForTimeout(delay);
   const neighbours=await p.locator('.pile-book').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,work:e.dataset.work||null};}));
   for(let i=0;i<shelf.length;i++)if(shelf[i].work!==episode.id)assert.deepEqual(neighbours[i],shelf[i],`${episode.id}: neighbour ${i} shifted`);
  }
  await shot(p,`normal-motion-${episode.id}`);await p.locator('.solo-book-details').waitFor({state:'visible'});
  await portraits(p,episode);assert.equal((await records(p)).length,0);
  const radios=p.locator('.solo-book-details [name="role"]');await radios.first().focus();await p.keyboard.press('ArrowRight');assert.equal(await p.locator('[name="role"]:checked').inputValue(),episode.roles[1].id);
  for(const role of episode.roles)await p.getByRole('radio',{name:role.name,exact:true}).check();
  assert.equal((await records(p)).length,0);assert.equal(await p.locator('[data-action="start-solo"]:visible').count(),1);
  await shot(p,`selected-${episode.id}`);await click(p,'start-solo');await p.locator('.scene-reading').waitFor();assert.equal((await records(p)).length,1);assert.equal((await records(p))[0].role,episode.roles.at(-1).id);
  const saved=await records(p);await p.locator('.chapter-nav a').first().click();await p.locator('[data-mode="solo"]').click();await click(p,'resume');await p.locator('.scene-reading').waitFor();assert.deepEqual(await records(p),saved);
  await finish(p);await click(p,'retry');await p.locator('.solo-book-details').waitFor({state:'visible'});assert.notEqual(await p.locator('[name="role"]:checked').inputValue(),episode.roles.at(-1).id);assert.equal((await records(p)).length,1);await portraits(p,episode);
  proof.checks.push({episode:episode.id,neighboursStable:true,keyboard:true,allRolesSelectable:true,saveBeforeStart:0,saveAfterStart:1,resumeUnchanged:true,retryDirect:true});await p.context().close();
 }
 for(const [width,height]of [[1366,768],[768,1024],[375,667],[360,640]])for(const scale of [1,1.25,2]){
  const p=await page(width,height);
  if(scale===1.25){await p.getByRole('button',{name:'설정',exact:true}).click();await p.locator('#text-size').fill('125');await p.keyboard.press('Escape');}
  if(scale===2)await p.evaluate(()=>document.documentElement.style.setProperty('--read-scale','2'));
  assert.equal(await p.locator('.pile-book:visible').count(),width<=600?10:18);
  await layout(p,`shelf-${width}-${scale}`);
  for(const episode of episodes){await open(p,episode.id);await portraits(p,episode);await layout(p,`roles-${episode.id}-${width}-${scale}`);await click(p,'pick-book');}
  await p.context().close();
 }
 for(const episode of episodes){
  const p=await page(375,667);await p.getByRole('button',{name:'설정',exact:true}).click();await p.selectOption('#reading-background','contrast');await p.keyboard.press('Escape');
  assert.equal(await p.locator('.decor-book:visible').count(),0);await open(p,episode.id);
  assert.equal(await p.locator('.solo-book-details').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(255, 255, 255)');await portraits(p,episode);await layout(p,`contrast-${episode.id}`);await p.context().close();
 }
 assert.deepEqual(proof.errors,[]);proof.passed=true;
}catch(e){proof.passed=false;proof.error=e.stack;console.error(e);if(active&&!active.isClosed())await shot(active,'failure').catch(()=>{});process.exitCode=1;}
finally{await writeFile(resolve(out,'evidence.json'),JSON.stringify(proof,null,2));await writeFile(resolve(out,'capture-provenance.json'),JSON.stringify(proof.captures,null,2));await browser.close();}
console.log(JSON.stringify({passed:proof.passed,checks:proof.checks.length,captures:proof.captures.length,error:proof.error}));
