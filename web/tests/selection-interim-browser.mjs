// Real browser journeys for what the interim build saved. No record or room is hand-written:
// solo: the interim frontend bytes are replayed through real buttons, then the current frontend resumes the record.
// class: a temporary copy of the interim build (server and frontend) opens a class and starts it, saving to a temporary
// rooms file. The current build then loads that file on the same origin and finishes the lesson.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { experienceStorageKey } from '../dist/experience-records.js';
import { openSoloBook } from './book-selection-journey.mjs';
import { firstSpeechVisibility } from './comparison-reading-visibility.mjs';

const out = process.env.IYAGI_QA_OUTPUT; assert(out, 'IYAGI_QA_OUTPUT must identify the evidence folder'); await mkdir(out, { recursive: true });
const web = resolve(fileURLToPath(new URL('..', import.meta.url)));
const claude = join(web, '../output/development/passage-selection-rationale-2026-11-09/final-application/claude');
const interimFrontend = join(claude, 'post-review/before'), closureBefore = join(claude, 'final-closure/before');
const interimSolo = 'tokki-palace-experience-v5#5831082a', correctedSolo = 'tokki-palace-experience-v5#345703e2', interimClass = 'tokki-court-class-v3#8a7bca43';
const interimLine = '왕께서 병을 고치실 수 있으니', correctedLine = '보탬이 되니';
const browser = await chromium.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const proof = { scope: 'Real interim build bytes and real UI actions; Chrome emulation only. Not a historical release package, Pad, Safari or pupils.', solo: null, class: null, errors: [], readable: [] };
const sizes = [{ width: 1180, height: 820 }, { width: 820, height: 1180 }, { width: 1366, height: 768 }];
async function newPage(options = {}) { const c = await browser.newContext({ viewport: sizes[0], reducedMotion: 'reduce', acceptDownloads: true, ...options }); const p = await c.newPage(); p.setDefaultTimeout(15000); p.on('pageerror', e => proof.errors.push(e.message)); return p; }
const records = p => p.evaluate(k => JSON.parse(localStorage.getItem(k)).records, experienceStorageKey);

async function soloJourney(origin) {
  const p = await newPage(); let interim = true;
  const bytes = new Map(await Promise.all(['tokki-experience.js', 'tokki-experience-data-v5r2.js'].map(async f => [f, await readFile(join(interimFrontend, f))])));
  const replayed = new Set();
  await p.route('**/*.js', async route => { const f = basename(new URL(route.request().url()).pathname); if (interim && bytes.has(f)) { replayed.add(f); await route.fulfill({ contentType: 'text/javascript', body: bytes.get(f) }); } else await route.continue(); });
  const palace = id => p.locator(`[data-palace="${id}"]`).click();
  await p.goto(origin); await p.locator('[data-mode="solo"]').click(); await openSoloBook(p, 'palace-draft-v4');
  await p.locator('[name="role"][value="rabbit"]').check(); await p.locator('[data-action="start-solo"]').click();
  await palace('opening-next'); await palace('enter');
  await p.locator('[name="palace-action"][value="claim"]').check(); await palace('edit-speech'); await p.fill('#palace-authored', '중간 판본에서 쓴 토끼의 말'); await palace('commit');
  await p.locator('[name="palace-action"][value="ask-turtle"]').check(); await palace('commit');
  await p.locator('[name="palace-action"][value="escort"]').check(); await palace('commit');
  await p.locator('.palace-sheet[data-palace-page="ending"]').waitFor(); await palace('original');
  await palace('original-next'); await palace('original-next');
  assert((await p.locator('.palace-original').innerText()).includes(interimLine), 'the interim build reads its own wording');
  await palace('original-next'); await palace('original-next'); await p.locator('#palace-reflection').waitFor();
  await p.locator('[data-palace="topic"][data-topic="shore"]').click();
  await p.fill('#palace-reflection', '중간 판본에서 쓴 감상');
  await p.waitForFunction(([k, t]) => localStorage.getItem(k)?.includes(t), [experienceStorageKey, '중간 판본에서 쓴 감상']);
  const before = (await records(p)).find(r => r.kind === 'tokki-experience');
  assert.equal(before.script, interimSolo, 'the interim frontend actually saved the interim edition');
  await p.screenshot({ path: `${out}/solo-interim-frontend.png` });

  interim = false; await p.reload(); await p.locator('[data-record-action="resume"]').first().waitFor();
  assert.equal(await p.locator('[data-record-action="resume"]').count(), 1, 'the interim activity is offered for resuming');
  await p.locator('[data-record-action="resume"]').click(); await p.locator('#palace-reflection').waitFor();
  assert.equal(await p.inputValue('#palace-reflection'), '중간 판본에서 쓴 감상');
  await p.fill('#palace-reflection', '중간 판본에서 쓴 감상 · 이어서 씀');
  for (const size of sizes) { await p.setViewportSize(size); assert.equal(await p.inputValue('#palace-reflection'), '중간 판본에서 쓴 감상 · 이어서 씀'); }
  await p.setViewportSize(sizes[0]); await palace('reread');
  let text = await p.locator('.palace-original').innerText();
  assert(text.includes(interimLine), 'the resumed activity keeps its wording'); assert(!text.includes(correctedLine));
  await palace('original-next'); await palace('reading-return');
  await p.reload(); await p.locator('[data-record-action="resume"]').click(); await p.locator('#palace-reflection').waitFor();
  assert.equal(await p.inputValue('#palace-reflection'), '중간 판본에서 쓴 감상 · 이어서 씀');
  await p.screenshot({ path: `${out}/solo-interim-current-resume.png` });
  await p.locator('[data-record-action="finish-activity"]').click(); await p.locator('[data-palace-page="done"]').waitFor();
  const after = (await records(p)).find(r => r.id === before.id);
  assert.equal(after.script, interimSolo); assert.equal(after.status, 'finished'); assert.equal(after.attempt.state.history[0].speech, '중간 판본에서 쓴 토끼의 말'); assert.equal(after.responses.shore, '중간 판본에서 쓴 감상 · 이어서 씀');

  await p.goto(origin); await p.locator('[data-mode="solo"]').click(); await openSoloBook(p, 'palace-draft-v4');
  await p.locator('[name="role"][value="rabbit"]').check(); await p.locator('[data-action="start-solo"]').click();
  await palace('opening-next'); await palace('enter');
  for (const action of ['claim', 'ask-turtle', 'escort']) { await p.locator(`[name="palace-action"][value="${action}"]`).check(); await palace('commit'); }
  await p.locator('.palace-sheet[data-palace-page="ending"]').waitFor(); await palace('original'); await palace('original-next'); await palace('original-next');
  text = await p.locator('.palace-original').innerText();
  assert(text.includes(correctedLine), 'a new activity reads the corrected wording'); assert(!text.includes(interimLine));
  const fresh = (await records(p)).find(r => r.kind === 'tokki-experience' && r.id !== before.id);
  assert.equal(fresh.script, correctedSolo); assert((await records(p)).some(r => r.id === before.id && r.script === interimSolo), 'the interim record stays');
  proof.solo = { source: 'interim frontend bytes through real buttons', replayed: [...replayed], saved: before.script, resumed: after.script, newActivity: fresh.script };
  await p.context().close();
}

async function classJourney() {
  // The interim build: this checkout with the files it had before the correction and before this compatibility step.
  const dir = mkdtempSync(join(tmpdir(), 'iyagi-interim-build-')), build = join(dir, 'web'), file = join(dir, 'rooms.json'); mkdirSync(build);
  try {
    execFileSync('cp', ['-Rc', join(web, 'dist'), join(web, 'server'), join(web, 'server.js'), join(web, 'package.json'), build + '/']);
    symlinkSync(join(web, 'node_modules'), join(build, 'node_modules'));
    for (const f of ['tokki-experience-data-v5r2.js', 'tokki-experience.js', 'character-experience.js', 'tokki-experience.css', 'character-experience.css']) copyFileSync(join(interimFrontend, f), join(build, 'dist', f));
    for (const f of ['dialogue-activity.js', 'tokki-court-class.js']) copyFileSync(join(closureBefore, f), join(build, 'dist', f));
    copyFileSync(join(closureBefore, 'class-writing-store.js'), join(build, 'server/class-writing-store.js'));
    rmSync(join(build, 'dist/tokki-experience-data-v5r2-interim.js'));
    const old = { server: await import(join(build, 'server.js')), rooms: await import(join(build, 'server/room-store.js')) };
    const oldStore = new old.rooms.RoomStore({ file }), oldServer = old.server.createServer({ store: oldStore });
    await new Promise(r => oldServer.listen(0, '127.0.0.1', r));
    const port = oldServer.address().port, origin = `http://127.0.0.1:${port}`;
    const teacher = await newPage({ viewport: { width: 1366, height: 900 } }); teacher.on('dialog', d => d.accept());
    await teacher.goto(origin + '/classroom.html'); await teacher.locator('[name=episode][value="palace-draft-v4"]').check(); await teacher.locator('[name=role][value="rabbit"]').check(); await teacher.fill('#teacher-groups', '1');
    await teacher.locator('#teacher-create button[type=submit]').click(); await teacher.locator('.join-code').waitFor();
    const code = (await teacher.locator('.join-code').innerText()).trim(), roomCode = oldStore.classrooms[code].groups[0];
    assert.equal(oldStore.classrooms[code].activityVersion, 'tokki-court-dialogue-v3'); assert.equal(oldStore.rooms[roomCode].contentDigest, interimClass, 'the interim build opened the interim manuscript');
    const ref = p => p.evaluate(async () => { window.__c = (await import('/room-client.js')).roomClient; });
    const stage = async (p, v) => { await ref(p); await p.evaluate(() => window.__c.poll()); await p.waitForFunction(x => window.__c.snapshot?.stage === x, v); await p.waitForFunction(() => !window.__c.busy); };
    const act = async (p, x) => { await p.locator(`[data-dialogue=${x}]`).click(); await p.waitForFunction(() => !window.__c.busy); };
    const choose = async (p, x) => { await p.locator(`[name=character-action][value="${x}"]`).check(); await p.locator('[data-character=commit]').click(); await p.waitForFunction(() => !window.__c.busy); };
    const students = [];
    for (let i = 0; i < 4; i++) { const p = await newPage(); students.push(p); await p.goto(origin); await p.locator('[data-class-entry]').click(); await p.fill('#class-code-input', code); await p.locator('#class-code button').click(); await p.fill('#class-name', '친구' + i); await p.selectOption('#class-group', '1'); await p.locator('#class-join button').click(); await p.locator('[data-dialogue=ready]').waitFor(); await ref(p); await act(p, 'ready'); }
    await teacher.locator('[data-class-command=start]').click();
    for (const p of students) { await stage(p, 'first'); await p.locator('[data-character=begin]').click(); }
    for (const p of students) await choose(p, 'claim');
    for (const p of students) await stage(p, 'discuss');
    await oldServer.closeAllConnections(); await new Promise(r => oldServer.close(r));
    const saved = JSON.parse(await readFile(file, 'utf8'));
    assert.equal(saved.rooms[roomCode].contentDigest, interimClass, 'the saved room holds the interim digest');

    // The current build, same origin and rooms file: what a restart of the server does to an open lesson.
    const store = new RoomStore({ file }), server = createServer({ store });
    await new Promise(r => server.listen(port, '127.0.0.1', r));
    const privateText = '실제작성_중간판본', thought = '내느낌_중간판본', requests = [];
    try {
      await teacher.reload(); await teacher.locator('.join-code').waitFor();
      assert.equal(store.rooms[roomCode].contentDigest, interimClass); await teacher.locator('[data-class-command=resume][data-group="1"]').click();
      for (const p of students) { p.on('request', r => { if (r.url().includes('/api/')) requests.push({ url: r.url(), body: r.postData() || '' }); }); await p.reload(); await stage(p, 'discuss'); }
      const a = students[0];
      for (const p of students) await act(p, 'discussion-done');
      for (const p of students) await stage(p, 'final');
      await a.locator('[name=character-action][value="claim"]').check(); await a.locator('[data-character=edit]').click(); await a.fill('#character-authored', privateText); await a.locator('[data-character=commit]').click(); await a.waitForFunction(() => !window.__c.busy);
      for (const p of students.slice(1)) await choose(p, 'claim');
      for (const p of students) await stage(p, 'branch');
      for (let i = 0; i < 4; i++) { const p = students[i]; for (let n = 0; n < 6 && !await p.locator('[data-dialogue=read]').count(); n++) { const radio = p.locator('[name=character-action]').first(); await radio.check(); await p.locator('[data-character=commit]').click(); await p.waitForFunction(() => !window.__c.busy); await p.waitForTimeout(80); } await p.locator('[data-dialogue=read]').waitFor(); if (i === 0) await p.fill('#character-reflection', thought); await act(p, 'read'); }
      for (const p of students) await stage(p, 'compare');
      assert.equal((await a.evaluate(() => window.__c.snapshot.contentDigest)), interimClass);
      await a.locator('.character-extra-readings > summary').click(); await a.locator('[data-character=topic][data-topic="2"]').click(); await a.locator('[data-comparison-pane=source]').click();
      let text = await a.locator('[data-comparison-panel=source]').innerText();
      assert(text.includes('요술인 줄 몰랐더냐')); assert(text.includes('먼저 수궁에 돌아가'), 'the class keeps the wording it opened with');
      for (const size of sizes) { await a.setViewportSize(size); await a.evaluate(() => { document.querySelector('#experience').scrollTop = 0; document.querySelector('[data-comparison-panel=source]').scrollTop = 0; }); const seen = await firstSpeechVisibility(a); proof.readable.push({ tag: 'class-interim-later', ...size, ...seen }); assert(seen.whole || seen.lines >= 2, `${size.width}x${size.height}: ${seen.lines}`); await a.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); await a.waitForTimeout(400); await a.screenshot({ path: `${out}/class-interim-later-${size.width}x${size.height}.png` }); }
      await a.setViewportSize(sizes[0]);
      await a.locator('[data-comparison-panel=source] [data-character=source-prev]').click();
      text = await a.locator('[data-comparison-panel=source]').innerText();
      assert(text.includes(interimLine), 'the earlier page keeps the wording too'); assert(!text.includes(correctedLine));
      await a.locator('[data-character=topic][data-topic="0"]').click();
      for (const p of students) await act(p, 'compare-done');
      for (const p of students) await stage(p, 'wrap');
      assert.equal(await a.inputValue('#character-reflection'), thought);
      await a.reload(); await ref(a); await stage(a, 'wrap'); assert.equal(await a.inputValue('#character-reflection'), thought);
      for (const p of students) await act(p, 'done');
      const local = (await a.evaluate(k => JSON.parse(localStorage.getItem(k)).records, 'iyagi-class-dialogue-records-v1')).find(r => r.kind === 'classroom-dialogue');
      assert.equal(local.script, interimClass, 'the device record names the manuscript the class read');
      await teacher.locator('#writing-load').click(); await teacher.locator('#writing-content details').first().waitFor(); await teacher.locator('#writing-content details').first().evaluate(e => e.open = true);
      const shown = await teacher.locator('#writing-content').textContent(); assert(shown.includes(privateText)); assert(shown.includes(thought));
      const download = teacher.waitForEvent('download'); await teacher.locator('#writing-download').click();
      const submitted = JSON.parse(await readFile(await (await download).path(), 'utf8'));
      assert(submitted.records.some(r => r.script === interimClass && r.speeches.some(x => x.text === privateText) && r.reflections.some(x => x.text === thought)));
      await writeFile(`${out}/class-interim-teacher-collection.json`, JSON.stringify(submitted, null, 2));
      await teacher.locator('#class-ending > summary').click(); await teacher.locator('#class-ending [data-class-command=close]').click(); await teacher.locator('#class-forget').waitFor(); assert.equal(store.classrooms[code].closed, true);
      assert(!requests.some(r => !r.url.endsWith('/writing') && (r.body.includes(privateText) || r.body.includes(thought))), 'private writing goes only to the writing endpoint');
      proof.class = { source: 'interim build copy created the room; current build loaded its rooms file', roomDigest: store.rooms[roomCode].contentDigest, recordScript: local.script, submittedScript: submitted.records.map(r => r.script), privateTextOutsideWritingEndpoint: false };
      for (const p of [...students, teacher]) await p.context().close();
    } finally { server.closeAllConnections(); await new Promise(r => server.close(r)); }
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

try {
  const store = new RoomStore(), server = createServer({ store }); await new Promise(r => server.listen(0, '127.0.0.1', r));
  try { await soloJourney(`http://127.0.0.1:${server.address().port}`); console.log('interim solo: pass'); } finally { server.closeAllConnections(); await new Promise(r => server.close(r)); }
  await classJourney(); console.log('interim class: pass');
  assert.deepEqual(proof.errors, []); proof.result = 'pass';
} catch (error) {
  proof.result = 'fail'; proof.error = error.stack; process.exitCode = 1; console.error(error);
  for (const [i, p] of browser.contexts().flatMap(c => c.pages()).entries()) await p.screenshot({ path: `${out}/failure-${i}.png`, fullPage: false }).catch(() => {});
} finally { await writeFile(`${out}/evidence.json`, JSON.stringify(proof, null, 2)); await browser.close(); }
