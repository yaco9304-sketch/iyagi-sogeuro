import { useEffect, useRef, useState } from 'react';
import { choiceClip } from '../../dist/choice-clips.js';
import { sceneSound } from '../../dist/scene-sound.js';
import { playEffect } from '../../dist/sound-effects.js';
import type { Current } from '../contracts/ensemble.js';

type Clip = NonNullable<ReturnType<typeof choiceClip>>;

function canLoadMedia() {
  const device = navigator as Navigator & { connection?: { saveData?: boolean } };
  return !document.hidden && !device.connection?.saveData;
}

function canPlay() {
  return canLoadMedia() && document.documentElement.dataset.motion !== 'reduce'
    && !matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Advancing, opening a dialog or leaving the tab consumes the cue. A render,
// position restore or refresh must never replay an earlier student's action.
export function useChoiceClip(view: Current, solo: boolean, available: boolean) {
  const before = useRef(view);
  const [clip, setClip] = useState<Clip | null>(null);
  useEffect(() => {
    const old = before.current;
    before.current = view;
    const sound = available && canLoadMedia() && sceneSound(old, view, solo);
    if (sound) playEffect(sound);
    if (!available || !canPlay()) setClip(null);
    else if (old.revision !== view.revision || old.episode !== view.episode || old.seat !== view.seat || old.world !== view.world) {
      setClip(choiceClip(old, view, solo));
    }
  }, [view, solo, available]);
  useEffect(() => {
    if (solo && available) return () => playEffect('stop-scene');
  }, [solo, available, view.revision, view.episode, view.seat, view.world]);
  if (!available || !clip || clip.revision !== view.revision) return null;
  return {
    frame: clip.frame?.src,
    video: <SilentGesture key={clip.revision + clip.id} clip={clip} />
  };
}

function SilentGesture({ clip }: { clip: Clip }) {
  const player = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<'loading'|'visible'|'done'>('loading');
  useEffect(() => {
    const video = player.current;
    if (!video) return;
    let active = true;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const stop = () => { if (active) setStatus('done'); };
    const visibility = () => { if (!canPlay()) stop(); };
    const slow = window.setTimeout(stop, 1100);
    const limit = window.setTimeout(stop, 4200);
    const playing = () => {
      clearTimeout(slow);
      if (active && canPlay()) setStatus('visible');
      else stop();
    };
    const settings = new MutationObserver(visibility);
    settings.observe(document.documentElement, {attributes:true, attributeFilter:['data-motion']});
    document.addEventListener('visibilitychange', visibility);
    reduced.addEventListener('change', visibility);
    video.addEventListener('playing', playing);
    video.muted = true;
    if (canPlay()) void video.play().catch(stop);
    else stop();
    return () => {
      active = false;
      clearTimeout(slow);
      clearTimeout(limit);
      video.removeEventListener('playing', playing);
      reduced.removeEventListener('change', visibility);
      document.removeEventListener('visibilitychange', visibility);
      settings.disconnect();
      video.pause();
      video.removeAttribute('src');
      video.load();
    };
  }, [status === 'done']);
  if (status === 'done') return null;
  return <video ref={player} aria-label={clip.description} tabIndex={-1} muted playsInline disablePictureInPicture
    data-plate={clip.frame ? (clip.frame.width / clip.frame.height > 1.5 ? 'wide' : 'standard') : undefined}
    data-whole-composition={clip.frame?.keepTogether || undefined}
    className="choice-clip" data-cue={clip.id} data-playing={status === 'visible' || undefined}
    src={clip.src} onEnded={() => setStatus('done')} onError={() => setStatus('done')} />;
}
