import { waitForAsyncCondition } from './wait-async-condition.mjs';
// Phase B follow-up browser check (2026-11-07, actual Claude Opus 5.5). Memory RoomStore on port 0,
// independent Chrome contexts, one browser student and three HTTP students (synthetic).
// A student moves to a new device: the box shows the server reflection; emptying it shows a notice;
// the clear is sent with history kept. The teacher downloads the readable TXT and the JSON.
import assert from 'node:assert/strict';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { chromium } from 'playwright-core';
import { RoomStore } from '../server/room-store.js';
import { createServer } from '../server.js';
import { getTeacherWriting } from '../server/class-writing-store.js';
import { dialogueDefinitions, dialogueNextIds, replayDialogue } from '../dist/dialogue-activity.js';
import { getEpisode } from '../dist/episode-registry.js';

const out = process.env.IYAGI_QA_OUTPUT; assert(out, 'IYAGI_QA_OUTPUT is required'); await mkdir(out, { recursive: true });
const d = dialogueDefinitions['gildong-dialogue-v1'], first = d.work.readings[0];
const edition = { ...getEpisode(d.work.episode).passages.find(p => p.id === first.passage), ...first };
let now = Date.now();
const store = new RoomStore({ clock: () => now }), server = createServer({ store });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const errors = [], checks = [], captures = [], thought = '첫_기기에서_쓴_감상';
async function page(width = 1280, height = 900) { const c = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce', acceptDownloads: true }), p = await c.newPage(); p.setDefaultTimeout(15000); p.on('pageerror', e => errors.push(e.message)); p.on('dialog', x => x.accept()); return p; }
async function shot(p, name) { const path = `${out}/${name}.png`; await p.screenshot({ path, fullPage: true }); captures.push({ file: name + '.png', tool: 'playwright-core chromium (system Google Chrome, headless)', target: p.url().replace(origin, '<origin>'), sha256: createHash('sha256').update(await readFile(path)).digest('hex') }); }
const until = (p, stage) => waitForAsyncCondition(p, async v => { const c = (await import('/room-client.js')).roomClient; await c.poll(); return c.snapshot?.stage === v; }, stage, { polling: 300 });
const snapOf = p => p.evaluate(async () => { const c = (await import('/room-client.js')).roomClient; await c.poll(); return c.snapshot; });
const api = async (path, { method = 'GET', body, token } = {}) => { const r = await fetch(origin + path, { method, headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) }); const v = await r.json(); if (!r.ok) throw Object.assign(Error(v.message), { status: r.status }); return v; };
const snap = s => api(`/api/rooms/${s.snapshot.code}?protocol=7`, { token: s.token }).then(v => v.snapshot);
const act = async (s, type, fields = {}) => { const v = await snap(s); return api(`/api/rooms/${v.code}/commands`, { method: 'POST', token: s.token, body: { protocol: 7, type, requestId: crypto.randomUUID(), version: v.version, activityVersion: v.activityVersion, instanceId: v.instanceId, contentDigest: v.contentDigest, round: v.round, beat: v.beat, configEpoch: v.configEpoch, ...fields } }); };

async function readUntil(p, selector) {
  const target=p.locator(selector+':visible').first();
  const next=p.locator('[data-conversation=next]:visible,[data-conversation=choose]:visible').first();
  for(let i=0;i<40;i++) {
    await target.or(next).first().waitFor();
    if(await target.isVisible())return;
    await next.click();
  }
  assert.fail('Did not reach '+selector);
}
async function commit(p) {
  const reason=p.locator('[name=lens]:visible').first();
  if(await reason.count())await reason.check();
  await p.locator('[data-character=commit]').click();
}
try {
  const teacher = await page();
  // Reopen the edition this recovery test exercises. New classes use a different evidence form.
  const teacherKey='ABCD-EFGH-JKMN';
  const created=await api('/api/classes',{method:'POST',body:{episode:d.episode,role:d.role,groups:1,teacherKey,activityVersion:d.activityVersion,writingVersion:'class-writing-v1',requestId:crypto.randomUUID()}});
  const code=created.snapshot.code;
  await teacher.addInitScript(session=>sessionStorage.setItem('iyagi-teacher-class-v1',JSON.stringify({session,pending:null})),{code,token:created.token,teacherKey});
  await teacher.goto(origin + '/classroom.html');
  await teacher.locator('.join-code').waitFor();
  const a = await page(844, 390);
  await a.goto(origin); await a.locator('[data-class-entry]').click();
  await a.fill('#class-code-input', code); await a.locator('#class-code button').click(); await a.fill('#class-name', '옮긴학생'); await a.selectOption('#class-group', '1'); await a.locator('#class-join button').click();
  await a.locator('[data-dialogue=ready]').click();
  const peers = [];
  for (let i = 0; i < 3; i++) { const s = await api(`/api/classes/${code}/join`, { method: 'POST', body: { group: 1, nickname: '친구' + i, protocol: 7, requestId: crypto.randomUUID() } }); peers.push(s); await act(s, 'ready', { ready: true }); }
  await snapOf(a); await teacher.waitForFunction(() => /준비된 1모둠/.test(document.querySelector('[data-class-command=start]')?.textContent || ''));
  await teacher.locator('[data-class-command=start]').click();
  await until(a, 'first'); await a.locator('[data-character=begin]').click(); await readUntil(a,'[name=character-action]'); await a.locator('[name=character-action][value="g-name"]').check(); await commit(a);
  for (const s of peers) await act(s, 'first', { action: 'g-name' });
  await until(a, 'discuss'); await a.locator('[data-dialogue=discussion-done]').click(); for (const s of peers) await act(s, 'discussion-done');
  await until(a, 'final'); await readUntil(a,'[name=character-action]'); await a.locator('[name=character-action][value="g-hard"]').check(); await a.locator('[data-character=edit]').click(); await a.fill('#character-authored', '확정한_대사'); await commit(a);
  for (const s of peers) await act(s, 'final', { action: 'g-name' });
  await until(a, 'branch');
  for (;;) {
    const s = await snapOf(a), actions = s.current.dialogue.actions.map(x => ({ action: x.action }));
    if (replayDialogue(actions, undefined, d).state.place === 'ended') break;
    await readUntil(a,'[name=character-action]'); await a.locator(`[name=character-action][value="${dialogueNextIds(actions, d)[0]}"]`).check(); await commit(a);
    await a.waitForFunction(n => Number(document.querySelector('[data-character-revision]')?.dataset.characterRevision) >= n, actions.length);
  }
  await readUntil(a,'#character-reflection'); await a.locator('#character-reflection').fill(thought);
  await a.locator('[data-writing-submit]').click(); await a.locator('[data-writing-status]', { hasText: '1회 제출' }).waitFor();
  const me = (await snapOf(a)).me;

  // The first device is lost; the teacher gives a seat code; a new device returns with no local record.
  await a.context().close(); now += 15000; for (const s of peers) await snap(s);
  await teacher.locator('#help-1 > summary').click(); await teacher.locator(`[data-class-command=recover][data-player="${me}"]`).click();
  await teacher.locator('.recovery').waitFor(); const codes = await teacher.locator('.recovery strong').allTextContents();
  const b = await page(844, 390);
  await b.goto(origin + '/#group'); await b.getByText('자리 복구',{exact:true}).click(); await b.getByRole('button', { name: '복구코드로 돌아가기', exact: true }).click();
  await b.fill('#room-code', codes[0].trim()); await b.fill('#recovery-code', codes[1].trim()); await b.locator('#room-entry button[type=submit]').click();
  await until(b, 'branch'); await readUntil(b,'#character-reflection');
  await b.waitForFunction(v => document.querySelector('#character-reflection')?.value === v, thought);
  assert.equal(await b.locator('[data-writing-cleared]').isHidden(), true);
  await shot(b, 'fu-new-device-shows-server-reflection');
  checks.push({ check: 'new device: the empty box shows the reflection the server holds', result: 'pass' });
  // The student empties it on purpose: the notice appears while typing.
  await b.locator('#character-reflection').fill('');
  await b.locator('[data-writing-cleared]').waitFor();
  assert.match(await b.locator('[data-writing-cleared]').innerText(), /선생님 제출본에서도 비워져요/);
  await shot(b, 'fu-clear-notice');
  assert.equal(getTeacherWriting(store, code, store.classrooms[code].token).records[0].reflections[0].text, thought, 'nothing changed before sending');
  // Reload before sending: the emptied box stays empty and is not refilled.
  await b.reload(); await until(b, 'branch'); await readUntil(b,'#character-reflection'); await b.locator('[data-writing-status]').waitFor();
  await b.evaluate(() => new Promise(r => setTimeout(r, 800)));
  assert.equal(await b.locator('#character-reflection').inputValue(), '');
  await b.locator('[data-writing-submit]').click(); await b.locator('[data-writing-status]', { hasText: '2회 제출' }).waitFor();
  const record = getTeacherWriting(store, code, store.classrooms[code].token).records[0];
  assert.equal(record.reflections.find(r => r.passage === (first.id || first.passage)).text, '');
  assert.equal(record.history.at(-1).reflections[0].text, thought);
  assert.deepEqual(record.speeches.map(v => v.text), ['확정한_대사'], 'the line written on the lost device stays');
  checks.push({ check: 'emptying is a visible decision; survives reload; clear sent with earlier text in history; lost-device line kept', result: 'pass' });

  // Teacher: readable TXT and JSON.
  await teacher.locator('#writing-load').click(); await teacher.locator('#writing-download-text').waitFor();
  await teacher.locator('#writing-content details > summary').first().click();
  assert.match(await teacher.locator('#writing-content').innerText(), /제출 2회/);
  const t = teacher.waitForEvent('download'); await teacher.locator('#writing-download-text').click();
  const file = await t, text = await readFile(await file.path(), 'utf8');
  assert.equal(file.suggestedFilename(), `수업-${code}-학생글.txt`);
  for (const line of edition.reading.split('\n').filter(x => x.trim())) assert(text.includes(line), 'edition line ' + line.slice(0, 20));
  assert(text.includes('직접 쓴 말: 확정한_대사') && text.includes('비워서 제출함') && text.includes(`${edition.title}: ${thought}`) && text.includes('1모둠 · 옮긴학생'));
  assert(/들은 대답 · /.test(text) && text.includes('점수나 문학 성취 판정이 아니에요'));
  await writeFile(`${out}/teacher-export.txt`, text);
  const j = teacher.waitForEvent('download'); await teacher.locator('#writing-download').click();
  const json = JSON.parse(await readFile(await (await j).path(), 'utf8'));
  assert.equal(json.records[0].revision, 2);
  await shot(teacher, 'fu-teacher-export-buttons');
  checks.push({ check: 'teacher UI: TXT from server edition data with lines, replies, history, participation; JSON kept', result: 'pass' });
  // A student's token cannot fetch the copy.
  const studentSession = await b.evaluate(async () => (await import('/room-client.js')).roomClient.session);
  const denied = await b.evaluate(async ({ code, token }) => (await fetch(`/api/classes/${code}/writing/text`, { headers: { Authorization: `Bearer ${token}` } })).status, { code, token: studentSession.token });
  assert.equal(denied, 401);
  checks.push({ check: 'student token gets 401 for the teacher copy', result: 'pass' });
  assert.deepEqual(errors, []);
} catch (e) {
  checks.push({ result: 'fail', error: e.stack });
  for (const [i, p] of browser.contexts().flatMap(c => c.pages()).entries()) await p.screenshot({ path: `${out}/failure-${i}.png`, fullPage: true }).catch(() => {});
  throw e;
} finally {
  await writeFile(`${out}/browser-evidence.json`, JSON.stringify({ server: 'memory RoomStore, port 0', checks, errors, captures, scope: 'synthetic participants only; independent Chrome contexts' }, null, 2));
  await browser.close(); server.closeAllConnections(); await new Promise(r => server.close(r));
}
