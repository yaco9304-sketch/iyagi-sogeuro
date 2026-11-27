import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { ensembleWorks } from '../dist/ensemble-content.js';
import { openTeacherTask } from './teacher-navigation.mjs';
import { answerEndingLens, dismissUnexpectedReactionFilms, openDecision, sendAction } from './ensemble-student-journey.mjs';

const out = process.env.IYAGI_QA_OUTPUT;
assert(out, 'IYAGI_QA_OUTPUT is required');
await mkdir(out, { recursive: true });

const server = createServer({ store: new RoomStore() });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
});
const report = {
  scope: 'Chrome emulation (1024x768 tablet, 390x844 mobile, 1366x768 teacher); no physical devices or student observation',
  soloBookmarkPrince: null,
  splitClassPrince: null,
  fiveWorksSources: [],
  errors: [],
};

async function pageFor(viewport = { width: 1024, height: 768 }) {
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await dismissUnexpectedReactionFilms(page);
  page.setDefaultTimeout(12000);
  page.on('pageerror', error => report.errors.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400 && !response.url().includes('/api/')) {
      report.errors.push(`${response.status()} ${response.url()}`);
    }
  });
  return page;
}

const confirmRole = async page => {
  const button = page.locator('[data-do=confirm-role]');
  if (await button.count()) await button.click();
};

try {
  // 1. Happy Prince solo: initial thought note -> full run through match-girl scene -> bookmark jump to Night 3 -> side-by-side comparison + initial thought compare + perspective source browse
  {
    const page = await pageFor({ width: 1024, height: 768 });
    await page.goto(`${base}/ensemble.html?solo=happy-prince-v1&seat=1`);
    await page.locator('[data-first-reading=start]').waitFor();
    const noteToggle = page.locator('#first-reading-note-summary');
    if (await noteToggle.count()) await noteToggle.click();
    await page.locator('#first-reading-note').fill('왜 행복한 왕자인데 눈물을 흘리고 있을까?');
    await page.locator('[data-first-reading=start]').click();

    let sawMatchGlass = false;
    let turns = 0;
    while (!await page.locator('.ending-overview').count()) {
      assert(++turns < 45);
      await confirmRole(page);
      if (await page.locator('[data-do=npc]').count()) {
        await page.locator('[data-do=npc]').click();
      } else {
        const nextBtn = page.getByRole('navigation', { name: '장면의 쪽 넘기기' }).getByRole('button', { name: '다음 쪽' });
        while (await nextBtn.count() && await nextBtn.isEnabled()) {
          if ((await page.locator('main').innerText()).includes('참 예쁜 유리 조각이네!')) sawMatchGlass = true;
          await nextBtn.click();
        }
        if ((await page.locator('main').innerText()).includes('참 예쁜 유리 조각이네!')) sawMatchGlass = true;
        await openDecision(page);
        if ((await page.locator('main').innerText()).includes('예쁜 유리 조각')) sawMatchGlass = true;
        await page.locator('[name=action]').first().check();
        await sendAction(page);
      }
    }
    assert(sawMatchGlass, 'Swallow experienced the match-girl “참 예쁜 유리 조각이네!” scene');

    // Check bookmarks exist for scenes 1, 2, 3 and jump back to Scene 2
    const bookmarks = page.locator('[data-scene-bookmarks]');
    assert.equal(await bookmarks.count(), 1);
    await bookmarks.locator('summary').click();
    assert.equal(await bookmarks.locator('[data-bookmark-scene]').count(), 3);
    await bookmarks.locator('[data-bookmark-scene="2"]').click();

    // Now at Scene 2 without repeating FirstReading or Scenes 0~1; choose `decline` to reach `third-night`
    while (!await page.locator('.ending-overview').count()) {
      assert(++turns < 60);
      if (await page.locator('[data-do=npc]').count()) {
        await page.locator('[data-do=npc]').click();
      } else {
        await openDecision(page);
        const decline = page.locator('[name=action][value=decline]');
        if (await decline.count()) await decline.check();
        else await page.locator('[name=action]').first().check();
        await sendAction(page);
      }
    }

    // Open original reading dialog, check Scene 0 / Scene 3 deep lead-heart passage & perspective reading
    await page.locator('#open-reading').click();
    await page.locator('.prince-original-more > summary').click();
    assert(await page.locator('#prince-original-synopsis').isVisible());
    await page.locator('[data-reading-scope="all"]').click();
    const allDialogText = async () => page.locator('#reading').innerText();
    let foundLeadHeart = (await allDialogText()).includes('담장 안의 기쁨과 납 심장의 눈물');
    while (!foundLeadHeart && await page.locator('#reading [data-page="1"]').isEnabled()) {
      await page.locator('#reading [data-page="1"]').click();
      foundLeadHeart = (await allDialogText()).includes('담장 안의 기쁨과 납 심장의 눈물');
    }
    assert(foundLeadHeart, 'Deep passage 〈담장 안의 기쁨과 납 심장의 눈물〉 is readable in dialog');
    await page.locator('[data-reading-scope="scene"]').click();
    await page.locator('#reading [data-source-pick]').first().click();
    await page.getByRole('button', { name: '읽기를 마치고 글 쓰기' }).click();

    // Verify side-by-side initial thought compare & previous attempt comparison
    await page.locator('[data-initial-thought-compare]').waitFor();
    assert.match(await page.locator('[data-initial-thought-compare]').innerText(), /왜 행복한 왕자인데 눈물을 흘리고 있을까\?/);
    await page.locator('.learning-comparisons > summary').click();
    const compareText = await page.locator('.learning-comparisons .compare').innerText();
    assert.match(compareText, /잿빛이 된 왕자와 추워지는 제비/);
    assert.match(compareText, /한쪽 눈과 세 번째 밤/);

    // Check responsive layout on mobile (390x844) and submit reflection
    await page.setViewportSize({ width: 390, height: 844 });
    assert(!await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), 'No horizontal overflow on 390x844');
    await page.locator('#reflection-meaning').fill('왕자도 제비에게 이집트로 떠나라고 말하지만 제비는 곁에 남으려 했다.');
    await page.locator('#reflection-text').fill('처음에는 왜 우는지 궁금했는데, 납 심장과 두 선택을 비교하니 각자 지키려 한 것이 보였다.');
    await answerEndingLens(page);
    await page.screenshot({ path: `${out}/prince-v6-solo-ending-390.png`, fullPage: true });
    await page.locator('#reflection .primary').click();
    await page.locator('#submitted-thought').waitFor();
    report.soloBookmarkPrince = { sawMatchGlass, turns, comparedEndings: ['grey', 'third-night'], mobileNoOverflow: true };
    await page.context().close();
  }

  // 2. 4-student classroom: Pair 1 stays with blind prince (`blind`), Pair 2 leaves after first ruby (`journey`) -> verify Split-Night Contrast Discussion
  {
    const teacher = await pageFor({ width: 1366, height: 768 });
    await teacher.goto(`${base}/teacher.html`);
    await openTeacherTask(teacher, 'create');
    await teacher.locator('select[name=episode]').selectOption('happy-prince-v1');
    await teacher.locator('#create button').click();
    await teacher.locator('.code').waitFor();
    const code = (await teacher.locator('.code').innerText()).trim();
    const students = [];
    for (let i = 0; i < 4; i++) {
      const page = await pageFor({ width: 1024, height: 768 });
      students.push(page);
      await page.goto(`${base}/ensemble.html?class=${code}`);
      await page.locator('#nickname').fill(`학생${i + 1}`);
      await page.locator('#join button').click();
      await page.locator('[data-do=ready]').click();
    }
    await teacher.locator('[data-command=start]').click();
    await students[0].locator('#stage-title').waitFor();

    const snapshot = page => page.evaluate(async () => {
      window.qaRoom = (await import('./room-client.js')).roomClient;
      return window.qaRoom.snapshot;
    });

    for (let pair = 0; pair < 2; pair++) {
      const first = students[pair * 2];
      let { current } = await snapshot(first);
      let guard = 0;
      while (current.node !== 'end') {
        assert(++guard < 60);
        const page = students[pair * 2 + current.actor];
        await snapshot(page);
        await page.waitForFunction(rev => window.qaRoom.snapshot?.current?.revision === rev && window.qaRoom.snapshot?.current?.myTurn, current.revision);
        await confirmRole(page);
        await openDecision(page);
        let action;
        if (pair === 0 && current.node === 'city') action = 'stay';
        if (pair === 1 && current.node === 'ruby-next-plan') action = 'leave';
        const radio = action ? page.locator(`[name=action][value=${action}]`) : page.locator('[name=action]').first();
        await radio.check();
        await sendAction(page);
        await first.waitForFunction(rev => window.qaRoom.snapshot?.current?.revision > rev, current.revision);
        ({ current } = await snapshot(first));
      }
    }

    // Student 0 reads and reflects BEFORE Pair 2 finishes reading
    await students[0].locator('#open-reading').click();
    await students[0].locator('#reading [data-source-pick]').first().click();
    await students[0].getByRole('button', { name: '읽기를 마치고 글 쓰기' }).click();
    await students[0].locator('#reflection-meaning').fill('왕자는 떠나라고 하고 제비는 남겠다고 한다.');
    await students[0].locator('#reflection-text').fill('떠나는 선택과 남는 선택 모두 작품 안에 근거가 있다.');
    await answerEndingLens(students[0]);
    await students[0].locator('#reflection .primary').click();
    await students[0].locator('#submitted-thought').waitFor();

    // Remaining 3 students read original -> Split-Night Contrast Discussion opens for all 4
    for (const page of students.slice(1)) {
      await page.locator('#open-reading').click();
      await page.locator('#reading [data-source-pick]').first().click();
      await page.getByRole('button', { name: '읽기를 마치고 글 쓰기' }).click();
    }
    await students[0].locator('.pair-discussion').waitFor();
    const turns = await students[0].locator('.pair-discussion li').allTextContents();
    assert.equal(turns.length, 2);
    assert.match(turns[0], /앞을 볼 수 없는 왕자 곁에/);
    assert.match(turns[0], /아직 이집트로 갈 수 있는 제비/);
    assert.match(turns[1], /너는 이집트로 떠나야 해\./);
    await students[0].screenshot({ path: `${out}/prince-v6-split-discussion-1024.png`, fullPage: true });

    teacher.on('dialog', d => d.accept());
    await openTeacherTask(teacher, 'monitor');
    await teacher.locator('[data-command=close]').click();
    await openTeacherTask(teacher, 'storage');
    await teacher.locator('[data-do=writing-delete]').click();
    await teacher.getByText('서버 수집 글을 지웠습니다.').waitFor();
    report.splitClassPrince = { turns, studentSubmittedEarly: true, deletedServerWriting: true };
    for (const page of [...students, teacher]) await page.context().close();
  }

  // 3. Verify all 5 works open compact FirstReading, prose-first reading Turn (`[data-state-board=folded]`), scoped original reading + `줄거리와 다른 인물의 대목` cleanly in v6
  for (const id of Object.keys(ensembleWorks)) {
    const page = await pageFor({ width: 1024, height: 768 });
    await page.goto(`${base}/ensemble.html?solo=${id}&seat=0`);
    await page.locator('.first-reading-stage--compact [data-first-reading=start]').waitFor();
    await page.locator('[data-first-reading=start]').click();
    let steps = 0;
    let sawFoldedBoard = false;
    while (!await page.locator('.ending-overview').count()) {
      assert(++steps < 55);
      await confirmRole(page);
      if (await page.locator('[data-do=npc]').count()) await page.locator('[data-do=npc]').click();
      else {
        if (await page.locator('[data-state-board=folded], .scene-notes:not([open]) [data-state-board]').count()) sawFoldedBoard = true;
        await openDecision(page);
        await page.locator('[name=action]').first().check();
        await sendAction(page);
      }
    }
    assert(sawFoldedBoard, `${id}: reading turn renders folded StateBoard and prose first`);
    await page.locator('#open-reading').click();
    assert.equal(await page.locator('.prince-original-more').count(), 1, `${id}: original sources drawer present`);
    await page.locator('.prince-original-more > summary').click();
    assert(await page.locator('#prince-original-synopsis').isVisible(), `${id}: synopsis button visible`);
    const perspectiveCount = await page.locator('[data-action=perspective-reading]').count();
    report.fiveWorksSources.push({ id, steps, sawFoldedBoard, perspectiveCount, bookmarks: await page.locator('[data-bookmark-scene]').count() });
    await page.context().close();
  }

  // 4. Verify teacher synopsis modal works for all 5 works in both classroom modes & manual
  {
    const teacher = await pageFor({ width: 1366, height: 768 });
    await teacher.goto(`${base}/teacher.html`);
    await teacher.getByRole('button', { name: /교사용 매뉴얼/ }).click();
    await teacher.locator('summary', { hasText: '수록 작품 전체 줄거리 열기' }).click();
    assert.equal(await teacher.locator('[data-action=teacher-work-synopsis]').count(), 5);
    await teacher.locator('[data-action=teacher-work-synopsis][data-synopsis-work="palace-draft-v4"]').click();
    await teacher.locator('.teacher-synopsis-dialog:modal').waitFor();
    assert.match(await teacher.locator('.teacher-synopsis-dialog:modal').innerText(), /토끼전 · 줄거리/);
    await teacher.keyboard.press('Escape');
    await teacher.getByRole('button', { name: '← 메뉴 모음', exact: true }).click();

    await teacher.locator('#teacher-management').click();
    await teacher.getByRole('radio', { name: '같은 인물 맡기', exact: true }).check();
    await teacher.locator('[data-class-view=before]').click();
    await teacher.locator('[data-class-view=create]').click();
    await teacher.locator('#teacher-work-everlasting-shirt-v1').check();
    await teacher.locator('[data-action=teacher-prince-synopsis][data-synopsis-work="everlasting-shirt-v1"]').click();
    await teacher.locator('.teacher-synopsis-dialog:modal').waitFor();
    assert.match(await teacher.locator('.teacher-synopsis-dialog:modal').innerText(), /만년 샤쓰 · 줄거리/);
    await teacher.keyboard.press('Escape');

    await teacher.getByRole('radio', { name: '서로 다른 인물 맡기', exact: true }).check();
    await openTeacherTask(teacher, 'create');
    await teacher.locator('select[name=episode]').selectOption('emperor-clothes-v1');
    await teacher.locator('.teacher-prince-guide > summary').click();
    await teacher.locator('[data-action=teacher-prince-synopsis][data-synopsis-work="emperor-clothes-v1"]').click();
    await teacher.locator('.teacher-synopsis-dialog:modal').waitFor();
    assert.match(await teacher.locator('.teacher-synopsis-dialog:modal').innerText(), /벌거벗은 임금님 · 줄거리/);
    await teacher.keyboard.press('Escape');
    report.teacherFiveWorkSynopsis = true;
    await teacher.context().close();
  }

  assert.deepEqual(report.errors, []);
  report.passed = true;
} finally {
  await writeFile(`${out}/deep-learning-v6-browser.json`, JSON.stringify(report, null, 2));
  await browser.close();
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
console.log(JSON.stringify(report));
