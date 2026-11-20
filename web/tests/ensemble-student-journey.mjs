export async function openDecision(page) {
  const phase = page.getByRole('navigation', { name: '지금의 장면' }).getByRole('button', { name: '행동 고르기', exact: true });
  await page.locator('#act, [data-turn-phase=reading]').first().waitFor();
  if (await phase.count() && !await page.locator('#act').count()) await phase.click();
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
  const film = page.locator('.reaction-film:modal');
  return page.addLocatorHandler(film, () => film.getByRole('button', { name: '영상 닫기', exact: true }).click());
}

// ensemble-v5 asks why the student chose their own key action once, at the ending. Older editions show no question.
export async function answerEndingLens(page, lens = 'both') {
  const option = page.locator(`.ending-lens [data-lens=${lens}]`);
  if (await option.count()) await option.click();
}
