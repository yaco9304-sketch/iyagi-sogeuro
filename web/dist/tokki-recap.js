import { sceneArt } from './tokki-experience-data.js';

export function recapMarkup(inline = false) {
  const tag = inline ? 'section' : 'dialog';
  return `<${tag} id="palace-recap" class="palace-recap${inline ? ' palace-recap-entry' : ''}" aria-labelledby="${inline ? 'chapter-title' : 'palace-recap-title'}"><header class="dialog-header"><${inline ? 'h1 id="chapter-title" tabindex="-1"' : 'h2 id="palace-recap-title"'}>토끼전 이야기 돌아보기</${inline ? 'h1' : 'h2'}>${inline ? '' : '<button type="button" class="story-button" data-palace="close-recap" autofocus>닫기</button>'}</header><div class="dialog-body"><video controls playsinline preload="none" data-recap-source="assets/video/tokki-recap-seek-v4.mp4" poster="${sceneArt.illness.src}" aria-label="토끼전 주요 사건 복습 영상"><track kind="captions" srclang="ko" label="한국어" default></video><p data-recap-error role="status" hidden>영상을 불러오지 못했어요. 작품 속 상황부터 읽을 수 있어요.</p><p class="palace-recap-note">용궁에서 육지로 돌아오는 이야기예요. 작품에는 그 뒤의 이야기도 이어져요.</p><button type="button" class="story-button" data-palace="recap-continue">${inline ? '인물 고르기 →' : '토끼가 되어 시작하기 →'}</button></div></${tag}>`;
}
