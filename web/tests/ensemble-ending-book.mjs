import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { ensembleVersion, ensembleWork, ensembleWorks } from '../dist/ensemble-content.js';
import { createEnsembleWorld, ensembleChoices, ensembleNode, ensemblePartnerChoice, ensembleStep, ensembleWorldView } from '../dist/ensemble-engine.js';
import { ensembleEndingPassage } from '../dist/ensemble-learning.js';
import { sceneLine } from '../dist/prince-scene-lines.js';
import { simpleChoice } from '../src/experience/choice-language.ts';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';

function completeSolo(episode, seat, desiredEnding) {
  const initial = createEnsembleWorld(episode, seat ? ['peer', 'me'] : ['me', 'peer'], ensembleVersion);
  const pending = [initial];
  while (pending.length) {
    const world = pending.pop();
    if (world.node === 'end') {
      const view = ensembleWorldView(world, 'me');
      if (!desiredEnding || view.ending.id === desiredEnding) return { world, view };
      continue;
    }
    const actor = ensembleNode(world).actor;
    const actions = actor === seat ? ensembleChoices(world).map(action => action.id) : [ensemblePartnerChoice(world)];
    pending.push(...actions.reverse().map(action => ensembleStep(world, actor, action)));
  }
  throw Error(episode + ': no ending');
}

const server = createServer({ store: new RoomStore() });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch(process.env.IYAGI_CHROME ? { executablePath: process.env.IYAGI_CHROME } : {});
const report = [];
try {
  for (const episode of Object.keys(ensembleWorks)) {
    const desired = episode === 'honggildong-v3' ? 'home-study' : null;
    for (const seat of [0, 1]) {
      const { world, view } = completeSolo(episode, seat, desired);
      const key = `iyagi-ensemble-solo-v1:${episode}:seat${seat}`;
      const context = await browser.newContext({ viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce' });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      page.setDefaultTimeout(8000);
      await page.goto(base);
      await page.evaluate(({ key, world }) => localStorage.setItem(key, JSON.stringify({ id: 'ending-book-test', world })), { key, world });
      await page.goto(`${base}/ensemble.html?solo=${episode}&seat=${seat}`);
      await page.getByRole('button', { name: '이어하기', exact: true }).click();
      const stage = page.locator('#stage-title');
      assert.equal(await stage.textContent(), view.ending.title);
      const source = ensembleEndingPassage(episode, ensembleVersion, view.ending.id);
      assert(source, episode);
      assert.equal(await page.locator('.ending-roll section > p.ending-roll-prose').textContent(), view.ending.text);
      assert.equal(await page.locator('.ending-roll blockquote').textContent(), source.text);
      const track = page.locator('.ending-roll');
      assert.equal(await track.getAttribute('data-playing'), null);
      const log = view.events.filter(event => event.actor === seat && ensembleWork(episode, ensembleVersion).nodes[event.node].kind !== 'bridge' && ensembleWork(episode, ensembleVersion).nodes[event.node].choices.length > 1);
      const expectedHistory = log.map(event => {
        const scene = ensembleWork(episode, ensembleVersion).scenes[event.scene].title;
        const line = sceneLine(episode,event,ensembleVersion);
        return scene + (episode === 'honggildong-v3' && seat === 1 ? ` · ${event.role}` : '') + (line.speech ? '“' + line.text + '”' : simpleChoice(line.text));
      });
      assert.deepEqual(await page.locator('.ending-roll .ending-history li').allTextContents(),expectedHistory);
      if (desired) {
        const image = page.locator('.ending-art [data-scene-image]');
        await image.waitFor();
        assert.match(await image.getAttribute('src'), /gildong-annex\.webp$/);
        assert.equal(await image.evaluate(el => getComputedStyle(el).objectFit), 'contain');
      }

      const viewportResults = [];
      for (const [width, height] of [[1024,768], [844,390], [667,375], [390,844], [320,568]]) {
        await page.setViewportSize({ width, height });
        if (viewportResults.length) {
          const earlier = page.getByRole('button', { name: '앞쪽', exact: true });
          while (await earlier.isEnabled()) await earlier.click();
        } else await page.getByRole('button', { name: '전체 기록 보기', exact: true }).click();
        await page.locator('.ending-book-pages').waitFor();
        let count = 0;
        const decisions = [];
        const prose = { '그 뒤에 일어난 일': [], '원작과 비교하기': [] };
        const overflow = [];
        while (true) {
          count++;
          assert(count < 30, 'review skips the original');
          decisions.push(...await page.locator('.ending-book-pages .ending-history li').allTextContents());
          const title = await stage.textContent();
          if (Object.hasOwn(prose, title)) {
            prose[title].push(await page.locator('.ending-overview-content > p:not(.ending-fit-probe)').textContent());
          }
          const dimensions = await page.evaluate(() => {
            const body = document.documentElement;
            const pane = document.querySelector('.ending-overview-content');
            return { outer: body.scrollHeight-body.clientHeight, inner: pane.scrollHeight-pane.clientHeight, horizontal: body.scrollWidth-body.clientWidth };
          });
          if (Object.values(dimensions).some(value => value > 2)) overflow.push([await stage.textContent(), dimensions]);
          const next = page.getByRole('button', { name: '다음 쪽', exact: true });
          if (!await next.count()) break;
          await next.click();
        }
        assert.deepEqual(decisions,expectedHistory,episode);
        assert.equal(prose['그 뒤에 일어난 일'].join('').replace(/\s/g, ''), view.ending.text.replace(/\s/g, ''));
        assert.equal(prose['원작과 비교하기'].join('').replace(/\s/g, ''), source.text.replace(/\s/g, ''));
        assert.equal(await stage.textContent(), '원작과 비교하기');
        viewportResults.push({ width, height, count, overflow });
      }
      await page.locator('#open-reading').click();
      await page.locator('#reading[open]').waitFor();
      await page.keyboard.press('Escape');
      await page.locator('#open-reading').focus();
      assert.equal(await page.locator('.ending-book').count(), 0);
      assert.deepEqual(errors, []);
      report.push({ episode, seat, ending: view.ending.id, choices: log.length, viewportResults });
      await context.close();
    }
  }
  const episode = 'palace-draft-v4';
  const { world } = completeSolo(episode, 0, null);
  for (const reducedMotion of ['no-preference', 'reduce']) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion, isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
    const page = await context.newPage();
    await page.goto(base);
    await page.evaluate(({ episode, world }) => localStorage.setItem(`iyagi-ensemble-solo-v1:${episode}:seat0`, JSON.stringify({ id: 'ending-motion-test', world })), { episode, world });
    await page.goto(`${base}/ensemble.html?solo=${episode}&seat=0`);
    await page.getByRole('button', { name: '이어하기', exact: true }).tap();
    const track = page.locator('.ending-roll');
    if (reducedMotion === 'no-preference') {
      await page.waitForFunction(() => document.querySelector('.ending-roll')?.scrollTop >= 12);
      await page.getByRole('button', { name: '일시 정지', exact: true }).tap();
      assert.equal(await track.getAttribute('data-playing'), null);
    } else {
      await page.getByRole('button', { name: '이어서 재생', exact: true }).waitFor();
      assert.equal(await track.evaluate(element => element.scrollTop), 0);
    }
    await context.close();
  }
  console.log(JSON.stringify(report));
  assert(report.every(test => test.viewportResults.every(result => result.overflow.length === 0)), 'paginated records still overflow');
} finally {
  await browser.close();
  server.closeAllConnections();
  server.close();
}
