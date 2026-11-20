// Teacher test mode, end to end in system Chrome: a teacher opens a four-student role class from the
// teacher screen, fills group 1 with test students, opens each test seat in its own tab, plays every
// turn to the end, and checks the teacher view and the flagged download.
// Output: IYAGI_QA_OUTPUT (screenshots + browser.json). Chrome emulation only; no real students.
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { openTeacherTask } from './teacher-navigation.mjs';
import { answerEndingLens, dismissUnexpectedReactionFilms, openDecision, sendAction } from './ensemble-student-journey.mjs';

const out = process.env.IYAGI_QA_OUTPUT;
assert(out, 'Set IYAGI_QA_OUTPUT to the screenshot folder');
await mkdir(out, { recursive: true });
delete process.env.IYAGI_TEACHER_TEST; // default: on
const server = createServer({ store: new RoomStore() });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const report = { scope: 'Chrome emulation, one teacher browser, four test seats in their own tabs; no real students or devices', steps: [], errors: [] };
const step = (name, detail = {}) => { report.steps.push({ name, ...detail }); console.log(name); };
const watch = page => {
  page.setDefaultTimeout(15000);
  page.on('pageerror', error => report.errors.push(`${page.url()} ${error.message}`));
  page.on('response', response => { if (response.status() >= 400 && !response.url().includes('/api/')) report.errors.push(`${response.status()} ${response.url()}`); });
};
const room = page => page.evaluate(async () => {
  window.qaRoom = (await import('./room-client.js')).roomClient;
  return window.qaRoom.snapshot;
});

async function openOriginal(page) {
  await page.locator('.learning-bridge').waitFor();
  await page.locator('#open-reading').click();
  while (await page.locator('[data-page="1"]').isEnabled()) await page.locator('[data-page="1"]').click();
  await page.locator('#reading form button').click();
  await page.locator('[data-do=read]').click();
}
async function reflect(page, index) {
  await page.locator('#source-scene').selectOption('1');
  const source = page.locator('.learning-source details').first();
  if (!await source.evaluate(element => element.open)) await source.locator('summary').click();
  await source.locator('[data-source-pick]').first().click();
  await page.locator('#reflection-meaning').fill(`테스트 학생 ${index + 1}이 짚은 말에서 알 수 있는 것`);
  await page.locator('#reflection-text').fill(`테스트 감상 ${index + 1}: 원작의 말과 내 행동을 견주었다.`);
  await answerEndingLens(page);
  await page.locator('#reflection .primary').click();
  await page.locator('#submitted-thought').waitFor();
}

try {
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce', acceptDownloads: true });
  const teacher = await context.newPage();
  watch(teacher);
  await teacher.goto(`${base}/teacher.html`);
  await openTeacherTask(teacher, 'create');
  assert(await teacher.locator('[data-teacher-mode=ensemble]').isChecked(), 'the four-student role class is the default teacher mode');
  await teacher.locator('select[name=episode]').selectOption('palace-draft-v4');
  await teacher.locator('#create button').click();
  await teacher.locator('.code').waitFor();
  const code = (await teacher.locator('.code').innerText()).trim();
  step('teacher opened a four-student role class from teacher.html', { code });

  await teacher.locator('[data-do=test-fill][data-group="1"]').click();
  await teacher.locator('[data-test-group="1"] [data-test-seat]').nth(3).waitFor();
  assert.equal(await teacher.locator('[data-test-group="1"] [data-test-seat]').count(), 4);
  assert.equal(await teacher.locator('[data-do=test-fill]').count(), 0, 'one group, filled with one click; no fill offered once full');
  await teacher.screenshot({ path: `${out}/01-teacher-filled.png`, fullPage: true });
  step('one click filled group 1 with four test students');

  const tabs = [];
  for (let i = 0; i < 4; i++) {
    const [tab] = await Promise.all([context.waitForEvent('page'), teacher.locator('[data-test-group="1"] [data-test-seat]').nth(i).click()]);
    watch(tab);
    await dismissUnexpectedReactionFilms(tab);
    await tab.waitForURL(/ensemble\.html$/);
    await tab.waitForFunction(async () => (await import('./room-client.js')).roomClient.snapshot?.phase === 'lobby');
    tabs.push(tab);
  }
  const seats = await Promise.all(tabs.map(tab => tab.evaluate(() => JSON.parse(sessionStorage.getItem('iyagi-room-v1')).token)));
  assert.equal(new Set(seats).size, 4, 'each tab holds its own seat');
  assert.equal(await teacher.evaluate(() => sessionStorage.getItem('iyagi-room-v1')), null, 'the teacher tab keeps no student seat');
  await tabs[0].screenshot({ path: `${out}/02-test-student-lobby.png` });
  step('each test seat opened in its own tab and joined the lobby');

  await teacher.locator('[data-command=start]').click();
  await tabs[0].locator('#stage-title').waitFor();
  const places = [];
  for (const tab of tabs) {
    await room(tab);
    await tab.waitForFunction(() => window.qaRoom.snapshot?.current);
    const s = await room(tab);
    places.push({ world: s.current.world, seat: s.current.seat });
  }
  const tabFor = (world, seat) => tabs[places.findIndex(p => p.world === world && p.seat === seat)];
  let turns = 0;
  for (const world of [1, 2]) {
    const watcher = tabFor(world, 0);
    let { current } = await room(watcher);
    while (current.node !== 'end') {
      assert(++turns < 120, 'turn limit');
      const page = tabFor(world, current.actor);
      await room(page);
      await page.bringToFront();
      await page.waitForFunction(revision => window.qaRoom.snapshot?.current?.revision === revision && window.qaRoom.snapshot.current.myTurn, current.revision);
      await page.locator('#act, [data-turn-phase=reading], [data-turn-phase=decision], [data-do=confirm-role]').first().waitFor();
      if (await page.locator('[data-do=confirm-role]').count()) await page.locator('[data-do=confirm-role]').click();
      await openDecision(page);
      await page.locator('[name=action]').first().check();
      if (turns === 1) await page.screenshot({ path: `${out}/03-test-student-turn.png` });
      await sendAction(page);
      await watcher.waitForFunction(revision => window.qaRoom.snapshot?.current?.revision > revision, current.revision);
      ({ current } = await room(watcher));
    }
  }
  step('every turn of both pairs played to the end from the test tabs', { turns });

  for (const tab of tabs) { await tab.bringToFront(); await openOriginal(tab); }
  for (const [index, tab] of tabs.entries()) { await tab.bringToFront(); await reflect(tab, index); }
  await tabs[3].screenshot({ path: `${out}/04-test-student-finished.png`, fullPage: true });
  step('all four test students read the original and submitted a reflection');

  await teacher.bringToFront();
  await openTeacherTask(teacher, 'monitor');
  const card = teacher.locator('.teacher-group').first();
  await card.getByText('감상 4/4명 제출').waitFor();
  assert.equal(await card.locator('[data-test-player]').count(), 4, 'the roster marks all four as test seats');
  assert.equal(await card.locator('.pair-progress').filter({ hasText: '체험 마침' }).count(), 2);
  await teacher.screenshot({ path: `${out}/05-teacher-monitor-result.png`, fullPage: true });
  step('teacher monitor shows both pairs finished and 4/4 reflections');

  await openTeacherTask(teacher, 'writing');
  await teacher.locator('[data-do=writing-load]').click();
  await teacher.getByText('테스트 학생 4', { exact: false }).first().waitFor();
  assert((await teacher.locator('#teacher-writing').textContent()).includes('테스트 감상 4'));
  const [download] = await Promise.all([teacher.waitForEvent('download'), teacher.locator('[data-do=writing-text]').click()]);
  const text = await readFile(await download.path(), 'utf8');
  assert.match(text.split('\n')[0], /^\[테스트 기록 포함\].*실제 학생 글이 아니에요/);
  const [json] = await Promise.all([teacher.waitForEvent('download'), teacher.locator('[data-do=writing-download]').click()]);
  const document = JSON.parse(await readFile(await json.path(), 'utf8'));
  assert.equal(document.includesTest, true);
  assert(document.records.length === 4 && document.records.every(r => r.test === true));
  await teacher.screenshot({ path: `${out}/06-teacher-writing.png`, fullPage: true });
  step('teacher writing view lists the test students; TXT and JSON downloads are flagged as test');

  // The same-character class (같은 인물 맡기) offers the same control and opens its seats in the main app.
  await openTeacherTask(teacher, 'home');
  await teacher.locator('[data-teacher-mode=classroom]').check();
  await teacher.locator('[data-class-view=before]').click();
  await teacher.locator('[data-class-view=create]').click();
  await teacher.locator('#teacher-groups').fill('1');
  await teacher.locator('#teacher-create button[type=submit]').click();
  await teacher.locator('.join-code').waitFor();
  await teacher.locator('[data-do=test-fill][data-group="1"]').click();
  await teacher.locator('[data-test-group="1"] [data-test-seat]').nth(3).waitFor();
  const [seatTab] = await Promise.all([context.waitForEvent('page'), teacher.locator('[data-test-group="1"] [data-test-seat]').first().click()]);
  watch(seatTab);
  await seatTab.waitForURL(/index\.html#room$/);
  await seatTab.waitForFunction(async () => (await import('./room-client.js')).roomClient.snapshot?.phase === 'lobby');
  assert.equal((await room(seatTab)).players.length, 4);
  await teacher.screenshot({ path: `${out}/07-same-role-class-filled.png`, fullPage: true });
  await seatTab.screenshot({ path: `${out}/08-same-role-test-student.png` });
  step('same-character class: one click fills group 1; a test seat opens in the main student app');

  assert.deepEqual(report.errors, []);
  report.passed = true;
} finally {
  await writeFile(`${out}/browser.json`, JSON.stringify(report, null, 2));
  await browser.close();
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
console.log(JSON.stringify({ passed: report.passed, steps: report.steps.length }));
