// Teacher-only choice panel, end to end against a verify-skill server: node web/tests/class-insight-browser.mjs <run>
// A teacher opens a class in system Chrome and fills groups with test seats. The test seats then act through the
// same room API a student tab calls. The teacher panel must follow by polling alone (no reload). Student snapshots
// and a student tab must not carry the panel.
// Output: IYAGI_QA_OUTPUT, or output/verify/<run>/class-insight. Chrome emulation only; no real students or devices.
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { randomUUID } from 'node:crypto';
import { chromium } from 'playwright-core';
import { openTeacherTask } from './teacher-navigation.mjs';
import { ensembleWork } from '../dist/ensemble-content.js';

const run = process.argv[2];
assert(run, 'usage: node web/tests/class-insight-browser.mjs <run>');
const state = join(process.env.TMPDIR || tmpdir(), 'iyagi-verify', run);
const origin = `http://127.0.0.1:${(await readFile(join(state, 'port'), 'utf8')).trim()}`;
const out = process.env.IYAGI_QA_OUTPUT || join((await readFile(join(state, 'out'), 'utf8')).trim(), 'class-insight');
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const report = { run, scope: 'Chrome emulation, one teacher browser; test seats act through the room API a student tab uses; no real students or devices', steps: [], errors: [] };
const step = (name, detail = {}) => { report.steps.push({ name, ...detail }); console.log(name); };
const watch = page => {
  page.setDefaultTimeout(15000);
  page.on('pageerror', error => report.errors.push(`${page.url()} ${error.message}`));
  page.on('response', response => { if (response.status() >= 400 && !response.url().includes('/api/')) report.errors.push(`${response.status()} ${response.url()}`); });
};

async function api(path, token, body) {
  const response = await fetch(origin + path, { method: body ? 'POST' : 'GET', headers: { Authorization: `Bearer ${token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  const json = await response.json();
  if (!response.ok) throw Error(`${path} ${response.status} ${json.error || JSON.stringify(json)}`);
  return json;
}
const classSnapshot = async (code, token) => (await api(`/api/classes/${code}`, token)).snapshot;
const seatView = async seat => (await api(`/api/rooms/${seat.room}?protocol=${seat.protocol}`, seat.token)).snapshot;
async function seatSend(seat, type, fields = {}) {
  const s = await seatView(seat);
  return (await api(`/api/rooms/${seat.room}/commands`, seat.token, { type, requestId: randomUUID(), protocol: seat.protocol, activityVersion: s.activityVersion, instanceId: s.instanceId, contentDigest: s.contentDigest, version: s.version, round: s.round, beat: s.beat, configEpoch: s.configEpoch, ...fields })).snapshot;
}
// Plays `turns` turns of one ensemble pair (or to its end), each actor taking `pick` of the offered choices.
async function playPair(seats, pick, turns = Infinity) {
  for (let n = 0; n < Math.min(turns, 80); n++) {
    const views = await Promise.all(seats.map(seatView));
    const i = views.findIndex(v => v.current.myTurn);
    if (i < 0) return;
    await seatSend(seats[i], 'ensemble-action', { action: pick(views[i].current.choices).id, ensembleRevision: views[i].current.revision });
  }
}
async function assertStudentsBlind(seats) {
  for (const seat of seats) {
    const text = JSON.stringify(await seatView(seat));
    assert(!text.includes('"insight"') && !text.includes('"students"') && !text.includes('"endings"'), `${seat.nickname} snapshot carries no teacher panel`);
  }
}
async function shoot(page, name) {
  const panel = page.locator('[data-class-insight]');
  for (const [width, height] of [[1440, 900], [1024, 768]]) {
    await page.setViewportSize({ width, height });
    await panel.scrollIntoViewIfNeeded();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert(overflow <= 0, `no horizontal page scroll at ${width}px (${overflow})`);
    await page.screenshot({ path: `${out}/${name}-${width}.png`, fullPage: true });
    await panel.screenshot({ path: `${out}/${name}-panel-${width}.png` });
  }
  await page.setViewportSize({ width: 1440, height: 900 });
}
const panelText = page => page.locator('[data-class-insight]').innerText();
// Every task name in the menu below the panel stays on one line at laptop width.
async function assertTaskNamesOneLine(page) {
  await page.setViewportSize({ width: 1024, height: 768 });
  const lines = await page.locator('.teacher-task strong').evaluateAll(es => es.map(e => [e.textContent, Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight))]));
  assert(lines.length > 0, 'the task menu is on screen');
  for (const [name, count] of lines) assert.equal(count, 1, `"${name}" fits on one line`);
}

try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const teacher = await context.newPage();
  watch(teacher);

  // 1. Ensemble v5 (토끼전), two groups of test seats.
  await teacher.goto(`${origin}/teacher.html`);
  await openTeacherTask(teacher, 'create');
  await teacher.locator('select[name=episode]').selectOption('palace-draft-v4');
  await teacher.locator('#dashboard-groups').fill('2');
  await teacher.locator('#create button').click();
  await teacher.locator('.code').waitFor();
  const code = (await teacher.locator('.code').innerText()).trim();
  for (const group of [1, 2]) {
    await teacher.locator(`[data-do=test-fill][data-group="${group}"]`).click();
    await teacher.locator(`[data-test-group="${group}"] [data-test-seat]`).nth(3).waitFor();
  }
  const { token } = await teacher.evaluate(() => JSON.parse(sessionStorage.getItem('iyagi-ensemble-teacher-v1')));
  await teacher.locator('[data-command=start]').click();
  await openTeacherTask(teacher, 'during');
  await teacher.locator('[data-insight-group="2"] [data-insight-pair="2"]').waitFor();
  const work = ensembleWork('palace-draft-v4', 'ensemble-v5');
  for (const meter of work.meters) assert.equal(await teacher.locator(`[data-insight-group="1"] [data-insight-pair="1"] [aria-label="${meter.label} ${meter.start}"]`).count(), 1, `${meter.label} starts at ${meter.start}`);
  step('ensemble class: the panel opens with both groups, both pairs, meters at their start', { code });

  const seats = (await classSnapshot(code, token)).test.seats;
  const views = await Promise.all(seats.map(seatView));
  const pair = (group, world) => seats.filter((s, i) => s.group === group && views[i].current.world === world);
  await playPair(pair(1, 1), choices => choices[0]);
  await playPair(pair(1, 2), choices => choices.at(-1));
  await playPair(pair(2, 1), choices => choices[0], 2);
  // No reload: the teacher view polls.
  await teacher.waitForFunction(() => [...document.querySelectorAll('[data-insight-group="1"] [data-insight-ending]')].every(e => e.textContent.startsWith('결말')));
  await teacher.waitForFunction(() => document.querySelector('[data-insight-group="2"] [data-insight-pair="1"] summary')?.textContent.includes('2개'));
  for (const world of [1, 2]) {
    const seen = (await seatView(pair(1, world)[0])).current;
    const card = teacher.locator(`[data-insight-group="1"] [data-insight-pair="${world}"]`);
    assert.equal(await card.locator('[data-insight-ending]').innerText(), `결말 · ${seen.ending.title}`, `pair ${world} shows the ending its students read`);
    for (const meter of seen.board.meters) assert.equal(await card.locator(`[aria-label="${meter.label} ${meter.value}"]`).count(), 1, `pair ${world} ${meter.label} = ${meter.value}`);
  }
  const midway = (await seatView(pair(2, 1)[0])).current;
  assert((await teacher.locator('[data-insight-group="2"] [data-insight-pair="1"] [data-insight-ending]').innerText()).startsWith('지금 · '));
  for (const meter of midway.board.meters) assert.equal(await teacher.locator(`[data-insight-group="2"] [data-insight-pair="1"] [aria-label="${meter.label} ${meter.value}"]`).count(), 1);
  const classText = await teacher.locator('[data-insight-class]').innerText();
  assert.match(classText, /체험을 마친 쌍 2\/4/);
  step('after test seats played, the panel followed by polling: endings and meters match each pair’s own screen', { endings: [1, 2].map(w => teacher.locator(`[data-insight-group="1"] [data-insight-pair="${w}"] [data-insight-ending]`)).length });
  const details = teacher.locator('[data-insight-group="1"] [data-insight-pair="1"] details');
  assert.equal(await details.evaluate(e => e.open), false, 'per-student actions start folded');
  await shoot(teacher, '01-ensemble');
  await assertTaskNamesOneLine(teacher);
  await details.locator('summary').click();
  await details.locator('li').first().waitFor();
  await details.screenshot({ path: `${out}/02-ensemble-steps-open.png` });
  await details.locator('summary').click();
  await assertStudentsBlind(seats);
  step('screenshots at 1440x900 and 1024x768; per-pair actions open on request; no student snapshot carries the panel');

  // A test seat's own tab shows no panel.
  await openTeacherTask(teacher, 'prepare');
  const [seatTab] = await Promise.all([context.waitForEvent('page'), teacher.locator('[data-test-group="1"] [data-test-seat]').first().click()]);
  watch(seatTab);
  await seatTab.waitForURL(/ensemble\.html$/);
  await seatTab.waitForFunction(async () => Boolean((await import('./room-client.js')).roomClient.snapshot?.current));
  await seatTab.waitForTimeout(1600);
  assert.equal(await seatTab.locator('[data-class-insight], .class-insight').count(), 0, 'a student tab never renders the panel');
  await seatTab.screenshot({ path: `${out}/03-student-tab.png` });
  await seatTab.close();
  step('a test seat tab renders no teacher panel');

  // 2. Same-character dialogue class, two groups: 2–2 split, then one student changes.
  await openTeacherTask(teacher, 'home');
  await teacher.locator('[data-teacher-mode=classroom]').check();
  await teacher.locator('[data-class-view=before]').click();
  await teacher.locator('[data-class-view=create]').click();
  await teacher.locator('#teacher-groups').fill('2');
  await teacher.locator('#teacher-create button[type=submit]').click();
  await teacher.locator('.join-code').waitFor();
  for (const group of [1, 2]) {
    await teacher.locator(`[data-do=test-fill][data-group="${group}"]`).click();
    await teacher.locator(`[data-test-group="${group}"] [data-test-seat]`).nth(3).waitFor();
  }
  const session = await teacher.evaluate(() => JSON.parse(sessionStorage.getItem('iyagi-teacher-class-v1')).session);
  await teacher.locator('[data-class-command=start]:not([disabled])').first().click();
  await teacher.waitForFunction(() => !document.querySelector('[data-class-command=start]:not([disabled])'));
  const classSeats = (await classSnapshot(session.code, session.token)).test.seats;
  for (let n = 0; n < 6 && await teacher.locator('[data-teacher-back], [data-class-back]').count(); n++) await teacher.locator('[data-teacher-back], [data-class-back]').first().click();
  if (!await teacher.locator('[data-class-view=during]').count()) await teacher.locator('[data-class-view=home]').first().click();
  await teacher.locator('[data-class-view=during]').click();
  await teacher.locator('.live-group-list').waitFor();
  const group1 = classSeats.filter(s => s.group === 1), group2 = classSeats.filter(s => s.group === 2);
  const starts = (await seatView(group1[0])).current.actionIds;
  assert(starts.length >= 2, 'the dialogue offers at least two first choices');
  for (const [i, seat] of group1.entries()) await seatSend(seat, 'first', { action: starts[i % 2] });
  await seatSend(group2[0], 'first', { action: starts[0] });
  await teacher.waitForFunction(() => document.querySelector('[data-insight-group="1"] [data-insight-cue]')?.textContent.includes('2·2로 나뉨'));
  assert.equal(await teacher.locator('[data-insight-group="2"] [data-insight-cue]').innerText(), '처음 선택 1/4명');
  step('dialogue class: group 1 shows a 2·2 split, group 2 shows 1/4 still choosing, by polling');
  await shoot(teacher, '04-dialogue-first');

  for (const seat of group1) await seatSend(seat, 'discussion-done');
  for (const [i, seat] of group1.entries()) await seatSend(seat, 'final', { action: i === 3 ? starts[0] : starts[i % 2] });
  await teacher.waitForFunction(() => document.querySelector('[data-insight-group="1"] [data-insight-cue]')?.textContent.includes('1명 생각 바꿈'));
  const cue = await teacher.locator('[data-insight-group="1"] [data-insight-cue]').innerText();
  assert.match(cue, /^다시 고른 선택 3·1로 나뉨 · 1명 생각 바꿈$/);
  const students = teacher.locator('[data-insight-group="1"] details');
  assert.equal(await students.evaluate(e => e.open), false, 'per-student choices start folded');
  await students.locator('summary').click();
  assert.equal(await students.locator('li').count(), 4);
  assert.match(await students.locator('li').nth(3).innerText(), /테스트 학생 4 \(테스트\) .+ → .+/);
  await students.screenshot({ path: `${out}/05-dialogue-students-open.png` });
  await students.locator('summary').click();
  assert.match(await panelText(teacher), /생각을 바꿨어요/);
  await shoot(teacher, '06-dialogue-final');
  await assertStudentsBlind(classSeats);
  step('after talking: 3·1, one student changed; nickname and choice open only on request; student snapshots stay clean', { cue });

  // Laptop height: each card already says how its group chose, before any scrolling, and jumps to that table.
  await teacher.setViewportSize({ width: 1024, height: 768 });
  await teacher.evaluate(() => scrollTo(0, 0));
  const cardCue = teacher.locator('[data-live-insight="1"]');
  assert.match(await cardCue.innerText(), /^다시 고른 선택 3·1로 나뉨 · 1명 생각 바꿈/);
  const cueBox = await cardCue.boundingBox();
  assert(cueBox && cueBox.y + cueBox.height <= 768, `group 1 cue sits above the fold at 1024×768 (bottom ${cueBox && cueBox.y + cueBox.height})`);
  await teacher.screenshot({ path: `${out}/07-card-cue-1024.png` });
  await cardCue.click();
  await teacher.waitForFunction(() => document.activeElement?.matches('[data-insight-group="1"]'));
  const tableBox = await teacher.locator('[data-insight-group="1"]').boundingBox();
  assert(tableBox && tableBox.y >= 0 && tableBox.y < 768, `the cue brings group 1's table into view (top ${tableBox && tableBox.y})`);
  await assertTaskNamesOneLine(teacher);
  step('1024×768: card cue above the fold, jump focuses that group\'s table, task names on one line');

  // One group's detail screen carries that group's choices, without the class totals.
  await teacher.evaluate(() => scrollTo(0, 0));
  await teacher.locator('[data-live-group="1"]').click();
  await teacher.locator('#class-view-title', { hasText: '1모둠' }).waitFor();
  const scoped = teacher.locator('[data-class-insight]');
  await scoped.waitFor();
  assert.equal(await scoped.locator('h2').innerText(), '1모둠 선택');
  assert.equal(await scoped.locator('[data-insight-class]').count(), 0, 'no class totals on one group\'s screen');
  assert.deepEqual(await scoped.locator('[data-insight-group]').evaluateAll(es => es.map(e => e.dataset.insightGroup)), ['1']);
  assert.match(await scoped.locator('[data-insight-cue]').innerText(), /3·1로 나뉨/);
  await teacher.screenshot({ path: `${out}/08-group-detail-1024.png`, fullPage: true });
  step('group 1 detail: its own choice table, no class totals, no other group');

  assert.deepEqual(report.errors, []);
  report.passed = true;
} finally {
  await writeFile(`${out}/browser.json`, JSON.stringify(report, null, 2));
  await browser.close();
}
console.log(JSON.stringify({ passed: report.passed, steps: report.steps.length, out }));
