import { sceneArt } from './tokki-experience-data.js';

export function recapMarkup(inline = false) {
  const tag = inline ? 'section' : 'dialog';
  return `<${tag} id="palace-recap" class="palace-recap${inline ? ' palace-recap-entry' : ''}" aria-labelledby="${inline ? 'chapter-title' : 'palace-recap-title'}"><header class="dialog-header"><${inline ? 'h1 id="chapter-title" tabindex="-1"' : 'h2 id="palace-recap-title"'}>토끼전 이야기 돌아보기</${inline ? 'h1' : 'h2'}>${inline ? '' : '<button type="button" class="story-button" data-palace="close-recap" autofocus>닫기</button>'}</header><div class="dialog-body"><video controls playsinline preload="none" data-recap-source="assets/video/tokki-recap-seek-v4.mp4" poster="${sceneArt.illness.src}" aria-label="토끼전 주요 사건 복습 영상"><track kind="captions" srclang="ko" label="한국어" default></video><p data-recap-error role="status" hidden>영상을 불러오지 못했어요. 작품 속 상황부터 읽을 수 있어요.</p><p class="palace-recap-note">용궁에서 육지로 돌아오는 이야기예요. 작품에는 그 뒤의 이야기도 이어져요.</p><button type="button" class="story-button" data-palace="recap-continue">${inline ? '인물 고르기 →' : '토끼가 되어 시작하기 →'}</button></div></${tag}>`;
}

export function mountRecap(container, onContinue) {
  const recap = container.querySelector('#palace-recap');
  if (!recap) return null;
  const video = recap.querySelector('video'), dialog = recap.tagName === 'DIALOG';
  const abort = new AbortController();
  const player = document.createElement('div');
  player.className = 'palace-recap-player';
  video.before(player); player.append(video);
  const caption = document.createElement('p');
  caption.className = 'palace-recap-caption'; caption.hidden = true;
  player.append(caption);
  const track = video.querySelector('track').track;
  let captionsEnabled = true, nativeFullscreen = false;
  const paintCaption = () => {
    caption.textContent = [...(track.activeCues || [])].map(cue => cue.text).join('\n');
    caption.hidden = !captionsEnabled || nativeFullscreen || track.mode === 'showing' || !caption.textContent;
  };
  const notice = recap.querySelector('[data-recap-error]'), loadFailed = notice.textContent;
  const error = text => {
    notice.textContent = text;
    notice.hidden = false;
  };
  if (!dialog) {
    const backdrop = document.createElement('canvas');
    backdrop.className = 'recap-ambience'; backdrop.width = 48; backdrop.height = 27;
    backdrop.setAttribute('aria-hidden', 'true'); player.prepend(backdrop);
    player.style.setProperty('--recap-poster', `url("${video.poster}")`);
    const paintAmbience = () => {
      if (video.readyState >= 2) backdrop.getContext('2d').drawImage(video, 0, 0, 48, 27);
    };
    for (const type of ['loadeddata', 'seeked', 'timeupdate']) video.addEventListener(type, paintAmbience, { signal: abort.signal });
    const controls = document.createElement('div');
    controls.className = 'recap-controls';
    controls.innerHTML = '<button type="button" data-recap-control="play" aria-label="영상 재생">▶ 재생</button><input type="range" min="0" max="1000" value="0" step="1" aria-label="영상 재생 위치"><output aria-live="off">0:00</output><button type="button" data-recap-control="captions" aria-pressed="true" aria-label="자막 켜짐">자막</button><button type="button" data-recap-control="mute" aria-pressed="false" aria-label="영상 소리 끄기">소리</button>';
    const start = document.createElement('button');
    start.type = 'button'; start.className = 'recap-start';
    start.dataset.recapControl = 'play'; start.textContent = '▶ 이야기 보기';
    player.append(start, controls);
    const seek = controls.querySelector('input'), time = controls.querySelector('output');
    const playButton = controls.querySelector('[data-recap-control="play"]');
    const clock = value => `${Math.floor(value / 60)}:${String(Math.floor(value % 60)).padStart(2, '0')}`;
    const sync = () => {
      recap.dataset.playing = String(!video.paused && !video.ended);
      const label = video.paused ? video.ended ? '다시 재생' : '재생' : '일시정지';
      playButton.textContent = `${video.paused ? '▶' : 'Ⅱ'} ${label}`;
      playButton.setAttribute('aria-label', `영상 ${label}`);
      start.hidden = !video.paused || Boolean(video.currentTime);
      seek.disabled = !Number.isFinite(video.duration) || !video.duration;
      if (!seek.disabled) seek.value = String(Math.round(video.currentTime / video.duration * 1000));
      time.textContent = `${clock(video.currentTime)}${Number.isFinite(video.duration) ? ` / ${clock(video.duration)}` : ''}`;
      seek.setAttribute('aria-valuetext', time.textContent);
    };
    const playRefused = '재생 버튼을 다시 눌러 주세요. 작품 속 상황부터 읽어도 좋아요.';
    const toggle = () => {
      if (video.paused) video.play().catch(reason => { if (reason.name === 'NotAllowedError') error(playRefused); });
      else video.pause();
    };
    player.addEventListener('click', event => {
      const control = event.target.closest('[data-recap-control]')?.dataset.recapControl;
      if (control === 'play' || event.target === video) toggle();
      if (control === 'captions') {
        captionsEnabled = !captionsEnabled; track.mode = captionsEnabled ? 'hidden' : 'disabled';
        const button = controls.querySelector('[data-recap-control="captions"]');
        button.setAttribute('aria-pressed', String(captionsEnabled)); button.setAttribute('aria-label', `자막 ${captionsEnabled ? '켜짐' : '꺼짐'}`); paintCaption();
      }
      if (control === 'mute') {
        video.muted = !video.muted;
        const button = controls.querySelector('[data-recap-control="mute"]');
        button.setAttribute('aria-pressed', String(video.muted)); button.setAttribute('aria-label', `영상 소리 ${video.muted ? '켜기' : '끄기'}`);
      }
    }, { signal: abort.signal });
    seek.addEventListener('input', () => { if (Number.isFinite(video.duration)) video.currentTime = Number(seek.value) / 1000 * video.duration; }, { signal: abort.signal });
    for (const type of ['play', 'pause', 'ended', 'timeupdate', 'loadedmetadata', 'durationchange']) video.addEventListener(type, sync, { signal: abort.signal });
    video.addEventListener('playing', () => { if (notice.textContent === playRefused) notice.hidden = true; }, { signal: abort.signal });
    container.addEventListener('keydown', event => {
      if (event.key !== 'Tab' || recap.closest('[hidden]') || document.querySelector('dialog[open]')) return;
      const back = container.querySelector('.book-back');
      const targets = [back, ...(start.hidden ? [] : [start]), playButton, seek, ...controls.querySelectorAll('[data-recap-control="captions"], [data-recap-control="mute"]'), recap.querySelector('[data-palace="recap-continue"]')].filter(element => element && !element.disabled);
      if (event.shiftKey && document.activeElement === targets[0]) { event.preventDefault(); targets.at(-1).focus(); }
      else if (!event.shiftKey && document.activeElement === targets.at(-1)) { event.preventDefault(); targets[0].focus(); }
    }, { signal: abort.signal });
    video.controls = false; sync();
    document.addEventListener('visibilitychange', () => { if (document.hidden) video.pause(); }, { signal: abort.signal });
  }
  track.mode = 'hidden';
  track.addEventListener('cuechange', paintCaption, { signal: abort.signal });
  video.textTracks.addEventListener('change', () => { captionsEnabled = track.mode !== 'disabled'; paintCaption(); }, { signal: abort.signal });
  const fullscreenCaptions = enabled => { nativeFullscreen = enabled; track.mode = captionsEnabled ? enabled ? 'showing' : 'hidden' : 'disabled'; paintCaption(); };
  document.addEventListener('fullscreenchange', () => fullscreenCaptions(document.fullscreenElement === video), { signal: abort.signal });
  video.addEventListener('webkitbeginfullscreen', () => fullscreenCaptions(true), { signal: abort.signal });
  video.addEventListener('webkitendfullscreen', () => fullscreenCaptions(false), { signal: abort.signal });
  let captionsUrl = null;
  const open = () => {
    if (dialog && !recap.open) recap.showModal();
    if (video.getAttribute('src')) return;
    video.src = video.dataset.recapSource;
    video.load();
    fetch('assets/video/tokki-recap-v2.ko.vtt', { signal: abort.signal }).then(r => { if (!r.ok) throw Error(); return r.text(); }).then(text => {
      if (abort.signal.aborted) return;
      captionsUrl = URL.createObjectURL(new Blob([text], { type: 'text/vtt' }));
      video.querySelector('track').src = captionsUrl;
    }).catch(() => { if (!abort.signal.aborted) error('자막을 불러오지 못했어요. 작품 속 상황부터 읽을 수 있어요.'); });
  };
  video.addEventListener('error', () => error(loadFailed), { signal: abort.signal });
  if (dialog) {
    recap.addEventListener('cancel', () => video.pause(), { signal: abort.signal });
    recap.addEventListener('close', () => { video.pause(); container.querySelector('[data-palace="watch-recap"]')?.focus({ preventScroll: true }); }, { signal: abort.signal });
  }
  container.addEventListener('click', event => {
    const action = event.target.closest('[data-palace]')?.dataset.palace;
    if (action === 'watch-recap') open();
    if (action === 'close-recap') recap.close();
    if (action === 'recap-continue') { video.pause(); if (dialog) recap.close(); onContinue(); }
  }, { signal: abort.signal });
  return { open, cleanup() { abort.abort(); video.pause(); if (captionsUrl) URL.revokeObjectURL(captionsUrl); } };
}
