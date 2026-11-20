import { compareAttempts } from '../dist/attempt-comparison.js';
import { openRoomCreate } from './room-entry-journey.mjs';
import { openSoloBook, ensureSoloBook } from './book-selection-journey.mjs';
import { legacyCreation } from './legacy-browser.mjs';
import { readingLayout } from './reading-layout.mjs';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { episodes } from '../dist/episode-registry.js';
import { chooseInterpretation, showThought } from './reading-steps.mjs';
const run = process.argv[2];
if (!run) throw Error('Pass a run started by verify/scripts/launch.sh');
const state = join(process.env.TMPDIR || tmpdir(), 'iyagi-verify', run);
const origin = `http://127.0.0.1:${(await readFile(join(state, 'port'), 'utf8')).trim()}`;
const out = join((await readFile(join(state, 'out'), 'utf8')).trim(), 'role-rotation'); await mkdir(out, { recursive: true });
const proof = { run, origin, startedAt: new Date().toISOString(), steps: [], pageErrors: [], requests: [] };
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const pages = [];
async function click(p, action) { await p.locator(`[data-action="${action}"]`).first().click(); await p.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))); }
const records = p => p.evaluate(() => JSON.parse(localStorage.getItem('iyagi-attempts-v1')).attempts);
async function open() { const c = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }); const p = await c.newPage(); pages.push(p); await legacyCreation(p); p.on('pageerror', e => proof.pageErrors.push(e.message)); p.on('request', r => { if (r.method() === 'POST' && r.url().includes('/api/rooms')) proof.requests.push(r.postDataJSON()); }); return p; }
async function shot(p, name) { await p.screenshot({ path: join(out, `${name}.png`), fullPage: true }); return `${name}.png`; }
async function command(p, type, role) { const b = p.locator(`[data-command="${type}"]${role ? `[data-role="${role}"]` : ''}`); await b.waitFor(); const d = b.locator('xpath=ancestor::details[1]'); if (await d.count() && !await d.evaluate(e => e.open)) await d.locator('summary').click(); await b.click(); await p.waitForFunction(() => !document.body.innerText.includes('전하고 있어요')); }
async function enter(p, episode, code) { await p.goto(origin); await p.locator('[data-class-entry]').click();await p.locator('.class-entry-footer a[href="#group"]').click(); if (code) await click(p, 'entry-join'); else { await click(p, 'entry-create'); await openRoomCreate(p, episode.id); } await p.fill('#room-nickname', '학생'); if (code) await p.fill('#room-code', code); await p.locator('#room-entry button[type="submit"]').click(); await p.locator('.lobby-list').waitFor(); }
async function memo(p, text) { await p.getByRole('button', { name: '활동 기록·도움' }).click(); await p.getByText('내 메모', { exact: true }).click(); await p.fill('#private-memo', text); await p.keyboard.press('Escape'); }
async function finishGroup(p, text) { await chooseInterpretation(p); if (text) { await showThought(p); await p.fill('#room-reflection', text); } await click(p, 'group-finish'); await p.waitForFunction(() => JSON.parse(localStorage.getItem('iyagi-attempts-v1')).attempts.at(-1).stage === 'finish'); }
async function round(students, episode, roles, second = false) { for (const [i, scene] of episode.scenes.entries()) { const p = students[roles.indexOf(scene.actor)]; await p.locator('[name="room-choice"]').first().waitFor(); await p.locator('[name="room-choice"]').nth(second && i === 0 ? 1 : 0).check(); await command(p, 'action'); await Promise.all(students.map(s => s.waitForFunction(label => document.querySelector('.chosen-action')?.textContent === label, scene.choices[second && i === 0 ? 1 : 0].label))); const text = await Promise.all(students.map(s => s.locator('.scene-text').innerText())); assert.equal(new Set(text).size, 1); await command(students[0], 'advance'); } }
async function compare(p, previous, current, prefix) { await click(p, 'compare-record'); await p.locator('.role-transition').waitFor(); assert.match(await p.locator('.role-transition').innerText(), new RegExp(`지난번: ${previous} / 이번: ${current}`)); assert.equal(await p.locator('.attempt-columns').count(), 1); assert.equal(await p.locator('.action-role-label').count(), 2); const differences = [await p.locator('.comparison-difference').innerText()]; if (prefix.endsWith('student-1') || prefix === 'solo') await layout(p, prefix); await shot(p, `${prefix}-comparison`); while (!await p.locator('[data-action="next-comparison"]').isDisabled()) { await click(p, 'next-comparison'); differences.push(await p.locator('.comparison-difference').innerText()); } return differences; }
async function layout(p, prefix) {
  const layouts = [];
  for (const [width, height, scale] of [[360, 740, 1], [390, 844, 1], [1366, 768, 1], [390, 844, 2]]) {
    await p.setViewportSize({ width, height });
    await p.evaluate(scale => document.documentElement.style.setProperty('--read-scale', scale), scale);
    assert(await p.evaluate(() => document.querySelector('#experience').scrollWidth <= document.querySelector('#experience').clientWidth + 1));
    const readingPane = scale === 1 ? await readingLayout(p, {maxScroll:'half-page',action:'[data-action="next-comparison"]'}) : null;
    for (const action of ['next-comparison', 'read-record']) {
      const b = p.locator(`[data-action="${action}"]`); await b.scrollIntoViewIfNeeded();
      const reachable = await b.evaluate(el => { const r = el.getBoundingClientRect(); return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); });
      assert(reachable, `settings covered ${action} at ${width}/${scale}`);
    }
    layouts.push({ width, height, scale, readingPane, noHorizontalOverflow: true, comparisonControlsReachable: true });
    await shot(p, `${prefix}-layout-${width}-${scale}`);
  }
  await p.evaluate(() => document.documentElement.style.setProperty('--read-scale', 1)); await p.setViewportSize({ width: 390, height: 844 });
  proof.steps.push({ comparisonLayout: prefix, layouts });
}
async function roomFinishState(p, episode, host, done) {
  assert.equal(new URL(p.url()).hash, '#room');
  assert.equal(await p.locator('[data-action="return-room"]').count(), 0);
  const primary = p.locator('#experience .story-button.primary:visible');
  if (host && done === 4) {
    await p.locator('[data-command="restart-roles"]').waitFor();
    assert.equal(await primary.count(), 1);
    assert.equal(await primary.innerText(), '역할 바꿔 다시 하기');
  } else {
    assert.equal(await primary.count(), 0);
    const waiting = p.locator('.waiting-turn');
    await waiting.waitFor();
    assert.match(await waiting.innerText(), host ? /친구들이 마무리하면 다시 시작해요/ : /진행자가 새 이야기를 열기를 기다려요/);
    if (done < 4) assert.match(await waiting.innerText(), new RegExp(`${done} / 4`));
  }
  const screenshot = await shot(p, `${episode.id}-${host ? 'host' : 'student'}-${done === 4 ? 'all' : 'some'}-done`);
  proof.steps.push({ finishState: { episode: episode.id, host, done, route: '#room', primaryActions: host && done === 4 ? 1 : 0, noReturnRoom: true, screenshot } });
}
async function soloRound(p) { for (let i = 0; i < 4; i++) { await p.locator('.scene-reading').waitFor(); if (await p.locator('[name="choice"]').count()) { await p.locator('[name="choice"]').first().check(); await click(p, 'confirm'); } else await click(p, 'program'); await click(p, 'next'); } await chooseInterpretation(p); await click(p, 'finish'); await p.locator('[data-action="retry"]').waitFor(); }
try {
  for (const episode of episodes.filter(e => !process.env.IYAGI_ROLE_SWEEP_FROM || episodes.indexOf(e) >= episodes.findIndex(x => x.id === process.env.IYAGI_ROLE_SWEEP_FROM))) {
    console.log('Group journey:', episode.id);
    const students = [await open()]; await enter(students[0], episode);
    const session = await students[0].evaluate(() => JSON.parse(sessionStorage.getItem('iyagi-room-v1')));
    for (let i = 1; i < 4; i++) { const p = await open(); await enter(p, episode, session.code); students.push(p); }
    const roles = episode.roles.map(r => r.id);
    for (const [i, p] of students.entries()) await command(p, 'role', roles[i]);
    for (const p of students) await command(p, 'ready');
    await command(students[0], 'start'); await memo(students[0], 'phase15-private-memo');
    await round(students, episode, roles);
    for (const [i, p] of students.entries()) {
      await finishGroup(p, i === 0 ? 'phase15-private-reflection' : '');
      if (i === 0) await roomFinishState(p, episode, true, 1);
      if (i === 1) {
        // Students finish on #story; this button must really navigate to the room.
        await p.locator('[data-action="return-room"]').waitFor();
        assert.equal(new URL(p.url()).hash, '#story');
        await click(p, 'return-room');
        await p.waitForURL('**/#room');
        await roomFinishState(p, episode, false, 2);
      }
    }
    await students[0].waitForFunction(() => !!document.querySelector('[data-command="restart-roles"]'));
    await roomFinishState(students[0], episode, true, 4);
    await students[1].waitForFunction(() => !document.querySelector('.waiting-turn')?.textContent.includes('마무리'));
    await roomFinishState(students[1], episode, false, 4);
    const original = await Promise.all(students.map(async p => JSON.stringify((await records(p))[0])));
    const host = students[0]; await host.locator('[data-command="restart-roles"]').waitFor();
    // An old server must show its rejection, with no silent restart fallback.
    await host.route('**/commands', route => route.request().postDataJSON().type === 'restart-roles' ? route.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({ message: '할 수 없는 요청이에요.' }) }) : route.continue());
    await command(host, 'restart-roles'); await host.locator('.room-error').waitFor(); assert.match(await host.locator('.room-error').innerText(), /할 수 없는 요청/); await shot(host, `${episode.id}-old-server-rejection`); await host.unroute('**/commands');
    // Server commits, response is lost, then the same request is resent through the UI.
    let lost = false;
    await host.route('**/commands', async route => { if (!lost && route.request().postDataJSON().type === 'restart-roles') { lost = true; await route.fetch(); await route.abort(); } else await route.continue(); });
    await command(host, 'restart-roles'); await host.locator('[data-action="retry-room"]').waitFor(); await click(host, 'retry-room'); await host.waitForFunction(() => !sessionStorage.getItem('iyagi-room-pending-v1')); await host.unroute('**/commands');
    const response = await fetch(`${origin}/api/rooms/${session.code}`, { headers: { Authorization: `Bearer ${session.token}` } }); const rotated = (await response.json()).snapshot;
    assert.equal(rotated.rounds.length, 1); assert.equal(new Set(rotated.players.map(p => p.role)).size, 4); assert(rotated.players.every(p => !p.ready));
    assert(await host.locator('[data-command="start"]').isDisabled());
    for (const [i, p] of students.entries()) { if (await p.locator('[data-action="return-room"]').count()) await click(p, 'return-room'); await p.locator('.lobby-list').waitFor(); await p.locator('.role-transition').waitFor(); assert.match(await p.locator('.role-transition').innerText(), new RegExp(episode.roles[i].name)); await shot(p, `${episode.id}-${i === 0 ? 'host' : `student-${i}`}-just-rotated`); await command(p, 'ready'); }
    await shot(host, `${episode.id}-rotated-ready`); await command(host, 'start');
    await round(students, episode, [...roles.slice(1), roles[0]], true);
    for (const [i, p] of students.entries()) await finishGroup(p, i === 0 ? 'phase15-second-existing' : '');
    const differences = [];
    for (const [i, p] of students.entries()) { await p.reload(); const saved = await records(p); assert.equal(JSON.stringify(saved[0]), original[i]); assert.equal(saved[1].parentId, saved[0].id); differences.push(await compare(p, episode.roles[i].name, episode.roles[(i + 1) % 4].name, `${episode.id}-student-${i + 1}`)); }
    for (const [i, p] of students.entries()) { const saved = await records(p); assert.deepEqual(differences[i], compareAttempts(saved[1], saved[0]).map(row => row.difference), 'comparison must describe the actual pair, including equal responses'); }
    const beforeThought = (await records(host))[1]; assert.equal(beforeThought.reflection, 'phase15-second-existing'); await click(host, 'comparison-thought'); await shot(host, `${episode.id}-optional-thought`); assert.equal(await host.locator('#comparison-reflection').inputValue(), beforeThought.reflection); await host.locator('[name="comparison-stance"][value="확장"]').check(); await host.fill('#comparison-reflection', 'phase15-private-comparison'); await host.reload(); assert.equal(await host.locator('#comparison-reflection').inputValue(), 'phase15-private-comparison'); assert(await host.locator('[name="comparison-stance"][value="확장"]').isChecked()); await click(host, 'read-record');
    const p = students[1]; await click(p, 'comparison-thought'); await p.locator('[data-action="read-record"]').last().click(); await p.reload(); assert.equal((await records(p))[1].stance, ''); const finalResponse = await fetch(`${origin}/api/rooms/${session.code}`, { headers: { Authorization: `Bearer ${session.token}` } }); assert(!JSON.stringify(await finalResponse.json()).includes('phase15-'));
    proof.steps.push({ episode: episode.id, independentBrowsers: 4, completedRounds: 2, duplicateRotationAppliedOnce: true, readyRequired: true, personalRecordsUnchanged: true, parentLinks: true, differences, optionalThoughtReloadAndSkip: true });
    for (const p of students) await p.context().close();
  }
  console.log('Eight solo retry titles');
  const titles = { rabbit: '토끼였어요', turtle: '자라였어요', king: '용왕이었어요', minister: '대신이었어요', gildong: '길동이었어요', father: '아버지였어요', mother: '어머니였어요', brother: '형이었어요' };
  for (const episode of episodes.filter(e => !process.env.IYAGI_ROLE_SWEEP_FROM || episodes.indexOf(e) >= episodes.findIndex(x => x.id === process.env.IYAGI_ROLE_SWEEP_FROM))) {
    for (const role of episode.roles) {
      const p = await open(); await p.goto(origin); await p.locator('[data-mode="solo"]').click();
      await openSoloBook(p, episode.id); await p.locator(`[name="role"][value="${role.id}"]`).check();
      await click(p, 'start-solo'); await soloRound(p); await click(p, 'retry');
      await p.locator('.role-picker').waitFor();
      const title = await p.locator('#chapter-title').innerText();
      assert.equal(title, `지난번에는 ${titles[role.id]}`);
      const screenshot = role.id === 'gildong' ? await shot(p, 'solo-gildong-retry-title') : null;
      proof.steps.push({ retryTitle: { episode: episode.id, role: role.id, title, screenshot } });
      await p.context().close();
    }
  }
  console.log('Solo journey');
  const p = await open(); await p.goto(origin); await p.locator('[data-mode="solo"]').click(); await ensureSoloBook(p); await p.locator('.role-picker').waitFor(); await p.locator('[name="role"][value="rabbit"]').check(); await click(p, 'start-solo'); await memo(p, 'solo-original-memo'); await soloRound(p);
  const first = JSON.stringify((await records(p))[0]);
  await click(p, 'retry'); assert.equal((await records(p)).length, 1); assert.equal(await p.locator('[name="role"]:checked').inputValue(), 'turtle'); await shot(p, 'solo-other-role-picker'); await click(p, 'cancel-retry'); assert.equal((await records(p)).length, 1);
  await click(p, 'retry'); await p.locator('.chapter-nav a').first().click(); await p.locator('[data-mode="solo"]').click(); await ensureSoloBook(p); await p.locator('.role-picker').waitFor(); assert(!await p.locator('[data-action="cancel-retry"]').count());
  await p.goto(origin + '/#story'); await click(p, 'retry'); await openSoloBook(p, episodes[1].id); assert(!await p.locator('[data-action="cancel-retry"]').count()); await openSoloBook(p, episodes[0].id); assert(!await p.locator('[data-action="cancel-retry"]').count());
  await p.goto(origin + '/#story'); await click(p, 'retry'); await click(p, 'start-solo'); await soloRound(p); const saved = await records(p); assert.equal(saved[1].parentId, saved[0].id); assert.equal(JSON.stringify(saved[0]), first); await compare(p, '토끼', '자라', 'solo');
  await click(p, 'read-record'); await p.locator('.chapter-nav a').first().click(); await p.locator('[data-mode="solo"]').click(); await ensureSoloBook(p); await p.locator('.role-picker').waitFor(); await p.locator('[data-action="read-record"]').click(); await p.goto(origin + '/#story'); await click(p, 'retry'); await p.locator('[name="role"][value="turtle"]').check(); assert.equal(await p.locator('[name="role"]:checked').inputValue(), 'turtle'); assert.equal(await p.locator('[data-action="start-solo"]').innerText(), '자라가 되어 시작'); assert(await p.locator('[data-action="start-solo"]').isEnabled()); await click(p, 'start-solo'); await soloRound(p); await click(p, 'compare-record'); assert.equal(await p.locator('#chapter-title').innerText(), '두 시도를 비교해요');
  proof.steps.push({ solo: true, attemptsCreatedOnlyOnStart: true, cancelHomeWorkClearParent: true, differentRoleParent: true, sameRoleNotLabeledRotation: true, previousRecordUnchanged: true });
  assert(!JSON.stringify(proof.requests).includes('phase15-private')); assert(!JSON.stringify(proof.requests).includes('solo-original-memo')); assert.deepEqual(proof.pageErrors, []); proof.result = 'pass';
} catch (e) { proof.result = 'fail'; proof.error = e.stack; for (const [i, p] of pages.entries()) if (!p.isClosed()) await shot(p, `failure-${i}`); console.error(e); }
finally { proof.finishedAt = new Date().toISOString(); await writeFile(join(out, 'evidence.json'), JSON.stringify(proof, null, 2)); await browser.close(); console.log(`${proof.result}: ${out}`); }
process.exitCode = proof.result === 'pass' ? 0 : 1;
