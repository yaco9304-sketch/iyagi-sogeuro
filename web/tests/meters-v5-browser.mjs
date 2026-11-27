// ensemble-v5 meters, end to end in system Chrome through teacher test mode: a teacher opens a
// 행복한 왕자 role class, fills group 1 with four test students, and each pair plays a scripted path.
// Pair 1 (1180x820) gives everything; pair 2 (390x844) stops after the ruby. Screenshots show the state
// board before and after the ruby delivery, the ending with its meter-driven ending, the ending lens
// question, and the two pairs' meters side by side.
// Output: IYAGI_QA_OUTPUT (screenshots + browser.json). Chrome emulation only; no real students.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { ensembleVersion } from '../dist/ensemble-content.js';
import { openTeacherTask } from './teacher-navigation.mjs';
import { dismissUnexpectedReactionFilms, openDecision } from './ensemble-student-journey.mjs';

const out = process.env.IYAGI_QA_OUTPUT;
assert(out, 'Set IYAGI_QA_OUTPUT to the screenshot folder');
await mkdir(out, { recursive: true });
delete process.env.IYAGI_TEACHER_TEST;
const server = createServer({ store: new RoomStore() });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const report = { scope: 'Chrome emulation, one teacher browser, four test seats in their own tabs; no real students or devices', steps: [], errors: [] };
const step = (name, detail = {}) => { report.steps.push({ name, ...detail }); console.log(name, JSON.stringify(detail)); };
const watch = page => {
  page.setDefaultTimeout(15000);
  page.on('pageerror', error => report.errors.push(`${page.url()} ${error.message}`));
  page.on('response', response => { if (response.status() >= 400 && !response.url().includes('/api/')) report.errors.push(`${response.status()} ${response.url()}`); });
};
const room = page => page.evaluate(async () => {
  window.qaRoom = (await import('./room-client.js')).roomClient;
  return window.qaRoom.snapshot;
});
const meterValues = page => page.locator('[data-state-board] [data-meter]').evaluateAll(rows => rows.map(row => ({
  meter: row.dataset.meter, value: row.querySelector('.state-board__value')?.textContent, change: row.querySelector('.state-board__change')?.textContent ?? null,
})));
const settle = page => page.waitForTimeout(1900);

const paths = {
  1: ['request', 'accept', 'deliver', 'watch', 'report', 'stay', 'request', 'deliver', 'detail', 'heard', 'stay', 'request', 'deliver', 'detail', 'urge-leave', 'tell', 'request', 'give', 'detail', 'heard'],
  2: ['request', 'accept', 'deliver', 'watch', 'report', 'leave'],
};
const viewports = { 1: { width: 1180, height: 820, tag: '1180' }, 2: { width: 390, height: 844, tag: '390' } };

try {
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, acceptDownloads: true });
  const teacher = await context.newPage();
  watch(teacher);
  await teacher.goto(`${base}/teacher.html`);
  await openTeacherTask(teacher, 'create');
  await teacher.locator('select[name=episode]').selectOption('happy-prince-v1');
  await teacher.locator('#create button').click();
  await teacher.locator('.code').waitFor();
  await teacher.locator('[data-do=test-fill][data-group="1"]').click();
  await teacher.locator('[data-test-group="1"] [data-test-seat]').nth(3).waitFor();
  const tabs = [];
  for (let i = 0; i < 4; i++) {
    const [tab] = await Promise.all([context.waitForEvent('page'), teacher.locator('[data-test-group="1"] [data-test-seat]').nth(i).click()]);
    watch(tab);
    await dismissUnexpectedReactionFilms(tab);
    await tab.waitForURL(/ensemble\.html$/);
    await tab.waitForFunction(async () => (await import('./room-client.js')).roomClient.snapshot?.phase === 'lobby');
    tabs.push(tab);
  }
  await teacher.locator('[data-command=start]').click();
  await tabs[0].locator('#stage-title').waitFor();
  const places = [];
  for (const tab of tabs) {
    await room(tab);
    await tab.waitForFunction(() => window.qaRoom.snapshot?.current);
    const s = await room(tab);
    assert.deepEqual([s.activityVersion, s.current.edition], [ensembleVersion, ensembleVersion], 'a new class opens on current ensembleVersion');
    places.push({ world: s.current.world, seat: s.current.seat });
  }
  step('teacher opened a 행복한 왕자 class in test mode; four test tabs joined ensemble-v5', { places });
  const tabFor = (world, seat) => tabs[places.findIndex(p => p.world === world && p.seat === seat)];

  for (const world of [1, 2]) {
    const { width, height, tag } = viewports[world];
    for (const seat of [0, 1]) await tabFor(world, seat).setViewportSize({ width, height });
    const prince = tabFor(world, 0), swallow = tabFor(world, 1);
    for (const action of paths[world]) {
      let { current } = await room(prince);
      const page = tabFor(world, current.actor);
      await room(page);
      await page.bringToFront();
      await page.waitForFunction(revision => window.qaRoom.snapshot?.current?.revision === revision && window.qaRoom.snapshot.current.myTurn, current.revision);
      await page.locator('#act, [data-turn-phase=reading], [data-turn-phase=decision], [data-do=confirm-role]').first().waitFor();
      if (await page.locator('[data-do=confirm-role]').count()) await page.locator('[data-do=confirm-role]').click();
      await openDecision(page);
      await page.locator(`#choice-${action}`).check();
      const delivering = current.node === 'ruby-deliver';
      if (delivering) {
        assert.match(await page.locator('label[for=choice-deliver] .choice-costs').innerText(), /왕자의 보석·금박 −1 · 제비가 머문 밤 \+1/);
        assert.deepEqual((await meterValues(page)).map(m => [m.value, m.change]), [['4', null], ['0', null]]);
        await page.locator('[data-state-board]').scrollIntoViewIfNeeded();
        await page.screenshot({ path: `${out}/${tag}-01-before-choice.png` });
      }
      await page.locator('#act button[type=submit]').click();
      assert.equal(await page.locator('#act [data-lens]').count(), 0, 'v5 does not ask the lens right after an action');
      await prince.waitForFunction(revision => window.qaRoom.snapshot?.current?.revision > revision, current.revision);
      if (delivering) {
        for (const [who, tab] of [['swallow', swallow], ['prince', prince]]) {
          await tab.bringToFront();
          await tab.waitForFunction(revision => window.qaRoom.snapshot?.current?.revision === revision + 1, current.revision);
          await tab.locator('[data-state-board] .state-board__change').first().waitFor();
          assert.deepEqual((await meterValues(tab)).map(m => [m.value, m.change]), [['3', '−1'], ['1', '+1']]);
          await tab.locator('[data-state-board]').scrollIntoViewIfNeeded();
          await settle(tab);
          await tab.screenshot({ path: `${out}/${tag}-02-after-choice-${who}.png` });
        }
        step(`pair ${world} (${width}x${height}): board showed the ruby cost before and the change after, to both seats`);
      }
    }
    assert.equal((await room(prince)).current.node, 'end');
  }
  step('both pairs reached the end on their scripted paths');

  for (const tab of tabs) {
    await tab.bringToFront();
    await tab.locator('.learning-bridge').waitFor();
    await tab.locator('#open-reading').click();
    while (await tab.locator('[data-page="1"]').isEnabled()) await tab.locator('[data-page="1"]').click();
    await tab.locator('#reading form button').click();
    await tab.locator('[data-do=read]').click();
  }
  const endings = {};
  for (const world of [1, 2]) {
    const { tag } = viewports[world], prince = tabFor(world, 0);
    await prince.bringToFront();
    await prince.locator('.ending-card').waitFor({ state: 'attached' });
    endings[world] = await prince.locator('.ending-card').getAttribute('data-ending');
    await prince.screenshot({ path: `${out}/${tag}-03-ending.png`, fullPage: true });
    const comparisons = prince.locator('.learning-comparisons');
    if (!await comparisons.evaluate(element => element.open)) await comparisons.locator(':scope > summary').click();
    await prince.locator('.state-board__pair').nth(1).waitFor();
    await comparisons.scrollIntoViewIfNeeded();
    await prince.screenshot({ path: `${out}/${tag}-04-pair-comparison.png` });
  }
  assert.deepEqual(endings, { 1: 'grey', 2: 'journey' });
  step('ending cards follow the meters; comparison shows both pairs\' meters', { endings });

  for (const [index, tab] of tabs.entries()) {
    await tab.bringToFront();
    await tab.locator('#source-scene').selectOption('1');
    const source = tab.locator('.learning-source details').first();
    if (!await source.evaluate(element => element.open)) await source.locator('summary').click();
    await source.locator('[data-source-pick]').first().click();
    await tab.locator('#reflection .ending-lens').waitFor();
    await tab.locator('#reflection-meaning').fill(`테스트 학생 ${index + 1}이 짚은 말에서 알 수 있는 것`);
    await tab.locator('#reflection-text').fill(`테스트 감상 ${index + 1}: 왕자와 제비가 치른 대가를 원작과 견주었다.`);
    await tab.locator('#reflection .primary').click();
    await tab.locator('#error').filter({ hasText: '까닭' }).waitFor();
    await tab.locator('.ending-lens [data-lens=both]').click();
    await tab.locator('#reflection .primary').click();
    await tab.locator('#submitted-thought').waitFor();
    await tab.locator('.learning-bridge > summary').click();
    assert.match(await tab.locator('.learning-exchange').innerText(), /고른 까닭은/);
  }
  await tabs[0].screenshot({ path: `${out}/${viewports[places[0].world].tag}-05-submitted.png`, fullPage: true });
  step('each test student answered the lens question at the ending and submitted');

  await teacher.bringToFront();
  await openTeacherTask(teacher, 'writing');
  await teacher.locator('[data-do=writing-load]').click();
  await teacher.getByText('테스트 학생 4', { exact: false }).first().waitFor();
  assert.match(await teacher.locator('#teacher-writing').textContent(), /행동을 고른 까닭/);
  step('teacher writing view shows the ending lens answers');
  assert.deepEqual(report.errors, []);
  report.passed = true;
} finally {
  await writeFile(`${out}/browser.json`, JSON.stringify(report, null, 2));
  await browser.close();
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
console.log(JSON.stringify({ passed: report.passed, steps: report.steps.length }));
