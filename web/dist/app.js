import { mountReadingSettings } from './react/reading-settings.js';
import { currentTurnNotice, subscribeTurnNotice } from './turn-notice.js';
mountReadingSettings({ autoplay: true, turnNotice: { getSnapshot: currentTurnNotice, subscribe: subscribeTurnNotice } });
const root = document.documentElement;
const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const bgVideo = document.querySelector('.story-video');
const backgroundToggle = document.querySelector('#landing-background-toggle');
const portraitQuery = window.matchMedia('(max-aspect-ratio: 3/4)');
const canShowVideo = () => !motionQuery.matches && !navigator.connection?.saveData;
const backgroundPaused = () => root.hasAttribute('data-landing-background-paused');
let videoPlayAttempt = 0;

function setBackgroundPaused(paused) {
  root.toggleAttribute('data-landing-background-paused', paused);
  if (backgroundToggle) backgroundToggle.textContent = paused ? '배경 재생' : '배경 멈추기';
}

// Keep the matching illustration visible until the selected clip starts playing.
function syncBackgroundVideo() {
  if (backgroundToggle) backgroundToggle.hidden = motionQuery.matches;
  if (!bgVideo) return;
  const attempt = ++videoPlayAttempt;
  const portraitSource = portraitQuery.matches ? bgVideo.dataset.portraitSrc ?? null : null;
  const sourceChanged = bgVideo.getAttribute('src') !== portraitSource;
  const shown = canShowVideo();
  const active = shown && !backgroundPaused() && document.visibilityState === 'visible' && !document.body.classList.contains('in-story') && !document.querySelector('dialog[open]');
  if (!shown || sourceChanged) delete root.dataset.bgVideo;
  if (active) {
    if (sourceChanged) {
      if (portraitSource) bgVideo.setAttribute('src', portraitSource);
      else bgVideo.removeAttribute('src');
      bgVideo.load();
    }
    bgVideo.play().catch(error => {
      if (attempt !== videoPlayAttempt || !bgVideo.paused) return;
      delete root.dataset.bgVideo;
      if (error?.name === 'NotAllowedError') setBackgroundPaused(true);
    });
  }
  else bgVideo.pause();
}

backgroundToggle?.addEventListener('click', () => {
  setBackgroundPaused(!backgroundPaused());
  syncBackgroundVideo();
});
motionQuery.addEventListener('change', syncBackgroundVideo);
if (bgVideo) {
  bgVideo.addEventListener('playing', () => { if (!bgVideo.paused && bgVideo.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && canShowVideo() && !backgroundPaused()) root.dataset.bgVideo = 'playing'; });
  bgVideo.addEventListener('error', () => delete root.dataset.bgVideo, true);
  portraitQuery.addEventListener('change', syncBackgroundVideo);
  document.addEventListener('visibilitychange', syncBackgroundVideo);
  new MutationObserver(syncBackgroundVideo).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  document.querySelectorAll('dialog').forEach(dialog => new MutationObserver(syncBackgroundVideo).observe(dialog, { attributes: true, attributeFilter: ['open'] }));
}
syncBackgroundVideo();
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
