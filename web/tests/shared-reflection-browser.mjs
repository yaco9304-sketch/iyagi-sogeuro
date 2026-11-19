import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { dialogueForRole } from '../dist/dialogue-activity.js';
import { episodes } from '../dist/episode-registry.js';

const live = process.env.IYAGI_QA_ORIGIN;
const server = live ? null : createServer({ store: new RoomStore() });
if (server) await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = live || `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({
  headless: true,
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
});
const workId = process.env.IYAGI_QA_WORK;
const works = episodes.filter(work => !workId || work.id === workId);
assert(works.length);
const errors = [];
const report = [];

async function newPage(width = 1024) {
  const context = await browser.newContext({ viewport: { width, height: 768 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.on('pageerror', error => errors.push(error.message));
  return page;
}

function stages(page, stage) {
  return page.locator(`[data-dialogue-stage=${stage}]`).waitFor();
}

async function readToDecision(page) {
  const begin = page.locator('[data-character=begin]:visible');
  if (await begin.count()) await begin.click();
  const next = page.locator('[data-conversation=next]:visible');
  for (let count = 0; await next.count(); count++) {
    assert(count < 40, 'dialogue reaches a decision or the end');
    await next.click();
  }
  const choose = page.locator('[data-conversation=choose]:visible');
  if (await choose.count()) await choose.click();
}

async function chooseAction(page, { first = false, last = false } = {}) {
  await readToDecision(page);
  const options = page.locator('[name=character-action]:visible');
  await (last ? options.last() : options.first()).check();
  if (first) await page.locator('[name=lens][value=character]').check();
  await page.locator('[data-character=commit]').click();
}

async function waitForIdle(page) {
  await page.waitForFunction(async () => {
    const { roomClient } = await import('/room-client.js');
    return !roomClient.busy && !roomClient.pending;
  });
}

async function completeBranch(page) {
  const read = page.locator('[data-dialogue=read]');
  for (let count = 0; count < 20; count++) {
    await readToDecision(page);
    if (await read.isVisible()) {
      await read.click();
      return;
    }
    const scene = page.locator('[data-dialogue-stage=branch]');
    const revision = Number(await scene.getAttribute('data-character-revision'));
    await chooseAction(page);
    await page.waitForFunction(previous => {
      const stage = document.querySelector('[data-dialogue-stage]');
      return stage && (stage.dataset.dialogueStage !== 'branch' ||
        Number(stage.dataset.characterRevision) > previous);
    }, revision);
    await waitForIdle(page);
  }
  assert.fail('branch did not end');
}

async function download(page, button) {
  const pending = page.waitForEvent('download');
  await page.locator(button).click();
  return readFile(await (await pending).path(), 'utf8');
}

try {
  for (const work of works) {
    const role = work.roles.find(candidate => dialogueForRole(work.id, candidate.id)?.roleLearning);
    assert(role, work.id);
    const teacher = await newPage(1366);
    const students = [];
    teacher.on('dialog', dialog => void dialog.accept());
    const panel = teacher.locator('#teacher-dialog');
    let created = false;
    let closed = false;

    try {
      await teacher.goto(origin + '/');
      await teacher.getByRole('button', { name: '메뉴 모음', exact: true }).click();
      await panel.locator('#teacher-management').click();
      await panel.locator('[data-teacher-mode=classroom]').check();
      await panel.locator('[data-class-view=before]').click();
      await panel.locator('[data-class-view=create]').click();
      await panel.locator(`[name=episode][value="${work.id}"]`).check();
      await panel.locator(`[name=role][value="${role.id}"]`).check();
      await panel.locator('#teacher-groups').fill('1');
      await panel.locator('#teacher-create button[type=submit]').click();
      const code = (await panel.locator('.join-code').innerText()).trim();
      created = true;

      for (let i = 0; i < 4; i++) {
        const student = await newPage(i === 0 ? 390 : 1024);
        students.push(student);
        await student.goto(origin + '/#class:' + code);
        await student.locator('#class-code button').click();
        await student.locator('#class-name').fill(`검증친구${i + 1}`);
        await student.locator('#class-group').selectOption('1');
        await student.getByRole('button', { name: '참가', exact: true }).click();
        await student.locator('[data-dialogue=ready]').click();
        await waitForIdle(student);
      }
      await panel.locator('.class-actions [data-class-command=start]:not(:disabled)').click();

      for (const page of students) {
        await stages(page, 'first');
        await chooseAction(page, { first: true });
      }
      for (const page of students) {
        await stages(page, 'discuss');
        assert.match(await page.locator('[data-my-lens]').innerText(), /이 인물이라면/);
        await page.locator('[data-dialogue=discussion-done]').click();
      }
      for (const [index, page] of students.entries()) {
        await stages(page, 'final');
        await chooseAction(page, { last: index % 2 === 1 });
      }
      for (const page of students) {
        await stages(page, 'branch');
        await completeBranch(page);
      }
      for (const page of students) {
        await stages(page, 'compare');
        await page.locator('[data-dialogue=compare-done]').click();
      }
      const written = [];
      for (const [index, page] of students.entries()) {
        await stages(page, 'wrap');
        const finish = page.locator('[data-dialogue=done]');
        await finish.click();
        assert.match(await page.locator('[data-finish-writing-status]').innerText(), /①.*②/);
        await page.locator('[data-character=evidence-mark]').click();
        await page.locator('[data-class-source-mark]').first().click();
        await page.waitForFunction(() => document.activeElement.id === 'evidence-meaning');
        assert(await page.locator('#class-source-evidence').textContent());
        const meaning = `인물의 처지를 짚은 작품 속 말 ${index + 1}`;
        const interpretation = `다른 인물의 처지와 견준 내 생각 ${index + 1}`;
        await page.locator('#evidence-meaning').fill(meaning);
        await page.locator('#character-reflection').fill(interpretation);
        await page.getByRole('button', { name: '짚은 말 바꾸기', exact: true }).click();
        const marks = page.locator('[data-class-source-mark]');
        await marks.nth(Math.min(1, await marks.count() - 1)).click();
        assert.equal(await page.locator('#evidence-meaning').inputValue(), meaning);
        assert.equal(await page.locator('#character-reflection').inputValue(), interpretation);
        await finish.click();
        await page.getByText('활동을 마쳤어요.', { exact: true }).waitFor();
        written.push({ meaning, interpretation });
      }

      await panel.locator('[data-class-view=writing]').click();
      await panel.locator('#writing-load').click();
      await panel.getByText('제출 4건', { exact: false }).waitFor();
      const text = await download(teacher, '#writing-download-text');
      const json = JSON.parse(await download(teacher, '#writing-download'));
      assert.equal(json.records.length, 4);
      for (const { meaning, interpretation } of written) {
        assert(text.includes(meaning) && text.includes(interpretation));
        assert((await panel.locator('#writing-content').textContent()).includes(meaning));
        assert(json.records.some(record => record.reflections.some(reflection =>
          reflection.meaning === meaning && reflection.text === interpretation &&
          reflection.lens === 'character' && reflection.mark?.text)));
      }
      const peerScreen = await students[0].locator('body').innerText();
      assert(!peerScreen.includes(written[1].interpretation));
      await panel.locator('[data-class-back]').click();
      await panel.locator('#class-ending > summary').click();
      await panel.locator('#class-ending [data-class-command=close]').click();
      await panel.locator('#class-forget').waitFor();
      closed = true;
      await panel.locator('[data-class-view=writing]').click();
      await panel.locator('#writing-load').click();
      await panel.locator('#writing-delete').click();
      await panel.getByText('서버 수집 글을 지웠습니다.', { exact: true }).waitFor();
      report.push({ work: work.id, role: role.id, students: 4, submissions: 4, txtAndJson: true, deleted: true });
      console.log(JSON.stringify(report.at(-1)));
    } finally {
      if (live && created && !closed) {
        try {
          const ending = panel.locator('#class-ending');
          if (!await ending.evaluate(element => element.open)) await ending.locator('summary').click();
          await ending.locator('[data-class-command=close]').click();
          await panel.locator('#class-forget').waitFor();
        } catch {
          console.error('The synthetic verification class may still be open.');
        }
      }
      await Promise.all([...students, teacher].map(page => page.context().close()));
    }
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  if (server) {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
  }
}
