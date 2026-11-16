const defaults = { enabled: true, volume: 25 };
const files = { lift: 'book-lift.mp3', open: 'book-riffle.mp3', page: 'page-turn.mp3', confirm: 'confirm.mp3' };

export function playEffect(name) {
  globalThis.document?.dispatchEvent(new CustomEvent('iyagi-sound', { detail: name }));
}

export function createSoundEffects({ createAudio, allowed = () => true, now = () => performance.now(), preferences = defaults, resolve = file => `assets/sounds/${file}` }) {
  let enabled = preferences.enabled !== false;
  let volume = Number.isInteger(preferences.volume) && preferences.volume >= 0 && preferences.volume <= 100 ? preferences.volume : defaults.volume;
  let audio, last = -Infinity, lastName;
  function stop() {
    if (!audio) return;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
  }
  function play(name) {
    if (!files[name] || !enabled || !volume || !allowed() || (name === lastName && now() - last < 120)) return;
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
      audio.src = resolve(files[name]);
      // A blocked or superseded effect is dropped, never queued for a later click.
      void audio.play().catch(() => {});
    } catch { /* Sound must never interrupt reading or a successful choice. */ }
  }
  function configure(next) {
    if (typeof next.enabled === 'boolean') enabled = next.enabled;
    if (Number.isInteger(next.volume) && next.volume >= 0 && next.volume <= 100) volume = next.volume;
    if (!enabled || !volume) stop();
    else if (audio) audio.volume = volume / 100;
  }
  return { play, stop, configure, state: () => ({ enabled, volume }) };
}
