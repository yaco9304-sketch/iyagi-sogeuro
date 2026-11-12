import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { episodes } from '../dist/episode-registry.js';
import { openSoloBook } from '../tests/book-selection-journey.mjs';

const output = process.env.IYAGI_QA_OUTPUT;
if (!output) throw Error('IYAGI_QA_OUTPUT required');
await mkdir(output, { recursive: true });
const server = createServer({ store: new RoomStore() });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const result = { scope: 'All twenty current solo roles, actual book and start buttons, beginning and first active scene only. Chrome emulation, not a complete route/content/art-quality approval.', origin, roles: [], errors: [] };
try {
  for (const episode of episodes) for (const role of episode.roles) {
    const context = await browser.newContext({ viewport: { width: 1180, height: 820 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.on('pageerror', error => result.errors.push(error.message));
    const entry = { episode: episode.id, title: episode.title, role: role.id, name: role.name, screens: [] };
    result.roles.push(entry);
    try {
      await page.goto(origin);
      await page.locator('[data-mode="solo"]').click();
      await openSoloBook(page, episode.id);
      await page.locator(`[name="role"][value="${role.id}"]`).check();
      await page.locator('[data-action="start-solo"]').click();
      await page.waitForFunction(() => location.hash !== '#solo');
      const capture = async name => {
        await page.evaluate(() => document.fonts.ready);
        await page.locator('#experience img').evaluateAll(images => Promise.all(images.map(img => img.decode().catch(() => {}))));
        const state = await page.locator('#experience').evaluate(element => ({
          text: element.innerText,
          images: [...element.querySelectorAll('img')].filter(img => img.getClientRects().length).map(img => ({ src: img.getAttribute('src'), alt: img.alt, stageLabel: img.closest('[role="img"]')?.getAttribute('aria-label'), decoded: img.complete && img.naturalWidth > 0 })),
          route: location.hash,
        }));
        const path = join(output, `${episode.id}-${role.id}-${name}.png`);
        await page.screenshot({ path, fullPage: false });
        entry.screens.push({ name, path, ...state });
      };
      await capture('opening');
      if (await page.locator('[data-palace="opening-next"]').count()) {
        await page.locator('[data-palace="opening-next"]').click();
        if (await page.locator('[data-palace="enter"]').count()) await page.locator('[data-palace="enter"]').click();
      } else if (await page.locator('[data-character="begin"]').count()) await page.locator('[data-character="begin"]').click();
      await capture('first-scene');
      entry.captured = true;
    } catch (error) { entry.captured = false; entry.error = error.stack; }
    await context.close();
  }
} finally {
  await writeFile(join(output, 'evidence.json'), JSON.stringify(result, null, 2));
  await browser.close(); server.closeAllConnections(); await new Promise(resolve => server.close(resolve));
}
console.log(`Captured ${result.roles.filter(role => role.captured).length}/${result.roles.length} roles; ${result.errors.length} page errors. This is an audit, not a first-person suitability verdict.`);
if (result.errors.length || result.roles.some(role => !role.captured)) process.exitCode = 1;
if (process.env.IYAGI_REQUIRE_ROLE_EXPERIENCE === '1' && result.roles.some(role => role.screens.at(-1)?.route === '#story')) {
  console.error('A current solo role still enters the legacy observer story instead of the selected character experience.');
  process.exitCode = 1;
}
