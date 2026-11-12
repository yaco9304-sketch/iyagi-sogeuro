import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { ensureSoloBook } from './book-selection-journey.mjs';

const out = process.env.IYAGI_QA_OUTPUT;
assert(out, 'IYAGI_QA_OUTPUT must identify the evidence folder');
await mkdir(out, { recursive: true });
const server = createServer({ store: new RoomStore() });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const context = await browser.newContext({ viewport: { width: 1366, height: 900 }, reducedMotion: 'reduce' });
const page = await context.newPage(), errors = [], writes = [], layouts = [], checks = [];
page.on('pageerror', e => errors.push(e.message));
page.on('request', r => { if (['POST', 'PATCH', 'PUT', 'DELETE'].includes(r.method())) writes.push(r.url()); });
const click = id => page.locator(`[data-palace="${id}"]`).click();
async function action(id) {
  await page.locator(`[name="palace-action"][value="${id}"]`).check();
  await click('commit');
}
async function endAndRead(expected) {
  await page.locator('.palace-sheet[data-palace-page="ending"]').waitFor();
  assert((await page.locator('.palace-figure figcaption').innerText()).includes(expected));
  await click('original');
  const sources = [];
  for (let index = 0; index < 4; index++) {
    const art = page.locator('.palace-scene-art img');
    await art.evaluate(img => img.decode());
    assert(await art.isVisible());
    assert((await art.getAttribute('alt')).length > 10);
    sources.push(await art.getAttribute('src'));
    const text = await page.locator('.palace-original').innerText();
    assert(!text.includes('PDF '));
    assert(!text.includes('제작진 요약'));
    assert.equal(await page.locator('.palace-original blockquote').count(), [1, 2, 1, 1][index]);
    if (index === 1) await click('mark');
    await shot(`source-${index}`, true);
    await click('original-next');
  }
  assert.equal(new Set(sources).size, 3);
  await page.locator('#palace-reflection').waitFor();
  assert.equal(await page.locator('.palace-reference-tools').evaluate(e => e.open), false);
  await page.locator('.palace-reference-tools > summary').click();
  await page.locator('.palace-source summary').click();
  const creditText = await page.locator('.palace-source').innerText();
  for (const required of ['PDF 16', 'PDF 21', 'PDF 25', 'PDF 35', '제작진 현대어 풀이', '새로 만든 전개', 'GPT 내장']) assert(creditText.includes(required));
  await page.locator('.palace-source summary').click();
  await page.locator('.palace-reference-tools > summary').click();
}
async function shot(name, noScroll = false) {
  await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.querySelectorAll('.palace-sheet img')].map(img => img.decode())); document.querySelector('#experience').scrollTop = 0; });
  const geometry = await page.evaluate(() => {
    const pane = document.querySelector('#experience');
    const primary = document.querySelector('[data-palace="commit"]')?.getBoundingClientRect();
    return { width: innerWidth, height: innerHeight, horizontal: Math.max(document.documentElement.scrollWidth - innerWidth, pane.scrollWidth - pane.clientWidth), vertical: pane.scrollHeight - pane.clientHeight, primaryBottom: primary?.bottom };
  });
  layouts.push({ name, ...geometry });
  assert(geometry.horizontal <= 1, `${name}: horizontal overflow`);
  if (noScroll && geometry.primaryBottom !== undefined) {
    assert(geometry.primaryBottom <= geometry.height, `${name}: primary action fits without scrolling`);
    assert(await page.locator('[data-palace="commit"]').isVisible(), `${name}: primary action visible`);
  } else if (noScroll) {
    const readingAction = page.locator('.palace-turns button').last();
    const target = await readingAction.count() ? readingAction : page.locator('#palace-reflection');
    if (await target.count()) {
      await target.scrollIntoViewIfNeeded();
      const reachable = await target.evaluate(el => {
        const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = Math.min(r.bottom - 2, r.top + r.height / 2);
        return r.top >= 0 && r.bottom <= innerHeight && el.contains(document.elementFromPoint(x, y));
      });
      assert(reachable, `${name}: reading/writing action is reachable and unobstructed`);
      geometry.readingActionReachable = reachable;
    } else assert(geometry.vertical <= 1, `${name}: vertical overflow ${geometry.vertical}`);
  }
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: true });
}
try {
  await page.goto(`${origin}/#tokki-experience`);
  await page.locator('.palace-sheet[data-palace-page="cover"]').waitFor();
  const storageBefore = await page.evaluate(() => ({ local: { ...localStorage }, session: { ...sessionStorage } }));
  await shot('cover-desktop', true);
  await page.locator('[data-palace="begin"]').focus(); await page.keyboard.press('Enter');
  await page.locator('.palace-sheet[data-palace-page="opening"]').waitFor();
  assert((await page.locator('#experience').innerText()).includes('작품 속 상황'));
  await shot('opening-desktop', true);
  await click('opening-next');
  await shot('foyer-desktop', true);
  assert(await page.locator('[data-palace="commit"]').isDisabled());
  await page.locator('[name="palace-action"][value="ask-turtle"]').check();
  const revision = await page.locator('.palace-sheet').getAttribute('data-palace-revision');
  await click('opening'); await click('opening-next');
  assert(await page.locator('[value="ask-turtle"]').isChecked());
  assert.equal(await page.locator('.palace-sheet').getAttribute('data-palace-revision'), revision);
  await click('enter');
  await shot('court-desktop', true);
  for (const size of [{ width: 1366, height: 768 }, { width: 1280, height: 800 }, { width: 820, height: 1180 }, { width: 390, height: 844 }, { width: 320, height: 740 }]) {
    await page.setViewportSize(size); await shot(`court-${size.width}`, size.width >= 800);
  }
  await page.evaluate(() => { document.documentElement.style.setProperty('--read-scale', '2'); document.documentElement.dataset.contrast = 'contrast'; });
  await shot('court-320-200pct');
  await page.evaluate(() => { document.documentElement.style.removeProperty('--read-scale'); delete document.documentElement.dataset.contrast; });
  await page.setViewportSize({ width: 1366, height: 900 });
  await action('claim');
  assert.equal(await page.locator('[value="escort"]').count(), 0);
  await action('ask-turtle');
  assert.equal(await page.locator('[value="escort"]').count(), 1);
  await shot('unlocked-escort', true);
  await action('escort'); await endAndRead('간을 확인');
  await page.locator('#palace-reflection').fill('<script>첫 생각 보존</script>');
  assert(await page.locator('.palace-comparison').isVisible());
  // Inspect every illustrated source page across standard classroom and small screens.
  await click('reread'); await click('original-back');
  for (const size of [{ width: 1366, height: 768 }, { width: 1280, height: 800 }, { width: 820, height: 1180 }, { width: 390, height: 844 }, { width: 320, height: 740 }]) {
    await page.setViewportSize(size);
    for (let index = 0; index < 4; index++) {
      await shot(`illustrated-${index}-${size.width}`, size.width >= 800);
      if (index < 3) await click('original-next');
    }
    await click('original-back'); await click('original-back'); await click('original-back');
  }
  await page.evaluate(() => { document.documentElement.style.setProperty('--read-scale','2'); });
  await shot('illustrated-320-200pct');
  await page.evaluate(() => document.documentElement.style.removeProperty('--read-scale'));
  await click('reading-return');
  await page.setViewportSize({ width: 1366, height: 900 });
  assert((await page.locator('.palace-comparison').innerText()).includes('제 간은 산에'));
  await shot('reflection-desktop', true);
  for (const size of [{ width: 1366, height: 768 }, { width: 1280, height: 800 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(size); await shot(`reflection-${size.width}`, size.width >= 800);
  }
  await page.setViewportSize({ width: 1366, height: 900 });
  await click('reread');
  assert((await page.locator('.palace-original blockquote').first().innerText()).includes('분명'));
  await click('reading-return');
  assert.equal(await page.locator('#palace-reflection').inputValue(), '<script>첫 생각 보존</script>');
  await page.locator('[data-topic="doubt"]').click();
  assert.equal(await page.locator('#palace-reflection').inputValue(), '');
  await page.locator('#palace-reflection').fill('용왕의 말에 대한 생각');
  await page.locator('[data-topic="shore"]').click();
  assert((await page.locator('.palace-comparison').innerText()).includes('아직 하지 않았다'));
  assert.equal(await page.locator('.palace-source-text blockquote').count(), 1);
  assert((await page.locator('.palace-source-text').innerText()).includes('요술인 줄 몰랐더냐'));
  await shot('reflection-shore');
  await page.locator('[data-topic="claim"]').click();
  assert.equal(await page.locator('#palace-reflection').inputValue(), '<script>첫 생각 보존</script>');
  await page.locator('.palace-retry summary').click(); await click('retry');
  await action('help'); await action('search'); await endAndRead('다른 약을 알아');
  if (!await page.locator('.palace-reference-tools').evaluate(e => e.open)) await page.locator('.palace-reference-tools > summary').click();
  await page.locator('.palace-past > summary').click();
  assert((await page.locator('.palace-past').innerText()).includes('<script>첫 생각 보존</script>'));
  assert((await page.locator('.palace-past').innerText()).includes('용왕의 말에 대한 생각'));
  assert.equal(await page.locator('.palace-original script').count(), 0);
  await page.locator('#palace-reflection').fill('두 번째 생각');
  await page.locator('.palace-retry summary').click(); await click('retry');
  await action('claim'); await action('stop'); await endAndRead('대화를 멈춘');
  if (!await page.locator('.palace-reference-tools').evaluate(e => e.open)) await page.locator('.palace-reference-tools > summary').click();
  await page.locator('.palace-past > summary').click();
  assert((await page.locator('.palace-past').innerText()).includes('첫 생각 보존'));
  assert((await page.locator('.palace-past').innerText()).includes('두 번째 생각'));
  checks.push('three outcomes; original before and after play; rereading preserves draft; per-passage notes preserved on retries');
  await page.locator('.palace-retry summary').click(); await click('restart');
  await click('begin'); await click('opening-next'); await action('protest'); await click('enter'); await action('claim');
  assert((await page.locator('.palace-dialogue').innerText()).includes('아까 내게는'));
  await shot('contradiction-desktop', true);
  await action('clarify');
  assert.equal(await page.locator('[value="search"]').count(), 1);
  await shot('recovery-desktop', true);
  await action('search'); await endAndRead('다른 약을 알아');
  await page.locator('.palace-retry summary').click(); await click('retry');
  await action('claim'); await action('persist');
  await shot('persist-desktop', true);
  await action('escort'); await endAndRead('간을 확인');
  assert((await page.locator('.palace-comparison').innerText()).includes('몸속의 간과'));
  await page.locator('[data-topic="doubt"]').click();
  assert((await page.locator('.palace-comparison').innerText()).includes('아까 내게는'));
  await page.locator('#palace-reflection').fill('PREVIOUS_STUDENT');
  // N1: writing is kept only in the dialogue experience store; earlier stores and the server stay untouched.
  const { 'iyagi-experience-records-v1': kept, ...otherLocal } = await page.evaluate(() => ({ ...localStorage }));
  assert.deepEqual({ local: otherLocal, session: await page.evaluate(() => ({ ...sessionStorage })) }, storageBefore);
  assert(JSON.parse(kept).records.some(record => record.responses.doubt === 'PREVIOUS_STUDENT'));
  assert.deepEqual(writes, []);
  await page.locator('.chapter-nav a[href="#solo"]').click(); await page.goBack();
  await page.locator('.palace-sheet[data-palace-page="choose"]').waitFor();
  assert(!(await page.locator('#experience').innerText()).includes('PREVIOUS_STUDENT'));
  await page.locator('[data-record-action="start-new"]').click();
  await page.locator('.palace-sheet[data-palace-page="cover"]').waitFor();
  assert(!(await page.locator('#experience').innerText()).includes('PREVIOUS_STUDENT'));
  await click('begin'); await click('opening-next'); await click('enter'); await action('claim'); await page.reload();
  await page.locator('.palace-sheet[data-palace-page="choose"]').waitFor();
  assert(!(await page.locator('#experience').innerText()).includes('PREVIOUS_STUDENT'));
  await page.locator('[data-record-action="start-new"]').click();
  await page.locator('.palace-sheet[data-palace-page="cover"]').waitFor();
  checks.push('keyboard entry; free inspection; contradiction remembered only by listener; only the experience store keeps writing, no API writes; exit/back and reload ask before showing earlier writing and start new opens clean');
  await page.goto(`${origin}/#reading-preview`); await page.locator('.reader-sheet').waitFor();
  await page.goto(`${origin}/#solo`); await ensureSoloBook(page);
  await page.locator('[name="role"][value="turtle"]').check();
  await page.locator('[data-action="start-solo"]').click(); await page.locator('[data-character-page="opening"]').waitFor();
  checks.push('existing literary preview still works; another role opens its own first-person experience');
  assert.deepEqual(errors, []);
  await writeFile(`${out}/evidence.json`, JSON.stringify({ result: 'pass', origin, checks, layouts, errors, writes }, null, 2));
  console.log('Tokki experience browser: pass');
} catch (error) {
  await page.screenshot({ path: `${out}/failure.png`, fullPage: true });
  await writeFile(`${out}/failure.json`, JSON.stringify({ error: error.stack, layouts, errors, writes }, null, 2));
  console.error(error); process.exitCode = 1;
} finally { await browser.close(); server.closeAllConnections(); await new Promise(r => server.close(r)); }
