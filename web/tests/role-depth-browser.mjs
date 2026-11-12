import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { roleDepthWorks } from '../dist/role-depth-data.js';
import { roleWorks } from '../dist/role-experience-data.js';
import { characterWorkFor } from '../dist/character-experience-data.js';
import { createCharacterAttempt, characterChoices, speakAsCharacter } from '../dist/character-experience-engine.js';
import { CharacterExperience } from '../dist/character-experience.js';
import { experienceStorageKey } from '../dist/experience-records.js';
import { openSoloBook } from './book-selection-journey.mjs';

const out = process.env.IYAGI_QA_OUTPUT; assert(out); await mkdir(out, { recursive: true });
const server = createServer({ store: new RoomStore() }); await new Promise(done => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const checks = [], errors = [], writes = [];
async function open(width, seed) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce', acceptDownloads: true });
  if (seed) await context.addInitScript(({ key, raw }) => localStorage.setItem(key, raw), seed);
  const page = await context.newPage(); page.setDefaultTimeout(12000);
  page.on('pageerror', e => errors.push(e.stack));
  page.on('request', r => { if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(r.method())) writes.push(r.url()); });
  return page;
}
const click = (page, action) => page.locator(`[data-character="${action}"]`).click();
async function say(page, action) { await page.locator(`[name=character-action][value="${action}"]`).check(); await click(page, 'commit'); }
async function shot(page, name) { await page.screenshot({ path: `${out}/${name}.png`, fullPage: true }); }
async function geometry(page) {
  const value = await page.evaluate(() => ({ width: innerWidth, document: document.documentElement.scrollWidth, pane: document.querySelector('#experience').scrollWidth - document.querySelector('#experience').clientWidth }));
  assert(value.document <= value.width + 1 && value.pane <= 1, JSON.stringify(value)); return value;
}
try {
  // Live routes use the edition a new start actually opens (father v3 after phase K, emperor v2).
  const live = roleDepthWorks.map(work => characterWorkFor(work.episode, work.role));
  for (const work of live) for (const width of [320, 390, 820, 1366, 1920]) {
    const cases = width === 1366 ? work.nodes.start.choices.flatMap(first => characterChoices(work, speakAsCharacter(work, createCharacterAttempt(work), first.id)).map(second => [first.id, second.id]))
      : [work.role === 'father' ? ['hf-rule', 'hf-hear'] : ['ek-agree', 'ek-check']];
    for (const [index, [first, second]] of cases.entries()) {
      const page = await open(width), clickPath = width === 390;
      if (clickPath) {
        await page.goto(origin + '/#solo'); await openSoloBook(page, work.episode);
        await page.locator(`[name=role][value="${work.role}"]`).check(); await page.locator('[data-action=start-solo]').click();
      } else await page.goto(`${origin}/#character-experience:${work.episode}/${work.role}`);
      await page.locator(`[data-character-version="${work.version}"]`).waitFor(); await click(page, 'begin');
      if (width === 390) await page.evaluate(() => document.documentElement.style.setProperty('--read-scale', '1.25'));
      await say(page, first); await page.locator(`[name=character-action][value="${second}"]`).check();
      const draft = work.role === 'father' ? '아직 못 한 말이 있으면 더 해 보아라.' : '직접 본 것을 내게 말해 보아라.';
      if (width === 390) {
        await click(page, 'edit'); await page.fill('#character-authored', draft); await page.reload();
        await page.locator('[data-record-action=resume]').click(); assert.equal(await page.inputValue('#character-authored'), draft);
        assert(await page.locator(`[name=character-action][value="${second}"]`).isChecked());
        await page.evaluate(() => document.documentElement.style.setProperty('--read-scale', '1.25'));
      }
      await click(page, 'commit');
      const done = speakAsCharacter(work, speakAsCharacter(work, createCharacterAttempt(work), first), second);
      assert((await page.locator('.palace-dialogue').innerText()).includes(done.state.last.text));
      const layout = [await geometry(page)]; if (!index) await shot(page, `${work.role}-${width}-reply`);
      await click(page, 'original');
      while (!await page.locator('[data-comparison-pane]').count()) await click(page, 'next');
      await page.locator('[data-comparison-pane=experience]').click();
      assert((await page.locator('.palace-comparison').innerText()).includes(done.state.last.text));
      if (width === 390) assert((await page.locator('.palace-comparison').innerText()).includes(draft));
      layout.push(await geometry(page)); if (!index) await shot(page, `${work.role}-${width}-compare`);
      await page.fill('#character-reflection', '속마음과 실제로 한 말을 함께 읽으니 다르게 느껴졌어요.');
      await page.locator('[data-record-action=finish-activity]').click(); await page.locator('[data-character-page=done]').waitFor();
      const ready = page.waitForEvent('download'); await page.locator('[data-record-action=download-text]').click();
      const text = await readFile(await (await ready).path(), 'utf8'); assert(text.includes(done.state.last.text)); assert(text.includes('속마음과 실제로 한 말'));
      if (width === 390) assert(text.includes(draft));
      checks.push({ role: work.role, width, first, second, actualRouteAndOriginalComparison: true, bookEntry: clickPath, draftReloadAnd125Percent: width === 390, finishAndDownload: true, layout });
      await page.context().close();
    }
  }
  // Records of every earlier edition stay read-only: v1 of both roles, and father v2 since phase K.
  const archived = [...roleDepthWorks.map(next => roleWorks.find(work => work.role === next.role)), ...roleDepthWorks.filter(work => characterWorkFor(work.episode, work.role) !== work)];
  for (const old of archived) {
    const ui = new CharacterExperience(); ui.configure(old);
    ui.attempt = speakAsCharacter(old, ui.attempt, old.nodes.start.choices[0].id, '당시 내 첫 말');
    ui.selected = characterChoices(old, ui.attempt)[0].id; ui.openComposer(); ui.writeDraft('이전 판본에 남긴 미전송 초안');
    const record = ui.record('active'), raw = JSON.stringify({ version: 1, records: [record], active: { [old.episode]: record.id } });
    const page = await open(390, { key: experienceStorageKey, raw });
    await page.goto(`${origin}/#character-experience:${old.episode}/${old.role}`);
    await page.locator('[data-record-action=open-record]').click(); await page.locator('article.experience-record').waitFor();
    assert.equal(await page.locator('[data-record-action=resume]').count(), 0);
    assert((await page.locator('[data-record-script-note]').innerText()).includes('당시 문장'));
    assert((await page.locator('article.experience-record').innerText()).includes('이전 판본에 남긴 미전송 초안'));
    const ready = page.waitForEvent('download'); await page.locator('[data-record-action=download-text]').click();
    const text = await readFile(await (await ready).path(), 'utf8'); assert(text.includes('당시 내 첫 말') && text.includes('이전 판본에 남긴 미전송 초안'));
    assert(text.includes(record.snapshot.lines.find(line => line.kind === 'reply').text));
    assert.equal(await page.evaluate(key => localStorage.getItem(key), experienceStorageKey), raw);
    await shot(page, `${old.role}-${old.version}-old-record-preserved`); checks.push({ role: old.role, oldScript: record.script, previousRecordReadOnly: true, draftAndExportPreserved: true, oldBytesUnchanged: true });
    await page.context().close();
  }
  assert.deepEqual(errors, []); assert.deepEqual(writes, []);
} catch (error) {
  checks.push({ failed: error.stack });
  for (const [index, page] of browser.contexts().flatMap(c => c.pages()).entries()) await shot(page, 'failure-' + index).catch(() => {});
  throw error;
} finally {
  await writeFile(`${out}/evidence.json`, JSON.stringify({ origin, checks, errors, writes, scope: 'actual solo UI with synthetic Chrome; all18routes at1366 plus four other widths each role; old records; no actual student or nativeIME claims' }, null, 2));
  await browser.close(); server.closeAllConnections(); await new Promise(done => server.close(done));
}
