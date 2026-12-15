import { createSoundEffects } from '../../dist/sound-effects.js';

export function createSoundSession(assetBase: URL, changed: () => void) {
  let preferences: unknown;
  try { preferences = JSON.parse(localStorage.getItem('iyagi-sound-effects') || 'null'); } catch {}
  const source = preferences && typeof preferences === 'object' ? Object.fromEntries(Object.entries(preferences)) : {};
  const listeners = new AbortController(), options = { signal: listeners.signal };
  const audibleVideo = () => [...document.querySelectorAll('video')].some(video => !video.paused && !video.ended && !video.muted && video.volume > 0);
  const allowed = () => document.visibilityState === 'visible' && !location.hash.startsWith('#class') && !['#group', '#room', '#lobby'].includes(location.hash) && document.body.dataset.bgmContext !== 'group' && document.body.dataset.bgmDiscussion !== 'true' && !window.speechSynthesis?.speaking && !audibleVideo();
  let audio: HTMLAudioElement | undefined, notice = '';
  const effects = createSoundEffects({
    preferences: { enabled: source.enabled !== false, volume: typeof source.volume === 'number' ? source.volume : 25 }, allowed,
    resolve: (file: string) => new URL(`assets/sounds/${file}`, assetBase).href,
    createAudio() { audio = document.createElement('audio'); audio.id = 'interface-sound'; audio.hidden = true; document.body.append(audio); return audio; },
  });
  const stopForVideo = () => { if (audibleVideo()) effects.stop(); };
  document.addEventListener('iyagi-sound', event => {
    if (!(event instanceof CustomEvent) || typeof event.detail !== 'string') return;
    if (event.detail === 'stop') effects.stop();
    else if (event.detail === 'stop-scene') effects.stopScene();
    else effects.play(event.detail);
  }, options);
  document.addEventListener('visibilitychange', () => { if (document.hidden) effects.stop(); }, options);
  window.addEventListener('pagehide', effects.stop, options);
  window.addEventListener('hashchange', effects.stop, options);
  for (const type of ['play', 'volumechange']) document.addEventListener(type, stopForVideo, { ...options, capture: true });
  const observer = new MutationObserver(() => { if (!allowed()) effects.stop(); });
  observer.observe(document.body, { attributes: true, attributeFilter: ['data-bgm-context', 'data-bgm-discussion'] });
  function configure(next: { enabled?: boolean; volume?: number }) {
    effects.configure(next);
    try { localStorage.setItem('iyagi-sound-effects', JSON.stringify(effects.state())); notice = ''; }
    catch { notice = '효과음 설정은 이 화면에서만 유지돼요.'; }
    changed();
  }
  return { state: () => ({ ...effects.state(), notice }), configure, reset: () => configure({ enabled: false, volume: 25 }), dispose() { listeners.abort(); observer.disconnect(); effects.stop(); audio?.remove(); } };
}
