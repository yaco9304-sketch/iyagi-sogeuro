import { openDecision } from './ensemble-student-journey.mjs';
import { ensembleWorks } from '../dist/ensemble-content.js';
import { getEpisode } from '../dist/episode-registry.js';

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
  const profile = page.locator('.role-facts-dialog[open]');
  if (await profile.isVisible()) await profile.getByRole('button', { name: '다른 인물 보기' }).click();
}

export async function startLegacyScene(page, work, role) {
  const roleName = getEpisode(work)?.roles.find(item => item.id === role)?.name;
  if (roleName && ensembleWorks[work]?.roles.includes(roleName)) {
    // Streamlined pickers across all five works start the connected story; legacy scenes keep their direct routes.
    const hash = work === 'palace-draft-v4' && role === 'rabbit'
      ? '#tokki-experience'
      : `#character-experience:${work}/${role}`;
    await page.goto(new URL(hash, page.url()).href);
    return;
  }
  await page.locator('[data-action=start-solo]').click();
}

// Solo on ensemble.html: from the original-reading page to the first in-character choice screen.
// The reading is one page now (`[data-first-reading=start]`); a first turn played by the program, as in 만년 샤쓰, shows 반응 보기 first.
export async function toFirstChoice(page) {
  const start = page.locator('[data-first-reading="start"]');
  if (await start.isVisible()) await start.click();
  await page.locator('#stage-title').waitFor();
  for (let i = 0; i < 6; i++) {
    if (await page.locator('input[name="action"]:visible').count()) return;
    if (await page.locator('[data-turn-phase=reading]').count()) {
      await openDecision(page);
      return;
    }
    await page.getByRole('button', { name: /반응 보기/ }).click();
    await page.waitForTimeout(350);
  }
  throw new Error('first choice never appeared');
}
export async function confirmFirstChoice(page) {
  await page.locator('input[name="action"]').first().check();
  await page.getByRole('button', { name: '이 행동 전하기' }).click();
}
