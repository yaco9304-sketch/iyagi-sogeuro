import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { classroomCommand, createClassroom, joinClassroom } from '../server/classroom-store.js';
import { openReplyFromNewBrowser } from './feedback-recovery-browser.mjs';
import { getTeacherWriting, putStudentWriting, writingVersion } from '../server/class-writing-store.js';
import { dialogueForRole, rosterVersion } from '../dist/dialogue-activity.js';
import { ensembleVersion, ensembleWritingVersion } from '../dist/ensemble-content.js';
import { roomSessionKey } from '../dist/story-storage-keys.js';
import { dialogueScene } from '../dist/ensemble-content-v13.js';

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

  let writingUpdate;
  if (pairMode) {
    const actor = teams[0][snapshot(teams[0][0]).current.actor], current = snapshot(actor).current;
    send(actor, 'ensemble-action', { action: current.choices[0].id, ensembleRevision: current.revision, speech: privateText });
    if (definition.episode === 'happy-prince-v1') {
      const pair = teams[0].slice(2);
      const [prince, swallow] = pair;
      const act = (pupil, action, fields = {}) => {
        send(pupil, 'ensemble-action', { action, ensembleRevision: snapshot(pupil).current.revision, ...fields });
      };
      let turns = 0;
      const spoken = dialogueScene(definition.episode, ensembleVersion);
      while (snapshot(prince).current.node !== 'end') {
        assert(++turns < 60, 'pair must reach its ending');
        const current = snapshot(pair[snapshot(prince).current.actor]).current;
        const line = spoken.lines[0];
        if (current.node === spoken.node) act(pair[current.actor], line.id, {speech: spoken.opening + line.end});
        else if (current.node === spoken.replyNode) act(pair[current.actor], line.reply, {speech: line.answer});
        else act(pair[current.actor], current.choices[0].id);
      }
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
    writingUpdate = { room: current.code, token: pupil.token, round: current.round, digest: current.contentDigest, passage: definition.work.readings[0].passage };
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
  return { code, token: teacher.token, targetId, nickname, roomCode: target.snapshot.code, event: pairMode ? waitingSnapshot.current.title : definition.work.title, recipient: teams[0][0], peer: teams[0][1], writingUpdate };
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
      const filter = list.getByRole('button', { name: /^확인할 모둠/ });
      await filter.click();
      assert.equal(await filter.getAttribute('aria-pressed'), 'true');
      assert.equal(await list.locator('.live-group').count(), Number((await filter.innerText()).split(' ').at(-1)));
      await team2.getByText(`연결 끊김 · ${f.nickname}`, {exact:true}).waitFor();
      if (pairMode && episode === 'honggildong-v3' && width === 1024) {
        await page.screenshot({path:out+'/groups-needing-attention.png'});
      }
      await list.getByRole('button',{name:/^전체 모둠/}).click();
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
        assert.match(await rows.nth(0).innerText(), /확인1024-1-3.*결말 원작 대목 확인함, (?:원작 연결 )?감상 제출/s);
        assert.match(await rows.nth(1).innerText(), /확인1024-1-4.*결말 원작 대목 확인 전, 감상 미제출/s);
        assert.equal(await completed.getByRole('button').count(), 0);
        assert(!((await completed.innerText()).includes('끝낸 학생 개인 감상')));
        assert.equal(await panel.getByRole('list', { name: '1쌍 읽기와 제출 상태' }).count(), 0);
      }
      await panel.getByRole('button', { name: '1모둠 학생 글 확인', exact: true }).click();
      if (!pairMode) await panel.getByRole('button', {name:'피드백 전 1', exact:true}).click();
      const excerpt = panel.locator('#teacher-writing').getByText(privateText, { exact: true });
      await excerpt.locator('xpath=ancestor::details[1]/summary').click();
      await excerpt.waitFor();
      if (!pairMode) {
        const note = '어떤 대사를 듣고 생각이 달라졌나요?';
        await panel.locator('[data-feedback-text]').fill(note);
        await panel.getByRole('button', {name:'피드백 보내기',exact:true}).click();
        const pending = panel.getByRole('button', {name:'피드백 전 0',exact:true});
        await pending.waitFor();
        await page.waitForFunction(() => document.activeElement?.textContent === '피드백 전 0');
        await panel.getByRole('button',{name:'피드백 보냄 1',exact:true}).click();
        await panel.getByText(/제출 1회 · 피드백 보냄/).click();
        await panel.getByRole('blockquote').filter({hasText:note}).waitFor();
        const edit = f.writingUpdate;
        putStudentWriting(store,edit.room,edit.token,{round:edit.round,contentDigest:edit.digest,requestId:randomUUID(),expectedRevision:1,reflections:{[edit.passage]:'상대의 마지막 말을 다시 읽었어요.'},speeches:[]});
        await panel.getByRole('button',{name:/학생 글 새로 불러오기/}).click();
        await panel.getByRole('button',{name:'피드백 전 1',exact:true}).click();
        await panel.getByText(/제출 2회 · 피드백 전/).click();
        await panel.getByText('상대의 마지막 말을 다시 읽었어요.',{exact:true}).waitFor();
        await panel.getByRole('blockquote').filter({hasText:note}).waitFor();
        if (episode === 'palace-draft-v4' && width === 1024) {
          await panel.locator('#teacher-writing').screenshot({path:out+'/feedback-new-revision.png'});
        }
      }
      await page.keyboard.press('Escape');
      await panel.waitFor({ state: 'hidden' });
      assert(await entry.evaluate(button => button === document.activeElement));
      if (!pairMode && width === 1024) {
        classroomCommand(store, f.code, f.token, {type:'close', requestId:randomUUID()});
        const openWork = async (student, hash) => {
          const ctx = await browser.newContext({viewport:{width:1024,height:768},hasTouch:true});
          const p = await ctx.newPage();
          p.on('pageerror', error => pageErrors.push(error.message));
          await p.addInitScript(({key, seat}) => sessionStorage.setItem(key, JSON.stringify(seat)), {key:roomSessionKey, seat:{code:student.snapshot.code,token:student.token,protocol:7}});
          await p.goto(origin + '/' + hash);
          return p;
        };
        const student = await openWork(f.recipient, '#records'), peer = await openWork(f.peer, '#room');
        await student.getByRole('button',{name:'선생님 답장 보기'}).click();
        const dialog = student.getByRole('dialog',{name:/수업에서 받은 답장/});
        await dialog.getByText(privateText,{exact:true}).waitFor();
        await dialog.getByText('그때 대화 보기',{exact:true}).click();
        const lines = await dialog.locator('dl dd').allTextContents();
        const exchange = getTeacherWriting(store,f.code,f.token).records[0].feedback.exchange;
        assert.deepEqual(lines, exchange.lines.map(l => l.text));
        await dialog.getByText('한 구절 고르기',{exact:true}).click();
        await dialog.getByRole('button',{name:'낱말로 고르기'}).click();
        const word = dialog.locator('fieldset').last().getByRole('button').first();
        const quote = await word.innerText(); await word.click();
        await dialog.getByText('한 줄 덧붙이기',{exact:true}).click();
        await dialog.getByRole('textbox').fill('다시 읽으니 이 말이 마음에 남아요.');
        await student.reload();
        await student.getByRole('button',{name:'선생님 답장 보기'}).click();
        assert.equal(await dialog.getByRole('textbox').inputValue(), '다시 읽으니 이 말이 마음에 남아요.');
        assert((await dialog.locator('form blockquote').innerText()).includes(quote));
        await dialog.getByRole('button',{name:'선생님께 전하기'}).click();
        await dialog.locator('.feedback-response').waitFor();
        assert.equal(await student.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('iyagi-feedback-draft:')).length),0);
        const record = getTeacherWriting(store,f.code,f.token).records[0];
        assert.equal(record.feedback.responses[0].quote,quote);
        assert.equal(record.feedback.responses[0].writingRevision,1);
        assert.equal(record.revision,2);
        assert.equal(record.history[0].reflections[0].text,privateText);
        await student.goto(origin + '/#room');
        await student.getByRole('button',{name:'선생님 답장 보기'}).click();
        await student.locator('[data-teacher-feedback-received] .feedback-response').getByText('다시 읽으니 이 말이 마음에 남아요.').waitFor();
        await peer.getByRole('heading',{name:/수업을 마쳤어요/}).first().waitFor();
        assert.equal(await peer.locator('[data-teacher-feedback-received]').count(),0);
        assert(!(await peer.locator('body').textContent()).includes(record.feedback.text));
        await student.context().close(); await peer.context().close();
        store.seen.delete(f.recipient.snapshot.me);
        await page.goto(origin + '/');
        await entry.click();
        await panel.getByRole('button',{name:/수업 관리/}).click();
        await panel.getByRole('button',{name:/^수업 후/}).click();
        await panel.locator('[data-class-view="writing"]').click();
        const writing = panel.locator('#teacher-writing');
        await writing.locator('#writing-load').click();
        await writing.locator('#writing-content details > summary').first().click();
        await openReplyFromNewBrowser(browser,writing,origin,f.recipient.snapshot.code,record.feedback.text);
        assert(store.classrooms[f.code].closed);
        if (episode === 'palace-draft-v4') {
          const downloaded = page.waitForEvent('download');
          const refreshed = page.waitForResponse(response => response.url().endsWith('/api/classes/' + f.code + '/writing') && response.request().method() === 'GET');
          await writing.locator('#writing-download').click();
          const [file, response] = await Promise.all([downloaded, refreshed]);
          assert.equal(response.status(),200);
          const exported = JSON.parse(await readFile(await file.path(),'utf8'));
          assert.equal(exported.records.find(r=>r.participant===f.recipient.snapshot.me).feedback.responses[0].text,'다시 읽으니 이 말이 마음에 남아요.');
        }
      }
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
