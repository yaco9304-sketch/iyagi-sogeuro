import { showShelfWork } from './book-selection-journey.mjs';
// Open the actual work button and native dialog; never bypass the student path.
export async function openRoomCreate(page, id = 'palace-draft-v4') {
  await showShelfWork(page, `[data-action="room-work"][data-work="${id}"]`);
  await page.locator(`[data-action="room-work"][data-work="${id}"]`).click();
  await page.locator('#room-create-dialog[open]').waitFor({ state: 'visible' });
}

export async function waitRoomEntry(page) {
  await page.locator('[data-action="room-work"], #room-entry').first().waitFor({ state: 'visible' });
}
