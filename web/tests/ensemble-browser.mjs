import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { ensembleWorks } from '../dist/ensemble-content.js';
import { openTeacherTask } from './teacher-navigation.mjs';
import { answerEndingLens, dismissUnexpectedReactionFilms, openDecision, openSpeech, sendAction } from './ensemble-student-journey.mjs';

const out = process.env.IYAGI_QA_OUTPUT;
assert(out);
await mkdir(out, { recursive: true });
const server = createServer({ store: new RoomStore() });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const report = { scope: 'Chrome emulation; no physical devices or student observation', works: [], solo: [], errors: [] };

async function pageFor(viewport = { width: 1024, height: 768 }) {
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await dismissUnexpectedReactionFilms(page);
  page.setDefaultTimeout(12000);
  page.on('pageerror', error => report.errors.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400 && !response.url().includes('/api/')) report.errors.push(`${response.status()} ${response.url()}`);
  });
  return page;
}
const snapshot = page => page.evaluate(async () => {
  window.qaRoom = (await import('./room-client.js')).roomClient;
  return window.qaRoom.snapshot;
});
const confirmRole = async page => {
  const button = page.locator('[data-do=confirm-role]');
  if (await button.count()) await button.click();
};

async function openOriginal(page) {
  await page.locator('.learning-bridge').waitFor();
  await page.locator('#open-reading').click();
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.activeElement.id === 'open-reading');
  await page.locator('#open-reading').click();
  while (await page.locator('[data-page="1"]').isEnabled()) await page.locator('[data-page="1"]').click();
  await page.locator('#reading form button').click();
  await page.locator('[data-do=read]').click();
}

async function checkDecisionGeometry(page, id) {
  await page.evaluate(() => scrollTo(0, 0));
  const rect = await page.locator('#act button[type=submit]').boundingBox();
  assert(rect && rect.y >= 0 && rect.y + rect.height <= 768, `${id}: primary action outside tablet viewport ${JSON.stringify(rect)}`);
  assert(await page.locator('#act button[type=submit]').evaluate(button => {
    const { x, y, width, height } = button.getBoundingClientRect();
    return button.contains(document.elementFromPoint(x + width / 2, y + height / 2));
  }), 'the primary control must be reachable by touch');
  return rect.y + rect.height;
}

async function chooseSourceInline(page, option = '1', oldQuote = '') {
  await page.locator('#source-scene').selectOption(option);
  for (const source of await page.locator('.learning-source details').all()) {
    if (!await source.evaluate(element => element.open)) await source.locator('summary').click();
    for (const button of await source.locator('[data-source-pick]').all()) {
      const quote = await button.evaluate(element => document.getElementById(element.getAttribute('aria-describedby')).textContent);
      if (quote === oldQuote) continue;
      await button.click();
      await page.waitForFunction(() => document.activeElement.id === 'reflection-title');
      assert.equal(await page.locator('#reflection-evidence').textContent(), quote);
      return quote;
    }
  }
  assert.fail('linked source scene has no available quote');
}

async function writeReflection(page, index, isSolo = false) {
  const quote = await chooseSourceInline(page);
  const meaning = `짚은 말에서 알 수 있는 것 ${index}`;
  const thought = `내 해석 ${index}: 원작의 말과 내 행동을 견주었다.`;
  await page.locator('#reflection-meaning').fill(meaning);
  await page.locator('#reflection-text').fill(thought);
  assert(!await page.locator('.reflection-more').evaluate(element => element.open));
  await page.getByRole('button', { name: '짚은 말 바꾸기', exact: true }).click();
  const newQuote = await chooseSourceInline(page, '0', quote);
  assert.notEqual(newQuote, quote);
  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await page.locator('#reflection-meaning').inputValue(), meaning);
  assert.equal(await page.locator('#reflection-text').inputValue(), thought);
  assert(!await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1));
  await answerEndingLens(page);
  await page.locator('#reflection .primary').click();
  await page.locator('#submitted-thought').waitFor();
  assert.equal(await page.locator('#submitted-thought ~ blockquote').first().textContent(), newQuote);
  await page.getByText(isSolo ? '이 기기에 보관했어요.' : '선생님에게 제출했어요.', { exact: isSolo }).waitFor();
}

try {
  for (const id of Object.keys(ensembleWorks)) {
    const teacher = await pageFor({ width: 1366, height: 768 });
    await teacher.goto(`${base}/teacher.html`);
    await openTeacherTask(teacher, 'create');
    await teacher.locator('select[name=episode]').selectOption(id);
    await teacher.locator('#create button').click();
    await teacher.locator('.code').waitFor();
    const code = (await teacher.locator('.code').innerText()).trim();
    const students = [];
    for (let i = 0; i < 4; i++) {
      const page = await pageFor();
      students.push(page);
      await page.goto(`${base}/ensemble.html?class=${code}`);
      await page.locator('#nickname').fill(`학생${i + 1}`);
      await page.locator('#join button').click();
      await page.locator('[data-do=ready]').click();
    }
    await teacher.locator('[data-command=start]').click();
    await students[0].locator('#stage-title').waitFor();
    let turns = 0, primaryBottom;
    for (let pair = 0; pair < 2; pair++) {
      const first = students[pair * 2];
      await first.locator('#stage-title').waitFor();
      let { current } = await snapshot(first);
      while (current.node !== 'end') {
        assert(++turns < 120);
        const page = students[pair * 2 + current.actor];
        await snapshot(page);
        await page.waitForFunction(revision => {
          const current = window.qaRoom.snapshot?.current;
          return current?.revision === revision && current.myTurn;
        }, current.revision);
        try {
          await page.locator('#act, [data-turn-phase=reading], [data-turn-phase=decision], [data-do=confirm-role]').first().waitFor();
        } catch (error) {
          await page.screenshot({ path: `${out}/student-turn-failed.png`, fullPage: true });
          throw new Error(JSON.stringify({ id, pair, current, body: await page.locator('body').innerText() }), { cause: error });
        }
        await confirmRole(page);
        await openDecision(page);
        const choiceIndex = id === 'happy-prince-v1' && pair === 1 && current.revision === 0 ? 1 : 0;
        await page.locator('[name=action]').nth(choiceIndex).check();
        if (turns === 1) {
          primaryBottom = await checkDecisionGeometry(page, id);
          await page.screenshot({ path: `${out}/${id}-active-tablet.png` });
          await openSpeech(page);
          await page.locator('#speech').fill('첫째 쌍의 개인 대사');
          await page.reload();
          await snapshot(page);
          await openDecision(page);
          await openSpeech(page);
          assert.equal(await page.locator('#speech').inputValue(), '첫째 쌍의 개인 대사');
          await page.keyboard.press('Escape');
          assert(await page.locator('#write-own .story-info-trigger').evaluate(button => document.activeElement === button));
          assert(await page.locator('[name=action]').first().isChecked());
        }
        await sendAction(page);
        await first.waitForFunction(revision => window.qaRoom.snapshot?.current?.revision > revision, current.revision);
        ({ current } = await snapshot(first));
      }
    }
    for (const page of students) await openOriginal(page);
    for (const [index, page] of students.entries()) {
      await page.locator('.learning-comparisons > summary').click();
      assert.equal(await page.locator('.pair-discussion').count(), id === 'happy-prince-v1' ? 1 : 0);
      if (id === 'happy-prince-v1') {
        const labels = await page.locator('.pair-discussion li').allTextContents();
        assert.equal(labels.length, 2);
        assert.notEqual(labels[0].slice(5), labels[1].slice(5));
      }
      await page.locator('.learning-comparisons > summary').click();
      await writeReflection(page, index);
    }
    for (const page of students.slice(2)) assert(!(await page.locator('body').textContent()).includes('첫째 쌍의 개인 대사'));

    await openTeacherTask(teacher, 'writing');
    await teacher.locator('[data-do=writing-load]').click();
    await teacher.getByText('학생4', { exact: false }).first().waitFor();
    assert((await teacher.locator('body').textContent()).includes('내 해석 3'));
    await students[0].screenshot({ path: `${out}/${id}-finish-mobile.png`, fullPage: true });
    teacher.on('dialog', dialog => dialog.accept());
    await openTeacherTask(teacher, 'monitor');
    await teacher.locator('[data-command=close]').click();
    await openTeacherTask(teacher, 'storage');
    await teacher.locator('[data-do=writing-delete]').click();
    await teacher.getByText('서버 수집 글을 지웠습니다.').waitFor();
    report.works.push({ id, turns, primaryBottom, authoredDraftReload: true, privateReflection: true, deletion: true });
    for (const page of [...students, teacher]) await page.context().close();
  }

  for (const id of Object.keys(ensembleWorks)) for (const seat of [0, 1]) {
    const page = await pageFor();
    await page.goto(`${base}/ensemble.html?solo=${id}`);
    await page.locator(`[data-seat="${seat}"]`).click();
    while (await page.locator('[data-first-reading=next]').count()) await page.locator('[data-first-reading=next]').click();
    await page.locator('[data-first-reading=start]').click();
    let turns = 0, primaryBottom, readingPosition = false;
    while (!await page.locator('.ending-overview').count()) {
      assert(++turns < 65);
      await confirmRole(page);
      if (await page.locator('[data-do=npc]').count()) {
        await page.locator('[data-do=npc]').click();
      } else {
        if (primaryBottom === undefined) {
          const next = page.getByRole('navigation', { name: '장면의 쪽 넘기기' }).getByRole('button', { name: '다음 쪽' });
          if (await next.count()) {
            await next.click();
            const readingText = await page.locator('[data-scene-passage]').textContent();
            await openDecision(page);
            await page.setViewportSize({ width: 768, height: 1024 });
            await page.getByRole('button', { name: '장면 읽기', exact: true }).click();
            assert.equal(await page.locator('[data-scene-passage]').textContent(), readingText);
            await page.reload();
            assert.equal(await page.locator('[data-scene-passage]').textContent(), readingText);
            await page.setViewportSize({ width: 1024, height: 768 });
            readingPosition = true;
          }
          await openDecision(page);
          primaryBottom = await checkDecisionGeometry(page, id);
        } else await openDecision(page);
        await page.locator('[name=action]').first().check();
        await sendAction(page);
      }
    }
    await openOriginal(page);
    await writeReflection(page, seat, true);
    await page.reload();
    await page.locator('#submitted-thought').waitFor();
    report.solo.push({ id, seat, turns, primaryBottom, readingPosition });
    await page.context().close();
  }
  assert.deepEqual(report.errors, []);
  report.passed = true;
} finally {
  await writeFile(`${out}/browser.json`, JSON.stringify(report, null, 2));
  await browser.close();
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
console.log(JSON.stringify(report));
