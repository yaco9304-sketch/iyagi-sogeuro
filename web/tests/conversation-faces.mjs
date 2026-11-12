import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
// Manually inspected face bounds in the original artwork, including eyes, nose, mouth and chin.
const faces={
 'prince-depart-v1.webp':[[.54,.19,.26,.40]],
 'emperor-report-v1.webp':[[.27,.035,.095,.19],[.60,.035,.10,.18]],
 'emperor-check-v1.webp':[[.26,.035,.10,.20],[.61,.04,.10,.19]],
};
const out=new URL(process.env.CONVERSATION_FACE_OUTPUT || '../../output/development/speaker-zones-integration-2026-11-10/face-fix/',import.meta.url);await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const results=[];const errors=[];
async function measure(p,label){
 await p.evaluate(()=>document.fonts.ready);await p.locator('.conversation-art img').evaluate(e=>e.decode());
 const result=await p.evaluate(({faces,label})=>{
  const image=document.querySelector('.conversation-art img'),r=image.getBoundingClientRect(),key=new URL(image.src).pathname.split('/').at(-1);
  if(!faces[key])return {label,otherArt:key};
  const scale=(getComputedStyle(image).objectFit==='contain'?Math.min:Math.max)(r.width/image.naturalWidth,r.height/image.naturalHeight);
  const [px,py]=getComputedStyle(image).objectPosition.split(' ').map(v=>parseFloat(v)/100);
  const dx=(r.width-image.naturalWidth*scale)*px,dy=(r.height-image.naturalHeight*scale)*py;
  const bounds=faces[key].map(([x,y,w,h])=>({left:r.left+dx+x*image.naturalWidth*scale,top:r.top+dy+y*image.naturalHeight*scale,right:r.left+dx+(x+w)*image.naturalWidth*scale,bottom:r.top+dy+(y+h)*image.naturalHeight*scale}));
  const zones=[...document.querySelectorAll('.conversation-other,.conversation-narration,.conversation-mine,.conversation-actions')].filter(e=>e.checkVisibility());
  const overlaps=zones.flatMap(e=>bounds.flatMap((f,i)=>{const b=e.getBoundingClientRect();return Math.min(f.right,b.right)>Math.max(f.left,b.left)+1&&Math.min(f.bottom,b.bottom)>Math.max(f.top,b.top)+1?[{zone:e.className,face:i,bounds:f,box:{top:b.top,bottom:b.bottom,left:b.left,right:b.right}}]:[]}));
  const pane=document.querySelector('.experience');
  return {label,key,bounds,overlaps,ownMetrics:[...document.querySelectorAll('.conversation-mine,.conversation-mine .palace-spoken,.conversation-mine .palace-meaning,.conversation-mine small')].map(e=>({name:e.className,height:e.getBoundingClientRect().height,font:getComputedStyle(e).fontSize,leading:getComputedStyle(e).lineHeight,margin:getComputedStyle(e).margin,wordBreak:getComputedStyle(e).wordBreak})),step:document.querySelector('.conversation-stage').dataset.step,scroll:pane.scrollHeight-pane.clientHeight,horizontal:document.documentElement.scrollWidth-innerWidth};
 },{faces,label});
 results.push(result);assert.equal(result.horizontal||0,0,`${label} horizontal scroll`);assert.deepEqual(result.overlaps||[],[],`${label} face covered`);assert((result.scroll||0)<=1,`${label} scroll ${result.scroll}`);
}
async function read(p,label){for(let i=0;i<14;i++){await measure(p,`${label}/frame${i}`);const next=p.locator('[data-conversation=next]:visible');if(!await next.count())return;await next.click();}throw Error('reading stuck');}
try{
 for(const viewport of [{width:1024,height:768},{width:1366,height:768},{width:768,height:1024}])for(const [episode,role] of [['happy-prince-v1','prince-swallow'],['emperor-clothes-v1','emperor-minister'],['emperor-clothes-v1','emperor-king']])for(const authored of [false,true]){
  const c=await browser.newContext({viewport,reducedMotion:'reduce'}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));
  const label=`${viewport.width}/${role}/${authored?'dense100':'example'}`;
  await p.goto(`http://127.0.0.1:${server.address().port}/#character-experience:${episode}/${role}`);await p.waitForSelector('.conversation-stage');await read(p,`${label}/opening`);await p.locator('[data-character=begin]').click();
  for(let turn=0;turn<8;turn++){
   await read(p,`${label}/turn${turn}`);
   if(turn===1)await p.screenshot({path:fileURLToPath(new URL(`${role}-${viewport.width}-${authored?'dense':'example'}.png`,out))});
   if(await p.locator('[data-character=original]').isVisible())break;
   const options=p.locator('input[name=character-action]:visible');assert(await options.count()>0);
   const sizes=await options.evaluateAll(nodes=>nodes.map(e=>e.labels[0].textContent.length));await options.nth(sizes.indexOf(Math.max(...sizes))).check();
   await measure(p,`${label}/turn${turn}/preview`);
   if(authored){await p.locator('[data-character=edit]').click();await p.locator('#character-authored').fill('지금제앞에보이는것과이야기를듣고느낀것을다시생각해보고싶습니다'.repeat(4).slice(0,100));}
   await p.locator('[data-character=commit]').click();
  }
  await c.close();
 }
 assert.deepEqual(errors,[]);console.log(`18 journeys, ${results.length} frames: faces visible, no default overflow`);
}finally{await writeFile(new URL('measurements.json',out),JSON.stringify({results,errors},null,2));await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
