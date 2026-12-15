import { gesturePlates } from './fixtures/choice-gestures.js';
import { settledReactions } from './fixtures/settled-reactions.js';
import { captureNarration } from './fixtures/choice-echoes.js';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { chromium, webkit } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { createClassroom, joinClassroom, classroomCommand } from '../server/classroom-store.js';
import { ensembleVersion, ensembleWritingVersion, ensembleReflectionForm } from '../dist/ensemble-content.js';
import { createEnsembleWorld, ensembleNode, ensembleStep, ensembleWorldView, validEnsembleWorld } from '../dist/ensemble-engine.js';
import { soloDialogueSpeech } from '../dist/ensemble-content-v13.js';
import { turnIllustration } from '../dist/ensemble-turn-art.js';
import { roomSessionKey } from '../dist/story-storage-keys.js';

const cases = [
  ['palace-draft-v4',0,'liver quote escort mission ask-safety scope',['rabbit-water','rabbit-grass']],
  ['honggildong-v3',0,'wish comfort reason',['relay-father','keep-word']],
  ['happy-prince-v1',1,'request accept deliver',['thimble','sill']],
  ['everlasting-shirt-v1',0,'ask shoes tell listen',['invite-line','keep-between']],
  ['emperor-clothes-v1',0,'ask truth inspect praise',['to-crowd','to-king']],
];
const tablet = {width:1024,height:768}, phone = {width:844,height:390}, laptop = {width:1366,height:768};
const output = process.env.IYAGI_QA_OUTPUT;
if (output) await mkdir(output,{recursive:true});
const store = new RoomStore();
const server = createServer({store});
await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
const origin = 'http://127.0.0.1:' + server.address().port;
const browser = process.env.IYAGI_TEST_BROWSER === 'webkit' ? await webkit.launch()
  : await chromium.launch({executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const spot = (page, id) => page.locator('[data-picture-action="' + id + '"]');
async function reachable(button) {
  await button.waitFor();
  return button.evaluate(el => {
    const b = el.getBoundingClientRect();
    return b.width >= 44 && b.height >= 44 && b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight
      && el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));
  });
}
async function solo(id,seat,prefix,actions,which) {
  const viewport = [tablet,phone,laptop][which];
  const page = await browser.newPage({viewport,hasTouch:which!==2,reducedMotion:'reduce'});
  page.setDefaultTimeout(9000);
  const action = actions[which%2];
  try {
    const world = prefix.split(' ').reduce((w,a)=>ensembleStep(w,ensembleNode(w).actor,a,soloDialogueSpeech(w,a)),
      createEnsembleWorld(id,seat ? ['peer','me'] : ['me','peer']));
    const key = 'iyagi-ensemble-solo-v1:' + id + ':seat' + seat;
    await page.addInitScript(({key,world})=>{
      if (!localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify({id:'picture-browser',world}));
    },{key,world});
    await page.goto(origin + '/ensemble.html?solo='+id+'&seat='+seat);
    const resume = page.getByRole('button',{name:'이어하기',exact:true});
    if (which === 2) await resume.click();
    else await resume.tap();
    for (const offered of actions) assert(await reachable(spot(page,offered)), id + '/' + offered + ' ' + viewport.width);
    assert(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1 && document.documentElement.scrollWidth<=innerWidth+1),id+' document scroll');
    const image = page.locator('.scene-aside img[data-scene-image]:visible').first();
    const before = await image.getAttribute('src');
    if (id === 'honggildong-v3' || id === 'everlasting-shirt-v1') {
      const artBox = await image.boundingBox(), choiceBox = await spot(page, action).boundingBox();
      assert(artBox.height > 40 && artBox.y + artBox.height <= choiceBox.y + 1, id + ' keeps speech buttons below the illustration');
    }
    if (output && ['happy-prince-v1','honggildong-v3'].includes(id) && which === 0) {
      await image.evaluate(img=>img.decode());
      const filename = id === 'honggildong-v3' ? '홍길동전-어머니와-대화.jpg' : '행복한왕자-루비-놓을자리.jpg';
      await page.screenshot({path:join(output,filename),type:'jpeg',quality:82});
    }
    if (which === 2) {
      await spot(page,action).focus();
      await page.keyboard.press('Enter');
    } else await spot(page,action).tap();
    await page.waitForFunction(({key,action})=>JSON.parse(localStorage.getItem(key)).world.events.some(e=>e.action===action),{key,action});
    const saved = await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).world,key);
    assert(validEnsembleWorld(saved));
    assert.equal(saved.events.filter(e=>e.action===action).length,1);
    const previous = turnIllustration(ensembleWorldView(world,'me'));
    const next = turnIllustration(ensembleWorldView(saved,'me'),previous.src);
    const expected = next.small ?? next.src;
    assert.notEqual(before,expected,id + ': the completed move must change the picture');
    await page.waitForFunction(expected=>[...document.querySelectorAll('.scene-aside img[data-scene-image]')].some(img=>img.getBoundingClientRect().width>0 && img.complete && img.naturalWidth>0 && img.getAttribute('src')===expected),expected);
    console.log(id, viewport.width+'×'+viewport.height, action, '→',saved.node);
    return expected;
  } finally {await page.close();}
}
async function sendLine(page,action,speech) {
  const skip=page.locator('[data-act-now]:visible').first();
  const choose=page.getByRole('button',{name:'행동 고르기',exact:true});
  await skip.or(choose).first().waitFor();
  if(await skip.count()) await skip.tap();
  else await choose.tap();
  await page.locator('label[for="choice-'+action+'"]').tap();
  await page.locator('#speech:visible').fill(speech);
  const submitted=page.waitForResponse(r=>r.request().method()==='POST' && r.url().endsWith('/commands') &&
    r.request().postDataJSON()?.action===action);
  await page.locator('#act button[type=submit]').tap();
  assert((await submitted).ok());
}

async function classroomAt(prefix,episode=cases[0][0],viewport=tablet) {
  const role = {'palace-draft-v4':'rabbit','honggildong-v3':'gildong','happy-prince-v1':'prince-statue',
    'everlasting-shirt-v1':'shirt-changnam','emperor-clothes-v1':'emperor-minister'}[episode];
  const teacher = createClassroom(store,{episode,role,groups:1,activityVersion:ensembleVersion,writingVersion:ensembleWritingVersion,reflectionForm:ensembleReflectionForm,requestId:randomUUID()});
  const code = teacher.snapshot.code;
  const seats = Array.from({length:4},(_,i)=>joinClassroom(store,code,{group:1,nickname:'독자'+(i+1),protocol:9,requestId:randomUUID()}));
  const snapshot = seat=>store.get(seat.snapshot.code,seat.token,9);
  function command(seat, input) {
    const {code,version,activityVersion,instanceId,contentDigest,round,beat,configEpoch}=snapshot(seat);
    return store.command(code,seat.token,{protocol:9,version,activityVersion,instanceId,contentDigest,round,beat,configEpoch,requestId:randomUUID(),...input});
  }
  for(const seat of seats) command(seat,{type:'ready',ready:true});
  classroomCommand(store,code,teacher.token,{type:'start',requestId:randomUUID()});
  for(const action of prefix.split(' ')) {
    const seat=seats.slice(0,2).find(s=>snapshot(s).current.myTurn);
    const current=snapshot(seat).current;
    command(seat,{type:'ensemble-action',action,speech:current.choices.find(c=>c.id===action).label,ensembleRevision:current.revision});
  }
  const requested=[];
  const pages=await Promise.all(seats.slice(0,2).map(async (seat,i)=>{
    const page=await browser.newPage({viewport,hasTouch:true,reducedMotion:'no-preference'});
    page.setDefaultTimeout(10000);
    page.on('request',r=>{
      if(r.url().includes('/reactions/cue-') || r.url().includes('/sounds/story-'))
        requested.push(i+':'+r.url().split('/').at(-1));
    });
    await page.addInitScript(({key,session})=>sessionStorage.setItem(key,JSON.stringify(session)),{key:roomSessionKey,session:{code:seat.snapshot.code,token:seat.token,protocol:9}});
    await page.goto(origin+'/ensemble.html?class='+code);
    return page;
  }));
  return {pages,seats,snapshot,requested};
}

async function schoolPair() {
  const {pages,seats,snapshot,requested}=await classroomAt('stop relay');
  try {
    const question='자라 어른, 뭍까지 함께 가 주시겠소?';
    const answer='뭍까지는 데려다주겠소. 그 뒤는 나도 장담하지 못하오.';
    await Promise.all(pages.map(p=>p.locator('.scene-aside').waitFor()));
    await sendLine(pages[0],'swear-ask',question);
    await pages[1].getByText(question,{exact:false}).first().waitFor();
    assert.deepEqual(requested,[], 'a question cannot trigger the other pupil’s answer');
    assert.equal(snapshot(seats[1]).current.events.at(-1).speech,question);
    await sendLine(pages[1],'scope',answer);
    await Promise.all(pages.map(async page=>{
      const video=page.locator('video.choice-clip[data-cue="scope"][data-playing]');
      await video.waitFor();
      assert(await video.evaluate(v=>{
        const b=v.getBoundingClientRect();
        return [...document.querySelectorAll('.picture-spot')].every(btn=>{
          const r=btn.getBoundingClientRect();
          return r.right<=b.x || b.right<=r.x || r.bottom<=b.y || b.bottom<=r.y;
        });
      }));
    }));
    assert.deepEqual([...new Set(requested)].sort(),['0:cue-scope.mp4','1:cue-scope.mp4']);
    assert.equal(snapshot(seats[0]).current.events.at(-1).speech,answer);
    await pages[0].getByText(answer,{exact:false}).first().waitFor();
    assert.equal(snapshot(seats[2]).current.revision,0);
    assert(await reachable(spot(pages[0],'rabbit-grass')));
    assert(await reachable(spot(pages[1],'turtle-water')));
    await Promise.all([spot(pages[0],'rabbit-grass').tap(),spot(pages[1],'turtle-water').tap()]);
    for(const page of pages) {
      const places=page.locator('.shore-positions');
      await places.waitFor();
      assert(await places.evaluate(el => el.closest('figure').clientWidth >= el.closest('aside').clientWidth - 2),'자리 그림이 왼쪽 책장을 채운다');
      assert.match(await places.getAttribute('aria-label'),/토끼 · 풀숲 어귀/);
      assert.match(await places.getAttribute('aria-label'),/자라 · 물가/);
    }
    assert.equal(await spot(pages[0],'whisper').count(),0);
    assert(await reachable(spot(pages[0],'silent')));
    assert.equal(snapshot(seats[0]).current.node,'shore');
    if(output) await pages[0].screenshot({path:join(output,'토끼전-두학생이-고른자리.jpg'),type:'jpeg',quality:82});
    console.log('함께하기 · 두 학생의 자리가 양쪽 화면에 나타남');
  } finally {await Promise.all(pages.map(p=>p.close()));}
}
async function pairedCoast(first,viewport,turtleInWater) {
  const {pages,seats,snapshot}=await classroomAt('stop relay swear-ask scope',cases[0][0],viewport);
  const actions=['rabbit-water',turtleInWater?'turtle-water':'turtle-sand'];
  const name=turtleInWater?'shore-foam':'shore-footprints';
  const state=i=>snapshot(seats[i]).current;
  try {
    const buttons=actions.map((a,i)=>spot(pages[i],a));
    await Promise.all(buttons.map(b=>b.waitFor()));
    const revision=state(first).revision;
    await buttons[first].tap();
    await pages[first].waitForFunction(()=>!document.querySelector('[data-picture-action="rabbit-water"],[data-picture-action="turtle-sand"]'));
    assert.equal(state(first).revision,revision+1);
    for(const i of [0,1]){
      assert(!state(i).shorePositions);
      assert.equal(await pages[i].locator('.shore-positions').count(),0);
      assert.doesNotMatch(await pages[i].locator('img[data-scene-image]').first().evaluate(img=>img.currentSrc),/shore-foam|shore-footprints/);
    }
    assert(!state(1-first).events.some(e=>e.action===actions[first]));
    await buttons[1-first].tap();
    for(const page of pages){
      const places=page.locator('.shore-positions');
      await places.waitFor();
      await page.waitForFunction(file=>document.querySelector('.picture-canvas img')?.currentSrc.includes(file),name+'-v18');
      assert.equal(await places.getAttribute('aria-label'),'토끼 · 물가, 자라 · '+(turtleInWater?'물가':'모래밭'));
      const strip=await places.locator('.shore-place').allTextContents();
      assert.equal(strip[turtleInWater?2:0].startsWith('물가'),true);
      assert(strip[1].includes('모래밭'));
      if(output && page===pages[0])await page.screenshot({path:join(output,name+'-'+viewport.width+'.jpg'),quality:84});
    }
    assert.deepEqual(state(0).shorePositions,state(1).shorePositions);
    assert.equal(state(0).revision,revision+2);
    assert.equal(state(2).revision,0);
    assert(await reachable(spot(pages[0],'whisper')));
    assert(await reachable(spot(pages[0],'call')));
    const [quiet,call,scene]=await Promise.all([
      spot(pages[0],'whisper').boundingBox(),spot(pages[0],'call').boundingBox(),
      pages[0].locator('.picture-canvas img').boundingBox()
    ]);
    assert(quiet.x+quiet.width<call.x,'the two speech targets do not overlap');
    if(viewport.height<=400) assert(Math.max(quiet.y+quiet.height,call.y+call.height)<scene.y+scene.height*.4,
      'the targets leave the rabbit and turtle in view');
    await pages[1].reload();
    await pages[1].waitForFunction(file=>document.querySelector('.picture-canvas img')?.currentSrc.includes(file),name+'-v18');
    console.log('coast',name,viewport.width,'first seat',first,'ok');
  } finally {await Promise.all(pages.map(p=>p.close()));}
}

async function pairedReport() {
  const {pages,seats,snapshot}=await classroomAt('liver separate-evidence claim');
  const [rabbit,turtle]=pages;
  const report='토끼에게 그렇게 들었습니다. 제가 직접 살펴본 건 아닙니다.';
  const response='그러면 저와 함께 뭍으로 가 보시겠소?';
  const state=index=>snapshot(seats[index]).current;
  const visible=(page,words)=>page.getByText(words,{exact:false}).filter({visible:true}).first().waitFor();
  async function edit(page,words) {
    await page.locator('#write-own .story-info-trigger').tap();
    await page.locator('#speech:visible').fill(words);
    await page.getByRole('button',{name:'닫고 계속하기'}).tap();
  }
  async function send(page,action) {
    const sent=page.waitForResponse(r=>r.url().endsWith('/commands') &&
      r.request().method()==='POST' && r.request().postDataJSON()?.action===action);
    await page.locator('#act button[type=submit]').tap();
    const lens=page.locator('#act [data-lens]').first();
    if(await lens.isVisible())await lens.tap();
    assert((await sent).ok());
  }
  try {
    await spot(turtle,'both').tap();
    await turtle.locator('#choice-both:checked').waitFor({state:'attached'});
    await edit(turtle,report);
    assert.equal(state(0).revision,3);
    assert(!(await rabbit.locator('body').innerText()).includes(report));
    await send(turtle,'both');
    await visible(rabbit,report);
    await visible(turtle,'네가 직접 확인한 건 어디까지냐');
    assert.equal(state(0).events.at(-1).speech,report);
    assert.equal(state(0).events.at(-1).action,'both');
    assert(!state(1).myTurn);
    await rabbit.reload();
    await visible(rabbit,report);
    await rabbit.locator('[data-act-now]:visible').or(rabbit.getByRole('button',{name:'행동 고르기',exact:true})).first().tap();
    await rabbit.locator('label[for="choice-escort"]').tap();
    await edit(rabbit,response);
    assert.equal(state(1).revision,4);
    assert(!(await turtle.locator('body').innerText()).includes(response));
    await send(rabbit,'escort');
    await visible(turtle,response);
    await turtle.addInitScript(captureNarration);
    await turtle.reload();
    await visible(turtle,response);
    await turtle.getByRole('button',{name:'이 쪽 읽어 주기'}).tap();
    const spoken=await turtle.evaluate(()=>window.narrated.at(-1));
    assert(spoken.includes('직접 확인한 건 어디까지냐'));
    assert(!spoken.includes(report) && !spoken.includes(response) && !spoken.includes('제가 직접 보여 드리지요'));
    await turtle.getByRole('button',{name:'읽기 멈추기'}).tap();
    await turtle.locator('#scene-help').tap();
    await turtle.getByRole('button',{name:'지금까지 오간 말'}).tap();
    const log=await turtle.locator('#reading[open]').innerText();
    assert(log.includes(report) && log.includes(response) && log.includes('직접 확인한 건 어디까지냐'));
    assert(!log.includes('제가 직접 보여 드리지요'));
    await turtle.keyboard.press('Escape');
    assert.equal(state(1).node,'escort');
    assert.equal(state(1).revision,5);
    assert.equal(state(2).revision,0);
    for(const n of [0,1])assert.deepEqual(state(n).events.slice(-2).map(e=>e.speech),[report,response]);
    assert(!JSON.stringify(state(2)).includes(report));
    if(output) await turtle.screenshot({path:join(output,'자라가-들은-대답.jpg'),quality:82});
    console.log('함께하기 · 그림을 고른 뒤 전송 전 비공개, 짝의 두 문장과 재접속 확인');
  } catch(error) {
    if(output) await Promise.all(pages.map((page,i)=>page.screenshot({path:join(output,'pair-'+i+'-failure.jpg')})));
    throw error;
  } finally {await Promise.all(pages.map(page=>page.close()));}
}
async function pairedReaction([name,episode,reader,steps,node,cue], viewport) {
  const path=steps.split(' '), last=path.pop();
  // The classroom fixture sends each role's own words, including the father.
  const action=last==='ask-rule'?'ask-spoken':last;
  const {pages,seats,snapshot,requested}=await classroomAt(path.join(' '),episode,viewport);
  try {
    await Promise.all(pages.map(p=>p.locator('.scene-aside').waitFor()));
    const actor=pages.findIndex((_,i)=>snapshot(seats[i]).current.myTurn);
    const page=pages[actor], picture=spot(page,action);
    if (cue.startsWith('mother-')) assert.equal(await page.locator('[data-choice-moment^="father/"]').count(),0);
    assert.deepEqual(requested,[],'no clip on room entry');
    const sent=page.waitForResponse(r=>r.url().endsWith('/commands') && r.request().postDataJSON()?.action===action);
    if (await picture.isVisible()) await picture.tap();
    else {
      const now=page.locator('[data-act-now]:visible');
      await now.or(page.getByRole('button',{name:'행동 고르기',exact:true})).first().tap();
      await page.locator('label[for="choice-'+action+'"]').tap();
    }
    // The minister walks over as soon as the reader touches the king.
    if (action!=='to-king') {
      assert.deepEqual(requested,[],'unconfirmed choices must not start the clip');
      await page.locator('#act button[type=submit]').tap();
      const lens=page.locator('#act [data-lens]').first();
      if (await lens.isVisible()) await lens.tap();
    }
    assert((await sent).ok());
    const recipients=['minister','make-room'].includes(cue)?[0,1]:[reader];
    await Promise.all(recipients.map(async i=>{
      const video=pages[i].locator('video.choice-clip[data-playing][data-cue="'+cue+'"]');
      await video.waitFor();
      assert(await video.evaluate(v=>{
        const box=v.getBoundingClientRect();
        const canvas=v.closest('.picture-canvas');
        if (v.dataset.plate && v.closest('.picture-field') && !canvas) return false;
        if (canvas) {
          const image=canvas.querySelector('img[data-scene-image]').getBoundingClientRect();
          if (['left','top','width','height'].some(k=>Math.abs(box[k]-image[k])>1)) return false;
        }
        return v.muted && getComputedStyle(v).pointerEvents==='none' &&
          [...document.querySelectorAll('.picture-spot,.picture-enlarge')].every(control=>{
           const b=control.getBoundingClientRect();
           if (canvas) return control.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));
           return b.right<=box.left || b.left>=box.right || b.bottom<=box.top || b.top>=box.bottom;
          });
      }),cue+' must keep picture choices usable');
      if (output && i===reader) await pages[i].screenshot({path:join(output,'pair-'+cue+'-'+viewport.width+'.jpg'),quality:82});
    }));
    assert.equal(snapshot(seats[reader]).current.node,node);
    assert.equal(snapshot(seats[2]).current.revision,0);
    assert.equal(snapshot(seats[3]).current.revision,0);
    await pages[reader].waitForFunction(file=>document.querySelector('img[data-scene-image]')?.currentSrc.includes(file),name+'-v18');
    await Promise.all(pages.map(p=>p.locator('video.choice-clip').waitFor({state:'detached'})));
    assert.deepEqual([...new Set(requested)].sort(),recipients.map(i=>i+':cue-'+cue+'.mp4'));
    console.log('pair',cue,viewport.width,recipients.join(','),'ok');
  } catch(error) {
    console.error(cue,viewport.width,(await Promise.all(pages.map(p=>p.locator('body').innerText()))).map(s=>s.slice(-245)));
    throw error;
  } finally {await Promise.all(pages.map(page=>page.close()));}
}
try {
  if (!process.env.IYAGI_CUE || process.env.IYAGI_CUE==='coast') {
    for (const size of (process.env.IYAGI_FULL_QA?[tablet,phone,laptop,{width:667,height:375}]:[tablet])) {
      for (const first of [0,1]) {
        await pairedCoast(first,size,first===0);
        if (process.env.IYAGI_FULL_QA) await pairedCoast(first,size,first!==0);
      }
    }
  }
  if (!process.env.IYAGI_CUE) {
    for (const item of cases) {
      const images=[];
      for(let size=0;size<3;size++) images.push(await solo(...item,size));
      assert.notEqual(images[0],images[1],item[0] + ': different actions should leave different pictures');
    }
    await schoolPair();
    await pairedReport();
  }
  for (const item of [...settledReactions,...gesturePlates].filter(c=>c[5] && (!process.env.IYAGI_CUE || process.env.IYAGI_CUE.split(',').includes(c[5])))) {
    for (const size of (process.env.IYAGI_FULL_QA?[tablet,phone,laptop]:[tablet])) await pairedReaction(item,size);
  }
} finally {await browser.close();server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
