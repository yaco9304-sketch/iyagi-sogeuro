const root = document.documentElement;
const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const fontInput = document.querySelector('#text-size');
const fontOutput = document.querySelector('#text-size-output');
const motionInput = document.querySelector('#motion-preference');
const saveNotice = document.querySelector('#save-notice');
const bgVideo = document.querySelector('.story-video');
const portraitQuery = window.matchMedia('(max-aspect-ratio: 3/4)');
const defaults = { scale: 100, motion: 'system', spacing: 'comfortable', contrast: 'paper' };
let settings = { ...defaults };
let musicSettings;
let musicResetRequested = false;

try {
  const stored = JSON.parse(localStorage.getItem('iyagi-reading-settings'));
  if (stored && typeof stored === 'object') {
    if (Number.isInteger(stored.scale) && stored.scale >= 100 && stored.scale <= 125 && stored.scale % 5 === 0) settings.scale = stored.scale;
    if (['system', 'reduce'].includes(stored.motion)) settings.motion = stored.motion;
    if (['comfortable', 'wide'].includes(stored.spacing)) settings.spacing = stored.spacing;
    if (['paper', 'contrast'].includes(stored.contrast)) settings.contrast = stored.contrast;
  }
} catch {
  // Reading remains available when the browser blocks local storage.
}

const reducedMotion = () => settings.motion === 'reduce' || motionQuery.matches;

function applySettings() {
  root.style.setProperty('--read-scale', settings.scale / 100);
  root.dataset.motion = reducedMotion() ? 'reduce' : 'normal';
  root.dataset.spacing = settings.spacing;
  root.dataset.contrast = settings.contrast;
  fontInput.value = settings.scale;
  fontOutput.value = `${settings.scale}%`;
  motionInput.value = settings.motion;
  document.querySelector('#line-spacing').value = settings.spacing;
  document.querySelector('#reading-background').value = settings.contrast;
  syncBackgroundVideo();
}

const videoGestureEvents = ['click', 'keydown', 'touchend'];
let videoGestureRetry = null;
let videoPlayAttempt = 0;

function clearVideoGestureRetry() {
  if (!videoGestureRetry) return;
  videoGestureEvents.forEach(type => document.removeEventListener(type, videoGestureRetry, true));
  videoGestureRetry = null;
}

function retryVideoOnGesture() {
  if (videoGestureRetry) return;
  videoGestureRetry = event => {
    if (event.isTrusted) syncBackgroundVideo();
  };
  videoGestureEvents.forEach(type => document.addEventListener(type, videoGestureRetry, true));
}

// The landscape background video plays only on the visible landing; reduced motion and portrait keep the still image.
function syncBackgroundVideo() {
  if (!bgVideo) return;
  const attempt = ++videoPlayAttempt;
  const shown = !reducedMotion() && !portraitQuery.matches && !navigator.connection?.saveData;
  const active = shown && document.visibilityState === 'visible' && !document.body.classList.contains('in-story') && !document.querySelector('dialog[open]');
  if (!shown) delete root.dataset.bgVideo;
  if (active) {
    clearVideoGestureRetry();
    bgVideo.play().catch(error => {
      if (attempt !== videoPlayAttempt || !bgVideo.paused) return;
      delete root.dataset.bgVideo;
      if (error?.name === 'NotAllowedError') retryVideoOnGesture();
    });
  }
  else bgVideo.pause();
}

function saveSettings() {
  applySettings();
  try {
    localStorage.setItem('iyagi-reading-settings', JSON.stringify(settings));
    saveNotice.textContent = '';
  } catch {
    saveNotice.textContent = '지금 선택한 설정은 이 화면을 이용하는 동안 적용돼요.';
  }
}

fontInput.addEventListener('input', () => {
  settings.scale = Number(fontInput.value);
  saveSettings();
});
motionInput.addEventListener('change', () => {
  settings.motion = motionInput.value;
  saveSettings();
});
for (const [id, key] of [['line-spacing', 'spacing'], ['reading-background', 'contrast']]) {
  document.getElementById(id).addEventListener('change', event => {
    settings[key] = event.target.value;
    saveSettings();
  });
}
document.querySelector('#reset-settings').addEventListener('click', () => {
  settings = { ...defaults };
  saveSettings();
  try {
    if (musicSettings) musicSettings.reset();
    else {
      musicResetRequested = true;
      document.querySelector('#music-volume').value = 30;
      document.querySelector('#music-volume-output').value = '30%';
      try { localStorage.removeItem('iyagi-music-volume'); } catch {}
    }
  } catch {}
});
motionQuery.addEventListener('change', applySettings);
if (bgVideo) {
  bgVideo.addEventListener('playing', () => { if (!bgVideo.paused && bgVideo.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && !reducedMotion() && !portraitQuery.matches) root.dataset.bgVideo = 'playing'; });
  bgVideo.addEventListener('error', () => delete root.dataset.bgVideo, true);
  portraitQuery.addEventListener('change', syncBackgroundVideo);
  document.addEventListener('visibilitychange', syncBackgroundVideo);
  new MutationObserver(syncBackgroundVideo).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  document.querySelectorAll('dialog').forEach(dialog => new MutationObserver(syncBackgroundVideo).observe(dialog, { attributes: true, attributeFilter: ['open'] }));
}
applySettings();

document.querySelectorAll('[data-setting-page]').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-setting-page]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    document.querySelectorAll('[data-settings-section]').forEach(section => { section.hidden = section.dataset.settingsSection !== button.dataset.settingPage; });
  });
});

document.querySelectorAll('[data-dialog]').forEach((button) => {
  button.addEventListener('click', () => document.getElementById(button.dataset.dialog).showModal());
});
document.querySelectorAll('[data-close]').forEach((button) => {
  button.addEventListener('click', () => button.closest('dialog').close());
});
document.querySelectorAll('dialog').forEach((dialog) => {
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
});


import('./music-controller.js')
  .then(({ mountMusicSettings }) => {
    musicSettings = mountMusicSettings({ volume: musicResetRequested ? 30 : undefined, autoplay: !musicResetRequested });
    if (musicResetRequested) musicSettings.reset();
  })
  .catch(() => {
    document.querySelector('#music-toggle').disabled = true;
    document.querySelector('#music-volume').disabled = true;
    document.querySelector('#music-status').textContent = '지금은 음악을 켤 수 없어요.';
    document.querySelector('.music-source').hidden = true;
  });
