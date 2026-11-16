export async function mountPrinceReadingSettings() {
  if (document.body.dataset.production !== 'true') return;
  document.body.dataset.bgmContext = 'solo';
  document.body.dataset.bgmWork = 'happy-prince-v1';
  const assetBase = new URL('../', location.href);
  const { mountReadingSettings } = await import('../dist/react/reading-settings.js');
  return mountReadingSettings({ variant: 'prince', assetBase });
}
