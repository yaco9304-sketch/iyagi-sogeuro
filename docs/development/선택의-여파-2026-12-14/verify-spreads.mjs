// Reopen one valid position per work, role and decision from compare.mjs.
// No production room, user profile or real pupil responses are used.
import assert from 'node:assert/strict';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { createServer } from '../../../web/server.js';
import { RoomStore } from '../../../web/server/room-store.js';
import { createEnsembleWorld, ensembleStep, validEnsembleWorld } from '../../../web/dist/ensemble-engine.js';
import { soloDialogueSpeech } from '../../../web/dist/ensemble-content-v13.js';
import { echoEdition } from '../../../web/dist/ensemble-picture-editions.js';

const { chromium, webkit } = createRequire(new URL('../../../web/package.json',import.meta.url))('playwright-core');
const webKit = process.env.IYAGI_TEST_BROWSER === 'webkit';
const sizes = [[844,390], [1024,768], [1366,768]];
if (process.env.IYAGI_SMALL_LANDSCAPE) sizes.push([667,375]);
const output = process.env.IYAGI_QA_OUTPUT;
const input = process.argv[2];
assert(input, 'Pass the JSON output of compare.mjs for ' + echoEdition);
const books = JSON.parse(await readFile(input,'utf8'));
const cases = books.flatMap(book => book.cases);
assert.equal(books.length, 5);
assert.equal(new Set(cases.map(c => [c.episode,c.seat,c.node].join('/'))).size, 149);
assert.equal(cases.length, 149);
if (output) await mkdir(output, { recursive:true });
const server = createServer({ store:new RoomStore() });
const browser = webKit ? await webkit.launch() : await chromium.launch(
  process.env.CHROME_PATH ? { executablePath:process.env.CHROME_PATH } : { channel:'chrome' });
const results = [], issues = [];
await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
const base = 'http://127.0.0.1:' + server.address().port;

function measurePage() {
  const visible = selector => [...document.querySelectorAll(selector)]
    .filter(el => el.offsetHeight && !el.closest('[inert]'));
  const overflow = selector => Math.max(0, ...visible(selector).map(el => el.scrollHeight - el.clientHeight));
  const clipped = visible('.picture-spot, .scene-chapter-tools button, .scene-reading-nav button:not(:disabled)').some(el => {
    const rect = el.getBoundingClientRect();
    const hit = document.elementFromPoint(rect.x + rect.width/2, rect.y + rect.height/2);
    return !el.contains(hit);
  });
  const passage = visible('#scene-passage')[0];
  return {
    split: Boolean(passage && (passage.textContent.trim().length===1 ||
      passage.getBoundingClientRect().bottom > passage.parentElement.getBoundingClientRect().bottom + 1)),
    body:overflow('.paper-copy'), caption:overflow('.choice-moment'), reply:overflow('.dialogue-receipt'),
    h:document.body.scrollWidth - innerWidth, clipped,
    img:visible('.scene-aside img[data-scene-image]')[0]?.currentSrc.split('/assets/')[1]
  };
}

async function checkSpread({episode,seat,node,prefix}) {
  const page = await browser.newPage({ viewport:{width:844,height:390}, hasTouch:true, reducedMotion:'reduce' });
  const id = [episode,seat,node].join('-');
  page.on('pageerror',e => issues.push({ id,error:e.message }));
  page.setDefaultTimeout(8000);
  try {
    const key = 'iyagi-ensemble-solo-v1:' + episode + ':seat' + seat;
    let world = createEnsembleWorld(episode, seat ? ['peer','me'] : ['me','peer'], echoEdition);
    for (const [actor,action] of prefix) {
      world = ensembleStep(world,actor,action,soloDialogueSpeech(world,action));
    }
    assert(validEnsembleWorld(world));
    assert.equal(world.node,node);
    await page.addInitScript(({ key, world }) => localStorage.setItem(key, JSON.stringify({ id:'test',world })), { key,world });
    await page.goto(base + '/ensemble.html?solo=' + episode + '&seat=' + seat);
    await page.getByRole('button',{ name:world.revision ? '이어하기' : '인물이 되어 시작하기', exact:true }).click();
    await page.locator('.scene-aside').waitFor();
    for (const [width,height] of sizes) {
      await page.setViewportSize({ width,height });
      await page.evaluate(async () => {
        await document.fonts.ready;
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      });
      await page.waitForFunction(() => {
        const image = document.querySelector('.scene-aside img[data-scene-image]:not([hidden])');
        return image?.complete && image.naturalWidth > 0;
      });
      const metrics = await page.evaluate(measurePage);
      const row = {id,width,...metrics};
      results.push(row);
      if (Math.max(row.body,row.caption,row.reply,row.h)>1 || row.split || row.clipped || !row.img) {
        issues.push(row);
        if (output) await page.screenshot({ path:join(output,id+'-'+width+'.jpg'), quality:80 });
      }
    }
  } catch (error) {
    issues.push({ id, error:error.message.slice(0,200) });
  } finally {
    await page.close();
  }
}

try {
  const tasks = cases.values();
  async function worker() {
    for (const scenario of tasks) await checkSpread(scenario);
  }
  await Promise.all([worker(),worker(),worker()]);
  if (output) await writeFile(join(output,'ratings.json'), JSON.stringify({results,issues},null,2));
  console.log(results.length, 'scenes', issues.length, 'issues', issues.slice(0,4));
  assert.equal(issues.length,0);
  assert.equal(results.length,cases.length*sizes.length);
} finally {
  await browser.close();
  server.closeAllConnections();
  server.close();
}
