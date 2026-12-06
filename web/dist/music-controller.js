import { commonMusic } from './music-registry.js';

export const defaultMusicVolume = 30;

export function parseMusicVolume(value) {
  return Number.isInteger(value) && value >= 0 && value <= 100 ? value : defaultMusicVolume;
}

export function createMusicController({ createAudio, volume = defaultMusicVolume, onChange = () => {}, track = commonMusic }) {
  let audio;
  let armed = false;
  let generation = 0;
  let resumeAt = track.startAt ?? 0;
  let level = parseMusicVolume(volume);
  let message = '음악이 꺼져 있어요.';
  const state = () => ({ armed, volume: level, message });
  const emit = () => onChange(state());

  function stop(nextMessage = '음악이 꺼져 있어요.') {
    if (armed && track.startAt && audio?.readyState >= 2 && audio.currentTime > 0) resumeAt = audio.currentTime;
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
      if (resumeAt > 0) audio.currentTime = resumeAt;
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
    resumeAt = track.startAt ?? 0;
    setVolume(defaultMusicVolume);
  }

  function setTrack(nextTrack) {
    if (nextTrack === track) return;
    const wasPlaying = armed;
    if (wasPlaying) stop();
    track = nextTrack;
    resumeAt = track.startAt ?? 0;
    if (wasPlaying) void enable();
  }

  return { state, enable, stop, setVolume, setTrack, reset };
}
