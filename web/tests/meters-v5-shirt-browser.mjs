// ensemble-v5 meters for 만년 샤쓰, played solo in system Chrome against a running server.
// Seat 0 (창남) plays to two endings and seat 1 (선생님) to one; the teacher's turns in seat 0 and
// 창남's in seat 1 are the program's partner moves (반응 보기). Screenshots show the state board right
// after a telling and the ending card at each viewport.
// Usage: IYAGI_QA_OUTPUT=<dir> node web/tests/meters-v5-shirt-browser.mjs <base-url>
// Chrome emulation only; no real students or devices.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { openDecision } from './ensemble-student-journey.mjs';

const base = process.argv[2], out = process.env.IYAGI_QA_OUTPUT;
assert(base && out, 'usage: IYAGI_QA_OUTPUT=<dir> node meters-v5-shirt-browser.mjs <base-url>');
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const report = { scope: 'Chrome emulation, solo play, fresh browser context per case; no real students or devices', cases: [], errors: [] };
const meterValues = page => page.locator('[data-state-board] [data-meter]').evaluateAll(rows => rows.map(row => [
  row.querySelector('.state-board__value')?.textContent, row.querySelector('.state-board__change')?.textContent ?? null]));
const facts = page => page.locator('[data-state-board] .state-board__fact dd').allInnerTexts();
const overflow = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

// Own choices only; the program answers for the other seat. `shot` marks the action after which the board is
// captured: right after it, or (`afterReply`) once the program's reply to it is shown.
const cases = [
  { seat: 0, mine: ['shoes', 'tell', 'wait', 'limit'], ending: 'kept', shot: 'wait' },
  { seat: 0, mine: ['shoes', 'tell', 'fire', 'neighbors', 'mother', 'tell'], ending: 'all', shot: 'neighbors' },
  { seat: 1, mine: ['greet', 'listen', 'space', 'revise'], ending: 'partial', shot: 'greet', afterReply: true },
];
const viewports = [{ width: 1440, height: 900 }, { width: 390, height: 844 }];

try {
  for (const viewport of viewports) for (const { seat, mine, ending, shot, afterReply } of cases) {
    const tag = `${viewport.width}-seat${seat}-${ending}`, context = await browser.newContext({ viewport }), page = await context.newPage();
    page.setDefaultTimeout(15000);
    page.on('pageerror', error => report.errors.push(`${tag} ${error.message}`));
    await page.goto(`${base}/ensemble.html?solo=everlasting-shirt-v1&seat=${seat}`);
    await page.locator('[data-first-reading=start], #stage-title').first().waitFor();
    if (await page.locator('[data-first-reading=start]').isVisible()) await page.locator('[data-first-reading=start]').click();
    const record = { tag, seat, actions: [], boards: [] };
    const queue = [...mine];
    let pending = null;
    const capture = async after => {
      await page.locator('[data-state-board]').first().waitFor();
      await page.waitForTimeout(1900);
      await page.locator('[data-state-board]').first().scrollIntoViewIfNeeded();
      await page.screenshot({ path: `${out}/${tag}-board.png` });
      record.boards.push({ after, meters: await meterValues(page), facts: await facts(page), overflow: await overflow(page) });
    };
    while (!await page.locator('.ending-card, .learning-bridge').count()) {
      const npc = page.locator('[data-do=npc]');
      await page.locator('[data-do=npc], #act, [data-turn-phase=reading], [data-turn-phase=decision], .learning-bridge').first().waitFor();
      if (await npc.isVisible()) {
        await npc.click();
        await page.waitForTimeout(400);
        if (pending) { await page.locator('[data-state-board] .state-board__change').first().waitFor(); await capture(`${pending} → reply`); pending = null; }
        continue;
      }
      if (await page.locator('.learning-bridge').count()) break;
      await openDecision(page);
      const action = queue.shift();
      assert(action, `${tag}: no scripted action left`);
      await page.locator(`#choice-${action}`).check();
      const costs = await page.locator(`label[for=choice-${action}] .choice-costs`).allInnerTexts();
      record.actions.push({ action, costs });
      await page.locator('#act button[type=submit]').click();
      if (action === shot) afterReply ? pending = action : await capture(action);
    }
    assert.equal(queue.length, 0, `${tag}: unused actions ${queue}`);
    assert.equal(record.boards.length, 1, `${tag}: board captured`);
    assert(record.boards[0].overflow <= 0, `${tag}: horizontal overflow on the board ${record.boards[0].overflow}px`);
    const card = page.locator('.ending-card');
    if (!await card.count()) {
      // The ending card follows the original reading in some flows; read through as a student would.
      await page.locator('#open-reading').click();
      while (await page.locator('[data-page="1"]').isEnabled()) await page.locator('[data-page="1"]').click();
      await page.locator('#reading form button').click();
      if (await page.locator('[data-do=read]').count()) await page.locator('[data-do=read]').click();
    }
    await card.waitFor();
    assert.equal(await card.getAttribute('data-ending'), ending, tag);
    record.ending = { id: ending, title: await card.locator('h2').innerText() };
    record.endBoard = { meters: await meterValues(page), facts: await facts(page) };
    await card.scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${out}/${tag}-ending.png` });
    await page.screenshot({ path: `${out}/${tag}-ending-full.png`, fullPage: true });
    record.overflow = await overflow(page);
    assert(record.overflow <= 0, `${tag}: horizontal overflow ${record.overflow}px`);
    report.cases.push(record);
    console.log(JSON.stringify(record));
    await context.close();
  }
  assert.deepEqual(report.errors, []);
  report.passed = true;
} finally {
  await writeFile(`${out}/browser.json`, JSON.stringify(report, null, 2));
  await browser.close();
}
console.log(JSON.stringify({ passed: report.passed, cases: report.cases.length, errors: report.errors }));
