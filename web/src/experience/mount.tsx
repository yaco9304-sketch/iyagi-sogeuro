import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createEnsembleStore } from '../services/ensemble-store.js';
import { Student } from './Student.js';
import { mountExperienceSettings } from '../../dist/experience-settings.js';

export function mountEnsembleWorkspace() {
  const root = document.querySelector('#ensemble'), dialog = document.querySelector('#reading'), dialogBody = document.querySelector('#reading-body'), notice = document.querySelector('#notice'), error = document.querySelector('#error');
  if (!(root instanceof HTMLElement) || !(dialog instanceof HTMLDialogElement) || !(dialogBody instanceof HTMLElement) || !(notice instanceof HTMLElement) || !(error instanceof HTMLElement)) throw new Error('이야기 화면을 표시할 위치를 확인해 주세요.');
  const store = createEnsembleStore(location.search), reactRoot = createRoot(root), onClose = () => store.closeDialog();
  dialog.addEventListener('close', onClose);
  reactRoot.render(<StrictMode><Student store={store} dialog={dialog} dialogBody={dialogBody} notice={notice} error={error} /></StrictMode>);
  mountExperienceSettings(); store.start();
  return { start: store.start, stop: store.stop, dispose() { store.stop(); dialog.removeEventListener('close', onClose); reactRoot.unmount(); } };
}
