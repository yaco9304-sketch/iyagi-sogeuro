import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';
import { episodes } from '../dist/episode-registry.js';
import { openSoloBook } from './book-selection-journey.mjs';
import { openRoomCreate } from './room-entry-journey.mjs';
import { prepareDiscussion, ownThought } from './reading-steps.mjs';

const usb = process.argv[2] === '--usb';
const run = usb ? (process.argv[3] || 'competition-usb') : process.argv[2];
const state = join(process.env.TMPDIR || tmpdir(), 'iyagi-verify', run);
const origin = usb ? pathToFileURL(resolve('web/build/usb/index.html')).href : `http://127.0.0.1:${(await readFile(join(state, 'port'), 'utf8')).trim()}/`;
const out = resolve('output/verify', run, usb ? 'usb' : 'competition');
await mkdir(out, { recursive: true });
const proof = { origin, run, startedAt: new Date().toISOString(), pageErrors: [], consoleErrors: [], requests: [], steps: [] };
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const pages = [];
async function open(width = 1920, height = 1080, motion = 'reduce') {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: motion });
  const page = await context.newPage();
  page.on('pageerror', error => proof.pageErrors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') proof.consoleErrors.push(message.text()); });
  page.on('request', request => {
    if (request.method() === 'POST') {
      proof.requests.push({ url: request.url(), body: request.postData() });
      assert(!request.postData()?.includes('PRIVATE-'));
    }
  });
  pages.push(page);
  await page.goto(origin);
  return page;
}
const click = (page, action) => page.locator(`[data-action="${action}"]`).first().click();
async function screenshot(page, name) {
  await page.evaluate(() => document.fonts.ready);
  if (name.includes('original')) {
    await page.screenshot({ path: join(out, `${name}-actions.png`), fullPage: true });
    await page.locator('#experience').evaluate(pane => pane.scrollTop = 0);
  }
  const geometry = await page.evaluate(() => ({ width: innerWidth, document: document.documentElement.scrollWidth, pane: document.querySelector('#experience')?.clientWidth, content: document.querySelector('#experience')?.scrollWidth }));
  assert(geometry.document <= geometry.width + 1 && (geometry.pane === undefined || geometry.content <= geometry.pane + 1), JSON.stringify(geometry));
  await page.screenshot({ path: join(out, `${name}.png`), fullPage: true });
  proof.steps.push({ screenshot: `${name}.png`, geometry });
}
async function actionable(page, selector) {
  const button = page.locator(selector).first();
  await button.scrollIntoViewIfNeeded();
  assert(await button.evaluate(element => { const rect = element.getBoundingClientRect(); return element.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)); }), `covered: ${selector}`);
}
async function compare(page, expected) {
  await click(page, 'open-original');
  await page.locator('.original-columns').waitFor();
  assert.equal(await page.locator('.original-experience h2').innerText(), '다른 선택의 전개');
  assert.equal(await page.locator('.original-passage h2').innerText(), '원작 대목');
  assert.match(await page.locator('.comparison-distinction').innerText(), /프로그램 장면과 원작은 구분해요/);
  assert((await page.locator('.my-experienced-choice').innerText()).includes(expected));
  assert(await page.locator('.comparison-source a').getAttribute('href'));
  await actionable(page, '.chapter-actions button');
}
async function sources(page, label) {
  await page.locator('[data-dialog="sources-dialog"]').click();
  await page.locator('#sources-dialog[open]').waitFor();
  const text = await page.locator('#all-sources').innerText();
  for (const episode of episodes) assert(text.includes(episode.title));
  for (const summary of ['AI 생성 삽화·배경 영상', '배경 재질', '글꼴', '음악']) {
    const control = page.locator('#all-sources summary').filter({ hasText: summary });
    if (!await control.locator('..').evaluate(element => element.open)) await control.click();
  }
  const expanded = await page.locator('#all-sources').innerText();
  for (const value of ['kling-image-o1', 'SIL Open Font License 1.1', 'Growing Up', 'Scott Buckley', 'CC BY 4.0']) assert(expanded.includes(value), value);
  assert(!/기록 없음|미확인|미기록/.test(expanded));
  await screenshot(page, label);
  await actionable(page, '#sources-dialog [data-close]');
  await page.keyboard.press('Escape');
  assert(await page.locator('[data-dialog="sources-dialog"]').evaluate(element => element === document.activeElement));
}
async function command(page, type) {
  const control = page.locator(`[data-command="${type}"]`);
  const details = control.locator('xpath=ancestor::details[1]');
  if (await details.count() && !await details.evaluate(element => element.open)) await details.locator('summary').click();
  await control.click();
  await page.waitForFunction(() => !document.body.innerText.includes('전하고 있어요'));
}
try {
  for (const [width, height] of [[1920, 1080], [360, 740]]) {
    const page = await open(width, height);
    await screenshot(page, `landing-${width}`);
    await actionable(page, '[data-dialog="sources-dialog"]');
    await sources(page, `sources-${width}`);
    await page.evaluate(() => document.documentElement.style.setProperty('--read-scale', 2));
    await sources(page, `sources-${width}-200pct`);
    await page.evaluate(() => document.documentElement.style.setProperty('--read-scale', 1));
    await page.locator('[data-mode="solo"]').click();
    for (const episode of (usb ? episodes : episodes.slice(0, 2))) {
      await openSoloBook(page, episode.id);
      await page.locator('[name="role"]').first().check();
      await click(page, 'start-solo');
      await page.locator('.scene-reading').waitFor();
      let chosen = '';
      while (!await page.locator('[data-action="open-original"]').count()) {
        if (await page.locator('[name="choice"]').count()) {
          chosen = await page.locator('[name="choice"]').first().locator('..').innerText();
          await page.locator('[name="choice"]').first().check();
          await screenshot(page, `${episode.id}-${width}-choice`);
          await click(page, 'confirm');
          await screenshot(page, `${episode.id}-${width}-result`);
        } else if (await page.locator('[data-action="program"]').count()) await click(page, 'program');
        else await click(page, 'next');
      }
      await compare(page, chosen.trim());
      await screenshot(page, `${episode.id}-${width}-original`);
      await page.evaluate(() => document.documentElement.style.setProperty('--read-scale', 2));
      await actionable(page, '.chapter-actions button');
      await screenshot(page, `${episode.id}-${width}-original-200pct`);
      await page.evaluate(() => document.documentElement.style.setProperty('--read-scale', 1));
      await page.reload();
      await compare(page, chosen.trim());
      const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('iyagi-attempts-v1')));
      assert(saved.attempts.some(attempt => attempt.episode === episode.id && attempt.actions.length === 4));
      await ownThought(page);
      await page.fill('#reflection', `PRIVATE-SOLO-${episode.id}`);
      await page.reload();
      await page.locator('#reflection').waitFor();
      assert.equal(await page.inputValue('#reflection'), `PRIVATE-SOLO-${episode.id}`);
      await click(page, 'reading-reason');
      await click(page, 'finish');
      await page.locator('.finish-actions').waitFor();
      proof.steps.push({ solo: episode.id, width, savedAndReloaded: true });
      console.log('solo', episode.id, width);
      await page.goto(origin + '#solo');
    }
    await page.context().close();
  }
  if (usb) {
    const page = await open(1920, 1080, 'no-preference');
    await page.locator('[data-mode="solo"]').click();
    await openSoloBook(page, 'happy-prince-v1');
    await page.locator('.reader-preview-link').click();
    await page.getByRole('button', { name: '첫 장 읽기', exact: true }).click();
    await page.locator('.reader-scene').waitFor();
    assert(await page.locator('.reader-scene-view').evaluate(async image => { await image.decode(); return image.naturalWidth > 0; }));
    await screenshot(page, 'embedded-reader-data');
    proof.steps.push({ embeddedReaderData: true });
    await page.goto(origin);
    await page.waitForFunction(() => { const video = document.querySelector('video'); return video.readyState >= 2 && video.currentTime > 0; });
    const media = await page.evaluate(async () => {
        await Promise.all([document.fonts.load('700 28px "Story Batang"'), document.fonts.load('400 20px "Story Myeongjo"'), document.fonts.load('700 20px "Story Myeongjo"'), document.fonts.load('400 20px "Story Hahmlet"')]);
      await document.fonts.ready;
      const images = [...document.images].map(image => ({ src: image.getAttribute('src'), loaded: image.complete && image.naturalWidth > 0 }));
      return { video: { src: document.querySelector('video').currentSrc, time: document.querySelector('video').currentTime }, fonts: [...document.fonts].map(font => ({ family: font.family, status: font.status })), images };
    });
    assert(media.images.every(image => image.loaded));
    assert(media.fonts.every(font => font.status === 'loaded'));
    await page.getByRole('button', { name: '설정', exact: true }).click();
    await page.locator('[data-setting-page="sound"]').click();
    await page.getByRole('button', { name: '음악 켜기', exact: true }).click();
    await page.waitForFunction(() => [...document.querySelectorAll('#background-music')].some(audio => audio.currentTime > 0));
    media.audio = await page.locator('#background-music').evaluate(audio => ({ src: audio.currentSrc, time: audio.currentTime, readyState: audio.readyState }));
    await page.keyboard.press('Escape');
    for (const route of ['#group', '#room', '#class', '#class:123456', '#lobby']) {
      await page.goto(origin + route);
      await page.getByRole('heading', { name: '모둠 수업은 서버 실행이 필요해요' }).waitFor();
      assert.equal(await page.locator('#room-entry').count(), 0);
    }
    await page.goto(new URL('classroom.html', origin).href);
    await page.getByRole('heading', { name: '모둠 수업은 서버 실행이 필요해요' }).waitFor();
    await screenshot(page, 'server-required');
    proof.steps.push({ media, groupAndTeacherBlocked: true });
    await page.context().close();
  } else {
    for (const episode of episodes.slice(0, 2)) {
      const students = await Promise.all(Array.from({ length: 4 }, () => open()));
      const host = students[0];
      for (const [index, page] of students.entries()) {
        await page.locator('[data-class-entry]').click();await page.locator('.class-entry-footer a[href="#group"]').click();
        if (index) await click(page, 'entry-join'); else await openRoomCreate(page, episode.id);
        await page.fill('#room-nickname', `친구${index + 1}`);
        if (index) await page.fill('#room-code', await host.locator('.room-code-inline').innerText());
        await page.locator('#room-entry button[type="submit"]').click();
        await page.locator('.lobby-list').waitFor();
      }
      for (const page of students) await command(page, 'ready');
      await command(host, 'start');
      for (const [index, page] of students.entries()) {
        await page.locator('[name="discussion-choice"]').first().waitFor();
        await page.locator('[name="discussion-choice"]').nth(index % 2).check();
        await command(page, 'first');
      }
      for (const page of students) await page.locator('.discussion-choices').waitFor();
      const firstChoices = await host.locator('.discussion-choices p').allTextContents();
      assert.equal(firstChoices.length, 4);
      assert(firstChoices.every(text => /^친구[1-4] · /.test(text)));
      await screenshot(host, `${episode.id}-group-first-reveal`);
      for (const page of students) { await prepareDiscussion(page); await command(page, 'discussion-done'); }
      await command(host, 'open-final');
      for (const page of students) {
        await page.getByText('처음과 달라도 괜찮아요. 이야기를 나눈 뒤 지금 생각대로 골라요.', { exact: true }).waitFor();
        assert.match(await page.locator('#experience').innerText(), /처음 고른 행동/);
      }
      await screenshot(host, `${episode.id}-group-reselect`);
      const finalChoices = [];
      for (const [index, page] of students.entries()) {
        const radio = page.locator('[name="discussion-choice"]').nth((index + 1) % 2);
        finalChoices.push((await radio.locator('..').innerText()).trim());
        await radio.check(); await command(page, 'final');
      }
      for (const page of students) {
        await page.locator('.scene-reading').waitFor();
        while (await page.locator('[data-action="discussion-next"]').count()) await click(page, 'discussion-next');
        await command(page, 'read');
      }
      await host.locator('.discussion-results').waitFor();
      while (!await host.locator('[data-command="compare-done"]').count()) {
        const next = host.locator('[data-command="compare-page"]').last();
        await next.click(); await host.waitForFunction(() => !document.body.innerText.includes('전하고 있어요'));
      }
      for (const page of students) { await page.locator('[data-command="compare-done"]').waitFor(); await command(page, 'compare-done'); }
      await command(host, 'open-wrap');
      for (const [index, page] of students.entries()) {
        await page.locator('[data-action="open-original"]').waitFor();
        await compare(page, finalChoices[index]);
        await screenshot(page, `${episode.id}-group-${index}-original`);
        await ownThought(page);
        await page.fill('#room-reflection', `PRIVATE-GROUP-${episode.id}-${index}`);
        await page.reload();
        await page.locator('#room-reflection').waitFor();
        assert.equal(await page.inputValue('#room-reflection'), `PRIVATE-GROUP-${episode.id}-${index}`);
        await click(page, 'reading-reason');
        await click(page, 'group-finish');
        await page.locator('.finish-actions').waitFor();
      }
      proof.steps.push({ episode: episode.id, fourIndependentContexts: true, firstChoices, finalChoices, sourceComparison: true });
      await Promise.all(students.map(page => page.context().close()));
    }
  }
  assert.deepEqual(proof.pageErrors, []);
  assert.deepEqual(proof.consoleErrors, []);
  proof.result = 'pass';
} catch (error) {
  proof.result = 'fail'; proof.error = error.stack;
  for (const [index, page] of pages.entries()) if (!page.isClosed()) await page.screenshot({ path: join(out, `failure-${index}.png`), fullPage: true }).catch(() => {});
  console.error(error);
} finally {
  proof.finishedAt = new Date().toISOString();
  await writeFile(join(out, 'evidence.json'), JSON.stringify(proof, null, 2));
  await browser.close();
}
console.log(`${usb ? 'USB' : 'Server'} competition checks: ${proof.result} (${out})`);
process.exitCode = proof.result === 'pass' ? 0 : 1;
