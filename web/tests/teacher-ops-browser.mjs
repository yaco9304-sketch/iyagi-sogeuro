// Teacher class operations in system Chrome against a verify-skill server:
//   node web/tests/teacher-ops-browser.mjs <run>   (after .claude/skills/verify/scripts/launch.sh <run>)
// A teacher opens a same-character class (토끼전 · 자라, three groups) on classroom.html. Two real student
// contexts join group 1 through the class code; the teacher moves one to group 2, fills group 3 with test
// students, auto-arranges, starts, pauses all, resumes all, starts a stage timer, opens the next step for
// all groups, and waits for the timer to run out. Steps this check is not about (the students' first
// choice and discussion check) go through each seat's own HTTP session.
// Output: IYAGI_QA_OUTPUT, or output/verify/<run>/teacher-ops (screenshots + evidence.json).
// Chrome emulation only; no real students or devices.
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { chromium } from 'playwright-core';
import { choiceScene } from '../dist/discussion-engine.js';
import { waitForAsyncCondition } from './wait-async-condition.mjs';

const run = process.argv[2];
assert(run, 'usage: node web/tests/teacher-ops-browser.mjs <run>');
const state = join(process.env.TMPDIR || tmpdir(), 'iyagi-verify', run);
const origin = `http://127.0.0.1:${(await readFile(join(state, 'port'), 'utf8')).trim()}`;
const out = process.env.IYAGI_QA_OUTPUT || join((await readFile(join(state, 'out'), 'utf8')).trim(), 'teacher-ops');
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const proof = { run, scope: 'Chrome emulation; one teacher, two real student contexts, teacher test seats; no real students', steps: [], errors: [], shots: [] };
const step = (name, detail = {}) => { proof.steps.push({ name, ...detail }); console.log('pass ·', name); };
async function page(width, height) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' }), p = await context.newPage();
  p.setDefaultTimeout(20000);
  p.on('pageerror', e => proof.errors.push(`${p.url()} ${e.message}`));
  p.on('dialog', dialog => { proof.steps.push({ dialog: dialog.message() }); void dialog.accept(); });
  return p;
}
async function shot(p, name, sizes = [null], { focus = null } = {}) {
  for (const size of sizes) {
    if (size) await p.setViewportSize({ width: size[0], height: size[1] });
    const { width } = p.viewportSize(), file = `${name}-${width}.png`;
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert(overflow <= 0, `${name} at ${width}px scrolls sideways by ${overflow}px`);
    if (focus) await p.locator(focus).scrollIntoViewIfNeeded();
    await p.screenshot({ path: join(out, file), fullPage: !focus });
    proof.shots.push(file);
  }
}
const api = async (path, { method = 'GET', body, token } = {}) => {
  const r = await fetch(origin + path, { method, headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  const v = await r.json(); if (!r.ok) throw Object.assign(Error(v.message), { status: r.status }); return v;
};
const snap = seat => api(`/api/rooms/${seat.room}?protocol=${seat.protocol}`, { token: seat.token }).then(v => v.snapshot);
const act = async (seat, type, fields = {}) => { const v = await snap(seat); return api(`/api/rooms/${v.code}/commands`, { method: 'POST', token: seat.token, body: { protocol: seat.protocol, type, requestId: crypto.randomUUID(), version: v.version, activityVersion: v.activityVersion, instanceId: v.instanceId, contentDigest: v.contentDigest, round: v.round, beat: v.beat, configEpoch: v.configEpoch, ...fields } }); };
const seatOf = async p => { const s = await p.evaluate(() => JSON.parse(sessionStorage.getItem('iyagi-room-v1'))); return { room: s.code, token: s.token, protocol: s.protocol }; };
const teacherView = async teacher => { const s = await teacher.evaluate(() => JSON.parse(sessionStorage.getItem('iyagi-teacher-class-v1')).session); return (await api(`/api/classes/${s.code}`, { token: s.token })).snapshot; };
const studentRoom = p => p.evaluate(async () => { const c = (await import('/room-client.js')).roomClient; await c.poll(); return { code: c.snapshot?.code, group: c.snapshot?.group, phase: c.snapshot?.phase, stage: c.snapshot?.stage, saved: JSON.parse(sessionStorage.getItem('iyagi-room-v1')).code }; });
const card = (teacher, n) => teacher.locator('.class-group').nth(n - 1);
const report = teacher => teacher.locator('.class-ops-report');
const sizes = view => view.groups.map(g => g.players.length);

try {
  const teacher = await page(1440, 900);
  await teacher.goto(`${origin}/classroom.html`);
  await teacher.locator('[name=episode][value="palace-draft-v4"]').check();
  await teacher.locator('[name=role][value="turtle"]').check();
  await teacher.fill('#teacher-groups', '3');
  await teacher.locator('#teacher-create button[type=submit]').click();
  await teacher.locator('.join-code').waitFor();
  const code = (await teacher.locator('.join-code').innerText()).trim();
  step('teacher opened a same-character class with three groups', { code });

  const a = await page(1024, 768), b = await page(1024, 768);
  for (const [p, name] of [[a, '가람'], [b, '나래']]) {
    await p.goto(origin); await p.locator('[data-class-entry]').click();
    await p.fill('#class-code-input', code); await p.locator('#class-code button').click();
    await p.fill('#class-name', name); await p.selectOption('#class-group', '1'); await p.locator('#class-join button').click();
    await p.locator('.lobby-list').waitFor();
  }
  await card(teacher, 1).getByText('나래').waitFor();
  step('two students joined group 1 with the class code');

  // 1. Move one student with the select and button on the group card.
  const row = card(teacher, 1).locator('li', { hasText: '나래' });
  await row.locator('select').selectOption('2');
  await row.locator('[data-class-command=move]').click();
  await report(teacher).getByText('나래 · 1모둠 → 2모둠').waitFor();
  await card(teacher, 2).getByText('나래').waitFor();
  await b.locator('.chapter-eyebrow', { hasText: '2모둠' }).waitFor();
  const moved = await studentRoom(b);
  assert.equal(moved.group, 2); assert.equal(moved.saved, moved.code, 'the student tab now keeps the new group room');
  await shot(teacher, '01-teacher-moved', [[1440, 900], [1024, 768]]);
  await shot(b, '02-student-moved-to-group-2');
  step('teacher moved 나래 from group 1 to group 2; the student screen followed to 2모둠', moved);

  // 2. Fill group 3 with test students, then auto-arrange: 1 + 1 + 4 waiting become 3 + 3.
  await teacher.locator('[data-class-report-close]').click();
  await teacher.locator('[data-do=test-fill][data-group="3"]').click();
  await teacher.locator('[data-test-group="3"] [data-test-seat]').nth(3).waitFor();
  assert.deepEqual(sizes(await teacherView(teacher)), [1, 1, 4]);
  await teacher.locator('[data-class-command=arrange]').click();
  await report(teacher).getByText('나래 · 2모둠 → 1모둠').waitFor();
  const arranged = await teacherView(teacher);
  assert.deepEqual(sizes(arranged), [3, 0, 3]);
  await b.locator('.chapter-eyebrow', { hasText: '1모둠' }).waitFor();
  await shot(teacher, '03-teacher-arranged', [[1440, 900], [1024, 768]]);
  step('auto-arrange spread six waiting students into 3 + 3 and the moved student followed', { sizes: sizes(arranged), report: await report(teacher).innerText() });

  // 3. Fill the last seats, students mark ready, start both full groups.
  await teacher.locator('[data-class-report-close]').click();
  for (const g of [1, 3]) { await teacher.locator(`[data-do=test-fill][data-group="${g}"]`).click(); await teacher.locator(`[data-test-group="${g}"] [data-test-seat]`).nth(g === 1 ? 1 : 3).waitFor(); }
  for (const p of [a, b]) { await p.locator('[data-command=ready]').click(); await p.locator('[data-command=ready]', { hasText: '준비 취소' }).waitFor(); }
  await teacher.locator('.class-actions [data-class-command=start]', { hasText: '준비된 2모둠 시작' }).click();
  await waitForAsyncCondition(a, async () => { const c = (await import('/room-client.js')).roomClient; await c.poll(); return c.snapshot?.phase === 'playing'; });
  const started = await teacherView(teacher);
  assert.deepEqual(started.groups.map(g => g.phase), ['playing', 'lobby', 'playing']);
  step('groups 1 and 3 started with four each');

  // 4. Pause all, resume all.
  await teacher.locator('.class-actions [data-class-command=pause]').click();
  await report(teacher).getByText('3모둠 · 멈췄어요').waitFor();
  assert.match(await report(teacher).innerText(), /1모둠 · 멈췄어요[\s\S]*2모둠 · 그대로 · 아직 시작하지 않았어요/);
  await a.getByText('잠시 멈췄어요. 선생님이 다시 열어요.').first().waitFor();
  await shot(teacher, '04-teacher-paused-all', [[1440, 900], [1024, 768]]);
  await shot(a, '05-student-paused');
  step('pause all paused both playing groups and reported group 2 as not started');
  await teacher.locator('.class-actions [data-class-command=resume]').click();
  await report(teacher).getByText('3모둠 · 다시 시작했어요').waitFor();
  await a.getByText('잠시 멈췄어요. 선생님이 다시 열어요.').first().waitFor({ state: 'detached' });
  assert(!(await teacherView(teacher)).groups.some(g => g.paused));
  step('resume all resumed both groups and the student screen cleared the pause');

  // 5. Students make the first choice and finish talking; group 1 leaves 나래 still talking.
  const view = await teacherView(teacher), tests = view.test.seats, action = choiceScene('palace-draft-v4', 'turtle').choices[0].id;
  const real = [await seatOf(a), await seatOf(b)], everyone = [...real, ...tests];
  for (const s of everyone) await act(s, 'first', { action });
  for (const s of [real[0], ...tests]) await act(s, 'discussion-done');
  assert.deepEqual((await teacherView(teacher)).groups.map(g => g.stage), ['discuss', 'lobby', 'discuss']);
  step('both groups reached the discussion step; 나래 has not finished talking');

  // 6. Stage timer: teacher and student both see the remaining time.
  await teacher.locator('.class-timer-setter select').selectOption('5');
  await teacher.locator('.class-timer-setter [data-class-command=timer]').click();
  await teacher.locator('[data-class-timer=running]').waitFor();
  await a.locator('.class-timer-chip[data-class-timer=running]').waitFor();
  const chip = await a.locator('.class-timer-chip').innerText();
  assert.match(chip, /남은 시간 [45]:\d\d/);
  assert.match(await teacher.locator('[data-class-timer=running]').innerText(), /이번 단계 남은 시간 [45]:\d\d/);
  await shot(teacher, '06-teacher-timer', [[1440, 900], [1024, 768]]);
  await shot(a, '07-student-timer');
  step('a five-minute timer shows on the teacher and student screens', { chip });

  // 7. Open the next step for all groups: group 3 opens, group 1 waits, group 2 has not started.
  const advance = teacher.locator('.class-actions [data-class-command=advance]');
  assert.match(await advance.innerText(), /3모둠/);
  await advance.click();
  await report(teacher).getByText('3모둠 · 열었어요 → 다시 선택').waitFor();
  const text = await report(teacher).innerText();
  assert.match(text, /1모둠 · 그대로 · 1명이 아직 토의 중이에요/); assert.match(text, /2모둠 · 그대로 · 아직 시작하지 않았어요/);
  assert.deepEqual((await teacherView(teacher)).groups.map(g => g.stage), ['discuss', 'lobby', 'final']);
  await a.locator('.class-timer-chip').waitFor({ state: 'detached' });
  assert.equal((await teacherView(teacher)).deadline, undefined, 'an opened step ends the timer');
  await shot(teacher, '08-teacher-advanced-all', [[1440, 900], [1024, 768]]);
  step('advance all opened group 3 and reported why groups 1 and 2 stayed', { report: text });

  // 8. Time up: nothing is forced; the teacher gets a prompt and the student a note.
  await teacher.locator('[data-class-report-close]').click();
  // The screen offers 3 minutes and up; the API's one-minute minimum keeps this wait short.
  const session = await teacher.evaluate(() => JSON.parse(sessionStorage.getItem('iyagi-teacher-class-v1')).session);
  await api(`/api/classes/${session.code}/commands`, { method: 'POST', token: session.token, body: { type: 'timer', minutes: 1, requestId: crypto.randomUUID() } });
  await teacher.locator('[data-class-timer=running]').waitFor();
  const deadline = (await teacherView(teacher)).deadline;
  await teacher.locator('[data-class-timer=over]').waitFor({ timeout: 75000 });
  await a.locator('.class-timer-chip.is-over').waitFor({ timeout: 10000 });
  const after = await teacherView(teacher);
  assert.deepEqual(after.groups.map(g => [g.stage, g.paused]), [['discuss', false], ['lobby', false], ['final', false]], 'time up changes no group');
  assert.match(await teacher.locator('[data-class-timer=over]').innerText(), /정한 시간이 지났어요/);
  await shot(teacher, '09-teacher-time-up', [[1440, 900], [1024, 768]]);
  await shot(a, '10-student-time-up');
  step('when time ran out the teacher got a prompt, the student a note, and no group moved', { firstDeadline: deadline });

  // 9. Pre-assigned list: the teacher lists 다온 for group 2; 다온 joins without picking a group.
  await teacher.locator('.class-timer [data-class-command=timer][data-minutes="0"]').click();
  await teacher.locator('[data-class-timer]').waitFor({ state: 'detached' });
  await teacher.locator('.class-section-links [data-class-view=home]').click();
  await teacher.locator('.teacher-task-menu [data-class-view=before]').click();
  await teacher.locator('[data-class-view=prepare]').click();
  await teacher.locator('[data-class-assignments] > summary').click();
  await teacher.locator('[data-assignment-group="2"]').fill('다온, 7');
  await teacher.locator('[data-class-assignments] [data-class-command=assign]').click();
  await report(teacher).getByText('명단을 저장했어요').waitFor();
  assert.deepEqual((await teacherView(teacher)).assignments, [[], ['다온', '7'], []]);
  await shot(teacher, '11-teacher-assignments', [[1440, 900], [1024, 768]], { focus: '[data-class-assignments]' });
  const c = await page(1024, 768);
  await c.goto(origin); await c.locator('[data-class-entry]').click();
  await c.fill('#class-code-input', code); await c.locator('#class-code button').click();
  assert.equal(await c.locator('#class-group option').first().innerText(), '선생님이 정한 모둠');
  await c.fill('#class-name', '다온'); await c.locator('#class-join button').click();
  await c.locator('.chapter-eyebrow', { hasText: '2모둠' }).waitFor();
  await shot(c, '12-student-listed-group');
  assert.deepEqual((await teacherView(teacher)).groups[1].players.map(p => p.nickname), ['다온']);
  step('a listed student joined without choosing and landed in the listed group');

  assert.deepEqual(proof.errors, []);
  proof.passed = true;
} finally {
  await writeFile(join(out, 'evidence.json'), JSON.stringify(proof, null, 2));
  await browser.close();
}
console.log(JSON.stringify({ passed: proof.passed, steps: proof.steps.length, out }));
