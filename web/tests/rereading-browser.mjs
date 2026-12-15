import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { chromium, webkit } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { ensembleWorks } from '../dist/ensemble-content.js';
import { createEnsembleWorld, ensembleChoices, ensembleNode, ensemblePartnerChoice, ensembleStep, ensembleWorldView } from '../dist/ensemble-engine.js';
import { characterWorkFor } from '../dist/character-experience-data.js';
import { characterChoices, createCharacterAttempt, speakAsCharacter, characterResult } from '../dist/character-experience-engine.js';
import { characterScript } from '../dist/character-script.js';
import { experienceStorageKey } from '../dist/experience-records.js';
import { openSoloBook } from './book-selection-journey.mjs';

function finish(work, seat) {
  let world = createEnsembleWorld(work, seat ? ['partner','me'] : ['me','partner']);
  while (world.node !== 'end') {
    const n = ensembleNode(world), actor = n.paired ? seat : n.actor;
    const action = actor===seat ? ensembleChoices(world,seat)[0].id : ensemblePartnerChoice(world);
    world = ensembleStep(world,actor,action);
  }
  return {id:randomUUID(),world};
}
function kingRecord() {
  const work = characterWorkFor('palace-draft-v4','king');
  let attempt = createCharacterAttempt(work);
  while (attempt.state.place !== 'ended') attempt = speakAsCharacter(work,attempt,characterChoices(work,attempt)[0].id);
  const end = characterResult(work,attempt);
  return {id:attempt.id,kind:'character-experience',role:work.role,work:work.episode,script:characterScript(work),
    status:'finished',parentId:null,createdAt:1,updatedAt:2,attempt,ui:{},responses:{},
    snapshot:{workTitle:'토끼전',title:work.title,roleName:work.roleName,lines:[],readings:[],drafts:[],ending:end.title+' '+end.text}};
}
const server = createServer({store:new RoomStore()});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base = 'http://127.0.0.1:'+server.address().port;
const browsers = [];
try {
  const chrome = await chromium.launch(process.env.IYAGI_CHROME ? {executablePath:process.env.IYAGI_CHROME} : {});
  browsers.push(chrome);
  const safari = await webkit.launch();
  browsers.push(safari);
  const failures=[];
  for (const [i,[work,script]] of Object.entries(ensembleWorks).entries()) {
    const browser = i%2 ? safari : chrome;
    const layouts=[{width:1024,height:768},{width:844,height:390},{width:1366,height:768}];
    const viewport=layouts[(i+Number(process.env.IYAGI_QA_LAYOUT ?? 0))%layouts.length];
    const context=await browser.newContext({viewport,hasTouch:true,reducedMotion:'reduce'});
    const page=await context.newPage();page.setDefaultTimeout(10000);
    page.on('pageerror',e=>failures.push(e.message));
    try {
      await page.goto(base+'/#solo');
      await openSoloBook(page,work);
      assert((await page.locator('.role-picker-subtitle').innerText()).endsWith('?'));
      const currentDialog = () => page.locator('dialog.reread-dialog[open]').last();
      const openMap = () => page.getByRole('button',{name:/^갈림길 지도/}).click();
      const close = () => currentDialog().getByRole('button',{name:/닫기$/}).first().click();
      await openMap();
      assert.equal(await currentDialog().locator('.reread-replay').count(),0);
      assert.equal(await currentDialog().locator('.unopened-ending').count(),1);
      const fits = () => currentDialog().locator('.reread-body').evaluate(el=>el.scrollHeight<=el.clientHeight+1 && el.scrollWidth<=el.clientWidth+1);
      assert(await fits(),script.title+' empty map fits '+viewport.width);
      await currentDialog().getByRole('button',{name:'원작 속 위치'}).click();
      const positions = await currentDialog().locator('.map-source ol li').allTextContents();
      assert.equal(positions.length,script.scenes.length);
      assert(positions.every((line,i)=>line.startsWith(script.scenes[i].title+' → 원작 줄거리')));
      await close();
      const roleSheet=page.locator('#solo-role-dialog');
      await roleSheet.locator('[data-full-story]').click();
      const story=page.locator('dialog.full-story-reader[open]');
      await story.getByRole('button',{name:'문장 담기'}).click();
      const picked=await currentDialog().locator('.sentence-options label:has(:checked)').innerText();
      await currentDialog().getByLabel('내 메모 (선택)').fill('이 말이 기억에 남았어요.');
      await currentDialog().getByRole('button',{name:'수첩에 담기'}).click();
      await story.getByRole('button',{name:'닫기',exact:true}).click();
      await roleSheet.getByRole('button',{name:/나의 문장 수첩/}).click();
      assert.equal((await currentDialog().locator('blockquote').innerText()).trim(),picked.trim());
      assert.match(await currentDialog().innerText(),/이 말이 기억에 남았어요/);
      await close();

      const one=finish(work,0), two=finish(work,1);
      const slot='iyagi-ensemble-solo-v1:'+work;
      const store= async (pairs) => page.evaluate(pairs=>{for(const [k,v] of pairs)localStorage.setItem(k,JSON.stringify(v));},pairs);
      await store([[slot+':seat0',one],['iyagi-ensemble-archive:'+one.id,one],[slot+':seat1',{id:randomUUID(),world:createEnsembleWorld(work,['partner','me'])}]]);
      await page.reload();await openSoloBook(page,work);await openMap();
      const oneEnd=ensembleWorldView(one.world,'me').ending;
      await currentDialog().getByRole('heading',{name:oneEnd.title}).waitFor();
      assert(await fits(),script.title+' played map fits '+viewport.width);
      assert.equal(await currentDialog().getByText('두 인물의 기록 함께 읽기 →').count(),0);
      const remembered = await currentDialog().locator('.walked-choice').innerText();
      await currentDialog().getByRole('button',{name:/원작은 어디로 갔을까/}).click();
      assert.equal(await currentDialog().locator('.ending-moment dd').first().innerText(),remembered);
      assert((await currentDialog().locator('.ending-moment dd').nth(1).innerText()).length>0);
      await close();
      await close();
      const records=[[slot+':seat1',two]];
      if(i===0) {
        const original=kingRecord(), attempt=createCharacterAttempt(characterWorkFor(work,'king'));
        const other={...original,id:attempt.id,status:'active',attempt,ui:{page:'play'},snapshot:{...original.snapshot,ending:null}};
        records.push([experienceStorageKey,{version:1,records:[original,other],active:{[work]:other.id}}]);
      }
      await store(records);
      await page.reload();const spine=page.locator('[data-action=open-book][data-book="'+work+'"]');
      await spine.waitFor();
      const notebook=page.getByRole('navigation',{name:'이야기 이동'}).getByRole('button',{name:/나의 문장 수첩/});
      await notebook.click();
      assert((await currentDialog().locator('.notebook-leaf').innerText()).includes(script.title));
      assert.equal((await currentDialog().locator('blockquote').innerText()).trim(),picked.trim());
      await close();
      assert.equal(await spine.locator('.shelf-ribbon').count(),1);
      assert.equal(await spine.locator('.shelf-stitch b').count(),i===0?3:2);
      await openSoloBook(page,work);await openMap();
      assert.ok(await currentDialog().locator('.walked-ending img').evaluateAll(async imgs => {await Promise.all(imgs.map(i=>i.decode()));return imgs.length > 0 && imgs.every(i=>i.naturalWidth>0);}));
      const mapFits = await currentDialog().evaluate(e=>e.getBoundingClientRect().right<=innerWidth && e.getBoundingClientRect().bottom<=innerHeight);
      assert.ok(mapFits);
      await currentDialog().getByRole('link',{name:/두 인물의 기록 함께 읽기/}).click();
      await page.getByRole('heading',{name:'두 인물의 기록 함께 읽기'}).waitFor();
      assert.equal(await page.locator('.record-perspective-column').count(),2);
      assert.deepEqual(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),slot+':seat0'),one);
      await page.goto(base+'/ensemble.html?solo='+work+'&seat=0');
      await page.getByRole('button',{name:'이어하기',exact:true}).click();
      const cover=page.locator('.ending-roll .ending-postcard');
      await cover.getByRole('heading',{name:oneEnd.title}).waitFor();
      await cover.getByRole('button',{name:/원작은 어디로 갔을까/}).click();
      assert.equal(await cover.getAttribute('data-side'),'original');
      assert.equal(await cover.locator('.ending-moment dd').first().innerText(),remembered);
      assert.equal(await cover.locator('.original-after[open]').count(),0);
      await cover.getByRole('button',{name:/내 결말 다시 보기/}).click();
      await cover.getByRole('heading',{name:oneEnd.title}).waitFor();

      await page.goto(base+'/#solo');await openSoloBook(page,work);await openMap();
      await currentDialog().getByRole('button',{name:'다른 인물로 읽기'}).click();
      await currentDialog().getByRole('button',{name:script.roles[0]+' 맡기'}).click();
      await page.waitForURL('**/ensemble.html?**');
      await page.waitForFunction(({key,old})=>JSON.parse(localStorage.getItem(key))?.previousId===old,{key:slot+':seat0',old:one.id});
      const fresh=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),slot+':seat0');
      assert.notEqual(fresh.id,one.id);
      assert.notEqual(fresh.world.node,'end');
      await page.reload();
      assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).id,slot+':seat0'),fresh.id);
      assert.deepEqual(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).world,'iyagi-ensemble-archive:'+one.id),one.world);
      // A new reading already occupies the normal seat. Branch from the archived ending without replacing it.
      await page.goto(base+'/#solo');await openSoloBook(page,work);await openMap();
      const chooseRecord=currentDialog().getByLabel('읽은 결말');
      await chooseRecord.selectOption('ensemble/'+one.id);
      const chooseTurn=currentDialog().getByLabel('다시 볼 선택');
      await chooseTurn.selectOption({index:0});
      const jump=currentDialog().getByRole('link',{name:/이 순간부터 다시 해 보기/});
      const id=Number(new URL(await jump.getAttribute('href'),base).searchParams.get('turn'));
      const before=one.world.events.find(e=>e.id===id);
      await jump.click();await page.waitForURL('**/ensemble.html?**branch=**');
      await page.locator('#action-title').waitFor();
      const forkId=new URL(page.url()).searchParams.get('branch'),forkKey=slot+':seat0:branch:'+forkId;
      const savedFork=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),forkKey);
      assert.equal(savedFork.previousId,one.id);
      assert.equal(savedFork.world.node,before.node);
      assert.deepEqual(savedFork.world.events,one.world.events.slice(0,id-1));
      assert.deepEqual(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),slot+':seat0'),fresh);
      const forkHref=page.url();
      await page.reload();await page.getByRole('button',{name:'이어하기',exact:true}).click();
      assert.equal(page.url(),forkHref);
      await page.goto(base+'/#solo'); await openSoloBook(page,work);await openMap();
      await currentDialog().locator('.map-resume > summary').click();
      await currentDialog().locator('.map-resume a').first().click();
      assert.equal(new URL(page.url()).searchParams.get('branch'),forkId);
      if (i===0) {
        await page.goto(base+'/#solo');await openSoloBook(page,work);await openMap();
        await currentDialog().getByLabel('읽은 결말').selectOption(records.at(-1)[1].records[0].id);
        await currentDialog().getByLabel('다시 볼 선택').selectOption('0');
        await currentDialog().getByRole('link',{name:/이 순간부터 다시 해 보기/}).click();
        await page.locator('[data-character=commit]').waitFor();
        const [original,other]=records.at(-1)[1].records;
        const kingFork=new URL(page.url()).searchParams.get('attempt');
        const saved = await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),experienceStorageKey);
        assert.equal(saved.records.find(r=>r.id===original.id).status,'finished');
        assert.equal(saved.records.find(r=>r.id===kingFork).parentId,original.id);
        assert.equal(saved.active[work],other.id);
        await page.evaluate(()=>{location.hash='solo';});
        await openSoloBook(page,work);await openMap();
        assert.equal(new URL(page.url()).searchParams.has('attempt'),false);
        await currentDialog().locator('.map-resume > summary').click();
        await currentDialog().getByRole('link',{name:/^용왕 ·/}).click();
        await page.locator('[data-character=commit]').waitFor();
        assert.equal(new URL(page.url()).searchParams.get('attempt'),kingFork);
        const commit=page.locator('[data-character=commit]'), originalButton=page.locator('[data-character=original]');
        for (let i=0; i<20 && !await originalButton.isVisible(); i++) {
          const next=page.locator('[data-conversation=next]:visible');
          if (await next.count()) await next.click();
          else { await page.locator('[name=character-action]').first().check(); await commit.click(); }
        }
        const endingHref=page.url();
        await page.getByRole('button',{name:/원작은 어디로 갔을까/}).click();
        await currentDialog().getByRole('button',{name:'이 순간부터 다시 해 보기'}).click();
        const fromCard=new URL(page.url()).searchParams.get('attempt');
        assert.ok(fromCard && fromCard!==kingFork);
        await page.reload();await commit.waitFor();
        assert.equal(new URL(page.url()).searchParams.get('attempt'),fromCard);
        await page.goto(endingHref);
        await page.locator('[data-character-page=ending]').waitFor();
        for (let line=0; line<10 && !await originalButton.isVisible(); line++) await page.locator('[data-conversation=next]').click();
        await originalButton.click();
        for(let i=0; i<15 && !await page.locator('.palace-reflection').count(); i++) await page.locator('[data-character=next]').click();
        const nextReflection=page.locator('[data-reflection=next]:visible');
        if(await nextReflection.count()) await nextReflection.click();
        await page.locator('[data-reflection=write]').click();
        const memory=page.locator('[data-scene-memory]');
        await memory.getByLabel('다시 보고 싶은 순간').selectOption('0');
        assert.equal(await memory.locator('.other-perspective').count(),0);
        await memory.getByRole('button',{name:'토끼의 말이 사실인지 확인하고 싶었어요.'}).click();
        await memory.locator('.other-perspective summary').click();
        assert.equal(await memory.locator('.other-perspective blockquote').innerText(),original.attempt.state.history[0].response);
        await memory.getByRole('button',{name:'이때 내 생각 담기'}).click();
        await page.locator('[data-reflection-writing]:modal [data-record-action=finish-activity]').click();
        await page.locator('[data-record-action=delete-ask]').click();
        await page.locator('[data-record-action=delete-confirm]').click();
        await page.locator('[data-record-deleted]').waitFor();
        const remaining=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),experienceStorageKey);
        assert.equal(remaining.records.some(record=>record.id===kingFork),false);
        assert.equal(remaining.records.find(record=>record.id===fromCard).status,'active');
        assert.equal(remaining.active[work],other.id);
        assert.deepEqual(remaining.records.find(record=>record.id===original.id),original);
        assert.deepEqual(remaining.records.find(record=>record.id===other.id),other);
      }
      console.log(script.title,viewport.width+'×'+viewport.height,'지도·도장·수첩·결말 카드·두 인물 읽기 통과');
    } finally {await context.close();}
  }
  assert.deepEqual(failures,[]);
} finally {await Promise.all(browsers.map(b=>b.close()));await new Promise(resolve=>server.close(resolve));}
