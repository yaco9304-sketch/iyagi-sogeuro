// ensemble-v5 meters for 홍길동전, played solo in system Chrome against a running server.
// Seat 0 (길동) plays to three endings; seat 1 (아버지) plays once and reports the rumour. The other seat's
// turns are the program's partner moves (반응 보기). In scenes 0~2 the student takes the first listed
// action; in scene 3 each case names its actions. Screenshots: the decision with its cost, the state board
// right after it, and the ending card, at 1440x900 and 390x844.
// Usage: IYAGI_QA_OUTPUT=<dir> node web/tests/meters-v5-honggildong-browser.mjs <base-url>
// Chrome emulation only; no real students or devices.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { dismissUnexpectedReactionFilms, openDecision } from './ensemble-student-journey.mjs';

const base = process.argv[2], out = process.env.IYAGI_QA_OUTPUT;
assert(base && out, 'usage: IYAGI_QA_OUTPUT=<dir> node meters-v5-honggildong-browser.mjs <base-url>');
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const report = { scope: 'Chrome emulation, solo play, fresh browser context per case; no real students or devices', cases: [], errors: [] };
const meterValues = page => page.locator('[data-state-board] [data-meter]').evaluateAll(rows => rows.map(row => [
  row.dataset.meter, row.querySelector('.state-board__value')?.textContent, row.querySelector('.state-board__change')?.textContent ?? null]));
const facts = page => page.locator('[data-state-board] .state-board__fact dd').allInnerTexts();
const overflow = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

// `scene3` is the student's own scene-3 actions in order; `shot` is the action whose cost and result are captured.
const cases = [
  { seat: 0, scene3: ['temple', 'granary', 'keep', 'post', 'decoys'], ending: 'wanted', shot: 'post', meters: ['0', '3'] },
  { seat: 0, scene3: ['refuse', 'granary', 'share', 'nameless', 'rest'], ending: 'quiet-help', shot: 'share', meters: ['1', '0'] },
  { seat: 0, scene3: ['temple', 'granary', 'share', 'post', 'give'], ending: 'hwalbin', shot: 'give', meters: ['2', '3'] },
  { seat: 1, scene3: ['report'], ending: 'wanted', shot: 'report', meters: ['0', '4'] },
  { seat: 1, scene3: ['letter'], ending: 'hwalbin', shot: 'letter', meters: ['1', '3'] },
];
const scene3Ids = new Set(cases.flatMap(c => c.scene3).concat(['wait', 'letter', 'watch', 'rest']));
const viewports = [{ width: 1440, height: 900 }, { width: 390, height: 844 }];

let current = null;
try {
  for (const viewport of viewports) for (const { seat, scene3, ending, shot, meters } of cases) {
    const tag = `${viewport.width}-seat${seat}-${ending}`, context = await browser.newContext({ viewport }), page = await context.newPage();
    current = { page, tag };
    page.setDefaultTimeout(15000);
    page.on('pageerror', error => report.errors.push(`${tag} ${error.message}`));
    await dismissUnexpectedReactionFilms(page);
    await page.goto(`${base}/ensemble.html?solo=honggildong-v3&seat=${seat}`);
    await page.locator('[data-first-reading=start], #stage-title').first().waitFor();
    if (await page.locator('[data-first-reading=start]').isVisible()) await page.locator('[data-first-reading=start]').click();
    const record = { tag, seat, actions: [], boards: [] };
    const queue = [...scene3];
    while (!await page.locator('.ending-card, .learning-bridge').count()) {
      const npc = page.locator('[data-do=npc]'), role = page.locator('[data-do=confirm-role]');
      await page.locator('[data-do=npc], [data-do=confirm-role], #act, [data-turn-phase=reading], [data-turn-phase=decision], .learning-bridge').first().waitFor();
      if (await role.isVisible()) { await role.click(); await page.waitForTimeout(300); continue; }
      if (await npc.isVisible()) { await npc.click(); await page.waitForTimeout(400); continue; }
      if (await page.locator('.learning-bridge').count()) break;
      await openDecision(page);
      const offered = await page.locator('input[name=action]').evaluateAll(inputs => inputs.map(input => input.value));
      const inScene3 = offered.some(id => scene3Ids.has(id));
      const action = inScene3 ? queue.shift() : offered[0];
      assert(action && offered.includes(action), `${tag}: ${action} not among ${offered}`);
      await page.locator(`#choice-${action}`).check();
      const costs = await page.locator(`label[for=choice-${action}] .choice-costs`).allInnerTexts();
      const allCosts = await page.locator('#act .choice-costs').allInnerTexts();
      record.actions.push({ action, offered, costs });
      if (action === shot) {
        if (action !== 'letter') assert(costs.length && /관아|몫/.test(costs[0]), `${tag}: cost shown on ${action}: ${costs}`);
        await page.locator(`label[for=choice-${action}]`).scrollIntoViewIfNeeded();
        await page.screenshot({ path: `${out}/${tag}-choice.png` });
        record.choiceOverflow = await overflow(page);
        record.allCosts = allCosts;
      }
      await page.locator('#act button[type=submit]').click();
      if (action === shot) {
        // A choice without a cost changes only the key facts; the board shows that on the same screen.
        await page.locator(action === 'letter' ? '[data-state-board] [data-changed]' : '[data-state-board] .state-board__change').first().waitFor();
        await page.waitForTimeout(1900);
        await page.locator('[data-state-board]').first().scrollIntoViewIfNeeded();
        await page.screenshot({ path: `${out}/${tag}-board.png` });
        record.boards.push({ after: action, meters: await meterValues(page), facts: await facts(page), overflow: await overflow(page) });
      }
    }
    assert.equal(queue.length, 0, `${tag}: unused actions ${queue}`);
    assert.equal(record.boards.length, 1, `${tag}: board captured`);
    assert(record.boards[0].overflow <= 0 && record.choiceOverflow <= 0, `${tag}: horizontal overflow`);
    const card = page.locator('.ending-card');
    if (!await card.count()) {
      await page.locator('#open-reading').click();
      while (await page.locator('[data-page="1"]').isEnabled()) await page.locator('[data-page="1"]').click();
      await page.locator('#reading form button').click();
      if (await page.locator('[data-do=read]').count()) await page.locator('[data-do=read]').click();
    }
    await card.waitFor();
    assert.equal(await card.getAttribute('data-ending'), ending, tag);
    record.ending = { id: ending, title: await card.locator('h2').innerText() };
    record.endBoard = { meters: await meterValues(page), facts: await facts(page) };
    assert.deepEqual(record.endBoard.meters.map(m => m[1]), meters, `${tag}: end meters`);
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
} catch (error) {
  if (current) await current.page.screenshot({ path: `${out}/failure-${current.tag}.png`, fullPage: true }).catch(() => {});
  report.failure = { tag: current?.tag, message: error.message, text: await current?.page.locator('main').innerText().catch(() => '') };
  throw error;
} finally {
  await writeFile(`${out}/browser.json`, JSON.stringify(report, null, 2));
  await browser.close();
}
console.log(JSON.stringify({ passed: report.passed, cases: report.cases.length, errors: report.errors }));
