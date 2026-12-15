import assert from 'node:assert/strict';
import { chromium, webkit } from 'playwright-core';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import {createEnsembleWorld, ensembleNode, ensembleStep, validEnsembleWorld} from '../dist/ensemble-engine.js';
import {soloDialogueSpeech} from '../dist/ensemble-content-v13.js';

import { gesturePlates, gestureStills } from './fixtures/choice-gestures.js';
import { settledReactions } from './fixtures/settled-reactions.js';

const cases = [
  ['gildong-gate','honggildong-v3',0,'wish rule reason threat stay tell safe-tell thanks','den'],
  ['turtle-turns','palace-draft-v4',0,'stop relay swear-demand','turtle-resolve'],
  ['turtle-hears','palace-draft-v4',0,'stop relay swear-ask','turtle-resolve'],
  ['turtle-throne','palace-draft-v4',0,'liver quote escort delay go-with','turtle-resolve'],
  ['rabbit-grass','palace-draft-v4',0,'stop relay swear-demand scope rabbit-grass turtle-water','shore'],
  ['turtle-water','palace-draft-v4',0,'stop relay swear-demand scope rabbit-grass turtle-water silent','shore-report'],
  ['gildong-hurt','honggildong-v3',0,'hurt','father'],
  ['gildong-asks','honggildong-v3',0,'ask','father'],
  ['father-pauses','honggildong-v3',0,'wish listen','gildong-example'],
  ['gildong-seated','honggildong-v3',0,'wish rule reason keep-word','mother-quiet'],
  ['mother-cloth','honggildong-v3',0,'wish rule reason relay-father','mother-heard'],
  ['family-night','honggildong-v3',0,'wish comfort reason threat stay ask-shelter offer stay expel stay-again allow mother value','end'],
  ['wick-mother','honggildong-v3',0,'wish rule reason keep-word wait','gildong-mother-answer'],
  ['ruby-palm','happy-prince-v1',1,'request accept deliver sill','ruby-mother-message'],
  ['welcome-changnam','everlasting-shirt-v1',0,'ask shoes tell listen invite-line pass','tomorrow'],
  ['march-minister','emperor-clothes-v1',1,'look truth inspect praise to-king','king-rumor'],
].map(c=>[...c,'v17']).concat([...settledReactions,...gesturePlates,...gestureStills].map(([name,episode,seat,steps,node])=>[name,episode,seat,steps,node,'v18']));
const sizes=[[844,390],[1024,768],[1366,768],[667,375]];
const dir=process.env.IYAGI_QA_OUTPUT;
if(dir) await mkdir(dir,{recursive:true});
const server=createServer({store:new RoomStore()});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port;
const browser=process.env.IYAGI_TEST_BROWSER==='webkit' ? await webkit.launch() : await chromium.launch({
  executablePath:process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
});
async function check([name,episode,seat,steps,node,version],[width,height]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:true});
  page.setDefaultTimeout(6000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  try {
    let world=createEnsembleWorld(episode,seat===0?['me','peer']:['peer','me'],'ensemble-'+version);
    for(const step of steps.split(' ')) world=ensembleStep(world,ensembleNode(world).actor,step,soloDialogueSpeech(world,step));
    assert.equal(world.node,node);
    assert(validEnsembleWorld(world));
    const key='iyagi-ensemble-solo-v1:'+episode+':seat'+seat;
    await page.addInitScript(({key,world})=>localStorage.setItem(key,JSON.stringify({id:'art-check',world})),{key,world});
    await page.goto(base+'/ensemble.html?solo='+episode+'&seat='+seat);
    await page.getByRole('button',{name:'이어하기',exact:true}).click();
    const img=page.locator(node==='end'?'.ending-art img[data-scene-image]':'.scene-aside img[data-scene-image]');
    await img.waitFor();
    if(node==='end') {
      const title=page.locator('.ending-art + * h1#stage-title, .ending-book h1#stage-title').first();
      await title.focus();
      assert.equal(await title.evaluate(el=>getComputedStyle(el).outlineStyle),'none');
    }
    const info=await img.evaluate(async el=>{
      await Promise.all([el.decode(),document.fonts.ready]);
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      const rect=el.getBoundingClientRect(), aside=el.closest('aside,.ending-art').getBoundingClientRect();
      // Measure the painted image inside its box. Contain can leave paper on
      // either side, especially for a head-to-toe portrait on a phone.
      const style=getComputedStyle(el), source=el.naturalWidth/el.naturalHeight;
      const scale=style.objectFit==='contain'? Math.min : Math.max;
      const factor=scale(rect.width/el.naturalWidth,rect.height/el.naturalHeight);
      const w=el.naturalWidth*factor,h=el.naturalHeight*factor;
      const [fx,fy]=style.objectPosition.split(' ').map(p=>parseFloat(p)/100);
      const visible=(x,y)=>document.elementFromPoint(
        rect.x+(rect.width-w)*fx+w*x, rect.y+(rect.height-h)*fy+h*y)===el;
      return {url:el.currentSrc.split('/').at(-1),alt:el.alt,width:Math.min(rect.width,w),height:Math.min(rect.height,h),
        frame:el.closest('.scene-figure')?.getBoundingClientRect().width ?? aside.width,
        shown:Math.min(1,rect.height/h),source,whole:el.hasAttribute('data-whole-composition'),fit:style.objectFit,
        crownAndFace:visible(.47,.19)&&visible(.47,.32),
        headAndShoes:visible(.75,.2)&&visible(.695,.92)&&visible(.82,.92),
        leaf:aside.width,spot:!!el.closest('.picture-field'),overflow:document.documentElement.scrollWidth-innerWidth};
    });
    assert([name+'-'+version+'.webp',name+'-'+version+'-640.webp'].includes(info.url),name+' displayed '+info.url);
    assert(info.alt && info.width>150 && info.height>96 && info.overflow<=1,JSON.stringify(info));
    if(!info.spot) {
      assert(info.frame >= .98 * info.leaf, 'the text must not set the illustration width');
      assert(info.shown>1/1.20,'the top and bottom of the gesture must remain in view: '+JSON.stringify(info));
      if(info.whole) assert.equal(info.fit,'contain');
      if(name==='royal-return') assert(info.crownAndFace,'the crown and face stay clear of controls');
      if(name==='winter-yard') assert(info.headAndShoes,'the head and both sandals stay clear of controls');
    }
    assert.deepEqual(errors,[]);
    assert.equal(await page.locator('video.choice-clip').count(),0);
    if(dir) await page.screenshot({path:join(dir,version+'-'+name+'-'+width+'.jpg'),quality:85});
    console.log(version,name,width,'ok');
  } catch(e) {
    console.error(name,width,e.message.slice(0,200),(await page.locator('body').innerText()).slice(0,125));
    process.exitCode=1;
  } finally { await page.close(); }
}
try {
  const tasks=cases.filter(([id])=>!process.env.IYAGI_ART||process.env.IYAGI_ART.split(',').includes(id))
    .flatMap((c,i)=>(process.env.IYAGI_FULL_QA?sizes:[sizes[i%sizes.length]]).map(size=>[c,size]));
  for(let i=0;i<tasks.length;i+=3) await Promise.all(tasks.slice(i,i+3).map(args=>check(...args)));
} finally {
  await browser.close();
  server.closeAllConnections();
  server.close();
}
