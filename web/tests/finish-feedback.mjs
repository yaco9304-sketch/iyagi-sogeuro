import { openRoomCreate } from './room-entry-journey.mjs';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { episodes } from '../dist/episode-registry.js';
import { ownThought, prepareDiscussion } from './reading-steps.mjs';

const run = process.argv[2];
assert(run, 'pass an isolated verify run ID');
const state = join(process.env.TMPDIR || tmpdir(), 'iyagi-verify', run);
const origin = `http://127.0.0.1:${(await readFile(join(state, 'port'), 'utf8')).trim()}`;
assert.notEqual(new URL(origin).port, '4173');
const out = join((await readFile(join(state, 'out'), 'utf8')).trim(), 'finish-feedback');
await mkdir(out, { recursive: true });
const proof = { run, startedAt: new Date().toISOString(), checks: [], screenshots: [], errors: [], requests: [] };
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const click = (p, action) => p.locator(`[data-action="${action}"]`).first().click();
async function open() {
  const context = await browser.newContext({ viewport: { width: 1366, height: 900 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.on('pageerror', error => proof.errors.push(error.message));
  page.on('request', request => {
    if (request.method() === 'POST' && request.url().includes('/api/rooms')) proof.requests.push(request.postDataJSON());
  });
  await page.goto(origin);
  return page;
}
async function shot(page, name) {
  const path = join(out, name + '.png');
  await page.screenshot({ path, fullPage: true });
  proof.screenshots.push({ path, tool: 'Playwright system Chrome screenshot', sha256: createHash('sha256').update(await readFile(path)).digest('hex') });
}
async function stored(page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem('iyagi-discussion-records-v2')).attempts.at(-1));
}
async function snapshot(page) {
  const session = await page.evaluate(() => JSON.parse(sessionStorage.getItem('iyagi-room-v1')));
  return (await (await fetch(`${origin}/api/rooms/${session.code}?protocol=4`, { headers: { Authorization: `Bearer ${session.token}` } })).json()).snapshot;
}
async function poll(page) {
  await page.evaluate(async () => { await (await import('/room-client.js')).roomClient.poll(); });
}
async function command(page, type, attr = '') {
  if (type === 'discussion-done') await prepareDiscussion(page);
  const button = page.locator(`[data-command="${type}"]${attr}`);
  await button.waitFor({ state: 'attached' });
  const details = button.locator('xpath=ancestor::details[1]');
  if (await details.count() && !await details.evaluate(element => element.open)) await details.locator('summary').click();
  await button.click();
  await page.waitForFunction(() => !document.body.innerText.includes('전하고 있어요'));
}
async function inspect(page) {
  return page.evaluate(() => {
    const visible = element => {
      if (!element) return null;
      const box = element.getBoundingClientRect(), pane = document.querySelector('#experience').getBoundingClientRect();
      return { top: box.top, bottom: box.bottom, visible: box.top >= Math.max(0, pane.top) && box.bottom <= Math.min(innerHeight, pane.bottom) };
    };
    return {
      finish: visible(document.querySelector('[data-action="group-finish"]')),
      error: visible(document.querySelector('.room-error')),
      retry: visible(document.querySelector('[data-action="retry-room"]')),
      ownStatus: document.querySelector('.own-finish-status')?.textContent,
      announcements: [...document.querySelectorAll('[role="status"]')].filter(element => element.textContent.includes('마무리') || element.textContent.includes('잠시 멈췄')).length,
    };
  });
}

try {
  for (const episode of episodes) {
    const students = [];
    for (let i = 0; i < 4; i++) {
      const page = await open(); students.push(page);
      await page.locator('[data-class-entry]').click();await page.locator('.class-entry-footer a[href="#group"]').click();
      if (i) { await click(page, 'entry-join'); await page.fill('#room-code', (await snapshot(students[0])).code); }
      else await openRoomCreate(page, episode.id);
      await page.fill('#room-nickname', '학생' + i);
      await page.locator('#room-entry button[type="submit"]').click();
      await page.locator('.lobby-list').waitFor();
    }
    const host = students[0];
    for (const page of students) await command(page, 'ready');
    await command(host, 'start');
    for (const page of students) {
      await page.locator('[name="discussion-choice"]').first().waitFor();
      await page.locator('[name="discussion-choice"]').first().check();
    }
    await command(students[1], 'first');
    assert(!(await snapshot(host)).current.firstChoices);
    for (const i of [0, 2, 3]) await command(students[i], 'first');
    for (const page of students) { await page.locator('.discussion-choices').waitFor(); await command(page, 'discussion-done'); }
    await command(host, 'open-final');
    for (const [i, page] of students.entries()) {
      await page.locator('[name="discussion-choice"]').first().waitFor();
      assert.equal(await page.locator('[name="discussion-choice"]:checked').count(), 0);
      await page.locator('[name="discussion-choice"]').nth(i % 2).check(); await command(page, 'final');
    }
    for (const page of students) {
      await page.locator('.scene-text').waitFor();
      while (await page.locator('[data-action="discussion-next"]').count()) await click(page, 'discussion-next');
      await command(page, 'read');
    }
    await host.locator('.discussion-results').waitFor();
    while (!await host.locator('[data-command="compare-done"]').count()) await command(host, 'compare-page', `[data-page="${(await snapshot(host)).current.page + 1}"]`);
    for (const page of students) await command(page, 'compare-done');
    await command(host, 'open-wrap');
    for (const page of students) { await page.locator('[data-action="open-original"]').waitFor(); await ownThought(page); }

    for (const [index, width, height] of [[1, 360, 740], [2, 1024, 768], [3, 1366, 900]]) {
      const guest = students[index];
      await guest.setViewportSize({ width, height });
      const field = guest.locator('#room-reflection');
      await field.fill('PRIVATE-FOCUSED-DRAFT'); await click(guest, 'reading-reason');
      await guest.locator('.reading-help > summary').click(); await guest.locator('.help-reason > summary').click();
      await field.focus(); await field.evaluate(element => element.setSelectionRange(3, 8));
      const editor = await field.elementHandle(), status = await guest.locator('.own-finish-status').elementHandle();
      const sameEditingState = async () => {
        assert(await field.evaluate((element, old) => element === old, editor), 'editor DOM identity');
        assert(await guest.locator('.own-finish-status').evaluate((element, old) => element === old, status), 'status DOM identity');
        assert.deepEqual(await field.evaluate(element => [element.selectionStart, element.selectionEnd]), [3, 8]);
        assert.equal(await field.inputValue(), 'PRIVATE-FOCUSED-DRAFT');
        assert(await guest.locator('.help-reason').evaluate(element => element.open));
      };
      await guest.locator('[data-action="group-finish"]').scrollIntoViewIfNeeded();
      await command(host, 'pause'); await poll(guest); await sameEditingState();
      let observed = await inspect(guest);
      assert(observed.error?.visible && observed.finish?.visible, 'pause and finish must be visible without scrolling');
      assert.match(observed.ownStatus, /잠시 멈췄/); assert.equal(observed.announcements, 1);
      assert(await guest.locator('[data-action="group-finish"]').isDisabled());
      await shot(guest, `${episode.id}-${width}-pause`);
      proof.checks.push({ episode: episode.id, width, height, mode: 'pause', ...observed });
      await command(host, 'resume'); await poll(guest); await sameEditingState();
      await guest.route('**/api/rooms/*?protocol=4', route => route.abort()); await poll(guest); await sameEditingState();
      await guest.unroute('**/api/rooms/*?protocol=4'); await poll(guest); await sameEditingState();

      for (const mode of ['409', 'network']) {
        await guest.route('**/api/rooms/*/commands', route => route.request().postDataJSON().type !== 'done' ? route.continue() : mode === '409'
          ? route.fulfill({ status: 409, contentType: 'application/json', body: JSON.stringify({ message: '다시 마무리해 주세요.' }) }) : route.abort());
        await guest.locator('[data-action="group-finish"]').scrollIntoViewIfNeeded(); await click(guest, 'group-finish');
        if (mode === 'network') await guest.locator('[data-action="retry-room"]').waitFor();
        else await guest.locator('.room-error').getByText('다시 마무리해 주세요.', { exact: true }).waitFor();
        await guest.waitForFunction(() => !document.querySelector('.own-finish-status')?.textContent.includes('전하고 있어요'));
        await sameEditingState(); observed = await inspect(guest);
        assert(observed.error?.visible, 'error must be entirely visible without scrolling');
        assert(observed.finish?.visible, 'finish must remain visible');
        assert(observed.ownStatus); assert.equal(observed.announcements, 1);
        assert.equal(await guest.locator('[data-action="group-finish"]').innerText(), '마무리');
        assert.equal((await stored(guest)).stage, 'compare');
        assert.equal((await snapshot(guest)).current.acknowledged.done, false);
        if (mode === 'network') {
          assert(observed.retry?.visible, 'retry must be visible without scrolling');
          assert.match(observed.ownStatus, /마무리를 다시 전해 주세요/);
          assert(!observed.ownStatus.includes('선택'));
        } else assert(await guest.locator('[data-action="group-finish"]').isEnabled());
        await shot(guest, `${episode.id}-${width}-${mode}`);
        proof.checks.push({ episode: episode.id, width, height, mode, sameDOM: true, selection: [3, 8], helpOpen: true, privateDraftRetained: true, incompleteBeforeAck: true, ...observed });
        await guest.unroute('**/api/rooms/*/commands');
        if (mode === '409') await poll(guest);
        else {
          await click(guest, 'retry-room'); await guest.locator('.finish-actions').waitFor();
          assert.equal((await snapshot(guest)).current.acknowledged.done, true);
          assert.equal((await stored(guest)).stage, 'finish');
          assert.equal((await stored(guest)).reflection, 'PRIVATE-FOCUSED-DRAFT');
          proof.checks.push({ episode: episode.id, width, mode: 'retry', realServerDone: true, localFinish: true });
        }
      }
    }
    await click(host, 'reading-reason'); await click(host, 'group-finish'); await host.locator('.finish-actions').waitFor();
    for (const page of students) assert(!JSON.stringify(await snapshot(page)).includes('PRIVATE-'));
    assert(!JSON.stringify(proof.requests).includes('PRIVATE-'));
    proof.checks.push({ episode: episode.id, independentStudents: 4, allDone: true, privateNeverPOSTOrSnapshot: true });
    for (const page of students) await page.context().close();
    console.log(episode.id, 'finish feedback pass at 360/1024/1366');
  }
  assert.deepEqual(proof.errors, []); proof.result = 'pass';
} catch (error) {
  proof.result = 'fail'; proof.error = error.stack; console.error(error);
  for (const [index, context] of browser.contexts().entries()) for (const page of context.pages()) await shot(page, `failure-${index}`).catch(() => {});
} finally {
  proof.finishedAt = new Date().toISOString(); await writeFile(join(out, 'evidence.json'), JSON.stringify(proof, null, 2)); await browser.close();
}
process.exit(proof.result === 'pass' ? 0 : 1);
