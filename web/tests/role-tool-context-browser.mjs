// Main independent verification: wait for the new story DOM after hash navigation, then inspect the tool.
// The character tool shows the situation and knowledge of the manuscript the current page actually plays (phase K step B follow-up).
// Synthetic Chrome, in-memory store, port 0. Usage: IYAGI_QA_OUTPUT=<dir> node tests/role-tool-context-browser.mjs
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { createClassroom, joinClassroom } from '../server/classroom-store.js';
import { rosterVersion } from '../dist/dialogue-activity.js';
import { roleActivityInfo } from '../dist/role-activity-info.js';
import { openSoloBook } from './book-selection-journey.mjs';
import { chooseInterpretation } from './reading-steps.mjs';

const out = process.env.IYAGI_QA_OUTPUT; assert(out); await mkdir(out, { recursive: true });
const store = new RoomStore(), server = createServer({ store }); await new Promise(done => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const checks = [], errors = [];
const mayorNew = roleActivityInfo('happy-prince-v1', 'prince-mayor'), mayorShared = roleActivityInfo('happy-prince-v1', 'prince-mayor', { shared: true });
const brotherNew = roleActivityInfo('honggildong-v3', 'brother'), brotherShared = roleActivityInfo('honggildong-v3', 'brother', { shared: true });
const swallow = roleActivityInfo('happy-prince-v1', 'prince-swallow');
async function open(session) {
  const context = await browser.newContext({ viewport: { width: 1366, height: 900 }, reducedMotion: 'reduce' });
  if (session) await context.addInitScript(value => sessionStorage.setItem('iyagi-room-v1', value), JSON.stringify(session));
  const page = await context.newPage(); page.setDefaultTimeout(12000); page.on('pageerror', e => errors.push(e.message));
  return page;
}
const tool = page => page.locator('#tool-characters').textContent();
async function showTool(page, name) {
  await page.locator('.tools-launcher').click();
  await page.locator('#tools-dialog details:has(#tool-characters) > summary').click();
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: false });
}
function expectIn(text, info, label) {
  assert(text.includes(info.situation), `${label}: situation`); assert(text.includes(info.knowledge), `${label}: knowledge`);
}
try {
  // 1. Solo book page: starting the mayor leads to the new one-turn manuscript.
  let page = await open();
  await page.goto(`${origin}/#solo`); await openSoloBook(page, 'happy-prince-v1');
  let text = await tool(page);
  expectIn(text, mayorNew, 'solo book'); assert(!text.includes(mayorShared.knowledge), 'solo book: no prince-gift knowledge for the new mayor');
  await showTool(page, 'solo-book-happy-prince'); checks.push({ context: '#solo book page', mayor: 'new manuscript' });

  // 2. The short story (swallow) plays the shared scenes, including the shared mayor scene.
  await page.locator('#tools-dialog').evaluate(d => d.close());
  await page.locator('[name=role][value=prince-swallow]').check(); await page.locator('[data-action=start-solo]').click();
  await page.waitForURL(/#story$/);
  await page.locator('#experience h1').filter({ hasText: '동상 아래의 제비' }).waitFor();
  text = await tool(page);
  expectIn(text, mayorShared, 'short story'); assert(!text.includes(mayorNew.knowledge)); assert(text.includes(swallow.knowledge));
  await showTool(page, 'short-story-swallow'); checks.push({ context: '#story', mayor: 'shared scene' });

  // 3. Complete the actual short route and close the tool dialog before reading the stored record.
  await page.keyboard.press('Escape');
  for(let i=0;i<4;i++){
    if(await page.locator('[name=choice]').count()) { await page.locator('[name=choice]').first().check();await page.locator('[data-action=confirm]').click(); }
    else await page.locator('[data-action=program]').click();
    await page.locator('[data-action=next]').click();
  }
  await chooseInterpretation(page);await page.locator('[data-action=finish]').click();
  const id = await page.evaluate(() => JSON.parse(localStorage.getItem('iyagi-attempts-v1')).activeId);
  await page.goto(`${origin}/#record:${id}`); await page.locator('.reading-card, article').first().waitFor();
  text = await tool(page); expectIn(text, mayorShared, 'story record');
  checks.push({ context: '#record:', mayor: 'shared scene' });
  await page.context().close();

  // 4. A friend room (same-character) with the mayor: shared scene.
  for (const [episode, role, shared, fresh] of [['happy-prince-v1', 'prince-mayor', mayorShared, mayorNew], ['honggildong-v3', 'brother', brotherShared, brotherNew]]) {
    const host = store.create({ nickname: '진행자', protocol: 4, episode, requestId: randomUUID() }), code = host.snapshot.code;
    const s = store.get(code, host.token, 4);
    store.command(code, host.token, { type: 'set-role', role, protocol: 4, activityVersion: s.activityVersion, instanceId: s.instanceId, contentDigest: s.contentDigest, requestId: randomUUID(), round: s.round, beat: s.beat, configEpoch: s.configEpoch, version: s.version });
    page = await open({ code, token: host.token, protocol: 4 });
    await page.goto(`${origin}/#room`); await page.locator('.role-picker, .finish-role').first().waitFor();
    text = await tool(page);
    expectIn(text, shared, `friend room ${role}`); assert(!text.includes(fresh.knowledge), `friend room ${role}: not the new manuscript`);
    await showTool(page, `friend-room-${role}`); checks.push({ context: '#room same-character', role, info: 'shared scene' });
    await page.context().close();
  }

  // 5. A new teacher class for the mayor (current edition v2, same text as v1) plays the one-turn manuscript; the tool launcher is hidden there, and its content matches.
  const teacher = createClassroom(store, { episode: 'happy-prince-v1', role: 'prince-mayor', groups: 1, requestId: randomUUID(), rosterVersion, activityVersion: 'mayor-grounded-dialogue-v2', writingVersion: 'class-writing-v1' });
  const student = joinClassroom(store, teacher.snapshot.code, { group: 1, nickname: '학생', protocol: 8, requestId: randomUUID() });
  page = await open({ code: student.snapshot.code, token: student.token, protocol: 8 });
  await page.goto(`${origin}/#room`); await page.locator('[data-dialogue=ready]').waitFor();
  assert(await page.locator('.tools-launcher').isHidden());
  text = await tool(page); expectIn(text, mayorNew, 'teacher class'); assert(!text.includes(mayorShared.knowledge));
  checks.push({ context: '#room dialogue class', launcherHidden: true, mayor: 'new manuscript' });
  await page.context().close();

  // 6. The new solo experience itself: launcher hidden, content of the new manuscript.
  page = await open();
  await page.goto(`${origin}/#character-experience:happy-prince-v1/prince-mayor`); await page.locator('[data-character-version="mayor-grounded-conversation-v2"]').waitFor();
  assert(await page.locator('.tools-launcher').isHidden());
  text = await tool(page); expectIn(text, mayorNew, 'new solo');
  checks.push({ context: '#character-experience mayor', launcherHidden: true, mayor: 'new manuscript' });
  await page.context().close();
  assert.deepEqual(errors, []);
} catch (error) {
  checks.push({ failed: error.stack });
  for (const [index, p] of browser.contexts().flatMap(c => c.pages()).entries()) await p.screenshot({ path: `${out}/failure-${index}.png`, fullPage: true }).catch(() => {});
  throw error;
} finally {
  await writeFile(`${out}/evidence.json`, JSON.stringify({ origin, checks, errors, scope: 'synthetic Chrome; character tool in solo book page, short story, story record, friend rooms (mayor, brother), new teacher class, new solo; no actual student or native device claim' }, null, 2));
  await browser.close(); server.closeAllConnections(); await new Promise(done => server.close(done));
}
