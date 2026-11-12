import { selectSoloRole } from './book-selection-journey.mjs';
import { openSoloBook, ensureSoloBook } from './book-selection-journey.mjs';
import { readingLayout } from './reading-layout.mjs';
import { chooseInterpretation, showThought } from './reading-steps.mjs';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, sep } from 'node:path';
const server = createServer({ store: new RoomStore() });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = process.env.IYAGI_PREVIEW_URL || `http://127.0.0.1:${server.address().port}`;
const output = process.env.IYAGI_QA_OUTPUT ? resolve(process.env.IYAGI_QA_OUTPUT) + sep : fileURLToPath(new URL('../../output/development/latest-ui/', import.meta.url));
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' });
const errors = [], results = [], layouts = [];
page.on('pageerror', error => errors.push(error.message));
const click = async action => { await page.locator(`[data-action="${action}"]`).click(); };
const library = () => page.evaluate(() => JSON.parse(localStorage.getItem('iyagi-attempts-v1')));
async function shot(name) {
  await page.evaluate(async () => { window.scrollTo(0, 0); await document.fonts.ready; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); });
  await page.screenshot({ path: `${output}${name}.png`, fullPage: true });
}
async function fits(name, primary) {
  let geometry;
  try { geometry = await readingLayout(page, { maxScroll: name.startsWith('scene') || name.startsWith('response') ? 64 : 0, action: primary }); }
  catch (error) { await shot(`failure-${name.replace('#','')}`); error.message=`${name}: ${error.message}`; throw error; }
  layouts.push({ name, ...geometry });
}
async function complete(role) {
  await page.goto(`${origin}/#solo`); await ensureSoloBook(page);
  await selectSoloRole(page,role);
  await click('start-solo');
  await page.locator('.scene-reading').waitFor();
  for (let i = 0; i < 4; i++) {
    if (await page.locator('[name="choice"]').count()) {
      assert(await page.locator('[data-action="confirm"]').isDisabled());
      await page.locator('[name="choice"]').first().check();
      await click('confirm');
    } else await click('program');
    await click('next');
  }
  await page.locator('.event-page').waitFor();
  await chooseInterpretation(page);
}
// Existing saved rabbit activities retain their original engine after new entry moves to the immersive experience.
async function restoreSavedRabbit() {
  await page.evaluate(async () => {
    const { createAttempt } = await import('/story-engine.js');
    const key = 'iyagi-attempts-v1';
    const saved = JSON.parse(localStorage.getItem(key)) || { version: 1, attempts: [] };
    const attempt = createAttempt('solo', 'rabbit', null, 'palace-draft-v4');
    saved.attempts.push(attempt); saved.activeId = attempt.id;
    localStorage.setItem(key, JSON.stringify(saved));
  });
  await page.goto(`${origin}/#story`); await page.reload();
}
try {
  await page.goto(`${origin}/#solo`); await ensureSoloBook(page);
  await page.locator('.role-picker').waitFor();
  await fits('preparation-desktop', '[data-action="start-solo"]');
  await shot('preparation-desktop');
  await selectSoloRole(page,'rabbit');
  await restoreSavedRabbit();
  await page.locator('[name="choice"]').first().check();
  await page.locator('[name="choice"]').nth(1).check();
  await page.locator('[data-dialog="settings-dialog"]').click();
  await page.selectOption('#line-spacing', 'wide');
  await page.keyboard.press('Escape');
  assert(await page.locator('[name="choice"]').nth(1).isChecked());
  await page.locator('[data-dialog="settings-dialog"]').click();
  await page.selectOption('#line-spacing', 'comfortable');
  await page.keyboard.press('Escape');
  await fits('scene-desktop', '[data-action="confirm"]');
  await shot('scene-desktop');
  await page.locator('[data-dialog="tools-dialog"]').click();
  await page.getByText('내 메모', { exact: true }).click();
  await page.fill('#private-memo', '<img src=x onerror=bad()> 개인 메모');
  await page.keyboard.press('Escape');
  await click('confirm');
  await page.reload();
  assert.equal((await library()).attempts[0].actions[0], 'ask');
  await click('next');
  for (let i = 0; i < 3; i++) { await click('program'); await click('next'); }
  await fits('comparison-desktop', '[data-action="open-original"]');
  await shot('comparison-desktop');
  await chooseInterpretation(page);
  await showThought(page);
  await page.fill('#reflection', '누가 전했는지 궁금했다. <script>bad()</script>');
  await click('finish');
  await fits('finish-desktop', '[data-action="retry"]');
  await click('retry');
  await complete('turtle');
  await click('finish');
  await click('retry');
  assert(await page.locator('[name="role"][value="rabbit"]').isChecked(), 'retry defaults to a different role');
  assert(!(await page.locator('[name="role"][value="turtle"]').isChecked()));
  await selectSoloRole(page,'turtle');
  assert(await page.locator('[name="role"][value="turtle"]').isChecked(), 'the previous role remains available');
  await complete('king');
  await click('finish');
  await click('retry'); // The fourth role is retained in this legacy activity's retry flow.
  await complete('minister');await click('finish');
  assert.equal((await library()).attempts.length, 4);
  await click('read-record');
  await page.locator('.event-page').waitFor();
  const first = await page.locator('.event-page').textContent();
  await click('next-event');
  assert(await page.locator('[data-action="next-event"]').evaluate(element => element === document.activeElement));
  assert.notEqual(await page.locator('.event-page').textContent(), first);
  await page.locator('[data-dialog="tools-dialog"]').click();
  assert(await page.locator('#private-memo').isDisabled());
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#experience img').count(), 0);
  results.push('four roles, selection change, panel return, reload, private notes, archived attempts, paged records, escaped input');
  await page.goto(`${origin}/#lobby`); // Explicit retained preview fixture route; new group entry no longer offers preview.
  await page.locator('.lobby-list').waitFor();
  await fits('lobby-desktop', '[data-action="ready"]');
  await click('ready'); await click('start-preview');
  for (let i = 0; i < 4; i++) { await page.locator('[name="choice"]').first().check(); await click('confirm'); await click('next'); }
  await chooseInterpretation(page);
  await click('finish');
  results.push('single-device preview ready state and four turns');
  for (const [width, height] of [[1024,768], [768,1024], [390,844], [360,740]]) {
    await page.setViewportSize({width,height});
    for (const hash of ['#solo','#group','#lobby','#records']) {
      await page.goto(`${origin}/${hash}`);
      if (hash === '#solo') await ensureSoloBook(page);
      await page.locator('#chapter-title').waitFor();
      const action = hash === '#solo' ? 'start-solo' : hash === '#group' ? 'entry-create' : hash === '#lobby' ? 'ready' : 'solo';
      await fits(`${hash}-${width}`, `[data-action="${action}"]`);
      if (width === 390) await shot(`${hash.slice(1)}-mobile`);
    }
    await page.goto(`${origin}/#solo`); await ensureSoloBook(page); await restoreSavedRabbit();
    await page.locator('.scene-reading').waitFor();
    await fits(`scene-${width}`, '[data-action="confirm"]');
    if (width === 390) await shot('scene-mobile');
    for (let i=0;i<4;i++) {
      if (await page.locator('[name="choice"]').count()) { await page.locator('[name="choice"]').first().check(); await click('confirm'); }
      else await click('program');
      await fits(`response-${width}-${i}`, '[data-action="next"]');
      await click('next');
    }
    await fits(`compare-${width}`, '[data-action="open-original"]');
    if (width === 390) await shot('comparison-mobile');
    await page.locator('[data-dialog="settings-dialog"]').click();
    if (width === 390) await page.screenshot({path:`${output}settings-mobile.png`});
    await page.keyboard.press('Escape');
    await chooseInterpretation(page);
    for (const scale of [1.25,2]) {
      await page.evaluate(scale => document.documentElement.style.setProperty('--read-scale', scale), scale);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      assert(await page.locator('[data-action="finish"]').isVisible());
    }
    await page.evaluate(() => document.documentElement.style.setProperty('--read-scale', 1));
  }
  results.push('reading-pane bounds and reachable actions checked at 1366x768, 1024x768, 768x1024, 390x844, 360x740; enlarged text can scroll without horizontal clipping');
  const recover = await browser.newPage();
  const valid = (await library()).attempts[0];
  const mixed = JSON.stringify({version:1,activeId:valid.id,attempts:[valid,{...valid,id:'bad',actions:['wrong']}]});
  await recover.goto(origin);
  await recover.evaluate(raw=>localStorage.setItem('iyagi-attempts-v1',raw),mixed);
  await recover.goto(`${origin}/#solo`); await recover.reload(); await openSoloBook(recover);
  await selectSoloRole(recover,'turtle');
  await recover.locator('[data-action="start-solo"]').click();
  const recovered = await recover.evaluate(()=>JSON.parse(localStorage.getItem('iyagi-attempts-v1')));
  assert.equal(recovered.attempts.length,2);
  assert.equal(recovered.attempts[0].memo,valid.memo);
  assert(await recover.evaluate(raw=>Object.keys(localStorage).some(k=>k.includes('-recovery-')&&localStorage.getItem(k)===raw),mixed));
  await recover.close();
  const blocked = await browser.newPage();
  await blocked.addInitScript(()=>{Storage.prototype.setItem=()=>{throw Error('blocked');};});
  await blocked.goto(`${origin}/#solo`); await openSoloBook(blocked);
  await selectSoloRole(blocked,'turtle');
  await blocked.locator('[data-action="start-solo"]').click();
  await blocked.locator('.character-work').waitFor();
  for (let i = 0; i < 8 && !await blocked.locator('[name="character-action"]:visible').count(); i++) {
    await blocked.locator('[data-conversation="next"]:visible, [data-character="begin"]:visible').first().click();
  }
  await blocked.locator('[name="character-action"]').first().check();
  await blocked.locator('.experience-save-status').waitFor();
  assert((await blocked.locator('.experience-save-status').textContent()).includes('보관하지 못했어요'));
  assert(await blocked.locator('.experience-save-status').evaluate(element => { const box = element.getBoundingClientRect(); return box.top >= 0 && box.bottom <= innerHeight; }));
  await blocked.close();
  results.push('normal records recovered from mixed damaged data; storage failure shown');
  assert.deepEqual(errors,[]);
  await writeFile(`${output}results.json`,JSON.stringify({passed:true,results,layouts,errors},null,2));
  console.log(results.join('\n'));
} finally {await browser.close(); await new Promise(resolve => server.close(resolve));}
