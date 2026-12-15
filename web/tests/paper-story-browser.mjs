import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium, webkit } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { ensembleWorks, ensembleVersion } from '../dist/ensemble-content.js';
import { createEnsembleWorld, ensembleChoices, ensembleNode, ensembleStep } from '../dist/ensemble-engine.js';
import { openSoloBook, selectSoloRole } from './book-selection-journey.mjs';
import { dismissUnexpectedReactionFilms, openDecision, openSpeech, sendAction } from './ensemble-student-journey.mjs';

const out = process.env.IYAGI_QA_OUTPUT;
assert(out, 'Set IYAGI_QA_OUTPUT to a directory for the screenshots and results');
await mkdir(out, { recursive: true });
const server = createServer({ store: new RoomStore() });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const engine = process.env.IYAGI_QA_BROWSER === 'webkit' ? webkit : chromium;
const browser = await engine.launch(engine === chromium ? {
  executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
} : {});
const roles = {
  'palace-draft-v4': 'rabbit',
  'honggildong-v3': 'gildong',
  'happy-prince-v1': 'prince-statue',
  'everlasting-shirt-v1': 'shirt-teacher',
  'emperor-clothes-v1': 'emperor-minister',
};
const results = [];
const classicRoutes = [];

async function dimensions(page) {
  return page.locator('.paper-book--scene').evaluate(book => {
    const bookRect = book.getBoundingClientRect();
    const spread = book.querySelector('.paper-spread').getBoundingClientRect();
    const copy = getComputedStyle(book.querySelector('.paper-copy'));
    return {
      side: Math.round(spread.left - bookRect.left),
      bottom: Math.round(bookRect.bottom - spread.bottom),
      columns: getComputedStyle(book.querySelector('.paper-spread')).gridTemplateColumns.split(' ').length,
      width: Math.round(spread.width),
      artWidth: book.querySelector('.paper-illustration').getBoundingClientRect().width,
      overflow: document.documentElement.scrollWidth - innerWidth,
      paper: copy.backgroundImage,
    };
  });
}

function geometry(page, selector = '.paper-book') {
  return page.locator(selector).evaluate(element => {
    const bounds = node => {
      const { x, y, width, height } = node.getBoundingClientRect();
      return [x, y, width, height].map(value => Math.round(value * 10) / 10);
    };
    const illustration = element.querySelector('.paper-illustration');
    return { book: bounds(element), illustration: illustration && bounds(illustration) };
  });
}

async function assertPageButton(page, button, label) {
  assert(await page.evaluate(() => document.scrollingElement.scrollHeight <= innerHeight + 1), `${label}: the document fits the viewport`);
  assert(await button.evaluate(el => {
    const rect = el.getBoundingClientRect();
    const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
    return rect.top >= 0 && rect.bottom <= innerHeight + 1 && el.contains(hit);
  }), `${label}: the button is in view without scrolling`);
}

async function swipe(page, locator, dx, dy, whileHeld) {
  const box = await locator.boundingBox();
  const x = Math.round(box.x + box.width / 2), y = Math.round(box.y + box.height / 2);
  const session = await page.context().newCDPSession(page);
  try {
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + dx, y: y + dy }] });
    if (whileHeld) await whileHeld();
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } finally {
    await session.detach();
  }
}

function finishWorld(work, seat) {
  const members = seat === 0 ? ['me', 'partner'] : ['partner', 'me'];
  let world = createEnsembleWorld(work, members, ensembleVersion);
  for (let step = 0; world.node !== 'end'; step++) {
    assert(step < 80, `${work}: ending should be reachable`);
    world = ensembleStep(world, ensembleNode(world).actor, ensembleChoices(world)[0].id);
  }
  return world;
}

try {
  for (const work of Object.keys(ensembleWorks)) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, hasTouch: true, reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await dismissUnexpectedReactionFilms(page);
    await page.goto(origin + '/#solo');
    await openSoloBook(page, work);
    await selectSoloRole(page, roles[work]);
    await page.locator('[data-action=start-solo]').click();
    const firstSpread = page.locator('.paper-book--opening');
    await firstSpread.waitFor();
    assert.equal(await firstSpread.getByText('이 대목의 출처', { exact: true }).count(), 0);
    const paper = firstSpread.locator('.first-reading-right');
    assert.match(await paper.evaluate(leaf => getComputedStyle(leaf).backgroundImage), /pressed-fiber-v1\.webp/);
    const opening = (await geometry(page)).book;
    const start = firstSpread.locator('[data-first-reading=start]');
    await assertPageButton(page, start, `${work} opening`);
    await page.screenshot({ path: `${out}/${work}-opening.png` });
    const note = firstSpread.locator('#first-reading-note');
    const noteToggle = firstSpread.locator('.first-reading-note-box > summary');
    await noteToggle.click();
    await note.fill('읽으면서 떠오른 생각');
    await page.setViewportSize({ width: 390, height: 844 });
    assert.equal(await note.inputValue(), '읽으면서 떠오른 생각');
    await assertPageButton(page, start, `${work} phone opening with note`);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await page.screenshot({ path: `${out}/${work}-opening-phone.png` });
    await page.evaluate(() => { document.documentElement.dataset.contrast = 'contrast'; });
    assert.equal(await paper.evaluate(leaf => getComputedStyle(leaf).backgroundImage), 'none');
    await page.evaluate(() => { delete document.documentElement.dataset.contrast; });
    const soloUrl = page.url();
    const resume = page.getByRole('dialog', { name: '읽던 이야기부터 이어 할까요?' });
    await page.reload();
    await resume.waitFor();
    assert.equal(await firstSpread.count(), 0, 'the reading stays closed while the decision is open');
    await page.waitForFunction(() => document.activeElement?.matches('.resume-dialog button[value=resume]'));
    if (work === 'honggildong-v3') await page.screenshot({ path: `${out}/resume-phone.png` });
    if (work === 'honggildong-v3') {
      await resume.waitFor();
      await page.keyboard.press('Escape');
      await page.waitForURL(origin + '/index.html');
      await page.goto(soloUrl);
    }
    await resume.getByRole('button', { name: '이어하기' }).click();
    await noteToggle.click();
    await page.setViewportSize({ width: 1440, height: 900 });
    assert.equal(await note.inputValue(), '읽으면서 떠오른 생각');
    await noteToggle.click();
    assert.deepEqual((await geometry(page)).book, opening);
    await page.locator('.paper-book--opening [data-first-reading=start]').click();
    const seat = Number(new URL(page.url()).searchParams.get('seat'));
    await page.locator('.paper-spread #stage-title').waitFor();
    await page.locator('[data-scene-image]').evaluate(img => img.decode());
    const landscape = await dimensions(page);
    assert(landscape.columns === 2 && landscape.side > landscape.bottom && landscape.overflow === 0, work);
    assert(Math.abs(landscape.artWidth * 2 - landscape.width) <= 1, work + ' equal leaves');
    assert.equal(await page.locator('.scene-phase-nav').count(), 0);
    assert.deepEqual(await page.locator('.scene-folios [aria-hidden]').allTextContents(), ['1', '2']);
    const reading = await geometry(page);
    await assertPageButton(page, page.locator('.scene-reading-nav button:last-child'), `${work} first scene`);
    assert.equal(await page.locator('.paper-illustration .paper-work-title').count(), 0);
    assert(await page.locator('[data-scene-passage]').evaluate(text =>
      text.getBoundingClientRect().bottom <= text.parentElement.getBoundingClientRect().bottom + .5),
    `${work}: whole passage fits on the page`);
    assert.deepEqual(reading.book, opening, `${work}: opening and scene use the same book frame`);
    if (await page.getByRole('button', { name: '다음 쪽', exact: true }).count()) {
      await page.locator('.scene-reading-nav button:last-child').click();
      assert.deepEqual(await page.locator('.scene-folios [aria-hidden]').allTextContents(), ['3', '4']);
      assert.deepEqual(await geometry(page), reading, `${work}: turning a page keeps the illustration and book in place`);
      assert.equal(await page.locator('.paper-right-page .paper-copy').evaluate(pane => pane.scrollTop), 0,
        `${work}: a new page keeps the chapter heading in view on desktop`);
    }
    if (engine === chromium && await page.locator('.scene-reading-nav button:first-child').isEnabled()) {
      const folios = page.locator('.scene-folios [aria-hidden]');
      const passage = page.locator('[data-scene-passage]');
      const text = await passage.textContent();
      await swipe(page, passage, 4, -70);
      assert.deepEqual(await folios.allTextContents(), ['3', '4'], 'a vertical gesture keeps the page');
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      const fold = page.locator('.paper-turn');
      await swipe(page, passage, 35, 2, async () => {
        await fold.waitFor({ state: 'attached' });
        assert.equal(await passage.textContent(), text, 'a preview keeps the current reading position');
        assert.notEqual(await fold.locator('.paper-turn-under').textContent(), await fold.locator('.paper-turn-over').textContent());
      });
      await fold.waitFor({ state: 'detached' });
      assert.deepEqual(await folios.allTextContents(), ['3', '4'], 'short drag settles back onto the same spread');
      await swipe(page, passage, 180, 4);
      await page.waitForFunction(() => document.querySelector('.scene-folios span')?.textContent === '1');
      await swipe(page, page.locator('.paper-illustration'), -125, 2);
      await page.waitForFunction(() => document.querySelector('.scene-folios span')?.textContent === '3');
      assert.equal(await passage.textContent(), text);
      assert.equal(await page.locator('#reading[open]').count(), 0, 'swiping the picture does not zoom it');
      await fold.waitFor({ state: 'detached' });
      await page.emulateMedia({ reducedMotion: 'reduce' });
    }
    await page.screenshot({ path: `${out}/${work}-scene.png` });
    await openDecision(page);
    assert.deepEqual(await geometry(page), reading, `${work}: opening choices keeps the book in place`);
    await page.locator('[name=action]').first().check();
    const selection = await page.locator('[name=action]:checked').inputValue();
    for (const [width, height] of [[667, 375], [844, 390], [1024, 768], [1366, 768]]) {
      await page.setViewportSize({width, height});
      const spread = await dimensions(page);
      assert.equal(spread.columns, 2);
      assert(Math.abs(spread.artWidth * 2 - spread.width) <= 1, work);
      assert.equal(await page.locator('[name=action]:checked').inputValue(), selection);
      await assertPageButton(page, page.locator('#act button[type=submit]'), work + ' landscape decision');
    }
    await openSpeech(page);
    await page.locator('#speech').fill('화면을 돌려도 선택과 함께 남는 말');
    await page.keyboard.press('Escape');
    await page.setViewportSize({ width: 390, height: 844 });
    const phone = await dimensions(page);
    assert(phone.columns === 1 && phone.overflow === 0, work);
    const phoneDecision = await geometry(page);
    const phonePane = page.getByRole('region', { name: '장면 본문' });
    await phonePane.evaluate(pane => pane.scrollTop = pane.scrollHeight);
    assert(await phonePane.evaluate(pane => pane.scrollHeight <= pane.clientHeight + 1 || pane.scrollTop > 0), `${work}: the phone's right-hand page is fully visible or can scroll to the end`);
    assert.deepEqual(await geometry(page), phoneDecision, `${work}: scrolling a long page keeps the book still`);
    await page.getByRole('button', { name: '장면 다시 읽기', exact: true }).click();
    assert.deepEqual(await geometry(page), phoneDecision, `${work}: returning to reading keeps the same mobile frame`);
    await openDecision(page);
    assert.deepEqual(await geometry(page), phoneDecision, `${work}: opening choices keeps the same mobile frame`);
    await page.screenshot({ path: `${out}/${work}-phone.png`, fullPage: true });
    await page.setViewportSize({ width: 320, height: 568 });
    const compactFrame = await geometry(page);
    await page.getByRole('button', { name: '장면 다시 읽기', exact: true }).click();
    assert.deepEqual(await geometry(page), compactFrame);
    assert(await page.locator('[data-scene-passage]').evaluate(passage => {
      const paneTop = passage.closest('.paper-copy').getBoundingClientRect().top;
      return passage.getBoundingClientRect().top >= paneTop - 1;
    }), `${work}: the next reading starts with the first line in view`);
    await openDecision(page);
    await page.setViewportSize({ width: 1024, height: 768 });
    const tablet = await dimensions(page);
    assert(tablet.columns === 2 && tablet.overflow === 0, work);
    assert.equal(await page.locator('[name=action]:checked').inputValue(), selection);
    await openSpeech(page);
    assert.equal(await page.locator('#speech').inputValue(), '화면을 돌려도 선택과 함께 남는 말');
    await page.keyboard.press('Escape');
    if (work === 'honggildong-v3') {
      const reopened = await context.newPage();
      reopened.setDefaultTimeout(10000);
      await reopened.goto(soloUrl);
      await reopened.getByRole('button', { name: '이어하기' }).click();
      await reopened.locator('[data-turn-phase=decision]').waitFor();
      assert.equal(await reopened.locator('[name=action]:checked').inputValue(), selection);
      await openSpeech(reopened);
      assert.equal(await reopened.locator('#speech').inputValue(), '화면을 돌려도 선택과 함께 남는 말');
      await reopened.close();
    }
    await sendAction(page);
    await page.locator('#act').waitFor({state: 'detached'});
    if (await page.locator('[data-do=npc]').count()) await page.locator('[data-do=npc]').click();
    if (work === 'emperor-clothes-v1') {
      await openDecision(page);
      await page.evaluate(() => scrollTo(0, 0));
      const commit = await page.locator('#act button[type=submit]').boundingBox();
      assert(commit && commit.y + commit.height <= 768, 'Emperor follow-up decision fits on the tablet');
    }

    const beforeEnding = (await geometry(page)).book;
    const key = `iyagi-ensemble-solo-v1:${work}:seat${seat}`;
    const previous = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
    await page.reload();
    await resume.getByRole('button', { name: '처음부터 읽기' }).click();
    await firstSpread.waitFor();
    assert.equal(page.url(), soloUrl);
    assert.equal(await note.inputValue(), '');
    const restarted = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
    assert.deepEqual(restarted.world.members, previous.world.members);
    assert.equal(restarted.world.episode, work);
    assert.equal(restarted.previousId, previous.id);
    assert.equal(restarted.world.revision, 0);
    assert.equal(restarted.entryReading.position, 0);
    assert.deepEqual(await page.evaluate(id => JSON.parse(localStorage.getItem('iyagi-ensemble-archive:' + id)), previous.id), previous);
    await page.reload();
    await firstSpread.waitFor();
    const world = finishWorld(work, seat);
    await page.evaluate(({ key, world }) => localStorage.setItem(key, JSON.stringify({ id: 'paper-ending-test', world })), { key, world });
    await page.reload();
    await resume.getByRole('button', { name: '이어하기' }).click();
    await page.locator('.paper-ending #stage-title').waitFor();
    await page.locator('#write-from-play').click();
    const picker = page.locator('#reflection-choice');
    if (!await picker.inputValue()) await picker.selectOption({index: 1});
    const reasons = page.locator('.reflection-reasons button');
    let pickedReason = '';
    if (await reasons.count()) {
      assert.equal(await reasons.count(), 2, work + ' offers a pair tied to this choice');
      pickedReason = await reasons.first().innerText();
      await reasons.first().click();
    } else {
      assert(await page.locator('.feedback-quotes[open]').isVisible());
    }
    assert.equal(await page.locator('#reflection-text').inputValue(), '');
    const ownWords = '다시 읽어 보니 다른 마음도 이해돼요.';
    await page.locator('#reflection-text').fill(ownWords);
    await page.getByRole('button', {name:'결말로 돌아가기'}).click();
    await page.locator('#write-from-play').click();
    assert.equal(await page.locator('#reflection-text').inputValue(), ownWords);
    await page.getByRole('button', {name:'결말로 돌아가기'}).click();
    assert.deepEqual((await geometry(page)).book, beforeEnding, `${work}: results keep the same book frame`);
    await page.locator('#open-reading').click();
    await page.locator('.paper-comparison').waitFor();
    assert.equal(await page.locator('#experienced-title').textContent(), '가상 체험 이야기');
    assert.equal(await page.locator('.paper-original-label').textContent(), '원작 이야기');
    assert.match(await page.locator('.paper-experience .small').textContent(), /고른 행동/);
    assert((await page.locator('#reading > form button').boundingBox()).y < 900);
    assert(await page.locator('.paper-original .prose').count());
    await page.screenshot({ path: `${out}/${work}-compare.png` });
    const sourceDialog = page.locator('#reading');
    const sourceFrame = (await geometry(page, '#reading')).book;
    const nextPassage = sourceDialog.locator('[data-page="1"]');
    if (await nextPassage.isEnabled()) {
      await nextPassage.click();
      assert.deepEqual((await geometry(page, '#reading')).book, sourceFrame, `${work}: the original reader's bounds are stable`);
      assert.equal(await page.locator('#reading-body').evaluate(body => body.scrollTop), 0);
    }
    const wholeOriginal = sourceDialog.locator('[data-reading-scope="all"]');
    if (await wholeOriginal.count()) {
      await wholeOriginal.click();
      assert.deepEqual((await geometry(page, '#reading')).book, sourceFrame, `${work}: the reading window is stable after switching scope`);
    }
    await page.keyboard.press('Escape');

    await page.setViewportSize({ width: 844, height: 390 });
    await page.locator(`[data-full-story="${work}"]:visible`).click();
    const dialog = page.locator('.full-story-reader[open]');
    const nav = await dialog.locator('nav').boundingBox();
    assert(nav && nav.y + nav.height <= 390, work);
    const wholeStoryFrame = (await geometry(page, '.full-story-reader[open]')).book;
    await dialog.getByRole('button', { name: '다음 쪽', exact: true }).click();
    assert.deepEqual((await geometry(page, '.full-story-reader[open]')).book, wholeStoryFrame,
      `${work}: the whole-story reader's bounds are stable`);
    const bookmark = await dialog.locator('article').getAttribute('data-source-page');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
    assert.equal(await dialog.locator('article').getAttribute('data-source-page'), bookmark);
    await page.keyboard.press('Escape');
    await page.locator('#ensemble').evaluate(() => document.documentElement.dataset.contrast = 'contrast');
    const highContrast = await page.locator('.paper-copy').evaluate(copy => getComputedStyle(copy).backgroundColor);
    assert.equal(highContrast, 'rgb(255, 255, 255)');
    await page.reload();
    await resume.getByRole('button', { name: '이어하기' }).click();
    await page.locator('#write-from-play').click();
    await page.locator('#reflection-text').fill(ownWords);
    await page.getByRole('button', {name:'내 생각 보관하기'}).click();
    await page.getByRole('heading', {name:'내가 남긴 생각'}).waitFor();
    assert((await page.locator('.saved-thought').innerText()).includes(ownWords));
    if (pickedReason) assert((await page.locator('.saved-thought').innerText()).includes(pickedReason));
    assert.deepEqual(errors, []);
    results.push({ work, seat, landscape, tablet, phone, draftSurvivesRotation: true,
      stableFrame: true, sourceComparison: true, fullStoryNavigation: true, highContrast: true,
      resumedWithNote: true, restartedSameRoleAtOpening: true, previousAttemptArchived: true,
      ...(work === 'honggildong-v3' ? { escapeReturnsHome: true, newTabRetainsDecisionDraft: true } : {}) });
    await context.close();
  }
  for (const route of ['#tokki-experience', '#character-experience:honggildong-v3/gildong']) {
    const context = await browser.newContext({ viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    await page.goto(origin + '/' + route);
    if (route === '#tokki-experience') {
      await page.locator('[data-palace=begin]').click();
    }
    await page.locator('.conversation-stage.paper-spread #chapter-title').waitFor();
    const art = page.locator('.conversation-art img.palace-stage-backdrop');
    await art.evaluate(img => img.decode());
    const desktop = await page.locator('.conversation-stage').evaluate(stage => getComputedStyle(stage).gridTemplateColumns);
    assert.equal(desktop.split(' ').length, 2);
    await page.setViewportSize({ width: 390, height: 844 });
    assert(await page.locator('#chapter-title').isVisible());
    const mobile = await page.locator('.conversation-stage').evaluate(stage => getComputedStyle(stage).gridTemplateColumns);
    assert.equal(mobile.split(' ').length, 1);
    const next = page.locator('[data-conversation=next]:visible');
    if (await next.count()) await next.click();
    assert(await page.locator('#conversation-current').isVisible());
    if (route.startsWith('#character-experience:')) {
      const begin = page.locator('[data-character=begin]:visible');
      while (await next.count()) await next.click();
      await begin.click();
      const start = page.locator('.paper-book--opening [data-first-reading=start]');
      await assertPageButton(page, start, 'Classic character reading on a phone');
    }
    classicRoutes.push(route);
    await context.close();
  }
} finally {
  await writeFile(`${out}/browser.json`, JSON.stringify({ results, classicRoutes, scope: `${engine.name()} viewport emulation` }, null, 2) + '\n');
  await browser.close();
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
console.log(`Verified ${results.length} works`);
