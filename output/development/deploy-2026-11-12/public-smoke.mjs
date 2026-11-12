import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {chromium} from '../../../web/node_modules/playwright-core/index.mjs';
import {openSoloBook,selectSoloRole} from '../../../web/tests/book-selection-journey.mjs';
import {rolePaths} from '../../../web/dist/role-paths.js';
const origin='https://iyagi-sogeuro.vercel.app';
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const proof={origin,scope:'Public Chrome headless, fresh anonymous contexts; five representative openings plus father selection and teacher opening; no real-device, classroom or full-branch claim',cases:[],errors:[],failedAssets:[],hashes:[]};
const paths=['book-selection.css','conversation-stage.css','role-scene-art.js','story-app.js','tools-dialog.css','assets/portraits/father-scholar-v2.webp','assets/scenes/gildong-father-pov-v2.webp','assets/scenes/teacher-changnam-pov-v2.webp'];
const pending=[];const seen=new Set();
try {
 const context=await browser.newContext({viewport:{width:1366,height:768},reducedMotion:'reduce'});
 const page=await context.newPage();page.setDefaultTimeout(30000);
 page.on('pageerror',e=>proof.errors.push(e.message));
 page.on('response',r=>{
  if(!r.url().startsWith(origin+'/'))return;
  const path=new URL(r.url()).pathname.slice(1);
  if(r.status()>=400&&/\.(?:js|css|webp|jpg|mp4)$/.test(path))proof.failedAssets.push({path,status:r.status()});
  if(paths.includes(path)&&!seen.has(path)){seen.add(path);pending.push((async()=>{try{
   const actual=createHash('sha256').update(await r.body()).digest('hex');
   const expected=createHash('sha256').update(await readFile(new URL('../../../web/dist/'+path,import.meta.url))).digest('hex');
   proof.hashes.push({path,match:actual===expected,actual,expected});
  }catch(e){proof.errors.push('hash '+path+': '+e.message);}})());}
 });
 await page.goto(origin);assert.match(await page.locator('.audience').textContent(),/6학년/);
 for(const [work,plan] of Object.entries(rolePaths)){
  await page.goto(origin+'/#solo');await openSoloBook(page,work);
  if(work==='honggildong-v3'){
   for(const width of [1024,1366]){
    await page.setViewportSize({width,height:768});await selectSoloRole(page,'father');
    const src=await page.locator('.solo-book-details [data-portrait="father"]').evaluate(async el=>{
     const url=getComputedStyle(el).backgroundImage.match(/url\(["']?(.*?)["']?\)/)[1];const img=new Image();img.src=url;await img.decode();return {url,width:img.naturalWidth};
    });assert(src.url.endsWith('father-scholar-v2.webp'));assert.equal(src.width,1024);
    proof.cases.push({type:'father-selection',width,src});
   }
  }
  await selectSoloRole(page,plan.main);await page.locator('[data-action="start-solo"]').click();
  const begin=page.locator('[data-character="begin"], [data-palace="opening-next"]').first();await begin.waitFor({state:'visible'});
  const imgs=await page.locator('#experience img').evaluateAll(async list=>{const visible=list.filter(img=>img.getClientRects().length);await Promise.all(visible.map(img=>img.decode()));return visible.map(img=>({src:img.getAttribute('src'),width:img.naturalWidth}));});
  assert(imgs.length>0&&imgs.every(x=>x.width>0));
  proof.cases.push({type:'representative-opening',work,role:plan.main,images:imgs});
 }
 await page.goto(origin+'/#solo');await openSoloBook(page,'everlasting-shirt-v1');await selectSoloRole(page,'shirt-teacher');
 await page.locator('[data-action="start-solo"]').click();await page.locator('[data-character="begin"]').waitFor();
 const teacher=await page.locator('.conversation-art img').evaluate(async img=>{await img.decode();return {src:img.getAttribute('src'),width:img.naturalWidth};});
 assert.equal(teacher.src,'assets/scenes/teacher-changnam-pov-v2.webp');proof.cases.push({type:'teacher-opening',image:teacher});
 await Promise.all(pending);assert.deepEqual(proof.errors,[]);assert.deepEqual(proof.failedAssets,[]);
 assert.equal(proof.hashes.length,paths.length);assert(proof.hashes.every(h=>h.match));
 console.log(JSON.stringify({cases:proof.cases.length,matchingAssets:proof.hashes.length,errors:proof.errors.length}));
}finally{await writeFile(new URL('./public-smoke.json',import.meta.url),JSON.stringify(proof,null,2));await browser.close();}
