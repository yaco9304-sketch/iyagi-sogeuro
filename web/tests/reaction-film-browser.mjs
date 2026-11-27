import { answerEndingLens, openDecision } from './ensemble-student-journey.mjs';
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
const openFilm = 'section.reaction-film';
const video = '.reaction-film video';
const failedText = '영상을 불러오지 못했어요.';

function startClass(activityVersion = 'ensemble-v3') {
  const teacher = createClassroom(store, {
    episode: 'happy-prince-v1', role: 'prince-statue', groups: 1,
    activityVersion, writingVersion: 'ensemble-writing-v1', reflectionForm: 'evidence-v1',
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

async function choose(page, action, speech) {
  await openDecision(page);
  const revision = await page.evaluate(async () => {
    const { roomClient } = await import('./room-client.js');
    return roomClient.snapshot.current.revision;
  });
  await page.locator(`#act [name=action][value="${action}"]`).check();
  if (speech) {
    await page.locator('#write-own .story-info-trigger').click();
    await page.locator('#speech').fill(speech);
    await page.keyboard.press('Escape');
  }
  await page.locator('#act button[type=submit]').click();
  const lens = page.locator('#act [data-lens=character]');
  if (await lens.count()) await lens.click();
  await waitForRevision(page, revision + 1);
}

async function waitForRevision(page, revision) {
  await page.waitForFunction(async expected => {
    const { roomClient } = await import('./room-client.js');
    return roomClient.snapshot?.current?.revision === expected;
  }, revision);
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
  const fits = await page.locator(video).evaluate(element => {
    const rect = element.getBoundingClientRect();
    return Math.abs(rect.left) < 2 && Math.abs(rect.top) < 2 &&
      Math.abs(rect.width - innerWidth) < 2 && Math.abs(rect.height - innerHeight) < 2;
  });
  assert(fits, 'reaction video fills the viewport');
}

async function soloDeliveryShowsFlight(browser) {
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
    key, record: { id: 'sapphire-check', world, entryReading },
  });
  await page.goto(origin + '/ensemble.html?solo=happy-prince-v1&seat=0');
  await page.getByRole('button', { name: '제비의 반응 보기', exact: true }).click();
  const after = await page.evaluate(key => JSON.parse(localStorage.getItem(key)).world, key);
  assert.equal(after.revision, world.revision + 1);
  assert.equal(after.node, 'writer-look');
  await page.locator(openFilm).waitFor();
  assert.match(await page.locator(video).getAttribute('src'), /\/sapphire-roof-v2\.mp4$/);
  await page.context().close();
}

async function assertSubtitle(page, line) {
  await page.waitForFunction(expected => {
    const tracks = document.querySelector('.reaction-film video')?.textTracks ?? [];
    return Array.from(tracks).some(track => track.mode === 'showing' && track.activeCues?.[0]?.getCueAsHTML().textContent === expected);
  }, line);
}

async function playPartnerFilm(page, clip, duration) {
  const player = page.locator(video);
  await page.locator(openFilm).waitFor();
  assert.equal(await player.getAttribute('src'), `assets/reactions/${clip}.mp4`);
  assert.equal(await player.locator('track[kind=descriptions]').getAttribute('src'), `assets/reactions/${clip}.vtt`);
  assert(await player.evaluate(element => element.paused));
  await player.evaluate(element => element.play());
  await page.waitForFunction(selector => document.querySelector(selector).currentTime > .1, video);
  assert(Math.abs(await player.evaluate(element => element.duration) - duration) < .001);
  await assertFits(page);
}

async function seeFirstSapphireRequest(prince, p, s) {
  await playPartnerFilm(s, 'first-sapphire-request-v1', 5.041667);
  const dialog = s.locator(openFilm);
  assert(await dialog.locator('track[default]').count());
  const renewed = current(prince).events.at(-1).node === 'eye-reply';
  await assertSubtitle(s, renewed ? '저 작가가 추위에 떨고 있어. 내 눈의 보석을 가져다주렴.' : '내 눈에 박힌 보석 하나를 저 젊은 작가에게 전해 주겠니?');
  assert.equal(await p.locator(openFilm).count(), 0);
  await s.getByRole('button', { name: '건너뛰기', exact: true }).click();
  await openDecision(s);
}

async function finishUnaskedEnding(page, solo = false) {
  await page.getByRole('button', { name: '건너뛰기', exact: true }).click();
  await page.locator('#open-reading').click();
  const reading = page.locator('#reading:modal');
  const continueToWriting = reading.getByRole('button', { name: '읽기를 마치고 글 쓰기', exact: true });
  assert.equal(await continueToWriting.count(), 0);
  const sourcePick = reading.locator('[data-source-pick]').first();
  await sourcePick.click();
  assert(await reading.isVisible());
  assert.equal(await sourcePick.getAttribute('aria-pressed'), 'true');
  await continueToWriting.waitFor();
  const pendingReads = [];
  if (!solo) {
    await page.route('**/api/rooms/*/commands', async route => {
      const command = route.request().postDataJSON();
      if (command?.action !== 'read-original') return route.continue();
      pendingReads.push(command.requestId);
      if (pendingReads.length === 1) return route.abort();
      return route.continue();
    });
    await continueToWriting.click();
    await reading.getByRole('alert').waitFor();
    assert(await continueToWriting.isEnabled());
  }
  await continueToWriting.click();
  await reading.waitFor({ state: 'hidden' });
  if (!solo) {
    assert.equal(pendingReads.length, 2);
    assert(pendingReads[0]);
    assert.equal(pendingReads[0], pendingReads[1]);
  }
  await page.waitForFunction(() => document.activeElement.id === 'reflection-title');
  await answerEndingLens(page);
  await page.locator('#reflection-meaning').fill('왕자의 부탁과 제비의 선택을 살폈어요.');
  await page.locator('#reflection-text').fill('제비가 그 자리에서 자기 뜻을 정했어요.');
  await page.locator('#reflection .primary').click();
  const ending = page.locator('#submitted-thought');
  await ending.waitFor();
  assert.equal(await page.locator(openFilm).count(), 0);
  await page.reload();
  await ending.waitFor();
  assert.equal(await page.locator(openFilm).count(), 0);
}

async function unaskedEnding(browser, action, clip) {
  const [prince, swallow] = startClass('ensemble-v5');
  const p = await openStudent(browser, prince, 'reduce');
  const s = await openStudent(browser, swallow, 'reduce');
  try {
    await choose(p, 'withdraw');
    assert.equal(current(swallow).node, 'ruby-no-request');
    assert.equal(await p.locator(openFilm).count(), 0);
    await choose(s, action);
    await playPartnerFilm(p, clip, 5.041667);
    assert.equal(current(prince).node, 'end');
    assert.equal(current(swallow).node, 'end');
    assert.equal(await s.locator(openFilm).count(), 0);
    await finishUnaskedEnding(p);
  } finally {
    await Promise.all([p.context().close(), s.context().close()]);
  }

  const solo = await browser.newPage({ reducedMotion: 'reduce' });
  try {
    let world = createEnsembleWorld('happy-prince-v1', ['me', 'partner'], 'ensemble-v5');
    const soloActions = action === 'leave' ? ['ask', 'tell', 'withdraw'] : ['withdraw'];
    for (const choice of soloActions) {
      world = ensembleStep(world, ensembleNode(world).actor, choice);
    }
    assert.equal(world.node, 'ruby-no-request');
    const entryReading = newConnectedReading('happy-prince-v1', 'prince-statue');
    entryReading.entered = true;
    const key = 'iyagi-ensemble-solo-v1:happy-prince-v1:seat0';
    await solo.goto(origin);
    await solo.evaluate(({ key, record }) => localStorage.setItem(key, JSON.stringify(record)), {
      key, record: { id: `unasked-${action}`, world, entryReading },
    });
    await solo.goto(origin + '/ensemble.html?solo=happy-prince-v1&seat=0');
    await solo.getByRole('button', { name: '제비의 반응 보기', exact: true }).click();
    await playPartnerFilm(solo, clip, 5.041667);
    const after = await solo.evaluate(key => JSON.parse(localStorage.getItem(key)).world, key);
    assert.equal(after.node, 'end');
    assert.equal(after.events.at(-1).action, action);
    await finishUnaskedEnding(solo, true);
  } finally {
    await solo.context().close();
  }
}

async function partnerGoldRequest(prince, swallow, p, s, request, response) {
  await choose(s, 'tell');
  if (request === 'after-capacity') {
    await choose(p, 'ask');
    await choose(s, 'able');
  }
  const requestNode = request === 'after-capacity' ? 'gold-request' : 'gold';
  assert.equal(current(prince).node, requestNode);
  const action = request === 'report-back' ? 'report-back' : 'request';
  await choose(p, action);
  await playPartnerFilm(s, 'gold-leaf-request-v2', 5.041667);
  const dialog = s.locator(openFilm);
  const line = request === 'report-back' ? '내 금박을 나눠 주렴. 돌아와서 네가 본 것도 들려주겠니?'
    : request === 'after-capacity' ? '그럼 내 금박을 떼어 사람들에게 나눠 주겠니?' : '내 몸의 금박을 떼어 거리의 사람들에게 나눠 주렴.';
  await assertSubtitle(s, line);
  assert(await dialog.locator('track[default]').count());
  assert.equal(await p.locator(openFilm).count(), 0);
  await s.getByRole('button', { name: '건너뛰기', exact: true }).click();
  await openDecision(s);
  for (const choice of ['give', 'rest']) {
    assert(await s.locator(`#act [name=action][value="${choice}"]`).isEnabled());
  }
  await choose(s, response);
  await waitForRevision(p, current(swallow).revision);
  assert.equal(current(prince).node, response === 'give' ? 'gold-observe' : 'end');
  assert.equal(await p.locator(openFilm).count(), 0);
  assert.equal(await s.locator(openFilm).count(), 0);
  if (response === 'give') {
    const privateWords = '아이들이 먹을 것이 생겼다고 말하며';
    await s.getByText(privateWords, { exact: false }).first().waitFor();
    assert.equal(await p.getByText(privateWords, { exact: false }).count(), 0);
    await choose(s, 'return');
    await waitForRevision(p, current(swallow).revision);
    assert(!current(prince).events.some(event => event.node === 'gold-observe'));
    assert(current(swallow).events.some(event => event.node === 'gold-observe' && event.private));
    assert.equal(await p.locator(openFilm).count(), 0);
  }
  return { requestNode, action, response, actorFilmExcluded: true };
}

async function partnerDeliveries(browser, { reconsidered, goldRequest, goldResponse }) {
  const [prince, swallow] = startClass();
  const p = await openStudent(browser, prince, 'reduce');
  const s = await openStudent(browser, swallow, 'reduce');
  try {
    if (reconsidered) {
      await choose(p, 'ask');
      await choose(s, 'tell');
    }
    const requestNode = reconsidered ? 'ruby-again' : 'ruby-request';
    assert.equal(current(prince).node, requestNode);
    await choose(p, 'request');
    await playPartnerFilm(s, 'prince-ruby-request-v1', 5.041667);
    const frame = await s.locator(video).evaluate(element => ({
      width: element.videoWidth,
      height: element.videoHeight,
      playerWidth: element.width,
      playerHeight: element.height,
      objectFit: getComputedStyle(element).objectFit,
    }));
    assert.deepEqual(frame, { width: 1080, height: 720, playerWidth: 1080, playerHeight: 720, objectFit: 'contain' });
    assert.equal(await p.locator(openFilm).count(), 0);
    await s.getByRole('button', { name: '건너뛰기', exact: true }).click();
    await openDecision(s);
    for (const action of ['accept', 'decline']) {
      assert(await s.locator(`#act [name=action][value="${action}"]`).isEnabled());
    }
    const closeFilm = p.getByRole('button', { name: '건너뛰기', exact: true });
    if (reconsidered) {
      await choose(s, 'decline');
      await p.locator(openFilm).waitFor();
      assert.equal(current(prince).node, 'ruby-decline-reply');
      await closeFilm.click();
      await choose(p, 'ask-scope');
      await choose(s, 'one-delivery');
      await choose(p, 'accept-scope');
    }
    await choose(s, 'accept');
    await closeFilm.click();
    await choose(s, 'deliver');
    await playPartnerFilm(p, 'ruby-departure-v1', 2);
    assert.equal(await s.locator(openFilm).count(), 0);
    assert.equal(current(prince).node, 'ruby-observe');
    await closeFilm.click();
    for (const [page, action] of [
      [s, 'fan'],
      [s, 'report'],
      [s, 'stay'],
      [p, 'request'],
    ]) await choose(page, action);
    await seeFirstSapphireRequest(prince, p, s);
    for (const action of ['deliver', 'object', 'leave', 'ask-purpose']) {
      assert(await s.locator(`#act [name=action][value="${action}"]`).isEnabled());
    }
    if (reconsidered) {
      await choose(s, 'object');
      await choose(p, 'ask');
      await seeFirstSapphireRequest(prince, p, s);
      assert(await s.locator('#act [name=action][value="decline"]').isEnabled());
    }
    assert.equal(current(prince).node, reconsidered ? 'eye-final' : 'eye-answer');
    assert.equal(await p.locator(openFilm).count(), 0);
    await choose(s, 'deliver');
    await playPartnerFilm(p, 'sapphire-roof-v2', 4);
    assert.equal(await s.locator(openFilm).count(), 0);
    assert.equal(current(prince).node, 'writer-look');
    const writerWords = '누군가 자신의 작품을 알아봐 준 것';
    await s.getByText(writerWords, { exact: false }).first().waitFor();
    assert.equal(await p.getByText(writerWords, { exact: false }).count(), 0);
    assert.equal(await p.locator('#act [value="wait"]').count(), 0);
    await closeFilm.click();
    const revision = current(prince).revision;
    await choose(s, 'wait');
    await waitForRevision(p, revision + 1);
    assert.equal(await p.locator(openFilm).count(), 0);
    assert.equal(await s.locator(openFilm).count(), 0);
    assert.equal(await p.getByText(writerWords, { exact: false }).count(), 0);
    assert(!current(prince).events.some(event => event.node === 'writer-look'));
    assert(current(swallow).events.some(event => event.node === 'writer-look' && event.private));
    await choose(s, 'brief');
    await choose(p, 'heard');
    assert.equal(current(prince).node, 'last-request');
    assert.equal(await s.locator(openFilm).count(), 0);
    await choose(p, 'request');
    await playPartnerFilm(s, 'last-sapphire-request-v1', 5.041667);
    const description = '왕자의 한쪽 눈에 박힌 푸른 보석이 가까이 보인다.';
    assert(await s.locator(openFilm).locator('track[default]').count());
    await assertSubtitle(s, '내게 남은 눈의 보석을 저 성냥팔이 소녀에게 전해 주렴.');
    const track = await s.locator(video).locator('track[kind=descriptions]').getAttribute('src');
    const captions = await s.request.get(new URL(track, s.url()).href);
    assert(captions.ok());
    assert((await captions.text()).includes(description));
    assert.equal(await p.locator(openFilm).count(), 0);
    await s.getByRole('button', { name: '건너뛰기', exact: true }).click();
    await openDecision(s);
    for (const action of ['deliver', 'decline']) {
      assert(await s.locator(`#act [name=action][value="${action}"]`).isEnabled());
    }
    const lastResponse = goldRequest ? 'deliver' : 'decline';
    await choose(s, lastResponse);
    await waitForRevision(p, current(swallow).revision);
    assert.equal(current(prince).node, lastResponse === 'decline' ? 'end' : 'city');
    assert.equal(await p.locator(openFilm).count(), 0);
    assert.equal(await s.locator(openFilm).count(), 0);
    const gold = goldRequest
      ? await partnerGoldRequest(prince, swallow, p, s, goldRequest, goldResponse)
      : null;
    return {
      rubyRequest: { requestNode, frame, firstResponse: reconsidered ? 'decline' : 'accept' },
      firstSapphire: { initialPlayback: true, renewedPlayback: reconsidered, actorFilmExcluded: true },
      lastSapphire: { playback: true, response: lastResponse, actorFilmExcluded: true },
      gold,
    };
  } finally {
    await Promise.all([p.context().close(), s.context().close()]);
  }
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
      const ownLine = '혹시 <저 집>에서 저를 기다리나요?';
      await choose(s, 'ask', ownLine);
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
      await assertSubtitle(p, ownLine);
      assert.equal(await player.evaluate(element => element.duration), 6);
      for (const [width, height] of [[1024, 578], [1180, 820], [820, 1180], [1366, 620], [392, 852]]) {
        await p.setViewportSize({ width, height });
        await assertFits(p);
        results.push({ name, width, height, actualPairPlayback: true });
      }

      await player.evaluate(element => { element.currentTime = element.duration - .1; });
      await p.locator(openFilm).waitFor({ state: 'hidden' });
      await p.locator('#stage-title').waitFor();
      assert.equal(current(prince).revision, 2);
      await p.reload();
      await openDecision(p);
      assert.equal(await p.locator(openFilm).count(), 0);

      await p.emulateMedia({ reducedMotion: 'no-preference' });
      await p.route('**/assets/reactions/*.mp4', route => route.abort());
      await choose(p, 'request');
      await s.getByRole('button', { name: '건너뛰기', exact: true }).click();
      await choose(s, 'question');
      await p.locator('.reaction-film [role=status]').getByText(failedText, { exact: false }).waitFor();
      await dismissNestedDialog(p);
      await p.waitForFunction(() => document.querySelectorAll('dialog[open]').length === 0);
      assert(await p.getByText(failedText, { exact: false }).isVisible());
      await p.getByRole('button', { name: '장면 계속 읽기', exact: true }).click();
      assert.equal(current(prince).revision, 4);
      assert.equal(current(prince).node, 'ruby-explain');
      await soloDeliveryShowsFlight(browser);
      for (const [action, clip] of [
        ['leave', 'swallow-leave-empty-v1'],
        ['rest', 'swallow-rest-ledge-v1'],
      ]) {
        await unaskedEnding(browser, action, clip);
        results.push({ name, unaskedEnding: action, soloPlayback: true, pairedPlayback: true, actorFilmExcluded: true, noReplayAfterReflectionOrReload: true });
      }
      const paths = [
        { reconsidered: false, goldRequest: 'request', goldResponse: 'give' },
        { reconsidered: true, goldRequest: 'report-back', goldResponse: 'rest' },
        { reconsidered: false, goldRequest: 'after-capacity', goldResponse: 'rest' },
        { reconsidered: true },
      ];
      const played = await Promise.all(paths.map(async path => ({
        name,
        ...await partnerDeliveries(browser, path),
        rubyDeparturePlayback: true,
        sapphireDelivery: path.reconsidered ? 'eye-final' : 'eye-answer',
        privateWriterLookHidden: true,
      })));
      results.push(...played);
      results.push({ name, pendingUntilDialogCloses: true, returnedAutomaticallyAtEnd: true,
        errorStatePreserved: true, actorAndOtherPairExcluded: true, noDuplicateCommit: true,
        noReplayOnReload: true, soloSapphireFlight: true });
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
