import { openSoloBook, ensureSoloBook } from './book-selection-journey.mjs';
import { readingLayout } from './reading-layout.mjs';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const output = fileURLToPath(new URL('../../output/development/phase-7/presentation-proof/', import.meta.url));
await mkdir(output, { recursive: true });
const origin = process.env.IYAGI_PREVIEW_URL || 'http://127.0.0.1:4173';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' });
const errors = [], results = [];
page.on('pageerror', error => errors.push(error.message));
try {
  await page.goto(`${origin}/theme-preview.html`);
  for (const theme of ['korean-tale', 'world-tale', 'modern-literature']) {
    await page.locator(`[data-theme="${theme}"]`).click();
    assert.equal(await page.locator('body').getAttribute('data-book-theme'), theme);
    await page.evaluate(() => document.fonts.ready);
    assert(await page.evaluate(theme => document.fonts.check('20px "' + (theme === 'world-tale' ? 'Story Hahmlet' : 'Story Myeongjo') + '"', '이야기'), theme), 'reading font must load');
    assert.equal(await page.locator('.book-plate').count(), 0);
    const style = await page.locator('#sample').evaluate(el => ({ accent: getComputedStyle(el).getPropertyValue('--book-accent').trim(), background: getComputedStyle(document.body).backgroundColor, texture: getComputedStyle(document.body).backgroundImage }));
    assert.equal(style.background, { 'korean-tale': 'rgb(230, 212, 179)', 'world-tale': 'rgb(214, 211, 195)', 'modern-literature': 'rgb(251, 250, 247)' }[theme]);
    assert.notEqual(style.texture, 'none');
    results.push({ theme, ...style });
    const ui = await page.evaluate(() => ({
      accent: getComputedStyle(document.body).getPropertyValue('--book-accent').trim(),
      primary: getComputedStyle(document.querySelector('.story-button.primary')).backgroundColor,
      secondary: getComputedStyle(document.querySelector('.story-button.secondary')).color,
      quiet: getComputedStyle(document.querySelector('.story-button.quiet')).color,
      badge: getComputedStyle(document.querySelector('.story-badge')).color,
    }));
    assert.equal(ui.secondary, ui.quiet);
    assert.equal(ui.secondary, ui.badge);
    await page.screenshot({ path: `${output}${theme}.png`, fullPage: true });
    await page.locator('[data-preview-dialog]').first().click();
    await page.keyboard.press('Tab');
    await page.locator('[data-preview-close]').focus();
    const normalFocus = await page.locator('[data-preview-close]').evaluate(el => getComputedStyle(el).outlineColor);
    assert.equal(normalFocus, ui.primary);
    await page.selectOption('#preview-contrast', 'contrast');
    const contrastFocus = await page.locator('[data-preview-close]').evaluate(el => getComputedStyle(el).outlineColor);
    assert.equal(contrastFocus, 'rgb(23, 45, 56)');
    assert.equal(await page.locator('body').evaluate(el => getComputedStyle(el).backgroundImage), 'none');
    assert.equal(await page.locator('#preview-dialog').evaluate(el => getComputedStyle(el).backgroundImage), 'none');
    await page.screenshot({ path: `${output}${theme}-contrast-dialog.png` });
    await page.selectOption('#preview-contrast', 'normal');
    await page.keyboard.press('Escape');
    await page.setViewportSize({ width: 390, height: 844 });
    for (const scale of [1, 2]) {
      await page.evaluate(scale => document.documentElement.style.setProperty('--read-scale', scale), scale);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `preview clips ${theme}/${scale}`);
      await page.locator('[data-preview-dialog]').first().click();
      await page.locator('[data-preview-close]').click();
    }
    await page.screenshot({ path: `${output}${theme}-mobile-enlarged.png`, fullPage: true });
    await page.evaluate(() => document.documentElement.style.setProperty('--read-scale', 1));
    await page.setViewportSize({ width: 1366, height: 768 });
  }
  assert.equal(new Set(results.map(r => r.accent)).size, 3);
  await page.goto(`${origin}/#solo`); await openSoloBook(page);
  await page.locator('.role-picker').waitFor();
  assert.equal(await page.locator('body').getAttribute('data-book-theme'), 'korean-tale');
  assert.equal(await page.locator('.preview-tabs').count(), 0);
  for (const [width, height] of [[1366,768],[1024,768],[957,732],[768,1024],[390,844],[360,740]]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => document.documentElement.style.setProperty('--read-scale', 1));
    await readingLayout(page,{action:'[data-action="start-solo"]'});
    for (const scale of [1.25, 2]) {
      await page.evaluate(scale => document.documentElement.style.setProperty('--read-scale', scale), scale);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `enlargement clips ${width}/${scale}`);
      await page.locator('[data-action="start-solo"]').scrollIntoViewIfNeeded();
      assert(await page.locator('[data-action="start-solo"]').evaluate(el => { const r = el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }));
    }
    await page.evaluate(() => document.documentElement.style.setProperty('--read-scale', 1));
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: `${output}preparation-${width}.png`, fullPage: true });
    results.push(normal);
  }
  await page.locator('[name="role"][value="turtle"]').check();
  assert((await page.locator('.role-detail').textContent()).includes('자라'));
  assert(await page.locator('[name="role"][value="turtle"]').evaluate(el => el === document.activeElement));
  await page.locator('[data-action="start-solo"]').click();
  await page.locator('.scene-reading').waitFor();
  assert.equal(await page.locator('body').getAttribute('data-book-theme'), 'korean-tale');
  await page.goto(origin);
  assert(!(await page.locator('.landing').getAttribute('hidden')));
  assert.equal(await page.locator('#experience').isVisible(), false);
  assert.deepEqual(errors, []);
  await writeFile(`${output}results.json`, JSON.stringify({ passed: true, results, errors }, null, 2));
  console.log('Three distinct paper backgrounds (hanji/parchment/book paper), high contrast removes textures; actual episode uses Korean theme; role focus/selection, unchanged landing, 360–1366px first viewport and enlarged text verified.');
} finally { await browser.close(); }
