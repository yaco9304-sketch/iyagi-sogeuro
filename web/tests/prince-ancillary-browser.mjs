import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium, webkit } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { openSoloBook, selectSoloRole } from './book-selection-journey.mjs';

const output = process.env.IYAGI_QA_OUTPUT;
assert(output);
await mkdir(output, { recursive: true });
const server = createServer({ store: new RoomStore() });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const results = [];
const work = 'happy-prince-v1';

try {
  for (const [engine, options] of [
    [chromium, { executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' }],
    [webkit, {}],
  ]) {
    const browser = await engine.launch(options);
    try {
      for (const [width, height] of [[1024, 768], [390, 844]]) {
        const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
        page.setDefaultTimeout(10000);
        await page.goto(origin + '/#solo');
        await openSoloBook(page, work);
        await selectSoloRole(page, 'prince-statue');
        const picker = page.locator('#solo-role-dialog');
        const stake = picker.locator('.prince-role-stakes');
        await stake.getByText('아픈 아이를 돕고 싶지만', { exact: false }).waitFor();
        assert.equal(await picker.locator('[data-role-briefing]').count(), 0);
        assert.equal(await picker.locator('.role-briefing-inline').count(), 0);
        await page.locator('[name="role"][value="prince-swallow"]').check();
        assert.match(await stake.innerText(), /이집트/);
        assert.equal(await picker.locator('[data-role-unknown], [data-action=read-synopsis], [data-action=perspective-reading], .short-experience').count(), 0);
        await page.screenshot({ path: `${output}/${engine.name()}-role-${width}.png` });
        await page.locator('[data-action=start-solo]').click();
        await page.waitForURL(/ensemble\.html/);
        await page.locator('.first-reading-passage').first().waitFor();
        await page.getByRole('button', { name: '인물의 처지 보기' }).click();
        assert(await page.locator('dialog.story-info-dialog:modal [data-role-unknown]').isVisible());
        await page.keyboard.press('Escape');
        const note = page.locator('#first-reading-note');
        assert.equal(await note.isVisible(), false);
        assert.equal(await page.locator('#first-reading-help').isVisible(), false);
        assert.equal(await page.getByRole('button', { name: '장면의 상황 보기' }).count(), 0);
        await page.locator('#first-reading-note-summary').focus();
        await page.keyboard.press('Enter');
        assert(await page.locator('#first-reading-help').isVisible());
        await note.fill('제비가 왕자의 말을 듣고 어떤 결정을 할지 궁금해요.');
        const saved = await note.inputValue();
        await page.setViewportSize({ width: height, height: width });
        assert.equal(await note.inputValue(), saved);
        await page.reload();
        await note.waitFor({ state: 'attached' });
        assert.equal(await note.inputValue(), saved);
        await page.setViewportSize({ width, height });
        await page.locator('[data-first-reading=start]').click();
        await page.locator('.turn-handoff').waitFor();
        assert(await page.locator('[data-state-board=compact]').isVisible());
        assert.equal(await page.locator('.turn-handoff p').count(), 0);
        assert(await page.locator('.turn-handoff [data-do=npc]').isVisible());
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
        await page.screenshot({ path: `${output}/${engine.name()}-handoff-${width}.png` });
        const attemptKey = 'iyagi-ensemble-solo-v1:happy-prince-v1:seat1';
        let stored = await page.evaluate(key => localStorage.getItem(key), attemptKey);
        for (const reopened of [false, true]) {
          if (reopened) {
            await page.locator('.turn-handoff [data-do=npc]').click();
            assert.equal(await page.locator('dialog:modal').count(), 0);
            await page.locator('[data-turn-phase=reading]').waitFor();
            stored = await page.evaluate(key => localStorage.getItem(key), attemptKey);
            await page.goto(origin + '/#solo');
            await openSoloBook(page, work);
            await selectSoloRole(page, 'prince-swallow');
            assert.equal(await picker.locator('[data-action=start-solo]').innerText(), '이야기 이어가기');
            assert.equal(await picker.locator('[data-resume-context], [data-role-unknown], [data-action=read-synopsis], [data-action=perspective-reading], .short-experience').count(), 0);
            await picker.locator('[data-action=start-solo]').click();
            await page.waitForURL(/ensemble\.html/);
            await page.locator('[data-turn-phase=reading]').waitFor();
          }
          await page.locator('[data-do=reading]').click();
          const reading = page.locator('#reading:modal');
          const title = reading.locator('#reading-title');
          const excerptTitle = await title.innerText();
          const more = reading.locator('.prince-original-more');
          await more.locator('summary').focus();
          await page.keyboard.press('Enter');
          const perspectives = more.locator('[data-action=perspective-reading]');
          assert.deepEqual(await perspectives.allTextContents(), ['재봉사 읽기', '시장 읽기']);
          for (const selector of ['[data-action=read-synopsis]', '[data-role="prince-mother"]', '[data-role="prince-mayor"]']) {
            const trigger = more.locator(selector);
            await trigger.click();
            await page.waitForFunction(() => document.activeElement.id === 'reading-title');
            assert.notEqual(await title.innerText(), excerptTitle);
            assert((await reading.locator('article').innerText()).length > 20);
            assert(await reading.evaluate(dialog => dialog.scrollWidth <= dialog.clientWidth + 1));
            await reading.getByRole('button', { name: '읽던 대목으로 돌아가기' }).click();
            assert.equal(await title.innerText(), excerptTitle);
            assert(await trigger.evaluate(element => document.activeElement === element));
          }
          await page.keyboard.press('Escape');
          await reading.waitFor({ state: 'hidden' });
          assert.equal(await page.evaluate(key => localStorage.getItem(key), attemptKey), stored);
        }
        results.push({ engine: engine.name(), width, height, bothRoles: true, optionalNoteRetained: true, compactHandoff: true, sourcesMoved: true, resumePreserved: true });
        await page.context().close();
      }
    } finally {
      await browser.close();
    }
  }
  await writeFile(`${output}/results.json`, JSON.stringify(results, null, 2));
} finally {
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
console.log(JSON.stringify({ passed: true, cases: results.length }));
