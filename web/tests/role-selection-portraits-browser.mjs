import assert from 'node:assert/strict';
import {rolePaths} from '../dist/role-paths.js';
import { connectedEntry } from '../dist/connected-entry.js';
import { soloRoleBriefing } from '../dist/solo-role-briefing.js';
import { editorialData } from '../dist/editorial-copy.js';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { chromium, webkit } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { getEpisode } from '../dist/episode-registry.js';
import { openSoloBook } from './book-selection-journey.mjs';

const out = process.env.IYAGI_QA_OUTPUT;
assert(out);
await mkdir(out, { recursive: true });
const candidate = process.env.IYAGI_PORTRAIT_CANDIDATE;
const selection = candidate && JSON.parse(await readFile(join(candidate, 'gpt/preview-selection.json'), 'utf8'));
const server = createServer({ store: new RoomStore() });
await new Promise(done => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}`;
const useWebKit = process.env.IYAGI_BROWSER === 'webkit';
const browser = useWebKit ? await webkit.launch() : await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const proof = { origin, candidate: candidate || null, scope: (useWebKit ? 'WebKit' : 'Chrome') + ' viewport and touch emulation', cases: [], errors: [], screenshots: [] };
try {
  for (const [width, height] of [[1180, 820], [820, 1180], [1366, 768], [390, 844]]) for (const scale of [100, 125]) {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 1300, reducedMotion: 'reduce' });
    await context.addInitScript(scale => localStorage.setItem('iyagi-reading-settings', JSON.stringify({ scale })), scale);
    const page = await context.newPage();
    page.on('pageerror', e => proof.errors.push(e.message));
    if (candidate) {
      for (const name of ['book-selection.css', 'study-entry.css']) await page.route(`**/${name}`, async route => route.fulfill({ contentType: 'text/css', body: await readFile(join(candidate, 'candidate', name), 'utf8') }));
      for (const item of selection.cases) {
        const file = item.webp.split('/').at(-1);
        await page.route(`**/assets/portraits/${file}`, route => route.fulfill({ contentType: 'image/webp', path: resolve(item.webp) }));
      }
    }
    for (const id of ['palace-draft-v4', 'honggildong-v3', 'happy-prince-v1', 'everlasting-shirt-v1', 'emperor-clothes-v1']) {
      await page.goto(origin);
      await page.locator('[data-mode="solo"]').click();
      await openSoloBook(page, id);
      await page.evaluate(() => document.fonts.ready);
      const roles = getEpisode(id).roles.filter(r=>!rolePaths[id].reading.includes(r.id));
      for (const role of roles) {
        const input = page.locator(`[name="role"][value="${role.id}"]`);
        const profile = page.getByRole('dialog', { name: role.name + '의 처지', exact: true });
        assert.equal(await page.locator('.role-option').getByText('걸리는 것', { exact: true }).count(), 0);
        if (width < 1300) await input.tap();
        else { await input.focus(); await page.keyboard.press('Enter'); }
        await profile.waitFor();
        const facts = editorialData(connectedEntry(id, role.id)?.briefing ?? soloRoleBriefing(id, role.id)).frame;
        assert.deepEqual(await profile.locator('dt').allTextContents(), ['내가 아는 일', '걸리는 것']);
        assert.deepEqual(await profile.locator('dd').allTextContents(), [facts.known, facts.constraint]);
        assert(await profile.locator('[data-action=start-solo]').isVisible());
        if (width === 1366) await page.keyboard.press('Escape');
        else await profile.getByRole('button', { name: '다른 인물 보기' }).click();
        await profile.waitFor({ state: 'hidden' });
        assert(await input.evaluate(el => document.activeElement === el));
        const result = await page.locator(`.solo-book-details [data-portrait="${role.id}"]`).evaluate(async element => {
          const style = getComputedStyle(element);
          const src = style.backgroundImage.match(/url\(["']?(.*?)["']?\)/)?.[1];
          const image = new Image(); image.src = src || ''; await image.decode();
          const rect = element.getBoundingClientRect();
          const label = element.closest('label'); const box = label.getBoundingClientRect();
          return { src, width: rect.width, height: rect.height, naturalWidth: image.naturalWidth, fontSize: style.fontSize, border: style.borderTopWidth, reachable: label.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)) };
        });
        assert(result.src?.includes('/assets/portraits/'), `${role.id} has a portrait`);
        assert(result.naturalWidth > 0 && result.width > 0 && result.height > 0);
        assert.equal(result.fontSize, '0px', `${role.id} hides its initial`);
        assert.equal(result.border, '0px', `${role.id} removes the placeholder box`);
        assert(result.reachable, `${role.id} can be selected`);
        assert(await input.isChecked());
        assert((await page.locator('[data-action="start-solo"]').textContent()).includes(role.name));
        proof.cases.push({ episode: id, role: role.id, width, height, scale, ...result });
      }
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      if (['happy-prince-v1', 'everlasting-shirt-v1', 'emperor-clothes-v1'].includes(id) && scale === 100) {
        const filename = `${id}-${width}.png`;
        await page.screenshot({ path: join(out, filename), fullPage: true });
        proof.screenshots.push(filename);
      }
    }
    await context.close();
  }
  const tablet = await browser.newPage({ viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce' });
  await tablet.goto(origin + '/#solo');
  await openSoloBook(tablet, 'palace-draft-v4');
  await tablet.evaluate(() => document.fonts.ready);
  const card = tablet.locator('.role-option:has(input:checked)');
  const introduction = card.locator('.role-card-stake');
  assert(await introduction.isVisible());
  assert.equal(await tablet.getByText(await introduction.innerText(), { exact: true }).count(), 1,
    'the selected introduction appears once in the role picker');
  assert(await card.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
  await tablet.close();
  assert.deepEqual(proof.errors, []);
  proof.result = 'pass';
} catch (error) {
  proof.result = 'fail'; proof.error = error.stack; process.exitCode = 1;
  console.error(error);
} finally {
  await writeFile(join(out, 'evidence.json'), JSON.stringify(proof, null, 2));
  await browser.close(); server.closeAllConnections(); await new Promise(done => server.close(done));
}
