import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { ensembleVersion, ensembleWork } from '../dist/ensemble-content.js';
import { createEnsembleWorld, ensembleStep, ensembleNode, ensembleChoices, ensemblePartnerChoice, validEnsembleWorld } from '../dist/ensemble-engine.js';
import { dialogueScene, soloDialogueSpeech } from '../dist/ensemble-content-v13.js';
import { ensembleSourceExcerpt } from '../dist/ensemble-learning.js';

const routes = {
  'palace-draft-v4': ['stop','relay'],
  'honggildong-v3': ['wish','rule','leave','threat','stay','tell'],
  'happy-prince-v1': ['request','question','explain','accept','deliver','fan','report','stay'],
  'everlasting-shirt-v1': ['greet','fire','private','listen','mother'],
  'emperor-clothes-v1': ['look','compare','plan','hold','hold'],
};

function completed(episode, seat) {
  const fork = dialogueScene(episode, ensembleVersion), speaker = ensembleWork(episode, ensembleVersion).nodes[fork.node].actor;
  let world = createEnsembleWorld(episode, seat === 0 ? ['me', 'peer'] : ['peer', 'me'], ensembleVersion);
  let earlier = 0;
  while (world.node !== 'end') {
    const node = ensembleNode(world), actor = node.paired ? seat : node.actor;
    const action = world.node === fork.node ? fork.lines[seat].id :
      routes[episode][earlier++] ?? (node.paired || actor === speaker ? ensembleChoices(world,actor)[0].id : ensemblePartnerChoice(world));
    world = ensembleStep(world, actor, action, soloDialogueSpeech(world, action));
  }
  assert(validEnsembleWorld(world));
  return { world, ask: world.events.find(e => e.node === fork.node), reply: world.events.find(e => e.node === fork.replyNode) };
}

const server = createServer({ store: new RoomStore() });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = 'http://127.0.0.1:' + server.address().port;
const browser = await chromium.launch(process.env.IYAGI_CHROME ? { executablePath: process.env.IYAGI_CHROME } : {});
try {
  for (const episode of Object.keys(routes)) for (const seat of [0, 1]) {
    const { world, ask, reply } = completed(episode, seat);
    assert(ask?.speech && reply?.speech, episode);
    const selected = ask.actor === seat ? ask : reply;
    const key = 'iyagi-ensemble-solo-v1:' + episode + ':seat' + seat;
    const context = await browser.newContext({ viewport: seat ? {width: 844, height: 390} : {width: 1024, height: 768}, reducedMotion: 'reduce', hasTouch: true });
    try {
      const page = await context.newPage(), errors = [];
      page.setDefaultTimeout(6000);
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(base);
      await page.evaluate(({ key, world }) => localStorage.setItem(key, JSON.stringify({ id: 'remembered-ending', world })), { key, world });
      await page.goto(base + '/ensemble.html?solo=' + episode + '&seat=' + seat);
      const resume = page.getByRole('button', {name: '이어하기', exact: true});
      await resume.click();
      // The review pages are the stable alternative to tapping the moving credits.
      await page.getByRole('button', {name: '전체 기록 보기', exact: true}).click();
      const entry = page.locator('[data-remember-choice="' + selected.id + '"]');
      for (let i = 0; !await entry.count(); i++) {
        assert(i < 45, episode + ' choice missing from history');
        await page.getByRole('button', {name: '다음 쪽', exact: true}).click();
      }
      await entry.click();
      await page.getByRole('button',{name:'결말로 돌아가기'}).click();
      await entry.waitFor();
      await entry.click();
      assert.equal(await page.locator('#reflection-choice').inputValue(), String(selected.id));
      assert.deepEqual(await page.locator('.remembered-exchange dd').allTextContents(), [ask.speech, reply.speech].map(t => '“' + t + '”'));
      const perspective = page.locator('.other-perspective');
      assert.equal(await perspective.count(),0);
      const reason = page.locator('.reflection-reasons button').first();
      const pickedReason = await reason.innerText();
      await reason.click();
      assert.equal(await page.locator('#reflection-text').inputValue(), '');
      await perspective.locator('summary').click();
      assert((await perspective.innerText()).includes((selected === ask ? reply : ask).role));
      assert(!(await perspective.innerText()).includes((selected === ask ? reply : ask).speech));
      const replyText = '그때 들은 말에서 상대가 망설이는 까닭을 생각했다.';
      if (seat) await page.locator('#reflection-text').fill(replyText);
      await page.locator('.feedback-quotes summary').click();
      await page.getByRole('button', {name:'낱말로 고르기'}).click();
      const word = page.locator('.feedback-quotes fieldset').last().getByRole('button').first();
      const quote = await word.innerText();
      assert(reply.speech.includes(quote));
      await word.click();
      if (!seat) await reason.click();
      const picker = page.locator('#reflection-choice');
      const another = await picker.locator('option').evaluateAll((options, id) => options.find(o => o.value && o.value !== id)?.value, String(selected.id));
      assert(another);
      await picker.selectOption(another);
      assert.equal(await page.locator('#reflection-text').inputValue(), '');
      await picker.selectOption(String(selected.id));
      assert.equal(await page.locator('#reflection-text').inputValue(), seat ? replyText : '');
      assert.equal(await reason.getAttribute('aria-pressed'), String(Boolean(seat)));
      await page.getByText('내가 짚은 구절 · '+quote, {exact:true}).waitFor();
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      await page.getByRole('button', {name: '내 생각 보관하기', exact: true}).click();
      const check = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)).world.reflections.me, key);
      await page.locator('#submitted-thought').waitFor();
      const readers = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)).world.readers, key);
      const first = await check();
      assert.deepEqual(await readers(), [], 'writing about a choice does not confirm reading');
      assert.deepEqual([first.choiceEvent, first.text, first.reasonMode], [selected.id, seat ? pickedReason + '\n' + replyText : quote, seat ? 'written' : 'quoted']);
      if (seat) assert.equal(first.quote, quote);
      await page.reload();
      await resume.click();
      await page.locator('#append-reading').click();
      const dialog = page.locator('#reading');
      await dialog.locator('[data-source-pick]').first().click();
      const extra = seat ? '' : '원작을 읽으니 같은 말도 다르게 들렸다.';
      await dialog.locator('#after-reading').fill(extra);
      await dialog.getByRole('button', {name:'내 감상에 덧붙이기', exact:true}).click();
      await dialog.waitFor({state:'hidden'});
      await page.reload();
      await resume.click();
      const later = await check(), { addition, ...unchanged } = later;
      assert.deepEqual(unchanged, first);
      assert.deepEqual(await readers(), ['me'], 'marking an original passage survives reopening');
      assert.equal(addition.text ?? '', extra);
      const excerpt = ensembleSourceExcerpt(episode, world.edition, addition.scene, addition.sourceMark);
      assert.equal(await page.getByRole('region', {name:'덧붙인 원작 대목'}).locator('blockquote').innerText(), excerpt.text);
      assert.equal(await page.locator('#append-reading').count(), 0);
      assert.deepEqual(errors, []);
      console.log(episode, seat, ask.node, reply.node, 'OK');
    } finally { await context.close(); }
  }
  const episode = 'palace-draft-v4', {world, ask} = completed(episode, 0);
  const legacy = await browser.newPage({ viewport:{width:1024,height:768}, reducedMotion:'reduce' });
  try {
    await legacy.goto(base);
    await legacy.evaluate(({world, choice}) => {
      localStorage.setItem('iyagi-ensemble-solo-v1:palace-draft-v4:seat0', JSON.stringify({id:'older-draft',world}));
      localStorage.setItem('ensemble-draft:older-draft:end', JSON.stringify({choiceEvent:choice,choiceNotes:{
        [choice]: {mode:'picked',text:'그때는 자라의 말을 믿고 싶었어요.'}
      }}));
    }, {world, choice:ask.id});
    await legacy.goto(base+'/ensemble.html?solo='+episode+'&seat=0');
    await legacy.getByRole('button',{name:'이어하기',exact:true}).click();
    await legacy.locator('#write-from-play').click();
    const old = legacy.getByRole('button',{name:'그때는 자라의 말을 믿고 싶었어요.',exact:true});
    assert.equal(await old.getAttribute('aria-pressed'),'true');
    assert.equal(await legacy.locator('#reflection-text').inputValue(),'');
    await legacy.getByRole('button',{name:'내 생각 보관하기',exact:true}).click();
    assert((await legacy.locator('.saved-thought').innerText()).includes('그때는 자라의 말을 믿고 싶었어요.'));
    console.log('구판에서 고른 문장을 다시 열어 직접 입력 없이 보관');
  } finally { await legacy.close(); }
} finally { await browser.close(); server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
