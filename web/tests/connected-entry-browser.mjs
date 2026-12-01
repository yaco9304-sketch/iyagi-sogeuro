import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { connectedEntriesV1 } from '../dist/connected-entry-data-v1.js';
import { newConnectedReading } from '../dist/connected-entry.js';
import { createEnsembleWorld, ensembleNode, ensembleStep, ensembleChoices, ensembleWorldView } from '../dist/ensemble-engine.js';
import { firstReadingFor } from '../dist/first-reading.js';
import { openSoloBook, selectSoloRole } from './book-selection-journey.mjs';
const out = process.env.IYAGI_QA_OUTPUT; assert(out); await mkdir(out, { recursive: true });
const server = createServer({ store: new RoomStore() }); await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`, browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const report = { scope: 'Isolated Chrome emulation; actual storage, JSX and engine views; no student observation or physical-device claim', cases: [], errors: [] };
async function pageFor() { const context = await browser.newContext({ viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce' }), page = await context.newPage(); page.setDefaultTimeout(10000); page.on('pageerror', e => report.errors.push(e.message)); await page.goto(base); return page; }
const keyFor = e => `iyagi-ensemble-solo-v1:${e.work}:seat${e.seat}`;
async function seed(page, entry, record) { await page.evaluate(({ key, record }) => localStorage.setItem(key, JSON.stringify(record)), { key: keyFor(entry), record }); }
try {
  for (const entry of Object.values(connectedEntriesV1)) {
    const page = await pageFor(); await page.goto(base + '/#solo'); await openSoloBook(page, entry.work); await selectSoloRole(page, entry.role);
    assert(await page.locator('#solo-role-dialog .prince-role-stakes').isVisible());
    assert.equal(await page.locator('#solo-role-dialog [data-role-briefing], #solo-role-dialog .short-experience').count(), 0);
    await page.locator('[data-action=start-solo]').click(); await page.waitForURL(/ensemble.html/);
    await page.locator('[data-first-reading=start]').waitFor();
    assert.equal(await page.locator('.first-reading-passage h2').first().innerText(), entry.config.pages[0].title);
    assert.equal(await page.locator('.first-reading-passage .palace-speaker').first().evaluate(el => getComputedStyle(el).display), 'block');
    if (entry.role === 'shirt-teacher') await page.screenshot({ path: `${out}/teacher-source-first-page.png`, fullPage: true });
    await page.locator('#first-reading-note-summary').click();
    const note = `${entry.role}의 첫 장면을 읽고 쓴 생각`;
    await page.locator('#first-reading-note').fill(note); await page.setViewportSize({ width: 768, height: 1024 }); await page.evaluate(() => document.documentElement.style.setProperty('--read-scale', '1.25'));
    assert.equal(await page.locator('#first-reading-note').inputValue(), note);
    assert(!await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1));
    await page.reload();
    await page.getByRole('button', { name: '이어하기', exact: true }).click();
    await page.locator('#first-reading-note').waitFor({ state: 'attached' });
    assert.equal(await page.locator('#first-reading-note').inputValue(), note);
    assert.equal(await page.locator('.first-reading-left [data-role-briefing] dd').first().innerText(), entry.briefing.frame.known);
    assert.equal(await page.locator('.first-reading-left [data-role-unknown]').innerText(), entry.briefing.frame.unknown);
    await page.locator('[data-first-reading=start]').click(); await page.locator('#stage-title').waitFor();
    const saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), keyFor(entry));
    assert.equal(saved.world.node, entry.node); assert.equal(saved.entryReading.note, note); assert.equal(saved.firstReading, undefined);
    if (entry.role === 'prince-swallow' || entry.role === 'shirt-teacher') await page.screenshot({ path: `${out}/${entry.role}-start.png`, fullPage: true });
    report.cases.push({ work: entry.work, role: entry.role, correctStart: entry.node, noteReloadAndRotation: true, separateVersion: true }); await page.context().close();
  }
  for (const entry of Object.values(connectedEntriesV1).filter(e => e.work === 'honggildong-v3' ? e.seat === 1 : e.seat === 0)) {
    let world = createEnsembleWorld(entry.work, entry.seat ? ['partner', 'me'] : ['me', 'partner']);
    do { world = ensembleStep(world, ensembleNode(world).actor, ensembleChoices(world)[0].id); } while (entry.work === 'honggildong-v3' && world.node !== 'end' && ensembleWorldView(world, 'me').role === '아버지');
    assert.notEqual(world.node, 'end');
    const page = await pageFor(), record = { id: `resume-${entry.role}`, world, entryReading: newConnectedReading(entry.work, entry.role) }, view = ensembleWorldView(world, 'me');
    await seed(page, entry, record); await page.goto(base + '/#solo'); await openSoloBook(page, entry.work); await selectSoloRole(page, entry.role);
    assert(await page.locator('#solo-role-dialog .prince-role-stakes').isVisible());
    assert.equal(await page.locator('[data-action=start-solo]').innerText(), '저장한 이야기 열기');
    assert.equal(await page.locator('[data-resume-context], [data-role-briefing], .short-experience').count(), 0);
    await page.locator('[data-action=start-solo]').click(); await page.getByRole('button', { name: '이어하기', exact: true }).click(); await page.locator('#stage-title').waitFor(); assert.equal(await page.locator('.first-reading-stage').count(), 0);
    assert.deepEqual(await page.evaluate(key => JSON.parse(localStorage.getItem(key)), keyFor(entry)), record);
    report.cases.push({ work: entry.work, savedResumeStartsCleanly: true, currentRole: view.role, advancedWorldNotSentToPrereading: true, exactStorage: true }); await page.context().close();
  }
  const swallow = connectedEntriesV1['happy-prince-v1/prince-swallow'], page = await pageFor();
  const old = { id: 'historic-swallow', world: createEnsembleWorld(swallow.work, ['partner', 'me'], 'ensemble-v2'), firstReading: { version: 'first-reading-v1', key: swallow.config.key, position: 0, note: '둘째 날 대목을 읽고 쓴 기존 글', entered: false, extra: { untouched: 7 } } };
  await seed(page, swallow, old); await page.goto(`${base}/ensemble.html?solo=${swallow.work}&seat=1`); await page.getByRole('button', { name: '이어하기', exact: true }).click(); await page.locator('.first-reading-passage').first().waitFor();
  assert.equal(await page.locator('.first-reading-passage h2').first().innerText(), firstReadingFor(swallow.work, swallow.role).pages[0].title);
  assert((await page.locator('#chapter-title').innerText()).includes('전에 읽던 원작 대목'));
  while (await page.locator('[data-first-reading=next]').count()) await page.locator('[data-first-reading=next]').click();
  assert.equal(await page.locator('#first-reading-note').inputValue(), old.firstReading.note);
  assert.deepEqual(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).firstReading.extra, keyFor(swallow)), old.firstReading.extra);
  report.cases.push({ oldSwallowSecondNightExcerptAndNotePreserved: true }); await page.context().close();
  // Both actual role transitions (father → mother → father) use the filtered view.
  for (const previous of ['아버지', '어머니']) {
    const seat = 1;
    const entry = connectedEntriesV1[`honggildong-v3/${seat ? 'father' : 'gildong'}`]; let world = createEnsembleWorld(entry.work, seat ? ['partner', 'me'] : ['me', 'partner']);
    while (world.node !== 'end' && ensembleWorldView(world, 'me').role !== previous) world = ensembleStep(world, ensembleNode(world).actor, ensembleChoices(world)[0].id);
    const originalRole = previous;
    while (world.node !== 'end' && ensembleWorldView(world, 'me').role === originalRole) world = ensembleStep(world, ensembleNode(world).actor, ensembleChoices(world)[0].id);
    assert.notEqual(world.node, 'end'); const view = ensembleWorldView(world, 'me'), page = await pageFor(), id = `changed-${seat}`;
    await seed(page, entry, { id, world }); await page.evaluate(({ id, seat, originalRole }) => localStorage.setItem(`ensemble-role:${id}:${seat}`, JSON.stringify(originalRole)), { id, seat, originalRole });
    await page.goto(`${base}/ensemble.html?solo=${entry.work}&seat=${seat}`); await page.getByRole('button', { name: '이어하기', exact: true }).click(); await page.locator('[data-do=confirm-role]').waitFor();
    assert.equal(await page.locator('.paper-interlude [data-do=confirm-role]').getAttribute('data-role'), view.role);
    report.cases.push({ roleChangeSeat: seat, role: view.role, correctRoleOnChange: true }); await page.context().close();
  }
  assert.deepEqual(report.errors, []); report.passed = true;
} catch (e) { report.failure = e.stack; process.exitCode = 1; } finally { await writeFile(`${out}/results.json`, JSON.stringify(report, null, 2)); console.log(JSON.stringify(report)); await browser.close(); server.closeAllConnections(); await new Promise(r => server.close(r)); }
