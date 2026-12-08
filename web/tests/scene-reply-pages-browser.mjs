import assert from 'node:assert/strict';
import { chromium, webkit } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { createEnsembleWorld, ensembleNode, ensembleStep, ensembleWorldView } from '../dist/ensemble-engine.js';

const phone = [844, 390], pad = [1024, 768], largeType = [1024, 768, 1.25], laptop = [1366, 768];
const scenes = [
  ['palace-draft-v4', 0, 'answer', 'liver quote', [pad, phone, largeType, laptop]],
  ['palace-draft-v4', 0, 'travel-condition', 'liver quote escort mission', [phone]],
  ['palace-draft-v4', 0, 'shore', 'liver quote escort mission ask-safety scope', [phone, laptop]],
  ['palace-draft-v4', 0, 'last', 'stop relay swear-demand scope reveal plead', [phone]],
  ['palace-draft-v4', 0, 'shore-goodbye', 'stop relay swear-demand scope reveal plead explain full', [phone]],
  ['palace-draft-v4', 1, 'return-report', 'stop relay swear-demand scope reveal plead explain', [phone]],
  ['honggildong-v3', 0, 'reply', 'wish rule', [phone]],
  ['honggildong-v3', 1, 'father-listening', 'wish listen name', [phone]],
  ['honggildong-v3', 1, 'morning', 'wish comfort reason threat stay ask-shelter offer stay', [phone]],
  ['honggildong-v3', 1, 'permission', 'wish comfort reason threat stay ask-shelter offer leave', [phone]],
  ['happy-prince-v1', 0, 'departure-witness', 'withdraw leave', [laptop]],
  ['everlasting-shirt-v1', 0, 'today', 'ask shoes tell listen', [phone]],
  ['everlasting-shirt-v1', 1, 'teacher-follow', 'ask shoes tell allow join', [phone]],
  ['emperor-clothes-v1', 1, 'king-final-word', 'look truth inspect praise keep continue correct', [pad, largeType, laptop]],
];

async function readStablePage(page, expected, name) {
  const samples = await page.evaluate(async () => {
    const frames = [];
    for (let i = 0; i < 12; i++) {
      await new Promise(requestAnimationFrame);
      frames.push({
        left: Number(document.querySelector('.scene-folios [aria-hidden]').textContent),
        status: document.querySelector('.scene-folios .sr-only').textContent,
        text: document.querySelector('[data-scene-passage]').textContent,
      });
    }
    return frames;
  });
  const last = samples.at(-1);
  assert.equal(new Set(samples.map(f => JSON.stringify(f))).size, 1, name + ' changed while the reader stood still');
  assert.equal(last.left, expected, name + ' opened the wrong page');
  const fits = await page.locator('[data-scene-passage]').evaluate(el =>
    el.getBoundingClientRect().bottom <= el.parentElement.getBoundingClientRect().bottom + 1);
  assert(fits, name + ' clipped the passage');
  const receipt = page.getByRole('region', {name: '내 행동에 돌아온 반응'});
  assert.equal(await receipt.isVisible(), expected === 1, name + ' first-page reaction');
  return last;
}

const server = createServer({store: new RoomStore()});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = 'http://127.0.0.1:' + server.address().port;
const engine = process.env.IYAGI_QA_BROWSER === 'webkit' ? webkit : chromium;
const browser = await engine.launch(engine === chromium ? {executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'} : {});
try {
  for (const [work, seat, node, actions, sizes] of scenes) {
    let world = createEnsembleWorld(work, seat ? ['partner', 'me'] : ['me', 'partner']);
    for (const action of actions.split(' ')) world = ensembleStep(world, ensembleNode(world).actor, action);
    assert.equal(world.node, node);
    for (const [width, height, scale = 1] of sizes) {
      const name = [work, node, width, height, scale].join(' / ');
      const context = await browser.newContext({viewport: {width, height}, reducedMotion: 'reduce'});
      try {
        const page = await context.newPage();
        await page.goto(base + '/ensemble.html?solo=' + work + '&seat=' + seat);
        await page.evaluate(({world, work, seat}) => localStorage.setItem('iyagi-ensemble-solo-v1:' + work + ':seat' + seat,
          JSON.stringify({id: 'scene-reply-test', world})), {world, work, seat});
        const open = async () => {
          await page.reload();
          await page.getByRole('button', {name: '이어하기', exact: true}).click();
          await page.locator('[data-scene-passage]').waitFor();
          await page.evaluate(async scale => {
            document.documentElement.style.setProperty('--read-scale', String(scale));
            await document.fonts.ready;
            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          }, scale);
        };
        await open();
        const first = await readStablePage(page, 1, name);
        const next = page.getByRole('button', {name: '다음 쪽', exact: true});
        const previous = page.getByRole('button', {name: '앞쪽', exact: true});
        let text = first.text, folio = 1;
        while (await next.isVisible()) {
          assert(folio < 80, name);
          await next.click();
          folio += 2;
          const leaf = await readStablePage(page, folio, name);
          if (folio === 3) {
            await previous.click();
            assert.deepEqual(await readStablePage(page, 1, name), first);
            await next.click();
            await open();
            assert.deepEqual(await readStablePage(page, 3, name), leaf, name + ' restored bookmark');
          }
          text += leaf.text;
        }
        assert.equal(text, ensembleWorldView(world, 'me').text, name + ' missing or duplicated text');
        await page.getByRole('button', {name: '행동 고르기', exact: true}).click();
        await page.locator('#action-title').waitFor();
        console.log(name, (folio + 1) / 2, 'spreads');
      } finally { await context.close(); }
    }
  }
} finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
