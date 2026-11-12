import assert from 'node:assert/strict';

export async function readingLayout(page, { maxScroll = 0, action } = {}) {
  const geometry = await page.evaluate(() => {
    const pane = document.querySelector('#experience');
    const rect = pane.getBoundingClientRect();
    return { width: pane.clientWidth, height: pane.clientHeight, scrollWidth: pane.scrollWidth, scrollHeight: pane.scrollHeight, top: rect.top, bottom: rect.bottom };
  });
  const allowance = maxScroll === 'half-page' ? Math.floor(geometry.height / 2) : maxScroll;
  assert(geometry.scrollWidth <= geometry.width + 1, `reading pane horizontal overflow: ${JSON.stringify(geometry)}`);
  assert(geometry.scrollHeight - geometry.height <= allowance + 2, `reading pane vertical overflow (allowed ${allowance}px): ${JSON.stringify(geometry)}`);
  if (action) {
    const control = page.locator(action).first();
    const scrollTop = await page.locator('#experience').evaluate(e => e.scrollTop);
    await control.scrollIntoViewIfNeeded();
    const visible = await control.evaluate(el => {
      const r = el.getBoundingClientRect(), pane = (el.closest('dialog:modal') || document.querySelector('#experience')).getBoundingClientRect();
      return r.top >= pane.top - 1 && r.bottom <= pane.bottom + 1 && el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
    });
    assert(visible, `action obscured in reading pane: ${action}`);
    await page.locator('#experience').evaluate((e, top) => { e.scrollTop = top; }, scrollTop);
  }
  return { ...geometry, allowedScroll: allowance, verticalOverflow: Math.max(0, geometry.scrollHeight - geometry.height) };
}
