// Start with validated saved games so that the final tap and the actual partner
// response still go through the reader, not a stub of the React view.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium, webkit } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { createEnsembleWorld, ensembleStep, ensembleNode, ensembleWorldView, validEnsembleWorld } from '../dist/ensemble-engine.js';
import { soloDialogueSpeech } from '../dist/ensemble-content-v13.js';
import { performedLine } from '../dist/ensemble-performed-lines.js';
import { choiceEcho } from '../dist/ensemble-echoes.js';
import { echoCases, captureNarration } from './fixtures/choice-echoes.js';

const out=process.env.IYAGI_QA_OUTPUT;
if(out) await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port;
const browser=process.env.IYAGI_TEST_BROWSER==='webkit' ? await webkit.launch() :
 await chromium.launch({executablePath:process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const sizes=[[844,390],[1024,768],[1366,768]];
if(process.env.IYAGI_FULL_QA) sizes.push([667,375]);
const results=[],errors=[];

function advance(w,action) {
 const n=ensembleNode(w);
 const actor=n.paired?n.choices.find(c=>c.id===action).actor:n.actor;
 return ensembleStep(w,actor,action,soloDialogueSpeech(w,action));
}
async function readAction([episode,seat,path,node],action) {
 const before=path.split(' ').reduce(advance,createEnsembleWorld(episode,seat?['peer','me']:['me','peer']));
 assert(validEnsembleWorld(before));
 assert.equal(before.node,node);
 const key='iyagi-ensemble-solo-v1:'+episode+':seat'+seat;
 const page=await browser.newPage({hasTouch:true,viewport:{width:1024,height:768},reducedMotion:'reduce'});
 page.setDefaultTimeout(4200);
 page.on('pageerror',e=>errors.push([node,action,e.message]));
 try {
  await page.addInitScript(captureNarration);
  await page.addInitScript(({key,before,seat})=>{
   const id='reading';
   localStorage.setItem(key,JSON.stringify({id,world:before}));
   const place=JSON.stringify([id,seat,before.revision,before.node]);
   sessionStorage.setItem('ensemble-scene-position:'+place,JSON.stringify({choosing:true,page:0}));
  },{key,before,seat});
  await page.goto(base+'/ensemble.html?solo='+episode+'&seat='+seat);
  await page.getByRole('button',{name:'이어하기',exact:true}).click();
  await page.locator('label[for="choice-'+action+'"]').click();
  await page.locator('#act button[type=submit]').click();
  const lens=page.locator('#act [data-lens]').first();
  if (await lens.isVisible()) await lens.click();
  const line=page.locator('[data-choice-moment="'+node+'/'+action+'"] .moment-consequence');
  await line.waitFor();
  const after=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).world,key);
  const reader=ensembleWorldView(after,'me'), event=after.events[before.revision];
  assert(validEnsembleWorld(after) && reader.myTurn);
  assert.equal(event.action,action);
  const receipt=await line.innerText();
  assert.equal(receipt,choiceEcho(reader,event,true));
  assert.notEqual(receipt,event.label);
  const last=reader.events.at(-1);
  const answer=last.actor!==seat ? performedLine(episode,reader.edition,last,true,reader.events).text : null;
  const identity={episode,seat,node,action,label:event.label,receipt,answer,next:reader.node};
  for(const [width,height] of sizes) {
   await page.setViewportSize({width,height});
   await page.evaluate(async()=>{
    await document.fonts.ready;
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
   });
   await page.waitForFunction(()=>{
    const img=document.querySelector('.scene-aside img[data-scene-image]:not([hidden])');
    return img?.complete && img.naturalWidth>0;
   });
   if(answer){
    const spoken=await page.locator('.dialogue-receipt:visible').allInnerTexts();
    const compact=s=>s.replace(/\s+/gu,'');
    if(!compact(spoken.join('')).includes(compact(answer)))errors.push([node,action,width,'answer',answer,spoken]);
   }
   const size=await line.evaluate(el=>{
    const box=el.getBoundingClientRect(), pane=el.closest('.choice-moment');
    const parent=pane.getBoundingClientRect();
    const img=document.querySelector('.scene-aside img[data-scene-image]');
    const visible=selector=>[...document.querySelectorAll(selector)].filter(el=>el.offsetHeight && !el.closest('[inert]'));
    const overflow=selector=>Math.max(0,...visible(selector).map(el=>el.scrollHeight-el.clientHeight));
    const folio=document.querySelector('.scene-folios > span')?.getBoundingClientRect();
    const range=document.createRange();
    range.selectNodeContents(el);
    const underFolio=folio && [...range.getClientRects()].some(r=>r.top<folio.bottom && r.bottom>folio.top && r.x<folio.right && r.right>folio.x);
    return {underFolio,reply:overflow('.dialogue-receipt'),body:overflow('.paper-copy'),spill:pane.scrollWidth-pane.clientWidth,scroll:pane.scrollHeight-pane.clientHeight,
     clipped:Math.ceil(Math.max(box.bottom-Math.min(parent.bottom,innerHeight),Math.max(parent.y,0)-box.y,0)),
     image:img?.currentSrc.split('/assets/')[1]};
   });
   if(size.spill>1||size.clipped>1||!size.image||size.reply>1||size.body>1||size.underFolio)errors.push([node,action,width,size]);
   results.push({...identity,width,...size});
   if(out)await page.screenshot({path:join(out,node+'-'+action+'-'+width+'.jpg'),quality:81});
  }
  const readAloud=page.getByRole('button',{name:'이 쪽 읽어 주기'});
  if(!await readAloud.isVisible())await page.getByRole('button',{name:'장면 읽기',exact:true}).click();
  await readAloud.click();
  const spoken=await page.evaluate(()=>window.narrated.at(-1));
  const body=await page.locator('#scene-passage').innerText();
  assert(spoken.endsWith(body),'missing visible passage');
  assert(spoken.startsWith(receipt),'missing consequence');
  if(answer)assert(spoken.includes(answer),'missing answer');
  await page.getByRole('button',{name:'읽기 멈추기'}).click();
  const nextButton=page.getByRole('button',{name:'다음 쪽',exact:true});
  if(await nextButton.isVisible()){
   await nextButton.click();
   await readAloud.click();
   assert.equal(await page.evaluate(()=>window.narrated.at(-1)),await page.locator('#scene-passage').innerText());
   await page.getByRole('button',{name:'읽기 멈추기'}).click();
  }
  await page.locator('#scene-help').click();
  await page.getByRole('button',{name:'지금까지 오간 말'}).click();
  const history=await page.locator('#reading[open]').innerText();
  assert(history.includes(receipt),'missing consequence in history');
  if(answer)assert(history.includes(answer),'missing answer in history');
 } catch(e) {
  errors.push([node,action,e.message.slice(0,220)]);
  if(out)await page.screenshot({path:join(out,node+'-'+action+'-failure.jpg'),quality:77});
 } finally {await page.close();}
}

try {
 const cases=echoCases.filter(([, , ,node])=>!process.env.IYAGI_CASE||process.env.IYAGI_CASE.split(',').includes(node));
 for(const scenario of cases) {
  const actions=scenario[4].split(' ');
  await Promise.all(actions.map(action=>readAction(scenario,action)));
  const rows=results.filter(r=>r.episode===scenario[0] && r.node===scenario[3] && r.width===844);
  if(new Set(rows.map(row=>row.receipt)).size!==actions.length)errors.push([scenario[3],'missing or duplicated reactions']);
 }
 if(out)await writeFile(join(out,'observations.json'),JSON.stringify({results,errors},null,2));
 console.log(results.length,'readings',errors);
 assert.equal(errors.length,0);
} finally { await browser.close();server.closeAllConnections();server.close(); }
