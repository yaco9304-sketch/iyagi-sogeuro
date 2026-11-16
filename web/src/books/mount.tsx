import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBookStore } from '../services/book-store.js';
import type { BookActions, BookConfig } from '../contracts/books.js';
import { Books } from './Books.js';

export function mountBookWorkspace(container: HTMLElement, { config, actions, utility, notice }: { config: BookConfig; actions: BookActions; utility: HTMLElement; notice: HTMLElement }) {
  const store = createBookStore({ config, actions }), root = createRoot(container), roleDialog = document.createElement('dialog'), readingDialog = document.createElement('dialog');
  roleDialog.id = 'solo-role-dialog'; roleDialog.className = 'solo-role-dialog'; roleDialog.setAttribute('aria-labelledby','chapter-title');
  document.body.append(readingDialog);
  root.render(<StrictMode><Books store={store} roleDialog={roleDialog} readingDialog={readingDialog} utility={utility} notice={notice} /></StrictMode>);
  return { store, configure: store.configure, dispose() { utility.remove(); notice.remove(); store.dispose(); root.unmount(); roleDialog.remove(); readingDialog.remove(); } };
}
