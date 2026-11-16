const root = document.querySelector('#ensemble'), error = document.querySelector('#error');
const teacherMode = new URLSearchParams(location.search).has('teacher') || document.body.hasAttribute('data-teacher');
root.setAttribute('aria-busy', 'true');
root.textContent = '이야기 화면을 준비하고 있어요.';
const loading = teacherMode ? import('./react/teacher-workspace.js') : import('./react/ensemble-workspace.js');
loading.then(module => {
  if (teacherMode) document.body.classList.add('teacher-dashboard');
  const workspace = teacherMode ? module.mountTeacherWorkspace(root, { errorElement: error, studentBase: document.body.dataset.studentBase || '' }) : module.mountEnsembleWorkspace();
  root.removeAttribute('aria-busy');
  workspace.start();
  window.addEventListener('pagehide', () => workspace.stop());
  window.addEventListener('pageshow', () => workspace.start());
}).catch(() => {
  root.removeAttribute('aria-busy');
  error.textContent = '이야기 화면을 불러오지 못했어요. 새로고침해 주세요.';
});
