import { openSoloBook } from './book-selection-journey.mjs';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';
const run = process.argv[2];
if (!run) throw Error('Pass a disposable verify run ID');
const state = join(process.env.TMPDIR || tmpdir(), 'iyagi-verify', run);
const origin = `http://127.0.0.1:${(await readFile(join(state, 'port'), 'utf8')).trim()}`;
assert.notEqual(new URL(origin).port, '4173');
const out = join((await readFile(join(state, 'out'), 'utf8')).trim(), 'music-init');
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const proof = { run, origin, baseline: process.argv.includes('--baseline'), cases: [], startedAt: new Date().toISOString() };
proof.screenshots = [];
async function shot(page, name) {
  const path = join(out, `${name}.png`);
  await page.screenshot({ path, fullPage: true });
  proof.screenshots.push({ path, url: page.url(), tool: 'Playwright system Chrome screenshot', purpose: name, sha256: createHash('sha256').update(await readFile(path)).digest('hex') });
}
const contexts = [];
async function open({ module, failure, delay, volume = 67, denyStorage = false } = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  contexts.push(context);
  await context.addInitScript(({ volume, denyStorage, failure }) => {
    localStorage.setItem('iyagi-music-volume', JSON.stringify(volume));
    window.musicWrites = [];
    window.musicPlayCalls = 0;
    window.musicObservers = 0;
    const set = Storage.prototype.setItem, remove = Storage.prototype.removeItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'iyagi-music-volume') {
        window.musicWrites.push(value);
        if (denyStorage) throw new DOMException('test storage blocked', 'SecurityError');
      }
      return set.call(this, key, value);
    };
    Storage.prototype.removeItem = function (key) {
      if (key === 'iyagi-music-volume' && denyStorage) throw new DOMException('test removal blocked', 'SecurityError');
      return remove.call(this, key);
    };
    const play = HTMLAudioElement.prototype.play;
    HTMLAudioElement.prototype.play = function () { window.musicPlayCalls++; return play.call(this); };
    const Observer = window.MutationObserver;
    window.MutationObserver = class extends Observer {
      observe(target, options) {
        if (options.attributeFilter?.includes('data-bgm-context')) { this.music = true; window.musicObservers++; }
        return super.observe(target, options);
      }
      disconnect() { if (this.music) { window.musicObservers--; this.music = false; } return super.disconnect(); }
    };
    if (failure === 'partial') {
      const add = EventTarget.prototype.addEventListener;
      EventTarget.prototype.addEventListener = function (type, listener, options) {
        if (this.id === 'music-volume' && type === 'input') throw Error('injected subscription failure');
        return add.call(this, type, listener, options);
      };
    }
  }, { volume, denyStorage, failure });
  const page = await context.newPage(), requests = [], errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', r => { if (/\.mp3(?:\?|$)/.test(r.url())) requests.push(r.url()); });
  let release, entered;
  const gate = new Promise(resolve => { release = resolve; });
  const pending = new Promise(resolve => { entered = resolve; });
  if (module) await page.route(`**/${module}`, async route => {
    entered();
    if (delay) await gate;
    if (failure === '404') await route.fulfill({ status: 404, contentType: 'text/plain', body: 'injected missing module' });
    else if (failure === 'throw') {
      const response = await route.fetch();
      const body = (await response.text()).replace('export function mountMusicSettings({ volume: initialVolume } = {}) {', 'export function mountMusicSettings({ volume: initialVolume } = {}) { throw Error("injected mount failure");');
      await route.fulfill({ response, body });
    } else await route.continue();
  });
  await page.goto(origin, { waitUntil: 'commit' });
  await page.waitForFunction(() => Boolean(document.documentElement.dataset.motion));
  if (module) await pending;
  return { page, requests, errors, release, context };
}
async function sound(page) {
  await page.getByRole('button', { name: '설정', exact: true }).click();
  await page.locator('[data-setting-page="sound"]').click();
}
async function observed(page) {
  return page.evaluate(() => ({
    disabled: ['music-toggle', 'music-volume'].map(id => document.getElementById(id).disabled),
    label: document.querySelector('#music-toggle').textContent,
    status: document.querySelector('#music-status').textContent,
    volume: document.querySelector('#music-volume').value,
    output: document.querySelector('#music-volume-output').value,
    sourceHidden: document.querySelector('.music-source').hidden,
    audioCount: document.querySelectorAll('#background-music').length,
    playCalls: window.musicPlayCalls, writes: window.musicWrites,
    stored: localStorage.getItem('iyagi-music-volume'), observers: window.musicObservers,
  }));
}
async function commonControls(page) {
  await page.locator('[data-setting-page="reading"]').click();
  await page.locator('#text-size').fill('125');
  assert.equal(await page.locator('#text-size-output').innerText(), '125%');
  await page.locator('#reading-background').selectOption('contrast');
  await page.locator('[data-setting-page="screen"]').click();
  await page.locator('#motion-preference').selectOption('reduce');
  await page.locator('#reset-settings').click();
  assert.equal(await page.locator('#text-size-output').innerText(), '100%');
  await page.keyboard.press('Escape');
  await page.locator('[data-mode="solo"]').click(); await openSoloBook(page);
  await page.locator('[name="role"][value="turtle"]').check();
  await page.locator('[data-action="start-solo"]').click();
  await page.locator('.scene-reading').waitFor();
  await page.getByRole('button', { name: '도구모음', exact: true }).click();
  await page.getByText('내 메모', { exact: true }).click();
  await page.fill('#private-memo', '음악 준비 실패에도 내 메모');
  assert.equal(await page.inputValue('#private-memo'), '음악 준비 실패에도 내 메모');
  await page.keyboard.press('Escape');
  await sound(page);
}
try {
  if (proof.baseline) {
    for (const module of ['music-controller.js', 'music-registry.js']) {
      const { page, errors, context } = await open({ module, failure: '404' });
      await page.getByRole('button', { name: '설정', exact: true }).click();
      await page.waitForTimeout(300);
      const dialogOpen = await page.locator('#settings-dialog').evaluate(el => el.open);
      assert.equal(dialogOpen, false);
      proof.cases.push({ module, dialogOpen, errors, expectedModule404: true });
      await context.close();
    }
    proof.result = 'reproduced';
  } else {
    for (const config of [
      { module: 'music-controller.js', failure: '404' },
      { module: 'music-registry.js', failure: '404' },
      { module: 'music-controller.js', failure: 'throw' },
      { failure: 'partial' },
    ]) {
      const { page, requests, errors, context } = await open(config);
      await sound(page);
      await page.waitForFunction(() => document.querySelector('#music-status').textContent === '지금은 음악을 켤 수 없어요.');
      if (config.module === 'music-controller.js' && config.failure === '404') {
        for (const contrast of ['paper', 'contrast']) {
          await page.locator('[data-setting-page="reading"]').click();
          await page.locator('#text-size').fill('125');
          await page.locator('#reading-background').selectOption(contrast);
          await page.locator('[data-setting-page="sound"]').click();
          await shot(page, `disabled-failure-390-125-${contrast}`);
        }
      }
      const failed = await observed(page);
      assert.deepEqual(failed.disabled, [true, true]);
      assert.equal(failed.sourceHidden, true);
      assert.equal(failed.observers, 0);
      await commonControls(page);
      await page.evaluate(() => {
        document.querySelector('#music-toggle').dispatchEvent(new Event('click'));
        document.querySelector('#music-volume').dispatchEvent(new Event('input'));
        window.dispatchEvent(new Event('pagehide'));
      });
      const afterReset = await observed(page);
      assert.equal(afterReset.status, '지금은 음악을 켤 수 없어요.');
      assert.equal(afterReset.volume, '30');
      assert.equal(afterReset.audioCount, 0);
      assert.equal(afterReset.playCalls, 0);
      assert.deepEqual(afterReset.writes, []);
      assert.deepEqual(requests, []);
      assert.deepEqual(errors, []);
      proof.cases.push({ config, failed, afterReset, commonReadingScreenToolsMemo: true, noPartialSubscriptions: true });
      await context.close();
    }
    for (const module of ['music-controller.js', 'music-registry.js']) for (const reset of [false, true]) for (const denyStorage of [false, true]) {
      const config = { module, delay: true, volume: 67, denyStorage };
      const { page, release, requests, errors, context } = await open(config);
      await sound(page);
      const pending = await observed(page);
      assert.deepEqual(pending.disabled, [true, true]);
      assert.equal(pending.status, '음악을 준비하고 있어요.');
      await page.locator('[data-setting-page="reading"]').click();
      await page.locator('#text-size').fill('125');
      if (reset) await page.locator('#reset-settings').click();
      await page.locator('[data-setting-page="sound"]').click();
      if (reset) assert.equal((await observed(page)).volume, '30');
      if (module === 'music-controller.js' && !reset && !denyStorage) await shot(page, 'disabled-pending-390-125-paper');
      assert.deepEqual(requests, []);
      release();
      await page.locator('#music-toggle:not([disabled])').waitFor();
      const ready = await observed(page);
      assert.deepEqual(ready.disabled, [false, false]);
      assert.equal(ready.volume, reset ? '30' : '67');
      assert.equal(ready.stored, reset && !denyStorage ? null : '67');
      assert.equal(ready.audioCount, 0);
      assert.equal(ready.playCalls, 0);
      assert.deepEqual(ready.writes, []);
      assert.deepEqual(requests, []);
      await page.locator('#music-toggle').click();
      await page.waitForFunction(() => document.querySelector('#background-music')?.currentTime > .2);
      assert.equal(await page.locator('#background-music').evaluate(el => el.volume), reset ? .3 : .67);
      assert.equal((await observed(page)).playCalls, 1);
      assert.deepEqual(errors, []);
      proof.cases.push({ config, reset, pending, ready, explicitNewClickPlays: true });
      await context.close();
    }
    const { page, context } = await open({ volume: 0 });
    await sound(page);
    await page.locator('#music-toggle:not([disabled])').waitFor();
    assert.equal((await observed(page)).volume, '0');
    proof.cases.push({ storedZeroPreserved: true, observed: await observed(page) });
    await context.close();
    proof.result = 'pass';
  }
} catch (e) { proof.result = 'fail'; proof.error = e.stack; console.error(e); process.exitCode = 1; }
finally {
  for (const context of contexts) await context.close();
  await browser.close();
  proof.finishedAt = new Date().toISOString();
  await writeFile(join(out, 'evidence.json'), JSON.stringify(proof, null, 2) + '\n');
  console.log(`${proof.result}: ${out}`);
}
