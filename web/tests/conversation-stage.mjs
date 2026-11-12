import assert from 'node:assert/strict';
import {mkdir, writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
import {episodes} from '../dist/episode-registry.js';
const variant = process.env.CONVERSATION_DRAFT || 'short';
const out = new URL(process.env.IYAGI_REVIEW_OUT || `../../output/development/solo-ux-clarity-2026-11-11/implementation/verification/${variant}/`, import.meta.url);
await mkdir(out, {recursive:true});
const server = createServer({store:new RoomStore()});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const result={checks:[], layouts:[], errors:[]};
async function advance(page) {
  for(let i=0;i<12;i++) {
    const next=page.locator('[data-conversation="next"]:visible');
    if(!await next.count())return;
    await next.click();
  }
  throw Error('reading did not reach controls');
}
async function layout(page,label) {
  await page.evaluate(()=>document.fonts.ready);
  const images=page.locator('.conversation-art img');
  if(await images.count()) await images.evaluateAll(nodes=>Promise.all(nodes.map(node=>node.decode())));
  else assert(await page.locator('[data-role-senses]').isVisible(), `${label} has an image or the intended sensory scene`);
  const measure=await page.evaluate(()=>{
    const pane=document.querySelector('.experience');
    const els=[...document.querySelectorAll('.conversation-other,.conversation-mine,.conversation-actions,.conversation-navigation button')].filter(e=>e.checkVisibility());
    return {scroll:pane.scrollHeight-pane.clientHeight,width:document.documentElement.scrollWidth-innerWidth,boxes:els.map(e=>({name:e.className,top:e.getBoundingClientRect().top,bottom:e.getBoundingClientRect().bottom,left:e.getBoundingClientRect().left,right:e.getBoundingClientRect().right})),height:innerHeight};
  });
  result.layouts.push({label,...measure});
  assert(measure.width<=1,`${label} horizontal overflow`);
  assert(measure.scroll<=1,`${label} default viewport scroll ${measure.scroll}`);
  const overlap=await page.evaluate(()=>{
    const root=document.querySelector('dialog[open]') || document;
    const zones=[...root.querySelectorAll('.conversation-other,.conversation-narration,.conversation-mine,.conversation-actions')].filter(e=>e.checkVisibility()).map(e=>e.getBoundingClientRect());
    return zones.some((a,i)=>zones.slice(i+1).some(b=>Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top)+1&&Math.min(a.right,b.right)>Math.max(a.left,b.left)+1));
  });
  assert(!overlap,`${label} zones overlap`);
  if (!await page.locator('dialog[open]').count()) {
    const covered=await page.evaluate(()=>{
      const gear=document.querySelector('.settings-launcher').getBoundingClientRect();
      return [...document.querySelectorAll('.conversation-actions label,.conversation-actions button,.conversation-footer button')].filter(e=>e.checkVisibility()).some(e=>{
        const r=e.getBoundingClientRect();
        return r.bottom>innerHeight+1 || Math.min(r.bottom,gear.bottom)>Math.max(r.top,gear.top)+1 && Math.min(r.right,gear.right)>Math.max(r.left,gear.left)+1;
      });
    });
    assert(!covered,`${label} controls below viewport or under settings`);
  }
}
try {
  for(const viewport of [{width:1366,height:768},{width:1024,height:768},{width:768,height:1024}]) {
    for(const episode of episodes)for(const role of episode.roles) {
      const rabbit=episode.id==='palace-draft-v4'&&role.id==='rabbit';
      const context=await browser.newContext({viewport,reducedMotion:'reduce'});const page=await context.newPage();
      page.on('pageerror',e=>result.errors.push(e.message));
      const label=`${viewport.width}/${episode.id}/${role.id}`;
      await page.goto(`${origin}/${rabbit?'#tokki-experience':`#character-experience:${episode.id}/${role.id}`}`);
      if(rabbit)await page.locator('[data-palace="begin"]').click();
      await page.waitForSelector('.conversation-stage');
      await layout(page,`${label}/opening`);await advance(page);
      await page.locator(rabbit?'[data-palace="opening-next"]':'[data-character="begin"]').click();
      await advance(page);await layout(page,`${label}/choices`);
      const radios=page.locator(`input[name="${rabbit?'palace':'character'}-action"]:visible`);
      assert(await radios.count()>0,`${label} has actual options`);
      const quote=await page.locator('.conversation-other').textContent();
      const lengths=await radios.evaluateAll(nodes=>nodes.map(node=>node.labels[0].textContent.length));
      await radios.nth(variant === 'short' ? 0 : lengths.indexOf(Math.max(...lengths))).check();
      assert(await radios.count());
      assert(await page.locator('.palace-answer-actions').isVisible());
      assert.equal(await page.locator('.conversation-other').textContent(),quote);
      await layout(page,`${label}/preview`);
      assert(await page.locator('input:checked').isVisible());
      await page.locator(rabbit?'[data-palace="edit-speech"]':'[data-character="edit"]').click();
      assert(await page.locator('[data-character-meaning], [data-palace-meaning]').isVisible(),`${label} current intent is visible without expanding choices`);
      const input=page.locator(rabbit?'#palace-authored':'#character-authored');
      const draft=variant === 'dense' ? '제이야기를먼저끝까지들어주시면좋겠습니다'.repeat(6).slice(0,100) : variant === 'long' ? '제 이야기를 먼저 끝까지 들어 주시면 좋겠습니다. '.repeat(5).slice(0,100) : '제 이야기를 잠깐 들어 주세요.'; await input.fill(draft);
      await layout(page,`${label}/editor`);
      await page.setViewportSize({...viewport,width:viewport.width-20});assert.equal(await input.inputValue(),draft);await page.setViewportSize(viewport);
      if(role.id==='shirt-changnam') {
        await page.reload();
        await page.locator('[data-record-action="resume"]').click();
        assert.equal(await input.inputValue(),draft);
      }
      await page.locator(rabbit?'[data-palace="commit"]':'[data-character="commit"]').click();
      assert((await page.locator('.conversation-mine').textContent()).includes(draft));
      assert(await page.locator('.conversation-mine').isVisible() || await page.locator('[data-conversation=next]').isVisible());
      await layout(page,`${label}/reply`);
      if(role.id==='shirt-changnam') await page.screenshot({path:fileURLToPath(new URL(`shirt-reply-${viewport.width}.png`,out))});
      await advance(page);await layout(page,`${label}/next-choice`);
      const ownButton=page.getByRole('button',{name:'방금 내가 한 말 보기',exact:true});
      if(await ownButton.isVisible()) {
      await ownButton.focus();await page.keyboard.press('Enter');
      const ownDialog=page.getByRole('dialog',{name:'방금 내가 한 말',exact:true});
      assert((await ownDialog.textContent()).includes(draft));
      await page.keyboard.press('Escape');assert(await ownButton.evaluate(e=>e===document.activeElement));
      } else assert((await page.locator('.conversation-mine').textContent()).includes(draft));
      if(role.id==='shirt-changnam') await page.screenshot({path:fileURLToPath(new URL(`shirt-choices-${viewport.width}.png`,out))});
      if(await page.locator('[data-conversation="tools"]').count()) {
        await page.locator('[data-conversation="tools"]').click();assert(await page.getByRole('dialog', {name:'장면과 지난 대화', exact:true}).isVisible());await page.keyboard.press('Escape');assert(!await page.getByRole('dialog', {name:'장면과 지난 대화', exact:true}).isVisible());
      } else assert(await page.locator('[data-character="original"], [data-palace="original"]').isVisible(), `${label} ending offers original reading`);
      result.checks.push(`${label}: opening, read, choose, preview, same-choice return, write, rotate, commit, reply, next, history dialog`);
      await context.close();
    }
  }
  assert.equal(result.checks.length,60);
  assert.deepEqual(result.errors,[]);
  console.log(`${result.checks.length} role/viewport journeys; ${result.layouts.length} layout checks passed`);
} finally {
  await writeFile(new URL('journeys.json',out),JSON.stringify(result,null,2)+'\n');
  await browser.close(); await new Promise(resolve=>server.close(resolve));
}
