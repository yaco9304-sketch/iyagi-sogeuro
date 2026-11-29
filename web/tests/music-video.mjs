import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { commonMusic, landingMusic } from '../dist/music-registry.js';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';

const out = process.env.IYAGI_QA_OUTPUT;
assert(out, 'Use a separate evidence directory for each run');
await mkdir(out, { recursive: true });
const baseline = process.argv.includes('--baseline');
const server = createServer({ store: new RoomStore() });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const proof = { baseline, scope: 'Local Chrome media playback, not human listening or physical-device testing. The fullscreen recap hides settings: subsequent toggle checks invoke the existing button programmatically; initial entry/play and recap controls use real clicks.', checks: [], errors: [] };
const context = await browser.newContext({ viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce' });
const page = await context.newPage();
page.setDefaultTimeout(15000);
page.on('pageerror', error => proof.errors.push(error.message));
const audioState = () => page.locator('#background-music').evaluate(a => ({ paused: a.paused, source: a.getAttribute('src'), time: a.currentTime, volume: a.volume }));
async function settings() {
  await page.getByRole('button', { name: '설정', exact: true }).click();
  const sound = page.locator('[data-setting-page="sound"]');
  if (await sound.count()) await sound.click();
}
async function enableMusic() {
  await settings();
  if ((await page.locator('#music-toggle').textContent()) === '음악 켜기') {
    await page.locator('#music-toggle').click();
  }
  await page.waitForFunction(() => { const a = document.querySelector('#background-music'); return a && !a.paused && a.currentTime > .1; });
  await page.keyboard.press('Escape');
}
async function enableStageMusic() {
  await page.locator('#music-toggle').evaluate(button => button.click());
  await page.waitForFunction(() => { const a = document.querySelector('#background-music'); return a && !a.paused && a.currentTime > .1; });
}
async function expectOff() {
  await page.waitForFunction(() => document.querySelector('#background-music').paused);
  assert.equal((await audioState()).source, null);
  assert.equal(await page.locator('#music-toggle').textContent(), '음악 켜기');
}
try {
  await page.goto(origin);
  await enableMusic();
  const landing = await audioState();
  assert.ok(landing.source.endsWith(landingMusic.src));
  proof.checks.push(`Muted landing video does not stop explicitly enabled ${landingMusic.title}`);
  await page.goto(`${origin}/#solo`);
  // Same-document navigation keeps the enabled player and switches the landing track.
  await page.waitForFunction(src => document.querySelector('#background-music')?.src.includes(src), commonMusic.src);
  await page.locator('[data-book="palace-draft-v4"]').click();
  await page.waitForFunction(() => document.querySelector('.solo-book-stage')?.dataset.stage === 'details');
  await page.locator('[data-action="watch-tokki-recap"]').click();
  await page.locator('.recap-start').click();
  await page.waitForFunction(() => document.querySelector('#palace-recap video')?.currentTime > .2);
  const playing = await page.locator('#palace-recap video').evaluate(v => ({ muted: v.muted, paused: v.paused, volume: v.volume, time: v.currentTime }));
  assert(!playing.muted && !playing.paused && playing.volume > 0);
  proof.recap = playing;
  proof.afterStart = await audioState();
  if (baseline) {
    assert.equal(proof.afterStart.paused, false);
    proof.result = 'reproduced: audible recap and BGM playing together';
  } else {
    await expectOff();
    proof.checks.push('Real audible recap stops BGM at play');
    await page.locator('#music-toggle').evaluate(button => button.click());
    await expectOff();
    assert.match(await page.locator('#music-status').textContent(), /영상/);
    proof.checks.push('Explicit music enable cannot overlap an already playing audible video');
    await page.locator('.recap-controls [data-recap-control="play"]').click();
    await expectOff();
    await enableStageMusic();
    await page.locator('[data-recap-control="mute"]').click();
    await page.locator('.recap-controls [data-recap-control="play"]').click();
    assert.equal((await audioState()).paused, false);
    await page.locator('[data-recap-control="mute"]').click();
    await expectOff();
    proof.checks.push('Muted playback permits BGM; unmuting a running video stops it');
    await page.locator('#palace-recap video').evaluate(v => { v.pause(); v.volume = 0; });
    await enableStageMusic();
    await page.locator('.recap-controls [data-recap-control="play"]').click();
    assert.equal((await audioState()).paused, false);
    await page.locator('#palace-recap video').evaluate(v => { v.volume = .5; });
    await expectOff();
    proof.checks.push('Zero-volume playback permits BGM; raising video volume stops it');
    await page.locator('#palace-recap video').evaluate(v => { v.currentTime = v.duration - .1; });
    await page.waitForFunction(() => document.querySelector('#palace-recap video').ended);
    await expectOff();
    await page.locator('[data-palace="recap-continue"]').click();
    await expectOff();
    proof.checks.push('Ending and leaving video never re-enable BGM');
    await page.keyboard.press('Escape');
    await page.goto(`${origin}/prince-three-nights/index.html?new=1`);
    await enableMusic();
    assert.match((await audioState()).source, /\/assets\/music\/prince-gymnopedie.mp3$/);
    proof.checks.push('Production prince bundle still plays the correct shared music asset');
    // Added after mount, as a future recap would be; real decoded video and real media events.
    await page.evaluate(async () => {
      const v = document.createElement('video');
      v.id = 'media-regression-video'; v.src = '../assets/video/tokki-recap-seek-v4.mp4';
      document.body.append(v); await v.play();
    });
    await expectOff();
    proof.checks.push('Production prince bundle handles dynamically inserted audible video');
    proof.result = 'pass';
  }
  assert.deepEqual(proof.errors, []);
} catch (error) { proof.result = 'fail'; proof.error = error.stack; process.exitCode = 1; }
finally {
  await writeFile(`${out}/results.json`, JSON.stringify(proof, null, 2) + '\n');
  console.log(JSON.stringify(proof));
  await browser.close(); server.closeAllConnections(); await new Promise(resolve => server.close(resolve));
}
