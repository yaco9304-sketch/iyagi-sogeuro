// Actual Claude UI review checks for class-reading-writing-v1 short roles (2026-11-07).
// Isolated memory RoomStore on port 0. Teacher and one student drive real Chrome; three peers are synthetic HTTP seats.
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { episodes } from '../dist/episode-registry.js';
import { dialogueForRole } from '../dist/dialogue-activity.js';
import { choiceScene } from '../dist/discussion-engine.js';
import { getTeacherWriting } from '../server/class-writing-store.js';

const out = process.env.IYAGI_QA_OUTPUT; assert(out); await mkdir(out, { recursive: true });
const store = new RoomStore(), server = createServer({ store }); await new Promise(r => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const errors = [], results = [], pages = [], posts = [];
const record = (id, pass, observed) => { results.push({ id, pass, observed }); };
async function page(width = 1366, height = 900) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce', acceptDownloads: true });
  const p = await context.newPage(); pages.push(p); p.setDefaultTimeout(12000); p.on('pageerror', e => errors.push(e.message)); p.on('dialog', d => d.accept());
  p.on('request', r => { if (r.method() === 'POST' && /\/writing$/.test(r.url())) posts.push(r.postDataJSON()); }); return p;
}
async function api(path, { body, token } = {}) {
  const r = await fetch(origin + path, { method: body ? 'POST' : 'GET', headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  const value = await r.json(); assert(r.ok, JSON.stringify(value)); return value;
}
const snap = async seat => (await api(`/api/rooms/${seat.snapshot.code}?protocol=8`, { token: seat.token })).snapshot;
async function act(seat, type, fields = {}) { for (let n = 0; ; n++) { try { return await act1(seat, type, fields); } catch (error) { if (n > 4 || !/상황이 바뀌었어요/.test(error.message)) throw error; await new Promise(r => setTimeout(r, 200)); } } }
async function act1(seat, type, fields = {}) { const s = await snap(seat); return api(`/api/rooms/${s.code}/commands`, { token: seat.token, body: { type, protocol: 8, requestId: crypto.randomUUID(), version: s.version, round: s.round, activityVersion: s.activityVersion, instanceId: s.instanceId, contentDigest: s.contentDigest, beat: s.beat, configEpoch: s.configEpoch, ...fields } }); }
// page.waitForFunction treats an async predicate's Promise as truthy, so poll the awaited evaluate result instead.
async function until(p, fn, arg, ms = 12000) { const end = Date.now() + ms; for (;;) { if (await p.evaluate(fn, arg) === true) return; if (Date.now() > end) throw Error('until timeout'); await new Promise(r => setTimeout(r, 100)); } }
const idle = p => until(p, async () => { const r = (await import('/room-client.js')).roomClient; return !r.busy && !r.pending; });
const stage = (p, value) => until(p, async v => { const r = (await import('/room-client.js')).roomClient; await r.poll(); return r.snapshot?.stage === v; }, value);
async function command(p, type) { await p.locator(`[data-command="${type}"]:not(:disabled)`).last().click(); await idle(p); }
const shot = (p, name) => p.screenshot({ path: `${out}/${name}.png`, fullPage: true });
const records = code => getTeacherWriting(store, code, store.classrooms[code].token).records;

try {
  const cases = episodes.flatMap(e => e.roles.filter(r => !dialogueForRole(e.id, r.id)).map(r => [e, r]));
  const [e, role] = cases.find(([e]) => e.passages.filter(v => !v.readingOnly).length >= 2);
  const teacher = await page(); await teacher.goto(origin + '/classroom.html');
  await teacher.locator(`[name=episode][value="${e.id}"]`).check(); await teacher.locator(`[name=role][value="${role.id}"]`).check();
  await teacher.fill('#teacher-groups', '1'); await teacher.locator('#teacher-create button[type=submit]').click();
  const code = (await teacher.locator('.join-code').innerText()).trim();
  const p = await page(390, 844); await p.goto(origin); await p.locator('[data-class-entry]').click();
  await p.fill('#class-code-input', code); await p.locator('#class-code button').click(); await p.fill('#class-name', '검수학생'); await p.selectOption('#class-group', '1'); await p.locator('#class-join button').click();
  await p.locator('[data-command=ready]').click(); await idle(p);
  const peers = [];
  for (let i = 0; i < 3; i++) { const s = await api(`/api/classes/${code}/join`, { body: { protocol: 8, nickname: '합성친구' + i, group: 1, requestId: crypto.randomUUID() } }); peers.push(s); await act(s, 'ready', { ready: true }); }
  const timer = setInterval(() => { for (const s of peers) snap(s).catch(() => {}); }, 2000);
  await teacher.locator('[data-class-command=start]:not(:disabled)').click();
  await stage(p, 'first');
  for (let n = 0; n < 30 && !await p.locator('[name=discussion-choice]').count(); n++) await p.locator('[data-action=discussion-next]').click();
  const choice = choiceScene(e.id, role.id).choices[0].id;
  await p.locator(`[name=discussion-choice][value="${choice}"]`).check(); await command(p, 'first'); for (const s of peers) await act(s, 'first', { action: choice });
  await stage(p, 'discuss'); if (await p.locator('[data-action=discussion-next]').count()) await p.locator('[data-action=discussion-next]').click(); await command(p, 'discussion-done'); for (const s of peers) await act(s, 'discussion-done');
  await command(p, 'open-final'); await stage(p, 'final');
  await p.locator(`[name=discussion-choice][value="${choice}"]`).check(); await command(p, 'final'); for (const s of peers) await act(s, 'final', { action: choice });
  await stage(p, 'branch');
  for (let n = 0; n < 30 && !await p.locator('[data-command=read]').count(); n++) await p.locator('[data-action=discussion-next]').click();
  await command(p, 'read'); for (const s of peers) await act(s, 'read'); await stage(p, 'compare');
  for (let n = 0; n < 10 && !await p.locator('[data-command=compare-done]').count(); n++) await command(p, 'compare-page');
  await command(p, 'compare-done'); for (const s of peers) await act(s, 'compare-done'); await command(p, 'open-wrap'); await stage(p, 'wrap');

  // U1: the student-facing label of each passage equals the edition label the server attaches for the teacher.
  await p.locator('[data-action=open-original]').click();
  const labels = [];
  for (let n = 0; n < e.passages.length; n++) {
    labels.push({ passage: e.passages[n].id, expected: e.passages[n].readingLabel, shown: await p.locator('.original-passage .small-note').first().innerText() });
    if (n < e.passages.length - 1) await p.locator('[data-action=next-source]').click();
  }
  while (await p.locator('[data-action=previous-source]:not(:disabled)').count()) await p.locator('[data-action=previous-source]').click();
  const [x, y] = e.passages.filter(v => !v.readingOnly);
  for (let n = 0; n < e.passages.indexOf(x); n++) await p.locator('[data-action=next-source]').click();
  await p.locator('[data-action=interpret]').click();
  const thinkingLabel = await p.locator('.interpretation-passage h2').innerText();
  record('U1-student-source-label-matches-edition', labels.every(l => l.shown.includes(l.expected) && !l.shown.includes('현대어로 옮김')) && thinkingLabel.includes(x.readingLabel), { labels, thinkingLabel });

  // U2: typing sends nothing; moving the thought to another passage must not submit it under both passages.
  const first = '처음_대목에_쓴_생각', before = posts.length;
  await p.fill('#room-reflection', first); await p.waitForTimeout(1500);
  const typedPosts = posts.length - before;
  await p.locator('[data-action=open-original]').click();
  while (await p.locator('.original-passage .source-text').innerText() !== y.reading) await p.locator('[data-action=next-source]').click();
  await p.locator('[data-action=rebind-reading]').click();
  // U8: right after the rebind click (no typing), the device's submission draft already sits under the new passage only.
  const draftKeys = await p.evaluate(() => { const k = Object.keys(localStorage).find(v => v.startsWith('iyagi-class-reading-writing-v1:')); return k ? Object.keys(JSON.parse(localStorage.getItem(k)).drafts) : null; });
  record('U8-rebind-moves-device-draft-without-typing', JSON.stringify(draftKeys) === JSON.stringify([y.id]), { draftKeys, expected: [y.id] });
  const moved = '다른_대목으로_옮긴_생각'; await p.fill('#room-reflection', moved);
  await p.locator('[data-action=reading-reason]').click();
  await p.route('**/api/rooms/*/writing', route => route.request().method() === 'POST' ? route.abort('failed') : route.continue());
  await p.locator('[data-action=group-finish]').click();
  await p.locator('[data-class-writing-status]', { hasText: '보내지 못' }).waitFor();
  const failed = posts.at(-1);
  record('U2-typing-sends-nothing', typedPosts === 0, { typedPosts });
  record('U2-rebind-submits-one-passage', JSON.stringify(Object.keys(failed.reflections)) === JSON.stringify([y.id]), { reflectionKeys: Object.keys(failed.reflections), expected: [y.id] });
  record('U3-failure-keeps-text-no-false-success', await p.locator('#room-reflection').inputValue() === moved && records(code).length === 0 && await p.locator('[data-class-writing-skip]').count() === 1 && (await p.locator('[data-action=group-finish]').innerText()).includes('다시 제출하고 마치기'),
    { field: await p.locator('#room-reflection').inputValue(), serverRecords: records(code).length, finish: await p.locator('[data-action=group-finish]').innerText(), status: await p.locator('[data-class-writing-status]').innerText() });
  await shot(p, 'short-failed-390');

  // U4: after "finish without submitting", a reload must not send the held request by itself.
  await p.locator('[data-class-writing-skip]').click(); await p.locator('.finish-role').waitFor();
  await p.unroute('**/api/rooms/*/writing');
  const beforeReload = posts.length; await p.reload(); await p.locator('[data-class-writing-status]').waitFor(); await p.waitForTimeout(2500);
  record('U4-unsent-finish-not-auto-sent-on-reload', posts.length === beforeReload && records(code).length === 0, { postsAfterReload: posts.length - beforeReload, serverRecords: records(code).length, status: await p.locator('[data-class-writing-status]').innerText() });
  await shot(p, 'short-unsent-reload-390');

  // U5: the explicit later send reuses the exact failed request; the server records one revision.
  await p.locator('.class-writing-record > summary').click(); await p.locator('[data-class-writing-send]').click();
  await p.locator('[data-class-writing-status]', { hasText: '1회 제출' }).waitFor();
  const resend = posts.slice(beforeReload);
  const rec = records(code);
  record('U5-explicit-resend-same-request', resend.length >= 1 && resend[0].requestId === failed.requestId && rec.length === 1 && rec[0].revision === 1 && rec[0].reflections.length === 1 && rec[0].reflections[0].passage === y.id && rec[0].reflections[0].text === moved,
    { resendRequestIds: resend.map(v => v.requestId), failedRequestId: failed.requestId, revision: rec[0]?.revision, reflections: rec[0]?.reflections.map(v => [v.passage, v.text, v.source?.label]) });

  // U6: device clearing on the short screen must describe what actually remains.
  await p.locator('.class-writing-record > summary').click().catch(() => {});
  if (!await p.locator('[data-class-writing-clear]').isVisible()) await p.locator('.class-writing-record > summary').click();
  const clearLabel = await p.locator('[data-class-writing-clear]').innerText();
  await p.locator('[data-class-writing-clear]').click();
  const clearStatus = await p.locator('[data-class-writing-status]').innerText();
  const fieldAfter = await p.locator('#room-reflection').count() ? await p.locator('#room-reflection').inputValue() : null;
  const visibleText = await p.locator('#experience').innerText();
  record('U6-short-clear-message-truthful', !(visibleText.includes(moved) && /제출 칸.*지웠어요/.test(clearStatus)) && !visibleText.includes('이 기기에는 아직 없어요'),
    { clearLabel, clearStatus, fieldAfter, thoughtStillVisible: visibleText.includes(moved), blankNotice: visibleText.includes('이 기기에는 아직 없어요') });
  await shot(p, 'short-after-clear-390');

  // U7: the teacher panel of a reading edition shows no empty "written speech" section.
  for (const s of peers) await act(s, 'done');
  await teacher.locator('#writing-load').click(); await teacher.locator('#writing-content > details > summary').first().click();
  await teacher.locator('#writing-content').getByText(moved, { exact: true }).waitFor();
  const teacherText = await teacher.locator('#writing-content').innerText();
  record('U7-teacher-no-speech-section-for-reading', !teacherText.includes('직접 쓴 대사'), { hasSpeechHeading: teacherText.includes('직접 쓴 대사'), hasThought: teacherText.includes(moved) });
  await shot(teacher, 'teacher-panel');
  clearInterval(timer);
  await writeFile(`${out}/evidence.json`, JSON.stringify({ episode: e.id, role: role.id, results, errors, writingPosts: posts.length, scope: 'one short role; teacher and one student actual Chrome UI; three synthetic HTTP peers; isolated memory store on port 0; no real students' }, null, 2));
  for (const r of results) console.log(`${r.pass ? 'PASS' : 'FAIL'} ${r.id}`);
  assert.deepEqual(errors, []);
} catch (error) {
  for (const [i, pg] of pages.entries()) if (!pg.isClosed()) await shot(pg, `failure-${i}`).catch(() => {});
  await writeFile(`${out}/failure.json`, JSON.stringify({ error: error.stack, results, errors, posts }, null, 2)); console.error(error); process.exitCode = 1;
} finally { await browser.close(); server.closeAllConnections(); await new Promise(r => server.close(r)); }
