import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createTeacherStore } from '../services/teacher-store.js';
import { Dashboard } from './Dashboard.js';

export function mountTeacherWorkspace(root: Element | null, { errorElement = null, studentBase = '' }: { errorElement?: Element | null; studentBase?: string } = {}) {
  if (!(root instanceof HTMLElement)) throw new Error('교사 공간을 표시할 위치를 확인해 주세요.');
  const store = createTeacherStore(), reactRoot = createRoot(root);
  reactRoot.render(<StrictMode><Dashboard store={store} container={root} errorElement={errorElement} studentBase={studentBase} /></StrictMode>);
  return { start: store.start, stop: store.stop, dispose() { store.stop(); reactRoot.unmount(); } };
}
