import { useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { Book } from '../contracts/books.js';

const positions = new Map<string, { progress: number; paused: boolean; scroll: number }>();
export function Introduction({ book, onContinue, onSynopsis, onVideo }: { book: Book; onContinue(): void; onSynopsis(): void; onVideo(): void }) {
  const root = useRef<HTMLElement>(null), viewport = useRef<HTMLDivElement>(null), track = useRef<HTMLElement>(null);
  const controls = useRef({ toggle() {}, pause() {} });
  const [motion, setMotion] = useState({ still: true, label: '잠깐 멈추기' });
  useLayoutEffect(() => {
    const panel = viewport.current, text = track.current; if (!panel || !text) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)'), saved = positions.get(book.id), abort = new AbortController();
    let animation: Animation | null = null, duration = 1, progress = saved?.progress || 0, paused = saved?.paused || document.hidden, frame = 0;
    panel.scrollTop = saved?.scroll || 0;
    const remember = () => { if (animation) progress = Math.min(1, Math.max(0, Number(animation.currentTime || 0) / duration)); positions.set(book.id, { progress, paused, scroll: panel.scrollTop }); };
    const label = () => setMotion({ still: !animation, label: progress >= 1 ? '처음부터 보기' : paused ? '계속 보기' : '잠깐 멈추기' });
    const pause = () => { if (animation) { const time = animation.currentTime; animation.pause(); animation.currentTime = time; } paused = true; remember(); label(); };
    const layout = () => {
      remember(); animation?.cancel(); animation = null;
      const still = reduced.matches || document.documentElement.dataset.motion === 'reduce' || document.documentElement.dataset.contrast === 'contrast' || typeof text.animate !== 'function';
      if (still) { label(); return; }
      const last = text.lastElementChild?.getBoundingClientRect().height || 0, from = Math.min(24, panel.clientHeight * .05), to = -text.scrollHeight + Math.min(panel.clientHeight, (panel.clientHeight + last) / 2);
      duration = Math.max(40000, (from - to) / 18 * 1000);
      animation = text.animate([{ transform: `translateY(${from}px)` }, { transform: `translateY(${to}px)` }], { duration, fill: 'both', easing: 'linear' });
      if (paused || document.hidden || progress >= 1) animation.pause(); animation.currentTime = progress * duration;
      animation.onfinish = () => { progress = 1; paused = true; remember(); label(); }; label();
    };
    controls.current = { pause, toggle() { if (progress >= 1 && animation) { progress = 0; animation.currentTime = 0; } if (paused) { paused = false; animation?.play(); label(); } else pause(); } };
    layout();
    const resize = new ResizeObserver(() => { cancelAnimationFrame(frame); frame = requestAnimationFrame(layout); }); resize.observe(panel); resize.observe(text);
    const settings = new MutationObserver(layout); settings.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion', 'data-contrast'] });
    document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); }, { signal: abort.signal });
    return () => { remember(); abort.abort(); settings.disconnect(); resize.disconnect(); cancelAnimationFrame(frame); animation?.cancel(); };
  }, [book]);
  const style: CSSProperties & { '--introduction-art': string } = { '--introduction-art': `url('${book.intro.art}')` };
  return <section ref={root} className={`work-introduction${motion.still ? ' introduction-still' : ''}`} aria-label="이야기 시작" style={style}>
    <header className="introduction-heading"><p className="introduction-source">원작 요약</p><h1 id="chapter-title" tabIndex={-1}>{book.title}</h1></header>
    <div ref={viewport} className="introduction-viewport" tabIndex={0} aria-label="전체 줄거리"><article ref={track} className="introduction-crawl">{book.intro.parts.map(part => <section key={part.title} className="introduction-part"><h2>{part.title}</h2><p className="introduction-line">{part.text}</p></section>)}</article></div>
    <div className="introduction-controls"><div className="introduction-reading"><button type="button" data-introduction="pause" hidden={motion.still} onClick={() => controls.current.toggle()}>{motion.label}</button><button type="button" data-introduction="synopsis" aria-haspopup="dialog" onClick={() => { controls.current.pause(); onSynopsis(); }}>전체 글 보기</button>{book.id === 'palace-draft-v4' ? <button type="button" data-action="watch-tokki-recap" onClick={onVideo}>영상으로 보기</button> : null}</div><button type="button" className="introduction-continue" data-introduction="continue" onClick={onContinue}>인물 고르기 →</button></div>
  </section>;
}
