// Start each route at the public home page of an in-memory local server.
// The browser uses a fresh context. There are no writes to Web Storage by the test.
import assert from 'node:assert/strict';
import {mkdir, writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {createServer} from '../../../web/server.js';
import {RoomStore} from '../../../web/server/room-store.js';

const {chromium, webkit} = createRequire(new URL('../../../web/package.json',import.meta.url))('playwright-core');
const engine = process.env.IYAGI_TEST_BROWSER || 'chrome';
const out = process.env.IYAGI_QA_OUTPUT;
const cases = [
  ['palace-draft-v4','rabbit','ask','turtle-hears','turtle-looks-up'],
  ['honggildong-v3','gildong','wish','father-rule','father-lowers'],
  ['honggildong-v3','gildong','wish reason relay-father','mother-listens','mother-inclines'],
  ['honggildong-v3','gildong','wish reason keep-word','mother-waits','wick-mother'],
  ['happy-prince-v1','prince-statue','ask','swallow-route','swallow-route'],
  ['everlasting-shirt-v1','shirt-changnam','* * shoes tell invite-line','make-room','welcome-changnam'],
  ['everlasting-shirt-v1','shirt-teacher','greet * listen pass','make-room','welcome-changnam'],
  ['emperor-clothes-v1','emperor-minister','look praise tell * to-king','minister','minister-news'],
  ['emperor-clothes-v1','emperor-king','* * * hold march','minister','minister-news']
];
const server = createServer({store:new RoomStore()});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base = 'http://127.0.0.1:' + server.address().port;
const browser = await (engine==='webkit' ? webkit.launch() : chromium.launch({channel:'chrome'}));

async function follow([episode,role,actions,cue,plate]) {
  const steps=[], errors=[], clips=[], remoteWrites=[];
  const page = await browser.newPage({viewport:{width:1024,height:768},hasTouch:true});
  page.setDefaultTimeout(7500);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{
    const path=new URL(r.url()).pathname;
    if (path.includes('/reactions/cue-')) clips.push(path.split('/').at(-1));
    if (!['GET','HEAD'].includes(r.method())) remoteWrites.push(path);
  });
  const tap=async (loc, description)=>{
    await loc.waitFor();
    const text = description || (await loc.innerText()).trim().split('\n')[0];
    await loc.tap();
    steps.push(text);
  };
  const button=name=>page.getByRole('button',{name,exact:true});
  const shot=async name=>{if(out) await page.screenshot({path:join(out,role+'-'+cue+'-'+name+'.jpg'), quality:86})};
  const revision=()=>page.evaluate(()=>{
    const key=Object.keys(localStorage).find(k=>k.startsWith('iyagi-ensemble-solo-v1:'));
    return key ? JSON.parse(localStorage.getItem(key)).world.revision : -1;
  });
  try {
    await page.goto(base+'/');
    await tap(page.locator('[data-mode=solo]'));
    await tap(page.locator('[data-book="'+episode+'"]'));
    const option=page.locator('#solo-role-dialog[open] label.role-option').filter({has:page.locator('input[value="'+role+'"]')});
    const name=await option.locator('input').getAttribute('aria-label');
    await tap(option,name);
    await tap(page.locator('dialog.role-facts-dialog[open] [data-action=start-solo]'));
    await tap(button('인물이 되어 시작하기'));
    const script=actions.split(' '), clip='cue-'+cue+'.mp4';
    for (const [i,id] of script.entries()) {
      const last = i === script.length - 1;
      await page.locator('.scene-chapter').waitFor();
      const rev=await revision();
      if (id==='*') {
        await tap(page.locator('.turn-handoff button'));
      } else {
        const label=page.locator('label[for="choice-'+id+'"]');
        if(!await label.isVisible()) {
          const choices=page.locator('[data-act-now]:visible').or(button('글로 행동 고르기')).or(button('행동 고르기'));
          await tap(choices.first());
        }
        await tap(label);
        if(last) {
          assert(!clips.includes(clip),'film fetched before confirmation');
          await shot('choice');
        }
        await tap(page.locator('#act button[type=submit]'));
        const lens=page.locator('#act [data-lens]').first();
        if(await lens.isVisible()) await tap(lens);
      }
      await page.waitForFunction(prev=>{
        const key=Object.keys(localStorage).find(k=>k.startsWith('iyagi-ensemble-solo-v1:'));
        return key && JSON.parse(localStorage.getItem(key)).world.revision>prev;
      },rev);
      if(!last) await page.locator('.choice-clip').waitFor({state:'detached'});
    }
    const video=page.locator('video.choice-clip[data-cue="'+cue+'"][data-playing]');
    await video.waitFor();
    await page.waitForFunction(()=>{
      const v=document.querySelector('video.choice-clip');
      return v && v.currentTime>.28 && v.muted && getComputedStyle(v).opacity>.9;
    });
    await shot('motion');
    await video.waitFor({state:'detached'});
    const image=page.locator('img[data-scene-image]:visible').first();
    const result=await image.evaluate(async img=>{await img.decode();return new URL(img.currentSrc).pathname.split('/').at(-1)});
    assert([plate+'-v18.webp',plate+'-v18-640.webp'].includes(result), result);
    assert(clips.includes(clip));
    await shot('still');
    assert.deepEqual(errors,[]);
    assert.deepEqual(remoteWrites,[]);
    console.log(episode,role,cue,result,'ok');
    return {episode,role,cue,steps,clips:[...new Set(clips)],result};
  } catch(error) {
    console.error({episode,role,cue,steps,clips,errors,remoteWrites});
    console.error((await page.locator('body').innerText()).slice(-440));
    throw error;
  } finally { await page.close(); }
}
try {
  if(out) await mkdir(out,{recursive:true});
  const results=[];
  for(const item of cases) {
    if(process.env.IYAGI_JOURNEY_FILTER && !item.join(' ').includes(process.env.IYAGI_JOURNEY_FILTER)) continue;
    results.push(await follow(item));
  }
  if(!process.env.IYAGI_JOURNEY_FILTER) {
    assert.equal(new Set(results.map(r=>r.cue)).size,7);
    if(out) await writeFile(join(out,'routes.json'),JSON.stringify(results,null,2)+'\n');
  }
} finally {
  await browser.close();
  server.closeAllConnections();
  server.close();
}
