import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';

const out = process.env.IYAGI_QA_OUTPUT; assert(out); await mkdir(out, { recursive: true });
const server = createServer({ store: new RoomStore() }); await new Promise(r => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const checks = [], errors = [];
try {
  for (const [width, height] of [[320, 740], [390, 844], [820, 1180], [1366, 768], [1920, 1080]]) {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
    const page = await context.newPage(); page.setDefaultTimeout(12000); page.on('pageerror', e => errors.push(e.message));
    await page.goto(origin); await page.evaluate(() => document.fonts.ready);
    for (const scale of [100, 125]) {
      if (scale === 125) {
        await page.locator('[data-dialog=settings-dialog]').click(); await page.locator('#text-size').focus(); await page.keyboard.press('End');
        assert.equal(await page.inputValue('#text-size'), '125'); await page.getByRole('button', { name: '이대로 읽기', exact: true }).click();
      }
      assert(await page.locator('.audience').isVisible());
      const geometry = await page.evaluate(() => {
        const a = document.querySelector('.audience').getBoundingClientRect(), modes = document.querySelector('#play-modes').getBoundingClientRect();
        return { gradeTop: a.top, gradeBottom: a.bottom, modesTop: modes.top, modesBottom: modes.bottom, horizontal: document.documentElement.scrollWidth - innerWidth, height: innerHeight };
      });
      assert(geometry.horizontal <= 1); assert(geometry.gradeTop >= 0); assert(geometry.gradeBottom <= geometry.modesTop, 'grade does not cover start controls');
      assert(geometry.modesBottom <= height, 'start controls stay in the viewport');
      if (scale === 125) await page.screenshot({ path: `${out}/landing-${width}-125.png`, fullPage: true });
      checks.push({ width, scale, gradeVisible: true, geometry });
    }
    // Reach the guide through the actual tools dialog, then follow its teacher link.
    await page.locator('[data-dialog=tools-dialog]').click();
    await page.locator('#tools-dialog details').filter({ has: page.locator('summary', { hasText: '수업 도움' }) }).locator('summary').click();
    const popupReady = page.waitForEvent('popup'); await page.locator('a[href="teacher-guide.html"]').click();
    const guide = await popupReady; await guide.waitForLoadState();
    assert.equal(await guide.title(), '교사용 읽기·대화 안내 · 이야기 속으로');
    const text = await guide.locator('main').innerText();
    assert(text.includes('교사 복구 열쇠') && text.includes('30일') && text.includes('3명으로 시작'));
    assert(!text.includes('새 인물 그림은 아직') && !text.includes('사용자 제공'));
    const overflow = await guide.evaluate(() => document.documentElement.scrollWidth - innerWidth); assert(overflow <= 1);
    await guide.locator('details > summary').click(); assert.equal(await guide.locator('details a').count(), 5);
    if (width === 390) await guide.screenshot({ path: `${out}/teacher-guide-390.png`, fullPage: true });
    await guide.getByRole('link', { name: '교사 수업 열기', exact: true }).click(); await guide.locator('#teacher-create').waitFor();
    await guide.locator('#reclaim-open').click(); await guide.locator('#teacher-reclaim-form').waitFor();
    checks.push({ width, guideFromTools: true, teacherSetupAndRecoveryReachable: true, guideHorizontalOverflow: overflow });
    await context.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await writeFile(`${out}/evidence.json`, JSON.stringify({ checks, errors, scope: 'synthetic Chrome navigation and geometry; no real teacher or student observation; no native keyboard/IME verification' }, null, 2));
  await browser.close(); server.closeAllConnections(); await new Promise(r => server.close(r));
}
