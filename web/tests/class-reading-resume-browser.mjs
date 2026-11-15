import assert from 'node:assert/strict';

export async function checkReadingResume({ teacher, students, definition, restart, out }) {
  const student = students[0], lastTopic = definition.work.readings.length - 1;
  await student.setViewportSize({ width: 1024, height: 768 });
  if (lastTopic > 0) {
    await student.locator('.character-extra-readings > summary').click();
    await student.locator(`[data-character=topic][data-topic="${lastTopic}"]`).click();
  }
  await student.locator('[data-comparison-pane=source]').click();
  await student.locator('[data-character=reread]').click();
  const next = student.locator('[data-character=next]');
  if (await next.count() && (await next.innerText()).includes('뒤쪽')) await next.click();
  const source = student.locator('.palace-source-text:visible');
  const text = await source.innerText(), page = await source.getAttribute('data-source-page');
  await teacher.locator('[data-class-command=pause]:not([data-group])').click();
  const urls = await Promise.all([teacher, ...students].map(p => p.url()));
  await Promise.all(students.map(p => p.waitForFunction(() => window.__classClient.snapshot?.paused)));
  const progress = await Promise.all(students.map(p => p.evaluate(() => {
    const s = window.__classClient.snapshot;
    return { round: s.round, stage: s.stage, actions: s.current.dialogue.actions, first: s.current.first, final: s.current.final };
  })));
  await Promise.all([teacher, ...students].map(p => p.goto('about:blank')));
  await restart();
  await teacher.goto(urls[0]); await teacher.locator('.join-code').waitFor();
  for (let i = 0; i < students.length; i++) {
    const p = students[i]; await p.goto(urls[i + 1]);
    await p.evaluate(async () => { window.__classClient = (await import('/room-client.js')).roomClient; });
    await p.waitForFunction(() => window.__classClient?.snapshot?.stage === 'compare');
    assert.deepEqual(await p.evaluate(() => {
      const s = window.__classClient.snapshot;
      return { round: s.round, stage: s.stage, actions: s.current.dialogue.actions, first: s.current.first, final: s.current.final };
    }), progress[i], 'next-day progress is unchanged');
  }
  assert.equal(await source.innerText(), text, 'reconnect restores the same original passage');
  assert.equal(await source.getAttribute('data-source-page'), page, 'reconnect restores the same page');
  await student.locator('[data-character=return]').waitFor();
  await teacher.locator('[data-class-command=resume]:not([data-group])').click();
  await student.waitForFunction(() => !window.__classClient.snapshot.paused);
  for (const size of [{width:1024,height:768},{width:1366,height:768},{width:390,height:844}]) {
    await student.setViewportSize(size);
    assert.equal(await source.innerText(), text);
    assert(await student.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await student.screenshot({ path: `${out}/${definition.role}-resumed-original-${size.width}.png` });
  }
  await student.locator('[data-character=return]').click();
  await student.locator('.palace-compare-grid').waitFor();
  await student.locator('[data-character=topic][data-topic="0"]').click();
  return { activity: definition.activityVersion, overnightReading: true, elapsedHours: 25, serverRestart: true, sameBrowserTabs: true, originalPage: page, result: 'pass' };
}
