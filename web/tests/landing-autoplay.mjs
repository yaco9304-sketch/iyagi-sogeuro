// Usage: node web/tests/landing-autoplay.mjs <isolated verify run>
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright-core';

const [run] = process.argv.slice(2);
if (!run) throw new Error('Pass a run created by .claude/skills/verify/scripts/launch.sh');
const state = join(process.env.TMPDIR || tmpdir(), 'iyagi-verify', run);
const origin = `http://127.0.0.1:${(await readFile(join(state, 'port'), 'utf8')).trim()}`;
const out = process.env.IYAGI_QA_OUTPUT || join((await readFile(join(state, 'out'), 'utf8')).trim(), 'landing-autoplay');
await mkdir(out, { recursive: true });
const evidence = { run, origin, startedAt: new Date().toISOString(), method: 'CDP Runtime.evaluate userGesture:false for all observation and injections; trusted mouse/keyboard/CDP touch for recovery', cases: [] };
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
evidence.browser = browser.version();

async function open({ fault = 'none', guard } = {}) {
  const context = await browser.newContext({
    viewport: guard === 'portrait' ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    reducedMotion: guard === 'system-reduce' ? 'reduce' : 'no-preference',
    hasTouch: true,
  });
  await context.addInitScript(({ fault, guard }) => {
    window.__mediaTrace = [];
    window.__saveData = guard === 'saveData';
    window.__hidden = guard === 'hidden';
    Object.defineProperty(navigator, 'connection', { configurable: true, value: { get saveData() { return window.__saveData; } } });
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => window.__hidden ? 'hidden' : 'visible' });
    if (guard === 'setting-reduce') localStorage.setItem('iyagi-reading-settings', JSON.stringify({ motion: 'reduce' }));
    const play = HTMLMediaElement.prototype.play;
    let videos = 0;
    HTMLMediaElement.prototype.play = function () {
      const event = window.event;
      const entry = { tag: this.tagName, active: navigator.userActivation.isActive, activated: navigator.userActivation.hasBeenActive,
        gesture: event ? { type: event.type, trusted: event.isTrusted } : null };
      window.__mediaTrace.push(entry);
      if (this.tagName === 'VIDEO' && ++videos === 1) {
        if (fault === 'not-allowed' || fault === 'abort') {
          entry.rejected = fault === 'abort' ? 'AbortError' : 'NotAllowedError';
          return Promise.reject(new DOMException('Injected initial playback refusal', entry.rejected));
        }
        if (fault === 'delayed') return new Promise((resolve, reject) => {
          window.__rejectOldPlay = () => { entry.rejected = 'NotAllowedError'; reject(new DOMException('Injected stale refusal', 'NotAllowedError')); };
        });
      }
      return play.call(this);
    };
  }, { fault, guard });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const cdp = await context.newCDPSession(page);
  const evaluate = async expression => {
    const result = await cdp.send('Runtime.evaluate', { expression, userGesture: false, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
    return result.result.value;
  };
  const snapshot = () => evaluate(`(() => {
    const video = document.querySelector('.story-video');
    return { flag: document.documentElement.dataset.bgVideo ?? null, paused: video.paused, time: video.currentTime,
      muted: video.muted, activated: navigator.userActivation.hasBeenActive, active: navigator.userActivation.isActive,
      visibility: document.visibilityState, dialogs: document.querySelectorAll('dialog[open]').length,
      inStory: document.body.classList.contains('in-story'), trace: window.__mediaTrace };
  })()`);
  await page.goto(origin, { waitUntil: 'load' });
  const record = { fault, guard, errors, observations: [] };
  evidence.cases.push(record);
  const sample = async label => {
    const value = await snapshot();
    assert.equal(value.trace.filter(entry => entry.tag === 'AUDIO').length, 0, 'Music must require its own explicit control');
    assert.deepEqual(errors, []);
    record.observations.push({ label, ...value });
    return value;
  };
  const wait = ms => page.waitForTimeout(ms);
  const advancing = async label => {
    let first;
    for (let i = 0; i < 30; i++) {
      first = await snapshot();
      if (first.flag === 'playing' && !first.paused && first.time > .1) break;
      await wait(100);
    }
    first = await sample(`${label}: first`);
    assert.equal(first.flag, 'playing');
    assert.equal(first.paused, false);
    assert.equal(first.muted, true);
    await wait(350);
    const later = await sample(`${label}: later`);
    assert.ok(later.time > first.time + .1, `Video did not advance: ${first.time} -> ${later.time}`);
    return later;
  };
  return { page, cdp, context, evaluate, sample, advancing, wait };
}

const videos = observed => observed.trace.filter(entry => entry.tag === 'VIDEO');
const click = page => page.mouse.click(720, 200);

try {
  const normal = await open();
  const normalLater = await normal.advancing('no gesture autoplay');
  assert.equal(normalLater.activated, false, 'Observation must not grant user activation');
  assert.equal(normalLater.active, false);
  assert.equal(videos(normalLater).length, 1);
  await normal.context.close();

  for (const gesture of ['click', 'keydown', 'touchend']) {
    const test = await open({ fault: 'not-allowed' });
    await test.wait(200);
    const before = await test.sample('initial refusal without gesture');
    assert.equal(before.activated, false);
    assert.equal(before.paused, true);
    assert.equal(before.flag, null);
    await test.evaluate(`document.querySelector('.story-video').dispatchEvent(new Event('playing'));`);
    assert.equal((await test.sample('playing event without playable media')).flag, null);
    assert.equal(videos(before).length, 1);
    await test.evaluate(`for (const type of ['click', 'keydown', 'touchend']) document.querySelector('#page-title').dispatchEvent(new Event(type, { bubbles: true }));`);
    await test.wait(100);
    assert.equal(videos(await test.sample('untrusted events ignored')).length, 1);
    if (gesture === 'click') await click(test.page);
    if (gesture === 'keydown') await test.page.keyboard.press('a');
    if (gesture === 'touchend') {
      await test.cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 720, y: 200 }] });
      await test.cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    }
    const recovered = await test.advancing(`${gesture} recovery`);
    assert.equal(recovered.dialogs, 0);
    assert.equal(videos(recovered).length, 2, 'Exactly one eligible recovery play');
    assert.equal(videos(recovered)[1].active, true, 'Recovery uses real browser activation');
    assert.deepEqual(videos(recovered)[1].gesture, { type: gesture, trusted: true }, 'play() must run synchronously inside trusted input');
    await click(test.page);
    await test.page.keyboard.press('Shift');
    assert.equal(videos(await test.sample('success removes all gesture listeners')).length, 2);
    await test.context.close();
  }

  for (const guard of ['system-reduce', 'setting-reduce', 'portrait', 'saveData', 'hidden']) {
    const test = await open({ guard });
    await test.wait(250);
    assert.equal(videos(await test.sample('initial guard')).length, 0);
    await test.page.mouse.click(100, 120);
    await test.page.keyboard.press('Shift');
    const blocked = await test.sample('guard after trusted input');
    assert.equal(videos(blocked).length, 0);
    assert.equal(blocked.paused, true);
    await test.context.close();
  }

  for (const guard of ['system-reduce', 'portrait', 'saveData', 'hidden', 'in-story', 'dialog']) {
    const test = await open({ fault: 'not-allowed' });
    await test.wait(150);
    assert.equal(videos(await test.sample('refusal before eligibility changes')).length, 1);
    if (guard === 'system-reduce') await test.page.emulateMedia({ reducedMotion: 'reduce' });
    if (guard === 'portrait') await test.page.setViewportSize({ width: 390, height: 844 });
    if (guard === 'saveData') await test.evaluate('window.__saveData = true');
    if (guard === 'hidden') await test.evaluate('window.__hidden = true; document.dispatchEvent(new Event("visibilitychange"))');
    if (guard === 'in-story') await test.evaluate('document.body.classList.add("in-story")');
    if (guard === 'dialog') await test.evaluate('document.querySelector("#settings-dialog").showModal()');
    await test.wait(100);
    await test.page.keyboard.press('Shift');
    const blocked = await test.sample(`retry respects ${guard} (controlled eligibility transition)`);
    assert.equal(videos(blocked).length, 1);
    assert.equal(blocked.paused, true);
    if (guard === 'system-reduce') await test.page.emulateMedia({ reducedMotion: 'no-preference' });
    if (guard === 'portrait') await test.page.setViewportSize({ width: 1440, height: 900 });
    if (guard === 'saveData') await test.evaluate('window.__saveData = false');
    if (guard === 'hidden') await test.evaluate('window.__hidden = false; document.dispatchEvent(new Event("visibilitychange"))');
    if (guard === 'in-story') await test.evaluate('document.body.classList.remove("in-story")');
    if (guard === 'dialog') await test.page.keyboard.press('Escape');
    if (guard === 'saveData') await click(test.page);
    await test.advancing(`eligible again after ${guard}`);
    const calls = videos(await test.sample('recovered call count')).length;
    await click(test.page);
    assert.equal(videos(await test.sample('no leftover recovery listener')).length, calls);
    await test.context.close();
  }

  const stale = await open({ fault: 'delayed' });
  await stale.evaluate('document.dispatchEvent(new Event("visibilitychange"))');
  const beforeStale = await stale.advancing('newer play succeeds while old request pending');
  await stale.evaluate('window.__rejectOldPlay()');
  await stale.wait(100);
  const afterStale = await stale.advancing('late NotAllowedError preserves current playback');
  assert.ok(afterStale.time > beforeStale.time);
  await click(stale.page);
  assert.equal(videos(await stale.sample('stale rejection must not rearm')).length, 2);
  await stale.page.getByRole('button', { name: '설정', exact: true }).click();
  await stale.wait(100);
  const paused = await stale.sample('normal settings still pauses');
  assert.equal(paused.paused, true);
  await stale.page.keyboard.press('Escape');
  await stale.advancing('normal settings close resumes');
  await stale.context.close();

  const stalePaused = await open({ fault: 'delayed' });
  await stalePaused.evaluate('document.dispatchEvent(new Event("visibilitychange"))');
  await stalePaused.advancing('newer successful play before a guarded pause');
  await stalePaused.page.getByRole('button', { name: '설정', exact: true }).click();
  await stalePaused.wait(100);
  const beforeRejection = await stalePaused.sample('settings pause before old rejection');
  assert.equal(beforeRejection.paused, true);
  assert.equal(beforeRejection.flag, 'playing');
  await stalePaused.evaluate('window.__rejectOldPlay()');
  await stalePaused.wait(100);
  const afterRejection = await stalePaused.sample('stale rejection while paused preserves newer state');
  assert.equal(afterRejection.flag, beforeRejection.flag);
  await stalePaused.page.keyboard.press('Shift');
  assert.equal(videos(await stalePaused.sample('stale rejection cannot retry behind settings')).length, 2);
  await stalePaused.page.keyboard.press('Escape');
  await stalePaused.advancing('resume after stale rejection behind settings');
  await click(stalePaused.page);
  assert.equal(videos(await stalePaused.sample('no stale listener after resume')).length, 3);
  await stalePaused.context.close();

  const abort = await open({ fault: 'abort' });
  await abort.wait(150);
  await click(abort.page);
  await abort.page.keyboard.press('Shift');
  assert.equal(videos(await abort.sample('non-policy error does not arm recovery')).length, 1);
  await abort.context.close();
  evidence.result = 'pass';
} catch (error) {
  evidence.result = 'fail';
  evidence.error = error.stack;
  process.exitCode = 1;
  console.error(error);
} finally {
  await browser.close();
  evidence.finishedAt = new Date().toISOString();
  await writeFile(join(out, 'evidence.json'), JSON.stringify(evidence, null, 2) + '\n');
  console.log(`${evidence.result}: ${out}`);
}
