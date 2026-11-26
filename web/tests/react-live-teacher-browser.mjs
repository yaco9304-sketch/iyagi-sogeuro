import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { classroomCommand, createClassroom, joinClassroom } from '../server/classroom-store.js';
import { getTeacherWriting, putStudentWriting, writingVersion } from '../server/class-writing-store.js';
import { dialogueForRole, rosterVersion } from '../dist/dialogue-activity.js';
import { ensembleVersion, ensembleWritingVersion } from '../dist/ensemble-content.js';

const out = process.env.IYAGI_QA_OUTPUT;
assert(out);
await mkdir(out, { recursive: true });
const store = new RoomStore(), server = createServer({ store });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const results = [], pageErrors = [];
const key = 'ABCD-EFGH-JKMN', privateText = '1모둠이 실제로 제출한 글';
const lessons = [
  ['honggildong-v3', 'gildong', 320],
  ['honggildong-v3', 'gildong', 1024],
  ['palace-draft-v4', 'rabbit', 1024],
  ['happy-prince-v1', 'prince-swallow', 1024],
  ['everlasting-shirt-v1', 'shirt-changnam', 1024],
  ['emperor-clothes-v1', 'emperor-minister', 1024],
];

function fixture(mode, width, definition) {
  const pairMode = mode === 'ensemble', protocol = pairMode ? 9 : 7;
  const teacher = createClassroom(store, {
    episode: definition.episode, role: definition.role, groups: 2, teacherKey: key, requestId: randomUUID(),
    ...(pairMode ? { activityVersion: ensembleVersion, writingVersion: ensembleWritingVersion }
      : { activityVersion: definition.activityVersion, writingVersion, rosterVersion }),
  });
  const code = teacher.snapshot.code;
  const teams = [1, 2].map(group => Array.from({ length: 4 }, (_, index) =>
    joinClassroom(store, code, { group, protocol, nickname: `확인${width}-${group}-${index + 1}`, requestId: randomUUID() })));
  const snapshot = pupil => store.get(pupil.snapshot.code, pupil.token, protocol);
  const send = (pupil, type, fields) => {
    const { code, version, activityVersion, instanceId, contentDigest, round, beat, configEpoch } = snapshot(pupil);
    return store.command(code, pupil.token, { type, protocol, requestId: randomUUID(), version, activityVersion, instanceId, contentDigest, round, beat, configEpoch, ...fields });
  };
  for (const pupil of teams.flat()) send(pupil, 'ready', { ready: true });
  classroomCommand(store, code, teacher.token, { type: 'start', requestId: randomUUID() });

  if (pairMode) {
    const actor = teams[0][snapshot(teams[0][0]).current.actor], current = snapshot(actor).current;
    send(actor, 'ensemble-action', { action: current.choices[0].id, ensembleRevision: current.revision, speech: privateText });
    if (definition.episode === 'happy-prince-v1') {
      const [prince, swallow] = teams[0].slice(2);
      const act = (pupil, action, fields = {}) => {
        send(pupil, 'ensemble-action', { action, ensembleRevision: snapshot(pupil).current.revision, ...fields });
      };
      act(prince, 'withdraw');
      act(swallow, 'leave');
      act(prince, 'read-original');
      act(prince, 'reflect', { speech: '끝낸 학생 개인 감상', sourceScene: 0 });
      // Submission metadata belongs to the authorized teacher view only.
      assert.equal(snapshot(swallow).current.reflection, null);
      assert(!JSON.stringify(snapshot(swallow)).includes('끝낸 학생 개인 감상'));
    }
  } else {
    const action = definition.work.nodes[definition.work.start].choices[0].id;
    for (const type of ['first', 'discussion-done', 'final']) {
      for (const pupil of teams[0]) send(pupil, type, type === 'discussion-done' ? {} : { action });
    }
    const pupil = teams[0][0], current = snapshot(pupil);
    putStudentWriting(store, current.code, pupil.token, {
      round: current.round, contentDigest: current.contentDigest, requestId: randomUUID(), expectedRevision: 0,
      reflections: { [definition.work.readings[0].passage]: privateText }, speeches: [],
    });
  }

  const waitingSnapshot = snapshot(teams[1][0]);
  const target = teams[1][pairMode ? waitingSnapshot.current.actor : 0], targetId = target.snapshot.me;
  const { nickname } = waitingSnapshot.players.find(player => player.id === targetId);
  store.seen.set(targetId, Date.now() - store.disconnectMs - 2000);
  const writing = getTeacherWriting(store, code, teacher.token);
  assert(JSON.stringify(writing.records).includes(privateText));
  return { code, token: teacher.token, targetId, nickname, roomCode: target.snapshot.code, event: pairMode ? waitingSnapshot.current.title : definition.work.title };
}

try {
  for (const mode of ['ensemble', 'classroom']) {
    for (const [episode, role, width] of lessons) {
      const pairMode = mode === 'ensemble', f = fixture(mode, width, dialogueForRole(episode, role));
      const context = await browser.newContext({ viewport: { width, height: 768 }, reducedMotion: 'reduce' });
      const page = await context.newPage();
      page.on('pageerror', error => pageErrors.push(error.message));
      await page.addInitScript(({ f, pairMode, key }) => {
        const value = pairMode ? { code: f.code, token: f.token, key } : { session: { code: f.code, token: f.token, teacherKey: key }, pending: null };
        sessionStorage.setItem(pairMode ? 'iyagi-ensemble-teacher-v1' : 'iyagi-teacher-class-v1', JSON.stringify(value));
      }, { f, pairMode, key });
      await page.goto(origin + '/');
      const entry = page.getByRole('button', { name: '메뉴 모음', exact: true });
      await entry.click();
      const panel = page.locator('#teacher-dialog');
      await panel.getByRole('button', { name: /수업 관리/ }).click();
      await panel.getByRole('button', { name: /^수업 중/ }).click();
      const list = panel.getByRole('region', { name: '모둠별 진행' });
      await list.waitFor();
      const team2 = list.locator('.live-group').filter({ has: page.getByRole('button', { name: '2모둠', exact: true }) });
      await team2.getByText(`연결 끊김 · ${f.nickname}`, { exact: true }).waitFor();
      await team2.getByText(f.event, { exact: !pairMode }).first().waitFor();
      await team2.getByText(pairMode ? `${f.nickname} 차례 · 연결 끊김` : /^다음 행동 · 확인/, { exact: pairMode }).waitFor();
      assert.match(await list.innerText(), /연결 확인이 필요한 모둠 · 2모둠/);
      const submitted = pairMode && episode === 'happy-prince-v1' ? 1 : 0;
      assert((await list.innerText()).includes(pairMode ? `감상 ${submitted}/4명 제출` : '학생 글 1명 제출'));
      assert(!(await list.innerText()).includes(privateText));
      assert(await panel.locator('.teacher-workspace').evaluate(element => element.scrollWidth <= element.clientWidth + 1));
      await page.screenshot({ path: `${out}/${mode}-${episode}-${width}-overview.png` });

      const open2 = list.getByRole('button', { name: '2모둠', exact: true });
      await open2.click();
      await panel.getByRole('heading', { name: '2모둠 진행·연결 복구', exact: true }).waitFor();
      assert.equal(await panel.locator(pairMode ? '.teacher-group' : '.class-group').count(), 1);
      const recovery = panel.getByRole('button', { name: pairMode ? '복구코드' : '복구코드 받기', exact: true });
      assert.equal(await recovery.getAttribute('data-group'), '2');
      assert.equal(await recovery.getAttribute('data-player'), f.targetId);
      await recovery.click();
      await panel.getByText(f.roomCode, { exact: !pairMode }).waitFor();
      assert.match(await panel.locator(pairMode ? '.recovery-result' : '.recovery').innerText(), /2모둠/);

      const group2Writing = panel.getByRole('button', { name: '2모둠 학생 글 확인', exact: true });
      await group2Writing.click();
      await panel.getByRole('heading', { name: pairMode ? '2모둠 학생 글' : '2모둠 학생 글·의견', exact: true }).waitFor();
      await panel.getByRole('button', { name: /새로 불러오기/ }).waitFor();
      assert.equal(await panel.getByRole('button', { name: /내려받기/ }).count(), 0);
      assert.equal(await panel.locator('#teacher-writing summary').filter({ hasText: /^1모둠/ }).count(), 0);
      const back = panel.locator(pairMode ? '[data-teacher-back]' : '[data-class-back]');
      await back.click();
      assert(await group2Writing.evaluate(button => button === document.activeElement));
      await back.click();
      assert(await open2.evaluate(button => button === document.activeElement));

      await list.getByRole('button', { name: '1모둠', exact: true }).click();
      if (pairMode && episode === 'happy-prince-v1') {
        const completed = panel.getByRole('list', { name: '2쌍 읽기와 제출 상태' });
        const rows = completed.getByRole('listitem');
        assert.equal(await rows.count(), 2);
        assert.match(await rows.nth(0).innerText(), /확인1024-1-3.*원작 읽음, 감상 제출/s);
        assert.match(await rows.nth(1).innerText(), /확인1024-1-4.*원작 읽기 전, 감상 미제출/s);
        assert.equal(await completed.getByRole('button').count(), 0);
        assert(!((await completed.innerText()).includes('끝낸 학생 개인 감상')));
        assert.equal(await panel.getByRole('list', { name: '1쌍 읽기와 제출 상태' }).count(), 0);
      }
      await panel.getByRole('button', { name: '1모둠 학생 글 확인', exact: true }).click();
      const excerpt = panel.locator('#teacher-writing').getByText(privateText, { exact: true });
      await excerpt.locator('xpath=ancestor::details[1]/summary').click();
      await excerpt.waitFor();
      await page.keyboard.press('Escape');
      await panel.waitFor({ state: 'hidden' });
      assert(await entry.evaluate(button => button === document.activeElement));
      results.push({ mode, episode, width, liveEvent: true, nextAction: true, disconnectedSeat: true, scopedRecovery: true, scopedWriting: true, returnFocus: true });
      await context.close();
    }
  }
  assert.deepEqual(pageErrors, []);
} finally {
  await writeFile(`${out}/results.json`, JSON.stringify({ results, pageErrors }, null, 2) + '\n');
  await browser.close();
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
console.log(JSON.stringify(results));
