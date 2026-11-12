import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { landingMusic, commonMusic } from '../dist/music-registry.js';

const out = resolve(process.argv[2] || 'output/development/landing-three-worlds-2026-11-08/proof');
await mkdir(out, { recursive: true });
const temporary = await mkdtemp(join(tmpdir(), 'iyagi-landing-worlds-'));
const server = createServer({ store: new RoomStore({ file: join(temporary, 'rooms.json') }) });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const proof = { origin, temporary, scope: 'System Chrome headless emulation; decoded audio/video, no human listening or physical tablet test. Separate temp store, port 0.', steps: [], screenshots: [], errors: [] };
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const context = await browser.newContext({ viewport: { width: 1180, height: 820 }, reducedMotion: 'reduce' });
const page = await context.newPage();
page.on('pageerror', error => proof.errors.push(error.message));
const record = (name, observed) => { proof.steps.push({ name, observed }); console.log(name); };
const shot = async name => {
  const filename = `${name}.png`;
  await page.screenshot({ path: join(out, filename), fullPage: true });
  proof.screenshots.push({ filename, tool: 'Playwright system Chrome screenshot', sha256: createHash('sha256').update(await readFile(join(out, filename))).digest('hex') });
};
const sound = async () => {
  await page.getByRole('button', { name: '설정', exact: true }).click();
  await page.locator('[data-setting-page="sound"]').click();
  await page.locator('#music-toggle:not([disabled])').waitFor();
  if (!await page.locator('.music-source').evaluate(el => el.open)) await page.locator('.music-source summary').click();
};
const playing = async src => {
  await page.waitForFunction(src => {
    const a = document.querySelector('#background-music');
    return a?.getAttribute('src') === src && !a.paused && a.currentTime > .1;
  }, src);
};
try {
  for (const [name, width, height] of [['tablet-landscape',1180,820],['tablet-portrait',820,1180],['tablet-portrait-4-3',768,1024],['laptop-low',1366,768],['phone-compatible',390,844]]) {
    await page.setViewportSize({ width, height });
    await page.goto(origin);
    await page.locator('.story-illustration').evaluate(img => img.decode());
    await page.locator('[data-mode="solo"]').waitFor();
    await page.evaluate(() => document.fonts.ready);
    const layout = await page.evaluate(() => {
      const img = document.querySelector('.story-illustration');
      const buttons = [...document.querySelectorAll('#play-modes a, #play-modes button')].filter(e => e.getBoundingClientRect().width);
      return { width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,image:img.currentSrc, imageDimensions:[img.naturalWidth,img.naturalHeight],videoPaused:document.querySelector('.story-video').paused,controls:buttons.map(e => { const r=e.getBoundingClientRect();return {text:e.textContent.trim(),x:r.x,y:r.y,width:r.width,height:r.height,reachable:e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}; }) };
    });
    assert(layout.scrollWidth <= width);
    assert(layout.image.includes(width / height <= .75 ? 'scene-portrait.png' : 'landing-bg-poster.jpg'), layout.image);
    assert(layout.videoPaused);
    assert(layout.controls.length >= 2 && layout.controls.every(c => c.reachable));
    await shot(name);
    record(name, layout);
  }
  await page.setViewportSize({ width:1180,height:820 });
  await page.emulateMedia({ reducedMotion:'no-preference' });
  await page.goto(origin);
  await page.waitForFunction(() => document.documentElement.dataset.bgVideo === 'playing' && document.querySelector('.story-video').currentTime > .2);
  const video = await page.locator('.story-video').evaluate(v => ({ src:v.currentSrc,muted:v.muted,width:v.videoWidth,height:v.videoHeight,time:v.currentTime }));
  assert(/landing-bg\.(webm|mp4)$/.test(video.src) && video.muted); // 1180×820 is the tablet shape
  record('restored background plays without a page click', video);
  await shot('landscape-video');
  await page.setViewportSize({ width:820,height:1180 });
  await page.waitForFunction(() => document.querySelector('.story-video').paused);
  assert((await page.locator('.story-illustration').evaluate(i=>i.currentSrc)).includes('scene-portrait.png'));
  record('orientation changes use portrait still and stop wide video', true);
  await page.setViewportSize({ width:1180,height:820 });
  await page.emulateMedia({ reducedMotion:'reduce' });
  const requests=[];
  page.on('request', r=>{ if(r.url().endsWith('.mp3'))requests.push(r.url()); });
  await page.goto(origin);
  await sound();
  assert.equal(requests.length,0);
  assert((await page.locator('#music-credit').innerText()).includes(landingMusic.attribution));
  await page.locator('#music-toggle').click();
  await playing(landingMusic.src);
  record('explicit landing enable decodes Solstice; first visit requests no audio', {requests:[...requests]});
  await page.keyboard.press('Escape');
  await page.locator('[data-mode="solo"]').click();
  await page.waitForURL('**/#solo');
  await playing(commonMusic.src);
  await sound();
  assert((await page.locator('#music-credit').innerText()).includes(commonMusic.attribution));
  record('solo uses unchanged Growing Up and matching source credit', true);
  await page.keyboard.press('Escape');
  await page.locator('.chapter-nav a[href="#"]').click();
  await playing(landingMusic.src);
  await sound();
  await page.locator('#music-toggle').click();
  await page.keyboard.press('Escape');
  await page.locator('[data-class-entry]').click();
  await page.locator('.class-entry-footer a[href="#group"]').click();
  await sound();
  assert.equal(await page.locator('#music-toggle').innerText(),'음악 켜기');
  await page.locator('#music-toggle').click();
  await playing(commonMusic.src);
  assert((await page.locator('#music-credit').innerText()).includes(commonMusic.attribution));
  record('returning landing restores Solstice; group explicit enable keeps Growing Up', true);
  await page.keyboard.press('Escape');
  await page.goto(origin);
  await page.locator('[data-dialog="sources-dialog"]').click();
  const musicDetails = page.locator('#all-sources details').filter({has:page.getByText('음악',{exact:true})});
  await musicDetails.locator('summary').click();
  assert((await musicDetails.innerText()).includes(landingMusic.attribution));
  assert((await musicDetails.innerText()).includes(commonMusic.attribution));
  record('footer credits contain both tracks and restored landing tools', {landing:await page.locator('#all-sources').innerText()});
  await page.keyboard.press('Escape');
  await page.route('**/assets/landing-bg.*', r=>r.abort());
  await page.emulateMedia({ reducedMotion:'no-preference' });
  await page.goto(origin);
  await page.locator('.story-illustration').evaluate(img=>img.decode());
  await page.waitForTimeout(500);
  assert.notEqual(await page.evaluate(()=>document.documentElement.dataset.bgVideo),'playing');
  assert(await page.locator('[data-mode="solo"]').isVisible());
  await shot('video-error-still-fallback');
  record('video error keeps restored still and working entry control', true);
  const response=await fetch(`${origin}/${landingMusic.src}`,{headers:{Range:'bytes=0-1023'}});
  assert.equal(response.status,206); assert.equal((await response.arrayBuffer()).byteLength,1024);
  record('Solstice bundled audio supports range delivery',{status:response.status,type:response.headers.get('content-type')});
  assert.deepEqual(proof.errors,[]);
  proof.result='pass';
} catch(error) {
  proof.result='fail';proof.error=error.stack;process.exitCode=1;
  await shot('failure');console.error(error);
} finally {
  await writeFile(join(out,'evidence.json'),JSON.stringify(proof,null,2)+'\n');
  await browser.close();await new Promise(resolve=>server.close(resolve));await rm(temporary,{recursive:true,force:true});
}
