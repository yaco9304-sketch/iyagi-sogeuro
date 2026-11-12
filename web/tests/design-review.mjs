import { openRoomCreate } from './room-entry-journey.mjs';
import { ownThought } from './reading-steps.mjs';
import { openSoloBook } from './book-selection-journey.mjs';
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright-core';
import { episodes } from '../dist/episode-registry.js';

// Phase 20 D1–D6 proof. Uses only student clicks on a verify-owned server.
const run = process.argv[2];
assert(run, 'Pass a run started by .claude/skills/verify/scripts/launch.sh');
const state = join(process.env.TMPDIR || tmpdir(), 'iyagi-verify', run);
const origin = `http://127.0.0.1:${(await readFile(join(state, 'port'), 'utf8')).trim()}`;
const out = resolve(process.argv[3] || `output/development/phase-20/tests/${run}`);
await mkdir(join(out, 'shots'), { recursive: true });
const proof = { run, origin, startedAt: new Date().toISOString(), contract: { normalSceneResponseScroll: 64, normalSourceScroll: 'half-page', normalOtherScroll: 0, expandedVerticalScroll: 'allowed', horizontalOverflow: 'forbidden', d3WidthAndImageDelta: 0, contrast: 'all text 4.5:1; actual composited background captures; Phase 18 nominal3 method' }, journeys: [], screenshots: [], transitions: [], violations: [], pageErrors: [] };
proof.captureMode = process.env.IYAGI_DESIGN_GEOMETRY_ONLY ? 'geometry-only; not contrast or full visual proof' : 'full screenshots with composited background pairs';
const flush = () => writeFile(join(out, 'evidence.json'), JSON.stringify(proof, null, 2));
const click = (page, action) => page.locator(`[data-action="${action}"]`).click();
function expect(value, message, details) {
  if (!value) {
    proof.violations.push({ message, ...details });
    console.error(JSON.stringify({ failure: message, ...details }));
  }
}
async function settle(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.querySelectorAll('.scene-illustration img')].map(img => img.decode()));
    await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
  });
}
async function geometry(page) {
  await page.locator('#experience').evaluate(e => { e.scrollTop = 0; });
  await settle(page);
  return page.evaluate(() => {
    const pane = document.querySelector('#experience'), paper = pane.querySelector('.book-spread');
    const box = e => e && ({ x: e.getBoundingClientRect().x, y: e.getBoundingClientRect().y, width: e.getBoundingClientRect().width, height: e.getBoundingClientRect().height });
    const textOverflow = [], walker = document.createTreeWalker(pane, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const n = walker.currentNode, e = n.parentElement;
      if (!n.textContent.trim() || !e.checkVisibility() || e.closest('.sr-only,[aria-hidden="true"],script,style')) continue;
      const range = document.createRange(); range.selectNodeContents(n);
      for (const r of range.getClientRects()) if (r.width > 0 && (r.left < -1 || r.right > innerWidth + 1)) textOverflow.push({ text: n.textContent.trim(), x: r.x, right: r.right });
    }
    const image = pane.querySelector('.scene-illustration img');
    const copy = box(pane.querySelector('.book-copy'));
    const contentBottom = Math.max(copy.y + copy.height, image ? box(image).y + box(image).height : 0) + parseFloat(getComputedStyle(paper).paddingBottom);
    const availableBottom = box(pane).y + pane.clientHeight - parseFloat(getComputedStyle(pane).paddingBottom);
    const resume = pane.querySelector('.resume-card');
    return { viewport: { width: innerWidth, height: innerHeight }, fontStatus: document.fonts.status, scrollTop: pane.scrollTop, pane: { ...box(pane), clientWidth: pane.clientWidth, clientHeight: pane.clientHeight, scrollWidth: pane.scrollWidth, scrollHeight: pane.scrollHeight }, documentWidth: document.documentElement.scrollWidth, contentBottom, availableBottom, resume: resume && { ...box(resume), text: resume.textContent.trim(), background: getComputedStyle(resume).backgroundColor }, paper: { ...box(paper), background: getComputedStyle(paper).backgroundColor, backgroundImage: getComputedStyle(paper).backgroundImage, padding: getComputedStyle(paper).padding }, image: image && { ...box(image), src: image.getAttribute('src') }, plateCount: pane.querySelectorAll('.book-plate').length, virtualBadgeCount: [...pane.querySelectorAll('.story-badge')].filter(e => e.textContent.trim() === '가상 장면').length, workCovers: [...pane.querySelectorAll('.work-cover')].map(e => ({ expanded: e.getAttribute('aria-expanded') === 'true', background: getComputedStyle(e).backgroundColor, border: getComputedStyle(e).borderColor, dialogTrigger: e.getAttribute('aria-haspopup') === 'dialog' })), backdrop: { filter: getComputedStyle(document.body, '::before').filter, background: getComputedStyle(document.body, '::before').backgroundImage }, textOverflow };
  });
}
async function configure(page, variant) {
  if (variant === 'normal') return;
  await page.getByRole('button', { name: '설정', exact: true }).click();
  if (variant === 'contrast') {
    await page.locator('[data-setting-page="reading"]').click();
    await page.selectOption('#reading-background', 'contrast');
  } else {
    await page.locator('#text-size').fill('125');
    await page.locator('#text-size').dispatchEvent('input');
  }
  await page.keyboard.press('Escape');
  if (variant === '200') await page.evaluate(() => document.documentElement.style.setProperty('--read-scale', '2'));
}
async function textRanges(page) {
  return page.evaluate(() => {
    const pane = document.querySelector('#experience'), pr = pane.getBoundingClientRect(), result = [];
    const walker = document.createTreeWalker(pane, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const n = walker.currentNode, e = n.parentElement;
      if (!n.textContent.trim() || !e.checkVisibility() || e.closest('.sr-only,[aria-hidden="true"],script,style')) continue;
      const range = document.createRange(); range.selectNodeContents(n);
      const style = getComputedStyle(e);
      let opacity = 1;
      for (let parent = e; parent; parent = parent.parentElement) opacity *= Number(getComputedStyle(parent).opacity);
      for (const r of range.getClientRects()) {
        const left = Math.max(0, pr.left, r.left), top = Math.max(0, pr.top, r.top), right = Math.min(innerWidth, pr.right, r.right), bottom = Math.min(innerHeight, pr.bottom, r.bottom);
        if (right - left <= 1 || bottom - top <= 1) continue;
        result.push({ text: n.textContent.trim(), color: style.color, opacity, fontSize: parseFloat(style.fontSize), fontWeight: parseFloat(style.fontWeight) || 400, surface: e.closest('.book-spread') ? 'paper' : e.closest('.resume-card') ? 'outside-resume' : 'outside-nav', rect: { x: left, y: top, w: right - left, h: bottom - top }, clipped: r.top < pr.top || r.bottom > pr.bottom });
      }
    }
    for (const e of pane.querySelectorAll('input:not([type="radio"]):not([type="checkbox"]), textarea')) {
      if (!e.value || !e.checkVisibility()) continue;
      const r = e.getBoundingClientRect(), style = getComputedStyle(e);
      const x = Math.max(0, pr.left, r.left + parseFloat(style.paddingLeft) + parseFloat(style.borderLeftWidth));
      const y = Math.max(0, pr.top, r.top + parseFloat(style.paddingTop) + parseFloat(style.borderTopWidth));
      const right = Math.min(innerWidth, pr.right, r.right - parseFloat(style.paddingRight) - parseFloat(style.borderRightWidth));
      const bottom = Math.min(innerHeight, pr.bottom, r.bottom - parseFloat(style.paddingBottom) - parseFloat(style.borderBottomWidth));
      if (right > x && bottom > y) result.push({ text: e.value, color: style.color, opacity: 1, fontSize: parseFloat(style.fontSize), fontWeight: parseFloat(style.fontWeight) || 400, surface: 'paper', controlValue: true, rect: { x, y, w: right - x, h: bottom - y } });
    }
    return result;
  });
}
async function capture(page, name, screen) {
  const pane = page.locator('#experience');
  await pane.evaluate(e => { e.scrollTop = 0; });
  const height = await pane.evaluate(e => e.clientHeight);
  const max = await pane.evaluate(e => e.scrollHeight - e.clientHeight);
  const positions = [0];
  for (let y = Math.max(1, height - 80); y < max; y += Math.max(1, height - 80)) positions.push(y);
  if (max > 0) positions.push(max);
  for (const [index, top] of positions.entries()) {
    await pane.evaluate((e, value) => { e.scrollTop = value; }, top);
    await settle(page);
    await page.mouse.move(0, 0);
    const file = `shots/${name}${index ? `-scroll-${index}` : ''}`;
    const text = await textRanges(page);
    await page.screenshot({ path: join(out, `${file}.png`), animations: 'disabled', caret: 'hide' });
    const hidden = await page.addStyleTag({ content: '#experience, #experience * { color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; caret-color: transparent !important; }' });
    await page.screenshot({ path: join(out, `${file}-background.png`), animations: 'disabled', caret: 'hide' });
    await hidden.evaluate(e => e.remove());
    proof.screenshots.push({ name, screen, file, scrollTop: await pane.evaluate(e => e.scrollTop), text });
  }
  await pane.evaluate(e => { e.scrollTop = 0; });
}
async function screen(page, journey, name, { captureScreen = true } = {}) {
  const measured = await geometry(page), detail = { journey: journey.name, screen: name, measured };
  journey.screens.push({ name, measured });
  expect(measured.fontStatus === 'loaded' && measured.scrollTop === 0, 'measurement before font load or at nonzero scroll', detail);
  expect(measured.pane.scrollWidth <= measured.pane.clientWidth + 1 && measured.documentWidth <= journey.width + 1 && measured.textOverflow.length === 0, 'horizontal overflow', detail);
  if (journey.variant === 'normal') {
    const allowance = /^(scene|response)/.test(name) ? 64 : ['original', 'interpretation', 'thought'].includes(name) ? Math.floor(measured.pane.clientHeight / 2) : 0;
    expect(measured.pane.scrollHeight - measured.pane.clientHeight <= allowance + 2, `normal reading overflow exceeds ${allowance}px (+2 geometry tolerance)`, detail);
  }
  if (name.startsWith('response') && measured.contentBottom <= measured.availableBottom + 2) expect(measured.pane.scrollHeight - measured.pane.clientHeight <= 2, 'F2 short response has gratuitous scroll despite fitting content', detail);
  if (name.startsWith('response') && measured.contentBottom <= measured.availableBottom) expect(measured.pane.scrollHeight === measured.pane.clientHeight, 'F2 fully fitting response must have zero scroll', detail);
  expect(measured.plateCount === 0, 'current illustrated work still renders decorative line plate', detail);
  if (['characters', 'group-entry', 'resume-active', 'resume-finished', 'retry-preparation'].includes(name)) {
    expect(measured.virtualBadgeCount === 0, 'D5 non-scene page has virtual scene badge', detail);
    expect(measured.workCovers.length === 2 && new Set(measured.workCovers.map(cover => cover.background)).size === 1, 'D4 work cover backgrounds differ', detail);
    expect(measured.workCovers.filter(cover => cover.expanded).length === 1 && measured.workCovers.every(cover => cover.dialogTrigger), 'D4 one work dialog must be open', detail);
  }
  if (['resume-active', 'resume-finished', 'retry-preparation'].includes(name)) expect(measured.resume && measured.resume.background === measured.paper.background, 'F1 resume card lacks matching opaque paper background', detail);
  if (/^(scene|response)/.test(name)) expect(measured.virtualBadgeCount === 1, 'D5 scene needs exactly one virtual scene badge', detail);
  if (!/^(scene|response)/.test(name)) expect(measured.image === null, 'non-scene page has scene illustration', detail);
  if (journey.variant === 'contrast') expect(measured.paper.background === 'rgb(255, 255, 255)' && measured.paper.backgroundImage === 'none', 'high contrast paper is not plain white', detail);
  if (captureScreen && !process.env.IYAGI_DESIGN_GEOMETRY_ONLY) await capture(page, `${journey.name}-${name}`, name);
  await flush();
  return measured;
}

const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
try {
  for (const episode of episodes) for (const [width, height] of [[1440, 900], [1024, 768], [390, 844], [360, 740]]) for (const variant of ['normal', 'contrast', '125', '200']) {
    const name = `${episode.id}-${width}x${height}-${variant}`;
    console.log(name);
    const journey = { name, episode: episode.id, width, height, variant, screens: [] };
    proof.journeys.push(journey);
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.on('pageerror', error => proof.pageErrors.push({ name, message: error.message }));
    try {
      await page.goto(origin);
      await configure(page, variant);
      await page.locator('[data-mode="solo"]').click();
      await openSoloBook(page,episode.id);
      await page.locator(`[name="role"][value="${episode.roles[0].id}"]`).check();
      await screen(page, journey, 'characters');
      await click(page, 'start-solo');
      await page.locator('.scene-reading').waitFor();
      await page.locator('.chapter-nav a[href="#"]').click();
      await page.locator('[data-mode="solo"]').click();
      await page.locator('[data-action="resume"]').waitFor();
      await screen(page, journey, 'resume-active');
      await click(page, 'resume');
      for (let index = 0; index < episode.scenes.length; index++) {
        await page.locator('.scene-reading').waitFor();
        const before = await screen(page, journey, `scene-${index + 1}`, { captureScreen: index === 0 });
        if (await page.locator('[name="choice"]').count()) {
          await page.locator('[name="choice"]').first().check();
          await click(page, 'confirm');
        } else await click(page, 'program');
        await page.locator('.chosen-action').waitFor();
        const after = await screen(page, journey, `response-${index + 1}`, { captureScreen: index === 0 });
        const delta = { paperWidth: after.paper.width - before.paper.width, image: before.image && after.image ? Object.fromEntries(['x', 'y', 'width', 'height'].map(key => [key, after.image[key] - before.image[key]])) : null };
        const transition = { journey: name, scene: episode.scenes[index].id, before, after, delta };
        proof.transitions.push(transition);
        if (delta.paperWidth !== 0 || !delta.image || Object.values(delta.image).some(value => value !== 0)) {
          transition.failureScreenshot = `shots/${name}-transition-${index + 1}-failure.png`;
          await page.screenshot({ path: join(out, transition.failureScreenshot), fullPage: true });
        }
        expect(delta.paperWidth === 0, 'D3 paper width changed', transition);
        expect(delta.image && Object.values(delta.image).every(value => value === 0) && before.image.src === after.image.src, 'D3 illustration moved or changed', transition);
        await click(page, 'next');
      }
      await screen(page, journey, 'retrospect');
      await click(page, 'open-original');
      await screen(page, journey, 'original');
      await ownThought(page);
      await screen(page, journey, 'interpretation');

      await page.locator('#reflection').fill('인물의 말을 다시 읽고 생각했어요.');
      await screen(page, journey, 'thought');
      await click(page, 'reading-reason');
      await click(page, 'finish');
      await page.locator('.finish-actions').waitFor();
      await screen(page, journey, 'finish');
      await click(page, 'retry');
      await page.locator('[data-action="cancel-retry"]').waitFor();
      await screen(page, journey, 'retry-preparation');
      await click(page, 'cancel-retry');
      await page.locator('.finish-actions').waitFor();
      await page.locator('.chapter-nav a[href="#"]').click();
      await page.locator('[data-mode="solo"]').click();
      await page.locator('.resume-card [data-action="read-record"]').waitFor();
      await screen(page, journey, 'resume-finished');
      await page.locator('.chapter-nav a[href="#"]').click();
      await page.locator('[data-class-entry]').click();await page.locator('.class-entry-footer a[href="#group"]').click();
      await openRoomCreate(page, episode.id);
      await screen(page, journey, 'group-entry');
      const input = await page.locator('#room-nickname').evaluate(e => { const s = getComputedStyle(e); return { height: e.getBoundingClientRect().height, borderTop: s.borderTopWidth, borderLeft: s.borderLeftWidth, borderRight: s.borderRightWidth, borderBottom: s.borderBottomWidth }; });
      journey.nicknameInput = input;
      expect(input.height >= 48 && input.borderTop === '0px' && input.borderLeft === '0px' && input.borderRight === '0px' && parseFloat(input.borderBottom) > 0, 'D6 nickname input lacks underline or 48px height', { journey: name, input });
      journey.completed = true;
    } catch (error) {
      journey.error = error.stack;
      await page.screenshot({ path: join(out, 'shots', `${name}-failure.png`), fullPage: true });
      expect(false, error.message, { journey: name, failureScreenshot: `shots/${name}-failure.png` });
    } finally {
      await context.close();
      await flush();
    }
  }
} finally {
  proof.finishedAt = new Date().toISOString();
  proof.passed = proof.violations.length === 0 && proof.pageErrors.length === 0 && proof.journeys.length === 32 && proof.journeys.every(j => j.completed);
  await flush();
  await browser.close();
}
console.log(JSON.stringify({ passed: proof.passed, journeys: proof.journeys.length, transitions: proof.transitions.length, captures: proof.screenshots.length, violations: proof.violations.length, pageErrors: proof.pageErrors.length, evidence: join(out, 'evidence.json') }));
if (!proof.passed) process.exitCode = 1;
