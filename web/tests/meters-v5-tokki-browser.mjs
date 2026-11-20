// ensemble-v5 meters for 토끼전, solo as the rabbit (seat 0) in system Chrome against a server started by
// .claude/skills/verify/scripts/launch.sh. The program plays the turtle with its v4 responses. Two plans reach two
// different endings at 1440x900 and 390x844: the turtle reports the claim as unchecked (doubt stays at 2), or the
// rabbit insists after the turtle's question (doubt falls to 1).
// Screenshots: the state board before the rabbit's request to go with the turtle (cost shown), right after it, and
// the ending. Usage: IYAGI_QA_OUTPUT=<dir> node web/tests/meters-v5-tokki-browser.mjs <run>. Chrome emulation only.
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { chromium } from 'playwright-core';
import { openDecision } from './ensemble-student-journey.mjs';

const out = process.env.IYAGI_QA_OUTPUT, run = process.argv[2];
assert(out && run, 'Set IYAGI_QA_OUTPUT and pass the verify run id');
await mkdir(out, { recursive: true });
const port = (await readFile(`${process.env.TMPDIR || tmpdir()}/iyagi-verify/${run}/port`, 'utf8')).trim();
const base = `http://127.0.0.1:${port}`, work = 'palace-draft-v4', seat = 0, key = `iyagi-ensemble-solo-v1:${work}:seat${seat}`;
const plans = {
  doubted: { claim: 'liver', answer: 'escort', 'travel-condition': 'ask-safety', shore: 'reveal', last: 'leave' },
  trusted: { claim: 'ask', clarify: 'claim', answer: 'escort', 'travel-condition': 'ask-safety', shore: 'hear', last: 'leave' },
};
// At the request the board still shows the step just before it: the turtle's unchecked report, or the rabbit's insisting.
const atRequest = { doubted: [['doubt', '2', '+1'], ['road', '0', null]], trusted: [['doubt', '1', '−1'], ['road', '0', null]] };
const viewports = [{ width: 1440, height: 900 }, { width: 390, height: 844 }];
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const report = { scope: 'Chrome emulation, solo as the rabbit with the program playing the turtle; no real students or devices', runs: [], errors: [] };
const world = page => page.evaluate(k => JSON.parse(localStorage.getItem(k) || 'null')?.world ?? null, key);
const meterValues = page => page.locator('[data-state-board] [data-meter]').evaluateAll(rows => rows.map(row => [row.dataset.meter, row.querySelector('.state-board__value')?.textContent, row.querySelector('.state-board__change')?.textContent ?? null]));
const overflow = page => page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);

try {
  for (const { width, height } of viewports) for (const [ending, plan] of Object.entries(plans)) {
    const tag = `${width}-${ending}`, context = await browser.newContext({ viewport: { width, height } }), page = await context.newPage();
    page.setDefaultTimeout(15000);
    page.on('pageerror', error => report.errors.push(`${tag} ${error.message}`));
    page.on('response', response => { if (response.status() >= 400 && !response.url().includes('/api/')) report.errors.push(`${tag} ${response.status()} ${response.url()}`); });
    await page.goto(`${base}/ensemble.html?solo=${work}&seat=${seat}`);
    await page.locator('.first-reading-stage').waitFor();
    await page.locator('[data-first-reading=start]').click();
    await page.locator('#stage-title').waitFor();
    const seen = [];
    for (let turn = 0; turn < 40; turn++) {
      const w = await world(page);
      if (w?.node === 'end') break;
      if (await page.locator('[data-do=npc]:visible').count()) { await page.locator('[data-do=npc]').click(); await page.waitForTimeout(300); continue; }
      const action = plan[w?.node];
      if (!action) { await page.waitForTimeout(300); continue; }
      await openDecision(page);
      await page.locator(`#choice-${action}`).check();
      if (w.node === 'answer') {
        assert.match(await page.locator('label[for=choice-escort] .choice-costs').innerText(), /육지로 가는 길 \+1/);
        assert.match(await page.locator('label[for=choice-alone] .choice-costs').innerText(), /용궁의 의심 \+1/);
        assert.deepEqual(await meterValues(page), atRequest[ending]);
        assert.equal(await overflow(page), false, `${tag} overflow before the request`);
        await page.locator('[data-state-board]').scrollIntoViewIfNeeded();
        await page.screenshot({ path: `${out}/${tag}-01-before-request.png` });
      }
      await page.locator('#act button[type=submit]').click();
      await page.waitForFunction(([k, n]) => JSON.parse(localStorage.getItem(k) || 'null')?.world?.events.length > n, [key, w.events.length]);
      seen.push(`${w.node}/${action}`);
      if (w.node === 'answer') {
        await page.locator('[data-state-board] .state-board__change').first().waitFor();
        const [doubt] = atRequest[ending];
        assert.deepEqual(await meterValues(page), [[doubt[0], doubt[1], null], ['road', '1', '+1']]);
        assert.equal(await overflow(page), false, `${tag} overflow after the request`);
        await page.locator('[data-state-board]').scrollIntoViewIfNeeded();
        await page.waitForTimeout(1900);
        await page.screenshot({ path: `${out}/${tag}-02-after-request.png` });
      }
    }
    const final = await world(page);
    assert.equal(final.node, 'end', `${tag} reached the end`);
    await page.locator('.ending-card').waitFor();
    assert.equal(await page.locator('.ending-card').getAttribute('data-ending'), ending);
    const board = await meterValues(page);
    assert.equal(await overflow(page), false, `${tag} overflow at ending`);
    await page.evaluate(() => scrollTo(0, 0));
    await page.screenshot({ path: `${out}/${tag}-03-ending.png`, fullPage: true });
    await page.locator('[data-state-board]').last().scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${out}/${tag}-04-ending-board.png` });
    report.runs.push({ viewport: `${width}x${height}`, ending, actions: seen, facts: { doubt: final.facts.doubt, road: final.facts.road }, board, title: await page.locator('#ending-card-title').innerText() });
    await context.close();
  }
  assert.deepEqual(report.errors, []);
  report.passed = true;
} finally {
  await writeFile(`${out}/browser.json`, JSON.stringify(report, null, 2));
  await browser.close();
}
console.log(JSON.stringify({ passed: report.passed, runs: report.runs.map(r => [r.viewport, r.ending, r.facts]), errors: report.errors }));
