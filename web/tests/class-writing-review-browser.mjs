import { waitForAsyncCondition } from './wait-async-condition.mjs';
// Phase B review browser check (2026-11-07, actual Claude Opus 5.5). Memory RoomStore on port 0 and
// independent Chrome contexts; one browser student and three HTTP students, all synthetic.
// Lost reply then reload, teacher record staying open across polls, escaped text, JSON export,
// finishing after a failed submission, teacher recovery clearing the old screen, close and delete.
import assert from 'node:assert/strict';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { chromium } from 'playwright-core';
import { RoomStore } from '../server/room-store.js';
import { createServer } from '../server.js';
import { getTeacherWriting } from '../server/class-writing-store.js';
import { dialogueDefinitions, dialogueNextIds, replayDialogue } from '../dist/dialogue-activity.js';
import { classWritingPendingKey } from '../dist/classroom-dialogue.js';

const out = process.env.IYAGI_QA_OUTPUT; assert(out, 'IYAGI_QA_OUTPUT is required'); await mkdir(out, { recursive: true });
const d = dialogueDefinitions['gildong-dialogue-v1'];
const store = new RoomStore(), server = createServer({ store });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const errors = [], checks = [], captures = [];
const unsafe = '<img src=x onerror="window.__xss=1">';
const speech = `리뷰_대사 ${unsafe}`.slice(0, 60), thought = `리뷰_감상 ${unsafe}`;
async function page(width = 1280, height = 900) {
  const c = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce', acceptDownloads: true }), p = await c.newPage();
  p.setDefaultTimeout(15000); p.on('pageerror', e => errors.push(e.message)); p.on('dialog', x => x.accept()); return p;
}
async function shot(p, name) {
  const path = `${out}/${name}.png`; await p.screenshot({ path, fullPage: true });
  captures.push({ file: name + '.png', tool: 'playwright-core chromium (system Google Chrome, headless)', target: p.url().replace(origin, '<origin>'), sha256: createHash('sha256').update(await readFile(path)).digest('hex') });
}
const client = p => p.evaluate(async () => { const c = (await import('/room-client.js')).roomClient; await c.poll(); return c.snapshot; });
const until = async (p, stage) => { await waitForAsyncCondition(p, async v => { const c = (await import('/room-client.js')).roomClient; await c.poll(); return c.snapshot?.stage === v; }, stage, { polling: 300 }); };
// HTTP participants.
const api = async (path, { method = 'GET', body, token } = {}) => { const r = await fetch(origin + path, { method, headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) }); const v = await r.json(); if (!r.ok) throw Object.assign(Error(v.message), { status: r.status }); return v; };
const snap = s => api(`/api/rooms/${s.snapshot.code}?protocol=7`, { token: s.token }).then(v => v.snapshot);
const act = async (s, type, fields = {}) => { const v = await snap(s); return api(`/api/rooms/${v.code}/commands`, { method: 'POST', token: s.token, body: { protocol: 7, type, requestId: crypto.randomUUID(), version: v.version, activityVersion: v.activityVersion, instanceId: v.instanceId, contentDigest: v.contentDigest, round: v.round, beat: v.beat, configEpoch: v.configEpoch, ...fields } }); };
const walk = async s => { let actions = (await snap(s)).current.dialogue.actions.map(a => ({ action: a.action })); for (let n = actions.length; replayDialogue(actions, undefined, d).state.place !== 'ended'; n++) { const next = dialogueNextIds(actions, d)[0]; await act(s, 'dialogue-action', { action: next, dialogueRevision: n }); actions = [...actions, { action: next }]; } };

try {
  const teacher = await page();
  await teacher.goto(origin + '/classroom.html');
  await teacher.locator('[name=episode][value="honggildong-v3"]').check(); await teacher.locator('[name=role][value="gildong"]').check(); await teacher.fill('#teacher-groups', '1');
  await teacher.locator('#teacher-create button[type=submit]').click(); await teacher.locator('.join-code').waitFor();
  const code = (await teacher.locator('.join-code').innerText()).trim(), key = (await teacher.locator('[data-teacher-key]').textContent()).trim();
  assert.equal(store.classrooms[code].writingVersion, 'class-writing-v1');

  const a = await page(390, 844);
  await a.goto(origin); await a.locator('[data-class-entry]').click();
  await a.fill('#class-code-input', code); await a.locator('#class-code button').click(); await a.fill('#class-name', '리뷰학생'); await a.selectOption('#class-group', '1'); await a.locator('#class-join button').click();
  await a.locator('[data-dialogue=ready]').click();
  const peers = [];
  for (let i = 0; i < 3; i++) { const s = await api(`/api/classes/${code}/join`, { method: 'POST', body: { group: 1, nickname: '친구' + i, protocol: 7, requestId: crypto.randomUUID() } }); peers.push(s); await act(s, 'ready', { ready: true }); }
  await client(a); await teacher.waitForFunction(() => /준비된 1모둠/.test(document.querySelector('[data-class-command=start]')?.textContent || ''));
  await teacher.locator('[data-class-command=start]').click();
  await until(a, 'first'); await a.locator('[data-character=begin]').click();
  await a.locator('[name=character-action][value="g-name"]').check(); await a.locator('[data-character=commit]').click();
  for (const s of peers) await act(s, 'first', { action: 'g-name' });
  await until(a, 'discuss'); await a.locator('[data-dialogue=discussion-done]').click(); for (const s of peers) await act(s, 'discussion-done');
  await until(a, 'final');
  await a.locator('[name=character-action][value="g-name"]').check(); await a.locator('[data-character=edit]').click(); await a.fill('#character-authored', speech); await a.locator('[data-character=commit]').click();
  for (const s of peers) await act(s, 'final', { action: 'g-name' });
  await until(a, 'branch');
  // Walk my own story to its end, then write one feeling.
  for (;;) {
    const s = await client(a); const actions = s.current.dialogue.actions.map(x => ({ action: x.action }));
    if (replayDialogue(actions, undefined, d).state.place === 'ended') break;
    await a.locator(`[name=character-action][value="${dialogueNextIds(actions, d)[0]}"]`).check(); await a.locator('[data-character=commit]').click();
    await a.waitForFunction(n => document.querySelector('[data-character-revision]')?.dataset.characterRevision >= String(n), actions.length);
  }
  await a.locator('#character-reflection').fill(thought);

  // Lost reply: the server commits, the page never hears back.
  let dropped = 0;
  await a.route('**/api/rooms/*/writing', async route => { if (route.request().method() === 'POST' && dropped === 0) { dropped++; await route.fetch(); await route.abort('failed'); } else await route.continue(); });
  await a.locator('[data-writing-submit]').click();
  await a.locator('[data-writing-status]', { hasText: '보내지 못했어요' }).waitFor();
  assert.equal(getTeacherWriting(store, code, store.classrooms[code].token).records[0].revision, 1, 'server committed before the reply was lost');
  assert.equal(await a.locator('[data-writing-pending=yes]').count(), 1);
  assert(await a.evaluate(k => Boolean(localStorage.getItem(k)), classWritingPendingKey));
  await shot(a, 'b-student-lost-reply');
  await a.unroute('**/api/rooms/*/writing');
  await a.reload();
  await a.locator('[data-writing-status]', { hasText: '1회 제출' }).waitFor();
  assert.equal(getTeacherWriting(store, code, store.classrooms[code].token).records[0].revision, 1, 'reload resent the same request; no second revision');
  assert.equal(await a.evaluate(k => JSON.stringify(JSON.parse(localStorage.getItem(k) || '{}')), classWritingPendingKey), '{}');
  await shot(a, 'b-student-after-reload');
  checks.push({ check: 'lost reply keeps a pending copy; reload resends the same request; revision stays 1', result: 'pass' });

  // Teacher reads it. An open record stays open while the screen polls and redraws.
  await teacher.locator('#writing-load').click(); await teacher.locator('#writing-content details').first().waitFor();
  await teacher.locator('#writing-content details summary').first().click();
  for (const s of peers) { await walk(s); await act(s, 'read'); }
  await teacher.waitForFunction(() => /끝까지/.test(document.querySelector('.class-group')?.innerText || '') || true);
  await teacher.evaluate(() => new Promise(r => setTimeout(r, 2000)));
  assert.equal(await teacher.locator('#writing-content details').first().evaluate(e => e.open), true, 'record stays open across polls');
  const shown = await teacher.locator('#writing-content').innerText();
  assert(shown.includes(speech) && shown.includes(thought), 'teacher reads the words as text');
  assert.equal(await teacher.locator('#writing-content img').count(), 0); assert.equal(await teacher.evaluate(() => window.__xss), undefined);
  assert.equal(await teacher.locator('#writing-delete').count(), 0, 'no delete before the class ends');
  const download = teacher.waitForEvent('download'); await teacher.locator('#writing-download').click();
  const exported = JSON.parse(await readFile(await (await download).path(), 'utf8'));
  assert.equal(exported.records[0].speeches[0].text, speech); assert.equal(exported.records[0].reflections.find(r => r.text).text, thought);
  await writeFile(`${out}/export-sample-keys.json`, JSON.stringify({ topKeys: Object.keys(exported), recordKeys: Object.keys(exported.records[0]) }, null, 2));
  await shot(teacher, 'b-teacher-record-open');
  checks.push({ check: 'teacher record stays open across polls; text escaped; JSON export; no delete before close', result: 'pass' });

  // Finish after a failed submission: the words stay on the device and the student can still finish.
  await a.locator('[data-dialogue=read]').click(); await until(a, 'compare');
  for (const s of peers) await act(s, 'compare-done'); await a.locator('[data-dialogue=compare-done]').click(); await until(a, 'wrap');
  await a.locator('#character-reflection').first().fill(thought + ' 고침');
  await a.route('**/api/rooms/*/writing', route => route.request().method() === 'POST' ? route.abort('failed') : route.continue());
  await a.locator('[data-dialogue=done]').click();
  await a.locator('[data-dialogue=done-unsent]').waitFor();
  assert.match(await a.locator('[data-writing-status]').innerText(), /보내지 못했어요/);
  await shot(a, 'b-student-done-failed');
  await a.locator('[data-dialogue=done-unsent]').click();
  await waitForAsyncCondition(a, async () => (await import('/room-client.js')).roomClient.snapshot?.current?.done === true, null, { polling: 300 });
  await a.unroute('**/api/rooms/*/writing');
  await a.locator('[data-writing-submit]').click(); await a.locator('[data-writing-status]', { hasText: '2회 제출' }).waitFor();
  checks.push({ check: 'failed submission at finish offers finishing without sending; later explicit submit makes revision 2', result: 'pass' });

  // Recovery elsewhere retires this teacher screen and its shown records.
  const b = await page(); await b.goto(origin + '/classroom.html#reclaim');
  await b.fill('#reclaim-code', code); await b.fill('#reclaim-key', key); await b.locator('#teacher-reclaim-form button[type=submit]').click(); await b.locator('.join-code').waitFor();
  await teacher.locator('.problem', { hasText: '이어받았어요' }).waitFor();
  assert.equal(await teacher.locator('#writing-content').innerText(), '', 'retired screen shows no collected words');
  await shot(teacher, 'b-teacher-retired');
  await b.locator('#class-ending > summary').click(); await b.locator('#class-ending [data-class-command=close]').click(); await b.locator('#class-forget').waitFor();
  assert.match(await b.locator('main').innerText(), /서버에 .*까지 보관됩니다/);
  await a.locator('[data-dialogue-closed]').waitFor({ timeout: 20000 });
  assert.match(await a.locator('[data-shared-device-note]').innerText(), /선생님께 이미 제출한 글은 서버에 남아요/);
  await shot(a, 'b-student-closed');
  await b.locator('#writing-load').click(); await b.locator('#writing-delete').click(); await b.getByText('서버 수집 글을 지웠습니다.', { exact: true }).waitFor();
  assert.equal(store.classrooms[code].writingDeleted, true); assert(!JSON.stringify(store.classrooms[code]).includes('리뷰_감상'));
  await a.locator('[data-writing-own]').click(); await a.locator('[data-writing-status]', { hasText: '지웠어요' }).waitFor();
  await shot(a, 'b-student-after-teacher-delete');
  checks.push({ check: 'recovery clears the old screen; close states server keeping; delete leaves no copy; student told', result: 'pass' });
  assert.deepEqual(errors, []);
} catch (e) {
  checks.push({ result: 'fail', error: e.stack });
  for (const [i, p] of browser.contexts().flatMap(c => c.pages()).entries()) await p.screenshot({ path: `${out}/failure-${i}.png`, fullPage: true }).catch(() => {});
  throw e;
} finally {
  await writeFile(`${out}/browser-evidence.json`, JSON.stringify({ server: 'memory RoomStore, port 0', checks, errors, captures, scope: 'synthetic participants only; independent Chrome contexts' }, null, 2));
  await browser.close(); server.closeAllConnections(); await new Promise(r => server.close(r));
}
