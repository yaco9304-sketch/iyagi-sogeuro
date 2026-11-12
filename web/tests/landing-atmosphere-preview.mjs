import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';

// Compare the draft in the real landing layout without changing shipped sources.
const base = resolve('output/development/landing-atmosphere-2026-11-08');
const out = join(base, 'layout-preview');
await mkdir(out, { recursive:true });
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const index = await readFile('web/dist/index.html','utf8');
const draftIndex = index
  .replaceAll('assets/landing-worlds-wide-v1.webp','__draft-wide.webp')
  .replaceAll('assets/landing-worlds-portrait-v1.webp','__draft-portrait.webp')
  .replace('<img class="story-illustration"', '<source media="(max-aspect-ratio: 3/2)" srcset="__draft-tablet.webp"><img class="story-illustration"')
  .replace(/<video class="story-video"[\s\S]*?<\/video>/,'')
  .replace('</head>', `<style>
    @media (min-width:701px) and (aspect-ratio > 3/4) and (max-height:800px) {
      .landing { padding-top:60px; padding-bottom:68px; gap:24px; }
    }
  </style></head>`);
assert.notEqual(index,draftIndex);
const temporary = await mkdtemp(join(tmpdir(),'iyagi-atmosphere-preview-'));
const server = createServer({ store:new RoomStore({file:join(temporary,'rooms.json')}) });
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const context = await browser.newContext({reducedMotion:'reduce'});
const page = await context.newPage();
const proof = {scope:'Draft via Playwright response interception, actual current app CSS/DOM. Not product adoption. Chrome emulation, not physical devices.',origin,temporary,baselineIndexSha256:hash(index),screens:[],errors:[]};
page.on('pageerror',e=>proof.errors.push(e.message));
await page.route(`${origin}/`,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:draftIndex}));
for(const kind of ['wide','portrait','tablet']) await page.route(`${origin}/__draft-${kind}.webp`,r=>r.fulfill({contentType:'image/webp',path:join(base,`atmosphere-${kind}-v1.webp`)}));
try {
  for(const [name,width,height] of [['tablet-landscape',1180,820],['tablet-portrait',820,1180],['tablet-portrait-4-3',768,1024],['laptop-low',1366,768],['laptop-short',1280,720]]) {
    await page.setViewportSize({width,height});
    await page.goto(origin);
    await page.locator('.story-illustration').evaluate(img=>img.decode());
    await page.evaluate(()=>document.fonts.ready);
    await page.locator('[data-mode="solo"]').waitFor();
    const layout=await page.evaluate(()=>{
      const img=document.querySelector('.story-illustration');
      return {width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,image:img.currentSrc,imageSize:[img.naturalWidth,img.naturalHeight],controls:[...document.querySelectorAll('#play-modes button,#play-modes a,.settings-launcher,.landing-sources button')].map(e=>{const r=e.getBoundingClientRect();return {name:e.getAttribute('aria-label')||e.textContent.trim(),rect:{x:r.x,y:r.y,width:r.width,height:r.height},reachable:e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))};})};
    });
    assert.equal(layout.scrollWidth,width);
    assert.equal(layout.scrollHeight,height);
    assert(layout.controls.every(c=>c.reachable),JSON.stringify(layout));
    assert(layout.image.includes(width/height<=.75?'draft-portrait':width/height<=1.5?'draft-tablet':'draft-wide'));
    const filename=`${name}.png`;
    await page.screenshot({path:join(out,filename),fullPage:true});
    proof.screens.push({...layout,filename,sha256:hash(await readFile(join(out,filename)))});
    console.log(name);
  }
  assert.deepEqual(proof.errors,[]);
  assert.equal(hash(await readFile('web/dist/index.html')),proof.baselineIndexSha256);
  proof.result='pass';
} catch(e){proof.result='fail';proof.error=e.stack;process.exitCode=1;console.error(e);}
finally {await writeFile(join(out,'evidence.json'),JSON.stringify(proof,null,2)+'\n');await browser.close();await new Promise(resolve=>server.close(resolve));await rm(temporary,{recursive:true,force:true});}
