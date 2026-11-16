import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import captions from '../../dist/assets/video/tokki-recap-v2.ko.vtt';
const clock = (value: number) => `${Math.floor(value / 60)}:${String(Math.floor(value % 60)).padStart(2, '0')}`;
const initial = { paused: true, ended: false, time: 0, duration: 0, muted: false, captions: true, caption: '', nativeFullscreen: false };
export function Recap({ onContinue, titleId = 'chapter-title' }: { onContinue(): void; titleId?: string }) {
  const video = useRef<HTMLVideoElement>(null), canvas = useRef<HTMLCanvasElement>(null), [state, setState] = useState(initial), [error, setError] = useState('');
  const captionEnabled = useRef(true), nativeFullscreen = useRef(false);
  useEffect(() => {
    const media = video.current, background = canvas.current; if (!media || !background) return;
    const trackElement = media.querySelector('track'); if (!trackElement) return;
    const track = trackElement.track, listeners = new AbortController(), options = { signal: listeners.signal };
    const captionsUrl = URL.createObjectURL(new Blob([captions], { type: 'text/vtt' })); trackElement.src = captionsUrl; track.mode = 'hidden';
    const sync = () => {
      const caption = [...(track.activeCues || [])].flatMap(cue => cue instanceof VTTCue ? [cue.text] : []).join('\n');
      setState({ paused: media.paused, ended: media.ended, time: media.currentTime, duration: Number.isFinite(media.duration) ? media.duration : 0, muted: media.muted, captions: captionEnabled.current, caption, nativeFullscreen: nativeFullscreen.current || track.mode === 'showing' });
    };
    const paint = () => { try { if (media.readyState >= 2) background.getContext('2d')?.drawImage(media, 0, 0, 48, 27); } catch {} };
    const fullscreen = (enabled: boolean) => { nativeFullscreen.current = enabled; track.mode = captionEnabled.current ? enabled ? 'showing' : 'hidden' : 'disabled'; sync(); };
    for (const event of ['play', 'pause', 'ended', 'timeupdate', 'loadedmetadata', 'durationchange', 'volumechange']) media.addEventListener(event, sync, options);
    for (const event of ['loadeddata', 'seeked', 'timeupdate']) media.addEventListener(event, paint, options);
    media.addEventListener('playing', () => setError(''), options);
    media.addEventListener('error', () => setError('영상을 불러오지 못했어요. 작품 속 상황부터 읽을 수 있어요.'), options);
    track.addEventListener('cuechange', sync, options);
    media.textTracks.addEventListener('change', () => { captionEnabled.current = track.mode !== 'disabled'; sync(); }, options);
    document.addEventListener('fullscreenchange', () => fullscreen(document.fullscreenElement === media), options);
    media.addEventListener('webkitbeginfullscreen', () => fullscreen(true), options); media.addEventListener('webkitendfullscreen', () => fullscreen(false), options);
    document.addEventListener('visibilitychange', () => { if (document.hidden) media.pause(); }, options);
    window.addEventListener('pagehide', () => media.pause(), options);
    sync();
    return () => { listeners.abort(); media.pause(); trackElement.removeAttribute('src'); URL.revokeObjectURL(captionsUrl); };
  }, []);
  const toggle = () => { const media = video.current; if (!media) return; if (!media.paused) media.pause(); else void media.play().catch(() => setError('재생 버튼을 다시 눌러 주세요. 작품 속 상황부터 읽어도 좋아요.')); };
  const toggleCaptions = () => { const track = video.current?.textTracks[0]; if (!track) return; captionEnabled.current = !captionEnabled.current; track.mode = captionEnabled.current ? nativeFullscreen.current ? 'showing' : 'hidden' : 'disabled'; setState(s => ({ ...s, captions: captionEnabled.current })); };
  const label = state.paused ? state.ended ? '다시 재생' : '재생' : '일시정지', time = `${clock(state.time)}${state.duration ? ` / ${clock(state.duration)}` : ''}`;
  const poster = 'assets/reading/tokki-king-ill-v1.webp', style: CSSProperties & { '--recap-poster': string } = { '--recap-poster': `url("${poster}")` };
  return <section id="palace-recap" className="palace-recap palace-recap-entry" aria-labelledby={titleId} data-playing={!state.paused && !state.ended}>
    <header className="dialog-header"><h1 id={titleId} tabIndex={-1}>토끼전 이야기 돌아보기</h1></header><div className="dialog-body"><div className="palace-recap-player" style={style}>
      <canvas ref={canvas} className="recap-ambience" width={48} height={27} aria-hidden="true" />
      <video ref={video} playsInline preload="none" src="assets/video/tokki-recap-seek-v4.mp4" data-recap-source="assets/video/tokki-recap-seek-v4.mp4" poster={poster} aria-label="토끼전 주요 사건 복습 영상" onClick={toggle}><track kind="captions" srcLang="ko" label="한국어" default /></video>
      <p className="palace-recap-caption" hidden={!state.captions || state.nativeFullscreen || !state.caption}>{state.caption}</p>
      <button type="button" className="recap-start" data-recap-control="play" hidden={!state.paused || Boolean(state.time)} onClick={toggle}>▶ 이야기 보기</button>
      <div className="recap-controls"><button type="button" data-recap-control="play" aria-label={`영상 ${label}`} onClick={toggle}>{state.paused ? '▶' : 'Ⅱ'} {label}</button><input type="range" min="0" max="1000" step="1" value={state.duration ? Math.round(state.time / state.duration * 1000) : 0} disabled={!state.duration} aria-label="영상 재생 위치" aria-valuetext={time} onChange={event => { if (video.current && state.duration) video.current.currentTime = Number(event.currentTarget.value) / 1000 * state.duration; }} /><output aria-live="off">{time}</output><button type="button" data-recap-control="captions" aria-pressed={state.captions} aria-label={`자막 ${state.captions ? '켜짐' : '꺼짐'}`} onClick={toggleCaptions}>자막</button><button type="button" data-recap-control="mute" aria-pressed={state.muted} aria-label={`영상 소리 ${state.muted ? '켜기' : '끄기'}`} onClick={() => { if (video.current) video.current.muted = !video.current.muted; }}>소리</button></div>
    </div><p data-recap-error role="status" hidden={!error}>{error}</p><p className="palace-recap-note">용궁에서 육지로 돌아오는 이야기예요. 작품에는 그 뒤의 이야기도 이어져요.</p><button type="button" className="story-button" data-palace="recap-continue" onClick={() => { video.current?.pause(); onContinue(); }}>인물 고르기 →</button></div>
  </section>;
}
