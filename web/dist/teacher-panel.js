import { mountTeacherWorkspace } from './teacher-workspace.js';

const dialog = document.createElement('dialog');
dialog.id = 'teacher-dialog';
dialog.className = 'teacher-dashboard';
dialog.setAttribute('aria-labelledby', 'teacher-panel-title');
dialog.innerHTML = `<header class="teacher-shell-header"><h2 id="teacher-panel-title" tabindex="-1" autofocus>선생님 수업 관리</h2><form method="dialog"><button type="submit" class="teacher-return">도구모음으로 돌아가기 <span aria-hidden="true">×</span></button></form></header><p class="teacher-error" role="alert"></p><div class="teacher-workspace"></div>`;
document.body.append(dialog);
let workspace;
document.addEventListener('click', event => {
  const launch = event.target.closest('[data-open-teacher]');
  if (!launch) return;
  event.preventDefault();
  workspace ||= mountTeacherWorkspace(dialog.querySelector('.teacher-workspace'), { errorElement: dialog.querySelector('.teacher-error') });
  dialog.showModal();
  workspace.start();
});
dialog.addEventListener('close', () => workspace?.stop());
