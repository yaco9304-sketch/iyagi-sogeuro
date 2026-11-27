import { dismissUnexpectedReactionFilms, openDecision, sendAction } from './ensemble-student-journey.mjs';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { openSoloBook, selectSoloRole } from './book-selection-journey.mjs';
import { episodes } from '../dist/episode-registry.js';
import { rolePaths } from '../dist/role-paths.js';

const out = process.env.IYAGI_QA_OUTPUT; assert(out); await mkdir(out, { recursive: true });
const base = process.env.IYAGI_USB_INDEX ? pathToFileURL(process.env.IYAGI_USB_INDEX).href : new URL('../build/usb/index.html', import.meta.url).href;
const browser = await chromium.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const p = await browser.newPage({ viewport: { width: 1366, height: 900 }, reducedMotion: 'reduce' });
const errors = [], checks = [], network = [];
p.on('pageerror', error => errors.push(error.message));
p.on('request', request => { if (/^https?:/.test(request.url())) network.push(request.url()); });
async function readEntry() {
  while (await p.locator('[data-first-reading=next]').count()) await p.locator('[data-first-reading=next]').click();
  if (await p.locator('[data-first-reading=start]').count()) await p.locator('[data-first-reading=start]').click();
  for (let n = 0; n < 15 && await p.locator('[data-conversation=next]:visible').count(); n++) await p.locator('[data-conversation=next]').click();
}
try {
  await dismissUnexpectedReactionFilms(p);
  for (const episode of episodes) for (const role of episode.roles) {
    await p.goto(base + '#solo'); await openSoloBook(p, episode.id);
    if (rolePaths[episode.id].reading.includes(role.id)) {
      await selectSoloRole(p, rolePaths[episode.id].main);
      if (episode.id === 'happy-prince-v1') {
        await p.locator('[data-action=start-solo]').click();
        await p.waitForURL(/ensemble\.html/);
        await p.locator('[data-first-reading=start], #stage-title').first().waitFor();
        await readEntry();
        const confirm = p.locator('[data-do=confirm-role]');
        if (await confirm.count()) await confirm.click();
        const original = p.locator('#reading');
        await p.locator('#open-reading').click();
        await original.locator('.prince-original-more > summary').click();
        await original.locator(`[data-action=perspective-reading][data-role="${role.id}"]`).click();
        assert((await original.locator('article:visible').innerText()).length > 50);
        await original.getByRole('button', { name: '읽던 대목으로 돌아가기' }).click();
        await p.keyboard.press('Escape');
        await original.waitFor({ state: 'hidden' });
        checks.push({ episode: episode.id, role: role.id, localFile: true, originalPerspectiveFromStoryReader: true });
        continue;
      }
      await p.locator(`[data-action=perspective-reading][data-role="${role.id}"]`).click();
      await p.locator('.perspective-reader:modal').waitFor(); assert((await p.locator('.perspective-reader:modal').innerText()).length > 50);
      checks.push({ episode: episode.id, role: role.id, localFile: true, originalPerspectiveReading: true });
      await p.locator('[data-perspective=close]').click(); continue;
    }
    await selectSoloRole(p, role.id);
    const start = p.locator('[data-action=start-solo]'); await start.click();
    await p.waitForFunction(() => location.pathname.endsWith('/ensemble.html') || location.hash.startsWith('#character-experience:') || location.hash === '#tokki-experience');
    if (new URL(p.url()).pathname.endsWith('/ensemble.html')) {
      await p.locator('[data-first-reading=next],[data-first-reading=start],#stage-title').first().waitFor(); await readEntry();
      for (let n = 0; n < 8 && !await p.locator('#act, [data-turn-phase=reading]').count(); n++) {
        if (await p.locator('[data-do=confirm-role]').count()) await p.locator('[data-do=confirm-role]').click();
        else await p.locator('[data-do=npc]').click();
      }
      await openDecision(p); await p.locator('[name=action]').first().check(); await sendAction(p);
      await p.locator('.scene-figure img, .portrait img').first().evaluate(image => image.decode());
      const text = await p.locator('#ensemble').innerText(); assert(text.length > 50);
      await p.reload(); await p.locator('#stage-title').waitFor(); assert.equal(await p.locator('#ensemble').innerText(), text);
      checks.push({ episode: episode.id, role: role.id, localFile: true, connectedExperience: true, actualAction: true, imageLoaded: true, reload: true });
    } else {
      await p.locator('[data-first-reading=next],[data-first-reading=start],[data-character=begin],[data-conversation=next]').first().waitFor();
      await readEntry(); if (await p.locator('[data-character=begin]').count()) await p.locator('[data-character=begin]').click(); await readEntry();
      await p.locator('[name=character-action]:visible').first().check(); await p.locator('[data-character=commit]').click();
      await p.locator('.palace-stage img').first().evaluate(image => image.decode());
      checks.push({ episode: episode.id, role: role.id, localFile: true, legacyExperience: true, actualAction: true, imageLoaded: true });
    }
  }
  await p.goto(base + '#reading-preview'); await p.locator('[data-reader=next]').click(); assert(await p.locator('[data-reader-position]').count()); checks.push({ embeddedReader: true });
  for (const route of ['#group', '#class']) { await p.goto(base + route); assert((await p.locator('#experience').innerText()).includes('서버 실행이 필요')); checks.push({ route, serverNeededGuard: true }); }
  for (const name of ['ensemble.html?class=123456', 'ensemble.html?teacher=1', 'teacher.html']) {
    await p.goto(new URL(name, base).href); await p.getByRole('heading', { name: /서버 실행이 필요/ }).waitFor(); checks.push({ route: name, serverNeededGuard: true });
  }
  assert.deepEqual(errors, []); assert.deepEqual(network, []);
  console.log(JSON.stringify({ passed: true, roles: 20, connectedRoles: checks.filter(c => c.connectedExperience).length, legacyRoles: checks.filter(c => c.legacyExperience).length, readingRoles: checks.filter(c => c.originalPerspectiveReading).length, embeddedReader: true, serverGuards: 5, externalRequests: 0 }));
} catch (error) {
  process.exitCode = 1; console.error(error); await p.screenshot({ path: out + '/failure.png', fullPage: true }); checks.push({ error: error.stack });
} finally { await writeFile(out + '/evidence.json', JSON.stringify({ checks, errors, network }, null, 2)); await browser.close(); }
