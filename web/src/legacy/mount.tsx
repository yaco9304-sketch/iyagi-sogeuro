import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { LegacyScene } from './LegacyScene.js';
import { createLegacySceneStore, supportsLegacyScene } from '../services/legacy-scene-store.js';
import { readingDialogKinds } from './ReadingCycle.js';
export { supportsLegacyScene };
export function mountLegacyScene(container: HTMLElement, { owner, utility, notice, onBoundary, onSynopsis, onPerspective }: { owner: unknown; utility: HTMLElement; notice: HTMLElement; onBoundary(): void; onSynopsis(): void; onPerspective(work: string, role: string, button: HTMLButtonElement): void }) {
  if (!supportsLegacyScene(owner)) throw new Error('체험 장면을 확인해 주세요.');
  const store = createLegacySceneStore(owner, onBoundary), root = createRoot(container), dialog = document.createElement('dialog');
  const readingDialogs = readingDialogKinds.map(kind => ({ kind, dialog: document.createElement('dialog') }));
  for (const shell of readingDialogs) document.body.append(shell.dialog);
  document.body.append(dialog);
  root.render(<StrictMode><LegacyScene container={container} store={store} utility={utility} notice={notice} dialog={dialog} readingDialogs={readingDialogs} onSynopsis={onSynopsis} onPerspective={onPerspective} /></StrictMode>);
  return { owner, refresh: store.refresh, dispose() { utility.remove(); notice.remove(); store.dispose(); root.unmount(); dialog.remove(); for (const shell of readingDialogs) shell.dialog.remove(); container.classList.remove('conversation-experience'); } };
}
