import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { ensembleWorks } from '../dist/ensemble-content.js';
import { workMusic } from '../dist/music-registry.js';

const out = process.env.IYAGI_QA_OUTPUT; assert(out); await mkdir(out, { recursive: true });
const server = createServer({ store: new RoomStore() }); await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const report = { cases: [], errors: [], scope: 'Actual system Chrome playback, same-page settings, viewport/touch emulation; no physical tablet or listening study' };
async function fresh(path = '/') { const context = await browser.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true }); const page = await context.newPage(); page.setDefaultTimeout(10000); page.on('pageerror', e => report.errors.push(e.message)); await page.goto(base + path); return page; }
async function open(page) { await page.getByRole('button', { name: '설정', exact: true }).click(); await page.locator('[data-setting-page=reading]').waitFor(); }
async function sound(page) { await page.locator('[data-setting-page=sound]').click(); await page.locator('#music-toggle:enabled').waitFor(); }
try {
  for (const id of Object.keys(ensembleWorks)) {
    const page = await fresh(`/ensemble.html?solo=${id}&seat=0`); await page.locator('[data-first-reading=start]').waitFor();
    const savedBefore = await page.evaluate(() => Object.fromEntries(Object.entries(localStorage).filter(([key]) => key.startsWith('iyagi-ensemble-solo'))));
    await open(page); await page.locator('#text-size').fill('125'); await page.locator('#line-spacing').selectOption('wide');
    await page.locator('#reading-background').selectOption('contrast'); await sound(page);
    if ((await page.locator('#music-toggle').textContent()) === '음악 켜기') await page.locator('#music-toggle').click();
    await page.waitForFunction(src => { const audio = document.querySelector('#background-music'); return audio && !audio.paused && audio.currentTime > 0 && audio.src.endsWith(src); }, workMusic[id].src);
    await page.locator('#music-volume').fill('37'); await page.locator('#effects-volume').fill('41');
    await page.locator('#effects-toggle').click();
    assert.equal(await page.locator('#background-music').evaluate(a => a.volume), .37);
    assert.equal(await page.locator('#effects-toggle').textContent(), '효과음 켜기');
    await page.keyboard.press('Escape');
    assert(await page.getByRole('button', { name: '설정', exact: true }).evaluate(e => e === document.activeElement));
    const savedAfter = await page.evaluate(() => Object.fromEntries(Object.entries(localStorage).filter(([key]) => key.startsWith('iyagi-ensemble-solo')))); assert.deepEqual(savedAfter, savedBefore);
    await page.reload(); await open(page); assert.equal(await page.locator('#text-size').inputValue(), '125'); await sound(page);
    assert.equal(await page.locator('#music-volume').inputValue(), '37'); assert.equal(await page.locator('#effects-volume').inputValue(), '41'); assert.equal(await page.locator('#effects-toggle').textContent(), '효과음 켜기');
    const ids = await page.evaluate(() => { const all = [...document.querySelectorAll('[id]')].map(e => e.id); return all.filter((id, i) => all.indexOf(id) !== i); }); assert.deepEqual(ids, []);
    await page.screenshot({ path: `${out}/${id}-sound.png` });
    report.cases.push({ id, correctWorkTrackActuallyPlaying: true, preferencesReload: true, storyStorageUnchanged: true, escapeFocus: true, duplicateIds: false }); await page.context().close();
  }
  for (const path of ['/', '/ensemble.html?solo=happy-prince-v1&seat=1', '/prince-three-nights/index.html']) {
    const page = await fresh(path); await open(page); await sound(page);
    const dialog = page.locator('dialog[data-react-settings]');
    for (const [width, height] of [[1024,768], [768,1024], [1366,600], [390,844], [320,568]]) {
      await page.setViewportSize({ width, height });
      await page.locator('[data-setting-page=reading]').click(); await page.locator('#text-size').fill('125');
      await page.locator('#line-spacing').selectOption('wide'); await page.locator('#reading-background').selectOption('contrast');
      for (const tab of ['reading', 'sound']) {
        await page.locator(`[data-setting-page=${tab}]`).click();
        const bounds = await dialog.evaluate(e => { const box = e.getBoundingClientRect(), footer = e.querySelector('.dialog-footer').getBoundingClientRect(), body = e.querySelector('.dialog-body'); return { left: box.left, right: box.right, bottom: box.bottom, footer: footer.bottom, overflow: body.scrollWidth - body.clientWidth, vertical: body.scrollHeight - body.clientHeight }; });
        assert(bounds.left >= 0 && bounds.right <= width + 1 && bounds.bottom <= height + 1 && bounds.footer <= height + 1 && bounds.overflow <= 1 && bounds.vertical <= 1, JSON.stringify({ path, tab, width, height, bounds }));
      }
    }
    await page.locator('#music-volume').fill('0'); assert.equal(await page.locator('#music-volume').inputValue(), '0');
    assert.equal(await dialog.locator('.settings-pages button').allTextContents().then(tabs => tabs.join(',')), '읽기,소리');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.locator('html[data-motion=reduce]').waitFor();
    await page.locator(path.includes('prince-three') ? '#prince-reset-settings' : '#reset-settings').click();
    await sound(page); assert.equal(await page.locator('#music-toggle').textContent(), '음악 켜기'); assert.equal(await page.locator('#music-volume').inputValue(), '30'); assert.equal(await page.locator('#effects-toggle').textContent(), '효과음 켜기'); assert.equal(await page.locator('#effects-volume').inputValue(), '25');
    assert.equal(await page.locator('#background-music').count() <= 1, true); assert.equal(await page.locator('#interface-sound').count() <= 1, true);
    await page.keyboard.press('Escape'); report.cases.push({ path, sharedSettingsAcrossThreePresenters: true, tabletAndLowLaptopAndPhone125: true, zeroVolumeAndReset: true }); await page.context().close();
  }
  for (const mode of ['missing', 'delay-reset', 'delay', 'storage-denied']) {
    const context = await browser.newContext(), p = await context.newPage(); p.setDefaultTimeout(10000); p.on('pageerror', e => report.errors.push(e.message));
    await context.addInitScript(mode => {
      localStorage.setItem('iyagi-reading-settings', JSON.stringify({ scale: 110, spacing: 'wide', contrast: 'paper', motion: 'reduce', futureMetadata: 'preserve' }));
      localStorage.setItem('iyagi-music-volume', '67');
      if (mode === 'storage-denied') Storage.prototype.setItem = function () { throw new DOMException('blocked for test', 'SecurityError'); };
    }, mode);
    let release, entered; const gate = new Promise(resolve => release = resolve), hit = new Promise(resolve => entered = resolve);
    if (mode !== 'storage-denied') await p.route('**/music-controller.js', async route => { entered(); if (mode.startsWith('delay')) await gate; if (mode === 'missing') await route.abort(); else await route.continue(); });
    await p.goto(base); if (mode !== 'storage-denied') await hit; await open(p);
    await p.locator('html[data-motion=normal]').waitFor();
    assert.equal(await p.locator('#text-size').inputValue(), '110');
    await p.locator('#text-size').fill('125');
    assert.equal(await p.locator('#text-size-output').textContent(), '125%');
    if (mode !== 'storage-denied') {
      const saved = await p.evaluate(() => JSON.parse(localStorage.getItem('iyagi-reading-settings')));
      assert.equal(saved.futureMetadata, 'preserve');
      assert.equal(saved.motion, undefined);
    }
    if (mode === 'delay-reset') await p.locator('#reset-settings').click();
    await p.locator('[data-setting-page=sound]').click();
    if (mode === 'missing') { await p.getByText('지금은 음악을 켤 수 없어요.', { exact: true }).waitFor(); assert(await p.locator('#music-toggle').isDisabled()); }
    else if (mode.startsWith('delay')) { assert(await p.locator('#music-toggle').isDisabled()); release(); await p.locator('#music-toggle:enabled').waitFor(); assert.equal(await p.locator('#music-volume').inputValue(), mode === 'delay-reset' ? '30' : '67'); if (mode === 'delay-reset') { assert.equal(await p.locator('#music-toggle').textContent(), '음악 켜기'); assert.equal(await p.locator('#background-music').count(), 0); } }
    else { assert((await p.locator('#save-notice').textContent()).includes('이 화면')); await p.locator('#music-toggle:enabled').waitFor(); await p.locator('#music-volume').fill('42'); assert((await p.locator('#music-save-notice').textContent()).includes('이 화면')); }
    await p.keyboard.press('Escape'); await p.locator('[data-mode=solo]').click(); await p.locator('.solo-book-stage').waitFor(); report.cases.push({ mode, readingAndNavigationRemainAvailable: true, resetDuringAudioDelay: mode === 'delay-reset' }); await context.close();
  }
  const group = await fresh('/ensemble.html'); await open(group); await sound(group); assert.equal(await group.locator('#music-toggle').textContent(), '음악 켜기'); assert.equal(await group.locator('#background-music').count(), 0); report.cases.push({ groupAutoplayOff: true }); await group.context().close();
  const lifecycle = await fresh('/ensemble.html?solo=palace-draft-v4&seat=0'); await open(lifecycle); await sound(lifecycle);
  await lifecycle.evaluate(async () => {
    const module = await import('./react/reading-settings.js');
    const first = module.mountReadingSettings(), second = module.mountReadingSettings();
    if (first !== second) throw Error('Duplicate settings mount');
    first.dispose();
    module.mountReadingSettings({ variant: 'connected', autoplay: false });
  });
  await open(lifecycle); await sound(lifecycle); await lifecycle.locator('#music-volume').fill('49');
  assert.equal(await lifecycle.evaluate(() => JSON.parse(localStorage.getItem('iyagi-music-volume'))), 49);
  assert.equal(await lifecycle.locator('dialog[data-react-settings]').count(), 1); assert.equal(await lifecycle.getByRole('button', { name: '설정', exact: true }).count(), 1);
  assert.equal(await lifecycle.locator('#background-music').count(), 0); report.cases.push({ duplicateMountIdempotent: true, disposeRemountNoDuplicateNodesOrAutoPlayback: true }); await lifecycle.context().close();
  const offline = await browser.newPage(); offline.on('pageerror', e => report.errors.push(e.message));
  await offline.goto(new URL('../build/usb/prince-three-nights/index.html', import.meta.url).href); await open(offline); await sound(offline);
  await offline.locator('#music-volume').fill('39');
  await offline.locator('#music-toggle').click(); await offline.waitForFunction(() => { const audio = document.querySelector('#background-music'); return audio && !audio.paused && audio.currentTime > 0; });
  assert((await offline.locator('#background-music').getAttribute('src')).endsWith('assets/music/prince-gymnopedie.mp3'));
  report.cases.push({ threeNightsUsbNativeSettingsAndActualMusic: true }); await offline.close();
  assert.deepEqual(report.errors, []); report.passed = true;
} catch (error) { report.failure = error.stack; process.exitCode = 1; }
finally { await writeFile(`${out}/results.json`, JSON.stringify(report, null, 2)); console.log(JSON.stringify(report)); await browser.close(); server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
