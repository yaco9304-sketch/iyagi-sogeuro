import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { createAttempt } from '../dist/story-engine.js';

const server = createServer({ store: new RoomStore() });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const errors = [];
async function freshPage() {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' });
  page.setDefaultTimeout(12000);
  page.on('pageerror', error => errors.push(error.message));
  return page;
}

try {
  const page = await freshPage();
  const paths = [];
  page.on('request', request => paths.push(new URL(request.url()).pathname));
  await page.goto(origin);
  assert(!paths.some(path => path.startsWith('/assets/shelf/')), 'Untouched landing does not request any shelf art');
  await page.getByRole('button', { name: '설정', exact: true }).click();
  await page.locator('#settings-dialog[open]').waitFor();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: '개인정보처리방침', exact: true }).click();
  await page.locator('#privacy-dialog[open]').waitFor();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: '메뉴 모음', exact: true }).click();
  await page.locator('#teacher-dialog[open]').waitFor();
  await page.keyboard.press('Escape');
  assert(!paths.includes('/react/story-runtime.js'), 'The landing tools do not load the activity runtime');
  assert(!paths.includes('/room-client.js'), 'Fresh landing does not start the room client');
  assert(!paths.some(path => /\/(binding-.*|study-room-empty-v2)\.webp$/.test(path)), 'Shelf artwork waits for shelf entry');

  const solo = page.locator('[data-mode="solo"]');
  await solo.press('Enter');
  await page.locator('[data-action="open-book"]').first().waitFor();
  await page.locator('.solo-book-stage[data-shelf-art="true"]').waitFor();
  assert.equal(new URL(page.url()).hash, '#solo');
  assert(paths.includes('/react/story-runtime.js'));
  assert(!paths.some(path => /^\/ensemble-content-v\d+\.js$/.test(path)), 'The shelf loads bundled story editions');
  assert(paths.includes('/assets/shelf/binding-tokki-v1.webp'));
  await page.goBack();
  await page.waitForFunction(() => document.activeElement === document.querySelector('[data-mode="solo"]'));
  await page.locator('[data-class-entry]').press('Enter');
  await page.locator('#class-code-input').waitFor();
  assert.equal(paths.filter(path => path === '/react/story-runtime.js').length, 1);
  await page.context().close();

  const oldStartup = await freshPage();
  await oldStartup.route('**/story-startup.js', route => route.fulfill({
    contentType: 'text/javascript',
    body: "import './story-app.js';",
  }));
  await oldStartup.goto(origin + '/#solo');
  await oldStartup.getByRole('button', { name: '토끼전', exact: true }).click();
  await oldStartup.locator('#solo-role-dialog[open] .role-option').first().waitFor();
  await oldStartup.context().close();

  const saved = await freshPage();
  const attempt = createAttempt('solo', 'rabbit', null, 'palace-draft-v4');
  await saved.addInitScript(attempt => {
    localStorage.setItem('iyagi-attempts-v1', JSON.stringify({ version: 1, activeId: attempt.id, attempts: [attempt] }));
  }, attempt);
  await saved.goto(origin);
  await saved.getByText('이어 할 이야기와 새 이야기 보기', { exact: true }).waitFor();
  await saved.goto(`${origin}/#story`);
  await saved.locator('.scene-reading').waitFor();
  await saved.context().close();

  const pending = await freshPage();
  await pending.addInitScript(() => {
    sessionStorage.setItem('iyagi-room-pending-v1', JSON.stringify({
      kind: 'entry', entry: 'join', code: '123456', body: { nickname: '친구', requestId: crypto.randomUUID() },
    }));
  });
  const startup = pending.waitForResponse(response => new URL(response.url()).pathname === '/react/story-runtime.js');
  await pending.goto(origin);
  await startup;
  await pending.goto(`${origin}/#group`);
  await pending.getByRole('button', { name: '다시 전하기', exact: true }).waitFor();
  await pending.context().close();

  const slow = await freshPage();
  let releaseImport;
  const delayedImport = new Promise(resolve => { releaseImport = resolve; });
  let importRequests = 0;
  await slow.route('**/react/story-runtime.js', async route => {
    importRequests++;
    await delayedImport;
    await route.continue();
  });
  await slow.goto(origin);
  const loading = slow.locator('[aria-busy=true] .mode-loading');
  await slow.locator('[data-mode="solo"]').press('Enter');
  await slow.locator('[data-mode="solo"]').press('Enter');
  await loading.waitFor();
  assert.equal(await loading.innerText(), '책장을 열고 있어요.');
  await slow.goBack();
  await loading.waitFor({ state: 'hidden' });
  await slow.goto(`${origin}/#class:123456`);
  await loading.waitFor();
  assert.equal(await loading.innerText(), '수업 입구를 열고 있어요.');
  releaseImport();
  await slow.locator('#class-code-input').waitFor();
  assert.equal(await slow.locator('#class-code-input').inputValue(), '123456');
  await loading.waitFor({ state: 'hidden' });
  assert.equal(importRequests, 1);
  await slow.context().close();

  const early = await freshPage();
  let releaseStartup;
  const delayedStartup = new Promise(resolve => { releaseStartup = resolve; });
  await early.route('**/story-startup.js', async route => { await delayedStartup; await route.continue(); });
  await early.goto(origin, {waitUntil:'commit'});
  await early.locator('[data-mode=solo]').click();
  assert.equal(new URL(early.url()).hash, '#solo', 'First tap navigates even before startup is downloaded');
  releaseStartup();
  await early.locator('[data-action=open-book]').first().waitFor();
  await early.context().close();

  const retry = await freshPage();
  await retry.route('**/react/story-runtime.js', route => route.abort(), { times: 1 });
  await retry.goto(`${origin}/#class`);
  await retry.getByText('이야기 화면을 열지 못했어요.', { exact: false }).waitFor();
  await retry.getByRole('button', { name: '새로고침' }).click();
  await retry.locator('#class-code-input').waitFor();
  await retry.context().close();

  assert.deepEqual(errors, []);
  console.log('Passed landing requests, keyboard navigation and back, saved attempt, pending room, slow startup, and startup recovery.');
} finally {
  await browser.close();
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
