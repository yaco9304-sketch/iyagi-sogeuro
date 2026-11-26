import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { episodes } from '../dist/episode-registry.js';
import { validExperienceRecord } from '../dist/experience-records.js';
import { openSoloBook, selectSoloRole } from './book-selection-journey.mjs';
import { ensembleWorks } from '../dist/ensemble-content.js';
const out = process.env.IYAGI_QA_OUTPUT; assert(out); await mkdir(out, { recursive: true });
const server = createServer({ store: new RoomStore() }); await new Promise(r => server.listen(0, '127.0.0.1', r));
const offline = process.env.IYAGI_LEGACY_USB === '1', base = offline ? new URL('../build/usb/index.html', import.meta.url).href : `http://127.0.0.1:${server.address().port}/`, browser = await chromium.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const report = { scope: 'Chrome emulation; real JSX, current and historic routes, React reading/reflection; no student observation or physical devices', journeys: [], bookRoutes: [], errors: [], writes: [], externalRequests: [], offline };
async function fresh() { const context = await browser.newContext({ viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce' }), p = await context.newPage(); p.setDefaultTimeout(10000); p.on('pageerror', e => report.errors.push(e.message)); p.on('request', r => { if (r.method() === 'POST') report.writes.push(r.url()); if (offline && /^https?:/.test(r.url())) report.externalRequests.push(r.url()); }); return p; }
async function read(p) { for (let n = 0; n < 12 && await p.locator('[data-conversation=next]:visible').count(); n++) await p.locator('[data-conversation=next]').click(); }
async function entry(p) {
  await p.locator('[data-react-legacy-scene]').waitFor();
  if (await p.locator('[data-palace=begin]').count()) await p.locator('[data-palace=begin]').click();
  await read(p);
  await p.locator('[data-character=begin], [data-palace=opening-next]').click();
  while (await p.locator('[data-first-reading=next]').count()) await p.locator('[data-first-reading=next]').click();
  if (await p.locator('[data-first-reading=start]').count()) { await p.locator('#first-reading-note').fill('체험 전 원작에서 눈에 들어온 말'); await p.locator('[data-first-reading=start]').click(); }
  await read(p);
}
async function record(p) { return p.evaluate(() => JSON.parse(localStorage.getItem('iyagi-experience-records-v1')).records.find(r => r.status === 'active')); }
try {
  for (const work of episodes) for (const role of work.roles) {
    const p = await fresh(), rabbit = role.id === 'rabbit', prefix = rabbit ? 'palace' : 'character';
    await p.goto(`${base}#${rabbit ? 'tokki-experience' : `character-experience:${work.id}/${role.id}`}`); await entry(p);
    let authored = false;
    const radio = p.locator(`[name=${prefix}-action]:visible`).first(); await radio.check();
    const selected = await record(p); assert.equal(selected.attempt.state.history.length, 0, 'choosing only saves the choice');
    if (await p.locator(`[data-${prefix}=${rabbit ? 'edit-speech' : 'edit'}]`).count()) {
      authored = true; await p.locator(`[data-${prefix}=${rabbit ? 'edit-speech' : 'edit'}]`).click();
      const input = p.locator(`#${prefix}-authored`); await input.fill('내가 직접 보고 들은 일을 다시 생각하고 답할게요.');
      await p.evaluate(() => { window.qaLegacyInput = document.querySelector('textarea[name=speech]'); });
      await p.setViewportSize({ width: 768, height: 1024 }); await p.evaluate(() => document.documentElement.style.setProperty('--read-scale', '1.25'));
      assert(await p.evaluate(() => window.qaLegacyInput === document.querySelector('textarea[name=speech]')));
      assert.equal(await input.inputValue(), '내가 직접 보고 들은 일을 다시 생각하고 답할게요.');
      assert(!await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1));
      await p.keyboard.press('Escape'); await p.locator(`[data-${prefix}=${rabbit ? 'edit-speech' : 'edit'}]`).click();
      assert.equal(await input.inputValue(), '내가 직접 보고 들은 일을 다시 생각하고 답할게요.');
      await p.reload(); await p.locator('[data-record-action=resume]').click(); await p.locator('.conversation-writing-dialog:modal').waitFor(); assert.equal(await input.inputValue(), '내가 직접 보고 들은 일을 다시 생각하고 답할게요.');
      const commit = p.locator(`[data-${prefix}=commit]`); await commit.evaluate(button => { button.click(); button.click(); });
    } else await p.locator(`[data-${prefix}=commit]`).click();
    await p.locator('.conversation-stage').waitFor(); assert.equal((await record(p)).attempt.state.history.length, 1);
    for (let i = 0; i < 40; i++) {
      await read(p); if (await p.locator(`[data-${prefix}=original]`).count()) break;
      const options = p.locator(`[name=${prefix}-action]:visible`);
      if (await options.count()) { await options.first().check(); await p.locator(`[data-${prefix}=commit]`).click(); }
      else if (await p.locator('[data-palace=enter]').count()) await p.locator('[data-palace=enter]').click();
      else throw Error(`${role.id}: no next action`);
    }
    const result = await record(p); assert(validExperienceRecord(result));
    await p.locator(`[data-${prefix}=original]`).click(); await p.locator('.palace-original').waitFor(); assert.equal(await p.locator('[data-react-legacy-scene]').count(), 1);
    for (let i = 0; i < 15 && !await p.locator('.palace-reflection').count(); i++) await p.locator(`[data-${prefix}=${rabbit ? 'original-next' : 'next'}]`).click();
    await p.locator('[data-reflection=resources]').click();
    const memory = p.locator('dialog:modal .first-reading-memory'); if (await memory.count()) { await memory.locator('summary').first().click(); assert((await memory.innerText()).includes('체험 전 원작에서 눈에 들어온 말')); }
    await p.keyboard.press('Escape');
    if (role.id === 'father') await p.screenshot({ path: `${out}/father-reflection-boundary.png`, fullPage: true });
    report.journeys.push({ work: work.id, role: role.id, authored, stableNodeAndRotation: authored, draftEscapeAndReload: authored, singleCommit: true, fullJourney: true, originalAndReflectionReact: true }); await p.context().close();
  }
  for (const work of episodes) for (const name of ensembleWorks[work.id].roles) {
    const role = work.roles.find(r => r.name === name), p = await fresh(); await p.goto(base + '#solo'); await openSoloBook(p, work.id); await selectSoloRole(p, role.id);
    if(work.id==='happy-prince-v1'){
      assert.equal(await p.locator('.short-experience').count(),0);
      await p.locator('[data-action=start-solo]').click();
      await p.waitForURL(/ensemble\.html/);
      await p.locator('.first-reading-stage').waitFor();
      report.bookRoutes.push({work:work.id,role:role.id,actualBookRouteToConnectedStory:true});
    }else{
      await p.locator('.short-experience > summary').click();
      await p.locator('[data-action=show-scene-situation]').click();
      await p.locator('[data-action=start-scene]').click();
      await p.locator('[data-react-legacy-scene]').waitFor();
      report.bookRoutes.push({work:work.id,role:role.id,actualBookRouteToReactScene:true});
    }
    await p.context().close();
  }
  assert.deepEqual(report.errors, []); assert.deepEqual(report.writes, []); assert.deepEqual(report.externalRequests, []); report.passed = true;
} catch (error) { report.failure = error.stack; process.exitCode = 1; } finally { await writeFile(`${out}/results.json`, JSON.stringify(report, null, 2)); console.log(JSON.stringify(report)); await browser.close(); server.closeAllConnections(); await new Promise(r => server.close(r)); }
