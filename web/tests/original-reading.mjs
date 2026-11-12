// Explicit old-edition saved-attempt fixtures protect the original radio flow; current end-to-end reading is own-reading.mjs.
import { openSoloBook, ensureSoloBook } from './book-selection-journey.mjs';
import { readingLayout } from './reading-layout.mjs';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, join } from 'node:path';
import { tmpdir } from 'node:os';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { createAttempt, submitAction, advance } from '../dist/story-engine.js';
import { literatureFor } from '../dist/literature.js';
import { episodes, getEpisode } from '../dist/episode-registry.js';
const output = process.env.IYAGI_QA_OUTPUT ? resolve(process.env.IYAGI_QA_OUTPUT) : fileURLToPath(new URL('../../output/development/phase-10/reading-proof', import.meta.url));
await mkdir(output, { recursive: true });
const run = process.argv[2];
const server = run ? null : createServer({ store: new RoomStore() });
if (server) await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const port = run ? (await readFile(join(process.env.TMPDIR || tmpdir(), 'iyagi-verify', run, 'port'), 'utf8')).trim() : server.address().port;
assert(!['4173', '55885'].includes(String(port)));
const origin = `http://127.0.0.1:${port}`;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const errors = [], layouts = [];
const click = (page, action) => page.locator(`[data-action="${action}"]`).click();
async function measure(page, name) {
 await page.evaluate(async () => { window.scrollTo(0, 0); await document.fonts.ready; await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))); });
 const geometry = await readingLayout(page, { maxScroll: 'half-page' });
 layouts.push({name,...geometry});
 await page.screenshot({path:`${output}/${name}.png`,fullPage:true});
}
try {
 for (const id of ['palace-draft-v3','honggildong-v2']) {
  const ep = getEpisode(id), literature = literatureFor(id);
  for (const [width,height] of [[360,740],[390,844],[1366,768]]) {
   const context = await browser.newContext({viewport:{width,height},reducedMotion:'reduce',acceptDownloads:true});
   const page = await context.newPage(); page.on('pageerror',error=>errors.push(error.message));
   await page.goto(`${origin}/#solo`); await openSoloBook(page, episodes.find(item => item.title === ep.title).id);
   await page.locator('[data-dialog="tools-dialog"]').click();
   await page.getByText('원작과 출처',{exact:true}).click();
   assert((await page.locator('#tool-source').innerText()).includes(literature.passages[0].reading));
   await page.keyboard.press('Escape');
   let attempt={...createAttempt('solo',ep.roles[0].id,null,episodes.find(item => item.title === ep.title).id),episode:id};
   for(const scene of ep.scenes) attempt=advance(submitAction(attempt,scene.choices[0].id));
   attempt.memo='내보내기 개인 메모';
   await page.evaluate(attempt=>localStorage.setItem('iyagi-attempts-v1',JSON.stringify({version:1,activeId:attempt.id,attempts:[attempt]})),attempt);
   await page.goto(`${origin}/#story`); await page.reload();
   await click(page,'open-original');
   for (let index=0;index<literature.passages.length;index++) {
    const passage=literature.passages[index];
    assert.equal(await page.locator('.source-text').innerText(),passage.reading);
    if (id === 'honggildong-v2') assert(!(await page.locator('#experience').innerText()).includes(passage.quote));
    await measure(page,`${id}-${width}-passage-${index}`);
    assert.equal(await page.locator('[data-action="toggle-original"]').count(), 0);
    await click(page,'interpret');
    assert.equal(await page.locator('.interpretation-passage .source-text').innerText(), passage.reading);
    assert.equal(await page.locator('.interpretation-passage h2').innerText(), '원작 · 현대어로 옮김');
    assert.equal(await page.locator('.interpretation-passage').getAttribute('aria-label'), null);
    const tapHeights = await page.locator('.interpretation-picker .choice-card, .chapter-actions .story-button').evaluateAll(elements => elements.map(element => element.getBoundingClientRect().height));
    assert(tapHeights.every(height => height >= 48), `interpretation touch target below 48px: ${tapHeights}`);
    assert.equal(await page.locator('#chapter-title').innerText(), passage.question);
    assert.deepEqual(await page.locator('[name="interpretation"]').locator('..').locator('span').allTextContents(), passage.interpretations);
    await measure(page,`${id}-${width}-interpretation-${index}`);
    await click(page,'open-original');
    if(index<literature.passages.length-1) { await page.locator('[data-action="next-source"]').focus(); await page.keyboard.press('Enter'); }
   }
   await page.evaluate(()=>document.documentElement.style.setProperty('--read-scale',2));
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await page.evaluate(()=>document.documentElement.style.setProperty('--read-scale',1));
   await click(page,'interpret');
   assert(await page.locator('[data-action="finish"]').isDisabled());
   await page.locator('[name="interpretation"]').nth(1).check();
   await measure(page,`${id}-${width}-interpretation`);
   await click(page,'think');await page.fill('#reflection','내가 쓴 생각 <b>그대로</b>');
   await page.reload();await click(page,'open-original');
   await click(page,'next-source');await click(page,'next-source');await click(page,'interpret');
   assert(await page.locator('[name="interpretation"]').nth(1).isChecked());
   await click(page,'finish');await click(page,'read-record');
   await page.locator('.reading-record > summary').click();
   assert((await page.locator('.reading-record').innerText()).includes(literature.passages[2].reading));
   assert((await page.locator('[data-action="download-record"]').innerText()).includes('메모 포함'));
   const downloaded=page.waitForEvent('download');await click(page,'download-record');
   const download=await downloaded;const text=await readFile(await download.path(),'utf8');
   for(const expected of [literature.source.url,literature.passages[2].reading,'내가 쓴 생각 <b>그대로</b>','내보내기 개인 메모'])assert(text.includes(expected),expected);
   if (id === 'honggildong-v2') assert(!text.includes(literature.passages[2].quote));
   assert(!await page.locator('#experience b').count());
   await context.close();
  }
 }
 const legacyContext=await browser.newContext(); const legacy=await legacyContext.newPage();
 await legacy.goto(origin);
 const old={...createAttempt('solo','rabbit'),episode:'palace-draft-v1',actions:['ask','check','listen'],stage:'compare'};
 await legacy.evaluate(attempt=>localStorage.setItem('iyagi-attempts-v1',JSON.stringify({version:1,activeId:attempt.id,attempts:[attempt]})),old);
 await legacy.goto(`${origin}/#story`);await legacy.reload();
 assert((await legacy.locator('#experience').innerText()).includes('연결한 원문이 없어요'));
 assert.equal(await legacy.locator('[data-action="open-original"]').count(),0);
 await click(legacy,'finish');await legacyContext.close();
 assert.deepEqual(errors,[]);
 const scrolling=layouts.filter(item=>item.verticalOverflow>2);
 await writeFile(`${output}/results.json`,JSON.stringify({passed:true,errors,layouts,scrolling,checks:['two works modern Korean only; archival originals retained in evidence','source access before experience','all passages and paging','interpretation persistence and reload','download source student thought and private memo','archived episode has no false original comparison']},null,2));
 console.log(`Original reading checks passed; ${scrolling.length} default layouts use bounded reading-pane scrolling.`);
} finally {await browser.close();if(server)await new Promise(resolve=>server.close(resolve));}
