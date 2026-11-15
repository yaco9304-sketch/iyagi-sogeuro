export async function enterPrinceScene(page) {
  await page.locator('#stage[data-phase]').waitFor();
  if (await page.locator('#stage').getAttribute('data-phase') !== 'entry_reading') return;
  while (await page.locator('[data-action=entry-next]').count()) await page.locator('[data-action=entry-next]').click();
  await page.locator('[data-action=entry-start]').click();
  await page.locator('#stage[data-phase=n1_context]').waitFor();
}
