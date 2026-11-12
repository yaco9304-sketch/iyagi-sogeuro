// The ruby is in the swallow's beak while the opening text says so, on the table once the scene says it was set down,
// and the window is empty in the two endings where the text says the swallow has gone.
// Real buttons in headless Chrome emulation, port 0 and an in-memory store. Not a Pad, Safari or pupils.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { experienceStorageKey } from '../dist/experience-records.js';
import { openSoloBook } from './book-selection-journey.mjs';

const out = process.env.IYAGI_QA_OUTPUT; assert(out, 'IYAGI_QA_OUTPUT must identify the evidence folder'); await mkdir(out, { recursive: true });
const server = createServer({ store: new RoomStore() });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const proof = { scope: 'Real buttons in Chrome emulation, port 0, in-memory store. Not a Pad, Safari or pupils.', checks: [], errors: [] };
const arrival = 'assets/scenes/seamstress-arrival-pov-v6.webp', table = 'assets/scenes/seamstress-table-pov-v6.webp', departed = 'assets/scenes/seamstress-departed-pov-v3.webp';

async function newPage(viewport = { width: 1180, height: 820 }) {
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.on('pageerror', error => proof.errors.push(error.message));
  page.on('dialog', dialog => dialog.accept());
  return page;
}
const character = (page, action) => page.locator(`[data-character="${action}"]`).click();
const shown = page => page.locator('.palace-stage-backdrop').evaluate(async img => { await img.decode().catch(() => {}); return { src: img.getAttribute('src'), loaded: img.complete && img.naturalWidth > 0 }; });
const stageLabel = page => page.locator('.palace-stage').getAttribute('aria-label');
async function expectArt(page, src, name) {
  assert.deepEqual(await shown(page), { src, loaded: true }, name);
  await page.screenshot({ path: join(out, `${name}.png`) });
  proof.checks.push({ name, src });
}
async function say(page, id) { await page.locator(`[name="character-action"][value="${id}"]`).check(); await character(page, 'commit'); }

try {
  const page = await newPage();
  await page.goto(origin); await page.locator('[data-mode="solo"]').click();
  await openSoloBook(page, 'happy-prince-v1');
  await page.locator('[name="role"][value="prince-mother"]').check();
  await page.locator('[data-action="start-solo"]').click();
  await page.locator('[data-character-page="opening"]').waitFor();
  assert.match(await page.locator('.palace-scene-copy').innerText(), /붉은 보석을 문 제비/);
  await expectArt(page, arrival, 'solo-opening');
  assert.match(await stageLabel(page), /물고/);

  await character(page, 'begin');
  assert.match(await page.locator('.character-scene-context').innerText(), /보석을 내려놓고 말한다/);
  await expectArt(page, table, 'solo-first-turn');
  assert.match(await stageLabel(page), /탁자 위/);

  // 처음 상황 다시 읽기 shows the opening text again, so it shows the opening picture; going back returns to the table.
  await character(page, 'context');
  await page.locator('[data-character-page="opening"]').waitFor();
  await expectArt(page, arrival, 'solo-reread-opening');
  await page.reload();
  await page.locator('[data-record-action="resume"]').count().then(n => assert.equal(n, 0, 'nothing meaningful is saved before a first choice'));
  await page.locator('[data-character-page="opening"]').waitFor();
  await expectArt(page, arrival, 'solo-reread-after-reload');
  await character(page, 'begin');

  await say(page, 'pm-ask');
  await expectArt(page, table, 'solo-second-turn');
  await page.reload();
  await page.locator('[data-record-action="resume"]').click();
  await expectArt(page, table, 'solo-restored-play');

  await character(page, 'context');
  await page.locator('[data-character-page="opening"]').waitFor();
  await expectArt(page, arrival, 'solo-context-mid-conversation');
  await page.reload();
  await page.locator('[data-record-action="resume"]').click();
  await page.locator('[data-character-page="opening"]').waitFor();
  await expectArt(page, arrival, 'solo-restored-context');
  await character(page, 'begin');
  await expectArt(page, table, 'solo-context-return');

  await say(page, 'pm-message');
  assert.match(await page.locator('.character-scene-context').innerText(), /탁자 위 골무 옆에 붉은 보석/);
  assert.match(await page.locator('.character-scene-context').innerText(), /창문 밖으로 날아간다/);
  await expectArt(page, departed, 'solo-ending-message');
  await page.reload();
  await page.locator('[data-record-action="resume"]').click();
  await expectArt(page, departed, 'solo-restored-ending-message');

  await character(page, 'original');
  await page.locator('[data-character-page="original"]').waitFor();
  assert.equal(await page.locator('.palace-stage-backdrop').count(), 0, 'the source reading carries no experience picture');
  const saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key)).records.find(record => record.role === 'prince-mother'), experienceStorageKey);
  assert.match(saved.script, /^seamstress-conversation-v1#/);
  proof.script = saved.script;
  await page.context().close();

  // The other two endings: the swallow stays at the bedside in one and has left in the other.
  for (const [ending, last, text, src] of [['bedside', 'pm-pause', /날개로 바람을 보내는 동안/, table], ['needle', 'pm-work', /제비가 떠난 창가/, departed]]) {
    const other = await newPage();
    await other.goto(`${origin}/#character-experience:happy-prince-v1/prince-mother`);
    await character(other, 'begin');
    await say(other, 'pm-fan'); await say(other, last);
    assert.match(await other.locator('.character-scene-context').innerText(), text, ending);
    await expectArt(other, src, `solo-ending-${ending}`);
    await other.context().close();
  }

  // The same shared picture code in a teacher class. Nothing in the room or its manuscript is touched.
  const teacher = await newPage({ width: 1366, height: 900 });
  await teacher.goto(`${origin}/classroom.html`);
  await teacher.locator('[name=episode][value="happy-prince-v1"]').check();
  await teacher.locator('[name=role][value="prince-mother"]').check();
  await teacher.fill('#teacher-groups', '1');
  await teacher.locator('#teacher-create button[type=submit]').click();
  await teacher.locator('.join-code').waitFor();
  const code = (await teacher.locator('.join-code').innerText()).trim();
  const students = [];
  for (let i = 0; i < 4; i++) {
    const p = await newPage();
    students.push(p);
    await p.goto(origin); await p.locator('[data-class-entry]').click();
    await p.fill('#class-code-input', code); await p.locator('#class-code button').click();
    await p.fill('#class-name', `친구${i}`); await p.selectOption('#class-group', '1'); await p.locator('#class-join button').click();
    await p.locator('[data-dialogue=ready]').click();
  }
  await teacher.locator('[data-class-command=start]').click();
  const student = students[0];
  await student.locator('[data-character="begin"]').waitFor({ timeout: 20000 });
  await expectArt(student, arrival, 'class-opening');
  await character(student, 'begin');
  await student.locator('.palace-stage-backdrop').waitFor();
  await expectArt(student, table, 'class-first-turn');
  for (const p of [teacher, ...students]) await p.context().close();

  // A neighbouring role in the same book and a role in another book are not touched by the moment argument.
  for (const [episode, role, opening, src] of [['happy-prince-v1', 'prince-statue', 'assets/scenes/prince-swallow-pov-v1.webp', 'assets/scenes/prince-swallow-pov-v1.webp'], ['honggildong-v3', 'father', 'assets/scenes/father-gildong-pov-v1.webp', 'assets/scenes/father-gildong-pov-v1.webp'], ['emperor-clothes-v1', 'emperor-parent', 'assets/scenes/parent-child-pov-v1.webp', 'assets/scenes/parent-child-pov-v1.webp']]) {
    const other = await newPage();
    await other.goto(`${origin}/#character-experience:${episode}/${role}`);
    await other.locator('[data-character-page="opening"]').waitFor();
    assert.equal((await shown(other)).src, opening, role);
    await character(other, 'begin');
    assert.equal((await shown(other)).src, src, role);
    proof.checks.push({ name: `other-role-${role}`, src });
    await other.context().close();
  }
  assert.deepEqual(proof.errors, []);
  proof.result = 'pass';
} catch (error) {
  proof.result = 'fail'; proof.failure = error.stack; process.exitCode = 1;
  console.error(error);
} finally {
  await writeFile(join(out, 'evidence.json'), JSON.stringify(proof, null, 2));
  await browser.close(); server.closeAllConnections(); await new Promise(resolve => server.close(resolve));
}
console.log(`Seamstress ruby states: ${proof.checks.length} checks, result: ${proof.result}.`);
