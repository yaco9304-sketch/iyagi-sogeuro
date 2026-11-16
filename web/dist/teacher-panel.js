const dialog = document.createElement('dialog');
dialog.id = 'teacher-dialog';
dialog.className = 'teacher-dashboard';
dialog.setAttribute('aria-labelledby', 'teacher-panel-title');
dialog.innerHTML = `<header class="teacher-shell-header"><h2 id="teacher-panel-title" tabindex="-1" autofocus>교사 공간</h2><form method="dialog"><button type="submit" class="teacher-return" aria-label="교사 공간 닫기">닫기 <span aria-hidden="true">×</span></button></form></header><p class="teacher-error" role="alert"></p><div class="teacher-workspace"></div>`;
document.body.append(dialog);
let workspace, loading;
document.addEventListener('click', async event => {
  const launch = event.target.closest('[data-open-teacher]');
  if (!launch) return;
  event.preventDefault();
  dialog.showModal();
  try {
    loading ||= import('./react/teacher-workspace.js');
    const { mountTeacherWorkspace } = await loading;
    workspace ||= mountTeacherWorkspace(dialog.querySelector('.teacher-workspace'), { errorElement: dialog.querySelector('.teacher-error') });
    if (dialog.open) workspace.start();
  } catch {
    loading = null;
    dialog.querySelector('.teacher-error').textContent = '교사 공간을 불러오지 못했어요. 닫았다가 다시 열어 주세요.';
  }
});
dialog.addEventListener('close', () => workspace?.stop());
