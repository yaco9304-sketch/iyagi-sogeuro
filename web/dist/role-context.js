import { roleBriefingContextMarkup } from './role-briefing-view.js';
import { openPerspectiveReading } from './perspective-reading.js';

const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function openRoleContext(episode, role, briefing, readingRoles = [], opener) {
  if (document.querySelector('#role-context')) return;
  const dialog = document.createElement('dialog');
  dialog.id = 'role-context';
  dialog.className = 'work-synopsis role-context';
  dialog.setAttribute('aria-labelledby', 'role-context-title');
  dialog.innerHTML = `<header><h2 id="role-context-title" tabindex="-1" autofocus>${escape(role.name)} · 상황 더 알아보기</h2><form method="dialog"><button aria-label="상황 설명 닫기">닫기 ×</button></form></header><article>${briefing ? `<section><h3>아직 모르는 것과 앞뒤 상황</h3>${roleBriefingContextMarkup(briefing)}</section>` : ''}${readingRoles.length ? `<section><h3>다른 인물은 원작에서 읽기</h3><nav aria-label="다른 인물 읽기">${readingRoles.map(id => `<button type="button" data-context-role="${escape(id)}">${escape(episode.roles.find(item => item.id === id).name)} 읽기 →</button>`).join('')}</nav></section>` : ''}</article>`;
  // Keep the parent dialog open: native modal stacking returns to this explanation.
  opener.closest('dialog').append(dialog);
  dialog.addEventListener('click', event => {
    const trigger = event.target.closest('[data-context-role]');
    const other = trigger && episode.roles.find(item => item.id === trigger.dataset.contextRole);
    if (other) openPerspectiveReading(episode, other, trigger);
  });
  const onNavigation = () => dialog.close();
  window.addEventListener('hashchange', onNavigation, { once: true });
  dialog.addEventListener('close', () => {
    window.removeEventListener('hashchange', onNavigation);
    dialog.remove();
  }, { once: true });
  dialog.showModal();
}
