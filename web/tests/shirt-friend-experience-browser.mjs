import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { shirtFriendWork as previous } from '../dist/shirt-friend-experience-data.js';
import { shirtFriendGroundedWork as work } from '../dist/branch-grounding-data.js';
import { CharacterExperience } from '../dist/character-experience.js';
import { experienceStorageKey } from '../dist/experience-records.js';
import { createCharacterAttempt, speakAsCharacter, characterChoices } from '../dist/character-experience-engine.js';
import { openSoloBook } from './book-selection-journey.mjs';

const out = process.env.IYAGI_QA_OUTPUT; assert(out); await mkdir(out, { recursive: true });
const server = createServer({ store: new RoomStore() }); await new Promise(done => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const checks = [], errors = [], writes = [];
const click = (page, action) => page.locator(`[data-character="${action}"]`).click();
async function geometry(page) {
  const value = await page.evaluate(() => ({ width: innerWidth, horizontal: Math.max(document.documentElement.scrollWidth - innerWidth, document.querySelector('#experience').scrollWidth - document.querySelector('#experience').clientWidth), vertical: document.querySelector('#experience').scrollHeight - document.querySelector('#experience').clientHeight }));
  assert(value.horizontal <= 1, JSON.stringify(value)); return value;
}
try {
  for (const width of [320, 390, 820, 1366, 1920]) {
    const routes = width === 1366 ? work.nodes.beside.choices.flatMap(first => work.nodes.answer.choices.map(second => [first.id, second.id])) : [['cf-joke', 'cf-name']];
    for (const [index, [first, second]] of routes.entries()) {
      const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce', acceptDownloads: true });
      const page = await context.newPage(); page.setDefaultTimeout(12000);
      page.on('pageerror', e => errors.push(e.stack)); page.on('request', r => { if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(r.method())) writes.push(r.url()); });
      if (width === 390) {
        await page.goto(origin + '/#solo'); await openSoloBook(page, work.episode);
        await page.locator('[name=role][value=shirt-friend]').check(); assert((await page.locator('.role-detail').innerText()).includes('새로 만든 한 친구'));
        await page.locator('[data-action=start-solo]').click();
      } else await page.goto(`${origin}/#character-experience:${work.episode}/${work.role}`);
      await page.locator(`[data-character-version="${work.version}"]`).waitFor(); await click(page, 'begin');
      await page.locator(`[name=character-action][value="${first}"]`).check();
      let committedFirst = first; const draft = '지금은 더 물어보지 않을게. 옆에 있어도 돼?';
      if (width === 390) {
        await click(page, 'edit'); await page.fill('#character-authored', draft); await page.locator('[name=character-action][value=cf-wait]').check();
        assert.equal(await page.inputValue('#character-authored'), draft); committedFirst = 'cf-wait';
        await page.reload(); await page.locator('[data-record-action=resume]').click(); assert.equal(await page.inputValue('#character-authored'), draft);
        assert(await page.locator('[name=character-action][value=cf-wait]').isChecked());
        await page.evaluate(() => document.documentElement.style.setProperty('--read-scale', '1.25'));
      }
      await click(page, 'commit'); await page.locator(`[name=character-action][value="${second}"]`).check(); await click(page, 'commit');
      const done = speakAsCharacter(work, speakAsCharacter(work, createCharacterAttempt(work), committedFirst), second);
      assert((await page.locator('.palace-dialogue').innerText()).includes(done.state.last.text));
      const layout = [await geometry(page)]; if (!index) await page.screenshot({ path: `${out}/${width}-reply.png`, fullPage: true });
      await click(page, 'original'); assert((await page.locator('.palace-source-text').innerText()).includes('쾌활한 소년'));
      assert((await page.locator('.palace-source-lead').innerText()).includes('제작진 안내'));
      await click(page, 'next'); assert((await page.locator('.palace-source-text').innerText()).includes('웃음도 갑자기 사라졌다'));
      await click(page, 'next'); assert((await page.locator('.palace-source-text').innerText()).includes('그다음 날'));
      await click(page, 'next'); assert((await page.locator('.palace-source-text').innerText()).includes('훌쩍이는 소리'));
      await click(page, 'next');
      assert.equal(await page.locator('.palace-compare-grid .palace-source-text').getAttribute('data-source-page'), '2');
      assert.equal(await page.locator('.palace-source-context').count(), 0);
      await page.locator('[data-comparison-pane=experience]').click();
      assert((await page.locator('.palace-comparison').innerText()).includes(done.state.last.text)); layout.push(await geometry(page));
      if (!index) await page.screenshot({ path: `${out}/${width}-comparison.png`, fullPage: true });
      await page.fill('#character-reflection', '웃음이 달라지는 장면을 창남이의 말과 함께 다시 읽고 싶어요.');
      await page.locator('[data-record-action=finish-activity]').click(); await page.locator('[data-character-page=done]').waitFor();
      const ready = page.waitForEvent('download'); await page.locator('[data-record-action=download-text]').click();
      const text = await readFile(await (await ready).path(), 'utf8');
      assert(text.includes(done.state.last.text) && text.includes('그다음 날') && text.includes('훌쩍이는 소리') && text.includes('다시 읽고 싶어요'));
      if (width === 390) assert(text.includes(draft));
      checks.push({ width, first: committedFirst, second, twoOwnTurns: true, fourSourcePages: true, actualLaterResponseCompared: true, reflectionAndExport: true, layout, bookEntryAndDraftReload125: width === 390 });
      await context.close();
    }
  }
  // Phase K: a record written under v1 stays read-only, keeps its words and reply, and downloads unchanged.
  {
    const ui = new CharacterExperience(); ui.configure(previous);
    ui.attempt = speakAsCharacter(previous, ui.attempt, 'cf-cold', '당시 내 첫 말');
    ui.selected = characterChoices(previous, ui.attempt)[0].id; ui.openComposer(); ui.writeDraft('이전 판본에 남긴 미전송 초안');
    const record = ui.record('active'), raw = JSON.stringify({ version: 1, records: [record], active: { [previous.episode]: record.id } });
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', acceptDownloads: true });
    await context.addInitScript(({ key, value }) => localStorage.setItem(key, value), { key: experienceStorageKey, value: raw });
    const page = await context.newPage(); page.setDefaultTimeout(12000); page.on('pageerror', e => errors.push(e.message));
    page.on('request', r => { if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(r.method())) writes.push(r.url()); });
    await page.goto(`${origin}/#character-experience:${previous.episode}/${previous.role}`);
    await page.locator('[data-record-action=open-record]').click(); await page.locator('article.experience-record').waitFor();
    assert.equal(await page.locator('[data-record-action=resume]').count(), 0);
    assert((await page.locator('article.experience-record').innerText()).includes('이전 판본에 남긴 미전송 초안'));
    const ready = page.waitForEvent('download'); await page.locator('[data-record-action=download-text]').click();
    const text = await readFile(await (await ready).path(), 'utf8'); assert(text.includes('당시 내 첫 말') && text.includes('이전 판본에 남긴 미전송 초안'));
    assert.equal(await page.evaluate(key => localStorage.getItem(key), experienceStorageKey), raw);
    await page.screenshot({ path: `${out}/v1-old-record-preserved.png`, fullPage: true });
    checks.push({ oldScript: record.script, previousRecordReadOnly: true, draftAndExportPreserved: true, oldBytesUnchanged: true });
    await context.close();
  }
  assert.deepEqual(errors, []); assert.deepEqual(writes, []);
} catch (error) {
  checks.push({ failed: error.stack });
  for (const [index, page] of browser.contexts().flatMap(c => c.pages()).entries()) await page.screenshot({ path: `${out}/failure-${index}.png`, fullPage: true }).catch(() => {});
  throw error;
} finally {
  await writeFile(`${out}/evidence.json`, JSON.stringify({ origin, checks, errors, writes, scope: 'synthetic Chrome solo journey, all9routes at1366 and four other widths, real book entry at390; no actual student/nativeIME claim' }, null, 2));
  await browser.close(); server.closeAllConnections(); await new Promise(done => server.close(done));
}
