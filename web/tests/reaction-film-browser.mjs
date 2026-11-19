import { openDecision } from './ensemble-student-journey.mjs';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium, webkit } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { classroomCommand, createClassroom, joinClassroom } from '../server/classroom-store.js';
import { createEnsembleWorld, ensembleChoices, ensembleNode, ensembleStep } from '../dist/ensemble-engine.js';
import { newConnectedReading } from '../dist/connected-entry.js';

const out = process.env.IYAGI_QA_OUTPUT;
assert(out);
await mkdir(out, { recursive: true });
const store = new RoomStore();
const server = createServer({ store });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const memoryOrigin = `http://127.0.0.1:${server.address().port}`;
const origin = process.env.IYAGI_QA_ORIGIN || memoryOrigin;
const results = [];
const openFilm = '.reaction-film[open]';
const video = '.reaction-film video';
const continueButton = '장면 계속 읽기';
const failedText = '영상을 불러오지 못했어요. 글로 이어서 읽을 수 있어요.';

function startClass() {
  const teacher = createClassroom(store, {
    episode: 'happy-prince-v1', role: 'prince-statue', groups: 1,
    activityVersion: 'ensemble-v3', writingVersion: 'ensemble-writing-v1', reflectionForm: 'evidence-v1',
    requestId: crypto.randomUUID(),
  });
  const students = Array.from({ length: 4 }, (_, i) => joinClassroom(store, teacher.snapshot.code, {
    group: 1, nickname: `검사학생${i}`, protocol: 9, requestId: crypto.randomUUID(),
  }));
  for (const student of students) {
    const s = store.get(student.snapshot.code, student.token, 9);
    store.command(s.code, student.token, {
      protocol: 9, type: 'ready', ready: true, requestId: crypto.randomUUID(),
      version: s.version, activityVersion: s.activityVersion, instanceId: s.instanceId,
      contentDigest: s.contentDigest, round: s.round, beat: s.beat, configEpoch: s.configEpoch,
    });
  }
  classroomCommand(store, teacher.snapshot.code, teacher.token, {
    type: 'start', requestId: crypto.randomUUID(),
  });
  return students;
}

const current = student => store.get(student.snapshot.code, student.token, 9).current;

async function openStudent(browser, student, reducedMotion) {
  const context = await browser.newContext({ viewport: { width: 1024, height: 578 }, reducedMotion });
  if (origin !== memoryOrigin) {
    // Exercise deployed scripts and assets against the disposable class server.
    await context.route(`${origin}/api/**`, async route => {
      const request = new URL(route.request().url());
      const response = await route.fetch({
        url: memoryOrigin + request.pathname + request.search,
        headers: { ...route.request().headers(), origin: memoryOrigin },
      });
      await route.fulfill({ response });
    });
  }
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  await page.goto(origin);
  await page.evaluate(session => sessionStorage.setItem('iyagi-room-v1', JSON.stringify(session)), {
    code: student.snapshot.code, token: student.token, protocol: 9,
  });
  await page.goto(origin + '/ensemble.html');
  await page.locator('#stage-title').waitFor();
  return page;
}

async function choose(page, action) {
  await openDecision(page);
  await page.locator(`#act [name=action][value="${action}"]`).check();
  await page.locator('#act button[type=submit]').click();
  const lens = page.locator('#act [data-lens=character]');
  if (await lens.count()) await lens.click();
}

async function dismissNestedDialog(page) {
  await page.evaluate(() => {
    const inner = document.createElement('dialog');
    document.body.append(inner);
    inner.showModal();
    inner.addEventListener('close', () => inner.remove(), { once: true });
    inner.close();
  });
}

async function assertFits(page) {
  const frame = await page.locator(openFilm).evaluate(element => {
    const { top, bottom, left, right } = element.getBoundingClientRect();
    return { top, bottom, left, right, width: innerWidth, height: innerHeight,
      scroll: element.scrollHeight, client: element.clientHeight };
  });
  assert(frame.top >= 0 && frame.left >= 0 && frame.bottom <= frame.height + 1 &&
    frame.right <= frame.width + 1 && frame.scroll <= frame.client + 1, JSON.stringify(frame));
}

async function soloDeliveryStaysText(browser) {
  const page = await browser.newPage();
  let world = createEnsembleWorld('happy-prince-v1', ['me', 'partner'], 'ensemble-v3');
  while (world.node !== 'eye-answer') {
    world = ensembleStep(world, ensembleNode(world).actor, ensembleChoices(world)[0].id);
  }
  const entryReading = newConnectedReading('happy-prince-v1', 'prince-statue');
  entryReading.entered = true;
  const key = 'iyagi-ensemble-solo-v1:happy-prince-v1:seat0';
  await page.goto(origin);
  await page.evaluate(({ key, record }) => localStorage.setItem(key, JSON.stringify(record)), {
    key, record: { id: 'held-sapphire', world, entryReading },
  });
  await page.goto(origin + '/ensemble.html?solo=happy-prince-v1&seat=0');
  await page.getByRole('button', { name: '제비의 반응 보기', exact: true }).click();
  const after = await page.evaluate(key => JSON.parse(localStorage.getItem(key)).world, key);
  assert.equal(after.revision, world.revision + 1);
  assert.equal(after.node, 'writer-look');
  assert.equal(await page.locator(openFilm).count(), 0);
  await page.context().close();
}

try {
  for (const [name, type, options] of [
    ['chromium', chromium, { executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' }],
    ['webkit', webkit, {}],
  ]) {
    const browser = await type.launch({ headless: true, ...options });
    try {
      const [prince, swallow, secondPrince] = startClass();
      const p = await openStudent(browser, prince, 'reduce');
      const s = await openStudent(browser, swallow, 'no-preference');
      const other = await openStudent(browser, secondPrince, 'no-preference');

      await choose(p, 'ask');
      await p.locator('[data-do=reading]').click();
      await choose(s, 'ask');
      await p.evaluate(async () => { window.qaRoom = (await import('./room-client.js')).roomClient; });
      await p.waitForFunction(() => window.qaRoom.snapshot?.current?.revision === 2);
      assert.equal(await p.locator(openFilm).count(), 0);
      await p.keyboard.press('Escape');
      await p.locator(openFilm).waitFor();
      assert.equal(await s.locator(openFilm).count(), 0);
      assert.equal(await other.locator(openFilm).count(), 0);
      assert.equal(current(secondPrince).revision, 0);

      const player = p.locator(video);
      assert(await player.evaluate(element => element.paused && element.muted && element.controls));
      await player.evaluate(element => element.play());
      await p.waitForFunction(selector => document.querySelector(selector).currentTime > .1, video);
      assert.equal(await player.evaluate(element => element.duration), 6);
      for (const [width, height] of [[1024, 578], [1180, 820], [820, 1180], [1366, 620], [392, 852]]) {
        await p.setViewportSize({ width, height });
        await assertFits(p);
        results.push({ name, width, height, actualPairPlayback: true });
      }

      await player.evaluate(element => { element.currentTime = element.duration - .1; });
      await p.getByRole('button', { name: continueButton, exact: true }).waitFor();
      await dismissNestedDialog(p);
      await p.waitForFunction(() => document.querySelectorAll('dialog[open]').length === 1);
      assert(await player.evaluate(element => element.ended && element.paused));
      assert(await p.getByRole('button', { name: continueButton, exact: true }).isVisible());
      await p.keyboard.press('Escape');
      await p.locator(openFilm).waitFor({ state: 'hidden' });
      assert.equal(current(prince).revision, 2);
      await p.reload();
      await openDecision(p);
      assert.equal(await p.locator(openFilm).count(), 0);

      await p.emulateMedia({ reducedMotion: 'no-preference' });
      await p.route('**/assets/reactions/*.mp4', route => route.abort());
      await choose(p, 'request');
      await choose(s, 'question');
      await p.locator('.reaction-film [role=status]').getByText(failedText, { exact: true }).waitFor();
      await dismissNestedDialog(p);
      await p.waitForFunction(() => document.querySelectorAll('dialog[open]').length === 1);
      assert(await p.getByText(failedText, { exact: true }).isVisible());
      await p.getByRole('button', { name: continueButton, exact: true }).click();
      assert.equal(current(prince).revision, 4);
      assert.equal(current(prince).node, 'ruby-explain');
      await soloDeliveryStaysText(browser);
      results.push({ name, pendingUntilDialogCloses: true, endedStatePreserved: true,
        errorStatePreserved: true, actorAndOtherPairExcluded: true, noDuplicateCommit: true,
        noReplayOnReload: true, heldSoloDeliveryStaysText: true });
    } finally {
      await browser.close();
    }
  }
} finally {
  await writeFile(out + '/results.json', JSON.stringify(results, null, 2));
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
console.log(JSON.stringify({ passed: true, cases: results.length }));
