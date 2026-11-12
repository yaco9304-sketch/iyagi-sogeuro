// An old frontend byte replay writes the record through real buttons. The current frontend then resumes it.
// The server is current, in memory on port 0; this is not a historical packaged release or a native Pad test.
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { experienceStorageKey } from '../dist/experience-records.js';
import { openSoloBook } from './book-selection-journey.mjs';

const output = process.env.IYAGI_QA_OUTPUT;
assert(output, 'IYAGI_QA_OUTPUT is required');
await mkdir(output, { recursive: true });
const before = join('output/development/passage-selection-rationale-2026-11-09/final-application/claude/implementation/before', 'dist');
const names = ['tokki-experience.js', 'tokki-court-class.js', 'representative-readings.js', 'character-experience-data.js', 'character-script.js', 'character-experience.js', 'dialogue-activity.js'];
const original = new Map(await Promise.all(names.map(async file => [file, await readFile(join(before, file))])));
const store = new RoomStore();
const server = createServer({ store });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const proof = { origin, scope: 'Real old-frontend UI writes and current UI resumes on current in-memory server. No synthetic record insertion, historical package, real Pad, Safari or pupils.', cases: [], errors: [], writes: [] };
const records = page => page.evaluate(key => JSON.parse(localStorage.getItem(key)).records, experienceStorageKey);

try {
  for (const spec of [
    { episode: 'palace-draft-v4', role: 'rabbit', prefix: 'palace', script: 'tokki-palace-experience-v5#05cb3927', authored: '옛 화면에서 토끼가 전한 첫 말', draft: '옛 화면에서 이어 쓰던 토끼 초안' },
    { episode: 'happy-prince-v1', role: 'prince-statue', prefix: 'character', script: 'prince-conversation-v2#aec51b80', authored: '옛 화면에서 왕자가 전한 첫 말', draft: '옛 화면에서 이어 쓰던 왕자 초안' },
  ]) {
    const context = await browser.newContext({ viewport: { width: 1180, height: 820 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    page.on('pageerror', error => proof.errors.push(error.message));
    page.on('request', request => { if (!['GET', 'HEAD'].includes(request.method())) proof.writes.push(request.url()); });
    let old = true;
    const replayed = new Set();
    await page.route('**/*.js', async route => {
      const file = basename(new URL(route.request().url()).pathname);
      if (old && original.has(file)) {
        replayed.add(file);
        await route.fulfill({ contentType: 'text/javascript', body: original.get(file) });
      } else await route.continue();
    });
    const click = name => page.locator(`[data-${spec.prefix}="${name}"]`).click();
    const choose = async value => {
      const selector = `[name="${spec.prefix}-action"]` + (value ? `[value="${value}"]` : '');
      await page.locator(selector).first().check();
      await click(spec.prefix === 'palace' ? 'edit-speech' : 'edit');
    };
    await page.goto(origin);
    await page.locator('[data-mode="solo"]').click();
    await page.locator('.book-title-button:visible').first().waitFor();
    const oldBookCount = await page.locator('.book-title-button:visible').count();
    assert.equal(oldBookCount, 5, 'the before-change frontend already contains the fixed five books');
    await openSoloBook(page, spec.episode);
    await page.locator(`[name="role"][value="${spec.role}"]`).check();
    await page.locator('[data-action="start-solo"]').click();
    if (spec.prefix === 'palace') { await click('opening-next'); await click('enter'); }
    else await click('begin');
    await choose(spec.prefix === 'palace' ? 'claim' : null);
    const editor = `#${spec.prefix}-authored`;
    await page.fill(editor, spec.authored);
    await click('commit');
    await choose(spec.prefix === 'palace' ? 'ask-turtle' : null);
    await page.fill(editor, spec.draft);
    await page.waitForFunction(([key, draft]) => localStorage.getItem(key)?.includes(draft), [experienceStorageKey, spec.draft]);
    const prior = (await records(page)).find(record => record.role === spec.role && record.script === spec.script);
    assert(prior, 'the old frontend actually saved the expected old edition');
    assert.equal(prior.attempt.state.history[0].speech, spec.authored);
    await page.screenshot({ path: join(output, `${spec.role}-old-frontend.png`), fullPage: false });

    old = false;
    await page.reload();
    await page.locator('[data-record-action="resume"]').click();
    assert.equal(await page.inputValue(editor), spec.draft);
    const added = `${spec.draft} · 새 화면에서 계속 씀`;
    await page.fill(editor, added);
    await page.setViewportSize({ width: 820, height: 1180 });
    assert.equal(await page.inputValue(editor), added);
    await page.reload();
    await page.locator('[data-record-action="resume"]').click();
    assert.equal(await page.inputValue(editor), added);
    const after = (await records(page)).find(record => record.id === prior.id);
    assert.equal(after.script, spec.script);
    assert.deepEqual(after.attempt.state.history, prior.attempt.state.history);
    await page.screenshot({ path: join(output, `${spec.role}-current-resume.png`), fullPage: false });
    await click('commit');
    const committed = (await records(page)).find(record => record.id === prior.id);
    assert.equal(committed.script, spec.script);
    assert.equal(committed.attempt.state.history.at(-1).speech, added);
    proof.cases.push({ role: spec.role, oldScript: prior.script, resumedScript: committed.script, sameRecordId: true, oldFrontendModulesReplayed: [...replayed], oldBookCount, authoredHistoryPreserved: true, unfinishedDraftResumedEditedRotatedReloadedAndSubmitted: true });
    await context.close();
  }
  assert.deepEqual(proof.errors, []);
  assert.deepEqual(proof.writes, []);
  proof.result = 'pass';
  console.log('Old frontend UI → current resume: rabbit r1 and prince v2 pass; no synthetic records or server writes.');
} catch (error) {
  proof.result = 'fail'; proof.error = error.stack;
  for (const [i, page] of browser.contexts().flatMap(context => context.pages()).entries()) await page.screenshot({ path: join(output, `failure-${i}.png`), fullPage: false }).catch(() => {});
  process.exitCode = 1;
  console.error(error);
} finally {
  await writeFile(join(output, 'evidence.json'), JSON.stringify(proof, null, 2));
  await browser.close(); server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
