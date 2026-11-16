import { episodes } from './episode-registry.js';
import { mediaCredits } from './asset-credits-data.js';
import { commonMusic, landingMusic, workMusic } from './music-registry.js';

const safe = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const link = (url, text) => `<a href="${safe(url)}" target="_blank" rel="noopener noreferrer">${safe(text)}</a>`;
const media = item => `<p>${safe(item.label)} · ${safe(item.tool)}${item.model ? ` · ${safe(item.model)}` : ''}${item.license ? ` · ${safe(item.license)}` : ''}</p>${item.files ? `<p class="small-note">${item.files.map(safe).join(', ')}</p>` : ''}`;

document.querySelector('#all-sources').innerHTML = `
  <details open><summary>작품별 원전 판본</summary>${episodes.map(episode => `<section><h3>${safe(episode.title)}</h3><p>${link(episode.source.url, episode.source.title)} · ${safe(episode.source.edition)}</p><p>${safe(episode.source.provider)}</p><p>${safe(episode.source.license)}</p></section>`).join('')}<p>표시 대목은 원전을 현대어로 옮겼어요. 체험 장면과 다른 선택의 전개는 체험을 위해 새로 썼어요.</p></details>
  <details><summary>AI 생성 삽화·배경 영상</summary>${[...mediaCredits.landing, ...mediaCredits.illustrations].map(media).join('')}</details>
  <details><summary>배경 재질</summary>${mediaCredits.materials.map(media).join('')}</details>
  <details><summary>글꼴</summary>${mediaCredits.fonts.map(font => `<p>${link(font.url, font.name)} · ${safe(font.license)}</p>`).join('')}</details>
  <details><summary>음악</summary>${[landingMusic, commonMusic, ...Object.values(workMusic)].map(track => `<p>${link(track.sourcePage, track.title)} · ${safe(track.artist)}</p><p>${link(track.licenseUrl, track.license)} · ${safe(track.modification)}</p><p>${safe(track.attribution)}</p>`).join('')}</details>`;
