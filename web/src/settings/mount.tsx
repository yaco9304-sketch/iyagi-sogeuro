import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import { createReadingStore } from '../services/reading-store.js';
import { noTurnNotice } from '../contracts/preferences.js';
import type { TurnNotice } from '../contracts/preferences.js';
import { Settings } from './Settings.js';

type Options = { variant?: 'main' | 'connected' | 'prince'; assetBase?: URL; autoplay?: boolean; turnNotice?: TurnNotice };
const mounted = new WeakMap<Document, ReturnType<typeof mount>>();
function mount({ variant = 'main', assetBase = new URL('./', location.href), autoplay = false, turnNotice = noTurnNotice }: Options) {
  const prince = variant === 'prince', id = prince ? 'prince-reading-settings' : 'settings-dialog';
  const existing = document.getElementById(id), dialog = existing instanceof HTMLDialogElement ? existing : document.createElement('dialog');
  dialog.id = id; dialog.dataset.reactSettings = ''; dialog.setAttribute('aria-labelledby', 'settings-title'); dialog.setAttribute('closedby', 'any');
  if (!existing) document.body.append(dialog);
  const existingLauncher = document.querySelector(`[data-dialog="${id}"]`);
  const launcher = existingLauncher instanceof HTMLButtonElement ? existingLauncher : document.createElement('button');
  let launcherRoot: Root | undefined;
  if (!existingLauncher) {
    launcher.type = 'button'; launcher.className = prince ? 'reading-settings' : 'experience-settings-launcher';
    launcher.setAttribute('aria-label', '설정'); launcher.setAttribute('aria-haspopup', 'dialog'); launcher.setAttribute('aria-controls', id);
    document.body.append(launcher); launcherRoot = createRoot(launcher);
    launcherRoot.render(<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 3-.8 2.7-2 .9-2.6-.6-1.5 2.6L4 10.7v2.5l-1.9 2.1 1.5 2.6 2.6-.6 2 .9L9 21h3l.8-2.8 2-.9 2.6.6 1.5-2.6-1.9-2.1v-2.5l1.9-2.1-1.5-2.6-2.6.6-2-.9L12 3Z" transform="translate(1 0)"/><circle cx="12" cy="12" r="3" /></svg>);
  }
  const style = new URL('settings-dialog.css', assetBase).href;
  const ownStyle = ![...document.querySelectorAll<HTMLLinkElement>('link[rel=stylesheet]')].some(link => link.href === style);
  const link = document.createElement('link');
  if (ownStyle) { link.rel = 'stylesheet'; link.href = style; document.head.append(link); }
  const store = createReadingStore({ assetBase, autoplay }), root = createRoot(dialog), listeners = new AbortController();
  launcher.addEventListener('click', () => { if (!dialog.open) dialog.showModal(); }, { signal: listeners.signal });
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (event: PointerEvent) => { const box = dialog.getBoundingClientRect(); return event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom; };
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', event => { pressedOutside = outside(event); }, { signal: listeners.signal });
    dialog.addEventListener('pointerup', event => { if (pressedOutside && outside(event)) dialog.close(); pressedOutside = false; }, { signal: listeners.signal });
  }
  root.render(<StrictMode><Settings store={store} dialog={dialog} prince={prince} turnNotice={turnNotice} /></StrictMode>);
  return { store, dispose() { listeners.abort(); store.dispose(); root.unmount(); launcherRoot?.unmount(); if (!existingLauncher) launcher.remove(); if (!existing) dialog.remove(); if (ownStyle) link.remove(); mounted.delete(document); } };
}
export function mountReadingSettings(options: Options = {}) {
  const current = mounted.get(document); if (current) return current;
  const result = mount(options); mounted.set(document, result); return result;
}
