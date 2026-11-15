import assert from 'node:assert/strict';

const progress = p => p.evaluate(() => {
  const s = window.__classClient.snapshot;
  return { code: s.code, round: s.round, stage: s.stage, actions: s.current.dialogue.actions, first: s.current.first, final: s.current.final };
});

export async function checkTabRecovery({ teacher, students, definition, restart, page, origin, out, checks }) {
  const first = students[0], lastTopic = definition.work.readings.length - 1;
  await first.setViewportSize({width:1024,height:768});
  if (lastTopic > 0) {
    await first.locator('.character-extra-readings > summary').click();
    await first.locator(`[data-character=topic][data-topic="${lastTopic}"]`).click();
  }
  await first.locator('[data-comparison-pane=source]').click();
  await first.locator('[data-character=reread]').click();
  const next = first.locator('[data-character=next]');
  if (await next.count() && (await next.innerText()).includes('뒤쪽')) await next.click();
  const sourceText = await first.locator('.palace-source-text:visible').innerText();
  const sourcePage = await first.locator('.palace-source-text:visible').getAttribute('data-source-page');
  await teacher.locator('#teacher-key > summary').click();
  const key = await teacher.locator('[data-teacher-key]').innerText();
  const code = (await teacher.locator('.join-code').innerText()).trim();
  await teacher.locator('[data-class-command=pause]:not([data-group])').click();
  await Promise.all(students.map(p => p.waitForFunction(() => window.__classClient.snapshot?.paused)));
  const previous = await Promise.all(students.map(progress));
  const contexts = [teacher, ...students].map(p => p.context());
  await Promise.all([teacher, ...students].map(p => p.close()));
  await restart();
  teacher = await page(contexts[0]); teacher.on('dialog', d => d.accept());
  await teacher.goto(origin + '/classroom.html');
  assert.equal(await teacher.evaluate(() => sessionStorage.getItem('iyagi-teacher-class-v1')), null);
  await teacher.locator('#reclaim-open').click();
  await teacher.fill('#reclaim-code', code); await teacher.fill('#reclaim-key', key);
  await teacher.locator('#teacher-reclaim-form button').click();
  await teacher.locator('.join-code').waitFor();
  assert.equal((await teacher.locator('.join-code').innerText()).trim(), code);
  for (let i = 0; i < students.length; i++) {
    if (!await teacher.locator('#help-1').evaluate(el => el.open)) await teacher.locator('#help-1 > summary').click();
    await teacher.locator('#help-1 p').filter({hasText:'친구' + i}).locator('[data-class-command=recover]').click();
    await teacher.locator('.recovery').waitFor();
    const [roomCode, recoveryCode] = await teacher.locator('.recovery strong').allInnerTexts();
    const p = await page(contexts[i + 1]); students[i] = p;
    await p.goto(origin + '/#class');
    assert.equal(await p.evaluate(() => sessionStorage.getItem('iyagi-room-v1')), null);
    await p.locator('a[href="#class-recover"]').click();
    await p.getByLabel('선생님이 알려 준 방 코드 · 6자리').fill(roomCode);
    await p.getByLabel('복구코드 · 6자리').fill(recoveryCode);
    if (i === 0) {
      for (const size of [{width:1024,height:768},{width:1366,height:768},{width:390,height:844}]) {
        await p.setViewportSize(size);
        assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
        const button = p.locator('#class-recover button');
        assert((await button.boundingBox()).height >= 44);
        await p.screenshot({path:`${out}/${definition.role}-recover-${size.width}.png`, mask:[p.locator('input')],fullPage:true});
      }
      await p.setViewportSize({width:1024,height:768});
      await p.fill('#class-recovery-code', recoveryCode === '999999' ? '999998' : '999999');
      await p.locator('#class-recover button').click();
      await p.locator('.room-error[role=status]').waitFor();
      assert.equal(await p.inputValue('#class-recovery-room'), roomCode);
      assert.equal(await p.locator('#class-recover').count(), 1);
      await p.fill('#class-recovery-code', recoveryCode);
    }
    let lostRequest;
    if (i === 0 && process.env.IYAGI_RECOVERY_RESPONSE_LOSS === '1') {
      await p.route('**/api/rooms/*/join', async route => {
        lostRequest = route.request().postDataJSON();
        const response = await route.fetch();
        assert.equal(response.status(), 200);
        await route.abort('failed');
      }, { times: 1 });
    }
    await p.locator('#class-recover button').focus(); await p.keyboard.press('Enter');
    if (i === 0 && process.env.IYAGI_RECOVERY_RESPONSE_LOSS === '1') {
      await p.locator('[data-action=retry-room]').waitFor();
      await p.reload();
      await p.locator('[data-action=retry-room]').waitFor();
      const retry = p.waitForRequest(r => r.url().endsWith(`/api/rooms/${roomCode}/join`));
      await p.locator('[data-action=retry-room]').click();
      assert.deepEqual((await retry).postDataJSON(), lostRequest);
    }
    await p.waitForURL('**/#room');
    await p.evaluate(async () => { window.__classClient = (await import('/room-client.js')).roomClient; });
    await p.waitForFunction(() => window.__classClient.snapshot?.stage === 'compare');
    assert.deepEqual(await progress(p), previous[i], 'same student actions and stage after recovering a closed tab');
    await teacher.locator('#hide-class-recovery').click();
  }
  const recovered = students[0].locator('.palace-source-text:visible');
  assert.equal(await recovered.innerText(), sourceText);
  assert.equal(await recovered.getAttribute('data-source-page'), sourcePage);
  await teacher.locator('[data-class-command=resume]:not([data-group])').click();
  await students[0].waitForFunction(() => !window.__classClient.snapshot.paused);
  await students[0].screenshot({path:`${out}/${definition.role}-recovered-reading.png`});
  await students[0].locator('[data-character=return]').click();
  await students[0].locator('[data-character=topic][data-topic="0"]').click();
  checks.push({activity:definition.activityVersion,closedTabs:5,recoveredStudents:4,elapsedHours:25,serverRestart:true,teacherReclaim:true,invalidCodeRetainsForm:true,responseLossAndReload:process.env.IYAGI_RECOVERY_RESPONSE_LOSS === '1',originalPage:sourcePage,result:'pass'});
  return teacher;
}
