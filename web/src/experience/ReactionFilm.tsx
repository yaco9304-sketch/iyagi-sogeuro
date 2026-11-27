import { useEffect, useId, useRef, useState } from 'react';
import { reactionVideoForEvent } from '../../dist/reaction-videos.js';
import type { Current } from '../contracts/ensemble.js';

type Film = NonNullable<ReturnType<typeof reactionVideoForEvent>>;

export function useReactionFilm(view: Current | null, readingDialogOpen: boolean, onPrevious: (() => void) | undefined) {
  const previous = useRef(view);
  const [deferred, setDeferred] = useState(false);
  const [clips, setClips] = useState<Film[]>([]);
  useEffect(() => {
    const old = previous.current;
    previous.current = view;
    if (!view || !old || old.episode !== view.episode || old.seat !== view.seat || view.revision < old.revision) {
      setClips([]);
      return;
    }
    if (view.revision === old.revision) return;
    setDeferred(readingDialogOpen);
    const added = view.events.filter(event => event.id > old.revision)
      .map(event => reactionVideoForEvent(view, event))
      .filter((clip): clip is Film => clip !== null);
    if (added.length) setClips(items => [...items, ...added]);
  }, [view?.episode, view?.seat, view?.revision, readingDialogOpen]);
  useEffect(() => { if (!readingDialogOpen) setDeferred(false); }, [readingDialogOpen]);

  const clip = clips[0];
  return clip && !deferred
    ? <ReactionFilm key={clip.key} clip={clip} readingDialogOpen={readingDialogOpen} onPrevious={onPrevious} advance={() => setClips(items => items[0]?.key === clip.key ? items.slice(1) : items)} />
    : null;
}

function ReactionFilm({ clip, onPrevious, advance, readingDialogOpen }: {
  clip: Film; readingDialogOpen: boolean; onPrevious: (() => void) | undefined; advance(): void;
}) {
  const caption = useId();
  const stage = useRef<HTMLElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const requestedFullscreen = useRef(false);
  const inNativeFullscreen = useRef(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    stage.current?.focus({ preventScroll: true });
    if (document.documentElement.dataset.motion !== 'reduce' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      void player.current?.play().catch(() => {});
    }
  }, []);
  useEffect(() => { if (readingDialogOpen) player.current?.pause(); }, [readingDialogOpen]);
  useEffect(() => {
    const changed = () => {
      if (inNativeFullscreen.current && !document.fullscreenElement) advance();
      inNativeFullscreen.current = document.fullscreenElement === stage.current;
    };
    document.addEventListener('fullscreenchange', changed);
    return () => document.removeEventListener('fullscreenchange', changed);
  }, [advance]);
  function enterFullscreen() {
    if (requestedFullscreen.current || !document.fullscreenEnabled || !navigator.userActivation?.isActive) return;
    requestedFullscreen.current = true;
    void stage.current?.requestFullscreen().catch(() => {});
  }
  return <section className="reaction-film" ref={stage} tabIndex={-1} aria-label={`${clip.event.role}의 반응`}
    onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); advance(); } }}>
    <video ref={player} src={clip.src} poster={clip.poster} width={clip.width} height={clip.height}
      controls muted playsInline preload="metadata" aria-describedby={caption} onPlaying={enterFullscreen}
      onEnded={advance} onError={() => setFailed(true)}>
      <track default kind="captions" src={clip.captions} srcLang="ko" label="한국어" />
    </video>
    <div className="reaction-caption" id={caption}>
      <strong>{clip.event.role}</strong><span>{clip.event.speech || clip.event.label}</span>
      {failed && <p role="status">영상을 불러오지 못했어요. {clip.description}</p>}
    </div>
    <nav aria-label="반응 영상">
      {onPrevious && <button type="button" onClick={onPrevious}>← 이전 선택으로</button>}
      <button type="button" onClick={advance}>{failed ? '장면 계속 읽기' : '건너뛰기'}</button>
    </nav>
  </section>;
}
