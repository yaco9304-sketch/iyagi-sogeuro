import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
const run=process.argv[2],state=join(process.env.TMPDIR||tmpdir(),'iyagi-verify',run);
const origin=`http://127.0.0.1:${(await readFile(join(state,'port'),'utf8')).trim()}`;
if(!process.env.IYAGI_QA_OUTPUT?.startsWith('/'))throw Error('Absolute unique IYAGI_QA_OUTPUT required');
const out=resolve(process.env.IYAGI_QA_OUTPUT);await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const toolSHA256=createHash('sha256').update(await readFile(new URL(import.meta.url))).digest('hex');
const proof={run,origin,toolSHA256,tool:'Chrome DevTools Protocol Page.startScreencast via Playwright system Google Chrome',speed:'Unmodified production duration, normal motion, no slowdown or animation seeking',captures:[],transitions:[],errors:[]};
try{
 for(const id of ['palace-draft-v4','honggildong-v3']){
  const context=await browser.newContext({viewport:{width:1366,height:768},reducedMotion:'no-preference'}),p=await context.newPage();p.on('pageerror',e=>proof.errors.push(e.message));await p.goto(origin);await p.locator('[data-mode="solo"]').click();await p.locator('[data-action="open-book"]').first().waitFor();await p.evaluate(()=>document.fonts.ready);
  assert.equal(await p.locator('html').getAttribute('data-motion'),'normal');
  await p.evaluate(()=>{
   window.qaMotion=[];window.qaPoses=[];
   document.addEventListener('click',e=>{
    const button=e.target.closest('[data-action="open-book"]');if(!button)return;
    const initial=[...document.querySelectorAll('.pile-book')];
    const began=performance.now();window.qaMotion.push({event:'activate',epoch:performance.timeOrigin+began});
    const neighbours=initial.filter(b=>b.dataset.work!==button.dataset.book&&b.offsetWidth).map(b=>({index:initial.indexOf(b),rect:b.getBoundingClientRect().toJSON()}));
    const sample=()=>{
     const book=[...document.querySelectorAll('.pile-book')].find(b=>b.dataset.work===button.dataset.book);
     if(!book||document.querySelector('.solo-book-stage')?.dataset.stage!=='opening'||!book.getClientRects().length)return;
     const r=book.getBoundingClientRect(),t=performance.now()-began,body=book.querySelector('.shelf-book-body');
     const matrix=new DOMMatrix(getComputedStyle(body).transform),travel=new DOMMatrix(getComputedStyle(book).transform),cover=new DOMMatrix(getComputedStyle(book.querySelector('.book-cover')).transform);
     window.qaPoses.push({t,x:r.x,y:r.y,width:r.width,height:r.height,extractionZ:travel.m43,bodyCos:matrix.m11,coverCos:cover.m11,neighboursStable:neighbours.every(({index,rect})=>{const b=document.querySelectorAll('.pile-book')[index],q=b.getBoundingClientRect();return Math.abs(q.x-rect.x)<.1&&Math.abs(q.y-rect.y)<.1&&getComputedStyle(b).opacity==='1';})});
     if(t<1600)requestAnimationFrame(sample);
    };requestAnimationFrame(sample);
   },true);
   new MutationObserver(()=>{const stage=document.querySelector('.solo-book-stage')?.dataset.stage;if(stage!==window.qaLastStage){window.qaLastStage=stage;window.qaMotion.push({event:stage,epoch:performance.timeOrigin+performance.now()});}}).observe(document.querySelector('#experience'),{attributes:true,childList:true,subtree:true,attributeFilter:['data-stage']});
  });
  const client=await context.newCDPSession(p),frames=[];
  client.on('Page.screencastFrame',event=>{frames.push({data:event.data,metadata:event.metadata});client.send('Page.screencastFrameAck',{sessionId:event.sessionId}).catch(()=>{});});
  await client.send('Page.startScreencast',{format:'png',maxWidth:1366,maxHeight:768,everyNthFrame:1});await p.waitForTimeout(100);await p.locator(`[data-book="${id}"]`).click();await p.locator('.solo-book-details').waitFor({state:'visible'});await p.waitForTimeout(150);await client.send('Page.stopScreencast');
  const timeline=await p.evaluate(()=>window.qaMotion),activate=timeline.find(x=>x.event==='activate'),settled=timeline.find(x=>x.event==='details');assert(activate&&settled);const openingFrames=[];
  for(const [i,frame]of frames.entries()){
   const bytes=Buffer.from(frame.data,'base64'),path=join(out,`${id}-${String(i).padStart(3,'0')}.png`);await writeFile(path,bytes);const epoch=frame.metadata.timestamp*1000,elapsed=epoch-activate.epoch;const entry={file:path,sourceURL:p.url(),timestamp:new Date(epoch).toISOString(),tool:proof.tool,toolSHA256,sha256:createHash('sha256').update(bytes).digest('hex'),viewport:p.viewportSize(),cdpTimestamp:frame.metadata.timestamp,elapsedFromActivationMs:elapsed,stage:epoch<activate.epoch?'pick':epoch<settled.epoch?'opening':'details',speed:proof.speed};proof.captures.push(entry);if(entry.stage==='opening')openingFrames.push(entry);
  }
  assert(openingFrames.length>=5,'Need actual production intermediate frames');const visibleFrames=proof.captures.filter(x=>x.elapsedFromActivationMs>=0 && x.file.includes(id));const representatives=[0,150,320,500,700,820,1000,1150,1300,1450].map(target=>visibleFrames.reduce((a,b)=>Math.abs(a.elapsedFromActivationMs-target)<Math.abs(b.elapsedFromActivationMs-target)?a:b));
  assert(settled.epoch-activate.epoch>=1350 && settled.epoch-activate.epoch<=1550,'Production handoff settles near 1420ms');
  const poses=await p.evaluate(()=>window.qaPoses);const travel=poses.slice(1).reduce((sum,point,i)=>sum+Math.hypot(point.x-poses[i].x,point.y-poses[i].y),0);
  assert(poses.every(p=>p.neighboursStable),'All surrounding books remain shelved, full opacity');
  assert(poses.some(p=>p.t<320&&p.extractionZ>50&&Math.abs(p.bodyCos)<.001),'Book extracts while its spine still faces viewer');
  assert(poses.some(p=>p.t>500&&p.t<800&&p.bodyCos>.3&&p.bodyCos<.999),'Same book rotates continuously to front cover');
  assert(poses.some(p=>p.t>850&&p.bodyCos>.999&&p.coverCos<.8),'Cover opens only after body faces forward');
  proof.transitions.push({id,poses,centerPathPx:travel,durationMs:settled.epoch-activate.epoch,timeline,frameCount:frames.length,openingFrames:openingFrames.length,representatives:representatives.map(x=>({file:x.file,elapsedFromActivationMs:x.elapsedFromActivationMs,sha256:x.sha256}))});await context.close();
 }
 assert.deepEqual(proof.errors,[]);proof.passed=true;
}catch(error){proof.passed=false;proof.error=error.stack;process.exitCode=1;console.error(error);}finally{await writeFile(join(out,'evidence.json'),JSON.stringify(proof,null,2));await writeFile(join(out,'capture-provenance.json'),JSON.stringify(proof.captures,null,2));await browser.close();}console.log(JSON.stringify({passed:proof.passed,transitions:proof.transitions,captures:proof.captures.length}));
