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
    if (output && id === 'happy-prince-v1' && which === 0) {
      await image.evaluate(img=>img.decode());
      await page.screenshot({path:join(output,'행복한왕자-루비-놓을자리.jpg'),type:'jpeg',quality:82});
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
async function schoolPair() {
  const [episode,,prefix] = cases[0];
  const teacher = createClassroom(store,{episode,role:'rabbit',groups:1,activityVersion:ensembleVersion,writingVersion:ensembleWritingVersion,reflectionForm:ensembleReflectionForm,requestId:randomUUID()});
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
  const pages=await Promise.all(seats.slice(0,2).map(async seat=>{
    const page=await browser.newPage({viewport:tablet,hasTouch:true});
    page.setDefaultTimeout(10000);
    await page.addInitScript(({key,session})=>sessionStorage.setItem(key,JSON.stringify(session)),{key:roomSessionKey,session:{code:seat.snapshot.code,token:seat.token,protocol:9}});
    await page.goto(origin+'/ensemble.html?class='+code);
    return page;
  }));
  try {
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
try {
  for(const item of cases) {
    const images=[];
    for(let size=0;size<3;size++) images.push(await solo(...item,size));
    assert.notEqual(images[0],images[1],item[0] + ': different actions should leave different pictures');
  }
  await schoolPair();
} finally {await browser.close();await new Promise(resolve=>server.close(resolve));}
