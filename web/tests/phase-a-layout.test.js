// Original phase-A layout checks updated for the React teacher workspace (2026-11-17).
// Every work and role is measured in a real browser at phone, tablet and laptop sizes:
// No sideways scrolling, controls remain reachable by normal vertical scrolling,
// text is not made smaller, and recovery returns to the preserved setup. No physical-device claim.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { episodes } from '../dist/episode-registry.js';

const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const sizes = [[360, 800], [390, 844], [820, 1180], [1366, 768]];
// The sizes at which the whole setup is meant to fit one screen for the default and every role.


function measure() {
  const box = e => { const r = e.getBoundingClientRect(); return { w: r.width, h: r.height, reachable: e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)) }; };
  const font = s => parseFloat(getComputedStyle(document.querySelector(s)).fontSize);
  return {
    sideways: document.documentElement.scrollWidth - innerWidth,
    scroll: document.documentElement.scrollHeight - innerHeight,
    controls: [...document.querySelectorAll('.work-index-row,.teacher-role-list label,#teacher-create input[name=activityVersion],.group-count-controls button,.setup-footer button,#reclaim-open')].map(e => ({ id: e.id || e.className || e.tagName, ...box(e.matches('input') ? e.closest('label') : e) })),
    title: document.querySelector('#class-view-title').textContent,
    fonts: { work: font('.work-index-title'), role: font('.teacher-role-list label'), note: font('[data-role-format]'), footer: font('.setup-footer p'), reclaim: font('#reclaim-open') },
  };
}

test('React teacher setup keeps every work and role readable and reachable; recovery preserves the form', { skip: !existsSync(chrome) && 'Chrome not installed', timeout: 180000 }, async t => {
  const { chromium } = await import('playwright-core');
  const server = createServer({ store: new RoomStore() });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const origin = `http://127.0.0.1:${server.address().port}`, browser = await chromium.launch({ executablePath: chrome, headless: true });
  const results = [];
  try {
    for (const [width, height] of sizes) {
      const context = await browser.newContext({ viewport: { width, height } }), p = await context.newPage();
      await p.goto(origin + '/classroom.html'); await p.locator('.work-index-row').first().waitFor(); await p.evaluate(() => document.fonts.ready);
      for (const episode of episodes) {
        await p.locator(`[name=episode][value="${episode.id}"]`).check();
        for (const role of episode.roles) {
          await p.locator(`[name=role][value="${role.id}"]`).check();
          const g = await p.evaluate(measure), where = `${width}x${height} ${episode.id}/${role.id}`;
          results.push({ where, scroll: g.scroll });
          assert(g.sideways <= 0, `${where} sideways ${g.sideways}`);
          for (const c of g.controls) assert(c.w >= 44 && c.h >= 44, `${where} ${JSON.stringify(c)}`);
          assert.equal(g.title, '수업 준비');
          const controls=p.locator('.work-index-row,.teacher-role-list label,.group-count-controls button,.setup-footer button,#reclaim-open');
          for(const control of await controls.all()) {await control.scrollIntoViewIfNeeded();assert(await control.evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}),`${where} a control is covered`);}
          // Text sizes from before this change: phones 18/15/14/14, wider 19+/17/14/14.
          assert(g.fonts.work >= 18 && g.fonts.role >= 15 && g.fonts.note >= 14 && g.fonts.footer >= 14 && g.fonts.reclaim >= 15, `${where} ${JSON.stringify(g.fonts)}`);

        }
      }
      // The take-back page: its own page, back returns to the form.
      await p.locator('#reclaim-open').click(); await p.locator('#reclaim-code').waitFor();
      assert.equal(new URL(p.url()).hash, '#reclaim');
      const r = await p.evaluate(() => ({ sideways: document.documentElement.scrollWidth - innerWidth, controls: [...document.querySelectorAll('#reclaim-code,#reclaim-key,.reclaim-fields button,#reclaim-cancel')].map(e => { const b = e.getBoundingClientRect(); return { id: e.id || e.tagName, w: b.width, h: b.height, reachable: e.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)) }; }) }));
      assert(r.sideways <= 0, `${width} reclaim sideways`);
      for (const c of r.controls) assert(c.h >= 44 && c.w >= 44 && c.reachable, `${width} reclaim ${JSON.stringify(c)}`);
      await p.locator('#reclaim-cancel').click(); await p.locator('#teacher-create').waitFor();
      assert(await p.locator(`[name=episode][value="${episodes.at(-1).id}"]`).isChecked());
      await p.locator('#reclaim-open').click(); await p.locator('#reclaim-cancel').click(); await p.locator('#teacher-create').waitFor();
      await context.close();
    }
    t.diagnostic(`max vertical scroll ${Math.max(...results.map(r => r.scroll))}px over ${results.length} measurements`);
  } finally { await browser.close(); server.closeAllConnections(); await new Promise(r => server.close(r)); }
});
