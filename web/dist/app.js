import { mountReadingSettings } from './react/reading-settings.js';
import { currentTurnNotice, subscribeTurnNotice } from './turn-notice.js';
mountReadingSettings({ autoplay: true, turnNotice: { getSnapshot: currentTurnNotice, subscribe: subscribeTurnNotice } });
const root = document.documentElement;
const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const bgVideo = document.querySelector('.story-video');
const backgroundToggle = document.querySelector('#landing-background-toggle');
const portraitQuery = window.matchMedia('(max-aspect-ratio: 3/4)');
const prefersStill = () => motionQuery.matches || navigator.connection?.saveData;
let playbackChoice = 'auto';
let needsGesture = false;
let videoPlayAttempt = 0;

function wantsPlayback() {
  return playbackChoice === 'play' || (playbackChoice === 'auto' && !prefersStill());
}

function updateBackgroundControl() {
  const paused = !wantsPlayback() || needsGesture;
  root.toggleAttribute('data-landing-background-paused', paused);
  if (backgroundToggle) {
    backgroundToggle.hidden = !bgVideo;
    backgroundToggle.textContent = paused ? '배경 재생' : '배경 멈추기';
  }
}

function syncBackgroundVideo() {
  if (!bgVideo) return;
  updateBackgroundControl();
  const attempt = ++videoPlayAttempt;
  const src = portraitQuery.matches ? bgVideo.dataset.portraitSrc :
    (bgVideo.canPlayType('video/mp4') ? bgVideo.dataset.landscapeSrc : bgVideo.dataset.webmSrc);
  const sourceChanged = bgVideo.getAttribute('src') !== src;
  if (sourceChanged || !wantsPlayback()) delete root.dataset.bgVideo;
  if (!wantsPlayback() || needsGesture || document.hidden || document.body.classList.contains('in-story') || document.querySelector('dialog[open]')) {
    bgVideo.pause();
    return;
  }
  bgVideo.muted = true;
  if (sourceChanged) bgVideo.src = src;
  bgVideo.play().catch(error => {
    if (attempt !== videoPlayAttempt || !bgVideo.paused) return;
    delete root.dataset.bgVideo;
    if (error.name === 'NotAllowedError') {
      needsGesture = true;
      updateBackgroundControl();
    }
  });
}

backgroundToggle?.addEventListener('click', () => {
  playbackChoice = !wantsPlayback() || needsGesture ? 'play' : 'pause';
  needsGesture = false;
  syncBackgroundVideo();
});
function retryBlockedVideo(event) {
  if (!needsGesture || !event.isTrusted || (event.target instanceof Element && event.target.closest('#landing-background-toggle'))) return;
  needsGesture = false;
  syncBackgroundVideo();
}
document.addEventListener('click', retryBlockedVideo);
document.addEventListener('keydown', retryBlockedVideo);
motionQuery.addEventListener('change', () => {
  if (playbackChoice !== 'pause') playbackChoice = 'auto';
  syncBackgroundVideo();
});
if (bgVideo) {
  bgVideo.addEventListener('playing', () => {
    if (!bgVideo.paused && wantsPlayback()) {
      root.dataset.bgVideo = 'playing';
      needsGesture = false;
      updateBackgroundControl();
    }
  });
  bgVideo.addEventListener('error', () => delete root.dataset.bgVideo);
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
