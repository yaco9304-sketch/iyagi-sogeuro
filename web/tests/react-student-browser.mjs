import { answerEndingLens, openDecision, openSpeech, sendAction } from './ensemble-student-journey.mjs';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { createClassroom, joinClassroom, classroomCommand } from '../server/classroom-store.js';
import { ensembleWorks } from '../dist/ensemble-content.js';
import { createEnsembleWorld, ensembleChoices, ensembleNode, ensembleStep } from '../dist/ensemble-engine.js';

const out = process.env.IYAGI_QA_OUTPUT; assert(out); await mkdir(out, { recursive: true });
const store = new RoomStore(), server = createServer({ store });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`, browser = await chromium.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const report = { scope: 'Chrome emulation and actual CDP IME input; memory API; no physical devices or student observation', works: [], errors: [] };
async function pageFor() { const context = await browser.newContext({ viewport: { width: 1024, height: 768 } }), page = await context.newPage(); page.on('pageerror', error => report.errors.push(error.message)); return page; }
function complete(id) { let world = createEnsembleWorld(id, ['me', 'partner']); while (world.node !== 'end') { assert(world.revision < 80); world = ensembleStep(world, ensembleNode(world).actor, ensembleChoices(world)[0].id); } return world; }
try {
  for (const id of Object.keys(ensembleWorks)) {
    const page = await pageFor(), record = { id: `react-${id}`, world: complete(id) }, key = `iyagi-ensemble-solo-v1:${id}:seat0`;
    await page.goto(base); await page.evaluate(({ key, record }) => localStorage.setItem(key, JSON.stringify(record)), { key, record });
    await page.goto(`${base}/ensemble.html?solo=${id}&seat=0`); await page.locator('#open-reading').click();
    await page.locator('#reading:modal').waitFor(); await page.keyboard.press('Escape');
    await page.waitForFunction(() => document.activeElement.id === 'open-reading');
    await page.locator('[data-do=read]').click(); await page.locator('#source-scene').selectOption('0');
    await page.locator('#open-reading').click();
    const pick = page.locator('#reading [data-source-pick]').first();
    const marked = await pick.getAttribute('data-source-pick'); assert(marked);
    await pick.click();
    await page.waitForFunction(() => document.activeElement.id === 'reflection-title' && !document.querySelector('#reading').open);
    // evidence-v1: what the marked line shows is required before the thought.
    await page.locator('#reflection-meaning').fill('짚은 말에서 인물의 처지를 알 수 있다.');
    if (id === 'palace-draft-v4') {
      await page.locator('#reflection-text').fill('   '); await page.locator('#reflection .primary').click();
      assert.equal(await page.locator('#submitted-thought').count(), 0);
      assert.equal(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).world.reflections.me, key), undefined);
      assert((await page.locator('#error').innerText()).includes('생각을 적어 주세요'));
    }
    const text = `${ensembleWorks[id].title}의 말과 내가 한 행동을 함께 읽었다. 생각을 그대로 유지한 까닭도 적었다.`;
    await page.locator('#reflection-text').fill(text);
    if (id === 'palace-draft-v4') assert.equal(await page.locator('#error').innerText(), '');
    await page.evaluate(() => { window.qaTextNode = document.querySelector('#reflection-text'); });
    await page.setViewportSize({ width: 768, height: 1024 }); await page.evaluate(() => document.documentElement.style.setProperty('--read-scale', '2'));
    assert.equal(await page.locator('#reflection-text').inputValue(), text); assert(await page.evaluate(() => window.qaTextNode === document.querySelector('#reflection-text')));
    assert(!await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1));
    await page.reload(); await page.locator('#reflection-text').waitFor(); assert.equal(await page.locator('#reflection-text').inputValue(), text);
    assert((await page.locator('.source-selection').innerText()).includes('내가 짚은 말'));
    await answerEndingLens(page); await page.locator('#reflection .primary').click(); await page.locator('#submitted-thought').waitFor();
    const quote = await page.locator('.student-text + .small + blockquote').innerText(); assert(quote.length);
    await page.evaluate(({ id, key }) => { const saved = JSON.parse(localStorage.getItem(key)); localStorage.setItem(`ensemble-draft:${saved.id}:end`, JSON.stringify({ text: '다른 기기의 미제출 초안', sourceScene: 2, page: 0 })); }, { id, key });
    await page.reload(); await page.locator('#submitted-thought').waitFor(); assert.equal(await page.locator('.student-text + .small + blockquote').innerText(), quote);
    assert.equal(await page.locator('textarea,[data-source-pick]').count(), 0);
    assert.deepEqual(await page.evaluate(() => { const ids = [...document.querySelectorAll('[id]')].map(e => e.id); return ids.filter((id, index) => ids.indexOf(id) !== index); }), []);
    report.works.push({ id, sourceMark: marked, escapeFocus: true, rotationAnd200Percent: true, stableInputNode: true, draftReload: true, savedSceneBeatsConflictingDraft: true, submittedReadOnly: true }); await page.context().close();
  }

  const teacher = createClassroom(store, { episode: 'honggildong-v3', role: 'gildong', groups: 1, activityVersion: 'ensemble-v3', writingVersion: 'ensemble-writing-v1', requestId: crypto.randomUUID() });
  const students = Array.from({ length: 4 }, (_, i) => joinClassroom(store, teacher.snapshot.code, { group: 1, nickname: `조합검사${i}`, protocol: 9, requestId: crypto.randomUUID() }));
  for (const student of students) { const s = store.get(student.snapshot.code, student.token, 9); store.command(s.code, student.token, { protocol: 9, type: 'ready', ready: true, requestId: crypto.randomUUID(), version: s.version, activityVersion: s.activityVersion, instanceId: s.instanceId, contentDigest: s.contentDigest, round: s.round, beat: s.beat, configEpoch: s.configEpoch }); }
  const command = type => classroomCommand(store, teacher.snapshot.code, teacher.token, { type, requestId: crypto.randomUUID() }); command('start');
  const page = await pageFor(); await page.goto(base); await page.evaluate(session => sessionStorage.setItem('iyagi-room-v1', JSON.stringify(session)), { code: students[0].snapshot.code, token: students[0].token, protocol: 9 });
  await page.goto(base + '/ensemble.html'); await openDecision(page); await page.locator('[name=action]').first().check(); await openSpeech(page); await page.locator('#speech').fill('나는 ');
  await page.evaluate(() => { window.qaSpeechNode = document.querySelector('#speech'); });
  const cdp = await page.context().newCDPSession(page); await cdp.send('Input.imeSetComposition', { text: '한', selectionStart: 1, selectionEnd: 1 });
  const before = await page.locator('#speech').inputValue(); assert(before.includes('한'));
  const caret = await page.locator('#speech').evaluate(input => [input.selectionStart, input.selectionEnd]);
  command('pause'); await page.evaluate(async () => (await import('./room-client.js')).roomClient.poll()); await page.getByText('선생님이 잠시 멈췄어요.', { exact: true }).waitFor();
  assert.equal(await page.locator('#speech').inputValue(), before); assert(await page.evaluate(() => window.qaSpeechNode === document.querySelector('#speech') && document.activeElement === window.qaSpeechNode));
  assert.deepEqual(await page.locator('#speech').evaluate(input => [input.selectionStart, input.selectionEnd]), caret);
  await cdp.send('Input.insertText', { text: '한글 조합을 이어 썼다.' }); const composed = await page.locator('#speech').inputValue(); assert(composed.includes('한글 조합'));
  command('resume'); await page.evaluate(async () => (await import('./room-client.js')).roomClient.poll()); await page.locator('#act .primary:enabled').waitFor();
  assert.equal(await page.locator('#speech').inputValue(), composed);
  let lose = true; const requests = [];
  await page.route('**/api/rooms/*/commands', async route => { const body = route.request().postDataJSON(); if (body.type !== 'ensemble-action') return route.continue(); requests.push(body); if (lose) { lose = false; await route.fetch(); await route.abort(); } else await route.continue(); });
  await page.keyboard.press('Escape');
  await sendAction(page);
  await page.evaluate(async () => { window.qaRoom = (await import('./room-client.js')).roomClient; });
  await page.waitForFunction(() => !window.qaRoom.busy && window.qaRoom.snapshot?.current?.revision === 1);
  if (await page.locator('#retry-room').count()) await page.locator('#retry-room').click();
  await page.waitForFunction(() => !window.qaRoom.pending);
  const actual = store.get(students[0].snapshot.code, students[0].token, 9).current;
  assert.equal(actual.revision, 1); assert.equal(actual.events[0].speech, composed);
  assert(requests.length >= 1 && requests.length <= 2); if (requests.length === 2) assert.equal(requests[0].requestId, requests[1].requestId);
  report.ime = { actualComposition: true, pausePollPreservesNodeCaretAndText: true, resumePreservesText: true, lostResponseSingleCommit: true, requestCount: requests.length }; await page.context().close();
  assert.deepEqual(report.errors, []); report.passed = true;
} finally { await writeFile(`${out}/results.json`, JSON.stringify(report, null, 2)); await browser.close(); server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
console.log(JSON.stringify(report));
