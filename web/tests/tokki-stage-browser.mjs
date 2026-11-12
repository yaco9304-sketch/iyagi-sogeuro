import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';

const out = process.env.IYAGI_QA_OUTPUT; assert(out); await mkdir(out, { recursive: true });
const server = createServer({ store: new RoomStore() }); await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, reducedMotion: 'no-preference' });
const errors = [], writes = [], layouts = [];
page.on('pageerror', e => errors.push(e.message)); page.on('request', r => { if (!['GET', 'HEAD'].includes(r.method())) writes.push(r.url()); });
const click = id => page.locator(`[data-palace="${id}"]`).click();
const stage = () => page.locator('.palace-stage');
const choose = id => page.locator(`[name="palace-action"][value="${id}"]`).check();
const act = async id => { await choose(id); await click('commit'); };
async function shot(name) {
  await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.querySelectorAll('.palace-sheet img')].map(i => i.decode().catch(() => {}))); document.querySelector('#experience').scrollTop = 0; });
  await page.locator('.palace-stage-backdrop').evaluateAll(els => Promise.all(els.flatMap(e => e.getAnimations().map(a => a.finished.catch(() => {})))));
  const m = await page.evaluate(() => {
    const pane = document.querySelector('#experience'), shown = document.querySelector('.palace-stage')?.getBoundingClientRect(), line = document.querySelector('.palace-dialogue')?.getBoundingClientRect();
    const art = shown?.width && shown?.height ? shown : null; // a hidden stage (missing art) has no scene to cover
    // The scene and the text may sit side by side (two-column tablet/laptop grid) or stacked (narrow). Either way no
    // readable or clickable box may cover any part of the scene, and the scene's own pixels must be what is on top.
    const boxes = art ? [...document.querySelectorAll('.palace-sheet :is(.palace-dialogue, .palace-my-line, .palace-choices, .palace-composer, .palace-tools, .palace-place, .palace-status, figcaption, button, label, textarea)')]
      .filter(e => !e.closest('.palace-stage') && !e.closest('dialog') && e.getClientRects().length)
      .map(e => { const r = e.getBoundingClientRect(); return { name: e.className || e.tagName, area: Math.max(0, Math.min(r.right, art.right) - Math.max(r.left, art.left)) * Math.max(0, Math.min(r.bottom, art.bottom) - Math.max(r.top, art.top)) }; })
      .filter(b => b.area > 1) : [];
    const probes = art ? [[.5, .5], [.15, .2], [.85, .2], [.15, .8], [.85, .8]].map(([x, y]) => document.elementFromPoint(art.left + art.width * x, art.top + art.height * y)) : [];
    return { width: innerWidth, height: innerHeight, horizontal: Math.max(document.documentElement.scrollWidth - innerWidth, pane.scrollWidth - pane.clientWidth), vertical: pane.scrollHeight - pane.clientHeight,
      artworkBottom: art?.bottom, dialogueTop: line?.top, stacked: Boolean(art && line && line.left < art.right && line.right > art.left), covering: boxes, sceneOnTop: probes.every(e => !art || (e && e.closest('.palace-stage'))) };
  });
  assert(m.horizontal <= 1, `${name}: horizontal overflow`);
  if (name === 'response-1280') assert(m.vertical <= 1, '1280×900: the default response fits without scrolling');
  assert.deepEqual(m.covering, [], `${name}: text or controls cover the scene`);
  assert(m.sceneOnTop, `${name}: something is drawn over the scene`);
  if (m.stacked) assert(m.dialogueTop >= m.artworkBottom, `${name}: stacked text overlaps art`);
  const image = await page.locator('.palace-stage-backdrop').evaluate(i => ({ loaded: i.complete && i.naturalWidth > 0, width: i.clientWidth, height: i.clientHeight, naturalWidth: i.naturalWidth, naturalHeight: i.naturalHeight, fit: getComputedStyle(i).objectFit, src: i.getAttribute('src') }));
  if (name !== 'missing-art') { assert(image.loaded); assert.equal(image.fit, 'contain'); assert(Math.abs(image.width / image.height - image.naturalWidth / image.naturalHeight) < .02, `${name}: full scene keeps its aspect ratio`); }
  layouts.push({ name, ...m, image }); await page.screenshot({ path: `${out}/${name}.png` });
}
async function readEnd() { await click('original'); for (let i = 0; i < 3; i++) await click('original-next'); }
try {
  await page.goto(`http://127.0.0.1:${server.address().port}/#tokki-experience`); await click('begin'); await click('opening-next');
  assert.equal(await stage().getAttribute('data-stage-place'), 'foyer'); assert.equal(await stage().locator('.palace-stage-backdrop').count(), 1);
  assert((await page.locator('.palace-stage-backdrop').getAttribute('src')).endsWith('foyer-immersive-v3.webp'));
  assert.equal(await stage().locator('.palace-actor').count(), 0);
  await shot('foyer'); await choose('protest'); await click('edit-speech');
  assert.equal(await stage().getAttribute('data-stage-animate'), 'false');
  await page.locator('#palace-authored').fill('간은 몸 안에 있어. 왜 나를 데려왔어?');
  await click('observe'); await page.keyboard.press('Escape');
  await click('opening'); await click('opening-next');
  assert.equal(await page.locator('#palace-authored').inputValue(), '간은 몸 안에 있어. 왜 나를 데려왔어?');
  assert(await page.locator('#palace-authored').evaluate(e => e === document.activeElement));
  assert.equal(await stage().getAttribute('data-stage-animate'), 'false');
  await click('commit'); await click('enter'); assert.equal(await page.locator('.palace-my-line').count(), 0);
  assert.equal(await page.locator('.palace-write-note').count(), 0);
  assert((await page.locator('.palace-stage-backdrop').getAttribute('src')).endsWith('court-immersive-v4.webp'));
  await shot('court'); await act('claim');
  assert.equal(await stage().getAttribute('data-stage-enter'), 'false');
  assert.equal(await page.locator('.palace-stage-backdrop').evaluate(e => getComputedStyle(e).animationName), 'none');
  await page.keyboard.press('Tab');
  assert(await page.locator('[name="palace-action"]').first().evaluate(e => e === document.activeElement));
  // The folded history in the reading tools also labels earlier replies ('자라의 대답'); read the current reply's speaker.
  assert.equal(await page.locator('.palace-reply .palace-speaker').innerText(), '자라');
  assert((await page.locator('.palace-dialogue').innerText()).includes('앞서 전한 뜻'));
  assert((await page.locator('.palace-my-line').innerText()).includes('제 간은 산에'));
  await shot('contradiction');
  await page.evaluate(() => document.documentElement.dataset.motion = 'reduce');
  assert.equal(await page.locator('.palace-stage-backdrop').evaluate(e => getComputedStyle(e).animationName), 'none');
  await page.evaluate(() => delete document.documentElement.dataset.motion);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await page.locator('.palace-stage-backdrop').evaluate(e => getComputedStyle(e).animationName), 'none');
  for (const width of [1280, 820, 390, 320]) { await page.setViewportSize({ width, height: width > 700 ? 900 : 740 }); await shot(`response-${width}`); }
  await page.evaluate(() => { document.documentElement.style.setProperty('--read-scale', '2'); document.documentElement.dataset.contrast = 'contrast'; document.documentElement.dataset.spacing = 'wide'; });
  await shot('response-320-accessible');
  await page.evaluate(() => { document.documentElement.style.removeProperty('--read-scale'); delete document.documentElement.dataset.contrast; delete document.documentElement.dataset.spacing; });
  await page.setViewportSize({ width: 1366, height: 768 });
  // On a 1366×768 laptop the authored-meaning reply is the longest turn: once a meaning is chosen, the speak button must be on screen.
  await choose('clarify');
  const speak = await page.evaluate(() => { const b = document.querySelector('[data-palace="commit"]').getBoundingClientRect(), p = document.querySelector('#experience').getBoundingClientRect(); return { top: b.top, bottom: b.bottom, paneTop: p.top, paneBottom: p.bottom }; });
  assert(speak.top >= speak.paneTop && speak.bottom <= speak.paneBottom, `speak button visible after choosing: ${JSON.stringify(speak)}`);
  await click('commit'); await choose('search'); await click('edit-speech');
  await page.locator('#palace-authored').fill('효과를 함께 살펴본 뒤 약을 가져올게요.'); await click('commit');
  // v5 (Phase K): the King refuses the other medicine, so the ending stays in the court.
  assert.equal(await stage().getAttribute('data-stage-place'), 'court'); assert.equal(await stage().locator('.palace-stage-backdrop').count(), 1);
  assert((await page.locator('.palace-my-line').innerText()).includes('효과를 함께'));
  assert((await page.locator('.palace-my-line').innerText()).includes('용왕 앞에서 내가 쓴 말')); 
  assert((await page.locator('.palace-my-line').innerText()).includes('이야기에 전한 뜻'));
  await shot('refused'); await readEnd(); await page.locator('#palace-reflection').fill('같은 말도 다르게 들릴 수 있다.');
  await page.locator('.palace-retry summary').click(); await click('retry');
  await act('help'); await act('stop'); assert.equal(await stage().getAttribute('data-stage-place'), 'court'); assert.equal(await stage().locator('.palace-stage-backdrop').count(), 1);
  await shot('hold'); await readEnd(); await page.locator('.palace-retry summary').click(); await click('retry'); await act('claim'); await act('persist'); await act('escort');
  assert.equal(await stage().getAttribute('data-stage-place'), 'court'); assert.equal(await page.locator('.palace-reply .palace-speaker').innerText(), '용왕');
  await shot('escort');
  await page.route('**/assets/pov/foyer-immersive-v3.webp', route => route.abort());
  await page.reload(); await page.locator('[data-record-action="start-new"]').click(); await click('begin'); await click('opening-next');
  await stage().waitFor({ state: 'hidden' }); assert(await page.locator('.palace-choices').isVisible()); assert(await page.locator('.palace-dialogue').isVisible());
  await shot('missing-art'); assert.deepEqual(errors, []); assert.deepEqual(writes, []);
  await writeFile(`${out}/evidence.json`, JSON.stringify({ result: 'pass', layouts, errors, writes, checks: ['speaker and first-person staging; authored meaning remains separate; all three endings', 'one-shot motion does not replay on editing/rereading; modal and draft/focus preserved', 'OS and app reduced motion; mobile, 200%, high contrast; artwork failure keeps reading/actions'] }, null, 2));
  console.log('First-person stage: pass');
} catch (e) { await page.screenshot({ path: `${out}/failure.png` }); await writeFile(`${out}/failure.json`, JSON.stringify({ error: e.stack, errors, writes, layouts }, null, 2)); throw e; }
finally { await browser.close(); await new Promise(r => server.close(r)); }
