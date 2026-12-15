import { sceneSounds } from './scene-sound.js';

const defaults = { enabled: true, volume: 25 };
const files = { lift: 'book-lift.mp3', open: 'book-riffle.mp3', page: 'page-turn.mp3', confirm: 'confirm.mp3' };

export function playEffect(name) {
  globalThis.document?.dispatchEvent(new CustomEvent('iyagi-sound', { detail: name }));
}

export function createSoundEffects({ createAudio, allowed = () => true, now = () => performance.now(), preferences = defaults, resolve = file => `assets/sounds/${file}` }) {
  let enabled = preferences.enabled !== false;
  let volume = Number.isInteger(preferences.volume) && preferences.volume >= 0 && preferences.volume <= 100 ? preferences.volume : defaults.volume;
  let audio, last = -Infinity, lastName, deadline;
  function stop() {
    clearTimeout(deadline);
    deadline = undefined;
    if (!audio) return;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
  }
  function play(name) {
    if ((!Object.hasOwn(files, name) && !sceneSounds.has(name)) || !enabled || !volume || !allowed() || (name === lastName && now() - last < 120)) return;
    last = now();
    lastName = name;
    try {
      if (!audio) {
        audio = createAudio();
        audio.preload = 'none';
        audio.addEventListener('error', stop);
      }
      stop();
      audio.volume = volume / 100;
      const isScene = sceneSounds.has(name);
      audio.src = resolve(isScene ? name + '.mp3' : files[name]);
      const started = audio.play();
      if (!isScene) {
        void started.catch(() => {});
        return;
      }
      // A late sound would seem to belong to the next action. Never let the
      // rejection of an earlier play() cancel its replacement on this player.
      const timer = setTimeout(stop, 550);
      deadline = timer;
      void started.then(() => {
        if (deadline !== timer) return;
        clearTimeout(timer);
        deadline = undefined;
      }, () => { if (deadline === timer) stop(); });
    } catch { /* Sound must never interrupt reading or a successful choice. */ }
  }
  function configure(next) {
    if (typeof next.enabled === 'boolean') enabled = next.enabled;
    if (Number.isInteger(next.volume) && next.volume >= 0 && next.volume <= 100) volume = next.volume;
    if (!enabled || !volume) stop();
    else if (audio) audio.volume = volume / 100;
  }
  const stopScene = () => { if (sceneSounds.has(lastName)) stop(); };
  return { play, stop, stopScene, configure, state: () => ({ enabled, volume }) };
}
