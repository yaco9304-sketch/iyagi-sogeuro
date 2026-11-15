import { workIntroductions } from './work-introduction-data.js';
import { openSynopsis } from './work-synopsis.js';
export { openSynopsis } from './work-synopsis.js';

const style = document.createElement('link');
style.rel = 'stylesheet';
style.href = new URL('./work-introduction.css', import.meta.url).href;
document.head.append(style);
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const positions = new Map();

function chapterMarkup(work, index) {
  const part = work.parts[index];
  return `<p class="introduction-progress">전체 줄거리 · ${index + 1} / ${work.parts.length}</p><h2 id="synopsis-part-title" tabindex="-1">${escape(part.title)}</h2><p class="introduction-line">${escape(part.text)}</p>`;
}

export function introductionMarkup(id) {
  const work = workIntroductions[id];
  if (!work) return '';
  const index = positions.get(id) || 0;
  return `<section class="work-introduction" aria-label="이야기 시작" style="--introduction-art:url('${work.art}')">
    <div class="introduction-copy"><p class="introduction-eyebrow">이야기 속으로</p><h1 id="chapter-title" tabindex="-1">${escape(work.title)}</h1>
    <article class="introduction-chapter" aria-labelledby="synopsis-part-title">${chapterMarkup(work,index)}</article>
    <nav class="introduction-pager" aria-label="줄거리 이동"><button type="button" data-introduction="previous" ${index === 0 ? 'disabled' : ''}>← 앞부분</button><button type="button" data-introduction="next" ${index === work.parts.length - 1 ? 'disabled' : ''}>다음 부분 →</button></nav>
    <p class="introduction-source">제작진이 원작을 간추린 글 · 결말까지 이어져요.</p></div>
    <div class="introduction-controls"><div class="introduction-reading"><button type="button" data-introduction="pause" hidden>잠깐 멈추기</button><button type="button" data-introduction="static" hidden>글 한 번에 보기</button><button type="button" data-introduction="synopsis" aria-haspopup="dialog">줄거리 읽기</button>${id === 'palace-draft-v4' ? '<button type="button" data-action="watch-tokki-recap">영상으로 보기</button>' : ''}</div><button type="button" class="introduction-continue" data-introduction="continue">인물 고르기 →</button></div>
  </section>`;
}


export function mountIntroduction(container, id, onContinue) {
  const root = container.querySelector('.work-introduction');
  if (!root) return null;
  const work = workIntroductions[id];
  let index = positions.get(id) || 0;
  const controller = new AbortController();
  const options = { signal: controller.signal };
  const pause = root.querySelector('[data-introduction="pause"]');
  const staticButton = root.querySelector('[data-introduction="static"]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let animations = [], paused = false, closeSynopsis;
  const finish = () => {
    const restoreHeading = document.activeElement === pause || document.activeElement === staticButton;
    animations.forEach(animation => animation.cancel());
    animations = [];
    pause.hidden = staticButton.hidden = true;
    if (restoreHeading && root.isConnected) root.querySelector('h1').focus({ preventScroll: true });
  };
  const pauseMotion = () => {
    if (!animations.length) return;
    animations.forEach(animation => animation.pause());
    paused = true; pause.textContent = '계속 보기';
  };
  const reducedMotion = () => reduced.matches || document.documentElement.dataset.motion === 'reduce' || document.documentElement.dataset.contrast === 'contrast';
  if (!reducedMotion() && !document.hidden && typeof root.animate === 'function') {
    animations = [...root.querySelectorAll('h1, .introduction-line')].map((element, index) => element.animate([
      { opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'translateY(0)' }
    ], { duration: 1200, delay: index * 2200, fill: 'backwards', easing: 'ease-out' }));
    pause.hidden = staticButton.hidden = false;
    animations.at(-1).onfinish = finish;
  }
  root.addEventListener('click', event => {
    const control = event.target.closest('[data-introduction]');
    if (!control) return;
    switch (control.dataset.introduction) {
      case 'pause':
        if (paused) { animations.forEach(animation => animation.play()); paused = false; pause.textContent = '잠깐 멈추기'; }
        else pauseMotion();
        break;
      case 'static': finish(); root.querySelector('h1').focus({ preventScroll: true }); break;
      case 'previous':
      case 'next': {
        finish();
        index = Math.max(0, Math.min(work.parts.length - 1, index + (control.dataset.introduction === 'next' ? 1 : -1)));
        positions.set(id, index);
        root.querySelector('.introduction-chapter').innerHTML = chapterMarkup(work, index);
        root.querySelector('[data-introduction="previous"]').disabled = index === 0;
        root.querySelector('[data-introduction="next"]').disabled = index === work.parts.length - 1;
        root.querySelector('#synopsis-part-title').focus({ preventScroll: true });
        root.querySelector('.introduction-chapter').scrollIntoView({ block: 'nearest', behavior: 'instant' });
        break;
      }
      case 'synopsis': pauseMotion(); closeSynopsis = openSynopsis(id, control); break;
      case 'continue': onContinue(); break;
    }
  }, options);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pauseMotion(); }, options);
  reduced.addEventListener('change', () => { if (reducedMotion()) finish(); }, options);
  const settings = new MutationObserver(() => { if (reducedMotion()) finish(); });
  settings.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion', 'data-contrast'] });
  return () => { controller.abort(); settings.disconnect(); finish(); closeSynopsis?.(); };
}
