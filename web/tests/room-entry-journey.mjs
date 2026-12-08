import { showShelfWork } from './book-selection-journey.mjs';
// Open the actual work button and native dialog; never bypass the student path.
export async function showRoomShelf(page) {
  const create = page.locator('[data-action="entry-create"]');
  await create.waitFor();
  if (await create.getAttribute('aria-pressed') !== 'true') await create.click();
}

export async function openRoomRecovery(page, host = false) {
  const recover = page.locator(host ? '[data-action="entry-host-recover"]' : '[data-action="entry-recover"]');
  const menu = page.getByRole('button', {name: '← 친구 방 메뉴'});
  if (await menu.isVisible()) await menu.click();
  if (!(await recover.isVisible())) await page.getByText('자리 복구', { exact: true }).click();
  await recover.click();
}

export async function openRoomCreate(page, id = 'palace-draft-v4') {
  await showRoomShelf(page);
  await showShelfWork(page, `[data-action="room-work"][data-work="${id}"]`);
  await page.locator(`[data-action="room-work"][data-work="${id}"]`).click();
  await page.locator('#room-create-dialog[open]').waitFor({ state: 'visible' });
}

export async function waitRoomEntry(page) {
  await page.locator('[data-action="entry-create"], #room-entry').first().waitFor({ state: 'visible' });
}
