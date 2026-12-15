import assert from 'node:assert/strict';
import { chromium, webkit } from 'playwright-core';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { createEnsembleWorld, ensembleChoices, ensembleNode, ensemblePartnerChoice, ensembleStep, ensembleWorldView, validEnsembleWorld } from '../dist/ensemble-engine.js';
import { soloDialogueSpeech } from '../dist/ensemble-content-v13.js';

const forks = [
  ['palace-draft-v4', 0, ['liver', 'quote', 'escort', 'delay'], 'court-presses', ['go-with', 'shore-positions'], ['hold-out', 'palace-rabbit']],
  ['honggildong-v3', 0, ['wish', 'comfort', 'reason', 'threat', 'stay', 'ask-shelter', 'offer'], 'shelter-choice', ['stay', 'morning-gildong'], ['leave', 'farewell']],
  ['happy-prince-v1', 1, ['request', 'accept'], 'ruby-deliver', ['deliver', 'ruby-observe'], ['return', 'ruby-next-answer']],
  ['everlasting-shirt-v1', 1, [], 'shoes', ['quiet', 'quiet-question'], ['ask', 'teacher-movement']],
  ['emperor-clothes-v1', 1, ['look', 'truth', 'delay', 'demand'], 'king-deadline', ['inspect', 'inspection'], ['march', 'king-rumor']],
];
const server = createServer({ store: new RoomStore() });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = 'http://127.0.0.1:' + server.address().port;
const output = process.env.IYAGI_QA_OUTPUT;
if (output) await mkdir(output, { recursive: true });
const safari = process.env.IYAGI_TEST_BROWSER === 'webkit';
const browser = safari ? await webkit.launch() : await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });

async function openDecision(page, node, world, seat) {
  const key = 'iyagi-ensemble-solo-v1:' + world.episode + ':seat' + seat;
  await page.addInitScript(({ key, world, seat }) => {
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, JSON.stringify({ id: 'fork-probe', world }));
    const place = JSON.stringify(['fork-probe', seat, world.revision, world.node]);
    sessionStorage.setItem('ensemble-scene-position:' + place, JSON.stringify({ choosing: true, page: 0 }));
  }, { key, world, seat });
  await page.goto(origin + '/ensemble.html?solo=' + world.episode + '&seat=' + seat);
  if (world.revision) await page.getByRole('button', { name: '이어하기', exact: true }).click();
  else await page.locator('[data-first-reading=start]').click();
  await page.locator('#act').waitFor();
  assert.equal(world.node, node);
  return key;
}
async function send(page, action) {
  await page.locator('label[for="choice-' + action + '"]').click();
  await page.locator('#act button[type=submit]').click();
  const lens = page.locator('#act [data-lens]').first();
  if (await lens.isVisible()) await lens.click();
  await page.waitForFunction(action => !document.getElementById('choice-' + action)?.checkVisibility(), action);
}
try {
  for (const [episode, seat, prefix, node, ...routes] of forks) {
    let world = createEnsembleWorld(episode, seat === 0 ? ['me', 'peer'] : ['peer', 'me']);
    for (const action of prefix) world = ensembleStep(world, ensembleNode(world).actor, action, soloDialogueSpeech(world, action));
    const outcomes = [];
    for (const [action, destination] of routes) {
      const page = await browser.newPage({ viewport: { width: 1024, height: 768 }, hasTouch: true, reducedMotion: 'reduce' });
      try {
        const key = await openDecision(page, node, world, seat);
        const image = page.locator('.scene-aside img[data-scene-image]:not([hidden])');
        const oldArt = await image.getAttribute('src');
        await send(page, action);
        const caption = page.locator('[data-choice-moment="' + node + '/' + action + '"]');
        await caption.waitFor();
        await page.waitForFunction(old => {
          const img = document.querySelector('.scene-aside img[data-scene-image]:not([hidden])');
          return img?.complete && img.naturalWidth > 0 && img.getAttribute('src') !== old;
        }, oldArt);
        const nextArt = await image.getAttribute('src');
        const actual = await page.evaluate(key => JSON.parse(localStorage.getItem(key)).world, key);
        assert.equal(actual.node, destination);
        assert(validEnsembleWorld(actual));
        const result = await caption.locator('.moment-consequence').innerText();
        if (output && episode === 'palace-draft-v4') await page.screenshot({ path: join(output, action + '.png') });
        const pictureMenu = page.getByRole('button', {name:'글로 행동 고르기'});
        if (await pictureMenu.isVisible()) await pictureMenu.click();
        const next = page.locator('.scene-reading-nav button').last();
        for (let i = 0; i < 40 && await next.isVisible(); i++) await next.click();
        const nextChoices = await page.locator('#act label[for^="choice-"]').allTextContents();
        assert(nextChoices.length > 1, destination);
        const question = await page.locator('#action-title').innerText();
        assert.notEqual(question, '어떻게 할까요?', destination);
        outcomes.push({ action, destination, result, illustration: nextArt, question, nextChoices });
      } finally { await page.close(); }
    }
    assert.notEqual(outcomes[0].illustration, outcomes[1].illustration);
    assert.notEqual(outcomes[0].result, outcomes[1].result);
    assert.notDeepEqual(outcomes[0].nextChoices, outcomes[1].nextChoices);
    assert.notEqual(outcomes[0].question, outcomes[1].question);
    console.log(JSON.stringify({ episode, outcomes }));
  }

  // A choice from earlier in a finished story can be replayed without changing the
  // completed attempt. The next ending compares exactly what was played each time.
  const [episode, seat, prefix, node] = forks[0];
  let completed = createEnsembleWorld(episode, ['me', 'peer']);
  for (const action of [...prefix, 'hold-out', 'go-alone', 'wait']) completed = ensembleStep(completed, ensembleNode(completed).actor, action, soloDialogueSpeech(completed, action));
  assert.equal(completed.node, 'end');
  const page = await browser.newPage({ viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce' });
  const key = 'iyagi-ensemble-solo-v1:' + episode + ':seat' + seat;
  await page.addInitScript(({ key, completed }) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ id: 'first-ending', world: completed }));
  }, { key, completed });
  await page.goto(origin + '/ensemble.html?solo=' + episode + '&seat=0');
  await page.getByRole('button', { name: '이어하기', exact: true }).click();
  const forkId = completed.events.find(event => event.node === node).id;
  const finalChoice = completed.events.findLast(event => event.actor === seat);
  assert(await page.locator('.ending-fork [data-replay-choice="' + finalChoice.id + '"]').isVisible());
  assert.equal(await page.locator('.ending-fork-result .moment-consequence').innerText(), ensembleWorldView(completed, 'me').text);
  await page.getByRole('button', { name: '전체 기록 보기', exact: true }).click();
  await page.locator('.ending-history-jump').click();
  const earlier = page.locator('[data-remember-choice="' + forkId + '"]');
  for (let i = 0; i < completed.events.length && !await earlier.isVisible(); i++) await page.locator('.ending-book-nav .primary').click();
  await earlier.click();
  await page.locator('[data-replay-choice="' + forkId + '"]').click();
  assert(await page.locator('#choice-hold-out').isChecked());
  assert.equal(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).world.node, key), node);
  await send(page, 'go-with');
  await page.locator('[data-choice-moment="court-presses/go-with"]').waitFor();
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('iyagi-ensemble-archive:first-ending')).world), completed);
  for (let count = 0; count < 50; count++) {
    const world = await page.evaluate(key => JSON.parse(localStorage.getItem(key)).world, key);
    const film = page.locator('.reaction-film nav button').last();
    if (await film.isVisible()) { await film.click(); continue; }
    if (world.node === 'end') {
      const lens = page.locator('.ending-lens [data-lens]').first();
      if (await lens.isVisible()) await lens.click();
      break;
    }
    if (await page.locator('[data-do=npc]').isVisible()) { await page.locator('[data-do=npc]').click(); continue; }
    if (await page.locator('#act').isVisible()) { await send(page, await page.locator('#act input[name=action]').first().getAttribute('value')); continue; }
    const pictureMenu = page.getByRole('button',{name:'글로 행동 고르기'});
    if (await pictureMenu.isVisible()) { await pictureMenu.click(); continue; }
    await page.locator('.scene-reading-nav button').last().click();
  }
  const paths = page.locator('.played-paths');
  await paths.waitFor();
  assert((await paths.innerText()).includes(completed.events.find(event => event.id === forkId).label));
  assert((await paths.innerText()).includes('자라와 함께라면'));
  assert((await paths.innerText()).includes('용궁에 남아'));
  assert((await paths.innerText()).includes('바다를 건너 제 발로 뭍에 섰다'));
  await page.reload();
  await page.getByRole('button', { name: '이어하기', exact: true }).click();
  assert(await paths.isVisible());
  const replay = page.locator('.ending-fork button[data-replay-choice]');
  for (const viewport of [{width: 1024, height: 768}, {width: 844, height: 390}]) {
    await page.setViewportSize(viewport);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    assert(await replay.evaluate(button => {
      const rect = button.getBoundingClientRect();
      return button.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2));
    }), 'the replay button must stay in reach at ' + viewport.width);
    assert(await page.locator('.ending-fork-result').evaluate(result => (
      result.clientHeight > 0 && result.scrollHeight <= result.clientHeight + 1
    )), 'the two choices and their consequences must be readable together at ' + viewport.width);
    if (output) await page.screenshot({ path: join(output, viewport.width === 1024 ? 'played-paths.png' : 'played-paths-phone.png') });
  }
  await page.close();

  // All other books also let the reader choose a particular moment from the whole history.
  for (const [episode, seat, prefix, node, [first], [other, destination]] of forks.slice(1)) {
    let world = createEnsembleWorld(episode, seat === 0 ? ['me', 'peer'] : ['peer', 'me']);
    const actions = [...prefix, first];
    while (world.node !== 'end') {
      assert(world.revision < 100);
      const actor = ensembleNode(world).actor;
      const action = actions[world.revision] ?? (actor === seat ? ensembleChoices(world)[0].id : ensemblePartnerChoice(world));
      world = ensembleStep(world, actor, action, soloDialogueSpeech(world, action));
    }
    const choice = world.events.find(event => event.node === node && event.actor === seat);
    const key = 'iyagi-ensemble-solo-v1:' + episode + ':seat' + seat;
    const page = await browser.newPage({ viewport: {width: 1024, height: 768}, reducedMotion: 'reduce' });
    try {
      await page.addInitScript(({ key, world }) => {
        if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({id: 'saved-ending', world}));
      }, {key, world});
      await page.goto(origin + '/ensemble.html?solo=' + episode + '&seat=' + seat);
      await page.getByRole('button', {name: '이어하기', exact: true}).click();
      await page.getByRole('button', {name: '전체 기록 보기', exact: true}).click();
      await page.locator('.ending-history-jump').click();
      const memory = page.locator('[data-remember-choice="' + choice.id + '"]');
      for (let i = 0; i < world.events.length && !(await memory.isVisible()); i++) {
        await page.locator('.ending-book-nav .primary').click();
      }
      await memory.click();
      await page.locator('[data-replay-choice="' + choice.id + '"]').click();
      assert(await page.locator('#choice-' + first).isChecked());
      await send(page, other);
      const replayed = await page.evaluate(key => JSON.parse(localStorage.getItem(key)).world, key);
      assert.equal(replayed.node, destination);
      assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('iyagi-ensemble-archive:saved-ending')).world), world);
    } finally { await page.close(); }
  }
  console.log('replay: all five works, completed archives, two played paths, reload');
} finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
