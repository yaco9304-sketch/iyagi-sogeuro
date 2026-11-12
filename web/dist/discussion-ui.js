import { getEpisode, roleFor } from './episode-registry.js';
import { historyOf } from './story-engine.js';
import { choiceScene, comparisonGroups } from './discussion-engine.js';
import { absentNotice, excludedNotice, excludedTitle } from './class-roster-ui.js';
import { roleActivityInfo } from './role-activity-info.js';
// The facilitator is told how to go on; friends are told who will. A recovered facilitator returns paused on purpose.
const pausedNotice = state => state.classroom ? '잠시 멈췄어요. 선생님이 다시 열어요.'
  : state.host ? `${state.pauseReason === 'host-recovered' ? '새 기기로 돌아와 잠시 멈춰 두었어요. 화면을 확인한 뒤' : '잠시 멈췄어요.'} 아래 ‘진행 도움’에서 ‘계속하기’를 눌러요.`
  : state.pauseReason === 'host-recovered' ? '진행자가 다른 기기로 돌아왔어요. 진행자가 다시 열어요.' : '잠시 멈췄어요. 진행자가 다시 열어요.';
let key = '', page = 0, selected = '', reviewing = false, reviewPage = 0;
function sync(state) {
  const next = `${state.instanceId}-${state.round}-${state.stage}`;
  if (key !== next) { key = next; page = 0; selected = ''; reviewing = false; reviewPage = 0; }
}
export function toggleDiscussionReview() { reviewing = !reviewing; reviewPage = 0; }
export function selectDiscussion(value) { selected = value; }
export function turnDiscussion(delta) { if (reviewing) reviewPage = Math.max(0, reviewPage + delta); else page = Math.max(0, page + delta); }
export function discussionSelection() { return selected; }
export function discussionLocation(state) {
  if (!state || state.contentChanged || state.phase !== 'playing') return { screen: 'plain', sceneIndex: null };
  sync(state);
  const episode = getEpisode(state.episode), start = episode.scenes.indexOf(choiceScene(episode.id, state.sharedRole));
  if (state.stage === 'first') {
    const history = historyOf(state.prelude), index = Math.min(page, history.length * 2);
    return { screen: index < history.length * 2 ? index % 2 ? 'response' : 'scene' : 'choice', sceneIndex: Math.min(Math.floor(index / 2), start), page: index };
  }
  if (state.stage === 'final') return { screen: 'choice', sceneIndex: start };
  if (state.stage === 'branch') {
    const last = (episode.scenes.length - start) * 2 - 2, index = Math.min(page, last);
    return { screen: index % 2 ? 'scene' : 'response', sceneIndex: start + Math.ceil(index / 2), page: index, last };
  }
  if (state.stage === 'compare' || (state.stage === 'wrap' && reviewing)) return { screen: 'compare', sceneIndex: null, comparePage: reviewing ? Math.min(start + reviewPage, episode.scenes.length - 1) : state.current.page, reviewing };
  return { screen: 'plain', sceneIndex: null };
}
export function discussionReadLimit(state) {
  if (!state?.activityVersion || state.phase !== 'playing' || state.stage !== 'branch' || state.current?.acknowledged?.read) return Infinity;
  const loc = discussionLocation(state);
  return loc.screen === 'response' ? loc.sceneIndex + 1 : loc.sceneIndex;
}
export function discussionView(state, { title, button, roomButton, escape, feedback, wrap, hostAway = '' }) {
  sync(state);
  if (state.contentChanged) return `${title('모둠 활동', '작품 자료가 바뀌었어요')}<p>진행자에게 알려 주세요.</p>${button('forget-room', '다른 방으로')}`;
  const episode = getEpisode(state.episode), role = roleFor(episode, state.sharedRole), current = state.current;
  if (state.phase === 'closed') return `${title('모둠 활동', '방이 끝났어요')}<p>내 기록은 이 기기에 남아요.</p>${button('forget-room', '다른 방으로')}`;
  const blocked = state.paused ? 'disabled' : '';
  // Roster edition: the server counts active participants only (three at a teacher's three-start or after an exclusion). Older rooms are four.
  const needed = state.participation?.count ?? 4;
  const waiting = kind => `<p id="discussion-waiting" class="waiting-turn" role="status" tabindex="-1">${needed}명 중 ${current?.counts[kind] || 0}명이 ${['first', 'final'].includes(kind) ? '전했어요' : '마쳤어요'}.${state.host && current?.waiting[kind]?.length ? ` · ${current.waiting[kind].map(escape).join('、')} 기다려요.` : ''}</p>`;
  const scene = choiceScene(episode.id, state.sharedRole), start = episode.scenes.indexOf(scene);
  const label = id => escape(scene.choices.find(choice => choice.id === id)?.label || '');
  const tools = state.host && !state.classroom && state.phase === 'playing' ? `<details class="host-tools"><summary>진행 도움</summary>${roomButton(state.paused ? 'resume' : 'pause', state.paused ? '계속하기' : '잠시 멈추기', 'quiet')}${roomButton('abort-round', '이번 활동 중단', 'quiet')}${state.players.filter(player => !player.host && !player.connected).map(player => `<p>${escape(player.nickname)} ${roomButton('reclaim-seat', '복구코드 받기', 'quiet', `data-player="${player.id}"`)}</p>`).join('')}</details>` : '';
  if (state.phase === 'lobby') {
    const me = state.players.find(item => item.id === state.me), canStart = state.players.length === 4 && state.players.every(player => player.ready && player.connected);
    return `${title(state.classroom ? `${escape(episode.title)} · ${state.group}모둠` : `방 코드 <strong class="room-code-inline">${state.code}</strong>`, '같은 인물이 되어 읽어요')}${feedback}
      ${state.host && !state.classroom ? `<fieldset class="role-picker"><legend class="sr-only">함께 될 인물</legend><div class="role-options">${episode.roles.map(item => `<label class="role-option"><input type="radio" name="shared-role" value="${item.id}" ${item.id === role.id ? 'checked' : ''}><span class="portrait-stamp" data-portrait="${item.id}" aria-hidden="true">${item.name[0]}</span><span class="choice-title">${item.name}</span></label>`).join('')}</div></fieldset>` : `<p class="finish-role"><span class="portrait-stamp" data-portrait="${role.id}" aria-hidden="true">${role.name[0]}</span>${role.name}</p>`}<p class="role-detail">${escape(roleActivityInfo(episode.id, role.id, { shared: true }).situation || role.situation)}</p>
      <div class="lobby-list">${state.players.map(player => `<div class="lobby-row"><strong>${escape(player.nickname)}${player.id === state.me ? ' · 나' : ''}</strong><span>${!player.connected ? '연결 끊김' : player.ready ? '준비됨' : '준비 전'}</span>${state.host && !state.classroom && !player.host && !player.connected ? roomButton('remove', '자리 비우기', 'quiet', `data-player="${player.id}"`) : ''}</div>`).join('')}</div>
      <div class="chapter-actions">${roomButton('ready', me.ready ? '준비 취소' : '준비됐어요', me.ready ? 'quiet' : 'primary', `data-ready="${!me.ready}"`)}${state.host && !state.classroom && me.ready ? roomButton('start', '함께 시작', 'primary', canStart ? '' : 'disabled') : ''}</div>${state.classroom ? '<p class="small-note">선생님이 시작하면 함께 읽어요.</p>' : ''}`;
  }
  if (state.participation?.me === 'excluded') return `${title('모둠 활동', excludedTitle)}${feedback}${excludedNotice(state, escape)}`;
  const loc = discussionLocation(state), head = `${feedback}${absentNotice(state, escape)}${hostAway ? `<p class="room-error" role="status">진행자 연결이 끊겼어요. ${state.hostRecoveryVersion ? '진행자는 다른 기기에서 방 코드와 복구 열쇠로 돌아올 수 있어요.' : '돌아오면 이어서 해요.'}</p>${hostAway}` : state.paused ? `<p class="room-error" role="status">${pausedNotice(state)}</p>` : ''}`;
  const next = () => `<div class="chapter-actions">${button('discussion-next', '다음 대목', 'primary', blocked)}</div>`;
  const reading = (item, response) => `${title(`나는 ${role.name}`, item.scene.title)}<span class="story-badge">가상 장면</span><section class="scene-reading">${response ? `<p class="action-role-label">${item.role.name}의 행동</p><p class="chosen-action">${item.choice.label}</p><p class="scene-text">${item.choice.response}</p>` : `<p class="scene-text">${item.scene.text}</p>`}</section>`;
  let content = '';
  if (state.stage === 'first') {
    if (loc.screen !== 'choice') content = reading(historyOf(state.prelude)[loc.sceneIndex], loc.screen === 'response') + next();
    else content = `${title(`나는 ${role.name}`, scene.title)}<span class="story-badge">가상 장면</span><section class="scene-reading"><p class="scene-text">${scene.text}</p>${current.first ? `<p class="chosen-action">${label(current.first)}</p>${waiting('first')}` : picker('first', scene, selected, roomButton, blocked)}</section>`;
  } else if (state.stage === 'discuss' && episode.readingSupport) {
    const support = episode.readingSupport.discussion;
    content = `${title('가상 장면 · 함께 이야기', page === 0 ? support.reason : support.uptake)}
      ${page === 0 ? `<div class="discussion-choices">${current.firstChoices.map(item => `<p><strong>${escape(item.nickname)}</strong> · ${label(item.action)}</p>`).join('')}</div><p>${escape(support.same)}</p>` : '<p>친구의 뜻을 들은 뒤 내 생각을 이어 말해도 좋아요.</p>'}
      <details class="discussion-scene-reread"><summary>장면 다시 읽기</summary><span class="story-badge">가상 장면</span><p>${escape(scene.text)}</p></details>
      <div class="chapter-actions">${page === 0 ? button('discussion-next', '친구에게 묻기', 'primary', blocked) : `${!current.acknowledged.discussed ? roomButton('discussion-done', '이야기를 마쳤어요', 'primary', blocked) : state.host && current.counts.discussed === needed ? `${waiting('discussed')}${roomButton('open-final', '다시 고르기', 'primary', blocked)}` : waiting('discussed')}${button('discussion-prev', '까닭 다시 보기', 'quiet', blocked)}`}</div>`;
  } else if (state.stage === 'discuss') content = `${title('가상 장면 · 함께 이야기', '이렇게 생각했어요')}<div class="discussion-choices">${current.firstChoices.map(item => `<p><strong>${escape(item.nickname)}</strong> · ${label(item.action)}</p>`).join('')}</div><p>왜 골랐는지 서로 이야기해요.</p>${!current.acknowledged.discussed ? roomButton('discussion-done', '이야기를 마쳤어요', 'primary', blocked) : state.host && current.counts.discussed === needed ? `${waiting('discussed')}${roomButton('open-final', '다시 고르기', 'primary', blocked)}` : waiting('discussed')}`;
  else if (state.stage === 'final') content = `${title(`가상 장면 · 나는 ${role.name}`, '다시 골라요')}<p>처음과 달라도 괜찮아요. 이야기를 나눈 뒤 지금 생각대로 골라요.</p>${episode.readingSupport ? `<details class="discussion-scene-reread"><summary>장면 다시 읽기</summary><span class="story-badge">가상 장면</span><p>${escape(scene.text)}</p></details>` : ''}<p class="action-role-label">처음 고른 행동</p><p class="chosen-action">${label(current.first)}</p>${current.final ? waiting('final') : picker('final', scene, selected, roomButton, blocked)}`;
  else if (state.stage === 'branch') content = `${reading(historyOf(current.attempt)[loc.sceneIndex], loc.screen === 'response')}${loc.page < loc.last ? next() : !current.acknowledged.read ? roomButton('read', '내 이야기를 다 읽었어요', 'primary', blocked) : waiting('read')}`;
  else if (loc.screen === 'compare') {
    const comparePage = loc.comparePage, groups = comparisonGroups(current.paths, comparePage);
    const same = new Set(current.paths.map(path => JSON.stringify(historyOf(path.attempt).slice(start).map(item => [item.choice.label, item.choice.response])))).size === 1;
    content = `${title('가상 장면 · 함께 읽는 결과', episode.scenes[comparePage].title)}${same ? '<p>우리의 선택은 같은 이야기로 이어졌어요.</p>' : ''}<div class="discussion-results">${groups.map(group => `<section><h2>${group.names.map(escape).join('、')}</h2><p class="chosen-action">${group.item.choice.label}</p><p class="scene-text">${group.item.choice.response}</p></section>`).join('')}</div>
      <details class="discussion-traces"><summary>처음 → 다시 고른 행동</summary>${current.paths.map(path => `<p><strong>${escape(path.nickname)}</strong><br>${label(path.first)} → ${label(path.final)}</p>`).join('')}</details>${!same ? '<p>어떤 선택에서 이야기가 달라졌나요?</p>' : ''}
      ${episode.scenes.length - start > 1 ? `<nav class="page-turns" aria-label="함께 비교 쪽 넘기기">${loc.reviewing ? `${button('discussion-prev', '← 이전 대목', 'quiet', comparePage > start ? '' : 'disabled')}<span>${comparePage - start + 1} / ${episode.scenes.length - start}</span>${button('discussion-next', '다음 대목 →', 'quiet', comparePage < episode.scenes.length - 1 ? '' : 'disabled')}` : state.host ? `${roomButton('compare-page', '← 이전 대목', 'quiet', `data-page="${comparePage - 1}" ${comparePage > start ? blocked : 'disabled'}`)}<span>${comparePage - start + 1} / ${episode.scenes.length - start}</span>${roomButton('compare-page', '다음 대목 →', 'quiet', `data-page="${comparePage + 1}" ${comparePage < episode.scenes.length - 1 ? blocked : 'disabled'}`)}` : `<span>${comparePage - start + 1} / ${episode.scenes.length - start} · 진행자가 쪽을 넘겨요.</span>`}</nav>` : ''}
      ${loc.reviewing ? button('discussion-review', '내 생각으로 돌아가기') : current.acknowledged.compared ? state.host && current.counts.compared === needed ? `${waiting('compared')}${roomButton('open-wrap', '원작과 내 생각', 'primary', blocked)}` : waiting('compared') : comparePage === episode.scenes.length - 1 ? roomButton('compare-done', '함께 비교를 마쳤어요', 'primary', blocked) : ''}`;
  } else if (state.stage === 'wrap') content = `${wrap()}${button('discussion-review', '함께 읽은 결과 다시 보기', 'quiet')}`;
  return `${head}${content}${tools}`;
}
function picker(kind, scene, selected, roomButton, blocked) {
  return `<fieldset class="action-picker" ${blocked}><legend>${scene.prompt}</legend>${scene.choices.map(choice => `<label class="choice-card"><input type="radio" name="discussion-choice" value="${choice.id}" ${selected === choice.id ? 'checked' : ''}><span>${choice.label}</span></label>`).join('')}</fieldset><div class="chapter-actions">${roomButton(kind, kind === 'first' ? '첫 선택 전하기' : '이 행동으로 정하기', 'primary', !selected ? 'disabled' : blocked)}</div>`;
}
