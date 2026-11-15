const preferenceKey = 'iyagi-sound-effects';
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

export function mountSoundEffects({ assetBase } = {}) {
  const section = document.createElement('section');
  section.setAttribute('aria-label', '효과음 설정');
  section.innerHTML = `<hr><h3>효과음</h3><button id="effects-toggle" type="button" class="solid-button">효과음 끄기</button><p class="small-note">책을 펼치거나 말을 확정할 때 짧게 들려요.</p><label class="setting-label" for="effects-volume">효과음 크기 <output id="effects-volume-output" for="effects-volume">25%</output></label><input id="effects-volume" type="range" min="0" max="100" step="1" value="25"><p id="effects-save-notice" class="small-note" role="status"></p><details><summary>효과음 출처</summary><p><a href="https://opengameart.org/content/10-book-page-flips" target="_blank" rel="noopener noreferrer">책장 녹음 — StarNinjas</a> · <a href="https://kenney.nl/assets/interface-sounds" target="_blank" rel="noopener noreferrer">클릭 — Kenney</a> · CC0 · 음량 조정</p></details>`;
  document.querySelector('#music-toggle').parentElement.append(section);
  const toggle = section.querySelector('#effects-toggle'), input = section.querySelector('#effects-volume');
  let preferences = defaults;
  try { preferences = JSON.parse(localStorage.getItem(preferenceKey)) || defaults; } catch {}
  const audibleVideo = () => [...document.querySelectorAll('video')].some(video => !video.paused && !video.ended && !video.muted && video.volume > 0);
  const allowed = () => document.visibilityState === 'visible' && !location.hash.startsWith('#class') && !['#group', '#room', '#lobby'].includes(location.hash) && document.body.dataset.bgmContext !== 'group' && document.body.dataset.bgmDiscussion !== 'true' && !audibleVideo();
  const effects = createSoundEffects({ preferences, allowed,
    resolve: file => new URL(`assets/sounds/${file}`, assetBase || document.baseURI).href,
    createAudio() {
      const audio = document.createElement('audio');
      audio.id = 'interface-sound'; audio.hidden = true; document.body.append(audio); return audio;
    },
  });
  function render() {
    const state = effects.state();
    toggle.textContent = state.enabled ? '효과음 끄기' : '효과음 켜기';
    toggle.setAttribute('aria-pressed', String(state.enabled));
    input.value = state.volume;
    section.querySelector('#effects-volume-output').value = `${state.volume}%`;
  }
  function save() {
    const notice = section.querySelector('#effects-save-notice');
    try { localStorage.setItem(preferenceKey, JSON.stringify(effects.state())); notice.textContent = ''; }
    catch { notice.textContent = '효과음 설정은 이 화면에서만 유지돼요.'; }
    render();
  }
  toggle.addEventListener('click', () => { effects.configure({ enabled: !effects.state().enabled }); save(); });
  input.addEventListener('input', () => { effects.configure({ volume: Number(input.value) }); save(); });
  document.addEventListener('iyagi-sound', event => event.detail === 'stop' ? effects.stop() : effects.play(event.detail));
  document.addEventListener('visibilitychange', () => { if (document.hidden) effects.stop(); });
  window.addEventListener('pagehide', effects.stop);
  window.addEventListener('hashchange', effects.stop);
  for (const type of ['play', 'volumechange']) document.addEventListener(type, () => { if (audibleVideo()) effects.stop(); }, true);
  const observer = new MutationObserver(() => { if (!allowed()) effects.stop(); });
  observer.observe(document.body, { attributes: true, attributeFilter: ['data-bgm-context', 'data-bgm-discussion'] });
  render();
  return { reset() { effects.configure({ enabled: false, volume: defaults.volume }); save(); } };
}
