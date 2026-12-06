import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium, webkit } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { createEnsembleWorld, ensembleWorldView, ensembleChoices, ensembleNode, ensembleStep } from '../dist/ensemble-engine.js';
import { newConnectedReading } from '../dist/connected-entry.js';
import { princeProseEdition, princeProseText } from '../dist/prince-pilot-prose.js';
import { openDecision, openSpeech, sendAction } from './ensemble-student-journey.mjs';

const out = process.env.IYAGI_QA_OUTPUT;
assert(out);
await mkdir(out, { recursive: true });
const server = createServer({ store: new RoomStore() });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const worlds = new Map(), cases = [], errors = [];

for (const seat of [0, 1]) {
  let world = createEnsembleWorld('happy-prince-v1', seat ? ['partner', 'me'] : ['me', 'partner'], 'ensemble-v3');
  while (world.node !== 'end') {
    assert(world.revision < 80);
    const view = ensembleWorldView(world, 'me');
    if (view.myTurn && !worlds.has(`${seat}-${view.scene}`)) worlds.set(`${seat}-${view.scene}`, { seat, scene: view.scene, world });
    world = ensembleStep(world, ensembleNode(world).actor, ensembleChoices(world)[0].id);
  }
}
assert.equal(worlds.size, 8);

async function assertPrimaryFits(page) {
  await page.evaluate(() => scrollTo(0, 0));
  const button = page.locator('#act button[type=submit]');
  assert(await button.evaluate(element => {
    const { top, bottom, left, right } = element.getBoundingClientRect();
    return top >= 0 && bottom <= innerHeight && left >= 0 && right <= innerWidth;
  }));
}

try {
  for (const [name, type, options] of [
    ['chromium', chromium, { executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' }],
    ['webkit', webkit, {}],
  ]) {
    const browser = await type.launch({ headless: true, ...options });
    try {
      for (const { scene, world, seat } of worlds.values()) for (const proseEdition of [undefined, princeProseEdition]) {
        const key = `iyagi-ensemble-solo-v1:happy-prince-v1:seat${seat}`;
        const context = await browser.newContext({ viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce' });
        const page = await context.newPage();
        page.setDefaultTimeout(10000);
        page.on('pageerror', error => errors.push(error.message));
        await page.goto(origin);
        const reading = newConnectedReading('happy-prince-v1', seat ? 'prince-swallow' : 'prince-statue');
        reading.entered = true;
        const record = { id: `pilot-${scene}`, world, entryReading: reading, ...(proseEdition ? { proseEdition } : {}) };
        await page.evaluate(({ key, record }) => localStorage.setItem(key, JSON.stringify(record)), { key, record });
        await page.goto(origin + `/ensemble.html?solo=happy-prince-v1&seat=${seat}`);

        const passage = page.locator('[data-scene-passage]');
        const readingNav = page.getByRole('navigation', { name: '장면의 쪽 넘기기' });
        const next = readingNav.getByRole('button', { name: '다음 쪽', exact: true });
        let original = await passage.textContent();
        while (await next.count()) {
          await next.click();
          original += await passage.textContent();
        }
        assert.equal(original, princeProseText(ensembleWorldView(world, 'me'), proseEdition));
        const lastPage = await passage.textContent();
        assert(lastPage.length);
        await readingNav.getByRole('button', { name: '행동 고르기', exact: true }).click();
        await assertPrimaryFits(page);
        if (seat === 0 && scene === 1) await page.screenshot({ path: `${out}/${name}-${proseEdition ?? 'legacy'}-decision.png` });
        await page.locator('[name=action]').first().check();
        const choice = await page.locator('[name=action]:checked').inputValue();
        await openSpeech(page);
        await page.locator('#speech').fill('나는 그 처지를 함께 생각해 보고 싶어.');
        await page.keyboard.press('Escape');

        for (const [width, height, scale] of [[1024, 768, 1], [1180, 820, 1], [820, 1180, 2], [1366, 620, 1], [320, 720, 2]]) {
          await page.setViewportSize({ width, height });
          await page.evaluate(value => document.documentElement.style.setProperty('--read-scale', String(value)), scale);
          await page.getByRole('button', { name: '장면 다시 읽기', exact: true }).click();
          assert.equal(await passage.textContent(), lastPage);
          assert(await passage.evaluate(element => element.scrollHeight <= element.clientHeight + 1));
          assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
          await openDecision(page);
          if (width === 1024) await assertPrimaryFits(page);
          assert.equal(await page.locator('[name=action]:checked').inputValue(), choice);
          await openSpeech(page);
          assert.equal(await page.locator('#speech').inputValue(), '나는 그 처지를 함께 생각해 보고 싶어.');
          await page.keyboard.press('Escape');
          cases.push({ name, seat, scene, width, height, scale, proseEdition: proseEdition ?? 'legacy', fullText: true, pagePreserved: true, draftPreserved: true });
        }

        await page.getByRole('button', { name: '장면 다시 읽기', exact: true }).click();
        await page.reload();
        assert.equal(await passage.textContent(), lastPage);
        assert.deepEqual(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).world, key), world);

        await page.setViewportSize({ width: 1024, height: 768 });
        await openDecision(page);
        await sendAction(page);
        await page.waitForFunction(({ key, revision }) => JSON.parse(localStorage.getItem(key)).world.revision === revision + 1, { key, revision: world.revision });
        const saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key)).world, key);
        assert.equal(saved.events.at(-1).speech, '나는 그 처지를 함께 생각해 보고 싶어.');
        await context.close();
      }
    } finally {
      await browser.close();
    }
  }
  assert.deepEqual(errors, []);
} finally {
  await writeFile(`${out}/results.json`, JSON.stringify({ cases, errors, scope: 'Saved Prince attempts, Chromium and Playwright WebKit emulation' }, null, 2));
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
console.log(JSON.stringify({ passed: true, cases: cases.length }));
