// Phase K step B: the brother's and the mayor's one-turn manuscripts in the real solo UI (synthetic Chrome, in-memory store, port 0).
import assert from 'node:assert/strict';
import { roleSceneArt } from '../dist/role-scene-art.js';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { brotherGroundedWork, mayorGroundedWorkV2 } from '../dist/branch-grounding-short-data.js';
import { createCharacterAttempt, speakAsCharacter } from '../dist/character-experience-engine.js';
import { roleActivityInfo } from '../dist/role-activity-info.js';
import { openSoloBook } from './book-selection-journey.mjs';

const out = process.env.IYAGI_QA_OUTPUT; assert(out); await mkdir(out, { recursive: true });
const server = createServer({ store: new RoomStore() }); await new Promise(done => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const checks = [], errors = [], writes = [];
const click = (page, action) => page.locator(`[data-character="${action}"]`).click();
try {
  // New solo starts open the current editions; the mayor's current edition is v2 (the reviewed picture, same text).
  for (const work of [brotherGroundedWork, mayorGroundedWorkV2]) {
    const runs = [[390, work.nodes.start.choices[0].id], ...work.nodes.start.choices.map(choice => [1366, choice.id])];
    for (const [width, choice] of runs) {
      const context = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 900 }, reducedMotion: 'reduce', acceptDownloads: true });
      const page = await context.newPage(); page.setDefaultTimeout(12000);
      page.on('pageerror', e => errors.push(e.message));
      page.on('request', r => { if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(r.method())) writes.push(r.url()); });
      if (width === 390) {
        await page.goto(`${origin}/#solo`); await openSoloBook(page, work.episode);
        await page.locator(`[name=role][value="${work.role}"]`).check();
        assert((await page.locator('.solo-book-details').innerText()).includes(roleActivityInfo(work.episode, work.role).situation));
        await page.locator('[data-action=start-solo]').click();
      } else await page.goto(`${origin}/#character-experience:${work.episode}/${work.role}`);
      await page.locator(`[data-character-version="${work.version}"]`).waitFor();
      // The opening shows this edition's own picture (the mayor's v2 winter square), fully loaded.
      const art = page.locator(`img[src$="${roleSceneArt(work, work.art, 'opening').src.split('/').pop()}"]`).first();
      await art.waitFor(); await art.evaluate(img => img.decode()); assert(await art.evaluate(img => img.complete && img.naturalWidth > 0));
      if (width === 1366 && choice === work.nodes.start.choices[0].id) await page.screenshot({ path: `${out}/${work.role}-opening.png`, fullPage: false });
      await click(page, 'begin');
      const expected = speakAsCharacter(work, createCharacterAttempt(work), choice);
      const draft = width === 390 ? '내가 직접 고른 말로 해 볼게요.' : null;
      await page.locator(`[name=character-action][value="${choice}"]`).check();
      if (draft) { await click(page, 'edit'); await page.fill('#character-authored', draft); }
      await click(page, 'commit');
      const dialogue = await page.locator('.palace-dialogue').innerText();
      assert(dialogue.includes(expected.state.last.text), 'the reply for this choice');
      assert((await page.locator('.character-scene-context').innerText()).includes(work.endings[expected.state.end].text), 'the ending for this choice');
      if (width === 1366) await page.screenshot({ path: `${out}/${work.role}-${choice}-ending.png`, fullPage: true });
      await click(page, 'original');
      const pages = work.readings[0].pages.length;
      for (let i = 0; i < pages; i++) await click(page, 'next');
      await page.locator('.palace-compare-grid').waitFor();
      assert.equal(await page.locator('.palace-compare-grid .palace-source-text').getAttribute('data-source-page'), String(work.readings[0].comparePage + 1));
      await page.locator('[data-comparison-pane=experience]').click();
      assert((await page.locator('.palace-comparison').innerText()).includes(expected.state.last.text));
      if (draft) assert((await page.locator('.palace-comparison').innerText()).includes(draft));
      await page.locator('[data-comparison-pane=source]').click();
      await page.screenshot({ path: `${out}/${work.role}-${width}-${choice}-compare.png`, fullPage: true });
      await page.fill('#character-reflection', '원작의 말과 내가 한 말을 견주어 보았어요.');
      await page.locator('[data-record-action=finish-activity]').click(); await page.locator('[data-character-page=done]').waitFor();
      const ready = page.waitForEvent('download'); await page.locator('[data-record-action=download-text]').click();
      const text = await readFile(await (await ready).path(), 'utf8');
      assert(text.includes(expected.state.last.text) && text.includes('원작의 말과 내가 한 말을 견주어'));
      for (const block of work.readings[0].pages.flat()) assert(text.includes(block.text));
      if (draft) assert(text.includes(draft));
      const layout = await page.evaluate(() => ({ width: innerWidth, horizontal: document.documentElement.scrollWidth - innerWidth }));
      assert(layout.horizontal <= 1, JSON.stringify(layout));
      checks.push({ role: work.role, width, choice, bookEntry: width === 390, authored: Boolean(draft), replyAndEnding: true, originalPages: pages, comparison: true, reflectionAndExport: true, layout });
      await context.close();
    }
  }
  assert.deepEqual(errors, []); assert.deepEqual(writes, []);
} catch (error) {
  checks.push({ failed: error.stack });
  for (const [index, page] of browser.contexts().flatMap(c => c.pages()).entries()) await page.screenshot({ path: `${out}/failure-${index}.png`, fullPage: true }).catch(() => {});
  throw error;
} finally {
  await writeFile(`${out}/evidence.json`, JSON.stringify({ origin, checks, errors, writes, scope: 'synthetic Chrome solo UI for the two one-turn manuscripts; book entry and authored meaning at 390, both choices at 1366; no actual student or native IME claim' }, null, 2));
  await browser.close(); server.closeAllConnections(); await new Promise(done => server.close(done));
}
