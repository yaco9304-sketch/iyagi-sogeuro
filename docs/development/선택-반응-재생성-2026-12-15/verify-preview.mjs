import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { settledReactions } from '../../../web/tests/fixtures/settled-reactions.js';
const {chromium,webkit}=createRequire(new URL('../../../web/package.json',import.meta.url))('playwright-core');
export async function verifyPreview(folder,entries,html,withSound=false){
const output=fileURLToPath(new URL('qa/preview/',folder));
mkdirSync(output,{recursive:true});
const media=entries.filter(x=>x[5]).length;
for(const engine of [chromium,webkit]) {
 const browser=await engine.launch(engine===webkit ? {} : {channel:'chrome'});
 try {
  const page=await browser.newPage({viewport:{width:1366,height:768},hasTouch:true,offline:true});
  page.setDefaultTimeout(5200);
  const errors=[],network=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
  await page.goto(new URL(html,folder).href);
  const decode=async()=>page.locator('#still').evaluate(async img=>{
    await img.decode();
    return img.naturalWidth && img.alt;
  });
  const seen=new Set(),photos=new Set();
  const issues=[];
  for(const [width,height] of [[1366,768],[1024,768],[844,390],[667,375]]) {
   await page.setViewportSize({width,height});
   for(let i=0;i<entries.length;i++){
    const name=await page.locator('#node').inputValue();
    assert(await decode(),name);
    const current=await page.locator('#still').evaluate(e=>e.src.slice(0,125));
    if(width===1366) {
     seen.add(name);
     await page.locator('#compare').click();
     assert(await decode(),name);
     assert.notEqual(await page.locator('#still').evaluate(e=>e.src.slice(0,125)),current,name);
     await page.locator('#compare').click();
     assert(await decode());
    }
    const spill=await page.evaluate(()=>{
     const clipped=[...document.querySelectorAll('main,header,nav,article,section,footer,button:not([hidden])')].filter(el=>{
       return el.scrollHeight>el.clientHeight+2||el.scrollWidth>el.clientWidth+2;
     }).map(el=>el.id||el.tagName);
     if(document.documentElement.scrollWidth>innerWidth+1||document.documentElement.scrollHeight>innerHeight+1)clipped.push('document');
     return clipped;
    });
    if(spill.length)issues.push([width,name,spill]);
    if(!i||['mother-inclines','school-wait'].includes(name)&&width===844||['minister-news','loom-protest'].includes(name)&&width===667)
     await page.screenshot({path:join(output,engine.name()+'-'+width+'-'+name+'.jpg'),quality:86});
    if(width===844){
     await page.locator('#enlarge').tap();
     await page.locator('#large').evaluate(async e=>e.decode());
     assert(await page.locator('#zoom').isVisible());
     await page.keyboard.press('Escape');
    }
    await page.locator('#next').click();
   }
  }
  assert.equal(seen.size,entries.length);
  // Touch browsers may emit a click immediately after a drag, or none at all.
  const movePage=async(from,to,click)=>{
   await page.locator('#enlarge').evaluate((button,{from,to,click})=>{
    const pointer=(name,x)=>button.dispatchEvent(new PointerEvent(name,{pointerType:'touch',
      clientX:x,clientY:155,pointerId:4,isPrimary:true,bubbles:true}));
    pointer('pointerdown',from);
    pointer('pointerup',to);
    if(click) button.dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1}));
   },{from,to,click});
  };
  const initial=await page.locator('#node').inputValue();
  await movePage(250,45,true);
  assert.notEqual(await page.locator('#node').inputValue(),initial);
  assert(!await page.locator('#zoom').isVisible());
  await movePage(45,250,false);
  assert.equal(await page.locator('#node').inputValue(),initial);
  await page.locator('#enlarge').focus();
  await page.keyboard.press('Enter');
  assert(await page.locator('#zoom').isVisible());
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>performance.now()>=blockTapUntil);
  await page.locator('#enlarge').tap();
  assert(await page.locator('#zoom').isVisible());
  await page.keyboard.press('Escape');
  await page.locator('#filter').tap();
  if(withSound)await page.locator('audio').evaluate(a=>{
   a.addEventListener('playing',()=>{a.dataset.heard=document.getElementById('node').value});
  });
  for(let i=0;i<media;i++){
   const name=await page.locator('#node').inputValue();
   photos.add(name);
   await page.locator('#play').tap();
   await page.waitForFunction(()=>document.querySelector('video.live')?.currentTime>.03);
   const ok=await page.locator('video').evaluate(v=>v.muted&&!v.loop&&v.duration>=2&&v.duration<=3&&v.videoWidth===896);
   assert(ok,name);
   if(withSound)await page.waitForFunction(n=>document.querySelector('audio').dataset.heard===n,name);
   await page.getByRole('button',{name:/다시 보기/}).waitFor();
   await page.keyboard.press('ArrowRight');
  }
  assert.equal(photos.size,media);
  await page.locator('#play').click();
  await page.locator('#back').click();
  assert.equal(await page.locator('video.live').count(),0);
  if(withSound)assert(await page.locator('audio').evaluate(a=>a.paused&&!a.hasAttribute('src')));
  await page.locator('#filter').tap();
  for(const b of await page.locator('nav button').all()) {
   await b.click();
   assert.equal(await b.getAttribute('aria-pressed'),'true');
  }
  console.log(engine.name(),seen.size,'spreads x 4 sizes,',photos.size,'films',errors,network,JSON.stringify(issues));
  assert.deepEqual(errors,[]);
  assert.deepEqual(network,[]);
  if(issues.length)process.exitCode=1;
 } finally {await browser.close()}
}
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
 const folder=new URL('../../../output/development/flow-kling-20261215/',import.meta.url);
 await verifyPreview(folder,settledReactions,'선택-반응-미리보기.html');
}
