import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { characterWorks, characterWorkFor } from '../dist/character-experience-data.js';
import { getEpisode } from '../dist/episode-registry.js';
import { createAttempt } from '../dist/story-engine.js';
import { openSoloBook } from './book-selection-journey.mjs';

const out = process.env.IYAGI_QA_OUTPUT; assert(out); await mkdir(out, { recursive: true });
const server = createServer({ store: new RoomStore() });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1366, height: 900 }, reducedMotion: 'reduce' });
const errors = [], writes = [], checks = [], layouts = [];
page.on('pageerror', error => errors.push(error.message));
page.on('request', request => { if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method())) writes.push(request.url()); });
const click = id => page.locator(`[data-character="${id}"]`).click();
const paths = {
  'honggildong-v3': [['g-name', 'g-why', 'g-quiet'], ['g-hard', 'g-mother', 'g-outside']],
  'happy-prince-v1': [['p-time', 'p-night', 'p-stay'], ['p-listen', 'p-look', 'p-stop']],
  'everlasting-shirt-v1': [['s-private', 's-private-fire', 's-keep'], ['s-joke', 's-boundary']],
  'emperor-clothes-v1': [['e-praise', 'e-check', 'e-report-seen'], ['e-detail', 'e-leave', 'e-report-heard', 'e-keep']],
};
async function say(id, words) {
  await page.locator(`[name="character-action"][value="${id}"]`).check();
  if (words !== undefined) {
    await click('edit'); await page.locator('#character-authored').fill(words);
  }
  await click('commit');
}
async function finish(sequence) {
  for (const action of sequence) await say(action);
  await page.locator('[data-character-page="ending"]').waitFor();
  await click('original');
  assert.equal(await page.locator('[data-character-page="original"]').count(), 1);
  for (let n=0;n<10 && await page.locator('[data-character-page="original"]').count();n++) await click('next');
  await page.locator('#character-reflection').waitFor();
}
async function geometry(name, capture = true) {
  const value = await page.evaluate(() => {
    const pane = document.querySelector('#experience');
    const commit = document.querySelector('[data-character="commit"]');
    const box = commit?.getBoundingClientRect();
    return { width: innerWidth, height: innerHeight, horizontal: Math.max(document.documentElement.scrollWidth - innerWidth, pane.scrollWidth - pane.clientWidth), scroll: pane.scrollHeight - pane.clientHeight, commitBottom: box?.bottom };
  });
  assert(value.horizontal <= 1, `${name}: no horizontal overflow`);
  if (value.width >= 1000 && value.height >= 768 && value.commitBottom) assert(value.commitBottom <= value.height, `${name}: desktop main action fits`);
  layouts.push({ name, ...value });
  if (capture) await page.screenshot({ path: `${out}/${name}.png`, fullPage: true });
}
try {
  for (const work of characterWorks) {
    await page.goto(origin);
    await page.locator('[data-mode="solo"]').click();
    await openSoloBook(page, work.episode);
    await page.locator(`[name="role"][value="${work.role}"]`).check();
    await page.locator('[data-action="start-solo"]').click();
    await page.locator('[data-character-page="opening"]').waitFor();
    assert.equal(new URL(page.url()).hash, `#character-experience:${work.episode}`);
    const stored = await page.evaluate(() => ({ ...localStorage }));
    await click('begin');
    await page.locator('.character-stage img').evaluate(image => image.decode());
    for (const size of [{ width: 1366, height: 768 }, { width: 820, height: 1180 }, { width: 390, height: 844 }, { width: 320, height: 740 }]) {
      await page.setViewportSize(size); await geometry(`${work.episode}-play-${size.width}`);
    }
    await page.evaluate(() => { document.documentElement.style.setProperty('--read-scale', '2'); document.documentElement.dataset.contrast = 'contrast'; });
    await geometry(`${work.episode}-large-contrast`);
    await page.evaluate(() => { document.documentElement.style.removeProperty('--read-scale'); delete document.documentElement.dataset.contrast; });
    await page.setViewportSize({ width: 1366, height: 900 });
    await finish(paths[work.episode][0]);
    assert.equal(await page.locator('.character-extra-readings').evaluate(e => e.open), false);
    assert.equal(await page.locator('.palace-retry-comparison').count(), 0);
    await page.locator('#character-reflection').fill('처음 읽고 남긴 내 생각');
    await page.locator('.palace-retry > summary').click(); await click('retry');
    await finish(paths[work.episode][1]);
    const pair = page.locator('.palace-retry-comparison');
    assert.equal(await pair.evaluate(e => e.open), false);
    await pair.locator(':scope > summary').focus(); await page.keyboard.press('Enter');
    assert.equal(await pair.locator('.palace-retry-grid > section').count(), 2);
    await page.locator('#character-reflection').fill('다시 읽은 생각도 남긴다');
    await pair.locator('[data-character="reread"]').click(); await click('return');
    assert.equal(await page.locator('#character-reflection').inputValue(), '다시 읽은 생각도 남긴다');
    if (!await page.locator('.palace-reference-tools').evaluate(e => e.open)) await page.locator('.palace-reference-tools > summary').click();
  await page.locator('.palace-past > summary').click();
    assert((await page.locator('.palace-past').innerText()).includes('처음 읽고 남긴 내 생각'));
    await geometry(`${work.episode}-comparison`);
    await page.locator('.character-extra-readings > summary').click();
    await page.locator('[data-character="topic"][data-topic="2"]').click();
    assert.equal(await pair.count(), 0);
    await page.locator('[data-character="topic"][data-topic="0"]').click();
    await page.locator('.palace-retry > summary').click(); await click('retry');
    const first = paths[work.episode][0][0];
    await say(first, '<b>내가 직접 쓴 말</b>');
    assert((await page.locator('.palace-my-line').innerText()).includes('<b>내가 직접 쓴 말</b>'));
    assert.equal(await page.locator('.palace-my-line b').count(), 0);
    // N1: only the dialogue experience store changes; earlier record stores stay as they were.
    const { 'iyagi-experience-records-v1': kept, ...others } = await page.evaluate(() => ({ ...localStorage }));
    const { 'iyagi-experience-records-v1': _, ...before } = stored;
    assert.deepEqual(others, before);
    const savedRecords = JSON.parse(kept).records.filter(record => record.work === work.episode);
    assert(savedRecords.some(record => Object.values(record.responses).includes('처음 읽고 남긴 내 생각')));
    assert(savedRecords.some(record => record.snapshot.lines.some(line => line.text === '<b>내가 직접 쓴 말</b>')));
    checks.push(`${work.episode}: landing entry, first-person action, short original reading, two attempts, immediate-parent comparison, rereading, retained writing, opt-in later events, typed speech, only the experience record store changes`);
    // Each other role follows its curated format; pre-existing saved attempts below keep the old engine.
    await page.locator('.chapter-nav a').click(); await openSoloBook(page, work.episode);
    const other = getEpisode(work.episode).roles.find(role => role.id !== work.role);
    await page.locator(`[name="role"][value="${other.id}"]`).check(); await page.locator('[data-action="start-solo"]').click();
    if(characterWorkFor(work.episode,other.id)){await page.locator('.character-work').waitFor();assert.equal(new URL(page.url()).hash,`#character-experience:${work.episode}/${other.id}`);}else{await page.locator('.scene-reading').waitFor();assert.equal(new URL(page.url()).hash,'#story');}
  }
  // A previously saved representative role must still resume its original format.
  const saved = createAttempt('solo', 'gildong', null, 'honggildong-v3');
  await page.evaluate(attempt => localStorage.setItem('iyagi-attempts-v1', JSON.stringify({ version: 1, activeId: attempt.id, attempts: [attempt] })), saved);
  // The record is written behind the running app, as if saved on an earlier visit. A hash-only goto would stay in the
  // same document, whose memory never re-reads storage; a student reopening the device loads the page anew, so do that.
  await page.goto('about:blank'); await page.goto(`${origin}/#story`); await page.locator('.scene-reading').waitFor();
  assert.equal(new URL(page.url()).hash, '#story');
  assert.equal(await page.locator('.character-work').count(), 0);
  assert((await page.locator('#experience').innerText()).includes('나는 길동'), 'the saved Gildong attempt resumes in its original story format');
  const reopened = await page.evaluate(() => JSON.parse(localStorage.getItem('iyagi-attempts-v1')));
  assert.equal(reopened.activeId, saved.id); assert.deepEqual(reopened.attempts.find(a => a.id === saved.id).actions, saved.actions);
  assert(!JSON.parse(await page.evaluate(() => localStorage.getItem('iyagi-experience-records-v1') || '{"records":[]}')).records.some(r => r.id === saved.id), 'the old attempt is not rewritten as a new manuscript record');
  await page.screenshot({ path: `${out}/legacy-gildong-story.png` });
  await page.goto(`${origin}/#character-experience:unknown`);
  assert((await page.locator('#experience').innerText()).includes('책장에서 다시 골라'));
  assert.deepEqual(errors, []); assert.deepEqual(writes, []);
  await writeFile(`${out}/evidence.json`, JSON.stringify({ result: 'pass', checks, layouts, errors, writes }, null, 2));
  console.log('Four character experiences: pass');
} catch (error) {
  await page.screenshot({ path: `${out}/failure.png`, fullPage: true });
  await writeFile(`${out}/failure.json`, JSON.stringify({ error: error.stack, checks, layouts, errors }, null, 2)); throw error;
} finally { await browser.close(); server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
