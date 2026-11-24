import { attemptStorageKey, roomSessionKey, roomPendingKey } from './story-storage-keys.js';

const onLanding = () => !location.hash || location.hash === '#play-modes';
const notice = document.querySelector('#story-save-status');
const feedback = document.createElement('span');

function hasSavedState() {
  try {
    if (localStorage.getItem(attemptStorageKey) !== null) return true;
  } catch {
    // Let the story's storage recovery show its usual status.
    return true;
  }
  try {
    return sessionStorage.getItem(roomSessionKey) !== null || sessionStorage.getItem(roomPendingKey) !== null;
  } catch {
    return false;
  }
}

let status = 'idle';
let loadingTimer;
function loadStory() {
  if (status !== 'idle') return;
  status = 'loading';
  import('./story-app.js').then(() => {
    status = 'ready';
    clearFeedback();
  }, error => {
    console.error('이야기 화면을 열지 못했어요.', error);
    status = 'failed';
    syncStartup();
  });
}

function clearFeedback() {
  clearTimeout(loadingTimer);
  feedback.remove();
}

function syncStartup() {
  clearFeedback();
  if (onLanding() || status === 'ready') return;
  if (status === 'failed') {
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.textContent = '새로고침';
    retry.addEventListener('click', () => location.reload());
    feedback.replaceChildren('이야기 화면을 열지 못했어요. ', retry);
    notice.append(feedback);
    return;
  }
  loadStory();
  loadingTimer = setTimeout(() => {
    feedback.textContent = '이야기 화면을 열고 있어요.';
    notice.append(feedback);
  }, 250);
}

document.querySelector('[data-mode="solo"]').addEventListener('click', () => { location.hash = '#solo'; });
window.addEventListener('hashchange', syncStartup);
if (!onLanding()) syncStartup();
else if (hasSavedState()) loadStory();
