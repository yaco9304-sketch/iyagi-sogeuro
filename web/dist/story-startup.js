import { attemptStorageKey, roomSessionKey, roomPendingKey } from './story-storage-keys.js';

const onLanding = () => !location.hash || location.hash === '#play-modes';
const notice = document.querySelector('#story-save-status');
const feedback = document.createElement('span');
const solo = document.querySelector('[data-mode="solo"]');
const together = document.querySelector('[data-class-entry]');

function prepareModule(file) {
  if (navigator.connection?.saveData || document.querySelector('link[rel="modulepreload"][href="' + file + '"]')) return;
  const link = document.createElement('link');
  link.rel = 'modulepreload';
  link.href = file;
  document.head.append(link);
}

let warming = false;
function warmStory() {
  if (warming || status !== 'idle' || navigator.connection?.saveData) return;
  warming = true;
  prepareModule('./react/story-runtime.js');
  // Start the imports together even on browsers that only preload the entry file.
  import('./react/story-intent.js').then(({ dependencies }) => {
    for (const file of dependencies) prepareModule(file);
  }).catch(() => { /* The normal import still resolves its own dependencies. */ });
}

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
function loadStory() {
  if (status !== 'idle') return;
  status = 'loading';
  import('./react/story-runtime.js').then(() => {
    status = 'ready';
    clearFeedback();
  }, error => {
    console.error('이야기 화면을 열지 못했어요.', error);
    status = 'failed';
    syncStartup();
  });
}

function clearFeedback() {
  if (feedback.parentElement?.matches('.mode-entry')) feedback.parentElement.removeAttribute('aria-busy');
  feedback.remove();
  feedback.className = '';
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
  const mode = location.hash === '#solo' ? solo : location.hash.startsWith('#class') ? together : null;
  if (mode) showModeFeedback(mode);
  else {
    feedback.textContent = '이야기 화면을 열고 있어요.';
    notice.append(feedback);
  }
}

function showModeFeedback(mode) {
  mode.setAttribute('aria-busy', 'true');
  feedback.className = 'mode-description mode-loading';
  feedback.textContent = mode === solo ? '책장을 열고 있어요.' : '수업 입구를 열고 있어요.';
  mode.append(feedback);
}

const modes = document.querySelector('.play-modes');
for (const type of ['pointerover', 'focusin', 'pointerdown']) modes.addEventListener(type, event => {
  if (event.target.closest('.mode-entry')) warmStory();
});
modes.addEventListener('click', event => {
  const mode = event.target.closest('.mode-entry');
  if (!mode || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || status === 'ready' || status === 'failed') return;
  clearFeedback();
  showModeFeedback(mode);
  warmStory();
  loadStory();
});
document.querySelector('#experience').addEventListener('click', event => {
  if (event.target.closest('[data-action="open-book"]')) prepareModule('./react/ensemble-workspace.js');
});
window.addEventListener('hashchange', syncStartup);
if (!onLanding()) syncStartup();
else if (hasSavedState()) loadStory();
