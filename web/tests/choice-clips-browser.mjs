import assert from 'node:assert/strict';
import { chromium, webkit } from 'playwright-core';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { createEnsembleWorld, ensembleStep, ensembleNode, validEnsembleWorld } from '../dist/ensemble-engine.js';
import { soloDialogueSpeech } from '../dist/ensemble-content-v13.js';
import { settledReactions } from './fixtures/settled-reactions.js';
import { gestures, gesturePlates } from './fixtures/choice-gestures.js';
const finalPose=new Map([...settledReactions,...gesturePlates].filter(row=>row[5]).map(([name,,,,,cue])=>[cue,name+'-v18']));

const cases = [
  ...gestures.map(([id,episode,seat,,,prefix,action])=>[episode,seat,prefix,action,id]),
  ['palace-draft-v4',0,'stop relay','swear-demand','mission','토끼 공, 내 등에 오르시오. 용왕께서는 그대와 함께 다녀오라 하셨소.'],
  ['palace-draft-v4',0,'stop relay','swear-ask','scope','육지까지는 내가 데려다주겠소. 돌아온 뒤의 일까지 약속할 수는 없소.'],
  ...['scope','mission','hold'].map(action=>['palace-draft-v4',1,'liver quote escort mission ask-safety',action,action]),
  ['happy-prince-v1',1,'request accept deliver fan report stay request-tell deliver detail heard stay request','deliver','match'],
  ['palace-draft-v4',0,'liver quote escort mission ask-safety scope rabbit-grass turtle-sand','whisper','shore'],
  ['palace-draft-v4',0,'liver quote escort mission ask-safety scope rabbit-grass turtle-water','silent','grass'],
  ['honggildong-v3',1,'wish','listen','listen'],
  ['everlasting-shirt-v1',0,'ask','shoes','shoe'],
  ['emperor-clothes-v1',1,'look truth','inspect','loom'],
  ['happy-prince-v1',1,'request','question','ask'],
  ['happy-prince-v1',1,'request','decline','decline'],
  ['happy-prince-v1',1,'ask','tell','request'],
  ['happy-prince-v1',0,'','withdraw','rest'],
  ['happy-prince-v1',0,'ask tell','withdraw','fly'],
  ['happy-prince-v1',1,'request accept deliver fan report','stay','first'],
  ['happy-prince-v1',1,'request accept','deliver','depart'],
  ['happy-prince-v1',1,'request accept deliver fan report stay request-tell','deliver','roof'],
  ['happy-prince-v1',1,'request accept deliver fan report stay request-tell deliver detail heard','stay','last'],
  ['happy-prince-v1',1,'request accept deliver fan report stay request-tell deliver detail heard stay request deliver detail urge-leave stay','tell','gold'],
  ['palace-draft-v4',1,'liver separate-evidence claim','both','report'],
  ['palace-draft-v4',1,'liver separate-evidence claim','quote','king'],
  ['palace-draft-v4',0,'stop relay swear-demand mission rabbit-water turtle-sand','hear','listen-still'],
  ['honggildong-v3',0,'wish rule','reason','speak'],
  ['honggildong-v3',0,'wish rule reason wish stay tell safe-tell','worry','gate'],
  ['happy-prince-v1',1,'request accept deliver fan report stay request-tell object ask','deliver','writer'],
  ['everlasting-shirt-v1',1,'','greet','greet'],
  ['emperor-clothes-v1',1,'separate-notes both compare inspect','check','inspect'],
  ['palace-draft-v4',0,'','ask','turtle-hears'],
  ['honggildong-v3',0,'','wish','father-rule'],
  ['honggildong-v3',0,'wish rule reason','relay-father','mother-listens'],
  ['honggildong-v3',0,'wish rule reason','keep-word','mother-waits'],
  ['happy-prince-v1',0,'','ask','swallow-route'],
  ['everlasting-shirt-v1',1,'greet fire private listen invite-line','pass','make-room'],
  ['everlasting-shirt-v1',0,'ask shoes tell listen','invite-line','make-room'],
  ['emperor-clothes-v1',0,'look truth inspect praise','to-king','minister'],
  ['emperor-clothes-v1',1,'separate-notes both compare hold town-announce','march','minister'],
  ['happy-prince-v1',1,'request','accept','accept'],
];
function heightFor(id) {
  if (gestures.some(row=>row[0]===id)) return 670;
  if (['turtle-hears','father-rule','mother-waits','make-room'].includes(id)) return 762;
  if (id==='mother-listens') return 790;
  if (['scope','mission','hold','report','minister'].includes(id)) return 670;
  return id==='request'?598:504;
}
const sizes = [[1024,768], [844,390], [1366,768]];
const server = createServer({store:new RoomStore()});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base = 'http://127.0.0.1:' + server.address().port;
const dir = process.env.IYAGI_QA_OUTPUT;
if (dir) await mkdir(dir,{recursive:true});
const browser = process.env.IYAGI_TEST_BROWSER === 'webkit' ? await webkit.launch() :
  await chromium.launch({executablePath:process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});

async function check([episode,seat,prefix,action,id,reply], [width,height], mode) {
  const page = await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:mode==='reduced'?'reduce':'no-preference'});
  page.setDefaultTimeout(4800);
  const errors = [], loads = [], sounds = [];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('request',req=>{
    if (req.url().includes('/reactions/cue-')) loads.push(req.url().split('/').at(-1));
    if (req.url().includes('/sounds/story-')) sounds.push(req.url().split('/').at(-1));
  });
  await page.addInitScript(mode=>{
    if (mode==='quiet') localStorage.setItem('iyagi-sound-effects', JSON.stringify({enabled:false,volume:25}));
    if (mode==='speaking') Object.defineProperty(window,'speechSynthesis',{
      value:{speaking:true, getVoices:()=>[], cancel(){}}
    });
    window.storyPlayback=[];
    document.addEventListener('playing',e=>{
      if (e.target.id==='interface-sound' && e.target.currentSrc.includes('/story-'))
        window.storyPlayback.push(e.target.currentSrc.split('/').at(-1));
    },true);
  },mode);
  try {
    if (mode==='late-sound') await page.route('**/sounds/story-*.mp3',async route=>{
      await new Promise(resolve=>setTimeout(resolve,900));
      await route.continue().catch(()=>{});
    });
    if (mode==='failure') await page.route('**/reactions/cue-*.mp4',route=>route.abort());
    if (mode==='slow') await page.route('**/reactions/cue-*.mp4',async route=>{await new Promise(resolve=>setTimeout(resolve,1650));await route.continue().catch(()=>{});});
    if (mode==='saving') await page.addInitScript(()=>Object.defineProperty(navigator,'connection',{value:{saveData:true}}));
    let world=createEnsembleWorld(episode,seat===0?['me','peer']:['peer','me']);
    for (const step of prefix.split(' ').filter(Boolean)) world=ensembleStep(world,ensembleNode(world).actor,step,soloDialogueSpeech(world,step));
    const key='iyagi-ensemble-solo-v1:'+episode+':seat'+seat;
    await page.addInitScript(({key,world,seat})=>{
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key,JSON.stringify({id:'cue-case',world}));
      const place=JSON.stringify(['cue-case',seat,world.revision,world.node]);
      sessionStorage.setItem('ensemble-scene-position:'+place,JSON.stringify({choosing:true,page:0}));
    },{key,world,seat});
    await page.goto(base+'/ensemble.html?solo='+episode+'&seat='+seat);
    await page.getByRole('button',{name:world.revision?'이어하기':'인물이 되어 시작하기',exact:true}).click();
    const label=page.locator('label[for="choice-'+action+'"]');
    const spot=page.locator('[data-picture-action="'+action+'"]');
    if (await spot.isVisible()) await spot.click();
    else await label.click();
    if(reply)assert(!(await page.locator('body').innerText()).includes(reply));
    assert.equal(loads.length,0);
    assert.deepEqual(sounds,[], 'no scene sound before confirmation');
    if (mode==='speaking') assert(await page.evaluate(()=>speechSynthesis.speaking));
    await page.locator('#act button[type=submit]').click();
    const lens=page.locator('#act [data-lens]').first();
    if (await lens.isVisible()) await lens.click();
    await page.waitForFunction(({key,rev})=>JSON.parse(localStorage.getItem(key)).world.revision>rev,{key,rev:world.revision});
    const result=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).world,key);
    assert.equal(result.events[world.revision].action,action);
    assert(validEnsembleWorld(result));
    if (reply) {
      // Solo advances the rabbit's line and the scripted answer together.
      assert.equal(result.node,'shore-positions');
      assert.equal(result.revision,world.revision+2);
      assert.equal(result.events.at(-1).action,id);
      await page.waitForFunction(s=>document.body.innerText.includes(s),reply);
      await page.evaluate(()=>document.fonts.ready);
      const clipped=await page.evaluate(()=>[...document.querySelectorAll('.dialogue-receipt,.turn-main')].filter(el=>el.scrollHeight>el.clientHeight+1).map(el=>el.className));
      assert.deepEqual(clipped,[], 'both spoken lines and the next choice fit');
    }
    const player=page.locator('video.choice-clip[data-playing]');
    if (mode==='play'||mode==='interrupt') {
      await player.waitFor();
      await page.waitForFunction(()=>{const v=document.querySelector('.choice-clip');return v && v.currentTime>.19 && getComputedStyle(v).opacity>.9;});
      const geometry=await player.evaluate(v=>{
        const video=v.getBoundingClientRect(),aside=v.closest('aside').getBoundingClientRect();
        const controls=[...document.querySelectorAll('.picture-spot, .picture-enlarge')];
        const cramped=controls.filter(button=>{
          const label=button.querySelector('span');
          if(!label) return false;
          const lines=label.getBoundingClientRect().height/parseFloat(getComputedStyle(label).lineHeight);
          return lines>=3 || button.scrollWidth>button.clientWidth+1;
        }).map(button=>button.innerText);
        const covered=controls.filter(button=>{
          const box=button.getBoundingClientRect();
          if (v.closest('.picture-canvas')) {
            const field=v.closest('.picture-field').getBoundingClientRect();
            if (box.top < field.top-1 || box.bottom > field.bottom+1 ||
                box.left < field.left-1 || box.right > field.right+1) return true;
            return !button.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2));
          }
          return box.x<video.right && box.right>video.x && box.y<video.bottom && box.bottom>video.y;
        }).map(button=>button.innerText);
        const image=v.closest('.scene-open,.picture-canvas')?.querySelector('img[data-scene-image]');
        const settled=image && v.dataset.plate;
        const still=image?.getBoundingClientRect();
        const matches=settled && ['left','top','width','height'].every(k=>Math.abs(video[k]-still[k])<=1)
          && getComputedStyle(v).objectFit===getComputedStyle(image).objectFit
          && getComputedStyle(v).objectPosition===getComputedStyle(image).objectPosition
          && image.currentSrc.includes('-v18') && Math.abs(image.naturalHeight-image.naturalWidth*v.videoHeight/v.videoWidth)<1.6;
        return {cramped,covered,ratio:video.width/aside.width,interactive:controls.length>0,settled,matches,
          alignment:settled && [video.toJSON(),still.toJSON(),getComputedStyle(v).objectFit,getComputedStyle(image).objectFit,getComputedStyle(v).objectPosition,getComputedStyle(image).objectPosition,image.currentSrc,v.videoWidth,v.videoHeight,image.naturalWidth,image.naturalHeight]};
      });
      assert.deepEqual(geometry.covered,[]);
      if (finalPose.has(id)) assert(geometry.settled, 'the film must replace its still, including for illustrated choices');
      if (geometry.interactive && !geometry.settled) assert(await player.evaluate(v=>{
        const b=v.getBoundingClientRect();
        return [...document.querySelectorAll('.picture-enlarge,.experience-settings-launcher')].every(el=>{
          const r=el.getBoundingClientRect();
          return r.right<=b.left || b.right<=r.left || r.bottom<=b.top || b.bottom<=r.top;
        });
      }),'keep the inset clear of the gear and zoom controls');
      assert.deepEqual(geometry.cramped,[]);
      if(geometry.settled) assert(geometry.matches,'the last pose keeps its position '+JSON.stringify(geometry.alignment));
      else if(!geometry.interactive) assert(geometry.ratio>.98, 'the caption must not set the picture width');
      const state=await player.evaluate(v=>[v.dataset.cue,v.muted,v.loop,v.controls,getComputedStyle(v).pointerEvents,v.videoHeight]);
      assert.deepEqual(state,[id,true,false,false,'none',heightFor(id)]);
      // The 3:2 request has a 897:896 sample aspect ratio after even-pixel encoding.
      const displayed=await player.evaluate(v=>v.videoWidth);
      assert(displayed===896 || (['request','mission','scope','hold','report'].includes(id) && Math.abs(displayed-896)<=1));
      if (mode==='interrupt') {
        await page.locator('#open-scene').click();
        await page.locator('video.choice-clip').waitFor({state:'detached'});
        await page.keyboard.press('Escape');
      } else if (dir) await page.screenshot({path:join(dir,(reply?action:id)+'-seat'+seat+'-'+width+'.jpg'),quality:78});
    } else await page.waitForTimeout(mode==='slow'?1900:420);
    await page.locator('video.choice-clip').waitFor({state:'detached'});
    await page.waitForFunction(()=>Array.from(document.querySelectorAll('.scene-aside img[data-scene-image]'))
      .some(img=>img.naturalWidth>0 && img.getBoundingClientRect().width>0));
    if (finalPose.has(id)) {
      const displayed=await page.locator('.scene-aside img[data-scene-image]:visible').first().evaluate(el=>el.currentSrc);
      assert(displayed.includes('/'+finalPose.get(id)),id+' '+mode+' showed '+displayed);
    }
    if (mode==='reduced'||mode==='saving') assert.deepEqual(loads,[]);
    else assert.deepEqual([...new Set(loads)],['cue-'+id+'.mp4']);
    const count=loads.length, soundCount=sounds.length;
    const heard=await page.evaluate(()=>window.storyPlayback);
    const silent=['saving','quiet','speaking'].includes(mode);
    if (silent) assert.deepEqual(sounds,[]);
    if (silent || mode==='late-sound') assert.deepEqual(heard,[]);
    if (mode==='late-sound') assert(sounds.length>0);
    if (gestures.some(row=>row[0]===id) && mode==='play') {
      assert.equal(heard.length,1,id+' '+heard);
      assert.equal(new Set(sounds).size,1);
    }
    await page.reload();
    await page.getByRole('button',{name:'이어하기',exact:true}).click();
    await page.locator('#open-scene').waitFor();
    await page.waitForTimeout(240);
    assert.equal(loads.length,count);
    assert.equal(sounds.length,soundCount);
    assert.deepEqual(await page.evaluate(()=>window.storyPlayback),[]);
    assert.deepEqual(errors,[]);
    console.log(id,width,mode,result.node,'ok');
  } catch (error) {
    console.error(id,mode,width,loads,errors,(await page.locator('body').innerText()).slice(-360));
    throw error;
  } finally { await page.close(); }
}
try {
  const selected=cases.filter(c=>!process.env.IYAGI_CUE || (process.env.IYAGI_CUE==='swear'?c[5]:process.env.IYAGI_CUE.split(',').includes(c[4])));
  const tests=selected.flatMap((c,i)=>{
    const viewports=c[5] ? [...sizes,[667,375],[740,360]] : finalPose.has(c[4]) ? [...sizes,[667,375]] : sizes;
    if (c[4]==='minister' && c[1]===1) viewports.push([568,320],[640,360]);
    return (process.env.IYAGI_FULL_QA ? viewports : [sizes[i%sizes.length]]).map(size=>[c,size,'play']);
  });
  const fallbacks=process.env.IYAGI_FULL_QA ? selected.filter(c=>['accept','turtle-hears','minister','spring-guest','loom-protest'].includes(c[4]))
    : process.env.IYAGI_CUE ? [] : [cases.at(-1)];
  for(const item of fallbacks.filter(c=>c[4]==='spring-guest')) {
    for (const mode of ['quiet','speaking','late-sound']) tests.push([item,sizes[0],mode]);
  }
  for(const item of fallbacks) for(const mode of ['reduced','failure','saving','slow','interrupt']) tests.push([item,sizes[0],mode]);
  // Headless WebKit shares an audio device between contexts. Three simultaneous
  // starts can exceed the 550 ms cutoff even with local files.
  const concurrent=[];
  for (const args of tests) {
    if (process.env.IYAGI_TEST_BROWSER==='webkit' && gestures.some(row=>row[0]===args[0][4])) await check(...args);
    else concurrent.push(args);
  }
  for(let i=0;i<concurrent.length;i+=3) await Promise.all(concurrent.slice(i,i+3).map(test=>check(...test)));
} finally {
  await browser.close();
  server.closeAllConnections();
  server.close();
}
