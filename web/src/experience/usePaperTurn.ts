import { useLayoutEffect, useRef } from 'react';
import type { RefObject, TouchEvent } from 'react';

type Direction = -1 | 1;
type Turn = { layer: HTMLElement; width: number; height: number; direction: Direction; progress: number; frame: number };

// Only the two paragraphs are visual copies. The heading, controls and accessible
// text stay on the real page, and the reading position changes only on release.
function makeTurn(pane: HTMLElement, destination: string, direction: Direction): Turn | null {
  const paper = pane.parentElement;
  const paragraph = pane.querySelector<HTMLElement>('#scene-passage');
  if (!paper || !paragraph || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
  const rect = paper.getBoundingClientRect(), ink = paragraph.getBoundingClientRect();
  if (!rect.width || !ink.width) return null;

  const layer = document.createElement('div');
  layer.className = 'paper-turn';
  layer.setAttribute('aria-hidden', 'true');
  layer.inert = true;
  layer.style.setProperty('--ink-left', `${ink.left - rect.left}px`);
  layer.style.setProperty('--ink-top', `${ink.top - rect.top}px`);
  layer.style.setProperty('--ink-width', `${ink.width}px`);
  const current = paragraph.textContent ?? '';
  for (const side of ['under', 'over']) {
    const isDestination = direction === 1 ? side === 'under' : side === 'over';
    const face = document.createElement('div');
    face.className = `scene-passage-leaf paper-turn-face paper-turn-${side}`;
    const copy = document.createElement('p');
    copy.className = paragraph.className;
    copy.textContent = isDestination ? destination : current;
    face.append(copy);
    layer.append(face);
  }
  paper.append(layer);
  return { layer, width: rect.width, height: rect.height, direction, progress: 0, frame: 0 };
}

function paint(turn: Turn, progress: number) {
  turn.progress = progress;
  const { width, height, direction, layer } = turn;
  const lift = Math.sin(Math.PI * progress);
  const center = width * (direction === 1 ? 1 - progress : progress);
  const tilt = Math.min(width * .09, height * .065) * lift;
  layer.style.setProperty('--fold-top', `${center + tilt}px`);
  layer.style.setProperty('--fold-bottom', `${center - tilt}px`);
  layer.style.setProperty('--fold-angle', `${-Math.atan2(2 * tilt, height)}rad`);
  layer.style.setProperty('--fold-width', `${Math.min(66, width * .14) * lift}px`);
  layer.style.setProperty('--fold-light', String(lift));
}

export function usePaperTurn(pane: RefObject<HTMLElement | null>, key: string, pages: readonly object[], index: number,
  reading: boolean, turnPage: (index: number) => void, choose?: () => void) {
  const active = useRef<Turn | null>(null);
  const finger = useRef<{ x: number; y: number; time: number } | null>(null);

  function clear() {
    if (active.current) {
      cancelAnimationFrame(active.current.frame);
      active.current.layer.remove();
      active.current = null;
    }
  }
  useLayoutEffect(() => {
    const reset = () => { finger.current = null; clear(); };
    window.addEventListener('resize', reset);
    return () => { window.removeEventListener('resize', reset); reset(); };
  }, [key, pages.length, reading]);

  function prepare(direction: Direction) {
    const destination = pages[index + direction];
    if (!destination || !('text' in destination) || typeof destination.text !== 'string' || !pane.current) return null;
    if (active.current?.direction !== direction || active.current.frame) {
      clear();
      active.current = makeTurn(pane.current, destination.text, direction);
      if (active.current) paint(active.current, 0);
    }
    return active.current;
  }
  function settle(to: 0 | 1) {
    const turn = active.current;
    if (!turn) return;
    cancelAnimationFrame(turn.frame);
    const from = turn.progress, start = performance.now();
    const duration = (to ? 255 : 155) * Math.abs(to - from);
    const frame = (now: number) => {
      if (active.current !== turn) return;
      const time = Math.min(1, (now - start) / Math.max(1, duration));
      paint(turn, from + (to - from) * (1 - (1 - time) ** 2));
      if (time === 1) clear();
      else turn.frame = requestAnimationFrame(frame);
    };
    turn.frame = requestAnimationFrame(frame);
  }
  function go(direction: Direction) {
    if (!pages[index + direction]) {
      clear();
      if (direction === 1) choose?.();
      return;
    }
    prepare(direction);
    settle(1);
    turnPage(index + direction);
  }
  function cancel() {
    if (!finger.current) return;
    finger.current = null;
    settle(0);
  }
  return {
    previous: () => go(-1), next: () => go(1),
    handlers: {
      onTouchStart(event: TouchEvent<HTMLElement>) {
        const target = event.target, touch = event.touches[0];
        if (event.touches.length !== 1 || !touch || !(target instanceof Element) || !event.currentTarget.contains(target) ||
            target.closest('button:not(.scene-open, .ending-memory-link), a, input, textarea, select, summary, dialog, .dialogue-receipt')) {
          if (finger.current) cancel();
          return;
        }
        clear();
        finger.current = { x: touch.clientX, y: touch.clientY, time: event.timeStamp };
      },
      onTouchMove(event: TouchEvent<HTMLElement>) {
        const point = finger.current, touch = event.touches[0];
        if (!point || !touch) return;
        const dx = touch.clientX - point.x, dy = touch.clientY - point.y;
        if (event.touches.length !== 1 || (Math.abs(dy) > 14 && Math.abs(dy) >= Math.abs(dx)) ||
            window.getSelection()?.type === 'Range') { cancel(); return; }
        if (Math.abs(dx) < 8 || Math.abs(dx) < 1.6 * Math.abs(dy)) {
          if (active.current) paint(active.current, 0);
          return;
        }
        const direction = dx < 0 ? 1 : -1;
        if (active.current && active.current.direction !== direction) clear();
        const turn = prepare(direction);
        if (turn) paint(turn, Math.min(.98, Math.abs(dx) / turn.width));
      },
      onTouchCancel: cancel,
      onTouchEnd(event: TouchEvent<HTMLElement>) {
        const point = finger.current, touch = event.changedTouches[0];
        if (!point || !touch) return;
        finger.current = null;
        const dx = touch.clientX - point.x, dy = touch.clientY - point.y;
        const distance = Math.abs(dx);
        const width = pane.current?.clientWidth ?? event.currentTarget.clientWidth;
        const flick = distance / Math.max(1, event.timeStamp - point.time) >= .4;
        const threshold = flick ? 52 : Math.min(144, Math.max(60, width * .25));
        if (event.touches.length || window.getSelection()?.type === 'Range' || document.querySelector('dialog[open]') ||
            distance < threshold || distance < 1.6 * Math.abs(dy)) { settle(0); return; }
        event.preventDefault();
        go(dx < 0 ? 1 : -1);
      },
    },
  };
}
