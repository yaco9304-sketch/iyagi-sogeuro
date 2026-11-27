import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { openTeacherTask } from './teacher-navigation.mjs';
import { openDecision, dismissUnexpectedReactionFilms } from './ensemble-student-journey.mjs';

const out = process.env.IYAGI_QA_OUTPUT;
assert(out, 'Set IYAGI_QA_OUTPUT');
await mkdir(out, { recursive: true });
const server = createServer({ store: new RoomStore() });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
});

const report = {
  scope: 'Chrome viewport emulation (1024x768, 390x844); synthetic clicks and keyboard; not physical iPad/phone or real student observation',
  beforeReference: {
    afterContinueToWriting1024: { scrollY: 0, titleTop: 706, evidenceTop: 802, meaningTop: 945, question: '짚은 말에서 눈에 띄는 낱말이나 표현을 근거로 써 보세요.' },
    turnReading1024: { princePassageTop: 647, princeNavBottom: 858, princeBoardHeight: 364, swallowObservePassageTop: 789, swallowObserveNavBottom: 1037, swallowObserveBoardHeight: 386 },
    firstReading1024: { overlapsNote: true, actionsTop: 694, noteBottom: 725 },
    originalDialogEnding: { eyebrow: '현대어 옮김 · 5/15쪽', prevDisabled: false },
    blankArtTransition: { sameArtSameDomNode: false, newArtBlankVisible: true },
  },
  after: {},
  checks: [],
  errors: [],
};

const watch = page => {
  page.setDefaultTimeout(15000);
  page.on('pageerror', err => report.errors.push(`${page.url()} ${err.message}`));
  page.on('response', res => {
    if (res.status() >= 400 && !res.url().includes('/api/')) report.errors.push(`${res.status()} ${res.url()}`);
  });
};

const overlaps = (a, b) => Boolean(a && b && Math.min(a.right, b.right) > Math.max(a.left, b.left) && Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top));

try {
  // 1. Solo Prince (1024x768 & 390x844): FirstReading no overlap, Reading turn prose-first + folded board + folded exchange,
  //    automatic captioned reaction and previous choice, blank art eliminated, scoped ending original reading, continueToWriting scroll+focus (reduce & smooth),
  //    branch+quote-aware questions, lighter first input without answer-giving placeholder, quote change to unexperienced scene, draft/privacy preserved.
  for (const [width, height, reducedMotion] of [[1024, 768, 'reduce'], [1024, 768, 'no-preference'], [390, 844, 'reduce']]) {
    const tag = `${width}x${height}-${reducedMotion}`;
    const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion });
    const page = await ctx.newPage();
    watch(page);
    // Check simplified role picker preserved on #solo
    await page.goto(`${base}/#solo`);
    await page.locator('[data-book="happy-prince-v1"]').click();
    const roleDialog = page.locator('#solo-role-dialog:modal');
    await roleDialog.waitFor();
    assert.equal(await roleDialog.locator('[data-action=read-synopsis], [data-action=perspective-reading], .short-experience').count(), 0);
    await roleDialog.locator('[data-action=start-solo]').click();
    await page.waitForURL(/ensemble\.html\?solo=happy-prince-v1/);
    await page.locator('.first-reading-stage').waitFor();

    // Check FirstReading sticky overlap fixed in actual flow
    const firstMetrics = await page.evaluate(() => {
      const actions = document.querySelector('.first-reading-actions')?.getBoundingClientRect().toJSON();
      const boundary = document.querySelector('.first-reading-role-boundary')?.getBoundingClientRect().toJSON();
      const noteSummary = document.querySelector('#first-reading-note-summary')?.getBoundingClientRect().toJSON();
      const startBtn = document.querySelector('[data-first-reading=start]')?.getBoundingClientRect().toJSON();
      const actionsPos = getComputedStyle(document.querySelector('.first-reading-actions')).position;
      return { actions, boundary, noteSummary, startBtn, actionsPos, scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth };
    });
    assert.equal(firstMetrics.actionsPos, 'static');
    assert(!overlaps(firstMetrics.actions, firstMetrics.boundary), `${tag}: actions overlap boundary`);
    assert(!overlaps(firstMetrics.actions, firstMetrics.noteSummary), `${tag}: actions overlap optional writing`);
    assert(firstMetrics.scrollWidth <= firstMetrics.innerWidth + 1);
    if (width === 1024 && reducedMotion === 'reduce') {
      await page.screenshot({ path: `${out}/01-first-reading-1024.png` });
      report.after.firstReading1024 = firstMetrics;
    }

    // Start experience -> reading turn prose first, folded state board
    await page.locator('[data-first-reading=start]').click();
    await page.locator('[data-turn-phase=reading]').waitFor();
    await page.locator('[data-scene-image]').evaluate(img => img.decode());
    const turnMetrics = await page.evaluate(() => {
      const passage = document.querySelector('#scene-passage')?.getBoundingClientRect().toJSON();
      const nav = document.querySelector('.scene-reading-nav')?.getBoundingClientRect().toJSON();
      const notes = document.querySelector('.scene-notes');
      const foldOpen = notes.open;
      return { passage, nav, foldOpen, innerHeight: window.innerHeight };
    });
    assert.equal(turnMetrics.foldOpen, false, 'state board starts folded on reading turn');
    assert.equal(await page.locator('.scene-notes [data-state-board]').isVisible(), false);
    assert.equal(await page.getByRole('button', {name: '행동 고르기', exact: true}).count(), 1);
    await page.locator('.scene-notes > summary').click();
    await page.locator('#open-history').click();
    await page.getByRole('heading', { name: '지금까지 오간 말' }).waitFor();
    await page.keyboard.press('Escape');
    await page.locator('.scene-notes > summary').click();
    if (width === 1024) assert(turnMetrics.nav.bottom <= height + 1, `${tag}: next/choose nav must fit in viewport`);
    if (width === 1024 && reducedMotion === 'reduce') {
      await page.screenshot({ path: `${out}/02-prince-reading-turn-1024.png` });
      report.after.turnReading1024 = turnMetrics;
    }

    // Check radio + speech draft preservation across phase switch
    await page.getByRole('button', { name: '행동 고르기', exact: true }).click();
    await page.locator('#choice-withdraw').check();
    await page.locator('#write-own .story-info-trigger').click();
    await page.locator('#speech').fill('지금은 부탁하지 않을게.');
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: '장면 읽기', exact: true }).click();
    await page.getByRole('button', { name: '행동 고르기', exact: true }).click();
    assert(await page.locator('#choice-withdraw').isChecked());

    // The submitted choice immediately opens the partner's actual film. Rewind restores the decision.
    await page.locator('#act button[type=submit]').click();
    const reaction = page.locator('.reaction-film');
    await reaction.waitFor();
    const video = reaction.locator('video');
    assert.match(await video.getAttribute('src'), /swallow-rest-ledge-v1/);
    assert.equal(await video.locator('track[kind=captions]').count(), 0, 'resting silently has no invented dialogue');
    if (reducedMotion === 'no-preference') await page.waitForFunction(() => document.querySelector('.reaction-film video')?.currentTime > 0);
    else assert(await video.evaluate(element => element.paused));
    assert.equal(await page.locator('dialog:modal').count(), 0);
    await reaction.getByRole('button', { name: '← 이전 선택으로' }).click();
    assert(await page.locator('#choice-withdraw').isChecked());
    await page.reload();
    assert(await page.locator('#choice-withdraw').isChecked());
    assert.equal(await page.locator('#speech').inputValue(), '지금은 부탁하지 않을게.');
    await page.locator('#act button[type=submit]').click();
    await reaction.waitFor();
    await reaction.getByRole('button', {name:'건너뛰기'}).click();
    await page.locator('#open-reading').waitFor();

    // Open original reading dialog -> scoped to linked scene first (1/4쪽)
    await page.locator('#open-reading').click();
    const dialog = page.locator('#reading:modal');
    await dialog.waitFor();
    const dialogBefore = await page.evaluate(() => ({
      eyebrow: document.querySelector('#reading .eyebrow')?.textContent,
      title: document.querySelector('#reading-title')?.textContent,
      prevDisabled: document.querySelector('#reading [data-page="-1"]')?.disabled,
      nextDisabled: document.querySelector('#reading [data-page="1"]')?.disabled,
      hasAllToggle: Boolean(document.querySelector('#reading [data-reading-scope=all]')),
    }));
    assert.equal(dialogBefore.eyebrow, '이번 장면 원작 · 1/5쪽');
    assert.equal(dialogBefore.prevDisabled, true);
    assert.equal(dialogBefore.nextDisabled, false);
    assert.equal(dialogBefore.hasAllToggle, true);
    if (width === 1024 && reducedMotion === 'reduce') {
      await page.screenshot({ path: `${out}/04-scoped-original-dialog-1024.png` });
      report.after.originalDialogEnding = dialogBefore;
    }

    // Test optional full browse and return to scene scope, plus Seamstress/Mayor optional access
    await dialog.locator('[data-reading-scope=all]').click();
    assert.match(await dialog.locator('.eyebrow').innerText(), /\/17쪽/);
    await dialog.locator('[data-reading-scope=scene]').click();
    assert.match(await dialog.locator('.eyebrow').innerText(), /이번 장면 원작 · \d\/5쪽/);
    await dialog.locator('.prince-original-more > summary').click();
    assert.deepEqual(await dialog.locator('.prince-original-more [data-action=perspective-reading]').allTextContents(), ['재봉사 읽기', '시장 읽기']);

    // Go to page 3/4 (page 6: swallow's reply) and pick swallow's answer
    await dialog.locator('[data-page="1"]').click();
    await dialog.locator('[data-page="1"]').click();
    await dialog.locator('[data-source-pick="6:1"]').click();
    await dialog.getByRole('button', { name: '읽기를 마치고 글 쓰기' }).click();
    await page.waitForFunction(() => document.activeElement?.id === 'reflection-title');
    if (reducedMotion === 'no-preference') await page.waitForTimeout(700);

    const writingMetrics = await page.evaluate(() => {
      const title = document.querySelector('#reflection-title')?.getBoundingClientRect().toJSON();
      const ev = document.querySelector('#reflection-evidence')?.getBoundingClientRect().toJSON();
      const meaning = document.querySelector('#reflection-meaning')?.getBoundingClientRect().toJSON();
      const question = document.querySelector('#reflection-question')?.textContent ?? '';
      const placeholder = document.querySelector('#reflection-meaning')?.getAttribute('placeholder');
      return {
        scrollY: Math.round(window.scrollY),
        activeElementId: document.activeElement?.id,
        titleTop: Math.round(title.top),
        evidenceTop: Math.round(ev.top),
        evidenceBottom: Math.round(ev.bottom),
        meaningTop: Math.round(meaning.top),
        meaningBottom: Math.round(meaning.bottom),
        question,
        placeholder,
      };
    });
    assert.equal(writingMetrics.activeElementId, 'reflection-title', 'heading gets keyboard focus, not textarea');
    assert.equal(writingMetrics.placeholder, null, 'no answer-giving placeholder');
    assert(writingMetrics.evidenceBottom <= height, `${tag}: picked quote must be visible (${writingMetrics.evidenceBottom} > ${height})`);
    assert(writingMetrics.meaningBottom <= height, `${tag}: first input must be visible (${writingMetrics.meaningBottom} > ${height})`);
    assert.match(writingMetrics.question, /발치에 앉아 잠시 쉬었어요/);
    assert.match(writingMetrics.question, /짚은 제비의 답/);
    if (width === 1024 && reducedMotion === 'reduce') {
      await page.screenshot({ path: `${out}/05-after-continue-to-writing-1024.png` });
      report.after.afterContinueToWriting1024 = writingMetrics;
    }
    if (width === 390) {
      await page.screenshot({ path: `${out}/06-after-continue-to-writing-390.png` });
      report.after.afterContinueToWriting390 = writingMetrics;
    }

    // Typing should NOT steal scroll position when user scrolls while writing
    await page.locator('#reflection-meaning').focus();
    await page.evaluate(() => window.scrollBy(0, 80));
    const scrollBeforeType = await page.evaluate(() => Math.round(window.scrollY));
    await page.keyboard.type('춥지만 하룻밤은 돕겠다는 뜻이에요.');
    const scrollAfterType = await page.evaluate(() => Math.round(window.scrollY));
    assert(Math.abs(scrollAfterType - scrollBeforeType) <= 5, `typing must not jump scroll (${scrollBeforeType} -> ${scrollAfterType})`);

    // Change quote to Scene 1 (unexperienced!) -> question must not presuppose Scene 1 and must match speaker
    await page.getByRole('button', { name: '짚은 말 바꾸기', exact: true }).click();
    await page.locator('#source-scene').selectOption('1');
    const firstScene1 = page.locator('.learning-source details').first();
    await firstScene1.locator('summary').click();
    await firstScene1.locator('[data-source-pick="11:2"]').click();
    await page.waitForFunction(() => document.activeElement?.id === 'reflection-title');
    const switchedQ = await page.locator('#reflection-question').innerText();
    assert.match(switchedQ, /아직 겪지 않은 대목/);
    assert.match(switchedQ, /짚은 제비의 말과 행동/);
    assert.equal(await page.locator('#reflection-meaning').inputValue(), '춥지만 하룻밤은 돕겠다는 뜻이에요.', 'draft retained on quote change');

    report.checks.push({ kind: 'solo-prince', tag, firstOk: true, readingFirstOk: true, artOk: true, scopedOk: true, writingScrollOk: true, switchedQuestionOk: true });
    await ctx.close();
  }

  // 2. Solo Swallow (1024x768): Private observation reading turn (prose first, state change note, private info kept, cross-art transition no blank)
  {
    const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    watch(page);
    await dismissUnexpectedReactionFilms(page);
    let delayImages = false;
    await page.route(/\.webp$/, async route => {
      if (delayImages) await new Promise(r => setTimeout(r, 250));
      await route.continue();
    });
    await page.goto(`${base}/ensemble.html?solo=happy-prince-v1&seat=1`);
    await page.locator('[data-first-reading=start]').click();
    await page.locator('[data-do=npc]').click();
    await openDecision(page);
    await page.locator('#choice-accept').check();
    await page.locator('#act button[type=submit]').click();
    await openDecision(page);
    await page.locator('#choice-deliver').check();
    delayImages = true;
    await page.locator('#act button[type=submit]').click();
    await page.locator('[data-turn-phase=reading]').waitFor();
    const duringCrossArt = await page.evaluate(() => {
      const img = document.querySelector('[data-scene-image]');
      return { src: img?.getAttribute('src'), complete: img?.complete, naturalWidth: img?.naturalWidth, blank: Boolean(img && (!img.complete || img.naturalWidth === 0)) };
    });
    assert.equal(duringCrossArt.blank, false, 'swallow cross-art transition must keep previous allowed image without blank box');
    await page.waitForTimeout(350);
    const observeMetrics = await page.evaluate(() => {
      const passage = document.querySelector('#scene-passage')?.getBoundingClientRect().toJSON();
      const nav = document.querySelector('.scene-reading-nav')?.getBoundingClientRect().toJSON();
      const board = document.querySelector('.scene-notes [data-state-board]');

      const imgSrc = document.querySelector('[data-scene-image]')?.getAttribute('src');
      return { passageTop: Math.round(passage.top), navBottom: Math.round(nav.bottom), boardText: board.textContent, imgSrc };
    });
    assert(observeMetrics.navBottom <= 768, `swallow observe nav must fit in 768 (${observeMetrics.navBottom})`);
    assert.match(observeMetrics.boardText, /왕자의 보석·금박/);
    assert.equal(await page.locator('.scene-notes').getAttribute('open'), null);
    assert.match(observeMetrics.imgSrc, /ruby-room/);
    await page.screenshot({ path: `${out}/07-swallow-observe-reading-1024.png` });
    report.after.swallowObserveReading1024 = { duringCrossArt, observeMetrics };
    report.checks.push({ kind: 'solo-swallow', observeMetrics, duringCrossArt });
    await ctx.close();
  }

  // 3. Classroom (4 students, Happy Prince):
  //    - '책장' click protected by cancelable modal dialog (cancel stays, confirm leaves, reconnect restores classroom!)
  //    - Reading turn prose-first in classroom too
  //    - Polling arrival of PrinceDiscussion does NOT steal scroll while student is writing
  //    - 390x844 mobile ending + discussion has bottom-left settings button intact and ZERO overlap with text/touch targets
  //    - Teacher space Happy Prince lesson guide opens Synopsis directly (manual + ensemble + classroom)
  {
    const teacherCtx = await browser.newContext({ viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce' });
    const teacher = await teacherCtx.newPage();
    watch(teacher);
    await teacher.goto(`${base}/teacher.html`);

    // 3a. Teacher manual -> Happy Prince guide -> direct Synopsis
    await teacher.getByRole('button', { name: /교사용 매뉴얼/ }).click();
    await teacher.locator('summary', { hasText: '행복한 왕자 수업 안내' }).click();
    await teacher.locator('[data-action=teacher-prince-synopsis]').click();
    await teacher.locator('.teacher-synopsis-dialog:modal').waitFor();
    assert.match(await teacher.locator('.teacher-synopsis-dialog:modal').innerText(), /행복한 왕자 · 줄거리/);
    await teacher.screenshot({ path: `${out}/08-teacher-synopsis-direct-1024.png` });
    await teacher.keyboard.press('Escape');
    await teacher.locator('.teacher-synopsis-dialog:modal').waitFor({ state: 'hidden' });
    await teacher.getByRole('button', { name: '← 메뉴 모음', exact: true }).click();

    // 3b. Same-character mode Setup -> select Happy Prince -> direct Synopsis
    await teacher.locator('#teacher-management').click();
    await teacher.getByRole('radio', { name: '같은 인물 맡기', exact: true }).check();
    await teacher.locator('[data-class-view=before]').click();
    await teacher.locator('[data-class-view=create]').click();
    await teacher.locator('#teacher-work-happy-prince-v1').check();
    await teacher.locator('[data-action=teacher-prince-synopsis]').click();
    await teacher.locator('.teacher-synopsis-dialog:modal').waitFor();
    assert.match(await teacher.locator('.teacher-synopsis-dialog:modal').innerText(), /행복한 왕자 · 줄거리/);
    await teacher.keyboard.press('Escape');

    // 3c. Ensemble mode Create -> select Happy Prince -> direct Synopsis -> open class
    await teacher.getByRole('radio', { name: '서로 다른 인물 맡기', exact: true }).check();
    await openTeacherTask(teacher, 'create');
    await teacher.locator('select[name=episode]').selectOption('happy-prince-v1');
    await teacher.locator('.teacher-prince-guide > summary').click();
    await teacher.locator('[data-action=teacher-prince-synopsis]').click();
    await teacher.locator('.teacher-synopsis-dialog:modal').waitFor();
    await teacher.keyboard.press('Escape');
    await teacher.locator('#create button[type=submit]').click();
    await teacher.locator('.code').waitFor();
    const code = (await teacher.locator('.code').innerText()).trim();

    const students = [];
    for (let i = 0; i < 4; i++) {
      const ctx = await browser.newContext({ viewport: i === 0 ? { width: 390, height: 844 } : { width: 1024, height: 768 }, reducedMotion: 'reduce' });
      const p = await ctx.newPage();
      watch(p);
      await dismissUnexpectedReactionFilms(p);
      await p.goto(`${base}/ensemble.html?class=${code}`);
      await p.locator('#nickname').fill(`학생${i + 1}`);
      await p.locator('#join button').click();
      await p.locator('[data-do=ready]').click();
      students.push(p);
    }
    await teacher.locator('[data-command=start]').click();
    await students[0].locator('#stage-title').waitFor();

    // Test '책장' guard during active classroom session on student 0:
    // Cancel stays in class; confirm goes to shelf; '함께 하기' -> '방으로 돌아가기' reconnects!
    await students[0].locator('header.top a.ui-chapter-nav__back').click();
    const leaveDialog = students[0].locator('#leave-class-dialog:modal');
    await leaveDialog.waitFor();
    assert.equal(await students[0].evaluate(() => document.activeElement?.textContent), '수업에 머무르기');
    await leaveDialog.getByRole('button', { name: '수업에 머무르기' }).click();
    await leaveDialog.waitFor({ state: 'hidden' });
    assert.match(students[0].url(), /ensemble\.html/);

    await students[0].locator('header.top a.ui-chapter-nav__back').click();
    await leaveDialog.waitFor();
    await leaveDialog.getByRole('button', { name: '책장으로 나가기' }).click();
    await students[0].waitForURL(/index\.html#solo/);
    await students[0].goto(`${base}/index.html#class`);
    await students[0].getByRole('button', { name: '방으로 돌아가기' }).click();
    await students[0].waitForURL(/ensemble\.html/);
    await students[0].locator('#stage-title').waitFor();

    // Verify reading turn prose-first in classroom (student 0 is Prince pair 1)
    assert(await students[0].locator('.scene-notes > summary').isVisible());
    assert.equal(await students[0].locator('[data-state-board]').isVisible(), false);

    // Pair 1: withdraw -> leave; Pair 2: withdraw -> rest
    for (const [pIdx, sIdx, swAction] of [[0, 1, 'leave'], [2, 3, 'rest']]) {
      await openDecision(students[pIdx]);
      await students[pIdx].locator('#choice-withdraw').check();
      await students[pIdx].locator('#act button[type=submit]').click();
      await students[sIdx].locator('[data-turn-phase=reading]').waitFor();
      await openDecision(students[sIdx]);
      await students[sIdx].locator(`#choice-${swAction}`).check();
      await students[sIdx].locator('#act button[type=submit]').click();
      await students[pIdx].locator('.ending-overview').waitFor();
      await students[sIdx].locator('.ending-overview').waitFor();
    }

    // Student 0 (390x844) opens original -> moves to page 2/4 (page 5) -> picks prince's quote -> continues to writing -> starts typing
    await students[0].locator('#open-reading').click();
    await students[0].locator('#reading [data-page="1"]').click();
    await students[0].locator('#reading [data-source-pick="5:1"]').click();
    await students[0].getByRole('button', { name: '읽기를 마치고 글 쓰기' }).click();
    await students[0].waitForFunction(() => document.activeElement?.id === 'reflection-title');
    const qClassLeave = await students[0].locator('#reflection-question').innerText();
    assert.match(qClassLeave, /지붕 너머로 날아갔어요/);
    assert.match(qClassLeave, /짚은 왕자의 말/);

    // Focus #reflection-meaning and type; while typing, students 1,2,3 finish reading -> PrinceDiscussion arrives via polling!
    await students[0].locator('#reflection-meaning').focus();
    await students[0].locator('#reflection-meaning').fill('왕자가 간절히 부탁하고 있어요.');
    for (const p of students.slice(1)) {
      await p.locator('#open-reading').click();
      await p.locator('#reading [data-source-pick]').first().click();
      await p.getByRole('button', { name: '읽기를 마치고 글 쓰기' }).click();
      await p.locator('#reflection-title').waitFor();
    }
    // Wait for PrinceDiscussion to arrive on student 0 via polling
    await students[0].locator('.pair-discussion').waitFor();
    assert.equal(await students[0].evaluate(() => document.activeElement?.id), 'reflection-meaning', 'polling update must not steal focus from textarea');
    assert.equal(await students[0].locator('#reflection-meaning').inputValue(), '왕자가 간절히 부탁하고 있어요.');

    // Check 390x844 mobile ending/discussion clearance vs bottom-left settings button
    await students[0].evaluate(() => window.scrollTo(0, 0));
    await students[0].locator('.pair-discussion').scrollIntoViewIfNeeded();
    await students[0].screenshot({ path: `${out}/09-mobile-390-discussion-clearance.png` });
    const mobileClearance = await students[0].evaluate(() => {
      const gear = document.querySelector('.experience-settings-launcher')?.getBoundingClientRect().toJSON();
      const discussion = document.querySelector('.pair-discussion')?.getBoundingClientRect().toJSON();
      const title = document.querySelector('#pair-discussion-title')?.getBoundingClientRect().toJSON();
      const footer = document.querySelector('#ensemble > .footer-actions')?.getBoundingClientRect().toJSON();
      return {
        gear, discussion, title, footer,
        gearLabel: document.querySelector('.experience-settings-launcher')?.getAttribute('aria-label'),
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      };
    });
    assert.equal(mobileClearance.gearLabel, '설정');
    assert(!overlaps(mobileClearance.gear, mobileClearance.title), 'settings must not overlap discussion heading');
    assert(!overlaps(mobileClearance.gear, mobileClearance.discussion), 'settings must not overlap discussion text');
    assert(mobileClearance.scrollWidth <= mobileClearance.innerWidth + 1);
    // Scroll to very bottom and check footer buttons are clear of settings button
    await students[0].evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const bottomFooterCheck = await students[0].evaluate(() => {
      const gear = document.querySelector('.experience-settings-launcher')?.getBoundingClientRect().toJSON();
      const buttons = [...document.querySelectorAll('#ensemble > .footer-actions button')].map(b => {
        const r = b.getBoundingClientRect();
        return { text: b.textContent, rect: r.toJSON(), hit: b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)) };
      });
      return { gear, buttons };
    });
    for (const b of bottomFooterCheck.buttons) {
      assert(!overlaps(bottomFooterCheck.gear, b.rect), `settings overlaps footer button ${b.text}`);
      assert(b.hit, `footer button ${b.text} must be reachable by touch`);
    }
    report.after.mobileEnding390 = { mobileClearance, bottomFooterCheck };
    report.checks.push({ kind: 'classroom-prince', leaveGuardAndReconnect: true, pollingPreservesFocus: true, mobileClearanceOk: true, teacherSynopsisDirect: true });

    for (const p of students) await p.context().close();
    await teacherCtx.close();
  }

  assert.deepEqual(report.errors, []);
  report.passed = true;
} finally {
  await writeFile(`${out}/results.json`, JSON.stringify(report, null, 2));
  await browser.close();
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
console.log(JSON.stringify({ passed: report.passed, checks: report.checks.length, errors: report.errors.length }));
