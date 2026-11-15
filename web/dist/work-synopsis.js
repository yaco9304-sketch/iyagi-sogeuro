import { workIntroductions } from './work-introduction-data.js';
import { readingRoute } from './work-reading-route.js';

const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function openSynopsis(id, opener) {
  const work = workIntroductions[id];
  if (!work) return;
  const existing = document.querySelector('#work-synopsis');
  if (existing) { existing.querySelector('h2').focus(); return; }
  const dialog = document.createElement('dialog');
  dialog.id = 'work-synopsis';
  dialog.className = 'work-synopsis';
  dialog.setAttribute('aria-labelledby', 'work-synopsis-title');
  dialog.innerHTML = `<header><h2 id="work-synopsis-title" tabindex="-1">${escape(work.title)} · 줄거리</h2><button type="button" data-synopsis-close aria-label="줄거리 닫기">닫기 ×</button></header><article><p>줄거리는 체험을 마친 뒤 읽어도 좋아요.</p><p class="synopsis-scope">${escape(work.scope)}</p>${work.parts.map(part => `<section><h3>${escape(part.title)}</h3><p>${escape(part.text)}</p></section>`).join('')}<footer><p>제작진이 원작을 간추린 글</p><p>${escape(work.source)}</p></footer></article>`;
  document.body.append(dialog);
  dialog.querySelector('footer').insertAdjacentHTML('beforeend', readingRoute(id));
  dialog.querySelector('[data-synopsis-close]').addEventListener('click', () => dialog.close());
  const onNavigation = () => dialog.close();
  window.addEventListener('hashchange', onNavigation, { once: true });
  dialog.addEventListener('close', () => {
    window.removeEventListener('hashchange', onNavigation);
    dialog.remove();
    if (opener?.isConnected) opener.focus({ preventScroll: true });
  }, { once: true });
  dialog.showModal();
  dialog.querySelector('h2').focus({ preventScroll: true });
  return () => dialog.close();
}

