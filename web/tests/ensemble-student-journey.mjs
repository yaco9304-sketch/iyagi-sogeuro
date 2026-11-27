export async function openDecision(page) {
  const phase = page.getByRole('navigation', { name: '지금의 장면' }).getByRole('button', { name: '행동 고르기', exact: true });
  await page.locator('#act, [data-turn-phase=reading]').first().waitFor();
  if (!await page.locator('#act').count()) {
    const button = await phase.count() ? phase : page.locator('.scene-reading-nav').getByRole('button', { name: '행동 고르기', exact: true });
    await button.click();
  }
  await page.locator('#act').waitFor();
}

export async function sendAction(page) {
  await page.locator('#act button[type=submit]').click();
  const reason = page.locator('#act [data-lens=character]');
  if (await reason.count()) await reason.click();
}

export async function openSpeech(page) {
  const composer = page.locator('#write-own :is(summary, .story-info-trigger)');
  await composer.click();
  await page.locator('#speech').waitFor();
}

export function dismissUnexpectedReactionFilms(page) {
  return page.addInitScript(() => {
    new MutationObserver(() => {
      const skip = document.querySelector('.reaction-film nav button:last-child');
      if (skip instanceof HTMLButtonElement) skip.click();
    }).observe(document, {childList: true, subtree: true});
  });
}

// ensemble-v5 asks why the student chose their own key action once, at the ending. Older editions show no question.
export async function answerEndingLens(page, lens = 'both') {
  const option = page.locator(`.ending-lens [data-lens=${lens}]`);
  if (await option.count()) await option.click();
}
