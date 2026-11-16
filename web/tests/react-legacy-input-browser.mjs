import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
const out = process.env.IYAGI_QA_OUTPUT; assert(out); await mkdir(out, { recursive: true });
const server = createServer({ store: new RoomStore() }); await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`, browser = await chromium.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const report = { cases: [], errors: [], scope: 'Chrome emulation and actual CDP Korean composition, deliberate quota failure; no physical devices' };
async function read(p) { while (await p.locator('[data-conversation=next]:visible').count()) await p.locator('[data-conversation=next]').click(); }
try {
  for (const blocked of [false, true]) {
    const context = await browser.newContext({ viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce' }), p = await context.newPage(); p.setDefaultTimeout(10000); p.on('pageerror', e => report.errors.push(e.message));
    if (blocked) await p.addInitScript(() => { Storage.prototype.setItem = () => { throw new DOMException('QA quota failure', 'QuotaExceededError'); }; });
    await p.goto(base + '/#character-experience:honggildong-v3/father'); await p.locator('[data-react-legacy-scene]').waitFor(); await p.locator('[data-character=begin]').click();
    while (await p.locator('[data-first-reading=next]').count()) await p.locator('[data-first-reading=next]').click(); await p.locator('[data-first-reading=start]').click(); await read(p);
    const choice = p.locator('[name=character-action]').first(); await choice.focus(); await p.keyboard.press('Space'); assert(await choice.isChecked()); assert(await choice.evaluate(e => document.activeElement === e));
    await p.locator('[data-character=edit]').click(); await p.locator('#character-authored').fill('나는 ');
    assert.equal(await p.evaluate(() => document.activeElement.id), 'character-authored');
    await p.evaluate(() => { window.qaLegacyComposer = document.querySelector('#character-authored'); });
    const cdp = await context.newCDPSession(p); await cdp.send('Input.imeSetComposition', { text: '한', selectionStart: 1, selectionEnd: 1 });
    assert((await p.locator('#character-authored').inputValue()).includes('한'));
    await p.locator('form.palace-composer').evaluate(form => form.requestSubmit());
    assert.equal(await p.locator('[data-character-revision]').getAttribute('data-character-revision'), '0', 'a composing form cannot advance');
    await p.setViewportSize({ width: 768, height: 1024 }); await p.evaluate(() => { document.documentElement.style.setProperty('--read-scale', '1.25'); document.documentElement.dataset.spacing = 'wide'; });
    assert(await p.evaluate(() => window.qaLegacyComposer === document.querySelector('#character-authored')));
    await cdp.send('Input.insertText', { text: '한글로 생각을 이어 썼다.' });
    assert((await p.locator('#character-authored').inputValue()).includes('한글로 생각을 이어 썼다.'));
    await p.keyboard.press('Escape'); assert.equal(await p.locator('.conversation-writing-dialog:modal').count(), 0); assert.equal(await p.evaluate(() => document.activeElement.dataset.character), 'edit');
    await p.locator('[data-character=edit]').click(); const sentence = await p.locator('#character-authored').inputValue();
    await p.locator('[data-character=commit]').click(); assert.equal(await p.locator('[data-character-revision]').getAttribute('data-character-revision'), '1'); await read(p);
    await p.locator('[data-conversation=tools]').click(); await p.locator('.palace-memory > summary').click(); assert((await p.locator('.palace-memory').innerText()).includes(sentence)); await p.keyboard.press('Escape'); assert.equal(await p.evaluate(() => document.activeElement.dataset.conversation), 'tools');
    if (blocked) {
      assert((await p.locator('[data-experience-save]').innerText()).includes('보관하지 못했어요'));
      const download = p.waitForEvent('download'); await p.locator('[data-record-action=download-text]').click(); const file = await download; await file.saveAs(`${out}/failed-save-draft.txt`);
    }
    // Moving back to the shelf disposes the portal and makes it usable again.
    await p.locator('.chapter-nav a').click(); await p.locator('[data-book=honggildong-v3]').waitFor(); assert.equal(await p.locator('.conversation-writing-dialog').count(), 0);
    report.cases.push({ blocked, nativeRadioFocus: true, imeSubmitBlocked: true, stableCompositionNode: true, rotationAnd125: true, cancelFocus: true, toolHistoryAndFocus: true, savedSpeech: sentence, downloadWhenBlocked: blocked, portalDisposed: true }); await context.close();
  }
  assert.deepEqual(report.errors, []); report.passed = true;
} catch (e) { report.failure = e.stack; process.exitCode = 1; } finally { await writeFile(`${out}/results.json`, JSON.stringify(report, null, 2)); console.log(JSON.stringify(report)); await browser.close(); server.closeAllConnections(); await new Promise(r => server.close(r)); }
