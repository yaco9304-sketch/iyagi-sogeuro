import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { rolePaths } from '../dist/role-paths.js';
import { soloRoleBriefing } from '../dist/solo-role-briefing.js';
import { openSoloBook, selectSoloRole } from './book-selection-journey.mjs';

const out = process.env.IYAGI_QA_OUTPUT;
assert(out); await mkdir(out, { recursive: true });
const server = createServer({ store: new RoomStore() });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const result = { scope: 'Chrome viewport simulation, no student or physical-device testing', cases: [], errors: [] };
let page;
try {
  for (const viewport of [{ width: 1024, height: 768 }, { width: 1366, height: 768 }, { width: 768, height: 1024 }, { width: 390, height: 844 }].filter(viewport => !process.env.IYAGI_QA_WIDTH || viewport.width === Number(process.env.IYAGI_QA_WIDTH))) {
    const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
    page = await context.newPage();
    page.setDefaultTimeout(10000);
    page.on('pageerror', error => result.errors.push(error.message));
    for (const [work, paths] of Object.entries(rolePaths)) {
      await page.goto(`http://127.0.0.1:${server.address().port}/#solo`);
      await openSoloBook(page, work);
      for (const role of [paths.main, ...paths.contrast]) {
        await selectSoloRole(page, role);
        const dialog = page.locator('#solo-role-dialog');
        const expected = soloRoleBriefing(work, role);
        const facts = page.locator('[data-role-briefing]');
        for (const field of ['known', 'purpose', 'constraint']) assert((await facts.innerText()).includes(expected.frame[field]));
        assert(await page.locator(`.role-briefing-portrait [data-portrait="${role}"]`).isVisible());
        const bounds = await dialog.evaluate(el => {
          const box = el.getBoundingClientRect(), start = el.querySelector('[data-action=start-solo]').getBoundingClientRect();
          return { height: el.clientHeight, content: el.scrollHeight, startVisible: start.top >= box.top && start.bottom <= box.bottom && start.bottom <= innerHeight, horizontalOverflow: el.scrollWidth > el.clientWidth + 1 };
        });
        assert(!bounds.horizontalOverflow);
        if (viewport.width >= 768) assert(bounds.startVisible, `${work}/${role}/${viewport.width}: start outside dialog ${JSON.stringify(bounds)}`);
        await page.screenshot({ path: `${out}/${role}-${viewport.width}.png` });
        await page.locator('[data-action=role-context]').focus();
        await page.keyboard.press('Enter');
        const more = page.locator('#role-context');
        assert(await more.evaluate(el => el.open));
        for (const text of [expected.frame.unknown, ...expected.lines]) assert((await more.innerText()).includes(text));
        for (const other of paths.reading) {
          await more.locator(`[data-context-role="${other}"]`).click();
          assert(await page.locator('.perspective-reader').evaluate(el => el.open));
          assert(await more.evaluate(el => el.open));
          assert(await dialog.evaluate(el => el.open));
          await page.keyboard.press('Escape');
          await page.locator('.perspective-reader').waitFor({ state: 'detached' });
          assert.equal(await page.evaluate(() => document.activeElement.dataset.contextRole), other);
        }
        await page.setViewportSize({ width: viewport.height, height: viewport.width });
        assert(await more.evaluate(el => el.open));
        await page.setViewportSize(viewport);
        await page.keyboard.press('Escape');
        await more.waitFor({ state: 'detached' });
        assert.equal(await page.evaluate(() => document.activeElement.dataset.action), 'role-context');
        await page.keyboard.press('Escape');
        assert(await page.locator(`[name=role][value="${role}"]`).isChecked());
        assert.equal(await page.evaluate(() => document.activeElement.value), role);
        result.cases.push({ work, role, viewport, ...bounds, nestedReading: true, rotation: true, keyboardReturn: true });
      }
    }
    await context.close();
  }
  const context = await browser.newContext({ viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce' });
  page = await context.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/#solo`);
  await openSoloBook(page, 'honggildong-v3');
  await selectSoloRole(page, 'father');
  await page.evaluate(() => document.documentElement.style.setProperty('--read-scale', 2));
  for (const viewport of [{ width: 1024, height: 768 }, { width: 320, height: 640 }]) {
    await page.setViewportSize(viewport);
    const dialog = page.locator('#solo-role-dialog');
    assert(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth + 1), 'enlarged text must reflow');
    await page.locator('[data-action=start-solo]').scrollIntoViewIfNeeded();
    assert(await page.locator('[data-action=start-solo]').evaluate(el => { const r = el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }));
    await page.screenshot({ path: `${out}/enlarged-${viewport.width}.png` });
  }
  await context.close();
  assert.equal(result.cases.length, process.env.IYAGI_QA_WIDTH ? 11 : 44);
  assert.deepEqual(result.errors, []);
  result.pass = true;
} catch (error) {
  result.failure = error.stack; process.exitCode = 1;
  if (page && !page.isClosed()) await page.screenshot({ path: `${out}/failure.png` });
} finally {
  await writeFile(`${out}/results.json`, JSON.stringify(result, null, 2));
  console.log(JSON.stringify({ pass: result.pass, cases: result.cases.length, failure: result.failure, errors: result.errors }));
  await browser.close(); server.closeAllConnections(); await new Promise(resolve => server.close(resolve));
}
