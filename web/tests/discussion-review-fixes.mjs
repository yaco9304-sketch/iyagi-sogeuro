import { prepareDiscussion, chooseInterpretation } from './reading-steps.mjs';
import { openRoomCreate } from './room-entry-journey.mjs';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { replayDiscussion } from '../dist/discussion-engine.js';

const run = process.argv[2];
assert(run, 'Pass an isolated verify run ID');
const state = join(process.env.TMPDIR || tmpdir(), 'iyagi-verify', run);
const port = Number((await readFile(join(state, 'port'), 'utf8')).trim());
assert.notEqual(port, 4173);
const origin = `http://127.0.0.1:${port}`;
const out = join(resolve(process.env.IYAGI_QA_OUTPUT || (await readFile(join(state, 'out'), 'utf8')).trim()), 'review-fixes');
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const proof = { run, origin, browserVersion: await browser.version(), startedAt: new Date().toISOString(), checks: [], errors: [], posts: [], captures: [] };
const pages = [];
const legacy = { ...replayDiscussion('palace-draft-v3', 'rabbit', 'plead'), id: 'legacy-byte-fixture', mode: 'solo', stage: 'finish', memo: 'old memo', reflection: 'old reflection' };
const v1Raw = '{ "version":1, "attempts":' + JSON.stringify([legacy, { ...legacy, id: 'legacy-compare-fixture', stage: 'compare' }]) + ', "activeId": "legacy-compare-fixture", "unknown": true }';
const futureRaw = '{ "version":77, "activeId":null, "attempts":[], "unknown":"future-original" }';
const click = (p, action) => p.locator(`[data-action="${action}"]`).first().click();
async function settle(p) {
  await p.evaluate(async () => { const { roomClient: r } = await import('/room-client.js'); const deadline = Date.now() + 10000; while (r.busy || r.pending) { if (Date.now() > deadline) throw Error('command did not settle'); await new Promise(resolve => setTimeout(resolve, 20)); } });
}
async function command(p, type, attr = '', focus = false) {
  const b = p.locator(`[data-command="${type}"]${attr}`);
  await b.waitFor({ state: 'attached' });
  const details = b.locator('xpath=ancestor::details[1]');
  if (await details.count() && !await details.evaluate(e => e.open)) await details.locator('summary').click();
  await p.waitForFunction(selector => { const b = document.querySelector(selector); return b && !b.disabled; }, `[data-command="${type}"]${attr}`);
  const before = await snapshot(p);
  await b.focus(); await p.keyboard.press('Enter'); await settle(p);
  console.log('command', pages.indexOf(p), type);
  if (focus) {
    proof.checks.push({ focusObserved: type, element: await p.evaluate(() => ({ tag: document.activeElement.tagName, id: document.activeElement.id, command: document.activeElement.dataset.command })), trail: await p.evaluate(() => window.qaFocusTrail.slice(-18)) });
    const after = await snapshot(p);
    const waiting = ['first', 'final', 'discussion-done', 'read', 'compare-done'].includes(type) && before.beat === after.beat;
    const id = waiting ? 'discussion-waiting' : 'chapter-title';
    assert.equal(await p.evaluate(() => document.activeElement.id), id, `${type} should focus ${id}`);
    assert(await p.locator(`#${id}`).evaluate(e => { const r=e.getBoundingClientRect(),p=document.querySelector('#experience').getBoundingClientRect();return r.top>=Math.max(0,p.top)-1&&r.bottom<=Math.min(innerHeight,p.bottom)+1; }), `${type} focus is visible`);
    proof.checks.push({ ownAction: type, focus: id, visible: true });
  }
}
async function snapshot(p) {
  const s = await p.evaluate(() => JSON.parse(sessionStorage.getItem('iyagi-room-v1')));
  const response = await fetch(`${origin}/api/rooms/${s.code}?protocol=4`, { headers: { Authorization: `Bearer ${s.token}` } });
  assert(response.ok); return (await response.json()).snapshot;
}
async function poll(p) { await p.evaluate(async () => { await (await import('/room-client.js')).roomClient.poll(); }); }
async function open(i) {
  const c = await browser.newContext({ viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce' });
  await c.addInitScript(({ v1Raw, futureRaw, i }) => {
    if (!sessionStorage.getItem('review-seeded')) {
      localStorage.setItem('iyagi-attempts-v1', v1Raw);
      if (i === 3) localStorage.setItem('iyagi-discussion-records-v2', futureRaw);
      sessionStorage.setItem('review-seeded', 'true');
    }
    window.qaFail = false; window.qaV1Writes = []; window.qaV2Writes = []; window.qaFocusTrail = [];
    document.addEventListener('focusin', event => window.qaFocusTrail.push({ event: 'in', tag: event.target.tagName, id: event.target.id, command: event.target.dataset.command, action: event.target.dataset.action }));
    document.addEventListener('focusout', event => window.qaFocusTrail.push({ event: 'out', tag: event.target.tagName, id: event.target.id, command: event.target.dataset.command, action: event.target.dataset.action }));
    const set = Storage.prototype.setItem, remove = Storage.prototype.removeItem;
    Storage.prototype.setItem = function(k, v) {
      if (this === localStorage && k === 'iyagi-attempts-v1') window.qaV1Writes.push(k);
      if (this === localStorage && k === 'iyagi-discussion-records-v2') {
        window.qaV2Writes.push({ failed: window.qaFail });
        if (window.qaFail) throw new DOMException('injected quota', 'QuotaExceededError');
      }
      return set.call(this, k, v);
    };
    Storage.prototype.removeItem = function(k) { if (this === localStorage && k === 'iyagi-attempts-v1') window.qaV1Writes.push(k); return remove.call(this, k); };
  }, { v1Raw, futureRaw, i });
  const p = await c.newPage(); pages.push(p);
  p.on('pageerror', e => proof.errors.push(e.message));
  p.on('request', r => { if (r.method() === 'POST' && r.url().includes('/api/rooms')) proof.posts.push({ participant: i, body: r.postDataJSON() }); });
  await p.goto(origin); await p.locator('[data-class-entry]').click();await p.locator('.class-entry-footer a[href="#group"]').click();
  if (i) { await click(p, 'entry-join'); await p.fill('#room-code', (await snapshot(pages[0])).code); }
  else await openRoomCreate(p);
  await p.fill('#room-nickname', `학생${i}`); await p.locator('#room-entry button[type="submit"]').click();
  await p.locator('.lobby-list').waitFor(); return p;
}
async function start() { for (const p of pages) await command(p, 'ready'); await command(pages[0], 'start'); }
async function choose(p, type, index, focus = false) {
  while (await p.locator('[data-action="discussion-next"]').count()) await click(p, 'discussion-next');
  await p.locator('[name="discussion-choice"]').nth(index).check(); await command(p, type, '', focus);
}
async function toBranch() {
  const host = pages[0];
  while (await host.locator('[data-action="discussion-next"]').count()) await click(host, 'discussion-next');
  const selected = host.locator('[name="discussion-choice"]').first();
  await selected.check(); await selected.focus();
  const value = await selected.inputValue();
  await choose(pages[1], 'first', 1); await poll(host);
  assert(await selected.isChecked());
  assert.deepEqual(await host.evaluate(() => ({ name: document.activeElement.name, value: document.activeElement.value })), { name: 'discussion-choice', value });
  proof.checks.push({ samePagePeerFirst: true, validRadioFocusAndSelectionPreserved: true });
  const guestRadio = pages[2].locator('[name="discussion-choice"]').first();
  while (await pages[2].locator('[data-action="discussion-next"]').count()) await click(pages[2], 'discussion-next');
  await guestRadio.check(); await guestRadio.focus();
  await command(host, 'pause'); await poll(pages[2]);
  assert.equal(await pages[2].evaluate(() => document.activeElement.id), 'chapter-title', 'fieldset-disabled radio must use safe title fallback');
  assert(await guestRadio.isChecked());
  await command(host, 'resume'); await poll(pages[2]);
  assert.equal(await pages[2].evaluate(() => document.activeElement.id), 'chapter-title');
  await guestRadio.focus(); assert(await guestRadio.evaluate(e => document.activeElement === e && !e.matches(':disabled')));
  proof.checks.push({ pauseResumeSafeFocus: true, pausedFallback: 'chapter-title', checkedSelectionPreserved: true, resumedRadioFocusable: true });
  await poll(pages[3]); await pages[3].locator('[data-action="discussion-next"], [name="discussion-choice"]').first().waitFor();
  await host.locator('details.host-tools > summary').focus();
  await pages[3].locator('.chapter-nav a[href="#records"]').focus();
  const scroll = await Promise.all([host, pages[3]].map(scrollState));
  const linkBefore = await pages[3].evaluate(() => ({ tag: document.activeElement.tagName, href: document.activeElement.getAttribute('href') }));
  await choose(pages[2], 'first', 0); await Promise.all([poll(host), poll(pages[3])]);
  proof.checks.push({ semanticProbe: true, linkBefore, after: await pages[3].evaluate(() => ({ tag: document.activeElement.tagName, href: document.activeElement.getAttribute('href'), id: document.activeElement.id, trail: window.qaFocusTrail.slice(-12) })) });
  assert(await host.locator('details.host-tools > summary').evaluate(e => document.activeElement === e));
  assert(await pages[3].locator('.chapter-nav a[href="#records"]').evaluate(e => document.activeElement === e));
  for (const [i, p] of [host, pages[3]].entries()) assert.equal((await scrollState(p)).top, scroll[i].top);
  proof.checks.push({ samePagePeerFirstSemanticFocus: true, hostSummary: true, guestLink: true, scrollPreserved: true });
  await command(host, 'first', '', true);
  await choose(pages[3], 'first', 1);
  for (const p of pages) { await p.locator('.discussion-scene-reread').waitFor(); await prepareDiscussion(p); await p.locator('[data-command="discussion-done"]').waitFor(); }
  for (const [i, p] of pages.entries()) await command(p, 'discussion-done', '', i === 0);
  await command(pages[0], 'open-final');
  for (const [i, p] of pages.entries()) await choose(p, 'final', (i + 1) % 2, i === 0);
  for (const p of pages) await p.locator('[data-action="discussion-next"], [data-command="read"]').first().waitFor();
}
async function abort(phase) {
  const p = pages[0], before = await snapshot(p), localBefore = await p.evaluate(() => localStorage.getItem('iyagi-discussion-records-v2'));
  const beforePosts = proof.posts.length;
  let dialogs = 0;
  p.once('dialog', d => { dialogs++; assert.equal(d.message(), '이번 활동을 미완료로 남기고 대기실로 돌아갈까요?'); d.dismiss(); });
  await command(p, 'abort-round');
  assert.equal(dialogs, 1); assert.equal(proof.posts.length, beforePosts, 'cancel sends no POST');
  const afterCancel = await snapshot(p);
  assert.deepEqual([afterCancel.round, afterCancel.phase, afterCancel.stage, afterCancel.records], [before.round, before.phase, before.stage, before.records]);
  assert.equal(await p.evaluate(() => sessionStorage.getItem('iyagi-room-pending-v1')), null);
  assert.equal(await p.evaluate(() => localStorage.getItem('iyagi-discussion-records-v2')), localBefore);
  p.once('dialog', d => { dialogs++; d.accept(); }); await command(p, 'abort-round');
  await p.locator('.lobby-list').waitFor();
  assert.equal(dialogs, 2); assert.equal(proof.posts.slice(beforePosts).filter(r => r.body.type === 'abort-round').length, 1);
  const after = await snapshot(p); assert.equal(after.phase, 'lobby');
  const archived = after.records.find(r => r.round === before.round); assert(archived.aborted);
  if (phase === 'wrap') {
    assert.equal(archived.done, true, 'server done survives abort');
    const guest = await snapshot(pages[2]); assert.equal(guest.records.find(r => r.round === before.round).done, false);
  }
  for (const guest of pages.slice(1)) { await poll(guest); await guest.locator('.lobby-list').waitFor(); }
  proof.checks.push({ abortPhase: phase, cancelledPosts: 0, acceptedPosts: 1, archived: true, donePreserved: phase === 'wrap' });
}
async function memo(p) {
  await p.getByRole('button', { name: '활동 기록·도움', exact: true }).click();
  const summary = p.getByText('내 메모', { exact: true });
  if (!await summary.evaluate(e => e.closest('details').open)) await summary.click();
  await p.locator('#private-memo').waitFor({ state: 'visible' });
}
async function edit(p, selector, value) {
  const result = await p.evaluate(({ selector, value }) => {
    const input = document.querySelector(selector); input.focus(); input.value = value; input.setSelectionRange(4, 9);
    window.qaEditable = input; input.dispatchEvent(new Event('input', { bubbles: true }));
    return { same: input === document.querySelector(selector), focus: document.activeElement === input, caret: [input.selectionStart, input.selectionEnd], value: input.value, warning: document.querySelector('.discussion-save-warning')?.textContent, memo: document.querySelector('#memo-status').textContent };
  }, { selector, value });
  assert(result.same && result.focus, `${selector} DOM/focus preserved immediately`); assert.deepEqual(result.caret, [4, 9]); assert.equal(result.value, value);
  assert.match(result.warning, /보관하지 못/);
  if (selector === '#private-memo') assert.match(result.memo, /보관하지 못/);
  proof.checks.push({ input: selector, immediateWarning: true, sameDOM: true, caret: result.caret });
}

async function mobileFailure(p, selector, value, stance = false) {
  await p.setViewportSize({ width: 360, height: 560 });
  await p.evaluate(() => document.documentElement.style.setProperty('--read-scale', 1.25));
  await p.locator(selector).focus();
  await p.evaluate(selector => {
    const e = document.querySelector('#experience'), input = document.querySelector(selector);
    const r = input.getBoundingClientRect(), pane = e.getBoundingClientRect();
    e.scrollTop += r.bottom - pane.bottom + 40;
    window.qaFail = true;
    window.qaBeforeFailure = { scrollTop: e.scrollTop, inputTop: input.getBoundingClientRect().top };
  }, selector);
  if (!stance) await edit(p, selector, value);
  else await p.evaluate(selector => { const e = document.querySelector(selector); window.qaStance = e; e.checked = true; e.dispatchEvent(new Event('change', { bubbles: true })); }, selector);
  const result = await p.evaluate(selector => {
    const e = document.querySelector('#experience'), input = document.querySelector(selector), status = document.getElementById(input.getAttribute('aria-describedby'));
    const bounds = node => { const r = node.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right }; };
    const pane = bounds(e), local = status && bounds(status), field = bounds(input);
    return { before: window.qaBeforeFailure, scrollTop: e.scrollTop, focused: document.activeElement === input, field, local, text: status?.textContent, pane, visible: local && local.top >= Math.max(0, pane.top) && local.bottom <= Math.min(innerHeight, pane.bottom), adjacent: local && (Math.abs(field.top - local.bottom) <= 12 || input.closest('label')?.contains(status)), liveRegions: document.querySelectorAll('.discussion-input-status[role="status"], .discussion-input-status[aria-live]').length };
  }, selector);
  assert(result.focused && result.visible && result.adjacent, `${selector}: input-adjacent warning must be visible while focused: ${JSON.stringify(result)}`);
  assert.match(result.text, /보관하지 못/); assert.equal(result.liveRegions, 0, 'local status must not duplicate main live announcement');
  // The browser may compensate scrollTop when the main warning enters above the viewport.
  // A visible jump is measured by the focused input's viewport position, not that compensation.
  assert(Math.abs(result.field.top - result.before.inputTop) <= 1, `save failure must not move focused input: ${JSON.stringify(result)}`);
  result.scrollAnchorCompensation = result.scrollTop - result.before.scrollTop;
  if (!stance) {
    const stable = await p.evaluate(async selector => {
      const warning = document.querySelector('.discussion-save-warning'), retry = warning.querySelector('button'), status = warning.querySelector('[role="status"]'), input = document.querySelector(selector);
      let mutations = 0; const observer = new MutationObserver(list => { mutations += list.length; });
      observer.observe(warning, { childList: true, characterData: true, subtree: true });
      for (let i = 0; i < 3; i++) { input.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(resolve => setTimeout(resolve, 0)); }
      observer.disconnect();
      return { warning: warning === document.querySelector('.discussion-save-warning'), retry: retry === warning.querySelector('button'), status: status === warning.querySelector('[role="status"]'), input: input === document.querySelector(selector), mutations };
    }, selector);
    assert.deepEqual(stable, { warning: true, retry: true, status: true, input: true, mutations: 0 }); result.stable = stable;
  }
  proof.checks.push({ mobileFailure: selector, viewport: '360x560@125%', ...result });
  await capture(p, stance ? 'mobile-stance-failure' : `mobile-${selector.slice(1)}-failure`);
}

async function retained(p, selector, value) {
  const result = await p.evaluate(selector => { const e = document.querySelector(selector); return { same: e === window.qaEditable, focus: e === document.activeElement, caret: [e.selectionStart, e.selectionEnd], value: e.value }; }, selector);
  assert(result.same && result.focus, `${selector} DOM/focus survives poll`); assert.deepEqual(result.caret, [4, 9]); assert.equal(result.value, value);
  assert.match(await p.locator('.discussion-save-warning').innerText(), /보관하지 못/);
}
async function retry(p, key, value) {
  await click(p, 'retry-discussion-save'); assert.equal(await p.evaluate(() => document.activeElement.dataset.action), 'retry-discussion-save'); assert.match(await p.locator('.discussion-save-warning').innerText(), /보관하지 못/, 'failed retry retains warning');
  await p.evaluate(() => { window.qaFail = false; }); await click(p, 'retry-discussion-save');
  assert.equal(await p.locator('.discussion-save-warning').count(), 0);
  assert.equal(await p.evaluate(() => document.activeElement.id), 'chapter-title', 'successful retry focuses title after button removal');
  assert.equal(await p.evaluate(key => JSON.parse(localStorage.getItem('iyagi-discussion-records-v2')).attempts.at(-1)[key], key), value);
  proof.checks.push({ retry: key, failureRetained: true, successStoredBeforeWarningClear: true });
}
async function capture(p, name) { const file = `${name}.png`; await p.screenshot({ path: join(out, file) }); proof.captures.push({ file, source: p.url(), url: p.url(), sha256: createHash('sha256').update(await readFile(join(out, file))).digest('hex'), tool: 'Playwright system Chrome screenshot', purpose: name, capturedAt: new Date().toISOString(), rights: 'Local project UI verification capture; underlying assets retain existing provenance; no AI image generation' }); }
async function scrollState(p) { return p.evaluate(() => { const e = document.querySelector('#experience'), r = document.querySelector('#chapter-title').getBoundingClientRect(); return { top: e.scrollTop, windowY: scrollY, titleTop: r.top, titleBottom: r.bottom, paneTop: e.getBoundingClientRect().top }; }); }
async function down(p) { await p.evaluate(() => { const e = document.querySelector('#experience'); e.scrollTop = e.scrollHeight; }); const s = await scrollState(p); assert(s.top > 20, 'fixture must scroll'); return s; }
try {
  for (let i = 0; i < 4; i++) await open(i);
  const [host, guest, other, future] = pages;
  await start(); await choose(host, 'first', 0, true); await abort('first');
  await start(); await toBranch();
  // Memo failure is immediate, survives a changed peer snapshot/reopen, and clears only on actual retry success.
  await host.evaluate(() => { window.qaFail = true; }); await memo(host); await edit(host, '#private-memo', 'PRIVATE-MEMO-REVIEW');
  while (await guest.locator('[data-action="discussion-next"]').count()) await click(guest, 'discussion-next');
  await command(guest, 'read'); await poll(host); await retained(host, '#private-memo', 'PRIVATE-MEMO-REVIEW');
  assert.match(await host.locator('#memo-status').innerText(), /보관하지 못/); await host.keyboard.press('Escape'); await memo(host);
  assert.equal(await host.inputValue('#private-memo'), 'PRIVATE-MEMO-REVIEW'); assert.match(await host.locator('#memo-status').innerText(), /보관하지 못/);
  await host.keyboard.press('Escape'); await retry(host, 'memo', 'PRIVATE-MEMO-REVIEW'); await memo(host); assert.doesNotMatch(await host.locator('#memo-status').innerText(), /보관하지 못/); await host.keyboard.press('Escape');
  // Future schema permits new writing only in memory and must explain that it cannot be saved.
  await memo(future); await edit(future, '#private-memo', 'PRIVATE-FUTURE-MEMO'); await poll(future);
  assert.match(await future.locator('#memo-status').innerText(), /새 글은 보관하지 못/); await future.keyboard.press('Escape'); await memo(future);
  assert.match(await future.locator('#memo-status').innerText(), /새 글은 보관하지 못/); assert.equal(await future.inputValue('#private-memo'), 'PRIVATE-FUTURE-MEMO'); await future.keyboard.press('Escape');
  assert.equal(await future.locator('[data-action="retry-discussion-save"]').count(), 0);
  assert.equal(await future.evaluate(() => localStorage.getItem('iyagi-discussion-records-v2')), futureRaw);
  assert.deepEqual(await future.evaluate(() => window.qaV2Writes), []);
  proof.checks.push({ futureSchema: true, newWritingExplicitlyUnsaved: true, originalBytesUnchanged: true, writes: 0 });
  for (const p of [host, other, future]) { while (await p.locator('[data-action="discussion-next"]').count()) await click(p, 'discussion-next'); await command(p, 'read', '', p === host); }
  for (const p of pages) await p.locator('.discussion-results').waitFor();
  // Small viewport, enlarged reading: actual shared turn starts visibly for host and guest.
  for (const p of [host, guest]) { await p.setViewportSize({ width: 360, height: 560 }); await p.evaluate(() => document.documentElement.style.setProperty('--read-scale', 1.25)); await down(p); }
  let shared = (await snapshot(host)).current.page;
  await command(host, 'compare-page', `[data-page="${shared + 1}"]`, true); await poll(guest);
  for (const p of [host, guest]) { const s = await scrollState(p); assert.equal(s.top, 0); assert(s.titleTop >= s.paneTop - 1 && s.titleBottom <= 560); assert.equal(await p.evaluate(() => document.activeElement.id), 'chapter-title'); proof.checks.push({ sharedTurn: pages.indexOf(p) === 0 ? 'host' : 'guest', ...s }); }
  await capture(guest, 'shared-page-start-360-125');
  // Reverse shared turn while guest edits an open memo: preserve panel node, caret, and reading scroll.
  await guest.evaluate(() => { document.querySelector('#experience').scrollTop = 80; }); await memo(guest);
  await guest.evaluate(() => { const e = document.querySelector('#private-memo'); e.focus(); e.setSelectionRange(0, 0); window.qaPanelMemo = e; });
  const panelScroll = await scrollState(guest);
  await command(host, 'compare-page', `[data-page="${shared}"]`, true); await poll(guest);
  assert(await guest.evaluate(() => { const e = document.querySelector('#private-memo'); return document.querySelector('#tools-dialog').open && e === window.qaPanelMemo && document.activeElement === e && e.selectionStart === 0 && e.selectionEnd === 0; }));
  assert.equal((await scrollState(guest)).top, panelScroll.top); await guest.keyboard.press('Escape');
  proof.checks.push({ sharedTurnWithOpenPanel: true, panelNodeCaretFocusAndScrollPreserved: true });
  // Opening a panel while my own command is pending must override stale pendingRoomFocus.
  let releaseCommand;
  const commandGate = new Promise(resolve => { releaseCommand = resolve; });
  await host.route('**/api/rooms/*/commands', async route => { if (route.request().postDataJSON().type === 'compare-page') await commandGate; await route.continue(); });
  const pendingTurn = command(host, 'compare-page', `[data-page="${shared + 1}"]`);
  await host.evaluate(async () => { const r = (await import('/room-client.js')).roomClient; const deadline = Date.now() + 10000; while (!r.busy) { if (Date.now() > deadline) throw Error('command did not start'); await new Promise(resolve => setTimeout(resolve, 10)); } });
  await memo(host);
  await host.evaluate(() => { const e = document.querySelector('#private-memo'); e.focus(); e.setSelectionRange(4, 9); window.qaPendingMemo = e; });
  releaseCommand(); await pendingTurn; await host.unroute('**/api/rooms/*/commands');
  assert(await host.evaluate(() => { const e = document.querySelector('#private-memo'); return document.querySelector('#tools-dialog').open && e === window.qaPendingMemo && document.activeElement === e && e.selectionStart === 4 && e.selectionEnd === 9; }));
  await host.keyboard.press('Escape'); await poll(guest);
  proof.checks.push({ ownCommandPendingPanel: true, stalePendingFocusDidNotStealPanelCaret: true });
  // Last compare page, then a peer ack must preserve reading position/focus for both readers.
  while (!await host.locator('[data-command="compare-done"]').count()) { shared = (await snapshot(host)).current.page; await command(host, 'compare-page', `[data-page="${shared + 1}"]`, true); }
  for (const p of pages.slice(1)) await poll(p);
  const beforeAck = [];
  for (const p of [host, guest]) { await p.locator('#chapter-title').focus(); beforeAck.push(await down(p)); }
  await command(other, 'compare-done', '', true); await Promise.all([poll(host), poll(guest)]);
  for (const [i, p] of [host, guest].entries()) { assert.equal((await scrollState(p)).top, beforeAck[i].top); assert.equal(await p.evaluate(() => document.activeElement.id), 'chapter-title'); }
  proof.checks.push({ samePagePeerAck: true, hostGuestScrollAndValidFocusPreserved: true });
  await host.locator('.discussion-traces > summary').focus(); await guest.locator('.chapter-nav a[href="#records"]').focus();
  const semanticScroll = await Promise.all([host, guest].map(scrollState));
  await command(future, 'compare-done', '', true); await Promise.all([poll(host), poll(guest)]);
  assert(await host.locator('.discussion-traces > summary').evaluate(e => document.activeElement === e));
  assert(await guest.locator('.chapter-nav a[href="#records"]').evaluate(e => document.activeElement === e));
  for (const [i, p] of [host, guest].entries()) assert.equal((await scrollState(p)).top, semanticScroll[i].top);
  proof.checks.push({ samePagePeerCompareSemanticFocus: true, traceSummary: true, guestLink: true, scrollPreserved: true });
  await command(host, 'compare-done', '', true); await command(guest, 'compare-done'); await command(host, 'open-wrap');
  for (const p of [host, guest]) { await p.setViewportSize({ width: 1024, height: 768 }); await p.evaluate(() => document.documentElement.style.setProperty('--read-scale', 1)); }
  await chooseInterpretation(host);
  await host.evaluate(() => { window.qaFail = true; }); await mobileFailure(host, '#room-reflection', 'PRIVATE-ROOM-REFLECTION');
  await chooseInterpretation(guest); await click(guest, 'group-finish'); await guest.locator('.finish-actions').waitFor();
  await poll(host); await retained(host, '#room-reflection', 'PRIVATE-ROOM-REFLECTION'); await retry(host, 'reflection', 'PRIVATE-ROOM-REFLECTION');
  assert(await host.evaluate(() => document.querySelector('#room-reflection') === window.qaEditable));
  await host.locator('[data-action="group-finish"]').focus(); await host.keyboard.press('Enter'); await settle(host); await host.locator('.finish-actions').waitFor();
  assert.equal(await host.evaluate(() => document.activeElement.id), 'chapter-title'); proof.checks.push({ ownAction: 'group-finish', focus: 'chapter-title' });
  await click(future, 'open-original'); await click(future, 'interpret'); await future.locator('[name="interpretation"]').first().check(); await click(future, 'think'); await edit(future, '#room-reflection', 'PRIVATE-FUTURE-REFLECTION');
  assert.match(await future.locator('.discussion-save-warning').innerText(), /새 글은 보관하지 못/);
  assert.equal(await future.evaluate(() => localStorage.getItem('iyagi-discussion-records-v2')), futureRaw);
  await capture(host, 'wrap-saved-after-retry'); await abort('wrap');
  // A second real branch supplies the second v2 record needed by the private comparison form.
  await start(); await toBranch();
  while (await host.locator('[data-action="discussion-next"]').count()) await click(host, 'discussion-next');
  await command(host, 'read');
  const records = await host.evaluate(() => JSON.parse(localStorage.getItem('iyagi-discussion-records-v2')).attempts);
  const current = records.at(-1), previous = records.find(r => r.id !== current.id && r.actions.length);
  assert(previous); await host.goto(`${origin}/#compare:${encodeURIComponent(current.id)}:${encodeURIComponent(previous.id)}:thought`); await host.locator('#comparison-reflection').waitFor();
  await host.evaluate(() => { window.qaFail = true; }); await mobileFailure(host, '#comparison-reflection', 'PRIVATE-COMPARISON-REFLECTION');
  while (await guest.locator('[data-action="discussion-next"]').count()) await click(guest, 'discussion-next'); await command(guest, 'read'); await poll(host);
  await retained(host, '#comparison-reflection', 'PRIVATE-COMPARISON-REFLECTION'); await retry(host, 'reflection', 'PRIVATE-COMPARISON-REFLECTION');
  assert(await host.evaluate(() => document.querySelector('#comparison-reflection') === window.qaEditable));
  // Stance has the same synchronous failure boundary as text input, without replacing the radio or textarea.
  await mobileFailure(host, '[name="comparison-stance"][value="확장"]', '', true);
  const stance = await host.evaluate(() => {
    window.qaFail = true;
    const radio = document.querySelector('[name="comparison-stance"][value="확장"]'), text = document.querySelector('#comparison-reflection');
    radio.focus(); radio.checked = true; radio.dispatchEvent(new Event('change', { bubbles: true }));
    return { radioSame: radio === document.querySelector('[name="comparison-stance"][value="확장"]'), textSame: text === window.qaEditable, focused: document.activeElement === radio, warning: document.querySelector('.discussion-save-warning')?.textContent };
  });
  assert(stance.radioSame && stance.textSame && stance.focused); assert.match(stance.warning, /보관하지 못/); await poll(host);
  assert.match(await host.locator('.discussion-save-warning').innerText(), /보관하지 못/); await retry(host, 'stance', '확장'); proof.checks.push({ stance: true, immediateWarning: true, validRadioFocusAndTextDOMPreserved: true });
  await capture(host, 'comparison-saved-after-retry');
  // A separate v2 preserve warning must never become an input-local v1 save status.
  await future.goto(`${origin}/#compare:legacy-compare-fixture:legacy-byte-fixture:thought`); await future.locator('#comparison-reflection').waitFor();
  assert.equal(await future.locator('.discussion-input-status').count(), 0);
  assert.equal(await future.locator('#comparison-reflection[aria-describedby], [name="comparison-stance"][aria-describedby]').count(), 0);
  assert.match(await future.locator('.discussion-save-warning').innerText(), /새 글은 보관하지 못/);
  await future.goto(`${origin}/#story`); await click(future, 'open-original'); await click(future, 'interpret'); await click(future, 'think'); await future.locator('#reflection').waitFor();
  assert.equal(await future.locator('.discussion-input-status, #reflection[aria-describedby]').count(), 0);
  proof.checks.push({ unrelatedV2FailureOnV1Screens: true, soloAndComparisonLocalStatusAbsent: true, v1BytesUnchanged: true });
  // Every context keeps the exact pre-existing v1 bytes, with no writes; no private text reaches any room POST.
  for (const p of pages) { assert.equal(await p.evaluate(() => localStorage.getItem('iyagi-attempts-v1')), v1Raw); assert.deepEqual(await p.evaluate(() => window.qaV1Writes), []); }
  assert.equal(await future.evaluate(() => localStorage.getItem('iyagi-discussion-records-v2')), futureRaw); assert.deepEqual(await future.evaluate(() => window.qaV2Writes), []);
  assert(!JSON.stringify(proof.posts).includes('PRIVATE-')); assert(!proof.posts.some(r => ['memo', 'reflection', 'stance'].some(k => Object.hasOwn(r.body, k))));
  assert.deepEqual(proof.errors, []); proof.checks.push({ v1BytesPreserved: true, v1Writes: 0, privateTextPOSTs: 0 }); proof.result = 'pass';
} catch (error) {
  proof.result = 'fail'; proof.error = error.stack; console.error(error);
  for (const [i, p] of pages.entries()) if (!p.isClosed()) await capture(p, `failure-${i}`).catch(() => {});
} finally {
  proof.finishedAt = new Date().toISOString(); await writeFile(join(out, 'evidence.json'), JSON.stringify(proof, null, 2));
  await writeFile(join(out, 'capture-provenance.json'), JSON.stringify(proof.captures, null, 2)); await browser.close();
}
console.log(JSON.stringify({ result: proof.result, checkCount: proof.checks.length, error: proof.error }, null, 2));
process.exit(proof.result === 'pass' ? 0 : 1);
