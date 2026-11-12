// Phase K resume: the rabbit's other-medicine branch (v5) in the real solo UI, and a saved v4 record kept read-only.
// Synthetic Chrome, in-memory room store, port 0. Usage: IYAGI_QA_OUTPUT=<dir> node tests/tokki-grounded-medicine-browser.mjs
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { createExperience, enterCourt, applyAction, legacyVersion } from '../dist/tokki-experience-engine.js';
import * as legacyData from '../dist/tokki-experience-data.js';
import { medicineReplies, endings } from '../dist/tokki-experience-data-v5.js';
import { contentDigest } from '../dist/content-digest.js';
import { TokkiExperience } from '../dist/tokki-experience.js';
import { ExperienceRecords, experienceStorageKey } from '../dist/experience-records.js';

const out = process.env.IYAGI_QA_OUTPUT; assert(out); await mkdir(out, { recursive: true });
const server = createServer({ store: new RoomStore() }); await new Promise(done => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const checks = [], errors = [], writes = [];
const legacyText = '“약이 듣는지 먼저 확인한다면 알아보거라. 자라도 함께 가라.”';
async function open(size, storage) {
  const context = await browser.newContext({ viewport: size, reducedMotion: 'reduce', hasTouch: size.width < 1300 });
  if (storage) await context.addInitScript(([key, value]) => localStorage.setItem(key, value), [experienceStorageKey, storage]);
  const page = await context.newPage(); page.setDefaultTimeout(12000);
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', r => { if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(r.method())) writes.push(r.url()); });
  return page;
}
const squash = text => text.replace(/\s+/g, '');
const parts = reply => { const end = reply.indexOf('”') + 1; return [reply.slice(0, end), reply.slice(end)].map(part => part.trim()).filter(Boolean); };
const click = (page, id) => page.locator(`[data-palace="${id}"]`).click();
async function act(page, id) { await page.locator(`[name="palace-action"][value="${id}"]`).check(); await click(page, 'commit'); }
async function layout(page) {
  return page.evaluate(() => { const pane = document.querySelector('#experience'); return { width: innerWidth, height: innerHeight, horizontal: Math.max(document.documentElement.scrollWidth - innerWidth, pane.scrollWidth - pane.clientWidth) }; });
}
try {
  // 1. Tablet landscape: help → search. The King cites the failed medicines and does not send the rabbit.
  // 2. Tablet portrait: protest → claim → clarify → search, the path that retracts the liver claim.
  const routes = [
    { name: 'help-search', size: { width: 1180, height: 820 }, foyer: null, court: ['help', 'search'], replies: [medicineReplies.help, medicineReplies.search] },
    { name: 'clarify-search', size: { width: 820, height: 1180 }, foyer: 'protest', court: ['claim', 'clarify', 'search'], replies: [medicineReplies.clarify, medicineReplies.search] },
  ];
  for (const route of routes) {
    const page = await open(route.size);
    await page.goto(`${origin}/#tokki-experience`); await click(page, 'begin'); await click(page, 'opening-next');
    if (route.foyer) { await act(page, route.foyer); await click(page, 'enter'); } else await click(page, 'enter');
    for (const [index, id] of route.court.entries()) {
      await act(page, id);
      if (id === 'help' || id === 'clarify') {
        // The stage sets the quotation and the narration on separate lines, so compare without whitespace.
        const text = squash(await page.locator('.palace-sheet').innerText());
        // A '내 눈앞에서' label sits between the quotation and the narration.
        for (const part of parts(route.replies[0])) assert(text.includes(squash(part)), `${route.name}: ${id} reply: ${part}`);
        assert.equal(await page.locator('[name="palace-action"][value="search"]').count(), 1, 'the student may still propose another medicine');
        await page.screenshot({ path: `${out}/${route.name}-${id}.png`, fullPage: false });
      }
      if (index === route.court.length - 1) await page.locator('.palace-sheet[data-palace-page="ending"]').waitFor();
    }
    const stage = page.locator('.palace-stage');
    assert.equal(await stage.getAttribute('data-stage-place'), 'court', 'the ending stays in the court');
    const ending = await page.locator('.palace-sheet').innerText();
    assert(squash(ending).includes(squash(endings.refused.title))); assert(squash(ending).includes(squash(route.replies[1].split('”')[0]))); assert(ending.includes('용궁에 남았다')); assert(!ending.includes('알아보거라')); assert(!ending.includes('길을 나선다'));
    await page.screenshot({ path: `${out}/${route.name}-ending.png`, fullPage: false });
    await click(page, 'original');
    for (let i = 0; i < 4; i++) await click(page, 'original-next'); // new activities read the shore in two pages
    await page.locator('[data-topic="shore"]').click();
    assert((await page.locator('.palace-comparison').innerText()).includes('용궁에 남았다'), 'the shore comparison says the rabbit stayed');
    const geometry = await layout(page); assert(geometry.horizontal <= 1, JSON.stringify(geometry));
    checks.push({ route: route.name, viewport: route.size, replies: true, ending: 'refused', stage: 'court', shoreComparison: 'stayed', layout: geometry });
    await page.context().close();
  }

  // 3. A saved v4 attempt from before the change: the device offers to read it, not to resume it; its old reply remains.
  const values = new Map(), storage = { getItem: k => values.get(k) ?? null, setItem: (k, v) => values.set(k, v), removeItem: k => values.delete(k) };
  const store = new ExperienceRecords(storage), ui = new TokkiExperience(store);
  ui.attempt = applyAction(applyAction(enterCourt(createExperience(legacyVersion)), 'help'), 'search'); ui.page = 'ending';
  store.put({ ...ui.record('active'), script: `${legacyData.version}#${contentDigest({ ...legacyData })}` }, { active: true });
  const page = await open({ width: 1180, height: 820 }, values.get(experienceStorageKey));
  await page.goto(`${origin}/#tokki-experience`);
  await page.locator('[data-experience-entry="choose"]').waitFor();
  assert((await page.locator('[data-experience-entry="choose"]').innerText()).includes('이야기 원고가 바뀌어 이어 할 수 없어요'));
  assert.equal(await page.locator('[data-record-action="resume"]').count(), 0);
  await page.screenshot({ path: `${out}/legacy-record-choose.png`, fullPage: false });
  await page.locator('[data-record-action="open-record"]').click();
  await page.waitForURL(/#experience-record:/);
  await page.waitForFunction(text => document.querySelector('#experience')?.innerText.replace(/\s+/g, '').includes(text), squash(legacyText));
  assert(!squash(await page.locator('#experience').innerText()).includes(squash(medicineReplies.search)));
  await page.screenshot({ path: `${out}/legacy-record-read.png`, fullPage: false });
  const after = await page.evaluate(key => JSON.parse(localStorage.getItem(key)).records.map(r => r.script), experienceStorageKey);
  assert.deepEqual(after, [`${legacyData.version}#${contentDigest({ ...legacyData })}`]);
  checks.push({ route: 'legacy v4 record', resume: false, readable: true, oldReplyShown: true, storedScriptUnchanged: true });
  await page.context().close();
  assert.deepEqual(errors, []); assert.deepEqual(writes, []);
} catch (error) {
  checks.push({ failed: error.stack });
  for (const [index, p] of browser.contexts().flatMap(c => c.pages()).entries()) await p.screenshot({ path: `${out}/failure-${index}.png`, fullPage: true }).catch(() => {});
  throw error;
} finally {
  await writeFile(`${out}/evidence.json`, JSON.stringify({ origin, checks, errors, writes, scope: 'synthetic Chrome; tablet-sized viewports emulated (hasTouch), not a real tablet; rabbit v5 other-medicine routes and a saved v4 record; no actual student, native IME or Safari claim' }, null, 2));
  await browser.close(); server.closeAllConnections(); await new Promise(done => server.close(done));
}
