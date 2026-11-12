import { openSoloBook, ensureSoloBook } from './book-selection-journey.mjs';
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { episodes } from '../dist/episode-registry.js';
import { chooseInterpretation } from './reading-steps.mjs';

const run = process.argv[2];
if (!run) throw Error('Pass a run started by .claude/skills/verify/scripts/launch.sh');
const state = join(process.env.TMPDIR || tmpdir(), 'iyagi-verify', run);
const origin = `http://127.0.0.1:${(await readFile(join(state, 'port'), 'utf8')).trim()}`;
const out = join((await readFile(join(state, 'out'), 'utf8')).trim(), 'scene-art');
await mkdir(out, { recursive: true });
const proof = { run, origin, startedAt: new Date().toISOString(), assets: [], journeys: [], violations: [], pageErrors: [] };
const layouts = [
  { name: 'desktop', width: 1366, height: 768 },
  { name: 'tablet', width: 1024, height: 768 },
  { name: 'mobile', width: 390, height: 844 },
];
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const activeAttempt = page => page.evaluate(() => {
  const library = JSON.parse(localStorage.getItem('iyagi-attempts-v1'));
  return library.attempts.find(attempt => attempt.id === library.activeId);
});
const click = (page, action) => page.locator(`[data-action="${action}"]`).click();
function expect(value, message, details) {
  if (!value) proof.violations.push({ message, ...details });
}
async function shot(page, name) {
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await page.screenshot({ path: join(out, `${name}.png`), fullPage: true });
  return `${name}.png`;
}
async function geometry(page, selector) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    document.querySelector('#experience').scrollTop = 0;
    window.scrollTo(0, 0);
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
  const measured = await page.evaluate(() => {
    const pane = document.querySelector('#experience');
    const image = document.querySelector('.scene-illustration img');
    const box = element => {
      const rect = element.getBoundingClientRect();
      return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
    };
    return {
      viewport: { width: innerWidth, height: innerHeight },
      documentWidth: document.documentElement.scrollWidth,
      paper: box(document.querySelector('.book-spread')),
      pane: { ...box(pane), width: pane.clientWidth, height: pane.clientHeight, scrollWidth: pane.scrollWidth, scrollHeight: pane.scrollHeight },
      image: image ? { ...box(image), naturalWidth: image.naturalWidth, naturalHeight: image.naturalHeight, src: image.getAttribute('src') } : null,
      text: { value: document.querySelector('.scene-text').textContent, fontSize: getComputedStyle(document.querySelector('.scene-text')).fontSize },
    };
  });
  const controls = page.locator(selector);
  measured.controls = [];
  for (let index = 0; index < await controls.count(); index++) {
    const control = controls.nth(index);
    await control.scrollIntoViewIfNeeded();
    measured.controls.push(await control.evaluate(element => {
      const rect = element.getBoundingClientRect();
      const pane = document.querySelector('#experience').getBoundingClientRect();
      return {
        text: element.textContent.trim(),
        reachable: rect.width > 0 && rect.height > 0 && rect.top >= pane.top - 1 && rect.bottom <= pane.bottom + 1 && element.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)),
      };
    }));
  }
  await page.locator('#experience').evaluate(element => { element.scrollTop = 0; });
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  measured.imageVisible = await page.locator('.scene-illustration img').evaluate(element => {
    const rect = element.getBoundingClientRect();
    const topElement = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
    return element.checkVisibility() && element === topElement;
  });
  return measured;
}

try {
  for (let index = 1; index <= 8; index++) {
    const src = `assets/scenes/S${String(index).padStart(2, '0')}.webp`;
    const response = await fetch(`${origin}/${src}`);
    assert.equal(response.status, 200, src);
    assert.equal(response.headers.get('content-type'), 'image/webp', src);
    const data = Buffer.from(await response.arrayBuffer());
    assert.equal(data.toString('ascii', 0, 4), 'RIFF', src);
    assert.equal(data.toString('ascii', 8, 12), 'WEBP', src);
    proof.assets.push({ src, status: response.status, bytes: data.length, type: response.headers.get('content-type') });
  }
  for (const episode of episodes) for (const layout of layouts) for (const scale of [1, 2]) for (const role of episode.roles) {
    const name = `${episode.id}-${layout.name}-${scale * 100}-${role.id}`;
    console.log(name);
    const context = await browser.newContext({ viewport: { width: layout.width, height: layout.height }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.on('pageerror', error => proof.pageErrors.push({ name, error: error.message }));
    const journey = { name, episode: episode.id, role: role.id, layout, scale, steps: [] };
    proof.journeys.push(journey);
    try {
      await page.goto(origin);
      await page.locator('[data-mode="solo"]').click();
      await openSoloBook(page, episode.id);
      await page.locator(`[name="role"][value="${role.id}"]`).check();
      assert.equal(await page.locator('.scene-illustration').count(), 0, 'preparation has no scene illustration');
      await click(page, 'start-solo');
      await page.locator('.scene-reading').waitFor();
      if (scale === 2) await page.evaluate(() => document.documentElement.style.setProperty('--read-scale', 2));
      for (const [index, scene] of episode.scenes.entries()) {
        const id = `S${String(index + (episode.id === 'palace-draft-v4' ? 1 : 5)).padStart(2, '0')}`;
        const detail = { name, scene: scene.id, id };
        assert.equal((await activeAttempt(page)).stage, 'scene');
        const image = page.locator('.scene-illustration img');
        assert.equal(await image.count(), 1);
        assert.equal(await image.getAttribute('src'), `assets/scenes/${id}.webp`);
        assert.equal(await image.getAttribute('alt'), '');
        assert.equal(await page.locator('.scene-illustration').getAttribute('aria-hidden'), 'true');
        await image.evaluate(element => element.decode());
        assert.deepEqual(await image.evaluate(element => [element.naturalWidth, element.naturalHeight]), [1168, 880]);
        const manual = role.id === scene.actor;
        const action = manual ? 'confirm' : 'program';
        if (manual) {
          assert(await page.locator('[data-action="confirm"]').isDisabled());
          await page.locator('[name="choice"]').first().check();
          assert(await page.locator('[data-action="confirm"]').isEnabled());
        }
        const measured = await geometry(page, `.choice-card, [data-action="${action}"]`);
        expect(measured.documentWidth <= layout.width + 1 && measured.pane.scrollWidth <= measured.pane.width + 1, 'horizontal overflow', { ...detail, measured });
        if (scale === 1) expect(measured.pane.scrollHeight - measured.pane.height <= 66, 'scene exceeds existing 64px allowance (+2px geometry tolerance)', { ...detail, measured });
        expect(measured.image.width > 0 && measured.image.height > 0 && measured.imageVisible, 'illustration not visible or obscured', { ...detail, measured });
        expect(measured.controls.every(control => control.reachable), 'choice or action obscured', { ...detail, measured });
        const step = { ...detail, manual, measured };
        if (manual || role === episode.roles[0]) step.sceneScreenshot = await shot(page, `${name}-${id}-scene`);
        await click(page, action);
        await page.locator('.chosen-action').waitFor();
        assert.equal(await page.locator('.scene-illustration img').getAttribute('src'), `assets/scenes/${id}.webp`, 'response retains the same scene illustration');
        const responseGeometry = await geometry(page, '[data-action="next"]');
        expect(responseGeometry.paper.width === measured.paper.width, 'scene to response paper width changes', { ...detail, measured, responseGeometry });
        expect(['x', 'y', 'width', 'height'].every(key => responseGeometry.image[key] === measured.image[key]), 'scene to response illustration moves', { ...detail, measured, responseGeometry });
        step.responseGeometry = responseGeometry;
        const saved = await activeAttempt(page);
        assert.equal(saved.stage, 'response');
        assert.equal(saved.actions.length, index + 1);
        if (manual) assert.equal(saved.actions[index], scene.choices[0].id);
        if (index === 0) {
          await page.reload();
          await page.locator('.chosen-action').waitFor();
          if (scale === 2) await page.evaluate(() => document.documentElement.style.setProperty('--read-scale', 2));
          assert.deepEqual(await activeAttempt(page), saved, 'confirmed actions survive reload');
          assert.equal(await page.locator('.scene-illustration img').getAttribute('src'), `assets/scenes/${id}.webp`, 'reloaded response retains the same scene illustration');
          if (role === episode.roles[0]) step.responseScreenshot = await shot(page, `${name}-${id}-response`);
        }
        journey.steps.push(step);
        await click(page, 'next');
      }
      assert.equal((await activeAttempt(page)).stage, 'compare');
      assert.equal(await page.locator('.scene-illustration').count(), 0);
      await chooseInterpretation(page);
      assert.equal(await page.locator('.scene-illustration').count(), 0);
      await click(page, 'finish');
      assert.equal((await activeAttempt(page)).stage, 'finish');
      assert.equal(await page.locator('.scene-illustration').count(), 0);
      journey.completed = true;
    } catch (error) {
      journey.error = error.stack;
      journey.failureScreenshot = await shot(page, `${name}-failure`);
      proof.violations.push({ name, message: error.message });
    } finally {
      await context.close();
      await writeFile(join(out, 'evidence.json'), JSON.stringify(proof, null, 2));
    }
  }
  assert.deepEqual(proof.pageErrors, [], 'page errors');
  assert.deepEqual(proof.violations, [], 'scene illustration layout/flow failures; see evidence.json');
  proof.passed = true;
} catch (error) {
  proof.passed = false;
  proof.error = error.stack;
  process.exitCode = 1;
} finally {
  proof.finishedAt = new Date().toISOString();
  await writeFile(join(out, 'evidence.json'), JSON.stringify(proof, null, 2));
  await browser.close();
}
console.log(JSON.stringify({ passed: proof.passed, journeys: proof.journeys.length, violations: proof.violations.length, pageErrors: proof.pageErrors.length, evidence: join(out, 'evidence.json') }));
