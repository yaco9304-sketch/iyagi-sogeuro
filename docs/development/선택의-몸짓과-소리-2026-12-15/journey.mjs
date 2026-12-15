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
const viewport = {width: Number(process.env.IYAGI_WIDTH || 1024), height: Number(process.env.IYAGI_HEIGHT || 768)};
const touch = viewport.width < 1200;
const cases = [
  ['palace-draft-v4','rabbit','stop swear-demand rabbit-water reveal explain boundary','shore-startle','reveal','surf'],
  ['honggildong-v3','gildong','ask difference threat threat sit tell thanks temple granary share post decoys','father-concern','ask','sleeve'],
  ['happy-prince-v1','prince-statue','ask withdraw city watch watch hear-journey ask-news','spring-guest','hear-journey','flight'],
  ['everlasting-shirt-v1','shirt-teacher','greet * listen pass remember listen hear revise','school-wait','hear','wind'],
  ['emperor-clothes-v1','emperor-minister','look truth * * heard confirm recover','loom-protest','confirm','timber']
];
const server = createServer({store:new RoomStore()});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base = 'http://127.0.0.1:' + server.address().port;
const browser = await (engine==='webkit' ? webkit.launch() : chromium.launch({channel:'chrome'}));

async function follow([episode,role,actions,cue,chosen,effect]) {
  const steps=[], errors=[], clips=[], remoteWrites=[], sounds=[];
  const page = await browser.newPage({viewport,hasTouch:touch});
  page.setDefaultTimeout(7500);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{
    const path=new URL(r.url()).pathname;
    if (path.includes('/sounds/story-')) sounds.push(path.split('/').at(-1));
    if (path.includes('/reactions/cue-')) clips.push(path.split('/').at(-1));
    if (!['GET','HEAD'].includes(r.method())) remoteWrites.push(path);
  });
  await page.addInitScript(()=>{
    window.foley=[];
    document.addEventListener('playing',e=>{
      if (e.target.id==='interface-sound' && e.target.currentSrc.includes('/story-'))
        window.foley.push(e.target.currentSrc.split('/').at(-1));
    },true);
  });
  const tap=async (loc, description)=>{
    await loc.waitFor();
    const text = description || (await loc.innerText()).trim().split('\n')[0];
    if (touch) await loc.tap();
    else await loc.click();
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
      const target = id === chosen;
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
        if(target) {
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
      if (target) {
        const video=page.locator('video.choice-clip[data-cue="'+cue+'"][data-playing]');
        await video.waitFor();
        await page.waitForFunction(()=>{
          const v=document.querySelector('video.choice-clip');
          return v && v.currentTime>.28 && v.muted && getComputedStyle(v).opacity>.9;
        });
        await shot('motion');
        await video.waitFor({state:'detached'});
        const image=page.locator('img[data-scene-image]:visible').first();
        const file=await image.evaluate(async img=>{await img.decode();return new URL(img.currentSrc).pathname.split('/').at(-1)});
        assert([cue+'-v18.webp',cue+'-v18-640.webp'].includes(file), file);
        assert(clips.includes(clip));
        const sound='story-'+effect+'.mp3';
        assert(sounds.includes(sound),sound+' missing: '+sounds.join(' '));
        const heard=await page.evaluate(()=>window.foley);
        assert(heard.includes(sound),'No playing event: '+heard.join(' '));
        await shot('still');
      } else await page.locator('.choice-clip').waitFor({state:'detached'});
    }
    await page.locator('.ending-book').waitFor();
    await shot('end');
    assert(await page.locator('.ending-history li').count()>0);
    const ending=await page.locator('.ending-book #stage-title').first().innerText();
    await tap(page.locator('#open-reading'));
    await page.locator('.paper-comparison').waitFor();
    assert(await page.locator('.paper-original .prose').count());
    await shot('compare');
    const all=page.locator('#reading [data-reading-scope="all"]');
    if (await all.isVisible()) await tap(all);
    await tap(page.locator('#reading > form button').first());
    await tap(page.locator('#write-from-overview'));
    const picker=page.locator('#reflection-choice');
    if (!await picker.inputValue()) await picker.selectOption({index:1});
    const note='다시 읽으니 내가 한 말에 상대가 어떻게 대답했는지 눈에 들어왔다.';
    await page.locator('#reflection-text').fill(note);
    await tap(button('내 생각 보관하기'));
    await page.locator('.saved-thought').waitFor();
    assert((await page.locator('.saved-thought').innerText()).includes(note));
    await shot('reflection');
    await tap(button('결말과 체험 기록 열기'));
    await tap(page.locator('[data-scene-bookmarks] summary'));
    await tap(page.locator('[data-bookmark-scene]').first());
    await page.locator('.scene-chapter').waitFor();
    await shot('replay');
    assert.deepEqual(errors,[]);
    assert.deepEqual(remoteWrites,[]);
    console.log(episode,role,cue,ending,'ok');
    return {episode,role,cue,viewport,touch,steps,clips:[...new Set(clips)],sounds:[...new Set(sounds)],ending};
  } catch(error) {
    console.error({episode,role,cue,steps,clips,sounds,errors,remoteWrites});
    console.error((await page.locator('body').innerText()).slice(-440));
    await shot('error');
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
    assert.equal(new Set(results.map(r=>r.cue)).size,5);
    if(out) await writeFile(join(out,'routes.json'),JSON.stringify(results,null,2)+'\n');
  }
} finally {
  await browser.close();
  server.closeAllConnections();
  server.close();
}
