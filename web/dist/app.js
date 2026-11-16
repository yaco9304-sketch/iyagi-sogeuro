import { mountReadingSettings } from './react/reading-settings.js';
import { currentTurnNotice, subscribeTurnNotice } from './turn-notice.js';
const settings = mountReadingSettings({ autoplay: true, turnNotice: { getSnapshot: currentTurnNotice, subscribe: subscribeTurnNotice } }).store;
const root = document.documentElement;
const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const bgVideo = document.querySelector('.story-video');
const portraitQuery = window.matchMedia('(max-aspect-ratio: 3/4)');
const reducedMotion = () => settings.getSnapshot().preferences.motion === 'reduce' || motionQuery.matches;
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

motionQuery.addEventListener('change', syncBackgroundVideo);
if (bgVideo) {
  bgVideo.addEventListener('playing', () => { if (!bgVideo.paused && bgVideo.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && !reducedMotion() && !portraitQuery.matches) root.dataset.bgVideo = 'playing'; });
  bgVideo.addEventListener('error', () => delete root.dataset.bgVideo, true);
  portraitQuery.addEventListener('change', syncBackgroundVideo);
  document.addEventListener('visibilitychange', syncBackgroundVideo);
  new MutationObserver(syncBackgroundVideo).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  document.querySelectorAll('dialog').forEach(dialog => new MutationObserver(syncBackgroundVideo).observe(dialog, { attributes: true, attributeFilter: ['open'] }));
}
syncBackgroundVideo();
let previousPreferences = settings.getSnapshot().preferences;
settings.subscribe(() => {
  if (previousPreferences === settings.getSnapshot().preferences) return;
  previousPreferences = settings.getSnapshot().preferences;
  syncBackgroundVideo();
});
document.querySelectorAll('[data-dialog]:not([data-dialog="settings-dialog"])').forEach((button) => {
  button.addEventListener('click', () => document.getElementById(button.dataset.dialog).showModal());
});
document.querySelectorAll('[data-close]:not(#settings-dialog [data-close])').forEach((button) => {
  button.addEventListener('click', () => button.closest('dialog').close());
});
document.querySelectorAll('dialog:not([data-react-settings])').forEach((dialog) => {
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
});
