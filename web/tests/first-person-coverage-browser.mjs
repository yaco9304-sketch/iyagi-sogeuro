// Real button journeys for the first-person coverage work. Chrome emulation only, not a Pad, Safari or pupils.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { experienceStorageKey } from '../dist/experience-records.js';
import { openSoloBook } from './book-selection-journey.mjs';

const out = process.env.IYAGI_QA_OUTPUT; assert(out, 'IYAGI_QA_OUTPUT must identify the evidence folder'); await mkdir(out, { recursive: true });
const server = createServer({ store: new RoomStore() });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const proof = { scope: 'Real solo buttons in headless Chrome emulation, port 0 with an in-memory room store. Not a Pad, Safari or pupils.', journeys: [], layout: [], errors: [] };
const tablet = { width: 1180, height: 820 };
const sizes = [tablet, { width: 820, height: 1180 }, { width: 1366, height: 768 }];

async function newPage(viewport = tablet) {
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.on('pageerror', error => proof.errors.push(error.message));
  page.on('dialog', dialog => dialog.dismiss());
  return page;
}
const character = (page, action) => page.locator(`[data-character="${action}"]`).click();
const shot = async (page, name) => { await page.evaluate(() => document.fonts.ready); await page.locator('#experience img').evaluateAll(images => Promise.all(images.map(img => img.decode().catch(() => {})))); await page.screenshot({ path: join(out, `${name}.png`) }); };
const stage = page => page.locator('.palace-performance .palace-stage-backdrop').evaluate(async img => { await img.decode().catch(() => {}); return { src: img.getAttribute('src'), loaded: img.complete && img.naturalWidth > 0 }; });
const records = page => page.evaluate(key => JSON.parse(localStorage.getItem(key)).records, experienceStorageKey);

async function startSolo(page, episode, role) {
  await page.goto(origin); await page.locator('[data-mode="solo"]').click();
  await openSoloBook(page, episode);
  await page.locator(`[name="role"][value="${role}"]`).check();
  await page.locator('[data-action="start-solo"]').click();
  await page.waitForFunction(() => location.hash !== '#solo');
  assert.match(await page.evaluate(() => location.hash), new RegExp(`^#character-experience:${episode}(/${role})?$`));
  await page.locator('[data-character-page="opening"]').waitFor(); // the selected character opens, not the observer scene
}
async function say(page, choice) {
  await page.locator(`[name="character-action"][value="${choice}"]`).check();
  await character(page, 'commit');
}
// Reads the whole first passage, then the extra one, comes back from a reread and ends the activity.
async function readAndFinish(page, name, reflection, extraTitle) {
  await character(page, 'original');
  await page.locator('[data-character-page="original"]').waitFor();
  await shot(page, `${name}-reading`);
  while (await page.locator('[data-character-page="original"]').count()) await character(page, 'next');
  await page.locator('[data-character-page="finish"]').waitFor();
  await shot(page, `${name}-comparison`);
  await page.fill('#character-reflection', reflection);
  await page.locator('.character-extra-readings > summary').click();
  await page.locator('[data-topic="1"]').click();
  assert.match(await page.locator('.palace-reflection').innerText(), new RegExp(extraTitle));
  await page.locator('[data-topic="0"]').click();
  assert.equal(await page.inputValue('#character-reflection'), reflection, 'the writing stays when moving between passages');
  await character(page, 'reread');
  await page.locator('[data-character-page="original"]').waitFor();
  while (!await page.locator('[data-character="return"]').count()) await character(page, 'next');
  await character(page, 'return');
  await page.locator('[data-character-page="finish"]').waitFor();
  assert.equal(await page.inputValue('#character-reflection'), reflection, 'the writing stays after a reread');
  await page.locator('[data-record-action="finish-activity"]').click();
  await page.locator('[data-character-page="done"]').waitFor();
  await shot(page, `${name}-done`);
  return page.evaluate(key => JSON.parse(localStorage.getItem(key)).records, experienceStorageKey);
}

async function newRoleJourney({ role, art, first, firstReply, second, secondReply, endTitle, readingPrompt, extraTitle }) {
  const page = await newPage();
  await startSolo(page, 'palace-draft-v4', role);
  await shot(page, `${role}-opening`);
  await character(page, 'begin');
  assert.deepEqual(await stage(page), { src: art, loaded: true });
  await shot(page, `${role}-first-scene`);
  await say(page, first);
  assert.match(await page.locator('.palace-dialogue').innerText(), firstReply);
  await page.locator('[data-character="commit"]').waitFor();
  // A reload brings the saved attempt back through the resume prompt, with the same digest.
  await page.reload();
  await page.locator('[data-record-action="resume"]').click();
  assert.match(await page.locator('.palace-dialogue').innerText(), firstReply, 'the reply survives a reload');
  assert.deepEqual(await stage(page), { src: art, loaded: true });
  const saved = (await records(page)).find(record => record.role === role);
  assert.match(saved.script, /-perspective-v1#[0-9a-f]{8}$/);
  await say(page, second);
  assert.match(await page.locator('.palace-dialogue').innerText(), secondReply);
  assert.match(await page.locator('#chapter-title').innerText(), endTitle);
  assert.equal(await page.locator('[data-character="original"]').innerText(), readingPrompt);
  await shot(page, `${role}-ending`);
  const all = await readAndFinish(page, role, `${role} 자리에서 내가 쓴 생각`, extraTitle);
  assert.ok(all.some(record => record.role === role && record.status === 'finished'), 'the finished record is stored');
  proof.journeys.push({ role, art, script: saved.script, first, second, finished: true });
  await page.context().close();
}

try {
  await newRoleJourney({ role: 'turtle', art: 'assets/scenes/turtle-court-pov-v1.webp', first: 't-refute', firstReply: /증거가 분명합니다/, second: 't-go', secondReply: /믿기 어렵다더니/, endTitle: /길을 나선다/, readingPrompt: '작품에서는 어떻게 했을까?', extraTitle: '목이 두 동강' });
  await newRoleJourney({ role: 'minister', art: 'assets/scenes/minister-court-pov-v1.webp', first: 'm-cause', firstReply: /온갖 약이/, second: 'm-wait', secondReply: /까닭을 따지는/, endTitle: /정하지 못한/, readingPrompt: '왕 앞의 원작 대목 읽기', extraTitle: '둔한 신하들' });

  // Gildong walks from the courtyard to his mother's room: the picture must change with the place and stay there.
  const gildong = await newPage();
  await startSolo(gildong, 'honggildong-v3', 'gildong');
  await character(gildong, 'begin');
  assert.equal((await stage(gildong)).src, 'assets/scenes/gildong-father-pov-v1.webp');
  await shot(gildong, 'gildong-courtyard');
  await say(gildong, 'g-chance');
  await say(gildong, 'g-mother');
  assert.match(await gildong.locator('.palace-dialogue').innerText(), /이 밤에 어찌 왔느냐/);
  // What happens between my words and the reply is read at the situation's size, before the reply.
  assert.equal(await gildong.locator('.palace-dialogue .character-transition').count(), 0);
  const moved = gildong.locator('.character-scene-context .character-transition');
  assert.match(await moved.innerText(), /어머니 방으로 간다/);
  assert.equal(await moved.evaluate(el => getComputedStyle(el).fontSize), '20px');
  assert.equal(await gildong.locator('.character-scene-context > *').evaluateAll(items => items.map(item => item.className.includes('palace-my-line') ? 'mine' : item.className.includes('character-transition') ? 'moved' : 'scene').join()), 'mine,moved,scene');
  assert.deepEqual(await stage(gildong), { src: 'assets/scenes/gildong-mother-pov-v1.webp', loaded: true });
  await shot(gildong, 'gildong-mother-room');
  await say(gildong, 'g-outside');
  assert.equal((await stage(gildong)).src, 'assets/scenes/gildong-mother-pov-v1.webp', 'the ending in her room stays in her room');
  await shot(gildong, 'gildong-mother-ending');
  await readAndFinish(gildong, 'gildong', '어머니 방에서 든 생각', '아버지 대목');
  proof.journeys.push({ role: 'gildong', courtyard: 'gildong-father-pov-v1', motherRoom: 'gildong-mother-pov-v1', finished: true });
  await gildong.context().close();

  // The blind mother gets the voice and the touch; no image, and not a black screen.
  const mother = await newPage();
  await startSolo(mother, 'everlasting-shirt-v1', 'shirt-mother');
  assert.equal(await mother.locator('[data-role-senses]').count(), 1, 'the opening shows the senses note');
  await character(mother, 'begin');
  assert.equal(await mother.locator('#experience .palace-performance img').count(), 0, 'no picture is offered as her view');
  const senses = await mother.locator('[data-role-senses]').innerText();
  assert.match(senses, /목소리/); assert.match(senses, /손끝/);
  const background = await mother.locator('[data-role-senses]').evaluate(el => getComputedStyle(el).backgroundColor);
  assert.notEqual(background, 'rgb(0, 0, 0)');
  await shot(mother, 'shirt-mother-play');
  await say(mother, 'sm-clothes'); await say(mother, 'sm-layer');
  await shot(mother, 'shirt-mother-ending');
  proof.journeys.push({ role: 'shirt-mother', images: 0, senses, finished: false });
  await mother.context().close();

  for (const [episode, role, src, label] of [['emperor-clothes-v1', 'emperor-parent', 'assets/scenes/parent-child-pov-v1.webp', 'parent'], ['honggildong-v3', 'brother', 'assets/scenes/brother-gildong-pov-v2.webp', 'brother'], ['happy-prince-v1', 'prince-statue', 'assets/scenes/prince-swallow-pov-v1.webp', 'prince']]) {
    const page = await newPage();
    await startSolo(page, episode, role);
    await character(page, 'begin');
    assert.deepEqual(await stage(page), { src, loaded: true }, role);
    await shot(page, `${label}-first-scene`);
    proof.journeys.push({ role, art: src, opening: true });
    await page.context().close();
  }

  // Older art for the other roles must still arrive through the same path.
  for (const [episode, role, src] of [['honggildong-v3', 'father', 'assets/scenes/father-gildong-pov-v1.webp'], ['palace-draft-v4', 'king', 'assets/scenes/king-rabbit-pov-v1.webp'], ['everlasting-shirt-v1', 'shirt-teacher', 'assets/scenes/teacher-changnam-pov-v1.webp']]) {
    const page = await newPage();
    await startSolo(page, episode, role);
    await character(page, 'begin');
    assert.equal((await stage(page)).src, src, role);
    proof.journeys.push({ role, art: src, regression: true });
    await page.context().close();
  }

  for (const viewport of sizes) for (const [episode, role] of [['palace-draft-v4', 'turtle'], ['palace-draft-v4', 'minister'], ['honggildong-v3', 'gildong'], ['everlasting-shirt-v1', 'shirt-mother'], ['emperor-clothes-v1', 'emperor-parent']]) {
    const page = await newPage(viewport);
    await startSolo(page, episode, role);
    await character(page, 'begin');
    const metrics = await page.evaluate(() => {
      const figure = document.querySelector('.palace-performance figure').getBoundingClientRect(), commit = document.querySelector('[data-character="commit"]').getBoundingClientRect();
      return { scrollWidth: document.documentElement.scrollWidth, width: innerWidth, figureFits: figure.left >= 0 && figure.right <= innerWidth, commitTop: Math.round(commit.top), height: innerHeight, documentHeight: document.documentElement.scrollHeight };
    });
    assert.ok(metrics.scrollWidth <= metrics.width, `${role} ${viewport.width}: horizontal overflow`);
    assert.ok(metrics.figureFits, `${role} ${viewport.width}: figure`);
    proof.layout.push({ role, viewport, ...metrics });
    await shot(page, `layout-${role}-${viewport.width}x${viewport.height}`);
    await page.context().close();
  }
  // The longest replies on portrait and landscape tablets: the next action stays inside the reading panel.
  for (const [viewport, episode, role, path] of [[{ width: 820, height: 1180 }, 'happy-prince-v1', 'prince-statue', ['p-ruby', 'p-night']], [{ width: 768, height: 1024 }, 'happy-prince-v1', 'prince-statue', ['p-ruby', 'p-night']], [{ width: 1024, height: 768 }, 'happy-prince-v1', 'prince-swallow', ['sw-cold']]]) {
    const longReply = await newPage(viewport);
    await startSolo(longReply, episode, role);
    await character(longReply, 'begin');
    for (const id of path) await say(longReply, id);
    const fit = await longReply.evaluate(() => { const pane = document.querySelector('#experience'), button = document.querySelector('[data-character="commit"], [data-character="original"]').getBoundingClientRect(); return { clipped: button.bottom - pane.getBoundingClientRect().bottom }; });
    assert.ok(fit.clipped <= 0, `${role} ${viewport.width}: ${JSON.stringify(fit)}`);
    proof.layout.push({ role: `${role}-long-reply`, viewport, ...fit });
    await longReply.context().close();
  }
  assert.deepEqual(proof.errors, []);
  proof.result = 'pass';
} catch (error) {
  proof.result = 'fail'; proof.failure = error.stack; process.exitCode = 1;
  console.error(error);
} finally {
  await writeFile(join(out, 'evidence.json'), JSON.stringify(proof, null, 2));
  await browser.close(); server.closeAllConnections(); await new Promise(resolve => server.close(resolve));
}
console.log(`First-person journeys: ${proof.journeys.length}, layout samples: ${proof.layout.length}, result: ${proof.result}.`);
