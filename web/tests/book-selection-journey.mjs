export async function showShelfWork(page, selector) {
  await page.locator(selector).waitFor({state:'visible'});
}
// Real buttons only; retries already on the character sheet keep their default role.
export async function openSoloBook(page, id = 'palace-draft-v4') {
  if (await page.locator('.solo-book-details').isVisible()) await page.locator('[data-action="pick-book"]:not([data-book-back-nav])').click();
  await page.locator('.solo-book-stage').waitFor({ state: 'visible' });
  await showShelfWork(page, `[data-action="open-book"][data-book="${id}"]`);
  await page.locator(`[data-action="open-book"][data-book="${id}"]`).click();
  await page.locator('.solo-book-details').waitFor({ state: 'visible' });
  if (await page.locator('.palace-recap-entry').isVisible()) {
    await page.locator('[data-palace="recap-continue"]').click();
  }
}
export async function ensureSoloBook(page) {
  await page.locator('.solo-book-stage:visible, .solo-book-details:visible').first().waitFor();
  if (!await page.locator('.solo-book-details').isVisible()) await openSoloBook(page);
}

export async function selectSoloRole(page, role) {
  const introduction = page.locator('[data-introduction="continue"]');
  if (await introduction.isVisible()) await introduction.click();
  const back = page.locator('[data-action=choose-role]');
  if (await back.isVisible()) await back.click();
  const input = page.locator(`[name="role"][value="${role}"]`);
  if (await input.count() && !await input.isVisible()) await page.locator('.role-alternatives > summary').click();
  await input.check();
  await page.locator('[data-action=show-role-situation]').click();
}
