import assert from 'node:assert/strict';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { openSoloBook } from './book-selection-journey.mjs';
import { seamstressWork } from '../dist/seamstress-experience-data.js';

const out = process.env.IYAGI_QA_OUTPUT; assert(out); await mkdir(out, { recursive: true });
const server = createServer({ store: new RoomStore() }); await new Promise(r => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const checks = [], errors = [], writes = [];
try {
  for (const width of [320, 390, 820, 1366, 1920]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce', acceptDownloads: true });
    const p = await context.newPage(); p.setDefaultTimeout(12000); p.on('pageerror', e => errors.push(e.message));
    p.on('request', r => { if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(r.method())) writes.push(r.url()); });
    const click = action => p.locator(`[data-character="${action}"]`).click();
    const say = async id => { await p.locator(`[name=character-action][value="${id}"]`).check(); await click('commit'); };
    const shot = name => p.screenshot({ path: `${out}/${width}-${name}.png`, fullPage: true });
    const geometry = async name => {
      const value = await p.evaluate(() => ({ horizontal: document.documentElement.scrollWidth - innerWidth, innerWidth,
        article: document.querySelector('.character-work')?.getBoundingClientRect().width, vertical: document.querySelector('#experience').scrollHeight - document.querySelector('#experience').clientHeight }));
      assert(value.horizontal <= 1); return { name, ...value };
    };
    if (width === 390) {
      await p.goto(`${origin}/#solo`); await openSoloBook(p, seamstressWork.episode);
      await p.locator('[name=role][value=prince-mother]').check();
      assert((await p.locator('.solo-book-details').innerText()).includes('원작에서는 잠든'));
      await p.locator('[data-action=start-solo]').click();
    } else await p.goto(`${origin}/#character-experience:${seamstressWork.episode}/prince-mother`);
    await p.locator(`[data-character-version="${seamstressWork.version}"]`).waitFor();
    await click('begin');
    const layout = [await geometry('first')];
    await p.locator('[name=character-action][value=pm-fruit]').check(); await click('edit');
    const draft = '밤새 머물지 않아도 좋아요. 잠깐 아이 곁을 부탁해요.';
    await p.fill('#character-authored', draft); await p.locator('[name=character-action][value=pm-fan]').check();
    assert.equal(await p.inputValue('#character-authored'), draft);
    await p.reload(); await p.locator('[data-record-action=resume]').click();
    assert.equal(await p.inputValue('#character-authored'), draft); assert(await p.locator('[name=character-action][value=pm-fan]').isChecked());
    await click('commit');
    assert((await p.locator('.palace-my-line').innerText()).includes(draft));
    assert((await p.locator('.palace-dialogue').innerText()).includes('밤새 머물지는 못해요'));
    await say('pm-pause');
    assert((await p.locator('.palace-dialogue').innerText()).includes('아까 부탁한 대로'));
    await shot('ending');
    await click('original');
    // Page 1: the palace balcony on the way. Only the couple speaks; they talk about the gown and the seamstresses.
    const balcony = await p.locator('[data-original-kind=speech]').allInnerTexts();
    assert.equal(balcony.length, 2); assert(balcony[1].includes('재봉사들은 정말 게으르다니까')); assert(!balcony.join(' ').includes('어머니'));
    await shot('original-palace'); await click('next');
    assert((await p.locator('.palace-source-text').innerText()).includes('어머니는 몹시 지쳐 잠들어 있었다'));
    assert.equal(await p.locator('[data-original-kind=speech]').count(), 0);
    await click('next');
    assert((await p.locator('[data-original-kind=speech]').innerText()).includes('아이'));
    assert(!(await p.locator('[data-original-kind=speech]').innerText()).includes('어머니'));
    await shot('original-boy'); await click('next');
    // The comparison opens on the sleeping mother (page 2 of 3), already read through, so no extra context repeats.
    assert.equal(await p.locator('.palace-compare-grid .palace-source-text').getAttribute('data-source-page'), '2');
    assert.equal(await p.locator('.palace-source-context').count(), 0);
    await p.fill('#character-reflection', '원작에서는 어머니가 잠들어 있어 부탁을 들을 수 없었어요.');
    await p.locator('[data-comparison-pane=experience]').click();
    assert((await p.locator('.palace-comparison').innerText()).includes('아까 부탁한 대로'));
    await p.locator('[data-comparison-pane=source]').click();
    layout.push(await geometry('comparison')); await shot('comparison');
    await click('reread'); assert((await p.locator('.palace-source-text').innerText()).includes('재봉사들은')); await click('next');
    assert((await p.locator('.palace-source-text').innerText()).includes('잠들어 있었다')); await click('next');
    assert.equal(await p.locator('[data-character=next]').count(), 0); await click('return');
    assert.equal(await p.inputValue('#character-reflection'), '원작에서는 어머니가 잠들어 있어 부탁을 들을 수 없었어요.');
    await p.locator('[data-record-action=finish-activity]').click(); await p.locator('[data-character-page=done]').waitFor();
    const downloaded = p.waitForEvent('download'); await p.locator('[data-record-action=download-text]').click();
    const text = await readFile(await (await downloaded).path(), 'utf8');
    assert(text.includes(draft));
    assert(text.includes('어머니는 몹시 지쳐 잠들어 있었다')); assert(text.includes('재봉사들은 정말 게으르다니까')); assert(text.includes('부탁을 들을 수 없었어요'));
    await writeFile(`${out}/${width}-record.txt`, text);
    checks.push({ width, ownTwoTurns: true, selectedMeaningAndDraftRestored: true, sourceMotherSilent: true, actualReactionCompared: true, reflectionAndExport: true, layout });
    await context.close();
  }
  assert.deepEqual(errors, []); assert.deepEqual(writes, []);
} finally {
  await writeFile(`${out}/evidence.json`, JSON.stringify({ checks, errors, writes, origin, scope: 'synthetic solo activity in actual Chrome; 390 book entry; no native IME or real student learning observation' }, null, 2));
  await browser.close(); server.closeAllConnections(); await new Promise(r => server.close(r));
}
