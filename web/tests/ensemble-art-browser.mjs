import { openDecision } from './ensemble-student-journey.mjs';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
import {ensembleVersion,ensembleWorks} from '../dist/ensemble-content.js';
import {ensembleArt} from '../dist/ensemble-art.js';
import {createEnsembleWorld,ensembleNode,ensembleStep,ensembleWorldView} from '../dist/ensemble-engine.js';
const out=process.env.IYAGI_QA_OUTPUT;assert(out);await mkdir(out,{recursive:true});
const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true}),base=`http://127.0.0.1:${server.address().port}`;
const report={scope:'Chrome emulation; synthetic local attempts; not physical devices or students',cases:[],errors:[]};
const cases=[
 ['palace-draft-v4',[],0],['palace-draft-v4',['stop'],1],['palace-draft-v4',['liver','check'],0],['palace-draft-v4',['liver','quote','escort','delay'],0],['palace-draft-v4',['liver','quote','escort','mission','reveal','plead'],0],
 ...['listen','rule','comfort'].map(a=>['honggildong-v3',['wish',a],0]),
 ['happy-prince-v1',['request','accept'],1],['happy-prince-v1',['request','decline'],0],['happy-prince-v1',['request','accept','deliver'],0],['happy-prince-v1',['request','accept','deliver'],1],['happy-prince-v1',['request','accept','deliver','fan','brief'],0],
 ['happy-prince-v1',['request','accept','deliver','fan','brief','request','deliver'],0],['happy-prince-v1',['request','accept','deliver','fan','brief','request','deliver','request','deliver'],0],['happy-prince-v1',['request','accept','deliver','fan','brief','request','deliver','request','deliver','tell','request','give'],0],
 ...['allow','listen','question'].map(a=>['everlasting-shirt-v1',['ask','private','private',a],0]),['everlasting-shirt-v1',['ask','private','private','allow','wait'],1],
 ['emperor-clothes-v1',['look','truth'],1],['emperor-clothes-v1',['look','praise','question'],0],['emperor-clothes-v1',['look','truth','delay'],0],['emperor-clothes-v1',['look','praise','inspect','praise','tell','pause'],1]
];
async function enter(p,id,actions,seat,edition='ensemble-v2'){
 let w=createEnsembleWorld(id,seat===0?['me','partner']:['partner','me'],edition);for(const a of actions)w=ensembleStep(w,ensembleNode(w).actor,a);
 await p.goto(base);await p.evaluate(({id,w,seat})=>{localStorage.clear();localStorage.setItem(`iyagi-ensemble-solo-v1:${id}:seat${seat}`,JSON.stringify({id:`art-${id}`,world:w}));},{id,w,seat});
 await p.goto(`${base}/ensemble.html?solo=${id}&seat=${seat}`);
 await p.locator('[data-first-reading=next],[data-first-reading=start],#stage-title').first().waitFor();
 while(await p.locator('[data-first-reading=next]').count())await p.locator('[data-first-reading=next]').click();
 if(await p.locator('[data-first-reading=start]').count())await p.locator('[data-first-reading=start]').click();
 await p.locator('[data-scene-image]').waitFor({state:'attached'});return w;
}
try{
 for(const [index,[id,actions,seat]]of cases.entries()){
  const c=await browser.newContext({viewport:{width:1024,height:768}}),p=await c.newPage();p.on('pageerror',e=>report.errors.push(e.message));
  const w=await enter(p,id,actions,seat),art=ensembleArt(ensembleWorldView(w,'me')),img=p.locator('[data-scene-image]');
  assert.equal(await img.getAttribute('alt'),art.alt);assert.equal(await img.getAttribute('src'),art.small||art.src);
  await img.evaluate(e=>e.decode());assert(await img.evaluate(e=>e.naturalWidth>0));
  if(await p.locator('[name=action]').count()){
   await img.evaluate(e=>window.qaArtImage=e);await p.locator('[name=action]').first().check();assert(await img.evaluate(e=>e===window.qaArtImage),'Selecting an action must retain the already loaded scene image');assert.equal(await img.getAttribute('src'),art.small||art.src);
   await p.locator('#write-own summary').click();await p.locator('#speech').fill('그림을 보고 남긴 내 말');
  }
  await p.locator('[data-do=scene]').click();await p.locator('#reading .scene-large').evaluate(e=>e.decode());
  assert.equal(await p.locator('#reading .scene-large').getAttribute('src'),art.src);await p.keyboard.press('Escape');assert.equal(await p.evaluate(()=>document.activeElement.id),'open-scene');
  if(await p.locator('#speech').count())assert.equal(await p.locator('#speech').inputValue(),'그림을 보고 남긴 내 말');
  await p.evaluate(()=>scrollTo(0,0));await img.evaluate(e=>e.decode());await p.screenshot({path:`${out}/${String(index).padStart(2,'0')}-${id}.png`});
  await p.reload();await p.locator('[data-scene-image]').waitFor();assert.equal(await p.locator('[data-scene-image]').getAttribute('src'),art.small||art.src);await p.locator('[data-scene-image]').evaluate(e=>e.decode());report.cases.push({id,node:w.node,seat,src:art.src,selectionDoesNotPreview:true,zoom:true,reload:true});await c.close();
 }
 for(const id of Object.keys(ensembleWorks)){
  const c=await browser.newContext({viewport:{width:1024,height:768}}),p=await c.newPage(),seat=id==='everlasting-shirt-v1'?1:0;await enter(p,id,[],seat,ensembleVersion);await openDecision(p);
  await p.locator('[data-scene-image]').evaluate(e=>e.decode());const art=await p.locator('[data-do=scene]').boundingBox();assert(art.width>=240,`${id}: image too small`);
  const submit=await p.locator('#act .primary').boundingBox();assert(submit.y+submit.height<=769,`${id}: initial decision below tablet viewport ${submit.y+submit.height}`);
  await p.screenshot({path:`${out}/${id}-initial-landscape.png`});await c.close();
 }
 // An unavailable optional illustration must not stop writing or sending an action.
 const c=await browser.newContext({viewport:{width:1024,height:768}}),p=await c.newPage();await p.route(/\/assets\/(?:pov\/court-immersive-v4|ensemble\/base-court-640)\.webp$/,r=>r.abort());await enter(p,'palace-draft-v4',[],0);
 await p.locator('.scene-image-fallback').waitFor();assert(await p.locator('[data-do=scene]').isDisabled());await p.locator('[name=action]').first().check();await p.locator('#act .primary').click();if(await p.locator('[data-lens]').count())await p.locator('[data-lens]').first().click();await p.locator('[data-do=npc]').waitFor();await c.close();report.failedImageContinues=true;
 assert.deepEqual(report.errors,[]);report.passed=true;
}finally{await writeFile(`${out}/art-browser.json`,JSON.stringify(report,null,2));await browser.close();await new Promise(r=>server.close(r));}
console.log(JSON.stringify({passed:report.passed,cases:report.cases.length,errors:report.errors}));
