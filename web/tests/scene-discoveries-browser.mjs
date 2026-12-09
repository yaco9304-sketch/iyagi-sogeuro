import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { chromium, webkit } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { createClassroom, joinClassroom, classroomCommand } from '../server/classroom-store.js';
import { ensembleVersion, ensembleWritingVersion, ensembleReflectionForm } from '../dist/ensemble-content.js';
import { roomSessionKey } from '../dist/story-storage-keys.js';
import { openSpeech, sendAction } from './ensemble-student-journey.mjs';
import { openSoloBook } from './book-selection-journey.mjs';

// Start at the same link the character picker opens. Let the partner take any
// preceding turn naturally so the tests also cover the second playable role.
const works = [
  ['palace-draft-v4', [['liver', 'ask'], ['check', 'quote']]],
  ['honggildong-v3', [['wish', 'hurt'], ['listen', 'explain-fear']]],
  ['happy-prince-v1', [['request', 'ask'], ['accept', 'decline']]],
  ['everlasting-shirt-v1', [['shoes', 'later'], ['ask', 'quiet']]],
  ['emperor-clothes-v1', [['look', 'ask'], ['plan', 'inspect']]],
];
const phone = { width: 844, height: 390 }, tablet = { width: 1024, height: 768 };
const store = new RoomStore();
const server = createServer({ store });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = 'http://127.0.0.1:' + server.address().port;
const safari = process.env.IYAGI_TEST_BROWSER === 'webkit';
const browser = safari ? await webkit.launch() : await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const output = process.env.IYAGI_QA_OUTPUT;
if (output) await mkdir(output, { recursive: true });

async function firstTurn(page) {
  const hook = page.locator('[data-scene-opening]');
  const response = page.locator('[data-do=npc]');
  const film = page.locator('.reaction-film nav button').last();
  for (let step = 0; step < 8; step++) {
    await hook.or(response).or(film).filter({ visible: true }).first().waitFor();
    if (await film.isVisible()) await film.click();
    else if (await hook.isVisible()) return;
    else {
      // A solo partner may finish its turn while the handoff button is visible.
      try { await response.click({ timeout: 1500 }); }
      catch (error) { if (!await hook.isVisible() && !await film.isVisible()) throw error; }
    }
  }
  assert.fail('The character never got a first turn');
}
const visibleInPlace = locator => locator.evaluate(element => {
  const box = element.getBoundingClientRect();
  const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
  return box.width > 0 && box.height > 0 && element.contains(hit);
});

async function verifyPartnerLines() {
  const teacher = createClassroom(store, { episode: 'palace-draft-v4', role: 'rabbit', groups: 1,
    activityVersion: ensembleVersion, writingVersion: ensembleWritingVersion, reflectionForm: ensembleReflectionForm, requestId: randomUUID() });
  const code = teacher.snapshot.code;
  const seats = Array.from({ length: 4 }, (_, i) => joinClassroom(store, code, { group: 1, nickname: '독자' + (i+1), protocol: 9, requestId: randomUUID() }));
  const snapshot = i => store.get(seats[i].snapshot.code, seats[i].token, 9);
  for (const [i, seat] of seats.entries()) {
    const { code, version, activityVersion, instanceId, contentDigest, round, beat, configEpoch } = snapshot(i);
    store.command(code, seat.token, { type: 'ready', ready: true, protocol: 9, version, activityVersion, instanceId, contentDigest, round, beat, configEpoch, requestId: randomUUID() });
  }
  classroomCommand(store, code, teacher.token, { type: 'start', requestId: randomUUID() });
  const pages = [];
  try {
    for (const seat of seats.slice(0, 2)) {
      const page = await browser.newPage({ viewport: tablet, hasTouch: true });
      pages.push(page);
      page.setDefaultTimeout(9000);
      await page.addInitScript(([key, session]) => sessionStorage.setItem(key, JSON.stringify(session)),
        [roomSessionKey, { code: seat.snapshot.code, token: seat.token, protocol: 9 }]);
      await page.goto(origin + '/ensemble.html?class=' + code);
    }
    const messages = [
      ['liver', '제 간은 산에 두고 왔어요. 자라야, 날 그곳까지 데려다줄래?'],
      ['check', '토끼에게 들은 말입니다. 저도 그 간을 제 눈으로 본 적은 없습니다.'],
    ];
    for (const [i, [action, line]] of messages.entries()) {
      const page = pages[i], partner = pages[1 - i];
      await page.locator('[data-inspect="' + action + '"]').click();
      await page.locator('[data-discovery-action="' + action + '"]').click();
      assert.equal(snapshot(i).current.revision, i);
      assert(await page.locator('#choice-' + action).isChecked());
      if (!await page.locator('#speech').isVisible()) await openSpeech(page);
      await page.locator('#speech').fill(line);
      if (await page.locator('dialog[open]').count()) await page.keyboard.press('Escape');
      await sendAction(page);
      await partner.waitForFunction(value => document.body.innerText.includes(value), line);
      assert.equal(snapshot(i).current.revision, i + 1);
    }
    console.log('Pair: both edited lines appeared on the other reader’s page');
  } finally { for (const page of pages) await page.close(); }
}
try {
  for (const [work, roles] of works) {
    for (const [seat, choices] of roles.entries()) {
      for (const [route, action] of choices.entries()) {
        const viewport = route === 0 ? tablet : phone;
        const page = await browser.newPage({ viewport, hasTouch: true, reducedMotion: 'reduce' });
        page.setDefaultTimeout(7500);
        const key = 'iyagi-ensemble-solo-v1:' + work + ':seat' + seat;
        const saved = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)).world, key);
        try {
          await page.goto(origin + '/ensemble.html?solo=' + work + '&seat=' + seat + '&opening=play');
          await firstTurn(page);
          const before = await saved();
          const buttons = page.locator('[data-inspect]');
          assert.deepEqual(await buttons.evaluateAll(items => items.map(e => e.dataset.inspect)), choices);
          const probe = page.locator('[data-inspect="' + action + '"]');
          assert(await visibleInPlace(probe), work + ': clue outside the page');
          await probe.tap();
          const confirm = page.locator('[data-discovery-action="' + action + '"]');
          await confirm.waitFor();
          assert.equal(await probe.getAttribute('aria-pressed'), 'true');
          assert((await page.locator('.scene-discovery-detail').innerText()).length > 8);
          assert.deepEqual(await saved(), before, work + ': merely looking changed the story');
          assert(await visibleInPlace(confirm), work + '/' + action + ': action outside the page');
          if (work === 'palace-draft-v4' && seat === 0) {
            assert(await visibleInPlace(page.getByRole('button', { name: '다른 행동 고르기' })), 'secondary outside the page');
            if (output) await page.screenshot({ path: join(output, '토끼전-탐색-' + action + '.jpg'), type: 'jpeg', quality: 85 });
          }
          await confirm.tap();
          await page.waitForFunction(({ key, previous }) => JSON.parse(localStorage.getItem(key)).world.revision > previous, {key, previous: before.revision});
          const after = await saved();
          const event = after.events[before.events.length];
          assert.equal(event.node, before.node);
          assert.equal(event.action, action);
          assert.notEqual(after.node, before.node);
          const outcome = page.locator('[data-choice-moment="' + event.node + '/' + action + '"] .moment-consequence');
          const film = page.locator('.reaction-film nav button').last();
          await outcome.or(film).filter({ visible: true }).first().waitFor();
          if (await film.isVisible()) await film.click();
          await outcome.waitFor();
          assert((await outcome.innerText()).trim(), work + ': no visible outcome');
          console.log(work, seat, before.node, action, '→', after.node);
        } finally { await page.close(); }
      }
    }
  }
  const returning = await browser.newPage({ viewport: tablet, hasTouch: true, reducedMotion: 'reduce' });
  try {
    await returning.goto(origin + '/#solo');
    await openSoloBook(returning);
    await returning.locator('[data-action=play-now]').click();
    await returning.locator('[data-scene-opening]').waitFor();
    const key = 'iyagi-ensemble-solo-v1:palace-draft-v4:seat0';
    const prior = await returning.evaluate(k => JSON.parse(localStorage.getItem(k)), key);
    await returning.reload();
    await returning.getByRole('button', { name: '처음부터 읽기' }).click();
    await returning.locator('[data-scene-opening]').waitFor();
    assert.deepEqual(await returning.evaluate(id => JSON.parse(localStorage.getItem('iyagi-ensemble-archive:' + id)), prior.id), prior);
    await returning.goto(origin + '/ensemble.html?solo=palace-draft-v4&seat=0');
    await returning.getByRole('button', { name: '처음부터 읽기' }).click();
    await returning.locator('[data-first-reading=start]').waitFor();
    console.log('Bookshelf and restart honor both opening choices and archive the previous attempt');
  } finally { await returning.close(); }
  await verifyPartnerLines();
} finally {
  await browser.close();
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
