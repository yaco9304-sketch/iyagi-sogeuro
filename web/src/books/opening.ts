import { playEffect } from '../../dist/sound-effects.js';
import type { BookState } from '../services/book-store.js';

export function animateBook(stage: HTMLElement, state: BookState, finish: (takeFocus: boolean) => void) {
  const root = document.documentElement, reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let active = true, timer = 0, soundTimer = 0;
  const animations: Animation[] = [], listeners = new AbortController();
  const settle = () => { if (active) { active = false; finish(stage.contains(document.activeElement) || document.activeElement === document.body); } };
  const cleanup = () => { active = false; clearTimeout(timer); clearTimeout(soundTimer); listeners.abort(); observer.disconnect(); for (const animation of animations) animation.cancel(); };
  const observer = new MutationObserver(settle);
  observer.observe(root, { attributes: true, attributeFilter: ['data-motion', 'data-contrast', 'style'] });
  for (const type of ['resize', 'pagehide']) window.addEventListener(type, settle, { signal: listeners.signal });
  document.addEventListener('visibilitychange', settle, { signal: listeners.signal });
  document.addEventListener('click', event => { if (event.target instanceof Element && event.target.closest('[data-dialog]')) settle(); }, { signal: listeners.signal, capture: true });
  document.addEventListener('focusin', event => { if (event.target instanceof Element && event.target.closest('.utility-nav')) return; if (event.target instanceof Node && !stage.contains(event.target)) settle(); }, { signal: listeners.signal });
  reduced.addEventListener('change', settle, { signal: listeners.signal });
  const slot = stage.querySelector<HTMLElement>(`.pile-book[data-work="${state.work.id}"]`), body = slot?.querySelector<HTMLElement>('.shelf-book-body'), pile = stage.querySelector('.book-pile');
  if (state.phase.kind !== 'opening' || !state.shelfReady || !slot || !body || !pile || root.dataset.motion === 'reduce' || root.dataset.contrast === 'contrast' || reduced.matches || document.hidden || parseFloat(getComputedStyle(root).getPropertyValue('--read-scale')) > 1.2 || typeof slot.animate !== 'function') { settle(); return cleanup; }
  try {
    const width = body.offsetWidth, height = body.offsetHeight, origin = pile.getBoundingClientRect();
    if (!width || !height) { settle(); return cleanup; }
    const startAngle = innerWidth <= 700 ? -Math.acos(Math.min(1, slot.offsetWidth / width)) * 180 / Math.PI : -12;
    const scale = Math.max(.4, Math.min(1.65, (innerWidth - 48) / (width * 2.1), (innerHeight - 230) / height));
    const endX = innerWidth / 2 - origin.left - slot.offsetLeft, endY = Math.max(100, (innerHeight - height * scale) / 2 - 24) - origin.top - slot.offsetTop;
    const animate = (element: Element | null, frames: Keyframe[], duration: number, delay = 0, easing = 'cubic-bezier(.24,.68,.22,1)') => {
      if (!element) throw Error('Missing book art');
      const animation = element.animate(frames, { duration, delay, fill: 'both', easing }); animations.push(animation);
      void animation.finished.catch(settle); return animation;
    };
    timer = window.setTimeout(settle, 3200);
    animate(slot, [{ transform: `translate3d(0px, ${state.phase.lift}px, 0px) scale(1) rotateZ(0deg)` }, { transform: `translate3d(${endX * .45}px, ${endY * .65}px, 35px) scale(${1 + (scale - 1) * .45}) rotateZ(-2deg)`, offset: .42 }, { transform: `translate3d(${endX}px, ${endY}px, 0px) scale(${scale}) rotateZ(0deg)` }], 920);
    animate(body, [{ transform: `rotateY(${startAngle}deg) rotateX(0deg)` }, { transform: `rotateY(${startAngle * .58}deg) rotateX(5deg)`, offset: .4 }, { transform: 'rotateY(0deg) rotateX(0deg)' }], 940);
    soundTimer = window.setTimeout(() => { if (active) playEffect('open'); }, 580);
    animate(slot.querySelector('.book-cover'), [{ transform: 'rotateY(0deg) translateZ(3px)' }, { transform: 'rotateY(-168deg) translateZ(3px)' }], 720, 580, 'cubic-bezier(.35,0,.2,1)');
    [1, 2, 3].forEach((n, i) => animate(slot.querySelector(`.p${n}`), [{ transform: 'rotateY(0deg) translateZ(1px)' }, { transform: `rotateY(${-164 + i * 3}deg) translateZ(1px)` }], 650, 660 + i * 65, 'cubic-bezier(.35,0,.2,1)'));
    animate(stage.querySelector('.book-opening-wash'), [{ opacity: 0 }, { opacity: .88 }], 1160, 240);
    animate(body, [{ transformStyle: 'preserve-3d' }, { transformStyle: 'flat' }], 1, 1440, 'linear');
    const art = slot.querySelector('.book-entry-art');
    animate(art, [{ opacity: 0 }, { opacity: 1 }], 180, 1440);
    if (!art) throw Error('Missing entry art');
    const artStyle = getComputedStyle(art), artWidth = parseFloat(artStyle.width), artHeight = parseFloat(artStyle.height), nearScale = Math.max(innerWidth / artWidth, innerHeight / artHeight);
    const nearX = innerWidth / 2 - origin.left - slot.offsetLeft - (parseFloat(artStyle.left) + artWidth / 2) * nearScale;
    const nearY = innerHeight / 2 - origin.top - slot.offsetTop - (parseFloat(artStyle.top) + artHeight / 2) * nearScale;
    const approach = animate(slot, [{ transform: `translate3d(${endX}px, ${endY}px, 0px) scale(${scale})` }, { transform: `translate3d(${nearX}px, ${nearY}px, 0px) scale(${nearScale})` }], 1000, 1620, 'cubic-bezier(.55,.02,.25,1)');
    approach.effect?.updateTiming({ fill: 'forwards' }); void approach.finished.then(settle, settle);
  } catch { settle(); }
  return cleanup;
}
