// Shared real UI journey; old rooms retain radio choices, current editions use private writing.
export async function prepareDiscussion(page) {
  if (!await page.locator('[data-command="discussion-done"]').count() && await page.locator('.discussion-scene-reread').count() && await page.locator('[data-action="discussion-next"]').count()) await page.locator('[data-action="discussion-next"]').click();
}
export async function ownThought(page) {
  if (!await page.locator('#reflection, #room-reflection').count()) {
    if (await page.locator('[data-action="open-original"]').count()) await page.locator('[data-action="open-original"]').click();
    if (await page.locator('[data-action="thinking-passage"]').count()) await page.locator('[data-action="thinking-passage"]').click();
    await page.locator('[data-action="interpret"]').click();
  }
  await page.locator('#reflection, #room-reflection').waitFor();
}
export async function chooseInterpretation(page) {
  await page.locator('[data-action="open-original"], [data-action="interpret"], [data-action="thinking-passage"], [name="interpretation"], #reflection, #room-reflection').first().waitFor();
  if (await page.locator('[data-action="open-original"]').count() && !await page.locator('#reflection, #room-reflection').count()) await page.locator('[data-action="open-original"]').click();
  if (await page.locator('[data-action="thinking-passage"]').count()) await page.locator('[data-action="thinking-passage"]').click();
  if (await page.locator('[data-action="interpret"]').count()) await page.locator('[data-action="interpret"]').click();
  if (await page.locator('[name="interpretation"]').count()) await page.locator('[name="interpretation"]').first().check();
  else {
    await page.locator('#reflection, #room-reflection').waitFor();
    if (await page.locator('[data-action="reading-reason"]').count()) await page.locator('[data-action="reading-reason"]').click();
  }
}
export async function showThought(page) {
  if (await page.locator('[data-action="think"]').count()) await page.locator('[data-action="think"]').click();
  await page.locator('#reflection, #room-reflection').waitFor();
}
