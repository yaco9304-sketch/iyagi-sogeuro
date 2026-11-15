import { mountSoundEffects } from './sound-effects.js';
import { commonMusic, musicForContext } from './music-registry.js';

export const defaultMusicVolume = 30;
const volumeKey = 'iyagi-music-volume';

export function parseMusicVolume(value) {
  return Number.isInteger(value) && value >= 0 && value <= 100 ? value : defaultMusicVolume;
}

export function createMusicController({ createAudio, volume = defaultMusicVolume, onChange = () => {}, track = commonMusic }) {
  let audio;
  let armed = false;
  let generation = 0;
  let level = parseMusicVolume(volume);
  let message = '음악이 꺼져 있어요.';
  const state = () => ({ armed, volume: level, message });
  const emit = () => onChange(state());

  function stop(nextMessage = '음악이 꺼져 있어요.') {
    armed = false;
    generation++;
    message = nextMessage;
    if (audio) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    emit();
  }

  async function enable() {
    if (armed) return;
    armed = true;
    const request = ++generation;
    message = '음악을 켜고 있어요.';
    emit();
    try {
      if (!audio) {
        audio = createAudio();
        audio.preload = 'none';
        audio.loop = true;
        audio.addEventListener('error', () => {
          if (armed) stop('음악 파일을 열지 못했어요. 다시 켜 주세요.');
        });
      }
      audio.volume = level / 100;
      audio.src = track.src;
      await audio.play();
      if (request === generation && armed) {
        message = '음악이 켜져 있어요.';
        emit();
      } else if (!armed) audio.pause();
    } catch (error) {
      if (request === generation && armed) {
        const blocked = error?.name === 'NotAllowedError';
        stop(blocked ? '브라우저가 음악 재생을 막았어요. 음악 켜기를 눌러 주세요.' : '음악을 재생하지 못했어요. 다시 켜 주세요.');
        if (blocked) return 'blocked';
      }
    }
  }

  function setVolume(value) {
    level = parseMusicVolume(value);
    if (audio) audio.volume = level / 100;
    emit();
  }

  function reset() {
    stop();
    setVolume(defaultMusicVolume);
  }

  function setTrack(nextTrack) {
    if (nextTrack === track) return;
    track = nextTrack;
    if (!armed) return;
    stop();
    void enable();
  }

  return { state, enable, stop, setVolume, setTrack, reset };
}

export function mountMusicSettings({ volume: initialVolume, assetBase, autoplay = false } = {}) {
  const toggle = document.querySelector('#music-toggle');
  const input = document.querySelector('#music-volume');
  const output = document.querySelector('#music-volume-output');
  const notice = document.querySelector('#music-status');
  const storageNotice = document.querySelector('#music-save-notice');
  let volume = initialVolume;
  if (volume === undefined) {
    volume = defaultMusicVolume;
    try { volume = parseMusicVolume(JSON.parse(localStorage.getItem(volumeKey))); } catch {}
  }

  function render(state) {
    toggle.textContent = state.armed ? '음악 끄기' : '음악 켜기';
    input.value = state.volume;
    output.value = `${state.volume}%`;
    notice.textContent = state.message;
  }

  const controller = createMusicController({
    volume,
    onChange: render,
    createAudio() {
      const audio = document.createElement('audio');
      audio.id = 'background-music';
      audio.hidden = true;
      document.body.append(audio);
      return audio;
    },
  });
  render(controller.state());

  const credit = document.querySelector('#music-credit');
  const trackLink = document.createElement('a');
  trackLink.textContent = '곡 페이지';
  trackLink.target = '_blank';
  trackLink.rel = 'noopener noreferrer';
  const licenseLink = document.createElement('a');
  licenseLink.textContent = '라이선스';
  licenseLink.target = '_blank';
  licenseLink.rel = 'noopener noreferrer';
  let currentTrack;
  function selectTrack(track) {
    if (currentTrack === track) return;
    currentTrack = track;
    controller.setTrack(assetBase ? { ...track, src: new URL(track.src, assetBase).href } : track);
    trackLink.href = track.sourcePage;
    licenseLink.href = track.licenseUrl;
    credit.replaceChildren(track.attribution, document.createElement('br'), trackLink, ' · ', licenseLink, ` · ${track.modification}`);
  }

  function saveVolume() {
    try {
      localStorage.setItem(volumeKey, JSON.stringify(controller.state().volume));
      storageNotice.textContent = '';
    } catch {
      storageNotice.textContent = '음량은 이 화면을 이용하는 동안 적용돼요.';
    }
  }

  let previousContext;
  let previousDiscussion;
  let previousHash;
  let startupPending = autoplay;
  function stopMusic(message) {
    startupPending = false;
    controller.stop(message);
  }
  function syncContext() {
    const hash = location.hash;
    const groupRoute = hash.startsWith('#class') || ['#group', '#room', '#lobby'].includes(hash);
    // Landing music belongs to the landing only: until story-app reports the screen (slow or failed module), go by the hash.
    const context = groupRoute ? 'group' : document.body.dataset.bgmContext || (!hash || hash === '#play-modes' ? 'landing' : 'solo');
    const signal = document.body.dataset.bgmDiscussion;
    const discussion = signal === 'true';
    if ((context === 'group' && previousContext !== 'group') ||
        (groupRoute && previousHash !== hash) ||
        (discussion && previousDiscussion === false)) stopMusic();
    selectTrack(musicForContext(context, document.body.dataset.bgmWork));
    previousContext = context;
    previousDiscussion = ['true', 'false'].includes(signal) ? discussion : null;
    previousHash = hash;
  }
  syncContext();
  const observer = new MutationObserver(syncContext);
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  const videoMessage = '영상 소리와 겹치지 않도록 음악을 껐어요.';
  const hasVideoSound = video => video?.tagName === 'VIDEO' && !video.paused && !video.ended && !video.muted && video.volume > 0;
  function stopForVideo(event) {
    if (hasVideoSound(event.target)) stopMusic(videoMessage);
  }
  async function startMusic() {
    if (!startupPending || controller.state().armed) return;
    syncContext();
    if (!startupPending || document.visibilityState !== 'visible') return;
    if ([...document.querySelectorAll('video')].some(hasVideoSound)) return stopMusic(videoMessage);
    if (await controller.enable() !== 'blocked') startupPending = false;
  }
  try {
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ['data-bgm-context', 'data-bgm-discussion', 'data-bgm-work'],
    });
    window.addEventListener('hashchange', syncContext, options);
    window.addEventListener('pagehide', () => stopMusic(), options);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') stopMusic();
    }, options);
    for (const type of ['click', 'keydown', 'touchend']) {
      document.addEventListener(type, event => {
        if (event.isTrusted && !event.target.closest?.('#music-toggle, #reset-settings, #prince-reset-settings')) void startMusic();
      }, options);
    }
    for (const type of ['play', 'volumechange']) {
      document.addEventListener(type, stopForVideo, { ...options, capture: true });
    }
    toggle.addEventListener('click', () => {
      startupPending = false;
      syncContext();
      if (document.visibilityState !== 'visible' || controller.state().armed) controller.stop();
      else if ([...document.querySelectorAll('video')].some(hasVideoSound)) controller.stop(videoMessage);
      else void controller.enable();
    }, options);
    input.addEventListener('input', () => {
      controller.setVolume(Number(input.value));
      saveVolume();
    }, options);
    toggle.disabled = false;
    input.disabled = false;
    void startMusic();
  } catch (error) {
    listeners.abort();
    observer.disconnect();
    throw error;
  }
  const effects = mountSoundEffects({ assetBase });
  return {
    reset() {
      startupPending = false;
      effects.reset();
      controller.reset();
      saveVolume();
    },
  };
}
