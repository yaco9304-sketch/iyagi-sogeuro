import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
const out = new URL(process.env.IYAGI_REVIEW_OUT || '../../output/development/media-refresh-2026-11-12/applied-verification/', import.meta.url);
await mkdir(out, { recursive: true });
const capture = process.env.IYAGI_CAPTURE === '1';
const server = createServer({ store: new RoomStore() });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const browser = await chromium.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const results = [], errors = [];
const journeys = [
  { id: 'father', episode: 'honggildong-v3', role: 'gildong', choices: ['g-chance','g-hear','g-sorrow'] },
  { id: 'mother', episode: 'honggildong-v3', role: 'gildong', choices: ['g-chance','g-mother','g-outside'] },
  { id: 'teacher', episode: 'everlasting-shirt-v1', role: 'shirt-teacher', choices: [] },
];
try {
  for (const [width, height] of [[1024,768],[1366,768],[768,1024],[390,844]]) {
    if (process.env.SCENE_WIDTH && width !== Number(process.env.SCENE_WIDTH)) continue;
    for (const journey of journeys) {
      if (process.env.SCENE_JOURNEY && journey.id !== process.env.SCENE_JOURNEY) continue;
      const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
      const page = await context.newPage();
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(`http://127.0.0.1:${server.address().port}/#character-experience:${journey.episode}/${journey.role}`);
      await page.locator('.conversation-stage').waitFor();
      let turn = 0, finished = false;
      const shots = new Set();
      for (let frame = 0; frame < 60; frame++) {
        await page.locator('.conversation-art img').evaluate(img => img.decode());
        await page.evaluate(() => document.fonts.ready);
        const m = await page.evaluate(() => {
          const img = document.querySelector('.conversation-art img'), r = img.getBoundingClientRect(), style = getComputedStyle(img);
          const a = document.querySelector('.conversation-art').getBoundingClientRect(), panel = document.querySelector('.conversation-lower').getBoundingClientRect();
          const s = document.querySelector('.conversation-stage'), pane = document.querySelector('.experience');
          const scale = (style.objectFit === 'cover' ? Math.max : Math.min)(r.width/img.naturalWidth,r.height/img.naturalHeight);
          const [px,py] = style.objectPosition.split(' ').map(v=>parseFloat(v)/100);
          const x = r.left+(r.width-img.naturalWidth*scale)*px, y = r.top+(r.height-img.naturalHeight*scale)*py;
          // Hat tip through chin, measured on the reviewed M01 source, not on CSS box bounds.
          const face = { top:y+.20*img.naturalHeight*scale, bottom:y+.61*img.naturalHeight*scale, left:x+.43*img.naturalWidth*scale, right:x+.57*img.naturalWidth*scale };
          return { src:img.getAttribute('src'), alt:img.alt, composition:s.dataset.composition, step:s.dataset.step, page:document.querySelector('[data-character-page]').dataset.characterPage,
            natural:[img.naturalWidth,img.naturalHeight], fit:style.objectFit, face,
            faceInsideArt:face.top>=a.top-1&&face.bottom<=a.bottom+1&&face.left>=a.left-1&&face.right<=a.right+1,
            overlap:Math.max(0,Math.min(a.right,panel.right)-Math.max(a.left,panel.left))*Math.max(0,Math.min(a.bottom,panel.bottom)-Math.max(a.top,panel.top)),
            scroll:pane.scrollHeight-pane.clientHeight, horizontal:document.documentElement.scrollWidth-innerWidth };
        });
        const label = `${journey.id}-${width}-${frame}`;
        assert(m.horizontal<=1, `${label}: horizontal overflow`);
        if(width>=768) assert(m.scroll<=1, `${label}: vertical overflow ${JSON.stringify(m)}`);
        if(m.src.endsWith('gildong-father-pov-v2.webp')) {
          assert.equal(m.composition,'portrait-dialogue'); assert.equal(m.overlap,0,`${label}: dialogue overlaps art`);
          assert(m.faceInsideArt,`${label}: hat or face cropped`);
        } else if(m.src.endsWith('gildong-mother-pov-v1.webp')) assert.equal(m.composition,'full-stage','mother retains existing scene composition');
        else if(journey.id==='teacher') {
          assert(m.src.endsWith('teacher-changnam-pov-v2.webp'));
          assert.deepEqual(m.natural,[1376,768]); assert.equal(m.fit,'contain'); assert.equal(m.overlap,0);
        }
        results.push({journey:journey.id,width,height,frame,turn,...m});
        const ending = await page.locator('[data-character="original"]:visible').count();
        const ready = await page.locator('[name="character-action"]:visible').count();
        const shotKey = ending ? 'ending' : m.page==='opening' ? 'opening' : ready ? `choice-${turn}` : turn===1 ? 'reply-1' : null;
        if(capture && width>=1024 && shotKey && !shots.has(shotKey)) {
          shots.add(shotKey);
          await page.screenshot({path:fileURLToPath(new URL(`${journey.id}-${width}-${shotKey}.png`,out))});
        }
        if(ending) {finished=true;break;}
        const next=page.locator('[data-conversation="next"]:visible');
        if(await next.count()) {await next.click();continue;}
        const begin=page.locator('[data-character="begin"]:visible');
        if(await begin.count()) {await begin.click();continue;}
        assert(ready>0,`${label}: no next action`);
        const id=journey.choices[turn];
        const choice=id?page.locator(`[name="character-action"][value="${id}"]`):page.locator('[name="character-action"]:visible').first();
        await choice.check();
        if(turn===0 && width===1024) {
          const value=await choice.inputValue();
          await page.setViewportSize({width:768,height:1024});
          assert.equal(await page.locator('[name="character-action"]:checked').inputValue(),value);
          await page.setViewportSize({width,height});
          assert.equal(await page.locator('[name="character-action"]:checked').inputValue(),value);
        }
        await page.locator('[data-character="commit"]:visible').click();turn++;
      }
      assert(finished,`${journey.id}/${width}: actual ending not reached`);
      if(journey.id==='mother') assert(results.some(x=>x.journey==='mother'&&x.width===width&&x.src.endsWith('gildong-mother-pov-v1.webp')));
      await context.close();
    }
  }
  assert.deepEqual(errors,[]);
  console.log(`${new Set(results.map(r=>`${r.journey}/${r.width}`)).size} complete journeys; ${results.length} frames; scene separation, image dimensions, controls and rotation checked.`);
} finally {
  await writeFile(new URL('results.json',out),JSON.stringify({capture,results,errors},null,2));
  await browser.close();server.closeAllConnections();await new Promise(resolve=>server.close(resolve));
}
