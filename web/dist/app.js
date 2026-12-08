import { mountReadingSettings } from './react/reading-settings.js';
import { currentTurnNotice, subscribeTurnNotice } from './turn-notice.js';
mountReadingSettings({ autoplay: true, turnNotice: { getSnapshot: currentTurnNotice, subscribe: subscribeTurnNotice } });
const root = document.documentElement;
const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const bgVideo = document.querySelector('.story-video');
const portraitQuery = window.matchMedia('(max-aspect-ratio: 3/4)');
const prefersStill = () => motionQuery.matches || navigator.connection?.saveData;
let needsGesture = false;
let videoPlayAttempt = 0;
let suspendedVideo;

function syncBackgroundVideo() {
  if (!bgVideo) return;
  const still = prefersStill();
  root.toggleAttribute('data-landing-background-paused', still || needsGesture);
  const attempt = ++videoPlayAttempt;
  if (location.hash && location.hash !== '#play-modes') {
    const src = bgVideo.getAttribute('src');
    if (src) {
      if (bgVideo.readyState >= HTMLMediaElement.HAVE_METADATA) suspendedVideo = { src, time: bgVideo.currentTime };
      bgVideo.pause();
      bgVideo.removeAttribute('src');
      bgVideo.load();
      delete root.dataset.bgVideo;
    }
    return;
  }
  const src = portraitQuery.matches ? bgVideo.dataset.portraitSrc :
    (bgVideo.canPlayType('video/mp4') ? bgVideo.dataset.landscapeSrc : bgVideo.dataset.webmSrc);
  const sourceChanged = bgVideo.getAttribute('src') !== src;
  if (sourceChanged || still) delete root.dataset.bgVideo;
  if (still || needsGesture || document.hidden || document.querySelector('dialog[open]')) {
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
      root.setAttribute('data-landing-background-paused', '');
    }
  });
}

function retryBlockedVideo(event) {
  if (!needsGesture || !event.isTrusted) return;
  needsGesture = false;
  syncBackgroundVideo();
}
document.addEventListener('click', retryBlockedVideo);
document.addEventListener('keydown', retryBlockedVideo);
if (bgVideo) {
  motionQuery.addEventListener('change', syncBackgroundVideo);
  navigator.connection?.addEventListener?.('change', syncBackgroundVideo);
  bgVideo.addEventListener('loadedmetadata', () => {
    if (suspendedVideo?.src === bgVideo.getAttribute('src') && suspendedVideo.time > 0 && suspendedVideo.time < bgVideo.duration) {
      bgVideo.currentTime = suspendedVideo.time;
    }
    suspendedVideo = undefined;
  });
  bgVideo.addEventListener('playing', () => {
    if (!bgVideo.paused && !prefersStill()) {
      root.dataset.bgVideo = 'playing';
      needsGesture = false;
      root.removeAttribute('data-landing-background-paused');
    }
  });
  bgVideo.addEventListener('error', () => delete root.dataset.bgVideo);
  portraitQuery.addEventListener('change', syncBackgroundVideo);
  window.addEventListener('hashchange', syncBackgroundVideo);
  document.addEventListener('visibilitychange', syncBackgroundVideo);
  new MutationObserver(syncBackgroundVideo).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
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
