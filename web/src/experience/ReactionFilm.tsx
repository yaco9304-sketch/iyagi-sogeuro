import { useEffect, useId, useRef, useState } from 'react';
import { reactionVideoForEvent } from '../../dist/reaction-videos.js';
import type { Current } from '../contracts/ensemble.js';

type Film = NonNullable<ReturnType<typeof reactionVideoForEvent>>;

export function useReactionFilm(view: Current | null, readingDialogOpen: boolean) {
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
    setClips(view.events.filter(event => event.id > old.revision)
      .map(event => reactionVideoForEvent(view, event))
      .filter((clip): clip is Film => clip !== null));
  }, [view?.episode, view?.seat, view?.revision, readingDialogOpen]);
  useEffect(() => { if (!readingDialogOpen) setDeferred(false); }, [readingDialogOpen]);

  const clip = clips[0];
  return clip && !deferred
    ? <ReactionFilm key={clip.key} clip={clip} readingDialogOpen={readingDialogOpen} hasNext={clips.length > 1} advance={() => setClips(items => items.slice(1))} />
    : null;
}

function ReactionFilm({ clip, hasNext, advance, readingDialogOpen }: { clip: Film; readingDialogOpen: boolean; hasNext: boolean; advance(): void }) {
  const caption = useId();
  const player = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (document.documentElement.dataset.motion !== 'reduce' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      void player.current?.play().catch(() => {});
    }
  }, []);
  useEffect(() => { if (readingDialogOpen) player.current?.pause(); }, [readingDialogOpen]);
  return <figure className="reaction-film" aria-label={`${clip.event.role}의 반응`}>
    <video ref={player} src={clip.src} poster={clip.poster} width={clip.width} height={clip.height}
      controls muted playsInline preload="metadata" aria-describedby={caption} onError={() => setFailed(true)}>
      <track default kind="captions" src={clip.captions} srcLang="ko" label="한국어" />
    </video>
    <figcaption id={caption}>
      <strong>{clip.event.role}</strong>
      <span>{clip.event.speech || clip.event.label}</span>
      <small>{clip.description}</small>
    </figcaption>
    {failed && <p role="status">영상을 불러오지 못했어요. 글로 이어서 읽을 수 있어요.</p>}
    <button className="text-button" type="button" onClick={advance}>{hasNext ? '다음 반응 보기' : '장면 그림 보기'}</button>
  </figure>;
}
