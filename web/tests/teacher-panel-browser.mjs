import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { ensembleWorks } from '../dist/ensemble-content.js';

const out = process.env.IYAGI_QA_OUTPUT; assert(out); await mkdir(out, { recursive: true });
const store = new RoomStore(), server = createServer({ store });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const checks = [], errors = [];
try {
  for (const [width,height] of [[1366,768],[1024,768],[768,1024],[846,1530],[390,844],[320,568]]) {
    const page = await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
    page.on('pageerror',error=>errors.push(error.message));
    await page.goto(base + '/');
    const url=page.url(), entry=page.getByRole('button',{name:'교사 공간',exact:true});
    await entry.click();const panel=page.locator('#teacher-dialog');
    assert(await panel.evaluate(e=>e.matches(':modal')));
    const frame=await panel.boundingBox();
    assert(frame.x>=8&&frame.y>=8&&frame.x+frame.width<=width-8&&frame.y+frame.height<=height-8);
    const backdrop=await panel.evaluate(e=>getComputedStyle(e,'::backdrop').backgroundColor);
    assert(/^rgba\(.+, 0\./.test(backdrop), 'backdrop leaves the landing visible');
    const background=await page.evaluate(()=>({x:scrollX,y:scrollY}));
    await panel.locator('select[name=episode]').selectOption('honggildong-v3');
    await panel.locator('.teacher-workspace').evaluate(e=>e.scrollTop=e.scrollHeight);
    const close=panel.getByRole('button',{name:'교사 공간 닫기',exact:true}), box=await close.boundingBox();
    assert(box.y>=frame.y&&box.y+box.height<=frame.y+frame.height,'close control remains inside modal');
    assert.deepEqual(await page.evaluate(()=>({x:scrollX,y:scrollY})),background);
    await page.screenshot({path:`${out}/landing-modal-${width}.png`});
    await close.click();assert(await entry.evaluate(e=>e===document.activeElement));
    assert.equal(await page.locator('#teacher-dialog[open]').count(),0);
    await entry.click();assert.equal(await panel.locator('select[name=episode]').inputValue(),'honggildong-v3');
    await page.keyboard.press('Escape');assert.equal(page.url(),url);assert.equal(page.context().pages().length,1);
    checks.push({width,height,landingModal:true,frameGap:true,translucentBackdrop:true,internalScroll:true,fixedClose:true,formPreserved:true});
    await page.context().close();
  }
  const viewports = [[1024,768],[768,1024],[1366,768],[390,844],[320,568]];
  for (const [i, [width, height]] of viewports.entries()) {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
    const page = await context.newPage(); page.on('pageerror', error => errors.push(error.message));
    page.on('dialog', dialog => dialog.accept());
    let loseCreate = i === 0; const requests = []; let reads = 0;
    page.on('request', request => { if (/\/api\/classes\/\d{6}$/.test(request.url()) && request.method() === 'GET') reads++; });
    await page.route('**/api/classes', async route => {
      if (route.request().method() !== 'POST') return route.continue();
      requests.push(route.request().postDataJSON());
      if (loseCreate) { loseCreate = false; await route.fetch(); await route.abort(); }
      else await route.continue();
    });
    await page.goto(base + '/#solo');
    if (i > 0) {
      await page.getByRole('button', { name: '설정', exact: true }).click();
      await page.locator('#text-size').fill('125');
      if (i === 2) await page.locator('#reading-background').selectOption('contrast');
      await page.keyboard.press('Escape');
    }
    const entry = page.getByRole('button', { name: '교사 공간', exact: true });
    await entry.click(); const panel = page.locator('#teacher-dialog');
    assert(await panel.isVisible());
    const frame = await panel.boundingBox();
    assert(frame.x >= 8 && frame.y >= 8 && frame.x + frame.width <= width - 8 && frame.y + frame.height <= height - 8, 'teacher modal keeps the underlying page visible around its frame');
    assert.equal(context.pages().length, 1); assert.equal(new URL(page.url()).hash, '#solo');
    assert.equal(await panel.locator('iframe').count(), 0);
    assert.equal(await panel.getByText('내 기록', { exact: true }).count(), 0);
    assert.equal(await panel.locator('a[href*="guide"]').count(), 0);
    assert.equal(await panel.getByRole('heading', {name:'진행하던 수업 이어받기'}).count(), 1);
    assert.equal(await panel.locator('select[name=episode] option').count(), 5);
    const work = Object.keys(ensembleWorks)[i];
    await panel.locator('select[name=episode]').selectOption(work);
    await panel.locator('input[name=groups]').fill('1');
    await page.keyboard.press('Escape'); assert(await entry.evaluate(e => e === document.activeElement));
    await entry.click(); assert.equal(await panel.locator('select[name=episode]').inputValue(), work);
    await page.screenshot({ path: `${out}/welcome-${width}.png` });
    await panel.locator('#create button').click();
    if (i === 0) {
      await panel.locator('[data-do=teacher-retry]').waitFor();
      assert.equal(Object.keys(store.classrooms).length, 1);
      await panel.locator('[data-do=teacher-retry]').click();
      await panel.locator('.code').waitFor();
      assert.equal(requests.length, 2); assert.equal(requests[0].requestId, requests[1].requestId);
      assert.equal(Object.keys(store.classrooms).length, 1);
    }
    await panel.locator('.code').waitFor(); const code = await panel.locator('.code').innerText();
    assert.equal(await panel.locator('.teacher-session h1').innerText(), ensembleWorks[work].title);
    assert.equal(await panel.locator('.teacher-group').count(), 1);
    assert.deepEqual(await panel.locator('.teacher-section-nav button').allTextContents(), ['수업 전','수업 중','수업 후']);
    await panel.locator('[data-teacher-section=teacher-before]').click();
    assert.equal(await page.evaluate(() => document.activeElement.id), 'teacher-before');
    assert(await panel.locator('.teacher-invite').isVisible());
    await panel.locator('[data-teacher-section=teacher-during]').focus(); await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'teacher-during');
    const heading = await panel.locator('#teacher-during').boundingBox(), nav = await panel.locator('.teacher-section-nav').boundingBox();
    assert(heading.y >= nav.y + nav.height - 1, JSON.stringify({message:'sticky stage navigation does not cover heading',width,height,heading,nav,scroll:await panel.evaluate(e=>({root:e.scrollTop,inner:e.querySelector('.teacher-workspace').scrollTop,body:scrollY}))}));
    await panel.locator('#teacher-live-writing').click();
    assert.equal(await page.evaluate(() => document.activeElement.id), 'teacher-writing');
    await panel.locator('[data-teacher-section=teacher-after]').focus(); await page.keyboard.press('Space');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'teacher-after');
    assert.equal(new URL(page.url()).hash, '#solo');
    assert(await panel.locator('.teacher-return').isVisible());
    await panel.locator('#teacher-retention summary').click();
    assert(await panel.locator('#teacher-retention').evaluate(e => e.open));
    assert.equal(await panel.locator('.teacher-phase').last().getByText('교사 복구 열쇠', {exact:true}).count(), 0);
    await panel.locator('.teacher-workspace').evaluate(e => e.scrollTop=0);
    await page.screenshot({ path: `${out}/class-${width}.png`, fullPage: true });
    const overflow = await panel.evaluate(e => ({ width: e.scrollWidth - e.clientWidth, right: e.getBoundingClientRect().right, bottom: e.getBoundingClientRect().bottom }));
    assert(overflow.width <= 1 && overflow.right <= width + 1 && overflow.bottom <= height + 1);
    await panel.locator('.teacher-return').click(); const stoppedAt = reads;
    await page.waitForTimeout(1800); assert.equal(reads, stoppedAt, 'closed dashboard stops polling');
    assert(await entry.evaluate(e => e === document.activeElement));
    assert.equal(new URL(page.url()).hash, '#solo');
    await page.reload(); await page.getByRole('button', { name: '교사 공간', exact: true }).click();
    await panel.locator('.code').waitFor(); assert.equal(await panel.locator('.code').innerText(), code);
    checks.push({ width, height, work, sameTab: true, teacherOnly: true, sectionNavigation: true, lifecycleSections: true, keyboardStageNavigation: true, liveWritingShortcut: true, nativeDialog: true, resumeAfterReload: true, closeStopsPolling: true, lostCreateResponse: i === 0 });
    await context.close();
  }
  const routes = ['#tokki-experience', ...Object.keys(ensembleWorks).filter(id => id !== 'palace-draft-v4').map(id => `#character-experience:${id}`)];
  for (const hash of routes) for (const [width,height] of [[1024,768],[768,1024],[390,844]]) {
    const page = await browser.newPage({ viewport:{width,height}, reducedMotion:'reduce' });
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(base + '/' + hash);
    await page.locator('#experience:not([hidden])').waitFor();
    const content = await page.locator('#experience').innerText();
    const entry = page.getByRole('button', {name:'교사 공간',exact:true});
    assert(await entry.isVisible());
    await entry.click(); await page.locator('#teacher-dialog').waitFor();
    await page.locator('.teacher-return').click();
    assert.equal(new URL(page.url()).hash, hash);
    assert.equal(await page.locator('#experience').innerText(), content);
    assert(await entry.evaluate(e => e === document.activeElement));
    assert(await page.locator('#experience').evaluate(e => e.scrollWidth <= e.clientWidth + 1));
    if (width === 1024) await page.screenshot({path:`${out}/return-${hash.slice(1).replace(':','-')}.png`});
    checks.push({hash,width,height,studentStatePreserved:true,teacherAccessible:true});
    await page.context().close();
  }
  assert.deepEqual(errors, []);
} finally {
  await writeFile(`${out}/results.json`, JSON.stringify({ checks, errors, scope: 'Chrome viewport emulation; no physical devices or student observation' }, null, 2));
  await browser.close(); server.closeAllConnections(); await new Promise(resolve => server.close(resolve));
}
console.log(JSON.stringify({ passed: true, checks: checks.length }));
