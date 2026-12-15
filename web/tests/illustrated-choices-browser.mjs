import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium, webkit } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { createEnsembleWorld, ensembleStep, ensembleNode, validEnsembleWorld } from '../dist/ensemble-engine.js';
import { soloDialogueSpeech } from '../dist/ensemble-content-v13.js';
import { illustratedChoices } from './fixtures/illustrated-choices.js';

const dir=process.env.IYAGI_QA_OUTPUT;
if (dir) await mkdir(dir,{recursive:true});
const server=createServer({store:new RoomStore()});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port;
const browser=process.env.IYAGI_TEST_BROWSER==='webkit' ? await webkit.launch() :
 await chromium.launch({executablePath:process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const checks=[];
const errors=[];

function step(world,action) {
 const n=ensembleNode(world);
 const seat=n.paired?n.choices.find(c=>c.id===action).actor:n.actor;
 return ensembleStep(world,seat,action,soloDialogueSpeech(world,action));
}
async function run({episode,node,path,seat}, width,height) {
 const world=path.split(' ').reduce(step,createEnsembleWorld(episode,seat===0?['me','peer']:['peer','me']));
 const key='iyagi-ensemble-solo-v1:'+episode+':seat'+seat;
 const page=await browser.newPage({viewport:{width,height},hasTouch:width<1300});
 page.setDefaultTimeout(4500);
 page.on('pageerror',e=>errors.push([node,e.message]));
 const results=[];
 try {
  await page.addInitScript(({key,world})=>{
   localStorage.clear(); sessionStorage.clear();
   localStorage.setItem(key,JSON.stringify({id:'illustrated-choice',world}));
  },{key,world});
  for (const index of [0,1]) {
   await page.goto(base+'/ensemble.html?solo='+episode+'&seat='+seat);
   await page.getByRole('button',{name:'이어하기',exact:true}).click();
   const figure=page.locator('[data-story-choices="'+node+'"]');
   const spots=figure.locator('button[data-picture-action]');
   await spots.nth(1).waitFor();
   await page.locator('#scene-passage').waitFor();
   await page.evaluate(async()=>{await document.fonts.ready; await document.querySelector('img[data-scene-image]').decode();
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));});
   const measure=await spots.evaluateAll(spots=>spots.map(el=>{
    const {x,y,width:w,height:h}=el.getBoundingClientRect();
    const cx=x+w/2,cy=y+h/2;
    return {action:el.dataset.pictureAction,onArt:!!el.closest('.picture-canvas'),
     hit:el.contains(document.elementFromPoint(cx,cy)),fits:x>=0 && y>=0 && x+w<=innerWidth && y+h<=innerHeight,
     clipped:el.scrollHeight>el.clientHeight+2 || el.scrollWidth>el.clientWidth+2, w,h};
   }));
   const overlay=await page.evaluate(()=>{
    // The layout probe is deliberately longer than the visible page.
    const text=document.querySelector('#scene-passage').getBoundingClientRect();
    const pane=document.querySelector('.turn-main').getBoundingClientRect();
    const bad=[...document.querySelectorAll('.turn-main,.picture-stage,.paper-illustration,.choice-moment,.dialogue-receipt')]
     .filter(n=>n.scrollHeight>n.clientHeight+2 || n.scrollWidth>n.clientWidth+2)
     .map(n=>[n.className,n.scrollHeight-n.clientHeight]);
    if (text.bottom>pane.bottom+1) bad.push(['cut off',text.bottom-pane.bottom]);
    return bad;
   });
   if (!index && overlay.length) errors.push([node,width,overlay]);
   if (!index && dir) await page.screenshot({path:join(dir,node+'-'+width+'.jpg'),quality:78});
   const item=measure[index];
   if (!item.onArt || !item.hit || !item.fits || item.w<44 || item.h<44 || item.clipped) errors.push([node,width,item]);
   const target=spots.nth(index);
   if (width<1300) await target.tap({timeout:2400}); else await target.press('Enter');
   await page.waitForFunction(({key,rev})=>JSON.parse(localStorage.getItem(key)).world.revision>rev,{key,rev:world.revision});
   const after=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).world,key);
   assert.equal(after.events[world.revision].action,item.action);
   assert.equal(after.events[world.revision].actor,seat);
   assert(validEnsembleWorld(after));
   results.push({action:item.action,next:after.node,overlay});
  }
  assert.notEqual(results[0].action,results[1].action);
  checks.push({node,width,height,results});
 } catch(e) {
  errors.push([node,width,String(e).slice(0,360)]);
  if (dir) await page.screenshot({path:join(dir,node+'-'+width+'-failure.jpg')});
 } finally { await page.close(); }
}
try {
 for (const [width,height] of [[844,390],[1024,768],[1366,768]]) {
  for (const c of illustratedChoices) await run(c,width,height);
 }
 if (dir) await writeFile(join(dir,'targets.json'),JSON.stringify({checks,errors},null,2));
 console.log('Checked',checks.length,'spreads,',checks.length*2,'actions.',JSON.stringify(errors));
 assert.equal(errors.length,0);
} finally {await browser.close();server.close();}
