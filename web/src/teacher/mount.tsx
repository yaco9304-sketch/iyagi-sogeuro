import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createTeacherStore } from '../services/teacher-store.js';
import { createClassTeacherStore } from '../services/class-teacher-store.ts';
import { Dashboard } from './Dashboard.js';

export function mountTeacherWorkspace(root: Element | null, { errorElement = null, studentBase = '', onError = null }: { errorElement?: Element | null; studentBase?: string; onError?: ((message:string)=>void)|null } = {}) {
  if (!(root instanceof HTMLElement)) throw new Error('교사 공간을 표시할 위치를 확인해 주세요.');
  const store = createTeacherStore(), classStore = createClassTeacherStore(), reactRoot = createRoot(root);
  reactRoot.render(<StrictMode><Dashboard classStore={classStore} store={store} container={root} errorElement={errorElement} studentBase={studentBase} onError={onError} /></StrictMode>);
  return { start() { store.start(); classStore.start(); }, stop() { store.stop(); classStore.stop(); }, dispose() { store.stop(); classStore.dispose(); reactRoot.unmount(); } };
}
