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
      assert(await page.locator('#page-title').isVisible());
      assert.equal(await page.getByText('초등 6학년', { exact: true }).count(), 0);
      const geometry = await page.evaluate(() => {
        const title = document.querySelector('#page-title').getBoundingClientRect(), modes = document.querySelector('#play-modes').getBoundingClientRect();
        return { titleTop: title.top, titleBottom: title.bottom, modesTop: modes.top, modesBottom: modes.bottom, horizontal: document.documentElement.scrollWidth - innerWidth, height: innerHeight };
      });
      assert(geometry.horizontal <= 1); assert(geometry.titleTop >= 0); assert(geometry.titleBottom <= geometry.modesTop, 'title does not cover start controls');
      assert(geometry.modesBottom <= height, 'start controls stay in the viewport');
      if (scale === 125) await page.screenshot({ path: `${out}/landing-${width}-125.png`, fullPage: true });
      checks.push({ width, scale, titleVisible: true, geometry });
    }
    // Reach the guide through the teacher manual, then follow its teacher link.
    await page.goto(origin + '/teacher.html');
    await page.getByRole('button', { name: /^교사용 매뉴얼/ }).click();
    await page.locator('summary', { hasText: '토의 이끌기와 원작 읽기' }).click();
    const popupReady = page.waitForEvent('popup');
    await page.getByRole('link', { name: /^작품별로 살필 점/ }).click();
    const guide = await popupReady; await guide.waitForLoadState();
    assert.equal(await guide.title(), '교사용 읽기와 대화 안내 | 이야기 속으로');
    const text = await guide.locator('main').innerText();
    assert(text.includes('교사 복구 열쇠') && text.includes('30일') && text.includes('3명으로 시작'));
    assert(!text.includes('새 인물 그림은 아직') && !text.includes('사용자 제공'));
    assert.doesNotMatch(text, /[·ㆍ・‧∙]/);
    const overflow = await guide.evaluate(() => document.documentElement.scrollWidth - innerWidth); assert(overflow <= 1);
    await guide.locator('details > summary').click(); assert.equal(await guide.locator('details a').count(), 5);
    if (width === 390) await guide.screenshot({ path: `${out}/teacher-guide-390.png`, fullPage: true });
    const readingGuideLink = guide.getByRole('link', { name: '다섯 작품의 읽기 범위와 4차시 시간 배분', exact: true });
    await readingGuideLink.click();
    await guide.waitForURL('**/reading-guide.html');
    assert.equal(await guide.locator('nav[aria-label="작품별 운영안"] a').count(), 5);
    await guide.getByRole('link', { name: '행복한 왕자', exact: true }).click();
    const princePlan = guide.locator('#happy-prince-v1');
    const lessons = princePlan.locator(':scope > section');
    assert.equal(await lessons.count(), 4);
    const groupLesson = lessons.nth(2);
    const groupLessonText = await groupLesson.innerText();
    assert.match(groupLessonText, /같은 인물 맡기.*첫 선택.*다시 고르고/s);
    assert.match(groupLessonText, /서로 다른 인물 맡기.*네 명은 두 쌍/s);
    const budget = await groupLesson.locator('.budget').innerText();
    assert.match(budget, /수업 참가 5분, 인물 선택과 대화 읽기 20분, 결과와 원작 읽기 10분, 토의와 정리 5분.*총 40분/);
    assert.doesNotMatch(await princePlan.innerText(), /[·ㆍ・‧∙]/);
    await guide.goBack();
    await guide.goBack();
    await guide.getByRole('link', { name: '교사 공간', exact: true }).click();
    await guide.getByRole('button', { name: /^수업 관리/ }).click();
    await guide.getByRole('radio', { name: '같은 인물 맡기', exact: true }).check();
    await guide.locator('[data-class-view=before]').click();
    await guide.locator('[data-class-view=create]').click();
    await guide.locator('#teacher-create').waitFor();
    await guide.locator('#reclaim-open').click();
    await guide.locator('#teacher-reclaim-form').waitFor();
    checks.push({ width, guideFromManual: true, teacherSetupAndRecoveryReachable: true, guideHorizontalOverflow: overflow });
    await context.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await writeFile(`${out}/evidence.json`, JSON.stringify({ checks, errors, scope: 'synthetic Chrome navigation and geometry; no real teacher or student observation; no native keyboard/IME verification' }, null, 2));
  await browser.close(); server.closeAllConnections(); await new Promise(r => server.close(r));
}
