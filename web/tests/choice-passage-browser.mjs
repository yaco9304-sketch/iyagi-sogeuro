import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium, webkit } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { createEnsembleWorld, ensembleStep, ensembleNode, ensembleWorldView, validEnsembleWorld } from '../dist/ensemble-engine.js';
import { soloDialogueSpeech } from '../dist/ensemble-content-v13.js';



const out=process.env.IYAGI_QA_OUTPUT;
if(out) await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port;
const browser=process.env.IYAGI_TEST_BROWSER==='webkit' ? await webkit.launch() :
 await chromium.launch({executablePath:process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});

// The latest dialogue and the first paragraph share a measured page.
const samples=[
 ['palace-draft-v4',1,'turtle-resolve','liver quote escort delay swear-demand'],
 ['honggildong-v3',0,'farewell','wish rule reason wish stay tell safe-tell'],
 ['happy-prince-v1',0,'eye-reply','request question explain accept deliver thimble fan child-word ask-child stay request-tell object'],
 ['happy-prince-v1',1,'eye-answer','request accept deliver fan report stay request-tell'],
 ['happy-prince-v1',1,'writer-look','request accept deliver fan report stay request-tell deliver'],
 ['everlasting-shirt-v1',0,'next-explain','quiet shoes shoes tell question fire ask-invite'],
 ['everlasting-shirt-v1',1,'last','greet fire private listen invite-line pass ask-tell limit'],
 ['everlasting-shirt-v1',1,'neighbor-response','greet fire private listen invite-line pass ask-invite neighbors'],
 ['emperor-clothes-v1',1,'king-deadline','separate-notes both compare hold town-announce']
];
const errors=[], checks=[];
const clean=s=>s.replace(/\s+/gu,'');
async function read([episode,seat,node,route],width,height) {
 const game=route.split(' ').reduce((w,a)=>ensembleStep(w,ensembleNode(w).actor,a,soloDialogueSpeech(w,a)),
  createEnsembleWorld(episode,seat?['peer','me']:['me','peer']));
 assert.equal(game.node,node);
 assert(validEnsembleWorld(game));
 const key='iyagi-ensemble-solo-v1:'+episode+':seat'+seat;
 const page=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:'reduce'});
 page.setDefaultTimeout(6500);
 try {
  await page.addInitScript(({key,game})=>localStorage.setItem(key,JSON.stringify({id:'fit',world:game})),{key,game});
  await page.goto(base+'/ensemble.html?solo='+episode+'&seat='+seat);
  await page.getByRole('button',{name:'이어하기',exact:true}).click();
  const prose=page.locator('#scene-passage');
  await prose.waitFor();
  const next=page.locator('.scene-reading-nav button').last();
  const chunks=[];
  do {
   await page.evaluate(async()=>{await document.fonts.ready;await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(ok))));});
   const measured=await prose.evaluate(p=>{
    const el=sel=>document.querySelector(sel);
    const spill=sel=>Math.max(0,...[...document.querySelectorAll(sel)].filter(s=>s.offsetHeight&&!s.closest('[inert]')).map(s=>s.scrollHeight-s.clientHeight));
    const covered=[...document.querySelectorAll('.scene-chapter-tools button,.scene-reading-nav button:not(:disabled)')]
     .filter(e=>e.offsetHeight>0).some(e=>{
      const r=e.getBoundingClientRect();
      return !e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
     });
    return {covered,body:spill('.paper-copy'),speech:spill('.dialogue-receipt'),visible:Boolean(el('.dialogue-receipt')&&!el('.dialogue-receipt').closest('[inert]')),
     bottom:Math.max(0,p.getBoundingClientRect().bottom-el('.scene-passage-leaf').getBoundingClientRect().bottom),text:p.textContent};
   });
   if(!chunks.length && out)await page.screenshot({path:join(out,node+'-'+width+'.jpg'),quality:80});
   const {text,...metrics}=measured;
   if(measured.covered||text.trim().length<2||measured.body>1||measured.speech>1||measured.bottom>1||measured.visible!==!chunks.length)errors.push({node,width,page:chunks.length+1,...metrics});
   chunks.push(text);
   assert(chunks.length<30);
   if((await next.innerText()).includes('행동 고르기'))break;
   await next.tap();
   await page.waitForFunction(t=>document.querySelector('#scene-passage')?.textContent!==t,text);
  }while(true);
  assert.equal(clean(chunks.join('')),clean(ensembleWorldView(game,'me').text));
  if(chunks.length>1){
   for(let i=1;i<chunks.length;i++)await page.locator('.scene-reading-nav button').first().tap();
   await page.waitForFunction(t=>document.querySelector('#scene-passage')?.textContent===t,chunks[0]);
   await page.locator('.dialogue-receipt:visible').first().waitFor();
  }
  checks.push({episode,node,width,count:chunks.length});
 }catch(e){errors.push({node,width,error:e.message.slice(0,190)});}
 finally{await page.close();}
}
try {
 const sizes=process.env.IYAGI_FULL_QA ? [[844,390],[1024,768],[1366,768],[667,375],[640,360],[568,320]] : [[844,390]];
 for(const [width,height] of sizes){
  for(let i=0;i<samples.length;i+=3)await Promise.all(samples.slice(i,i+3).map(s=>read(s,width,height)));
 }
 if(out)await writeFile(join(out,'pages.json'),JSON.stringify({checks,errors},null,2));
 console.log(checks.length,'passages with full text.',errors);
 assert.equal(errors.length,0);
} finally{await browser.close();server.closeAllConnections();server.close();}
