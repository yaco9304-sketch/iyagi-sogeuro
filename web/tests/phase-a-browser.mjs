import { waitForAsyncCondition } from './wait-async-condition.mjs';
// Phase A browser check (2026-11-07): failed deletes on the record page, the solo done screens
// (character and tokki) and the classroom closed screen; a teacher who lost the tab takes the class
// back on a new device; the shared-device text. Memory RoomStore on port 0, separate Chrome contexts.
import assert from 'node:assert/strict';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { chromium } from 'playwright-core';
import { RoomStore } from '../server/room-store.js';
import { createServer } from '../server.js';
import { ExperienceRecords, experienceStorageKey } from '../dist/experience-records.js';
import { CharacterExperience } from '../dist/character-experience.js';
import { speakAsCharacter } from '../dist/character-experience-engine.js';
import { TokkiExperience } from '../dist/tokki-experience.js';
import { createExperience, enterCourt, applyAction } from '../dist/tokki-experience-engine.js';
import { classroomRecordKey } from '../dist/classroom-dialogue.js';

const out = process.env.IYAGI_QA_OUTPUT; assert(out, 'IYAGI_QA_OUTPUT is required');
await mkdir(out, { recursive: true });
let now = Date.now();
const store = new RoomStore({ clock: () => now }), server = createServer({ store });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const errors = [], checks = [], captures = [], requests = [], studentBodies = [];
// Writes to the keys in window.__failKeys throw, as a full or blocked storage would.
const faults = () => { const set = Storage.prototype.setItem; Storage.prototype.setItem = function (key, value) { if ((window.__failKeys || []).includes(key)) throw new DOMException('blocked', 'QuotaExceededError'); return set.call(this, key, value); }; };
async function page({ width = 1366, height = 900, student = false } = {}) {
  const c = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce', acceptDownloads: true }), p = await c.newPage();
  p.setDefaultTimeout(15000); await c.addInitScript(faults);
  p.on('pageerror', e => errors.push(e.message)); p.on('dialog', d => d.accept());
  p.on('request', r => { if (r.url().includes('/api/')) requests.push({ url: r.url(), method: r.method(), body: r.postData() || '' }); });
  if (student) p.on('response', async r => { if (r.url().includes('/api/')) studentBodies.push(await r.text().catch(() => '')); });
  return p;
}
async function shot(p, name) {
  const path = `${out}/${name}.png`; await p.screenshot({ path, fullPage: true });
  captures.push({ file: `${name}.png`, tool: 'playwright-core chromium (system Google Chrome, headless)', target: p.url().replace(origin, '<origin>'), sha256: createHash('sha256').update(await readFile(path)).digest('hex') });
}
const fail = (p, keys) => p.evaluate(k => { window.__failKeys = k; }, keys);
const stored = (p, key) => p.evaluate(k => JSON.parse(localStorage.getItem(k) || '{"records":[]}').records.map(r => r.id), key);
class Memory { constructor() { this.map = new Map(); } getItem(k) { return this.map.get(k) ?? null; } setItem(k, v) { this.map.set(k, String(v)); } removeItem(k) { this.map.delete(k); } }
// Records made by the real engines, put on the device as a past visit would have left them.
function seededRecords() {
  const m = new Memory(), store = new ExperienceRecords(m);
  const done = new CharacterExperience(store); done.configure('honggildong-v3');
  done.attempt = ['g-name', 'g-why', 'g-quiet'].reduce((a, id) => speakAsCharacter(done.work, a, id), done.attempt); done.page = 'finish'; done.responses = { [done.passage(0).id]: '길동_완료_내생각' }; done.persist();
  const prince = new CharacterExperience(store); prince.configure('happy-prince-v1');
  prince.attempt = speakAsCharacter(prince.work, prince.attempt, 'p-time'); prince.page = 'play'; prince.persist();
  const tokki = new TokkiExperience(store);
  let a = enterCourt(applyAction(createExperience(), 'protest')); for (const id of ['claim', 'clarify', 'search']) a = applyAction(a, id, a.state.revision);
  tokki.attempt = a; tokki.page = 'finish'; tokki.topic = 'claim'; tokki.responses = { claim: '토끼_내생각' }; tokki.persist();
  return { raw: m.getItem(experienceStorageKey), gildong: done.attempt.id, prince: prince.attempt.id, tokki: a.id };
}

try {
  // R1 solo: record page, character done screen, tokki done screen.
  {
    const seed = seededRecords(), p = await page();
    await p.goto(origin + '/'); await p.evaluate(([k, v]) => localStorage.setItem(k, v), [experienceStorageKey, seed.raw]);
    await p.goto(`${origin}/#experience-record:${seed.prince}`); await p.reload();
    await p.locator('article.experience-record').waitFor();
    assert.match(await p.locator('[data-shared-device-note]').innerText(), /창을 닫아도 이 기록은 지워지지 않아요/);
    await p.locator('[data-record-action=delete-ask]').click(); await fail(p, [experienceStorageKey]);
    await p.locator('[data-record-confirm] [data-record-action=delete-confirm]').click();
    await p.locator('[data-record-delete-failed]').waitFor();
    assert.equal(await p.locator('[data-record-deleted]').count(), 0); assert(p.url().includes('#experience-record:'), 'stays on the record');
    await shot(p, 'r1-record-delete-failed');
    await p.reload(); await p.locator('article.experience-record').waitFor(); assert((await stored(p, experienceStorageKey)).includes(seed.prince), 'still on the device after reload');
    await p.locator('[data-record-action=delete-ask]').click(); await fail(p, [experienceStorageKey]); await p.locator('[data-record-action=delete-confirm]').click(); await p.locator('[data-record-delete-failed]').waitFor();
    await fail(p, []); await p.locator('[data-record-delete-failed] [data-record-action=delete-confirm]').click();
    await p.locator('[data-record-deleted]').waitFor(); assert(p.url().endsWith('#records'));
    await shot(p, 'r1-record-delete-retry-ok');
    await p.reload(); const left = await stored(p, experienceStorageKey);
    assert(!left.includes(seed.prince) && left.includes(seed.gildong) && left.includes(seed.tokki), 'only the chosen record went');
    checks.push({ check: 'R1 record page: failure keeps record and offers retry; retry deletes only that record', result: 'pass' });

    // Character done screen, reached through resume → 활동 마치기.
    await p.goto(`${origin}/#character-experience:honggildong-v3`); await p.reload();
    await p.locator('[data-record-action=resume]').click(); await p.locator('[data-record-action=finish-activity]').click();
    await p.locator('[data-character-page=done]').waitFor();
    assert.match(await p.locator('[data-shared-device-note]').innerText(), /창을 닫아도/);
    await p.locator('[data-record-action=delete-ask]').click(); await fail(p, [experienceStorageKey]); await p.locator('[data-record-action=delete-confirm]').click();
    await p.locator('[data-record-delete-failed]').waitFor(); assert.equal(await p.locator('[data-record-deleted]').count(), 0);
    await shot(p, 'r1-character-done-delete-failed');
    const download = p.waitForEvent('download'); await p.locator('.experience-done [data-record-action=download-text]').first().click();
    assert((await readFile(await (await download).path(), 'utf8')).includes('길동_완료_내생각'), 'export still works after a failed delete');
    await fail(p, []); await p.locator('[data-record-delete-failed] [data-record-action=delete-confirm]').click(); await p.locator('[data-record-deleted]').waitFor();
    assert(!(await stored(p, experienceStorageKey)).includes(seed.gildong));
    checks.push({ check: 'R1 character done screen: failure, export, retry', result: 'pass' });

    // Tokki resumes from its record page.
    await p.goto(`${origin}/#experience-record:${seed.tokki}`); await p.reload();
    await p.locator('article.experience-record [data-record-action=resume]').click(); await p.locator('[data-record-action=finish-activity]').click();
    await p.locator('[data-record-action=delete-ask]').click(); await fail(p, [experienceStorageKey]); await p.locator('[data-record-action=delete-confirm]').click();
    await p.locator('[data-record-delete-failed]').waitFor(); assert.equal(await p.locator('[data-record-deleted]').count(), 0);
    await shot(p, 'r1-tokki-done-delete-failed');
    await p.reload(); assert((await stored(p, experienceStorageKey)).includes(seed.tokki));
    await p.goto(`${origin}/#experience-record:${seed.tokki}`); await p.locator('[data-record-action=delete-ask]').click(); await p.locator('[data-record-action=delete-confirm]').click(); await p.locator('[data-record-deleted]').waitFor();
    assert.deepEqual(await stored(p, experienceStorageKey), []);
    checks.push({ check: 'R1 tokki done screen: failure, reload shows it, delete after', result: 'pass' });
    await p.context().close();
  }

  // R2 + R3 classroom.
  {
    const teacherA = await page();
    await teacherA.goto(origin + '/classroom.html');
    await teacherA.locator('[name=episode][value="honggildong-v3"]').check(); await teacherA.locator('[name=role][value="gildong"]').check(); await teacherA.fill('#teacher-groups', '2');
    await teacherA.locator('#teacher-create button[type=submit]').click(); await teacherA.locator('.join-code').waitFor();
    const code = (await teacherA.locator('.join-code').innerText()).trim();
    assert.equal(await teacherA.locator('#teacher-key').evaluate(d => d.open), false, 'the key starts folded');
    const key = (await teacherA.locator('[data-teacher-key]').textContent()).trim();
    assert.match(key, /^[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}$/);
    const guide = await teacherA.locator('.class-groups + p.small').innerText();
    assert(!guide.includes('탭을 닫거나') && guide.includes('탭을 닫아도 학생 글은 그 기기에 남습니다'));
    await shot(teacherA, 'r2-teacher-open-key-folded');

    const students = [];
    for (let i = 0; i < 4; i++) {
      const p = await page({ width: 390, height: 844, student: true }); students.push(p);
      await p.goto(origin); await p.locator('[data-class-entry]').click(); await p.fill('#class-code-input', code); await p.locator('#class-code button').click(); await p.fill('#class-name', '학생' + i); await p.selectOption('#class-group', '1'); await p.locator('#class-join button').click();
      await p.locator('[data-dialogue=ready]').click(); await p.waitForFunction(() => document.querySelector('[data-dialogue=ready]')?.textContent.includes('취소'));
    }
    // Group 2 joins over HTTP (four synthetic participants).
    const g2 = [];
    for (let i = 0; i < 4; i++) {
      const r = await (await fetch(`${origin}/api/classes/${code}/join`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ group: 2, nickname: '둘째' + i, requestId: crypto.randomUUID(), protocol: 7 }) })).json();
      g2.push(r);
    }
    const g2cmd = async (i, type, fields = {}) => { const s = (await (await fetch(`${origin}/api/rooms/${g2[i].snapshot.code}?protocol=7`, { headers: { Authorization: `Bearer ${g2[i].token}` } })).json()).snapshot; return fetch(`${origin}/api/rooms/${s.code}/commands`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${g2[i].token}` }, body: JSON.stringify({ type, protocol: 7, activityVersion: s.activityVersion, instanceId: s.instanceId, contentDigest: s.contentDigest, requestId: crypto.randomUUID(), round: s.round, beat: s.beat, configEpoch: s.configEpoch, version: s.version, ...fields }) }); };
    for (let i = 0; i < 4; i++) assert.equal((await g2cmd(i, 'ready', { ready: true })).status, 200);
    await teacherA.waitForFunction(() => /준비된 2모둠/.test(document.querySelector('[data-class-command=start]')?.textContent || ''));
    // Start group 1 only: group 2 stays in the lobby until the recovered teacher starts it.
    store.seen.clear(); for (const s of students) await s.evaluate(async () => (await import('/room-client.js')).roomClient.poll());
    await teacherA.waitForFunction(() => /준비된 1모둠/.test(document.querySelector('[data-class-command=start]')?.textContent || ''));
    await teacherA.locator('[data-class-command=start]').click();
    for (const [i, p] of students.entries()) {
      await p.locator('[data-character=begin]').click();
      await p.locator(`[name=character-action][value="${i % 2 ? 'g-hard' : 'g-name'}"]`).check(); await p.locator('[data-character=commit]').click();
    }
    await students[0].locator('[data-dialogue=discussion-done]').waitFor();
    const beforeLoss = students.map(() => null);
    for (const p of students) await waitForAsyncCondition(p, async () => { const c = (await import('/room-client.js')).roomClient; await c.poll(); return c.snapshot?.stage === 'discuss'; }, null, { polling: 300 });
    for (const [i, p] of students.entries()) beforeLoss[i] = await p.evaluate(async () => { const s = (await import('/room-client.js')).roomClient.snapshot; return { stage: s.stage, first: s.current.first, instance: s.instanceId }; });
    // The teacher tab and its browser are lost.
    await teacherA.context().close();
    const lostTab = await page(); await lostTab.goto(origin + '/classroom.html');
    await lostTab.locator('#teacher-create').waitFor(); await lostTab.locator('#reclaim-open').waitFor();
    await lostTab.context().close();

    // A new device: wrong key first, then the right one typed in lower case with spaces.
    const teacherB = await page({ width: 820, height: 1180 });
    await teacherB.goto(origin + '/classroom.html'); await teacherB.locator('#reclaim-open').click();
    await teacherB.fill('#reclaim-code', code); await teacherB.fill('#reclaim-key', 'ZZZZ-ZZZZ-ZZZZ'); await teacherB.locator('#teacher-reclaim-form button[type=submit]').click();
    await teacherB.locator('.problem[role=alert]').waitFor(); assert.match(await teacherB.locator('.problem').innerText(), /교사 복구 열쇠를 확인/);
    await shot(teacherB, 'r2-reclaim-wrong-key');
        await teacherB.fill('#reclaim-code', code); await teacherB.fill('#reclaim-key', key.toLowerCase().replace(/-/g, ' '));
    await teacherB.locator('#teacher-reclaim-form button[type=submit]').click(); await teacherB.locator('.join-code').waitFor();
    assert.match(await teacherB.locator('.class-group').first().innerText(), /함께 이야기/);
    await shot(teacherB, 'r2-reclaimed-new-device');
    for (const [i, p] of students.entries()) {
      await p.evaluate(async () => (await import('/room-client.js')).roomClient.poll());
      const s = await p.evaluate(async () => { const s = (await import('/room-client.js')).roomClient.snapshot; return { stage: s.stage, first: s.current.first, instance: s.instanceId }; });
      assert.deepEqual(s, beforeLoss[i], 'student state kept through the teacher change');
    }
    // Pause and resume group 1.
    await teacherB.locator('[data-class-command=pause][data-group="1"]').click();
    await waitForAsyncCondition(students[0], async () => (await import('/room-client.js')).roomClient.snapshot?.paused === true, null, { polling: 300 });
    await teacherB.locator('[data-class-command=resume][data-group="1"]').click();
    await waitForAsyncCondition(students[0], async () => (await import('/room-client.js')).roomClient.snapshot?.paused === false, null, { polling: 300 });
    // Start the other group.
    for (let i = 0; i < 4; i++) await fetch(`${origin}/api/rooms/${g2[i].snapshot.code}?protocol=7`, { headers: { Authorization: `Bearer ${g2[i].token}` } });
    await teacherB.waitForFunction(() => !document.querySelector('[data-class-command=start]')?.disabled);
    await teacherB.locator('[data-class-command=start]').click();
    await teacherB.waitForFunction(() => [...document.querySelectorAll('.class-group')][1]?.innerText.includes('첫 선택'));
    // Seat recovery: student 3 loses the device; the recovered teacher issues a code; a new device returns.
    const lost = await students[3].evaluate(async () => (await import('/room-client.js')).roomClient.snapshot);
    await students[3].context().close(); now += 15000;
    for (let i = 0; i < 3; i++) await students[i].evaluate(async () => (await import('/room-client.js')).roomClient.poll());
    await teacherB.locator('#help-1 > summary').click(); await teacherB.locator(`[data-class-command=recover][data-player="${lost.me}"]`).click();
    await teacherB.locator('.recovery').waitFor(); const codes = await teacherB.locator('.recovery strong').allTextContents();
    const returned = await page({ width: 390, height: 844, student: true }); students[3] = returned;
    await returned.goto(origin + '/#group'); await returned.getByRole('button', { name: '복구코드로 돌아가기', exact: true }).click();
    await returned.fill('#room-code', codes[0].trim()); await returned.fill('#recovery-code', codes[1].trim()); await returned.locator('#room-entry button[type=submit]').click();
    await waitForAsyncCondition(returned, async () => (await import('/room-client.js')).roomClient.snapshot?.stage === 'discuss', null, { polling: 300 });
    assert.equal(await returned.evaluate(async () => (await import('/room-client.js')).roomClient.snapshot.current.first), 'g-hard');
    checks.push({ check: 'R2 teacher tab lost; new device takes control with key; students kept; pause/resume; other group start; seat recovery', result: 'pass' });

    // A second recovery wins: the earlier teacher screen is told and locked.
    const teacherC = await page();
    await teacherC.goto(origin + '/classroom.html'); await teacherC.locator('#reclaim-open').click();
    await teacherC.fill('#reclaim-code', code); await teacherC.fill('#reclaim-key', key); await teacherC.locator('#teacher-reclaim-form button[type=submit]').click(); await teacherC.locator('.join-code').waitFor();
    await teacherB.locator('.problem', { hasText: '다른 화면에서 이 수업을 이어받았어요' }).waitFor();
    assert(await teacherB.locator('[data-class-command=pause]').first().isDisabled());
    await teacherB.locator('#class-forget').waitFor();
    await shot(teacherB, 'r2-earlier-teacher-retired');
    checks.push({ check: 'R2 duplicate recovery: newest wins, earlier screen locked with message', result: 'pass' });

    // Student 0 writes a feeling at the end of the branch, the class is closed, then the closed screen.
    const a = students[0];
    for (const p of students) await p.locator('[data-dialogue=discussion-done]').click();
    for (const [i, p] of students.entries()) { await p.locator('[name=character-action]').first().waitFor(); await p.locator(`[name=character-action][value="${i % 2 ? 'g-hard' : 'g-name'}"]`).check(); await p.locator('[data-character=commit]').click(); }
    await waitForAsyncCondition(a, async () => (await import('/room-client.js')).roomClient.snapshot?.stage === 'branch', null, { polling: 300 });
    await a.evaluate(async () => (await import('/room-client.js')).roomClient.poll());
    await teacherC.locator('#class-ending > summary').click(); await teacherC.locator('#class-ending [data-class-command=close]').click(); await teacherC.locator('#class-forget').waitFor();
    await a.locator('[data-dialogue-closed]').waitFor({ timeout: 20000 });
    const recordId = (await stored(a, classroomRecordKey))[0]; assert(recordId, 'the classroom record exists');
    assert.match(await a.locator('[data-shared-device-note]').innerText(), /창을 닫아도 이 기록은 지워지지 않아요/);
    await shot(a, 'r3-student-closed-options');
    await a.locator('[data-record-action=delete-ask]').click(); await fail(a, [classroomRecordKey]); await a.locator('[data-record-action=delete-confirm]').click();
    await a.locator('[data-record-delete-failed]').waitFor(); assert.equal(await a.locator('[data-record-deleted]').count(), 0);
    await shot(a, 'r1-classroom-closed-delete-failed');
    await a.reload(); await a.locator('[data-dialogue-closed]').waitFor(); assert.equal(await a.locator('[data-dialogue-closed]').getAttribute('data-dialogue-closed'), 'incomplete');
    await a.locator('[data-record-action=delete-ask]').click(); await a.locator('[data-record-action=delete-confirm]').click(); await a.locator('[data-record-deleted]').waitFor();
    for (let n = 0; n < 3; n++) await a.evaluate(async () => (await import('/room-client.js')).roomClient.poll());
    await a.reload(); await a.locator('[data-dialogue-closed]').waitFor();
    assert.equal(await a.locator('[data-dialogue-closed]').getAttribute('data-dialogue-closed'), 'none');
    assert.deepEqual(await stored(a, classroomRecordKey), []);
    checks.push({ check: 'R1/R3 classroom closed screen: failure keeps record across reload; delete; polling and reload do not restore', result: 'pass' });

    // Secrets: the key is only in the create and recovery POST bodies, never in a URL or a student response.
    const hash = store.classrooms[code].teacherKeyHash;
    assert(!requests.some(r => r.url.includes(key) || r.url.toLowerCase().includes(key.toLowerCase().replace(/-/g, ''))));
    assert(requests.filter(r => r.body.includes(key)).every(r => r.method === 'POST' && (r.url.endsWith('/api/classes') || r.url.endsWith('/teacher'))));
    for (const body of studentBodies) for (const secret of [key, hash, 'teacherKeyHash', 'retiredTeacherTokens', store.classrooms[code].token]) assert(!body.includes(secret), 'student response leaked ' + secret.slice(0, 8));
    checks.push({ check: 'Secrets: key only in two POST bodies; student responses carry no key, hash or teacher token', result: 'pass', studentResponses: studentBodies.length });
    for (const c of browser.contexts()) await c.close();
  }
  assert.deepEqual(errors, []);
} catch (e) {
  checks.push({ result: 'fail', error: e.stack });
  for (const [i, p] of browser.contexts().flatMap(c => c.pages()).entries()) await p.screenshot({ path: `${out}/failure-${i}.png`, fullPage: true }).catch(() => {});
  throw e;
} finally {
  await writeFile(`${out}/browser-evidence.json`, JSON.stringify({ origin: '<memory RoomStore, port 0>', checks, errors, captures, requestCount: requests.length, scope: 'synthetic participants only; independent Chrome contexts; no real students' }, null, 2));
  await browser.close(); server.closeAllConnections(); await new Promise(r => server.close(r));
}
