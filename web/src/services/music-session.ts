import { createMusicController, parseMusicVolume } from '../../dist/music-controller.js';
import { musicForContext } from '../../dist/music-registry.js';
import { createSoundSession } from './sound-session.js';

export function createMusicSession({ assetBase, autoplay, changed }: { assetBase: URL; autoplay: boolean; changed: () => void }) {
  let volume = 30, audio: HTMLAudioElement | undefined, notice = '', startupPending = autoplay;
  try { volume = parseMusicVolume(JSON.parse(localStorage.getItem('iyagi-music-volume') || 'null')); } catch {}
  let track = musicForContext('landing');
  const listeners = new AbortController(), options = { signal: listeners.signal };
  const controller = createMusicController({ volume, onChange: changed, createAudio() {
    audio = document.createElement('audio'); audio.id = 'background-music'; audio.hidden = true; document.body.append(audio); return audio;
  } });
  const effects = createSoundSession(assetBase, changed);
  const stop = (message?: string) => { startupPending = false; controller.stop(message); };
  let previousContext: string | undefined, previousDiscussion: boolean | null = null, previousHash: string | undefined;
  function syncContext() {
    const hash = location.hash, groupRoute = hash.startsWith('#class') || ['#group', '#room', '#lobby'].includes(hash);
    const context = groupRoute ? 'group' : document.body.dataset.bgmContext || (!hash || hash === '#play-modes' ? 'landing' : 'solo');
    const signal = document.body.dataset.bgmDiscussion, discussion = signal === 'true';
    if ((context === 'group' && previousContext !== 'group') || (groupRoute && previousHash !== hash) || (discussion && previousDiscussion === false)) stop();
    const selected = musicForContext(context, document.body.dataset.bgmWork || document.body.dataset.work);
    if (selected !== track || previousContext === undefined) { track = selected; controller.setTrack({ ...track, src: new URL(track.src, assetBase).href }); changed(); }
    previousContext = context; previousDiscussion = signal === 'true' || signal === 'false' ? discussion : null; previousHash = hash;
  }
  const videoMessage = '영상 소리와 겹치지 않도록 음악을 껐어요.';
  const audibleVideo = () => [...document.querySelectorAll('video')].some(video => !video.paused && !video.ended && !video.muted && video.volume > 0);
  async function start() {
    if (!startupPending || controller.state().armed) return;
    syncContext();
    if (!startupPending || document.visibilityState !== 'visible') return;
    if (audibleVideo()) return stop(videoMessage);
    if (await controller.enable() !== 'blocked') startupPending = false;
  }
  function persist() {
    try { localStorage.setItem('iyagi-music-volume', JSON.stringify(controller.state().volume)); notice = ''; }
    catch { notice = '음량은 이 화면을 이용하는 동안 적용돼요.'; }
    changed();
  }
  const observer = new MutationObserver(syncContext);
  observer.observe(document.body, { attributes: true, attributeFilter: ['data-bgm-context', 'data-bgm-discussion', 'data-bgm-work', 'data-work'] });
  window.addEventListener('hashchange', syncContext, options);
  window.addEventListener('pagehide', () => stop(), options);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); }, options);
  for (const type of ['click', 'keydown', 'touchend']) document.addEventListener(type, event => {
    if (event.isTrusted && (!(event.target instanceof Element) || !event.target.closest('#music-toggle, #reset-settings, #prince-reset-settings'))) void start();
  }, options);
  for (const type of ['play', 'volumechange']) document.addEventListener(type, () => { if (audibleVideo()) stop(videoMessage); }, { ...options, capture: true });
  syncContext();
  return {
    state: () => ({ ...controller.state(), notice, track, effects: effects.state() }), start,
    toggle() { startupPending = false; syncContext(); if (document.hidden || controller.state().armed) controller.stop(); else if (audibleVideo()) controller.stop(videoMessage); else void controller.enable(); },
    setVolume(value: number) { controller.setVolume(value); persist(); },
    configureEffects: effects.configure,
    reset() { startupPending = false; effects.reset(); controller.reset(); persist(); },
    dispose() { listeners.abort(); observer.disconnect(); controller.stop(); effects.dispose(); audio?.remove(); },
  };
}
export type MusicSession = ReturnType<typeof createMusicSession>;
