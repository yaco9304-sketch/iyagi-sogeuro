import { mountTeacherWorkspace } from './react/teacher-workspace.js';

const workspace = mountTeacherWorkspace(document.querySelector('#ensemble'), {
  errorElement: document.querySelector('#error'), studentBase: document.body.dataset.studentBase || '',
});
workspace.start();
window.addEventListener('pagehide', () => workspace.stop());
window.addEventListener('pageshow', () => workspace.start());
