import { waitForAsyncCondition } from './wait-async-condition.mjs';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import {createClassroom} from '../server/classroom-store.js';
import { getTeacherWriting } from '../server/class-writing-store.js';
import { readingWritingVersion } from '../dist/class-writing-policy.js';
const out = process.env.IYAGI_QA_OUTPUT || '../output/development/phase-45/proof/browser';
await mkdir(out, { recursive: true });
const store = new RoomStore(), server = createServer({ store });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const posted = [];
const errors = [], checks = [], students = [], layout = [];
const contexts = [];
async function page(width = 1280) {
  const c = await browser.newContext({ viewport: { width, height: width < 700 ? 740 : 900 }, reducedMotion: 'reduce' }); contexts.push(c);
  const p = await c.newPage(); p.on('pageerror', e => errors.push(e.message)); p.on('request', r => { if (r.method() === 'POST') posted.push(r.postData() || ''); }); return p;
}
async function idle(p) { await waitForAsyncCondition(p, async () => { const { roomClient } = await import('/room-client.js'); return !roomClient.busy && !roomClient.pending; }); }
async function position(p) { return p.locator('.reader-sheet').getAttribute('data-reader-position'); }
async function measure(p) { layout.push(await p.evaluate(() => { const pane = document.querySelector('#experience'); return { width: innerWidth, position: document.querySelector('.reader-sheet')?.dataset.readerPosition || document.querySelector('#chapter-title')?.textContent, horizontal: Math.max(document.documentElement.scrollWidth - innerWidth, pane.scrollWidth - pane.clientWidth), vertical: pane.scrollHeight - pane.clientHeight }; })); }
async function next(p) { await idle(p); await measure(p); await p.locator('[data-reader="next"]').click(); await idle(p); }
async function at(p, target) { for (let n = 0; n < 100; n++) { if (await position(p) === target) return; await next(p); } throw Error(`not at ${target}`); }
async function choose(p, value) { await p.locator(`[name="reader-choice"][value="${value}"]`).check(); await p.locator('[data-reader="commit"]').click(); await idle(p); }
async function settled(p, stage) { await waitForAsyncCondition(p, async value => (await import('/room-client.js')).roomClient.snapshot?.stage === value, stage); }
try {
  let failReaderLoad = true;
  // Resume a real historical class; the current teacher defaults have since changed.
  const seeded=createClassroom(store,{episode:'happy-prince-v1',role:'prince-swallow',groups:1,activityVersion:'literary-class-v3',writingVersion:readingWritingVersion,rosterVersion:'class-roster-v1',requestId:crypto.randomUUID()});
  const teacher = await page();await teacher.addInitScript(value=>sessionStorage.setItem('iyagi-teacher-class-v1',JSON.stringify({session:{code:value.snapshot.code,token:value.token},pending:null})),seeded);await teacher.goto(`${origin}/classroom.html`);await teacher.locator('.join-code').waitFor();
  const code=seeded.snapshot.code;
  assert.equal(store.classrooms[code].writingVersion, readingWritingVersion);
  for (let i = 0; i < 4; i++) {
    const p = await page(i === 0 ? 390 : i === 1 ? 320 : i === 2 ? 820 : 1280); students.push(p);
    if (i === 1) await p.route('**/literary-reader-data.json', route => failReaderLoad ? route.fulfill({ status: 503, body: 'unavailable' }) : route.continue());
    await p.goto(`${origin}/#class:${code}`); await p.locator('#class-code button').click();
    await p.locator('#class-name').fill(`학생${i}`); await p.locator('#class-group').selectOption('1');
    await p.getByRole('button', { name: '참가', exact: true }).click();
    await p.locator('[data-reading-room="ready"]').click(); await idle(p);
  }
  await teacher.locator('[data-class-command="start"]:not(:disabled)').click();
  await students[1].locator('[data-reader="retry"]:not(:disabled)').waitFor(); failReaderLoad = false; await students[1].locator('[data-reader="retry"]').click();
  checks.push('reader fetch failure remains retryable');
  for (const p of students) { await settled(p, 'reading'); await p.locator('[data-reader="next"]').waitFor(); }
  checks.push('historical deep-reading class resumes in teacher UI; four independent students join and ready');
  for (let i = 0; i < 4; i++) {
    const p = students[i]; await at(p, 'd1');
    if (i === 0) {
      let lose = true;
      await p.route('**/api/rooms/*/commands', async route => {
        if (lose && route.request().postDataJSON()?.action === 'commit') { lose = false; await route.fetch(); await route.abort('failed'); }
        else await route.continue();
      });
      await p.locator('[name="reader-choice"][value="a"]').check(); await p.locator('[data-reader="commit"]').click();
      await p.locator('[data-action="retry-room"]').waitFor(); await p.reload();
      await p.locator('[data-action="retry-room"]').click(); await idle(p);
      checks.push('lost commit response and reload retry retain one committed action');
    } else await choose(p, ['a','b','c','a'][i]);
    await at(p, 'd2-first');
    if (i === 0) {
      await p.reload(); await p.locator('[data-reader-position="d2-first"]').waitFor();
      assert.equal(await position(p), 'd2-first'); checks.push('reload preserves first choice and reading position');
      await p.screenshot({ path: `${out}/390-decision.png` });
    }
    await choose(p, ['take','seek','leave','take'][i]);
    if (i === 0) {
      await p.getByText('친구들이 읽고 있어요.', { exact: false }).waitFor();
      assert.equal(await p.locator('.reader-discussion-choices strong').count(), 0);
      await p.locator('[data-reader="reread"][data-page="a2"]').click(); await idle(p);
      await p.reload(); await p.locator('[data-reader-position="a2"]').waitFor();
      while (!await p.locator('[data-reader="return"]').count()) await next(p);
      await p.locator('[data-reader="return"]').click(); await idle(p);
      checks.push('private first judgment; split reread and return survive reload');
      const departed = await p.evaluate(async () => { const r = (await import('/room-client.js')).roomClient; return { session: r.session, me: r.snapshot.me }; });
      await p.context().close();
      await teacher.locator('#help-1 summary').click();
      await teacher.locator(`[data-class-command="recover"][data-player="${departed.me}"]`).click();
      await teacher.locator('.recovery strong').nth(1).waitFor();
      const codes = await teacher.locator('.recovery strong').allTextContents();
      await teacher.locator('#hide-class-recovery').click();
      assert.equal(await teacher.locator('.recovery').count(), 0);
      const returned = await page(390); students[0] = returned;
      await returned.goto(`${origin}/#group`); await returned.locator('[data-action="entry-recover"]').click();
      await returned.locator('#room-code').fill(codes[0]); await returned.locator('#recovery-code').fill(codes[1]);
      await returned.getByRole('button', { name: '자리로 돌아가기' }).click();
      await returned.getByRole('heading', { name: '내 생각을 먼저 골랐어요' }).waitFor();
      const current = await returned.evaluate(async () => (await import('/room-client.js')).roomClient.snapshot);
      assert.equal(current.me, departed.me); assert.equal(current.current.reader.choices.first, 'a'); assert.equal(current.current.reader.choices.initial, 'take');
      const revoked = await fetch(`${origin}/api/rooms/${departed.session.code}?protocol=${departed.session.protocol}`, { headers: { Authorization: `Bearer ${departed.session.token}` } });
      assert.equal(revoked.status, 401);
      checks.push('teacher-issued recovery restores the same reader in a new browser and revokes the old token');

    }
  }
  for (const p of students) await settled(p, 'discuss');
  await students[0].waitForFunction(() => document.querySelectorAll('.reader-discussion-choices strong').length === 4);
  await students[0].screenshot({ path: `${out}/390-discussion.png` });
  const writer = students[0];
  await writer.locator('[data-reader="reread"][data-page="a2"]').click(); await idle(writer);
  await writer.locator('[data-reader="mark-passage"]').click();
  await writer.getByText('다시 볼 쪽을 표시했어요.', { exact: true }).waitFor();
  while (!await writer.locator('[data-reader="return"]').count()) await next(writer);
  await writer.locator('[data-reader="return"]').click(); await idle(writer);
  await writer.locator('.reader-personal-note-decision summary').click();
  await writer.locator('#reader-note-decision').fill('QA_PRIVATE_나는 왕자가 들려준 사정 때문에 골랐다.');
  await students[3].reload(); await students[3].locator('.reader-discussion-choices').waitFor({ state: 'attached' });
  await writer.waitForTimeout(2200);
  assert.equal(await writer.locator('#reader-note-decision').inputValue(), 'QA_PRIVATE_나는 왕자가 들려준 사정 때문에 골랐다.');
  await writer.reload(); await writer.locator('.reader-personal-note-decision summary').click();
  assert((await writer.locator('#reader-note-decision').inputValue()).includes('QA_PRIVATE_'));
  await writer.locator('.reader-personal-note-decision summary').click();
  await writer.locator('.reader-dialogue-help summary').click();
  assert((await writer.locator('.reader-dialogue-help').innerText()).includes('네 말은'));
  await writer.locator('.reader-dialogue-help summary').click();
  checks.push('marked passage and optional private memo survive polling/reload; friend-reason aid available');
  for (const p of students) await measure(p);
  await students[1].screenshot({ path: `${out}/320-discussion.png`, fullPage: true });
  await students[1].evaluate(() => { document.documentElement.style.setProperty('--read-scale', '2'); document.documentElement.dataset.contrast = 'contrast'; });
  await students[1].screenshot({ path: `${out}/320-200percent-discussion.png`, fullPage: true });
  assert(await students[1].evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await students[1].evaluate(() => { document.documentElement.style.removeProperty('--read-scale'); delete document.documentElement.dataset.contrast; });
  await teacher.locator('.class-actions [data-class-command="pause"]').click();
  await students[0].getByText('잠시 멈췄어요. 선생님이 다시 열어요.', { exact: false }).waitFor();
  assert(await students[0].locator('[data-reader="next"]').isDisabled());
  await teacher.locator('.class-actions [data-class-command="resume"]').click();
  for (const p of students) { await p.locator('[data-reader="next"]:not(:disabled)').click(); await idle(p); }
  await teacher.locator('[data-class-command="reading-advance"]:not(:disabled)').click();
  for (let i = 0; i < 4; i++) {
    const p = students[i]; await settled(p, 'final'); await p.locator('[data-reader-position="d2-final"]').waitFor();
    await choose(p, ['leave','take','seek','take'][i]);
  }
  for (const p of students) {
    for (let n = 0; n < 40; n++) {
      await p.locator('[data-reader="next"], [data-reading-room="compare-next"], .reader-waiting').first().waitFor();
      if (!await p.locator('[data-reader="next"]').count()) break;
      await next(p);
    }
  }
  for (const p of students) await settled(p, 'compare');
  await students[0].locator('[data-reading-room="compare-next"]').waitFor();
  await students[0].locator('[data-reading-room="compare-next"]').click(); await idle(students[0]);
  await students[0].locator('[data-reading-room="compare-previous"]').click(); await idle(students[0]);
  assert((await students[0].locator('.reader-turns').innerText()).includes('/3가지 결과'));
  for (const p of students) {
    for (let n = 0; n < 50 && !await p.locator('[data-reading-room="compare-done"]').count(); n++) {
      await measure(p); await p.locator('[data-reading-room="compare-next"]').click(); await idle(p);
    }
    await p.locator('[data-reading-room="compare-done"]').click(); await idle(p);
  }
  await students[1].screenshot({ path: `${out}/320-comparison.png` });
  await teacher.screenshot({ path: `${out}/teacher-checkpoint.png` });
  await teacher.locator('[data-class-command="reading-advance"]:not(:disabled)').click();
  checks.push('teacher pause/resume; discussion checkpoint; independent finals; paginated comparison; teacher opens original');
  for (const p of students) {
    await settled(p, 'original'); await p.locator('[data-reader-position="original"]').waitFor();
    await at(p, 'reflection'); await p.locator('[data-question="value"]').click(); await idle(p);
    await p.locator('[data-reader="reread"][data-page="o06"]').click(); await idle(p);
    await p.locator('[data-reader="reread"][data-page="o07"]').click(); await idle(p);
    await p.locator('[data-reader="mark-passage"]').click();
    while (!await p.locator('[data-reader="return"]').count()) await next(p);
    await p.locator('[data-reader="return"]').click(); await idle(p);
    await p.locator('.reader-personal-note-reflection-value summary').click();
    await p.locator('#reader-note-reflection-value').fill('QA_PRIVATE_도시의 판단과 천사의 선택이 다르게 보인다.');
    await p.locator('.reader-personal-note-reflection-value summary').click();
    if (p === students[0]) {
      // A deliberate copy is the only route from private notes to the separate submission field.
      await p.locator('.reader-personal-note-reflection-value summary').click();
      await p.locator('#reader-note-reflection-value').fill('학생이_제출을_선택한_메모');
      await p.locator('.reader-personal-note-reflection-value summary').click();
      const before = getTeacherWriting(store, code, store.classrooms[code].token).records.length;
      await p.locator('[data-class-writing-copy]').click();
      assert.equal(await p.locator('[data-class-writing-field]').inputValue(), '학생이_제출을_선택한_메모');
      assert.equal(getTeacherWriting(store, code, store.classrooms[code].token).records.length, before, 'copy is not submission');
      await p.locator('[data-class-writing-field]').fill('학생이_명시적으로_제출한_감상');
      await p.waitForTimeout(1800);
      assert.equal(getTeacherWriting(store, code, store.classrooms[code].token).records.length, before, 'typing is not submission');
      let loseWriting = true;
      await p.route('**/api/rooms/*/writing', async route => { if (loseWriting && route.request().method() === 'POST') { loseWriting = false; await route.fetch(); await route.abort('failed'); } else await route.continue(); });
      await p.locator('[data-reader=next]').click();
      await p.locator('[data-class-writing-status]', { hasText: '보내지 못했어요' }).waitFor();
      assert.equal(await position(p), 'reflection'); assert.equal(await p.locator('[data-class-writing-skip]').count(), 1);
      const r = getTeacherWriting(store, code, store.classrooms[code].token).records[0];
      assert.equal(r.revision, 1); assert.equal(r.reflections[0].text, '학생이_명시적으로_제출한_감상');
      assert.equal(r.reflections[0].source.page, 'o07');
      assert(r.reflections[0].source.blocks.every(b => b.label && b.kind));
      await p.unroute('**/api/rooms/*/writing'); await p.reload();
      await p.locator('[data-class-writing-status]', { hasText: '1회 제출' }).waitFor();
      assert.equal(getTeacherWriting(store, code, store.classrooms[code].token).records[0].revision, 1);
      assert.equal(await p.locator('[data-class-writing-field]').inputValue(), '학생이_명시적으로_제출한_감상');
      for (const size of [{width:320,height:740},{width:390,height:844},{width:820,height:1180},{width:1366,height:768}]) {
        await p.setViewportSize(size); await measure(p); assert.equal(await p.locator('[data-class-writing-field]').inputValue(), '학생이_명시적으로_제출한_감상');
        await p.screenshot({path: `${out}/submission-${size.width}.png`,fullPage:true});
      }
      checks.push('deep writing: private note copied explicitly, copying/typing send nothing; lost reply keeps reflection open; exact pending resend on reload; canonical o07 labels; four widths retain draft');
    }
    await next(p); await p.locator('[data-reader-position=finish]').waitFor(); assert.equal(await position(p), 'finish');
    const own = await p.evaluate(() => JSON.parse(localStorage.getItem('iyagi-literary-class-records-v1')));
    assert.equal(own.records.length, 1); assert(own.records[0].done);
    await p.reload(); await p.locator('[data-reader-position="finish"]').waitFor();
  }
  await teacher.locator('.group-stage').filter({ hasText: '4/4' }).waitFor();
  const collected = getTeacherWriting(store, code, store.classrooms[code].token);
  assert.equal(collected.records.length, 4); assert.equal(collected.records.filter(r => r.reflections.length).length, 1, 'other students private notes were not copied');
  await teacher.locator('#writing-load').click(); await teacher.locator('#writing-content > details > summary').first().click();
  await teacher.getByText('학생이_명시적으로_제출한_감상', {exact:true}).waitFor();
  const textDownload = teacher.waitForEvent('download'); await teacher.locator('#writing-download-text').click();
  const file = await textDownload, textStream = await file.createReadStream(), bytes = []; for await(const b of textStream)bytes.push(b);
  const teacherText = Buffer.concat(bytes).toString(); assert(teacherText.includes('학생이_명시적으로_제출한_감상')); assert(!teacherText.includes('QA_PRIVATE_'));
  await teacher.screenshot({path:`${out}/teacher-submitted-writing.png`,fullPage:true});
  checks.push('teacher sees and exports the one deliberately submitted reflection; four completed students do not imply four essays');
  await students[0].getByRole('link', { name: '내 읽기 기록', exact: true }).click();
  await students[0].locator('.reader-record summary').click();
  assert((await students[0].locator('.reader-personal-record').allTextContents()).join('').includes('QA_PRIVATE_'));
  const download = students[0].waitForEvent('download'); await students[0].getByRole('button', { name: '기록 내려받기' }).click();
  const downloaded = await download;
  assert.equal(downloaded.suggestedFilename(), '행복한왕자-내읽기기록.json');
  const stream = await downloaded.createReadStream(), chunks = []; for await (const chunk of stream) chunks.push(chunk);
  const exported = JSON.parse(Buffer.concat(chunks).toString());
  assert(exported.records[0].privateNotes.decision.memo.includes('QA_PRIVATE_'));
  assert.equal(exported.records.length, 1);
  students[0].once('dialog', d => d.accept());
  await students[0].locator('[data-reading-room="clear-record-note"][data-slot="decision"]').click();
  assert(!(await students[0].locator('.reader-personal-record').allTextContents()).join('').includes('왕자가 들려준 사정 때문에'));
  students[0].once('dialog', d => d.accept());
  await students[0].locator('[data-reading-room="clear-device-notes"]').click();
  checks.push('own notes remain available in records and private download; individual and device-wide cleanup clicked');
  checks.push('all four complete original reading/reflection; separate own records and download survive reload');
  await students[0].evaluate(() => localStorage.setItem('iyagi-literary-class-records-v1', 'keep-invalid-original'));
  await students[0].reload(); await students[0].getByText('기존 읽기 기록을 열지 못했어요.', { exact: false }).waitFor();
  assert.equal(await students[0].evaluate(() => localStorage.getItem('iyagi-literary-class-records-v1')), 'keep-invalid-original');
  checks.push('invalid local record is preserved instead of overwritten');
  await students[1].route('**/literary-reader-data.json', async route => { const response = await route.fetch(); const value = await response.json(); value.pages[0].title += ' changed'; await route.fulfill({ response, json: value }); });
  await students[1].reload(); await students[1].getByRole('heading', { name: '작품 판본을 확인해 주세요' }).waitFor();
  assert.equal(await students[1].locator('[data-reader="next"]').count(), 0);
  checks.push('mismatched manuscript cannot submit against old classroom digest');
  assert(layout.every(row => row.horizontal <= 1), JSON.stringify(layout.filter(row => row.horizontal > 1)));
  assert(!posted.some(body => body.includes('QA_PRIVATE_')), 'personal prose must never be posted');
  assert(!JSON.stringify(store.rooms).includes('QA_PRIVATE_'));
  checks.push('private evidence/memos absent from all POSTs and server rooms; original paired passages return to same question');
  assert.deepEqual(errors, []);
  await writeFile(`${out}/evidence.json`, JSON.stringify({ result: 'pass', checks, errors, layout, maximumVertical: Math.max(...layout.map(row => row.vertical)) }, null, 2));
  console.log('Reading class browser: pass');
} catch (error) {
  for (let i = 0; i < students.length; i++) await students[i].screenshot({ path: `${out}/failure-${i}.png` }).catch(() => {});
  const debug = await Promise.all(students.map(p => p.evaluate(async () => { const r = (await import('/room-client.js')).roomClient; return { route: location.hash, error: r.error, errorKind: r.errorKind, stage: r.snapshot?.stage, state: r.snapshot?.current, dom: document.querySelector('#experience')?.innerText }; })));
  await writeFile(`${out}/failure.json`, JSON.stringify({ error: error.stack, checks, errors, debug }, null, 2)); console.error(error); process.exitCode = 1;
} finally { await browser.close(); server.closeAllConnections(); await new Promise(r => server.close(r)); }
