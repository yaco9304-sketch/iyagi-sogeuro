import { workIntroductions } from './work-introduction-data.js';
import { openSynopsis } from './work-synopsis.js';
export { openSynopsis } from './work-synopsis.js';

const style = document.createElement('link');
style.rel = 'stylesheet';
style.href = new URL('./work-introduction.css', import.meta.url).href;
document.head.append(style);
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const positions = new Map();

export function introductionMarkup(id) {
  const work = workIntroductions[id];
  if (!work) return '';
  return `<section class="work-introduction" aria-label="이야기 시작" style="--introduction-art:url('${work.art}')">
    <header class="introduction-heading"><p class="introduction-source">원작 요약</p><h1 id="chapter-title" tabindex="-1">${escape(work.title)}</h1></header>
    <div class="introduction-viewport" tabindex="0" aria-label="전체 줄거리"><article class="introduction-crawl">${work.parts.map(part => `<section class="introduction-part"><h2>${escape(part.title)}</h2><p class="introduction-line">${escape(part.text)}</p></section>`).join('')}</article></div>
    <div class="introduction-controls"><div class="introduction-reading"><button type="button" data-introduction="pause" hidden>잠깐 멈추기</button><button type="button" data-introduction="synopsis" aria-haspopup="dialog">전체 글 보기</button>${id === 'palace-draft-v4' ? '<button type="button" data-action="watch-tokki-recap">영상으로 보기</button>' : ''}</div><button type="button" class="introduction-continue" data-introduction="continue">인물 고르기 →</button></div>
  </section>`;
}

export function mountIntroduction(container, id, onContinue) {
  const root = container.querySelector('.work-introduction');
  if (!root) return null;
  const controller = new AbortController();
  const options = { signal: controller.signal };
  const pause = root.querySelector('[data-introduction="pause"]');
  const viewport = root.querySelector('.introduction-viewport');
  const track = root.querySelector('.introduction-crawl');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const saved = positions.get(id);
  let animation, duration = 1, progress = saved?.progress || 0, paused = saved?.paused || document.hidden;
  let closeSynopsis, frame;
  const reducedMotion = () => reduced.matches || document.documentElement.dataset.motion === 'reduce' || document.documentElement.dataset.contrast === 'contrast';
  const remember = () => {
    if (animation) progress = Math.min(1, Math.max(0, Number(animation.currentTime || 0) / duration));
    positions.set(id, { progress, paused });
  };
  const label = () => { pause.textContent = progress >= 1 ? '처음부터 보기' : paused ? '계속 보기' : '잠깐 멈추기'; };
  const pauseMotion = () => {
    if (animation) { const time = animation.currentTime; animation.pause(); animation.currentTime = time; }
    paused = true; remember(); label();
  };
  const layout = () => {
    remember(); animation?.cancel(); animation = null;
    const still = reducedMotion() || typeof track.animate !== 'function';
    root.classList.toggle('introduction-still', still);
    pause.hidden = still;
    if (still) return;
    // First paragraph is lowest in the moving column, so it enters first from above.
    const first = track.firstElementChild.getBoundingClientRect().height;
    const last = track.lastElementChild.getBoundingClientRect().height;
    const from = -track.scrollHeight + first;
    const to = Math.max(0, viewport.clientHeight - last) / 2;
    duration = Math.max(40000, (to - from) / 18 * 1000);
    animation = track.animate([{ transform: `translateY(${from}px)` }, { transform: `translateY(${to}px)` }], { duration, fill: 'both', easing: 'linear' });
    if (paused || document.hidden || progress >= 1) animation.pause();
    animation.currentTime = progress * duration;
    animation.onfinish = () => { progress = 1; paused = true; remember(); label(); };
    label();
  };
  layout();
  const resize = new ResizeObserver(() => { cancelAnimationFrame(frame); frame = requestAnimationFrame(layout); });
  resize.observe(viewport); resize.observe(track);
  root.addEventListener('click', event => {
    const control = event.target.closest('[data-introduction]');
    if (!control) return;
    if (control.dataset.introduction === 'pause') {
      if (progress >= 1) { progress = 0; animation.currentTime = 0; }
      if (paused) { paused = false; animation?.play(); label(); }
      else pauseMotion();
    } else if (control.dataset.introduction === 'synopsis') {
      pauseMotion(); closeSynopsis = openSynopsis(id, control);
    } else if (control.dataset.introduction === 'continue') onContinue();
  }, options);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pauseMotion(); }, options);
  reduced.addEventListener('change', layout, options);
  const settings = new MutationObserver(layout);
  settings.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion', 'data-contrast'] });
  return () => { remember(); controller.abort(); settings.disconnect(); resize.disconnect(); cancelAnimationFrame(frame); animation?.cancel(); closeSynopsis?.(); };
}
