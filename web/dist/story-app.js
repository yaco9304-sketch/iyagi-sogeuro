import { ensembleWorks } from './ensemble-content.js';
import { editorialText } from './editorial-copy.js';
import { isEnsemble } from './ensemble-content.js';
import { playEffect } from './sound-effects.js';
import { experienceComparisonRoute, experienceComparisonIds, experienceComparisonHref, experienceComparisonMarkup, perspectiveComparisonEntry } from './experience-comparison.js';
import { rolePaths } from './role-paths.js';
import { openPerspectiveReading } from './perspective-reading.js';
import { ClassReadingWriting } from './class-reading-writing.js';
import { mountConversationStage } from './conversation-stage.js';
import { mountReflectionStage } from './reflection-stage.js';
import { roleActivityInfo } from './role-activity-info.js';
import { soloRoleBriefing } from './solo-role-briefing.js';
import { roleBriefingFactsMarkup } from './role-briefing-view.js';
import { friendHostRecoveryVersion, normalizeHostKey } from './friend-host-key.js';
import { ClassroomDialogue } from './classroom-dialogue.js';
import { isDialogueActivity, dialogueRecordCurrent } from './dialogue-activity.js';
import { recapMarkup, mountRecap } from './tokki-recap.js';
import { introductionMarkup, mountIntroduction, openSynopsis } from './work-introduction.js';
import { TokkiExperience } from './tokki-experience.js';
import { sharedExperienceRecords, recordViewMarkup, downloadRecordText, statusLabel, saveStatusMarkup, safeLocalStorage } from './experience-records.js';
const experienceRecords = sharedExperienceRecords();
const tokkiExperience = new TokkiExperience(experienceRecords);
import { characterRecordRestorable } from './character-script.js';
import { CharacterExperience } from './character-experience.js';
import { characterWorkFor } from './character-experience-data.js';
const characterExperience = new CharacterExperience(experienceRecords);
const experienceRecordRoute = '#experience-record:';
let experienceConfirm = false;
let experienceDeleted = false;
// The record page shows a failed delete in place, with the record still there, until another action.
let experienceDeleteFailed = false;
// A classroom record is never resumed; it only tells whether its script is the current one.
const experienceRestorable = record => record.kind === 'classroom-dialogue' ? dialogueRecordCurrent(record) : record.kind === 'tokki-experience' ? tokkiExperience.restorable(record) : characterRecordRestorable(record);
const characterRoute = '#character-experience:';
const characterTarget = hash => hash.slice(characterRoute.length).split('/');
const princeThreeNights = './prince-three-nights/index.html';
const isPrince = (id, role) => id === 'happy-prince-v1' && role === 'prince-statue';
import { princeRecordSummary } from './prince-three-nights/prince-records.js';
const characterLink = (id, role) => characterRoute + id + (characterWorkFor(id)?.role === role ? '' : '/' + role);
import { ReadingRoom } from './reading-room.js';
import { isReadingActivity } from './reading-activity.js';
import { LiteraryReader } from './literary-reader.js';
const literaryReader = new LiteraryReader();
import { classEntry, handleClassSubmit, resetClassEntry } from './class-entry.js';
import { DiscussionRecords } from './discussion-records.js';
import { discussionView, discussionLocation, discussionReadLimit, selectDiscussion, discussionSelection, turnDiscussion, toggleDiscussionReview } from './discussion-ui.js';
import { personalRoomRecords } from './room-records.js';
import { literatureFor, recordText } from './literature.js';
import { comparisonCandidates, comparisonPartner, compareAttempts, roleComparisonParent } from './attempt-comparison.js';
import { defaultEpisode, episodes, getEpisode } from './episode-registry.js';
let episode = defaultEpisode;
let selectedEpisodeId = defaultEpisode.id;
const roleById = (id, attempt) => (attempt ? episodeFor(attempt) : episode).roles.find(role => role.id === id);
import { createAttempt, submitAction, advance, programAction, historyOf, connectionText, validAttempt, episodeFor } from './story-engine.js';
import { roomClient as room } from './room-client.js';
const readingWriting = new ClassReadingWriting(room);
const readingRoom = new ReadingRoom(room, readingWriting);
const classroomDialogue = new ClassroomDialogue(room);
const experienceOwner = id => classroomDialogue.store.get(id) ? classroomDialogue.store : experienceRecords;
const experienceById = id => experienceOwner(id).get(id);
import { applyPresentation, bookSpread } from './book-presentation.js';
import { sceneArtAt, sceneArtFor } from './scene-art.js';
import { BookSelection, shelfArtAttribute, bindingAttribute, bindingTitle, shelfNeighbours } from './book-selection.js';
const books = new BookSelection();
let bookEntry = 'intro';
let introductionCleanup = null;
let bookBackAt = -Infinity;
let shelfRecap = null;

const container = document.querySelector('#experience');
const landing = document.querySelector('.landing');
const storageKey = 'iyagi-attempts-v1';
const notice = document.querySelector('#story-save-status');
const utilityNav = document.querySelector('.utility-nav');
let library = { version: 1, activeId: null, attempts: [] };
let storageBlocked = false;
let preserveOriginal = false;
let recoveryNotice = '';
let selected = '';
let ready = false;
let pendingParent = null;
let chosenRole = defaultEpisode.roles[0].id;
let reviewIndex = 0;
let recordIndex = 0;
let comparisonIndex = 0;
let showThought = false;
let readingStep = 0;
let readingEntry = '';
let toolSourceIndex = 0;
const pendingHostRecovery = room.pending?.kind === 'entry' && room.pending.entry === 'host-recover' ? room.pending : null;
let entryMode = pendingHostRecovery ? 'host-recover' : 'create';
let roomDialogWork = null;
let entryGeneration = 0;
let entryDraft = { nickname: '', code: pendingHostRecovery?.code || '', recoveryCode: '', hostKey: pendingHostRecovery?.body.hostKey || '' };
let roomChoice = { key: '', value: '' };
let lastRoomPageKey = '';
let lastRoomRound = null;
let pendingRoomFocus = null;
let lastDialogueDetailsPage = '';
let lastComparisonDetailsHash = '';
let lastRoomEditorContext = '';
const roomEditorContext = () => JSON.stringify([room.connected, room.error, room.storageWarning, room.busy, Boolean(room.pending), room.snapshot?.phase, room.snapshot?.stage, room.snapshot?.paused, room.snapshot?.players.map(player => [player.id, player.connected])]);
const roomPageKey = () => room.snapshot ? `${room.snapshot.code}-${room.snapshot.round}-${room.snapshot.phase}-${room.snapshot.stage}-${room.snapshot.beat}-${room.snapshot.current?.page}-${room.snapshot.current?.acknowledged?.done}-${room.snapshot.attempt?.stage}-${room.snapshot.attempt?.actions.length}` : '';
function captureFocus() {
  const element = document.activeElement;
  if (!container.contains(element)) return null;
  return { id: element.id, reader: element.dataset.reader, question: element.dataset.question, readingRoom: element.dataset.readingRoom, action: element.dataset.action, work: element.dataset.work, inRoomDialog: Boolean(element.closest('#room-create-dialog')), command: element.dataset.command, role: element.dataset.role, player: element.dataset.player, page: element.dataset.page, selectionStart: element.selectionStart, selectionEnd: element.selectionEnd, dialog: element.dataset.dialog, name: element.name, value: element.value, href: element.getAttribute('href'), summary: element.tagName === 'SUMMARY' ? element.parentElement.id || element.parentElement.className || element.textContent.trim() : null };
}
function revealInPane(element, control = document.activeElement) {
  if (!element?.textContent) return;
  const pane = container.getBoundingClientRect(), box = element.getBoundingClientRect();
  const top = Math.max(0, pane.top) + 8, bottom = Math.min(innerHeight, pane.bottom) - 8;
  let delta = box.top < top ? box.top - top : box.bottom > bottom ? box.bottom - bottom : 0;
  if (control && container.contains(control)) {
    const field = control.getBoundingClientRect();
    delta = Math.max(field.bottom - bottom, Math.min(delta, field.top - top));
  }
  container.scrollTop += delta;
}
function restoreFocus(key) {
  if (!key) return false;
  const candidates = [...container.querySelectorAll('button, input, textarea, select, a[href], summary, [tabindex]')];
  const element = candidates.find(item => key.id ? item.id === key.id : key.reader ? item.dataset.reader === key.reader && item.dataset.question === key.question && item.dataset.page === key.page : key.readingRoom ? item.dataset.readingRoom === key.readingRoom : key.command ? item.dataset.command === key.command && item.dataset.role === key.role && item.dataset.player === key.player && item.dataset.page === key.page : key.action ? item.dataset.action === key.action && item.dataset.work === key.work : key.dialog ? item.dataset.dialog === key.dialog : key.name ? item.name === key.name && item.value === key.value : key.href !== null ? item.getAttribute('href') === key.href : key.summary ? item.tagName === 'SUMMARY' && (item.parentElement.id || item.parentElement.className || item.textContent.trim()) === key.summary : false);
  element?.focus({ preventScroll: true });
  if (!element || document.activeElement !== element) {
    const waiting = ['first', 'final', 'discussion-done', 'read', 'compare-done'].includes(key.command) && container.querySelector('#discussion-waiting');
    (waiting || container.querySelector('#chapter-title'))?.focus({ preventScroll: true });
    return Boolean(waiting);
  }
  if (typeof key.selectionStart === 'number' && ['text', 'textarea'].includes(element.type)) element.setSelectionRange(key.selectionStart, key.selectionEnd);
  return false;
}
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// A refused localStorage getter must not stop the app; the store then reports that it cannot keep records.
const discussionLog = new DiscussionRecords(safeLocalStorage());
const allAttempts = () => [...library.attempts, ...discussionLog.attempts];
const findAttempt = id => allAttempts().find(item => item.id === id);
const sameKind = attempt => allAttempts().filter(item => Boolean(item.activityVersion) === Boolean(attempt?.activityVersion));
const unreadBranch = attempt => {
  if (!attempt?.activityVersion) return false;
  if (room.session && !room.snapshot) return Boolean(attempt.discussion?.branchReached && attempt.stage === 'compare' && !attempt.discussion.aborted);
  return Boolean(room.snapshot?.activityVersion && attempt.id === `${room.snapshot.round}-${room.snapshot.me}` && discussionReadLimit(room.snapshot) !== Infinity);
};
const peers = attempt => sameKind(attempt).filter(item => !unreadBranch(item));
const active = () => library.attempts.find(item => item.id === library.activeId);
const button = (action, label, style = 'primary', extra = '') => `<button type="button" class="story-button ${style}" data-action="${action}" ${extra}>${label}</button>`;
const badge = label => `<span class="story-badge">${label}</span>`;

let original = null;
let stored;
try {
  original = localStorage.getItem(storageKey);
  stored = JSON.parse(original);
  if (stored !== null) {
    if (stored.version !== 1 || !Array.isArray(stored.attempts) || !stored.attempts.every(validAttempt) ||
        new Set(stored.attempts.map(item => item.id)).size !== stored.attempts.length ||
        !(stored.activeId === null || stored.attempts.some(item => item.id === stored.activeId))) throw new Error('invalid data');
    library = stored;
  }
} catch {
  storageBlocked = true;
  if (original !== null) {
    try {
      localStorage.setItem(`${storageKey}-recovery-${crypto.randomUUID()}`, original);
      const candidates = stored?.version === 1 && Array.isArray(stored.attempts) ? stored.attempts : [];
      const seen = new Set();
      library.attempts = candidates.filter(item => {
        if (!validAttempt(item) || seen.has(item.id)) return false;
        seen.add(item.id);
        return true;
      });
      library.activeId = library.attempts.some(item => item.id === stored?.activeId) ? stored.activeId : library.attempts.at(-1)?.id || null;
      recoveryNotice = `지난 기록 일부를 열지 못했어요. 읽을 수 있는 기록 ${library.attempts.length}개를 남겼어요.`;
    } catch {
      preserveOriginal = true;
      recoveryNotice = '새로고침하면 새 기록이 사라져요. 메모를 따로 옮겨 주세요.';
    }
  } else recoveryNotice = '지난 기록을 열지 못했어요. 새로 시작할 수 있어요.';
  notice.textContent = recoveryNotice;
}

function save() {
  if (preserveOriginal) {
    notice.textContent = recoveryNotice;
    return false;
  }
  try {
    localStorage.setItem(storageKey, JSON.stringify(library));
    storageBlocked = false;
    notice.textContent = recoveryNotice;
    return true;
  } catch {
    storageBlocked = true;
    notice.textContent = `${recoveryNotice} 기록을 보관하지 못했어요. 새로고침 전에 메모를 따로 옮겨 주세요.`;
    return false;
  }
}

function updateAttempt(value) {
  if (value.activityVersion) {
    const saved = discussionLog.update(value);
    refreshDiscussionSaveStatus();
    return saved;
  }
  library.attempts = library.attempts.map(item => item.id === value.id ? value : item);
  return save();
}

function refreshDiscussionSaveStatus() {
  const editor = document.activeElement;
  const editing = container.contains(editor) && (['room-reflection', 'comparison-reflection'].includes(editor.id) || ['comparison-stance', 'interpretation'].includes(editor.name));
  const editorTop = editing ? editor.getBoundingClientRect().top : null;
  let warning = container.querySelector('.discussion-save-warning');
  if (discussionLog.warning && !container.hidden) {
    if (!warning) {
      warning = document.createElement('div');
      warning.className = 'discussion-save-warning';
      notice.after(warning);
    }
    let status = warning.querySelector('[role="status"]');
    if (!status) { status = document.createElement('p'); status.setAttribute('role', 'status'); warning.append(status); }
    if (status.textContent !== discussionLog.warning) status.textContent = discussionLog.warning;
    const retry = warning.querySelector('[data-action="retry-discussion-save"]');
    if (discussionLog.dirty && !discussionLog.preserve) {
      if (!retry) warning.insertAdjacentHTML('beforeend', button('retry-discussion-save', '다시 보관하기', 'quiet'));
    } else retry?.remove();
  } else warning?.remove();
  let appeared = null;
  container.querySelectorAll('.discussion-input-status').forEach(status => {
    const control = status.dataset.interpretation !== undefined ? container.querySelector(`[name="interpretation"][value="${status.dataset.interpretation}"]`) : status.dataset.stance === undefined ? document.getElementById(status.dataset.for) : container.querySelector(`[name="comparison-stance"][value="${status.dataset.stance}"]`);
    const text = discussionLog.warning && control && ((status.dataset.stance === undefined && status.dataset.interpretation === undefined) || control.checked) ? '보관하지 못했어요.' : '';
    const first = !status.textContent && text;
    if (status.textContent !== text) status.textContent = text;
    if (status.dataset.interpretation !== undefined) status.id = control?.checked ? 'interpretation-save-status' : `interpretation-${status.dataset.interpretation}-save-status`;
    if (first && (control === editor || status.dataset.for === editor.id)) appeared = status;
  });
  const memo = document.querySelector('#private-memo');
  const attempt = location.hash === '#room' ? roomAttempt() : active();
  if (!memo.disabled && attempt?.activityVersion) {
    document.querySelector('#memo-status').textContent = discussionLog.dirty || discussionLog.blocked || discussionLog.preserve
      ? discussionLog.warning || '보관하지 못했어요. 새로고침 전에 메모를 따로 옮겨 주세요.'
      : `${roleById(attempt.role, attempt).name} · 이 기기의 브라우저에만 남는 메모예요. 서버로 자동 전송하지 않아요.`;
  }
  if (editing && editor.isConnected) { container.scrollTop += editor.getBoundingClientRect().top - editorTop; revealInPane(appeared, editor); }
}

function refreshOwnSaveStatus() {
  if (!active() || !episodeFor(active()).readingSupport || location.hash !== '#story') return;
  const status = container.querySelector('#reflection-save-status');
  if (status) status.textContent = storageBlocked ? '보관하지 못했어요. 새로고침 전에 글을 따로 옮겨 주세요.' : active().reflection ? '이 기기의 브라우저에 남겼어요. 다른 기기로 자동 전송되지 않아요.' : '';
  if (storageBlocked && status && !container.querySelector('[data-action="retry-own-save"]')) status.insertAdjacentHTML('afterend', button('retry-own-save', '다시 보관하기', 'quiet'));
}

function go(hash) {
  if (location.hash === hash) render();
  else location.hash = hash;
}

function start(mode, role) {
  showThought = false;
  readingStep = 0;
  reviewIndex = 0;
  const attempt = createAttempt(mode, role, pendingParent, selectedEpisodeId);
  pendingParent = null;
  library.attempts.push(attempt);
  library.activeId = attempt.id;
  save();
  go('#story');
}

function title(eyebrow, heading, description = '') {
  return `<header class="chapter-header"><p class="chapter-eyebrow">${eyebrow}</p><h1 id="chapter-title" tabindex="-1">${heading}</h1>${description ? `<p class="chapter-intro">${description}</p>` : ''}</header>`;
}

function workPicker() {
  const pending = room.pending?.kind === 'entry' ? room.pending : null;
  return `<fieldset id="work-choice" class="work-picker solo-book-stage group-book-stage" ${shelfArtAttribute()}><legend class="sr-only">작품</legend><div class="book-title-choices">${episodes.map(item => `<button type="button" class="story-button book-title-button work-cover" ${bindingAttribute(item)} data-action="room-work" data-work="${escape(item.id)}" aria-haspopup="dialog" aria-expanded="${roomDialogWork === item.id}" ${room.busy || (pending && (pending.entry !== 'create' || pending.body.episode !== item.id)) ? 'disabled' : ''}>${bindingTitle(item)}</button>`).join('')}</div>${shelfNeighbours()}<div class="book-pile" aria-hidden="true" inert></div></fieldset>`;
}

function roleCards() {
  const plan = !pendingParent && rolePaths[episode.id];
  const available = plan ? episode.roles.filter(r => r.id === plan.main || plan.contrast.includes(r.id)) : episode.roles;
  if (!available.some(r => r.id === chosenRole)) chosenRole = available[0].id;
  const role = roleById(chosenRole);
  const briefing = !pendingParent && soloRoleBriefing(episode.id, role.id);
  const option = item => `<label class="role-option"><input type="radio" name="role" value="${item.id}" ${item.id === chosenRole ? 'checked' : ''}><span class="portrait-stamp" data-portrait="${item.id}" aria-hidden="true">${item.name[0]}</span><span class="choice-title">${item.name}</span></label>`;
  const choices = `<div class="role-options role-selection-options">${available.map(option).join('')}</div>`;
  if (bookEntry !== 'briefing') return `<fieldset class="role-picker"><legend class="sr-only">내 인물</legend>${choices}</fieldset>`;
  return `<div class="role-briefing-layout"><div class="role-briefing-portrait" aria-hidden="true"><span class="portrait-stamp" data-portrait="${role.id}">${role.name[0]}</span><span>${escape(role.name)}</span></div><section class="role-detail" aria-label="인물의 처지">${briefing ? roleBriefingFactsMarkup(briefing) : `<p>${escape(roleActivityInfo(episode.id, role.id).situation || role.situation)}</p>`}${briefing ? `<section class="role-briefing-inline" aria-label="장면의 상황"><h2>지금 이 장면</h2>${briefing.lines.map(line=>`<p>${escape(line)}</p>`).join('')}${briefing.frame ? `<p class="role-briefing-unknown" data-role-unknown>${escape(briefing.frame.unknown)}</p>` : ''}</section>` : ''}${plan?.reading.length ? `<nav class="role-briefing-others" aria-label="다른 인물 원작 읽기"><span>다른 인물은 원작에서 읽기</span>${plan.reading.map(id=>button('perspective-reading',escape(roleById(id).name)+' 읽기 →','quiet',`data-role="${id}" data-episode="${episode.id}" aria-haspopup="dialog"`)).join('')}</nav>` : ''}</section></div>`;
}

function perspectiveAfter(episodeId, currentRole) {
  const plan = rolePaths[episodeId], book = getEpisode(episodeId);
  if (!plan) return '';
  const name = id => book.roles.find(r=>r.id===id).name;
  const links = [plan.main,...plan.contrast].filter(id=>id!==currentRole).map(id=>`<a class="reader-preview-link" href="${id==='rabbit'?'#tokki-experience':characterLink(episodeId,id)}">${escape(name(id))}의 자리에서 체험하기</a>`).join('');
  return `<details class="perspective-after"><summary>다른 인물의 자리도 살펴보기</summary><nav aria-label="다른 인물 체험">${links}</nav><p>원작에서 다른 인물 읽기</p>${plan.reading.map(id=>button('perspective-reading',escape(name(id)),'quiet',`data-role="${id}" data-episode="${episodeId}" aria-haspopup="dialog"`)).join('')}</details>`;
}

function preparation() {
  const current = active();
  const parent = library.attempts.find(item => item.id === pendingParent && item.episode === selectedEpisodeId);
  const parentName = parent && roleById(parent.role, parent).name;
  const cards = roleCards();
  const roleName = roleById(chosenRole).name;
  const particle = (roleName.charCodeAt(roleName.length - 1) - 0xAC00) % 28 ? '이' : '가';
  const introEntry = bookEntry === 'intro' && !parent;
  const recapEntry = episode.id === defaultEpisode.id && bookEntry === 'recap' && !parent;
  const readingLinks = `${button('read-synopsis', '줄거리 읽기', 'quiet', 'aria-haspopup="dialog"')}${episode.id === defaultEpisode.id ? '<button type="button" class="reader-preview-link" data-action="watch-tokki-recap">영상 다시 보기</button>' : ''}${episode.id === 'happy-prince-v1' ? '<a class="reader-preview-link" href="#reading-preview">제비로 길게 읽기</a>' : ''}`;
  const connectedSeat = ensembleWorks[episode.id]?.roles.indexOf(roleName) ?? -1;
  const shortEntry = !parent && connectedSeat >= 0 && bookEntry === 'briefing' ? `<details class="short-experience"><summary>한 장면만 체험하려면</summary>${button('start-scene', '이 장면만 시작하기', 'quiet')}</details>` : '';
  const content = introEntry ? introductionMarkup(episode.id) : recapEntry ? recapMarkup(true) : `<p class="chapter-eyebrow">${episode.title}</p><header class="chapter-header preparation-heading" data-ui-layer="heading"><h1 id="chapter-title" tabindex="-1">${bookEntry === 'briefing' ? `지금, 나 · ${escape(roleName)}` : parent ? `지난번에는 ${parentName}${(parentName.charCodeAt(parentName.length - 1) - 0xAC00) % 28 ? '이었어요' : '였어요'}` : '누가 되어 볼까요?'}</h1></header>
    ${cards}${bookEntry === 'briefing' ? `<nav class="role-briefing-reading" aria-label="작품 다시 보기">${readingLinks}</nav>` : ''}<div class="chapter-actions" data-ui-layer="start">${bookEntry === 'briefing' ? button('choose-role', '← 인물 다시 고르기', 'quiet') + button('start-solo', `${roleName}${particle} 되어 시작`) : readingLinks + button('show-role-situation', `${roleName}의 상황 보기 →`)}${parent ? button('cancel-retry', '취소', 'quiet') : ''}</div>${shortEntry}`;
  const resume = current ? `<aside class="resume-card">${current.stage === 'finish' ? button('read-record', `${episodeFor(current).title} · 지난 기록 보기`, 'quiet', `data-id="${escape(current.id)}"`) : button('resume', `${episodeFor(current).title} · 지난 이야기 이어하기`, 'quiet')}</aside>` : '';
  return books.markup(episodes, content, resume, { roleDialog: !recapEntry && !introEntry });
}

function groupEntry() {
  if (room.session) {
    const leaveBlocked = (room.snapshot?.classroom && room.snapshot.phase === 'playing') || room.busy || (!hostAway() && (room.pending || (!room.snapshot && !room.unavailable)));
    return `${title('함께 하기', '참가한 방이 있어요')}<p class="room-code">${escape(room.session.code)}</p>${roomFeedback()}<div class="chapter-actions">${button('return-room', '방으로 돌아가기')}${button('leave-room', '방 나가기', 'quiet', leaveBlocked ? 'disabled' : '')}</div>${leaveBlocked ? `<p class="small-note">${room.snapshot?.classroom && room.snapshot.phase === 'playing' ? '수업이 끝나면 방에서 나갈 수 있어요.' : room.pending ? '선택을 다시 전한 뒤 나갈 수 있어요.' : '방에 연결한 뒤 나갈 수 있어요.'}</p>` : ''}`;
  }
  const pending = room.pending?.kind === 'entry' ? room.pending : null;
  const dialogOpen = location.hash === '#group' && entryMode === 'create' && roomDialogWork;
  const pendingWork = pending?.entry === 'create' ? getEpisode(pending.body.episode) : null;
  const pendingSummary = pending ? `<p class="room-pending-summary">${pendingWork ? `${escape(pendingWork.title)} 방 만들기를` : '방 참가를'} 다시 전해 주세요.</p>` : '';
  const nickname = pending?.entry === 'create' && dialogOpen ? pending.body.nickname : entryDraft.nickname;
  const locked = room.busy || pending;
  const nicknameField = `<label for="room-nickname">별명</label><input id="room-nickname" name="nickname" maxlength="12" required autocomplete="off" value="${escape(nickname)}" ${locked ? 'readonly' : ''}>`;
  const form = `<form id="room-entry" class="room-form">${!['recover', 'host-recover'].includes(entryMode) ? nicknameField : ''}${entryMode !== 'create' ? `<label for="room-code">방 코드</label><input id="room-code" name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="off" value="${escape(entryDraft.code)}" ${entryMode === 'host-recover' && locked ? 'readonly' : ''}>` : ''}${entryMode === 'recover' ? `<label for="recovery-code">복구코드</label><input id="recovery-code" name="recoveryCode" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="off" value="${escape(entryDraft.recoveryCode)}">` : ''}${entryMode === 'host-recover' ? `<label for="host-recovery-key">진행자 복구 열쇠</label><input id="host-recovery-key" name="hostKey" maxlength="20" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD-EFGH-JKMN" required value="${escape(entryDraft.hostKey)}" ${locked ? 'readonly' : ''}><p class="small-note">방을 만들 때 적어 둔 열쇠예요. 다른 기기에 쓴 생각과 메모는 옮겨지지 않아요.</p>` : ''}<div class="room-entry-actions"><button type="submit" class="story-button primary" data-room-command ${locked ? 'disabled' : ''}>${entryMode === 'create' ? '방 만들기' : entryMode === 'host-recover' ? '진행자 자리로 돌아가기' : entryMode === 'recover' ? '자리로 돌아가기' : '참가'}</button>${dialogOpen ? button('close-room-dialog', '취소', 'quiet', `data-room-command ${room.busy ? 'disabled' : ''}`) : ''}</div></form>`;
  return `<nav class="class-entry-links" aria-label="교실 수업"><a href="#class">수업 코드로 참가</a><a href="classroom.html">선생님 · 같은 인물 수업</a><a href="teacher.html">선생님 · 서로 다른 인물 수업</a></nav>${title('함께 읽기', entryMode === 'host-recover' ? '진행자 자리로 돌아가기' : '함께 읽을 책을 골라요')}${dialogOpen ? '' : pendingSummary + roomFeedback()}
    <div class="entry-mode">${button('entry-create', '방 만들기', 'secondary', `aria-pressed="${entryMode === 'create'}"`)}${button('entry-join', '방 참가', 'secondary', `aria-pressed="${entryMode === 'join'}"`)}</div>
    ${entryMode === 'create' ? `<p class="room-work-prompt">어떤 책으로 방을 만들까요?</p>${workPicker()}${dialogOpen ? `<dialog id="room-create-dialog" class="room-dialog" aria-labelledby="room-dialog-title"><h2 id="room-dialog-title"><span class="room-work-name">${escape(getEpisode(roomDialogWork).title)}</span>함께 읽을 준비</h2>${roomFeedback()}<p class="room-group-size"><span aria-hidden="true">○ ○ ○ ○</span> 네 명이 함께 읽어요.</p>${form}</dialog>` : ''}` : form}
    ${entryMode !== 'recover' ? button('entry-recover', '복구코드로 돌아가기', 'quiet') : ''}${entryMode !== 'host-recover' ? button('entry-host-recover', '진행자 · 열쇠로 돌아가기', 'quiet') : ''}`;
}

function closeRoomDialog() {
  if (room.busy || !roomDialogWork) return;
  const work = roomDialogWork;
  roomDialogWork = null;
  container.querySelector('#room-create-dialog')?.close();
  render({ focus: false });
  container.querySelector(`[data-action="room-work"][data-work="${work}"]`)?.focus({ preventScroll: true });
}

function setEntryMode(mode) {
  if (entryMode !== mode) entryGeneration++;
  entryMode = mode;
  roomDialogWork = null;
  render();
}

function finishRoomEntry(entered, generation, mode) {
  if (entered && entryGeneration === generation && entryMode === mode && (location.hash === '#group' || location.hash.startsWith('#class'))) {
    roomDialogWork = null;
    showThought = false;
    reviewIndex = 0;
    go('#room');
  }
}

function refreshRoomFeedback() {
  const current = container.querySelector('.room-feedback');
  if (!current) return;
  const template = document.createElement('template');
  template.innerHTML = roomFeedback();
  const next = template.content.firstElementChild;
  const oldKey = current.querySelector('.friend-host-key'), newKey = next.querySelector('.friend-host-key');
  if (oldKey && newKey && oldKey.querySelector('[data-host-recovery-key]').textContent === newKey.querySelector('[data-host-recovery-key]').textContent) {
    newKey.open = oldKey.open;
    newKey.querySelector('[data-host-key-status]').textContent = oldKey.querySelector('[data-host-key-status]').textContent;
  }
  if (current.outerHTML !== next.outerHTML) current.replaceWith(next);
}

function roomFeedback() {
  const hostKey = room.snapshot?.host && room.snapshot.hostRecoveryVersion === friendHostRecoveryVersion && normalizeHostKey(room.session?.hostKey);
  const hostRecovery = hostKey ? `<details class="friend-host-key"><summary>진행자 복구 열쇠 · 따로 적어 두세요</summary><p data-host-recovery-key>${escape(hostKey)}</p><p class="small-note">기기를 잃으면 방 코드와 이 열쇠로 돌아와요. 친구에게는 보이지 않게 보관해요.</p>${button('copy-host-key', '열쇠 복사', 'quiet')}<p class="small-note" data-host-key-status role="status"></p></details>` : '';
  return `<div class="room-feedback">${room.busy ? '<p role="status" class="small-note">전하고 있어요.</p>' : ''}${room.error ? `<p role="status" class="room-error">${escape(room.error)}</p>` : ''}${room.storageWarning ? `<p role="status" class="room-storage-warning">${escape(room.storageWarning)}</p>` : ''}${hostRecovery}${room.pending && !room.busy && !room.unavailable ? button('retry-room', '다시 전하기', 'secondary') : ''}${room.recoveryCode ? `<p class="recovery-code" role="status">복구코드 <strong>${escape(room.recoveryCode)}</strong> · 5분 안에 입력해요. ${button('hide-recovery', '확인했어요', 'quiet')}</p>` : ''}${room.unavailable ? button('forget-room', '다른 방으로', 'secondary') : ''}</div>`;
}

function hostAway(state = room.snapshot) {
  return Boolean(state?.activityVersion && !state.contentChanged && state.phase === 'playing' && state.paused && !state.host && state.players.find(player => player.host)?.connected === false);
}

function roomButton(type, label, style = 'primary', extra = '') {
  return button('room-command', label, style, `data-command="${type}" data-room-command ${room.busy || !room.connected || room.pending ? 'disabled' : ''} ${extra}`);
}

function roomAttempt(snapshot = room.snapshot) {
  if (isEnsemble(snapshot) || isDialogueActivity(snapshot)) return null;
  if (snapshot?.activityVersion) return discussionLog.find(`${snapshot.round}-${snapshot.me}`);
  return snapshot && library.attempts.find(item => item.id === `${snapshot.round}-${snapshot.me}`);
}

function recoveryButtons(state) {
  if (!state.host) return '';
  return episode.roles.filter(role => {
    const owner = state.players.find(player => player.role === role.id);
    return !owner || (!owner.connected && !owner.npc && owner.id !== state.me);
  }).map(role => roomButton('npc', `${role.name} 역할을 프로그램에 맡기기`, 'quiet', `data-role="${role.id}"`)).join('');
}

function saveRoomRecords() {
  const snapshot = room.snapshot;
  if (!snapshot) return;
  if (isEnsemble(snapshot)) return;
  if (isDialogueActivity(snapshot)) { classroomDialogue.sync(); return; }
  if (isReadingActivity(snapshot)) { readingRoom.sync(); return; }
  if (snapshot.activityVersion) { discussionLog.merge(snapshot); return; }
  if (!getEpisode(snapshot.episode)) return;
  const me = snapshot.players.find(player => player.id === snapshot.me);
  let changed = false;
  for (const value of personalRoomRecords(snapshot, library.attempts)) {
    const existing = library.attempts.find(item => item.id === value.id);
    if (JSON.stringify(existing) !== JSON.stringify(value)) {
      if (existing) library.attempts = library.attempts.map(item => item.id === value.id ? value : item); else library.attempts.push(value);
      changed = true;
    }
  }
  if (location.hash === '#room' && me?.role && snapshot.attempt) library.activeId = `${snapshot.round}-${snapshot.me}`;
  if (changed) save();
}

function roomView() {
  const state = room.snapshot;
  if (!room.session) return groupEntry();
  if (!state) return `${title('함께 하기', '방을 불러오고 있어요')}${roomFeedback()}${button('retry-room', '다시 연결', 'secondary')}`;
  if (state.contentChanged) return `${title('모둠 활동', '작품 자료가 바뀌었어요')}<p>진행자에게 알려 주세요.</p>${button('forget-room', '다른 방으로')}`;
  if (isEnsemble(state)) { location.replace('./ensemble.html'); return '<p>서로 다른 인물의 이야기로 들어가요.</p>'; }
  if (isDialogueActivity(state)) return classroomDialogue.view(roomFeedback());
  if (isReadingActivity(state)) return readingRoom.view(roomFeedback());
  if (state.activityVersion) { const content = discussionView(state, { title, button, roomButton, escape, feedback: roomFeedback(), hostAway: hostAway(state) ? button('leave-room', '이 기기에서 방 나가기', 'quiet', room.busy ? 'disabled' : '') : '', wrap: () => { const attempt = roomAttempt(); return attempt ? attempt.stage === 'finish' ? finish(attempt, true) : comparison(attempt, true) : ''; } });
    const writing = readingWriting.enabled;
    const show = state.phase === 'closed' || state.participation?.me === 'excluded' || (state.stage === 'wrap' && (readingStep >= 2 || roomAttempt()?.stage === 'finish'));
    return content + (writing && show ? readingWriting.tools({ mirrored: true, blank: !roomAttempt()?.reflection.trim(), finishable: state.phase === 'playing' && state.stage === 'wrap' && state.participation?.me !== 'excluded' && !state.current?.acknowledged.done }) : writing && state.phase === 'lobby' ? '<p class="small-note">마칠 때 제출한 감상은 선생님만 읽어요. 쓰는 중인 글과 개인 메모는 보내지 않아요. 수업을 연 날부터 30일 보관해요.</p>' : '');
  }
  if (!getEpisode(state.episode)) return `${title('작품을 불러오지 못했어요', '새로고침해 주세요')}<p>이 방의 작품 자료가 새 버전이에요.</p>${button('reload', '새로고침')}`;
  const me = state.players.find(player => player.id === state.me);
  const disabled = room.busy || !room.connected || room.pending;
  const feedback = roomFeedback();
  if (state.phase === 'closed') return `${title('함께 하기', '방이 끝났어요')}<p>내 기록은 이 기기에 남아요.</p>${button('forget-room', '방 선택')}`;
  if (state.phase === 'lobby') {
    return `${title(`방 코드 <strong class="room-code-inline">${state.code}</strong>`, state.rounds?.length ? '다시 준비해요' : '인물을 골라요')}${feedback}${state.rounds?.at(-1)?.roles[state.me] && me?.role ? `<p class="role-transition">${state.rounds.at(-1).roles[state.me] === me.role ? `이번에도 ${roleById(me.role).name}` : `지난번 ${roleById(state.rounds.at(-1).roles[state.me]).name} → 이번 ${roleById(me.role).name}`}</p>` : ''}
      <div class="lobby-list">${episode.roles.map(role => {
        const owner = state.players.find(player => player.role === role.id);
        const own = owner?.id === state.me;
        return `<div class="lobby-row"><strong><span class="portrait-stamp" data-portrait="${role.id}" aria-hidden="true">${role.name[0]}</span><span class="choice-title">${role.name}</span></strong><span>${owner ? `${escape(owner.nickname)}${own ? ' · 나' : ''}` : '빈자리'}</span>${owner?.npc && state.host ? roomButton('release-npc', '자리 비우기', 'secondary', `data-role="${role.id}"`) : owner ? `<span>${!owner.connected ? '연결 끊김' : owner.ready ? '준비됨' : '준비 전'}</span>` : roomButton('role', '고르기', 'secondary', `data-role="${role.id}"`)}</div>`;
      }).join('')}</div>
      ${me?.role ? `<p class="small-note">${roleById(me.role).situation}</p><div class="chapter-actions">${roomButton('ready', me.ready ? '준비 취소' : '준비됐어요', me.ready ? 'secondary' : 'primary', `data-ready="${!me.ready}"`)}${state.host ? roomButton('start', '시작', me.ready ? 'primary' : 'secondary', episode.roles.every(role => state.players.some(player => player.role === role.id && player.ready && player.connected)) ? '' : 'disabled') : ''}</div>` : '<p class="small-note">빈자리의 인물을 골라요.</p>'}
      ${state.host ? `<details class="host-tools"><summary>진행 도움</summary>${episode.roles.filter(role => { const owner = state.players.find(player => player.role === role.id); return !owner || (!owner.connected && !owner.npc && owner.id !== state.me); }).map(role => roomButton('npc', `${role.name} 역할을 프로그램에 맡기기`, 'secondary', `data-role="${role.id}"`)).join('')}</details>` : ''}`;
  }
  const attempt = roomAttempt(state) || { ...state.attempt, role: me?.role || episode.roles[0].id };
  if (state.attempt.stage === 'compare') {
    return `${me?.done && attempt.stage === 'finish' ? finish(attempt, true) : comparison(attempt, true)}${feedback}${state.host ? `<details class="host-tools"><summary>진행 도움 · 마무리 ${state.players.filter(player => player.done).length} / ${state.players.length}</summary>${roomButton('restart', '새 라운드', 'secondary', state.players.every(player => player.done) ? '' : 'disabled')}<div class="host-controls">${recoveryButtons(state)}</div></details>` : ''}`;
  }
  const index = state.attempt.stage === 'response' ? state.attempt.actions.length - 1 : state.attempt.actions.length;
  const scene = episode.scenes[index], actor = roleById(scene.actor);
  const current = state.players.find(player => player.role === actor.id);
  const choiceKey = `${state.round}-${index}-${state.attempt.stage}`;
  if (roomChoice.key !== choiceKey) roomChoice = { key: choiceKey, value: '' };
  const manual = me?.role === actor.id;
  const last = historyOf(state.attempt).at(-1);
  return `${title(`나는 ${roleById(me?.role)?.name || '참가자'} · ${index + 1} / ${episodeFor(attempt).scenes.length}`, scene.title)}${feedback}
    ${state.paused ? `<p class="room-error" role="status">${state.pauseReason === 'host-offline' ? '진행자가 돌아오기를 기다려요.' : '잠시 멈췄어요.'}</p>` : ''}
    <section class="reading-card scene-reading">${badge('가상 장면')}<span class="turn-label">${actor.name} 차례</span>
    ${state.attempt.stage === 'response' ? `<p class="action-role-label">${actor.name}의 행동</p><p class="chosen-action">${last.choice.label}</p><p class="scene-text">${last.choice.response}</p>${state.host ? roomButton('advance', index === episodeFor(attempt).scenes.length - 1 ? '돌아보기' : '다음', 'primary', state.paused ? 'disabled' : '') : '<p class="small-note">진행자가 다음 장면을 펼쳐요.</p>'}` : `<p class="scene-text">${scene.text}</p>${index > 0 ? `<details class="previous-line"><summary>앞선 행동</summary><p>${connectionText(state.attempt, index)}</p></details>` : ''}${manual ? `<fieldset class="action-picker" ${disabled || state.paused ? 'disabled' : ''}><legend>${scene.prompt}</legend>${scene.choices.map(choice => `<label class="choice-card"><input type="radio" name="room-choice" value="${choice.id}" ${roomChoice.value === choice.id ? 'checked' : ''}><span>${choice.label}</span></label>`).join('')}</fieldset>${roomButton('action', '이 행동으로 진행', 'primary', !roomChoice.value || state.paused ? 'disabled' : '')}` : current?.npc && state.host ? roomButton('program', `${actor.name}의 반응 보기`, 'primary', state.paused ? 'disabled' : '') : `<p class="waiting-turn" role="status">${actor.name}의 대답을 기다려요.</p>`}`}</section>
    ${state.host ? `<div class="host-controls">${roomButton(state.paused ? 'resume' : 'pause', state.paused ? '계속하기' : '잠시 멈추기', 'quiet')}${recoveryButtons(state)}</div>` : ''}`;
}

function lobby() {
  return `${title('한 기기 미리보기', '시작할 준비가 됐나요?')}
    <p class="episode-line">${episode.title} · ${episode.subtitle} ${badge('가상 장면')}</p>
    <div class="lobby-list">${episode.roles.map((role, i) => `<div class="lobby-row"><strong><span class="portrait-stamp" data-portrait="${role.id}" aria-hidden="true">${role.name[0]}</span><span class="choice-title">${role.name}</span></strong><span>${i === 0 ? '나' : '예시 친구'}</span><span>${i > 0 || ready ? '준비됨' : '준비 전'}</span></div>`).join('')}</div>
    <div class="chapter-actions">${button('ready', ready ? '준비 취소' : '준비됐어요', ready ? 'secondary' : 'primary', `aria-pressed="${ready}"`)}${button('start-preview', '시작', ready ? 'primary' : 'secondary', ready ? '' : 'disabled')}</div><p class="small-note">이 기기에서 ${episode.roles.length}명 모두의 행동을 골라요.</p>`;
}

function sceneView(attempt) {
  const index = attempt.stage === 'response' ? attempt.actions.length - 1 : attempt.actions.length;
  const scene = episodeFor(attempt).scenes[index];
  const actor = roleById(scene.actor, attempt);
  const manual = attempt.mode === 'preview' || scene.actor === attempt.role;
  const response = attempt.stage === 'response';
  const last = historyOf(attempt).at(-1);
  return `${title(`${attempt.mode === 'preview' ? '한 기기 미리보기' : `나는 ${roleById(attempt.role, attempt).name}`} · ${index + 1} / ${episodeFor(attempt).scenes.length}`, scene.title)}
    <section class="reading-card scene-reading">${badge('가상 장면')}${attempt.mode === 'preview' || scene.actor !== attempt.role ? `<span class="turn-label">${actor.name} 차례</span>` : ''}
    ${response ? `<p class="action-role-label">${actor.name}의 행동</p><p class="chosen-action">${last.choice.label}</p><p class="scene-text">${last.choice.response}</p><div class="chapter-actions">${button('next', index === episodeFor(attempt).scenes.length - 1 ? '돌아보기' : '다음')}</div>` :
      `<p class="scene-text">${scene.text}</p>${index > 0 ? `<details class="previous-line"><summary>앞선 행동</summary><p>${connectionText(attempt, index)}</p></details>` : ''}${manual ? `<fieldset class="action-picker"><legend>${scene.prompt}</legend>${scene.choices.map(choice => `<label class="choice-card"><input type="radio" name="choice" value="${choice.id}"><span>${choice.label}</span></label>`).join('')}</fieldset>${button('confirm', '이 행동으로 진행', 'primary', 'disabled')}` : `${button('program', `${actor.name}의 반응 보기`)}`}`}
    </section>`;
}

function timeline(attempt) {
  const items = historyOf(attempt).slice(0, unreadBranch(attempt) ? room.snapshot ? discussionReadLimit(room.snapshot) : 0 : undefined);
  return items.length ? `<ol class="event-history">${items.map(item => `<li><span class="chapter-eyebrow">${item.role.name}</span><p><strong>${item.choice.label}</strong></p><p>${item.choice.response}</p></li>`).join('')}</ol>` : '<p>아직 고른 행동이 없어요.</p>';
}

function eventPage(attempt) {
  const items = historyOf(attempt);
  if (!items.length) return '<p>아직 고른 행동이 없어요.</p>';
  const index = Math.min(reviewIndex, items.length - 1);
  const item = items[index];
  return `<section class="reading-card event-page"><p class="chapter-eyebrow">${item.role.name} · ${index + 1} / ${items.length}</p><p><strong>${item.choice.label}</strong></p><p>${item.choice.response}</p><nav class="page-turns" aria-label="사건 넘기기">${button('previous-event', '← 이전 사건', 'quiet', index ? '' : 'disabled')}${button('next-event', '다음 사건 →', 'quiet', index < items.length - 1 ? '' : 'disabled')}</nav></section>`;
}

function currentPassage(attempt) {
  const literature = literatureFor(attempt);
  return literature?.passages[Math.min(reviewIndex, literature.passages.length - 1)];
}

function sourceDetails(literature, passage) {
  return `<details class="source-details"><summary>출처</summary><p>${escape(literature.source.title)} · ${escape(literature.source.edition)}</p><p>${escape(passage.location)}</p><p>${escape(literature.source.license)}</p><a href="${escape(literature.source.url)}" target="_blank" rel="noopener noreferrer">원본 자료 열기</a></details>`;
}

function comparisonSource(literature) {
  return `<p class="comparison-source">출처 · <a href="${escape(literature.source.url)}" target="_blank" rel="noopener noreferrer">${escape(literature.source.title)}</a></p>`;
}

function myExperiencedChoice(attempt) {
  const item = historyOf(attempt).find(item => item.scene.actor === attempt.role);
  if (!item) return '';
  return `<aside class="my-experienced-choice" aria-label="체험에서 내가 고른 행동"><p>내가 고른 행동 · <strong>${escape(item.choice.label)}</strong></p></aside>`;
}

function ownComparison(attempt, group, literature) {
  if (attempt.reading && readingEntry !== attempt.id) {
    readingEntry = attempt.id;
    readingStep = 2;
    reviewIndex = literature.passages.findIndex(item => item.id === attempt.reading.passageId);
  }
  if (!readingEntry) readingEntry = attempt.id;
  const support = episodeFor(attempt).readingSupport;
  const anchor = literature.passages.find(item => item.id === attempt.reading?.passageId);
  const passage = readingStep >= 2 ? anchor : currentPassage(attempt);
  if (readingStep === 0) return `${title('돌아보기', '이야기를 돌아봐요')}${eventPage(attempt)}<div class="chapter-actions">${button('open-original', '원작과 비교')}</div>`;
  const sourceLabel = item => `원작 · ${escape(editorialText(item.readingLabel || '현대어로 옮김'))}`;
  const original = item => `<section class="${readingStep === 1 ? 'original-passage' : 'interpretation-passage'}"><h2>${readingStep === 1 ? '원작 대목' : sourceLabel(item)}</h2>${readingStep === 1 ? `<p class="small-note">${sourceLabel(item)}</p>` + comparisonSource(literature) : ''}<p class="source-text">${escape(item.reading)}</p>${sourceDetails(literature, item)}</section>`;
  const previous = literature.passages.find(item => item.id === passage.precedingPassageId);
  const preceding = previous ? `<details class="preceding-passage"><summary>앞 대목 · ${escape(previous.title)}</summary><p>${sourceLabel(previous)}</p><p>${escape(previous.reading)}</p>${sourceDetails(literature, previous)}</details>` : '';
  if (readingStep === 1) {
    const experienced = historyOf(attempt).find(item => item.scene.id === passage.sceneId);
    const typed = Boolean(anchor && attempt.reflection.trim());
    const primary = typed ? button('return-thought', '내 생각으로 돌아가기') : passage.readingOnly ? button('thinking-passage', '생각할 대목으로 가기') : button('interpret', '이 대목으로 생각하기');
    return `${title('원작과 내 체험', passage.title)}<p class="comparison-distinction">프로그램 장면과 원작은 구분해요.</p>${myExperiencedChoice(attempt)}<div class="original-columns"><section class="original-experience"><h2>다른 선택의 전개</h2><p class="small-note">프로그램 가상 장면</p><p class="action-role-label">${escape(experienced.role.name)}의 행동</p><p><strong>${escape(experienced.choice.label)}</strong></p><p>${escape(experienced.choice.response)}</p></section>${original(passage)}</div>${preceding}
      <p class="production-context"><span class="small-note">상황 안내</span><br>${escape(editorialText(passage.context))}</p>
      ${passage.readingOnly ? '<p>이 대목은 앞뒤를 더 읽어야 해요.</p>' : ''}
      <nav class="page-turns" aria-label="원작 대목 넘기기">${button('previous-source', '← 이전 대목', 'quiet', reviewIndex ? '' : 'disabled')}<span class="page-number">${reviewIndex + 1} / ${literature.passages.length}</span>${button('next-source', '다음 대목 →', 'quiet', reviewIndex < literature.passages.length - 1 ? '' : 'disabled')}</nav>
      <div class="chapter-actions">${primary}${typed && !passage.readingOnly && anchor?.id !== passage.id ? button('rebind-reading', '지금 글의 근거를 이 대목으로 바꾸기', 'quiet') : ''}${button('review-story', '이야기 돌아보기', 'quiet')}</div>`;
  }
  const field = group ? 'room-reflection' : 'reflection';
  const status = group ? 'room-reflection-save-status' : 'reflection-save-status';
  const finishLabel = group && readingWriting.enabled ? readingWriting.finishLabel() : group && room.snapshot?.players.find(player => player.id === room.snapshot.me)?.done ? '내 마무리 보기' : '마무리';
  const disabled = group && (room.busy || !room.connected || room.pending || room.snapshot?.paused || readingWriting.entry()?.busy);
  const help = `<details class="reading-help"><summary>읽기 도움</summary>
    <details name="reading-help-kind" class="help-event"><summary>사건과 상황</summary><p>상황 안내 · ${escape(editorialText(passage.context))}</p>${passage.wordHelp ? `<p>${escape(editorialText(passage.wordHelp))}</p>` : ''}${preceding}</details>
    <details name="reading-help-kind" class="help-expression"><summary>말로 표현하기</summary><p>${escape(support.help.expression)}</p><details class="reading-examples"><summary>다른 해석</summary><p>해석의 한 예예요. 정답이 아니에요.</p><div class="reading-example-body"></div></details></details>
    <details name="reading-help-kind" class="help-reason"><summary>근거와 까닭</summary><p>${escape(support.help.reason)}</p></details></details>`;
  return `${title(`<span class="thought-steps"><span${readingStep === 2 ? ' aria-current="step"' : ''}>내 생각</span><span aria-hidden="true"> / </span><span${readingStep === 3 ? ' aria-current="step"' : ''}>까닭</span></span>`, readingStep === 2 ? passage.question : support.reasonQuestion)}${original(passage)}
    <div class="thought-writing"><label for="${field}">${group && readingWriting.enabled ? '선생님께 낼 생각 · 선택' : readingStep === 2 ? support.thoughtLabel : '앞서 적은 생각에 까닭을 이어도 좋아요.'}</label>
    <textarea id="${field}" aria-describedby="${status}" rows="3" maxlength="2000">${escape(attempt.reflection)}</textarea><span id="${status}" class="discussion-input-status" data-for="${field}" role="status"></span>${!group && storageBlocked ? button('retry-own-save', '다시 보관하기', 'quiet') : ''}</div>${help}
    <div class="chapter-actions">${readingStep === 2 ? button('reading-reason', '까닭 이어 보기') : button(group ? 'group-finish' : 'finish', finishLabel, 'primary', group ? `data-room-command ${disabled ? 'disabled' : ''}` : '')}${readingStep === 3 ? button('return-thought', '내 생각 다시 보기', 'quiet') : ''}${button('open-original', '대목 다시 보기', 'quiet')}</div>${group ? '<div class="own-finish-status" role="status" aria-atomic="true"></div>' : ''}`;
}

function comparison(attempt, group = false) {
  const literature = literatureFor(attempt);
  const finishAction = group ? 'group-finish' : 'finish';
  const finishLabel = group && readingWriting.enabled ? readingWriting.finishLabel() : group && room.snapshot?.players.find(player => player.id === room.snapshot.me)?.done ? '내 마무리 보기' : '마무리';
  const feedback = group && (room.busy || !room.connected || room.pending) ? 'disabled data-room-command' : group ? 'data-room-command' : '';
  if (!literature) return `${title('이전 체험 기록', '고른 행동을 돌아봐요')}${eventPage(attempt)}<p class="small-note">이전 시안에는 연결한 원문이 없어요. 새 이야기에서 원작과 비교할 수 있어요.</p>${button(finishAction, finishLabel, 'primary', feedback)}`;
  if (episodeFor(attempt).readingSupport) return ownComparison(attempt, group, literature);
  const passage = currentPassage(attempt);
  if (readingStep === 0) return `${title('돌아보기', '이야기를 돌아봐요')}${eventPage(attempt)}<div class="chapter-actions">${button('open-original', '원작과 비교')}</div>`;
  if (readingStep === 1) {
    const experienced = historyOf(attempt).find(item => item.scene.id === passage.sceneId);
    return `${title('원작과 내 체험', passage.title)}<p class="comparison-distinction">프로그램 장면과 원작은 구분해요.</p>${myExperiencedChoice(attempt)}<div class="original-columns">
      <section class="original-experience"><h2>다른 선택의 전개</h2><p class="small-note">프로그램 가상 장면</p><p><strong>${escape(experienced.choice.label)}</strong></p><p>${escape(experienced.choice.response)}</p></section>
      <section class="original-passage"><h2>원작 대목</h2><p class="small-note">원작 · 현대어로 옮김</p>${comparisonSource(literature)}<p class="source-text">${escape(passage.reading)}</p>${sourceDetails(literature, passage)}</section></div>
      <nav class="page-turns" aria-label="원작 대목 넘기기">${button('previous-source', '← 이전 대목', 'quiet', reviewIndex ? '' : 'disabled')}<span class="page-number">${reviewIndex + 1} / ${literature.passages.length}</span>${button('next-source', '다음 대목 →', 'quiet', reviewIndex < literature.passages.length - 1 ? '' : 'disabled')}</nav>
      <div class="chapter-actions">${button('interpret', '내 생각 고르기')}</div>`;
  }
  const interpretation = attempt.reading?.passageId === passage.id ? attempt.reading.interpretation : '';
  const trackSave = group && attempt.activityVersion;
  return `${title(`내 생각 · ${passage.title}`, passage.question)}<section class="interpretation-passage"><h2>원작 · 현대어로 옮김</h2><p class="source-text">${escape(passage.reading)}</p></section><fieldset class="interpretation-picker"><legend class="sr-only">내 해석</legend>${passage.interpretations.map((text, index) => `<label class="choice-card"><input type="radio" name="interpretation" value="${index}" ${trackSave ? `aria-describedby="${interpretation === text ? 'interpretation-save-status' : `interpretation-${index}-save-status`}"` : ''} ${interpretation === text ? 'checked' : ''}><span>${escape(text)}</span></label>${trackSave ? `<span id="${interpretation === text ? 'interpretation-save-status' : `interpretation-${index}-save-status`}" class="discussion-input-status interpretation-input-status" data-interpretation="${index}"></span>` : ''}`).join('')}</fieldset>
    ${showThought ? `<label for="${group ? 'room-reflection' : 'reflection'}">내 말로 적기</label>${group && attempt.activityVersion ? '<span id="room-reflection-save-status" class="discussion-input-status" data-for="room-reflection"></span>' : ''}<textarea id="${group ? 'room-reflection' : 'reflection'}" ${group && attempt.activityVersion ? 'aria-describedby="room-reflection-save-status"' : ''} rows="2" maxlength="2000">${escape(attempt.reflection)}</textarea>` : ''}
    <div class="chapter-actions">${button(finishAction, finishLabel, 'primary', interpretation ? feedback : 'disabled')}${button('think', showThought ? '글 접기' : '내 말로 적기', 'quiet')}${button('open-original', '대목 다시 보기', 'quiet')}</div>`;
}

function discussionTrace(attempt) {
  if (!attempt.discussion) return '';
  const scene = episodeFor(attempt).scenes.find(item => item.actor === attempt.role);
  const label = id => escape(scene.choices.find(choice => choice.id === id)?.label || '아직 고르지 않음');
  return `<p>개인 마무리 · ${attempt.stage === 'finish' ? '마침' : '미완료'}${attempt.discussion.aborted ? ' · 라운드 중단' : ''}</p><p>처음 · ${label(attempt.discussion.first)}<br>다시 · ${label(attempt.discussion.final)}</p>`;
}

// The original passage this thought was tied to, if any. Without one, the thought is shown on its own.
function readingAnchor(attempt) {
  return literatureFor(attempt)?.passages.find(item => item.id === attempt.reading?.passageId) || null;
}

function readingRecord(attempt) {
  const literature = literatureFor(attempt);
  const passage = readingAnchor(attempt);
  if (!passage) return '';
  if (episodeFor(attempt).readingSupport) return `<details class="reading-record"><summary>원작과 연결한 생각</summary><p>${escape(passage.title)} · ${escape(literature.source.edition)}</p><blockquote>${escape(passage.reading)}</blockquote><p class="small-note">${passage.readingLabel ? `원작 대목 · ${escape(editorialText(passage.readingLabel))}` : '원작을 현대어로 옮긴 대목이에요.'}</p><p class="user-text">${attempt.reflection.trim() ? `내가 쓴 생각 · ${escape(attempt.reflection)}` : '글로 남기지 않았어요'}</p>${sourceDetails(literature, passage)}</details>`;
  return `<details class="reading-record"><summary>원작과 연결한 생각</summary><p>${escape(passage.title)} · ${escape(literature.source.edition)}</p><blockquote>${escape(passage.reading)}</blockquote><p class="small-note">${passage.readingLabel ? `원작 대목 · ${escape(editorialText(passage.readingLabel))}` : '원작을 현대어로 옮긴 대목이에요.'}</p><p class="user-text">내가 고른 해석 · ${escape(attempt.reading.interpretation)}</p>${sourceDetails(literature, passage)}</details>`;
}

function finish(attempt, inRoom = false) {
  const newRound = attempt.mode === 'group' && room.session && room.snapshot && room.snapshot.phase !== 'closed' && `${room.snapshot.round}-${room.snapshot.me}` !== attempt.id;
  const state = room.snapshot;
  const roomFinish = inRoom && attempt.mode === 'group';
  const discussion = Boolean(attempt.activityVersion);
  const allDone = roomFinish && state.players.every(player => player.done);
  const waiting = roomFinish && !allDone ? `친구들이 마무리하면 다시 시작해요. ${state.players.filter(player => player.done).length} / ${state.players.length}` : '';
  return `${title('마무리', newRound ? '새 이야기가 열렸어요' : '이번 이야기를 마쳤어요')}
    <p class="finish-role">${attempt.mode === 'preview' ? '한 기기 미리보기' : roleById(attempt.role, attempt).name} · 행동 ${attempt.actions.length}개</p>
    ${readingRecord(attempt)}
    ${episodeFor(attempt).readingSupport ? '<p class="small-note">선생님과 함께 고른 대목과 까닭을 나눌 수 있어요.</p>' : ''}
    ${roomFinish && (!state.host || !allDone) ? `<p class="waiting-turn" role="status">${state.host ? waiting : `진행자가 새 이야기를 열기를 기다려요.${waiting ? ` 마무리 ${state.players.filter(player => player.done).length} / ${state.players.length}` : ''}`}</p>` : ''}
    <div class="finish-actions">${roomFinish ? state.host && !state.classroom && allDone ? discussion ? roomButton('next-round', '새 활동 준비') : roomButton('restart-roles', '역할 바꿔 다시 하기') : '' : attempt.mode === 'group' ? button('return-room', newRound ? '새 이야기로' : '방으로 돌아가기') : button('retry', '다른 인물로 해보기')}${button('read-record', '내 기록 보기', 'secondary', `data-id="${escape(attempt.id)}"`)}${compareButton(attempt)}${button('home', '첫 화면', 'quiet')}</div>`;
}

function compareButton(attempt) {
  return !unreadBranch(attempt) && comparisonCandidates(attempt, peers(attempt)).length ? button('compare-record', roleComparisonParent(attempt, peers(attempt)) ? '역할 전후 비교' : '다른 시도와 비교', 'secondary', `data-id="${escape(attempt.id)}"`) : '';
}

function attemptLabel(attempt) {
  const number = sameKind(attempt).findIndex(item => item.id === attempt.id) + 1;
  return `시도 ${number} · ${attempt.mode === 'preview' ? '한 기기 미리보기' : `${attempt.mode === 'group' ? '함께 · ' : ''}${roleById(attempt.role, attempt).name}`}`;
}

function compareRecords() {
  let ids;
  try { ids = location.hash.slice('#compare:'.length).split(':').map(decodeURIComponent); } catch { ids = []; }
  const current = findAttempt(ids[0]);
  const previous = comparisonPartner(current, peers(current), ids[1]);
  if (!current || !previous || unreadBranch(current)) return `${title('체험 기록', '비교할 기록이 없어요')}<p>같은 이야기에서 한 번 더 행동하면 비교할 수 있어요.</p>${button('records', '내 기록', 'secondary')}`;
  const roleChange = roleComparisonParent(current, peers(current))?.id === previous.id;
  if (ids[2] === 'thought') {
    return `${title('두 시도를 읽고', '지금은 어떤 생각인가요?')}<fieldset class="interpretation-picker"><legend class="sr-only">생각의 변화</legend>${[['유지', '생각이 같아요'], ['수정', '달라졌어요'], ['확장', '더 생각하게 됐어요']].map(([value, label]) => `<label class="choice-card"><input type="radio" name="comparison-stance" ${current.activityVersion ? `aria-describedby="comparison-stance-${value}-save-status"` : ''} data-id="${escape(current.id)}" value="${value}" ${current.stance === value ? 'checked' : ''}><span>${label}${current.activityVersion ? `<span id="comparison-stance-${value}-save-status" class="discussion-input-status" data-stance="${value}"></span>` : ''}</span></label>`).join('')}</fieldset><label for="comparison-reflection">내 말로 적기 · 선택</label>${current.activityVersion ? '<span id="comparison-reflection-save-status" class="discussion-input-status" data-for="comparison-reflection"></span>' : ''}<textarea id="comparison-reflection" ${current.activityVersion ? 'aria-describedby="comparison-reflection-save-status"' : ''} data-id="${escape(current.id)}" rows="2" maxlength="2000">${escape(current.reflection)}</textarea><div class="chapter-actions">${button('read-record', '기록으로', 'primary', `data-id="${escape(current.id)}"`)}${button('read-record', '지금은 넘어가기', 'quiet', `data-id="${escape(current.id)}"`)}</div>`;
  }
  const rows = compareAttempts(current, previous);
  comparisonIndex = Math.max(0, Math.min(comparisonIndex, rows.length - 1));
  const row = rows[comparisonIndex];
  const card = (item, attempt) => `<section class="attempt-column" aria-label="${escape(attemptLabel(attempt))}"><h2>${escape(attemptLabel(attempt))}</h2>${item ? `<p class="action-role-label">${escape(item.role.name)}의 행동</p><p class="compared-action">${escape(item.choice.label)}</p><p>${escape(item.choice.response)}</p>` : '<p>아직 행동하지 않았어요.</p>'}</section>`;
  return `${title('가상 장면 · 체험 기록', roleChange ? '역할 전후를 비교해요' : '두 시도를 비교해요')}${roleChange ? `<p class="role-transition">지난번: ${roleById(previous.role, previous).name} / 이번: ${roleById(current.role, current).name}</p>` : ''}
    <details class="comparison-select"><summary>비교할 시도 · ${escape(attemptLabel(previous))}</summary><fieldset id="comparison-partner"><legend class="sr-only">비교할 시도</legend>${comparisonCandidates(current, peers(current)).map(item => `<label class="choice-card"><input type="radio" name="comparison-partner" data-current="${escape(current.id)}" value="${escape(item.id)}" ${item.id === previous.id ? 'checked' : ''}><span>${escape(attemptLabel(item))}</span></label>`).join('')}</fieldset></details>
    <p class="comparison-scene">${comparisonIndex + 1} / ${rows.length} · ${escape(row.scene.title)} · ${roleById(row.scene.actor, current).name}</p>
    <div class="attempt-columns">${card(row.before, previous)}${card(row.after, current)}</div>
    <p class="comparison-difference" role="status">${row.difference}</p>
    <nav class="page-turns" aria-label="비교 장면 넘기기">${button('previous-comparison', '← 이전', 'quiet', comparisonIndex ? '' : 'disabled')}${button('next-comparison', '다음 →', 'quiet', comparisonIndex < rows.length - 1 ? '' : 'disabled')}${button('read-record', '기록으로', 'secondary', `data-id="${escape(current.id)}"`)}</nav>${comparisonIndex === rows.length - 1 ? button('comparison-thought', '생각 남기기', 'primary', `data-id="${escape(current.id)}" data-previous="${escape(previous.id)}"`) : ''}`;
}

function classroomStatus(record) {
  const moved = record.classroom?.moved && record.status !== 'finished' ? ' · 다른 기기로 옮겨 간 수업' : '';
  return `함께 읽는 수업 · ${{ active: '진행 중', finished: '마침', incomplete: '미완료' }[record.status]}${moved}`;
}

function experienceCard(record, list) {
  const s = record.snapshot;
  return `<section class="reading-card record-item" data-record-kind="experience"><p class="chapter-eyebrow">인물 체험 · 시도 ${list.indexOf(record) + 1} / ${list.length}</p><p>${escape(s.workTitle)}</p><h2>${escape(s.roleName)}</h2><p>${record.kind === 'classroom-dialogue' ? classroomStatus(record) : escape(statusLabel(record, experienceRestorable(record)))} · 한 말 ${record.attempt.state?.history?.length || 0}개</p>${button('read-experience-record', '펼쳐 보기', 'primary', `data-id="${escape(record.id)}"`)}</section>`;
}

function records() {
  const prince = princeRecordSummary(safeLocalStorage());
  const princeRecords = prince ? `<p><a class="reader-preview-link" href="${princeThreeNights}#records">왕자의 세 밤 · ${prince.unreadable ? '저장 상태 확인' : `${prince.count}개 체험 기록`}</a></p>` : '';
  // Dialogue experience records (newest first) join the same list ahead of the earlier records.
  const experiences = [...experienceRecords.list(), ...classroomDialogue.store.list()].sort((a,b) => b.updatedAt - a.updatedAt);
  const attempts = [...experiences, ...allAttempts().reverse()];
  recordIndex = Math.min(recordIndex, Math.max(0, attempts.length - 1));
  const attempt = attempts[recordIndex];
  const deleted = experienceDeleted ? '<p role="status" data-record-deleted>이 기기에서 지웠어요.</p>' : '';
  experienceDeleted = false;
  if (attempt && experiences.includes(attempt)) return `${title('이 기기의 기록', '내 기록')}${deleted}${saveStatusMarkup(experienceRecords, { download: false })}${princeRecords}<p><a class="reader-preview-link" href="#reading-records">행복한 왕자 심화 읽기 기록</a></p>${experienceCard(attempt, experiences)}<nav class="page-turns" aria-label="기록 넘기기">${button('newer-record', '← 앞 기록', 'quiet', recordIndex ? '' : 'disabled')}${button('older-record', '다음 기록 →', 'quiet', recordIndex < attempts.length - 1 ? '' : 'disabled')}</nav>${button('solo', '이야기 시작', 'secondary')}`;
  return `${title('이 기기의 기록', '내 기록')}${deleted}${saveStatusMarkup(experienceRecords, { download: false })}${princeRecords}<p><a class="reader-preview-link" href="#reading-records">행복한 왕자 심화 읽기 기록</a></p>${attempt ? `<section class="reading-card record-item"><p class="chapter-eyebrow">${attempt.activityVersion ? '모둠 토의' : '이야기 체험'} · 시도 ${sameKind(attempt).findIndex(item => item.id === attempt.id) + 1} / ${sameKind(attempt).length}</p><p>${episodeFor(attempt).title}</p><h2>${attempt.mode === 'preview' ? '한 기기 미리보기' : roleById(attempt.role, attempt).name}</h2><p>${attempt.stage === 'finish' ? '마침' : attempt.discussion?.aborted ? '미완료' : '진행 중'}${attempt.discussion?.aborted ? ' · 라운드 중단' : ''} · 행동 ${attempt.actions.length}개</p>${button('read-record', '펼쳐 보기', 'primary', `data-id="${escape(attempt.id)}"`)}</section><nav class="page-turns" aria-label="기록 넘기기">${button('newer-record', '← 앞 기록', 'quiet', recordIndex ? '' : 'disabled')}${button('older-record', '다음 기록 →', 'quiet', recordIndex < attempts.length - 1 ? '' : 'disabled')}</nav>` : prince ? '' : '<p>아직 기록이 없어요.</p>'}${button('solo', '이야기 시작', 'secondary')}`;
}

function refreshTools() {
  const viewingComparison = location.hash.startsWith('#compare:');
  const viewingRecord = location.hash.startsWith('#record:') || viewingComparison;
  let viewedId = location.hash.slice(8);
  if (viewingComparison) { try { viewedId = decodeURIComponent(location.hash.slice(9).split(':')[0]); } catch { viewedId = ''; } }
  const attempt = viewingRecord ? findAttempt(viewedId) : location.hash === '#room' ? roomAttempt() : active();
  const toolEpisode = viewingRecord || ['#story', '#room'].includes(location.hash) ? attempt ? episodeFor(attempt) : episode : episode;
  // The short story, its records and same-character rooms play the shared scenes; other pages lead to the current manuscripts.
  const shared = viewingRecord || ['#story', '#group', '#lobby'].includes(location.hash) || (location.hash === '#room' && !isDialogueActivity(room.snapshot));
  document.querySelector('#tool-characters').innerHTML = toolEpisode.roles.map(role => { const info = roleActivityInfo(toolEpisode.id, role.id, { shared }); return `<h3>${role.name}${attempt?.role === role.id && ['solo', 'group'].includes(attempt.mode) ? ' · 나의 인물' : ''}</h3><p>${escape(info.situation || role.situation)}</p><p>${escape(info.knowledge || role.knowledge)}</p>`; }).join('');
  refreshSourceTool();
  document.querySelector('#tool-history').innerHTML = attempt ? timeline(attempt) : '<p>체험을 시작하면 확정한 행동이 여기에 남아요.</p>';
  const memo = document.querySelector('#private-memo');
  memo.disabled = !attempt || !['#story', '#room'].includes(location.hash) || (location.hash === '#room' && !roomAttempt());
  if (document.activeElement !== memo) memo.value = attempt?.memo || '';
  const beforeFirst = location.hash === '#room' && room.snapshot?.activityVersion && room.snapshot.phase === 'playing' && !attempt;
  memo.placeholder = beforeFirst ? '첫 선택을 전하면 메모할 수 있어요.' : '체험을 시작하면 메모할 수 있어요.';
  document.querySelector('#memo-status').textContent = viewingRecord ? '지난 메모예요. 여기서는 바꿀 수 없어요.' : attempt && ['#story', '#room'].includes(location.hash) ? `${roleById(attempt.role, attempt).name} · 이 기기의 브라우저에만 남는 메모예요. 서버로 자동 전송하지 않아요.` : beforeFirst ? '첫 선택을 전하면 메모할 수 있어요.' : '이야기를 시작하면 메모할 수 있어요.';
  document.querySelector('[data-tool-memo]').hidden = !attempt;
  refreshDiscussionSaveStatus();
}

function refreshSourceTool() {
  const literature = literatureFor(episode.id);
  const target = document.querySelector('#tool-source');
  if (!literature) { target.innerHTML = '<p>이전 시안에는 연결한 원문이 없어요.</p>'; return; }
  toolSourceIndex = Math.min(toolSourceIndex, literature.passages.length - 1);
  const passage = literature.passages[toolSourceIndex];
  target.innerHTML = `<h3>${escape(passage.title)}</h3><blockquote>${escape(passage.reading)}</blockquote><p class="small-note">${passage.readingLabel ? `원작 대목 · ${escape(editorialText(passage.readingLabel))}` : '원작을 현대어로 옮긴 대목이에요.'}</p><p class="small-note">${episode.readingSupport ? '상황 안내 · ' : ''}${escape(editorialText(passage.context))}</p>${sourceDetails(literature, passage)}<nav class="page-turns" aria-label="원작 도구 대목 넘기기"><button class="story-button quiet" data-source-page="-1" ${toolSourceIndex ? '' : 'disabled'}>← 이전</button><span>${toolSourceIndex + 1} / ${literature.passages.length}</span><button class="story-button quiet" data-source-page="1" ${toolSourceIndex < literature.passages.length - 1 ? '' : 'disabled'}>다음 →</button></nav>`;
}

function viewEpisode() {
  const hash = location.hash;
  if (hash === '#tokki-experience') return defaultEpisode;
  if (hash.startsWith(characterRoute)) {
    const [id, role] = characterTarget(hash);
    return characterWorkFor(id, role) ? getEpisode(id) : defaultEpisode;
  }
  if (hash === '#reading-preview' || hash === '#reading-records') return getEpisode('happy-prince-v1');
  if (hash.startsWith(experienceComparisonRoute)) {
    const record = experienceRecords.get(experienceComparisonIds(hash)[0]);
    return record ? getEpisode(record.work) || defaultEpisode : defaultEpisode;
  }
  if (hash.startsWith(experienceRecordRoute)) {
    const record = experienceById(hash.slice(experienceRecordRoute.length));
    return ['character-experience', 'classroom-dialogue'].includes(record?.kind) ? getEpisode(record.work) || defaultEpisode : defaultEpisode;
  }
  if (hash === '#room' && room.snapshot) return getEpisode(room.snapshot.episode) || defaultEpisode;
  if (hash === '#story' && active()) return episodeFor(active());
  let id;
  if (hash.startsWith('#record:')) id = hash.slice(8);
  if (hash.startsWith('#compare:')) { try { id = decodeURIComponent(hash.slice(9).split(':')[0]); } catch {} }
  const record = findAttempt(id);
  return record ? episodeFor(record) : getEpisode(selectedEpisodeId) || defaultEpisode;
}

function placeOwnFinishFeedback() {
  const status = container.querySelector('.own-finish-status');
  if (!status) return;
  const feedback = container.querySelector('.room-feedback');
  if (feedback) { status.append(...feedback.childNodes); feedback.remove(); }
  container.querySelectorAll('.book-copy > .room-error').forEach(error => status.append(error));
  if (room.errorKind === 'network' && room.pending?.body.type === 'done') {
    const error = status.querySelector('.room-error');
    if (error) error.textContent = '마무리를 다시 전해 주세요.';
  }
  status.querySelectorAll('[role="status"]').forEach(item => item.removeAttribute('role'));
}

function render({ focus = true } = {}) {
  tokkiExperience.cleanupReflection?.();
  characterExperience.cleanupReflection?.();
  if (location.hash === '#room' && !room.session) {
    entryGeneration++;
    roomDialogWork = null;
    history.replaceState(history.state, '', '#group');
  }
  const writingEditors = !focus && location.hash === '#room' && !readingWriting.replaceFields && container.querySelector('[data-class-writing-context]')?.dataset.classWritingContext === readingWriting.context()?.id ? [...container.querySelectorAll('[data-class-writing-field]')] : [];
  readingWriting.replaceFields = false;
  const ownEditor = !focus && location.hash === '#room' && getEpisode(room.snapshot?.episode)?.readingSupport ? container.querySelector('#room-reflection') : null;
  const ownStatus = ownEditor && container.querySelector('.own-finish-status');
  const ownHelp = ownEditor && container.querySelector('.reading-help');
  const finishControl = container.querySelector('[data-action="group-finish"]');
  const finishBox = finishControl?.getBoundingClientRect();
  const paneBox = container.getBoundingClientRect();
  const finishVisible = finishBox && finishBox.bottom > Math.max(0, paneBox.top) && finishBox.top < Math.min(innerHeight, paneBox.bottom);
  books.beforeRender();
  shelfRecap?.cleanup(); shelfRecap = null;
  introductionCleanup?.(); introductionCleanup = null;
  discussionLog.retry();
  const previousFocus = captureFocus() || pendingRoomFocus;
  const previousDialog = container.querySelector('#room-create-dialog');
  const dialogScroll = previousDialog?.scrollTop || 0;
  const previousScroll = { x: window.scrollX, y: window.scrollY, top: container.scrollTop, left: container.scrollLeft };
  const openedDetails = new Set([...container.querySelectorAll('details[open]')].map(item => item.dataset.perspectiveDetail || item.className || item.querySelector('summary')?.textContent));
  selected = '';
  const wasStory = !container.hidden;
  const hash = location.hash;
  episode = viewEpisode();
  if (hash !== '#group' || entryMode !== 'create' || room.session) roomDialogWork = null;
  previousDialog?.close();
  const isLanding = !hash || hash === '#play-modes';
  const isReadingRoom = hash === '#room' && isReadingActivity(room.snapshot);
  const isDialogueClass = hash === '#room' && isDialogueActivity(room.snapshot);
  const isPalaceExperience = hash === '#tokki-experience';
  const isCharacterExperience = hash.startsWith(characterRoute);
  if (isCharacterExperience) characterExperience.configure(...characterTarget(hash));
  if (isCharacterExperience && !characterExperience.entered) {
    const requestedResume = Boolean(characterExperience.resumeId);
    if (isPrince(characterExperience.work?.episode, characterExperience.work?.role) && !characterExperience.resumeId && princeRecordSummary(safeLocalStorage())) { location.assign(princeThreeNights); return; }
    characterExperience.enter();
    if (!requestedResume && isPrince(characterExperience.work?.episode, characterExperience.work?.role) && !characterExperience.entry) { location.assign(princeThreeNights); return; }
  }
  if (isPalaceExperience && !tokkiExperience.entered) tokkiExperience.enter();
  const isDialogueExperience = isPalaceExperience || isCharacterExperience || isDialogueClass;
  container.classList.toggle('tokki-experience', isDialogueExperience);
  container.classList.toggle('character-experience', isCharacterExperience || isDialogueClass);
  container.classList.remove('conversation-experience');
  const isLiteraryPreview = hash === '#reading-preview' || isReadingRoom || hash === '#reading-records';
  container.classList.toggle('literary-preview', isLiteraryPreview);
  utilityNav.querySelector('.tools-launcher').hidden = isLiteraryPreview || isDialogueExperience;
  landing.hidden = !isLanding;
  container.hidden = isLanding;
  document.body.classList.toggle('in-story', !isLanding);
  applyPresentation(document.body, episode.presentation);
  const musicContext = isLanding ? 'landing' : ['#group', '#room', '#lobby'].includes(hash) ? 'group' : 'solo';
  document.body.dataset.bgmDiscussion = hash === '#room' && room.session && !room.snapshot ? 'unknown' : String(hash === '#room' && ['discuss', 'compare'].includes(room.snapshot?.stage));
  const musicWork = isLanding || ['#group', '#lobby', '#records', '#reading-records'].includes(hash) || (hash === '#solo' && books.phase === 'pick') || (hash === '#room' && !room.snapshot) ? '' : episode.id;
  if (document.body.dataset.bgmWork !== musicWork) document.body.dataset.bgmWork = musicWork;
  if (document.body.dataset.bgmContext !== musicContext) document.body.dataset.bgmContext = musicContext;
  document.querySelector('.skip-link').href = isLanding ? '#play-modes' : '#chapter-title';
  document.querySelector('.skip-link').textContent = isLanding ? '이야기 시작 메뉴로 이동' : '현재 이야기 본문으로 이동';
  if (isLanding) {
    delete document.body.dataset.bookTheme;
    document.body.insertBefore(notice, landing);
    document.body.insertBefore(utilityNav, document.querySelector('#settings-dialog'));
    document.querySelector('.mode-description').textContent = active() ? '이어 할 이야기와 새 이야기 보기' : '혼자 인물이 되어 보기';
    if (wasStory) document.querySelector('[data-mode="solo"]').focus({ preventScroll: true });
    refreshTools();
    return;
  }
  let content;
  let preparationPage = false;
  if (location.protocol === 'file:' && (['#group', '#room', '#lobby'].includes(hash) || hash.startsWith('#class'))) content = `${title('모둠 수업', '모둠 수업은 서버 실행이 필요해요')}<p><a href="#solo">혼자 하기</a></p>`;
  else if (isPalaceExperience) content = tokkiExperience.view() + (tokkiExperience.page==='done' ? perspectiveAfter(defaultEpisode.id,'rabbit') : '');
  else if (isCharacterExperience) content = characterExperience.view() + (characterExperience.page==='done' ? perspectiveAfter(characterExperience.work.episode,characterExperience.work.role) : '');
  else if (hash === '#reading-preview') content = literaryReader.view();
  else if (hash === '#reading-records') content = readingRoom.recordsView();
  else if (hash === '#solo') { content = preparation(); preparationPage = true; }
  else if (hash.startsWith('#class')) content = room.session ? groupEntry() : classEntry({ title, feedback: roomFeedback(), escape, locked: room.busy || Boolean(room.pending) });
  else if (hash === '#group') content = groupEntry();
  else if (hash === '#lobby') content = lobby();
  else if (hash === '#records') content = records();
  else if (hash.startsWith(experienceComparisonRoute)) content = experienceComparisonMarkup(experienceRecords.list(), experienceComparisonIds(hash), experienceRestorable);
  else if (hash.startsWith(experienceRecordRoute)) {
    const record = experienceById(hash.slice(experienceRecordRoute.length));
    content = record ? `${record.kind === 'classroom-dialogue' ? `<p class="palace-kicker">${classroomStatus(record)} · 읽기 전용</p>` : ''}` + recordViewMarkup(record, { restorable: experienceRestorable(record), resumable: record.kind !== 'classroom-dialogue' && experienceRestorable(record), confirm: experienceConfirm, deleteFailed: experienceDeleteFailed, childCount: experienceOwner(record.id).children(record.id).length, perspectiveEntry: perspectiveComparisonEntry(record) }) : records();
  }
  else if (hash.startsWith('#compare:')) content = compareRecords();
  else if (hash === '#room') { saveRoomRecords(); content = roomView(); lastRoomPageKey = roomPageKey(); lastRoomEditorContext = roomEditorContext(); }
  else if (hash.startsWith('#record:')) {
    const attempt = findAttempt(hash.slice(8));
    content = unreadBranch(attempt) ? `${title('읽기 전용', '이야기를 다 읽으면 열려요')}${button('return-room', '이야기로 돌아가기')}` : attempt ? `${title('읽기 전용', attempt.mode === 'preview' ? '한 기기 미리보기 기록' : `${roleById(attempt.role, attempt).name}의 기록`)}${discussionTrace(attempt)}${attempt.actions.length ? eventPage(attempt) : ''}${readingRecord(attempt)}${attempt.reflection && (!episodeFor(attempt).readingSupport || (!readingAnchor(attempt) && attempt.reflection.trim())) ? `<details class="record-thought"${episodeFor(attempt).readingSupport ? ' open' : ''}><summary>내 생각</summary><p class="user-text">${escape(attempt.reflection)}</p></details>` : ''}${attempt.memo ? `<details><summary>내 메모</summary><p class="user-text">${escape(attempt.memo)}</p></details>` : ''}<div class="chapter-actions">${compareButton(attempt)}${button('download-record', '기록 내려받기 · 메모 포함', 'secondary', `data-id="${escape(attempt.id)}"`)}${button('records', '기록 목록', 'secondary')}</div>` : records();
  } else if (hash === '#story' && active()) {
    const attempt = active();
    content = attempt.stage === 'compare' ? comparison(attempt) : attempt.stage === 'finish' ? finish(attempt) : sceneView(attempt);
  } else { content = preparation(); preparationPage = true; }
  const illustratedAttempt = hash === '#story' ? active() : hash === '#room' && room.snapshot?.phase === 'playing' ? room.snapshot.attempt : null;
  const art = !isLiteraryPreview && !isDialogueClass && hash === '#room' && room.snapshot?.activityVersion ? sceneArtAt(episode.id, discussionLocation(room.snapshot).sceneIndex) : readingStep === 0 ? sceneArtFor(episode.id, illustratedAttempt) : null;
  const saveWarning = container.querySelector('.discussion-save-warning');
  saveWarning?.remove();
  utilityNav.remove();
  notice.remove();
  container.innerHTML = `<nav class="chapter-nav" aria-label="이야기 이동">${isDialogueClass ? `<span class="reader-nav-title">${escape(episode.title)} · 함께 읽는 수업</span>` : isDialogueExperience ? `<a href="#solo">← 책장으로</a><span class="reader-nav-title">${isPalaceExperience ? '토끼전 · 용궁에서' : escape(episode.title) + ' · 인물 체험'}</span>` : isLiteraryPreview ? '<a href="#solo">← 책장으로</a><span class="reader-nav-title">행복한 왕자 · 읽기</span>' : preparationPage && books.phase !== 'pick' ? `${button('pick-book', '← 책 고르기', 'quiet', 'data-book-back-nav')}<a href="#records">내 기록</a>` : '<a href="#">← 첫 화면</a><a href="#records">내 기록</a>'}</nav>${bookSpread(content, episode.presentation, { preparation: preparationPage, art: isLiteraryPreview ? null : art, illustrated: false })}`;
  if (ownEditor) container.querySelector('#room-reflection')?.replaceWith(ownEditor);
  for (const field of writingEditors) container.querySelector(`[data-class-writing-field="${CSS.escape(field.dataset.classWritingField)}"]`)?.replaceWith(field);
  if (ownHelp) container.querySelector('.reading-help')?.replaceWith(ownHelp);
  placeOwnFinishFeedback();
  const nextStatus = container.querySelector('.own-finish-status');
  if (ownStatus && nextStatus) {
    if (ownStatus.innerHTML !== nextStatus.innerHTML) ownStatus.replaceChildren(...nextStatus.childNodes);
    nextStatus.replaceWith(ownStatus);
  }
  const entryPage = preparationPage || hash === '#group';
  container.classList.toggle('preparation-page', preparationPage);
  container.classList.toggle('group-entry-page', hash === '#group' || hash.startsWith('#class'));
  container.classList.toggle('class-entry-page', hash.startsWith('#class'));
  if (preparationPage) {
    container.querySelector('.book-plate')?.remove();
    const resume = container.querySelector('.resume-card');
    if (resume) container.append(resume);
  }
  // In the class, open details carry over only within the same stage and page, so a new page opens folded.
  const detailsPage = isDialogueClass ? `${room.snapshot.stage}:${classroomDialogue.page}` : '';
  const comparisonDetailsHash = hash.startsWith(experienceComparisonRoute) ? hash : '';
  if ((!isDialogueClass || detailsPage === lastDialogueDetailsPage) && (!comparisonDetailsHash || comparisonDetailsHash === lastComparisonDetailsHash)) container.querySelectorAll('details').forEach(item => { if (openedDetails.has(item.dataset.perspectiveDetail || item.className || item.querySelector('summary')?.textContent)) item.open = true; });
  lastComparisonDetailsHash = comparisonDetailsHash;
  lastDialogueDetailsPage = detailsPage;
  if (isDialogueExperience) container.querySelector('.chapter-nav').insertAdjacentHTML('beforeend', button('read-synopsis', '줄거리 읽기', 'quiet', 'aria-haspopup="dialog"'));
  container.querySelector('.chapter-nav').append(utilityNav);
  container.querySelector('.chapter-nav').after(notice);
  if (saveWarning) notice.after(saveWarning);
  refreshTools();
  refreshOwnSaveStatus();
  if (preparationPage) {
    shelfRecap = mountRecap(container, () => { bookEntry = 'roles'; render(); });
    books.mount(container, () => {
      shelfRecap?.open();
      introductionCleanup = mountIntroduction(container, episode.id, () => { bookEntry = 'roles'; render(); });
    });
  }
  const dialog = container.querySelector('#room-create-dialog');
  if (dialog) {
    dialog.showModal();
    const field = previousFocus?.inRoomDialog && [...dialog.querySelectorAll('input, button')].find(item => !item.disabled && (previousFocus.id ? item.id === previousFocus.id : previousFocus.action ? item.dataset.action === previousFocus.action : item.type === 'submit'));
    const control = field || dialog.querySelector('#room-nickname');
    control.focus({ preventScroll: true });
    if (field && typeof previousFocus.selectionStart === 'number') field.setSelectionRange(previousFocus.selectionStart, previousFocus.selectionEnd);
    dialog.scrollTop = dialogScroll;
    window.scrollTo(previousScroll.x, previousScroll.y);
    container.scrollTo(previousScroll.left, previousScroll.top);
  }
  else if (focus) { document.querySelector('#chapter-title').focus({ preventScroll: true }); window.scrollTo(0, 0); container.scrollTo(0, 0); }
  else {
    const movedToWaiting = !previousFocus?.inRoomDialog && !document.querySelector('dialog[open]:not(.solo-role-dialog)') && restoreFocus(previousFocus);
    window.scrollTo(previousScroll.x, previousScroll.y);
    container.scrollTo(previousScroll.left, previousScroll.top);
    if (movedToWaiting) revealInPane(container.querySelector('#discussion-waiting'));
    if (finishVisible) revealInPane(container.querySelector('.own-finish-status'), container.querySelector('[data-action="group-finish"]'));
  }
  if (hash === '#room' && readingWriting.enabled) readingWriting.mount(container, { redraw: () => { if (location.hash === '#room') render({ focus: false }); }, noteFor: id => isReadingActivity(room.snapshot) ? readingRoom.reader.notes.entry(readingRoom.reader.noteScope, id).note : null, skip: () => { if (isReadingActivity(room.snapshot)) readingRoom.act('next', {}, { skipWriting: true }); else if (room.snapshot?.stage === 'wrap' && room.snapshot.participation?.me !== 'excluded') room.command('done'); } });
  if (isPalaceExperience) tokkiExperience.mount(container, () => render());
  if (isDialogueClass) classroomDialogue.mount(container, () => render({ focus: false }));
  if (isCharacterExperience) characterExperience.mount(container, () => render());
  if (isPalaceExperience || isCharacterExperience) mountConversationStage(container, isPalaceExperience ? tokkiExperience : characterExperience);
  if (isPalaceExperience || isCharacterExperience) mountReflectionStage(container, isPalaceExperience ? tokkiExperience : characterExperience);
  if (isDialogueClass && classroomDialogue.readingSupportEnabled()) mountConversationStage(container, classroomDialogue);
  if (isReadingRoom || hash === '#reading-records') readingRoom.mount(container, (focus = true) => render({ focus }));
  if (hash === '#reading-preview') literaryReader.mount(container, (focus = true) => {
    const current = document.activeElement;
    const action = current?.dataset.reader;
    const question = current?.dataset.question;
    render({ focus });
    if (!focus && action) container.querySelector(`[data-reader="${CSS.escape(action)}"]${question ? `[data-question="${CSS.escape(question)}"]` : ''}`)?.focus({ preventScroll: true });
  });
  if (focus && hash === '#group' && !room.session && room.storageWarning) revealInPane(container.querySelector('.room-storage-warning'), null);
}

function renderPager(preferred, fallback) {
  render();
  const button = container.querySelector(`[data-action="${preferred}"]`);
  (button && !button.disabled ? button : container.querySelector(`[data-action="${fallback}"]`))?.focus();
}

document.querySelectorAll('[data-mode]').forEach(element => element.addEventListener('click', () => {
  pendingParent = null;
  go(element.dataset.mode === 'solo' ? '#solo' : '#group');
}));

container.addEventListener('toggle', event => {
  const details = event.target;
  if (!details.matches('details')) return;
  if (details.matches('.reading-examples')) {
    const body = details.querySelector('.reading-example-body');
    if (!body) return;
    const attempt = location.hash === '#room' ? roomAttempt() : active();
    const passage = literatureFor(attempt)?.passages.find(item => item.id === attempt?.reading?.passageId);
    body.innerHTML = details.open && episodeFor(attempt).readingSupport ? passage.examples.map(text => `<p>${escape(text)}</p>`).join('') : '';
  } else if (!details.open && details.matches('.reading-help, .help-expression')) {
    const examples = details.querySelector('.reading-examples');
    if (examples) { examples.open = false; examples.querySelector('.reading-example-body').replaceChildren(); }
  }
}, true);

container.addEventListener('change', event => {
  if (event.target.name === 'shared-role') { room.command('set-role', { role: event.target.value }); return; }
  if (event.target.name === 'discussion-choice') { selectDiscussion(event.target.value); const confirm = container.querySelector('[data-command="first"], [data-command="final"]'); if (confirm) confirm.disabled = room.busy || !room.connected || Boolean(room.pending) || room.snapshot?.paused; return; }
  if (event.target.name === 'comparison-stance') { const record = findAttempt(event.target.dataset.id); if (record) updateAttempt({ ...record, stance: event.target.value }); }
  if (event.target.name === 'interpretation') {
    const attempt = location.hash === '#room' ? roomAttempt() : active();
    const passage = currentPassage(attempt);
    const interpretation = passage?.interpretations[Number(event.target.value)];
    if (interpretation) {
      if (attempt.activityVersion) {
        const selectedStatus = container.querySelector(`[data-interpretation="${event.target.value}"]`);
        container.querySelectorAll('[data-interpretation]').forEach(status => { status.id = status === selectedStatus ? 'interpretation-save-status' : `interpretation-${status.dataset.interpretation}-save-status`; });
        container.querySelectorAll('[name="interpretation"]').forEach(input => { input.setAttribute('aria-describedby', input === event.target ? 'interpretation-save-status' : `interpretation-${input.value}-save-status`); });
        updateAttempt({ ...attempt, reading: { passageId: passage.id, interpretation } });
        const finish = container.querySelector('[data-action="group-finish"]');
        if (finish) { finish.setAttribute('data-room-command', ''); finish.disabled = room.busy || !room.connected || Boolean(room.pending); }
      } else { updateAttempt({ ...attempt, reading: { passageId: passage.id, interpretation } }); render({ focus: false }); }
    }
  }
  if (event.target.name === 'work' && getEpisode(event.target.value)) { selectedEpisodeId = event.target.value; chosenRole = getEpisode(selectedEpisodeId).roles[0].id; pendingParent = null; render({ focus: false }); }
  if (event.target.name === 'comparison-partner') {
    comparisonIndex = 0;
    history.replaceState(null, '', `#compare:${encodeURIComponent(event.target.dataset.current)}:${encodeURIComponent(event.target.value)}`);
    render({ focus: false });
  }
  if (event.target.name === 'room-choice') {
    roomChoice.value = event.target.value;
    const confirm = container.querySelector('[data-command="action"]');
    if (confirm) confirm.disabled = room.busy || !room.connected || Boolean(room.pending) || room.snapshot?.paused;
  }
  if (event.target.name === 'role') { playEffect('confirm'); chosenRole = event.target.value; render(); container.querySelector(`[name="role"][value="${chosenRole}"]`).focus(); document.querySelector('#role-announcement').textContent = `${roleById(chosenRole).name} 선택`; }
  if (event.target.name === 'choice') {
    selected = event.target.value;
    container.querySelector('[data-action="confirm"]').disabled = false;
  }
});

// The shelf puts 첫 화면 where 책 고르기 was, so a repeated tap must stay on the shelf.
container.addEventListener('click', event => {
  if (event.target.closest('.chapter-nav a[href="#"]') && performance.now() - bookBackAt < 600) event.preventDefault();
});
container.addEventListener('click', event => {
  if (event.target.matches('#solo-role-dialog')) {
    const box = event.target.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) event.target.querySelector(bookEntry === 'briefing' ? '[data-action="choose-role"]' : '[data-action="pick-book"]').click();
    return;
  }
  const target = event.target.closest('[data-action]');
  if (!target || target.disabled) return;
  const action = target.dataset.action;
  if (action === 'perspective-jump' && location.hash.startsWith(experienceComparisonRoute)) {
    const heading = container.querySelector(`#perspective-role-${target.dataset.column === '2' ? '2' : '1'}`);
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: 'start', behavior: 'instant' });
    return;
  }
  const attempt = active();
  if (action === 'open-book') {
    const id = target.dataset.book;
    if (!getEpisode(id) || !books.choose(id)) return;
    if (id !== selectedEpisodeId) { selectedEpisodeId = id; chosenRole = getEpisode(id).roles[0].id; pendingParent = null; }
    bookEntry = 'intro';
    render({ focus: false });
  }
  else if (action === 'show-role-situation') { bookEntry = 'briefing'; render(); }
  else if (action === 'choose-role') { bookEntry = 'roles'; render(); container.querySelector(`[name="role"][value="${chosenRole}"]`)?.focus({ preventScroll: true }); }
  else if (action === 'read-synopsis') { openSynopsis(episode.id, target); }
  else if (action === 'watch-tokki-recap') { bookEntry = 'recap'; render(); }
  else if (action === 'pick-book' || action === 'cancel-book') {
    if (action === 'pick-book') bookBackAt = performance.now();
    const work = books.selected;
    books.reset(); render({ focus: false });
    container.querySelector(`[data-book="${work}"]`)?.focus({ preventScroll: true });
  }
  else if (action === 'discussion-next' || action === 'discussion-prev') { turnDiscussion(action === 'discussion-next' ? 1 : -1); render(); }
  else if (action === 'discussion-review') { toggleDiscussionReview(); render(); }
  else if (action === 'retry-discussion-save') {
    const retryFocused = document.activeElement === target;
    discussionLog.retry();
    refreshDiscussionSaveStatus();
    if (retryFocused) (container.querySelector('[data-action="retry-discussion-save"]') || container.querySelector('#chapter-title'))?.focus({ preventScroll: true });
  }
  else if (action === 'hide-recovery') { room.recoveryCode = null; render({ focus: false }); }
  else if (action === 'entry-recover') setEntryMode('recover');
  else if (action === 'entry-host-recover') setEntryMode('host-recover');
  else if (action === 'copy-host-key') {
    const status = container.querySelector('[data-host-key-status]'), key = normalizeHostKey(room.session?.hostKey);
    if (key && status) {
      try { navigator.clipboard.writeText(key).then(() => { status.textContent = '열쇠를 복사했어요.'; }, () => { status.textContent = '열쇠를 직접 적어 두세요.'; }); }
      catch { status.textContent = '열쇠를 직접 적어 두세요.'; }
    }
  }
  else if (action === 'open-original') { readingStep = 1; render(); }
  else if (['interpret', 'rebind-reading', 'return-thought', 'reading-reason', 'thinking-passage', 'review-story'].includes(action)) {
    const current = location.hash === '#room' ? roomAttempt() : active();
    if (!episodeFor(current).readingSupport) { if (action === 'interpret') { readingStep = 2; render(); } return; }
    const literature = literatureFor(current), passage = currentPassage(current);
    if (action === 'thinking-passage') { reviewIndex = literature.passages.findIndex(item => !item.readingOnly); readingStep = 1; }
    else if (action === 'review-story') readingStep = 0;
    else if (action === 'reading-reason') readingStep = 3;
    else {
      if (action !== 'return-thought' && !passage.readingOnly && (action === 'rebind-reading' || !current.reading || !current.reflection.trim())) {
        updateAttempt({ ...current, reading: { passageId: passage.id, interpretation: '' } });
        if (location.hash === '#room') readingWriting.short(roomAttempt());
      }
      const saved = location.hash === '#room' ? roomAttempt() : active();
      reviewIndex = literature.passages.findIndex(item => item.id === saved.reading?.passageId);
      readingStep = 2;
    }
    readingEntry = current.id; render();
  }
  else if (action === 'retry-own-save') { save(); render({ focus: false }); }
  else if (action === 'previous-source' || action === 'next-source') { reviewIndex += action === 'next-source' ? 1 : -1; renderPager(action, action === 'next-source' ? 'previous-source' : 'next-source'); }
  else if (action === 'download-record') {
    const record = findAttempt(target.dataset.id);
    if (record && !unreadBranch(record)) { const url = URL.createObjectURL(new Blob([recordText(record)], { type: 'text/plain;charset=utf-8' })); const link = document.createElement('a'); link.href = url; link.download = `${episodeFor(record).title}-내기록.txt`; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
  }
  else if (action === 'cancel-retry') { pendingParent = null; go('#story'); }
  else if (action === 'comparison-thought') go(`#compare:${encodeURIComponent(target.dataset.id)}:${encodeURIComponent(target.dataset.previous)}:thought`);
  else if (action === 'reload') location.reload();
  else if (action === 'think') { showThought = !showThought; render(); if (showThought) document.querySelector(location.hash === '#room' ? '#room-reflection' : '#reflection').focus(); else container.querySelector('[data-action="think"]').focus(); }
  else if (action === 'class-code-change') { resetClassEntry(); history.replaceState(null, '', '#class'); render(); }
  else if (action === 'entry-create' || action === 'entry-join') setEntryMode(action === 'entry-create' ? 'create' : 'join');
  else if (action === 'room-work') {
    const id = target.dataset.work;
    const pending = room.pending;
    if (location.hash !== '#group' || entryMode !== 'create' || room.session || room.busy || !episodes.some(item => item.id === id) || (pending && (pending.entry !== 'create' || pending.body.episode !== id))) return;
    selectedEpisodeId = id;
    chosenRole = getEpisode(id).roles[0].id;
    pendingParent = null;
    roomDialogWork = id;
    render({ focus: false });
  }
  else if (action === 'close-room-dialog') closeRoomDialog();
  else if (action === 'return-room') { showThought = false; reviewIndex = 0; go('#room'); room.poll(); }
  else if (action === 'retry-room') {
    const generation = entryGeneration, mode = entryMode;
    room.retry().then(ok => finishRoomEntry(ok, generation, mode));
  }
  else if (action === 'forget-room') { room.forget(); go('#group'); }
  else if (action === 'leave-room') {
    if (room.busy) return;
    if (hostAway()) {
      if (confirm('이 기기에서만 방 연결을 해제해요. 내 기록과 자리는 남아요. 다시 들어오려면 진행자에게 복구코드를 받아요.')) { room.forget(); go('#group'); }
      return;
    }
    if (room.pending || (!room.snapshot && !room.unavailable)) return;
    if (!confirm(room.snapshot?.host && !room.snapshot.classroom ? '방을 끝낼까요?' : '방을 나갈까요?')) return;
    if (!room.snapshot || room.unavailable || room.snapshot.phase === 'closed' || room.snapshot.contentChanged) { room.forget(); go('#group'); return; }
    room.command('leave').then(ok => { if (ok) { room.forget(); go('#group'); } });
  }
  else if (action === 'room-command') {
    if (target.dataset.command === 'abort-round' && !confirm('이번 활동을 미완료로 남기고 대기실로 돌아갈까요?')) return;
    const fields = {};
    if (target.dataset.role) fields.role = target.dataset.role;
    if (target.dataset.ready) fields.ready = target.dataset.ready === 'true';
    if (target.dataset.player) fields.player = target.dataset.player;
    if (target.dataset.page) fields.page = Number(target.dataset.page);
    if (['first', 'final'].includes(target.dataset.command)) fields.action = discussionSelection();
    if (target.dataset.command === 'action') fields.action = roomChoice.value;
    room.command(target.dataset.command, fields);
  }
  else if (action === 'group-finish') {
    if (room.snapshot?.activityVersion) {
      if (readingWriting.enabled) { readingWriting.short(roomAttempt()); const context = readingWriting.context().id; readingWriting.submit().then(ok => { if (ok && readingWriting.context()?.id === context) room.command('done'); }); }
      else room.command('done');
      return;
    }
    const current = roomAttempt();
    const state = room.snapshot, me = state?.players.find(player => player.id === state.me);
    if (me?.done && current) { library.activeId = current.id; save(); go('#story'); return; }
    room.command('done').then(ok => {
      const latest = library.attempts.find(item => item.id === current?.id);
      if (ok && latest) { updateAttempt({ ...latest, stage: 'finish' }); library.activeId = latest.id; save(); if (state.host) render(); else go('#story'); }
    });
  }
  else if (action === 'compare-record') { comparisonIndex = 0; go(`#compare:${encodeURIComponent(target.dataset.id)}`); }
  else if (action === 'previous-comparison') { comparisonIndex--; renderPager('previous-comparison', 'next-comparison'); }
  else if (action === 'next-comparison') { comparisonIndex++; renderPager('next-comparison', 'previous-comparison'); }
  else if (action === 'previous-event') { reviewIndex--; renderPager('previous-event', 'next-event'); }
  else if (action === 'next-event') { reviewIndex++; renderPager('next-event', 'previous-event'); }
  else if (action === 'newer-record') { recordIndex--; renderPager('newer-record', 'older-record'); }
  else if (action === 'older-record') { recordIndex++; renderPager('older-record', 'newer-record'); }
  else if (action === 'perspective-reading') {
    const source = getEpisode(target.dataset.episode);
    const role = source?.roles.find(r=>r.id===target.dataset.role);
    if (role) openPerspectiveReading(source,role,target);
  }
  else if (['start-solo', 'start-scene'].includes(action) && books.claimStart()) {
    target.disabled = true;
    const role = chosenRole;
    const seat = ensembleWorks[selectedEpisodeId]?.roles.indexOf(roleById(role).name) ?? -1;
    if (action === 'start-solo' && !pendingParent && seat >= 0) {
      location.assign(`ensemble.html?solo=${encodeURIComponent(selectedEpisodeId)}&seat=${seat}`); return;
    }
    if (selectedEpisodeId === defaultEpisode.id && role === 'rabbit' && !pendingParent) {
      tokkiExperience.reset(); tokkiExperience.page = 'opening'; go('#tokki-experience');
    } else if (!pendingParent && characterWorkFor(selectedEpisodeId, role)) {
      characterExperience.configure(selectedEpisodeId, role); characterExperience.reset();
      if (isPrince(selectedEpisodeId, role)) {
        if (princeRecordSummary(safeLocalStorage())) { location.assign(princeThreeNights); return; }
        characterExperience.enter();
        if (!characterExperience.entry) { location.assign(princeThreeNights); return; }
      }
      go(characterLink(selectedEpisodeId, role));
    } else start('solo', role);
  }
  else if (action === 'lobby') { ready = false; go('#lobby'); }
  else if (action === 'ready') { ready = !ready; render(); document.querySelector('[data-action="ready"]').focus(); }
  else if (action === 'start-preview' && ready) start('preview', getEpisode(selectedEpisodeId).roles[0].id);
  else if (action === 'confirm' && selected && attempt?.stage === 'scene') { const next = submitAction(attempt, selected); if (next !== attempt) { updateAttempt(next); playEffect('confirm'); render(); } }
  else if (action === 'program' && attempt?.stage === 'scene') { updateAttempt(submitAction(attempt, programAction(attempt))); render(); }
  else if (action === 'next' && attempt) { updateAttempt(advance(attempt)); render(); }
  else if (action === 'finish' && attempt?.stage === 'compare') { updateAttempt({ ...attempt, stage: 'finish' }); render(); }
  else if (action === 'retry' && attempt) { selectedEpisodeId = (episodes.find(item => item.id === attempt.episode) || episodes.find(item => item.title === episodeFor(attempt).title) || defaultEpisode).id; chosenRole = getEpisode(selectedEpisodeId).roles.find(role => role.id !== attempt.role)?.id || getEpisode(selectedEpisodeId).roles[0].id; pendingParent = attempt.episode === selectedEpisodeId ? attempt.id : null; bookEntry = 'roles'; ready = false; go(attempt.mode === 'preview' ? '#lobby' : '#solo'); }
  else if (action === 'read-record') { reviewIndex = 0; go(`#record:${target.dataset.id}`); }
  else if (action === 'read-experience-record') go(experienceRecordRoute + target.dataset.id);
  else if (action === 'resume') go('#story');
  else if (action === 'home') go('#');
  else if (action === 'records') { recordIndex = 0; go('#records'); }
  else if (action === 'solo') { pendingParent = null; go('#solo'); }
});

container.addEventListener('click', event => {
  if (!location.hash.startsWith(characterRoute) || !characterExperience.entry || !isPrince(characterExperience.work?.episode, characterExperience.work?.role)) return;
  const target = event.target.closest('[data-record-action="start-new"]');
  if (!target || target.disabled) return;
  event.preventDefault(); event.stopImmediatePropagation();
  if (!experienceRecords.setActive('happy-prince-v1', null)) { render({ focus: false }); return; }
  location.assign(princeThreeNights+'?new=1');
}, true);

// N1 record controls on the read-only experience record page.
container.addEventListener('click', event => {
  if (!location.hash.startsWith(experienceRecordRoute)) return;
  const target = event.target.closest('[data-record-action]');
  if (!target || target.disabled) return;
  const record = experienceById(location.hash.slice(experienceRecordRoute.length));
  if (!record) return;
  const action = target.dataset.recordAction;
  if (action === 'download-text') downloadRecordText(record);
  else if (action === 'delete-ask') { experienceConfirm = true; experienceDeleteFailed = false; render({ focus: false }); container.querySelector('[data-record-action="delete-confirm"]')?.focus(); }
  else if (action === 'delete-cancel') { experienceConfirm = false; experienceDeleteFailed = false; render({ focus: false }); container.querySelector('[data-record-action="delete-ask"]')?.focus(); }
  else if (action === 'delete-confirm' && (experienceConfirm || experienceDeleteFailed)) {
    // Leave the page only after storage no longer holds the record.
    const removed = record.kind === 'classroom-dialogue' ? classroomDialogue.forget(record.id) : experienceRecords.remove([record.id]);
    experienceConfirm = false; experienceDeleteFailed = !removed;
    if (removed) { experienceDeleted = true; recordIndex = 0; go('#records'); }
    else { render({ focus: false }); container.querySelector('[data-record-delete-failed] [data-record-action="delete-confirm"]')?.focus(); }
  }
  else if (action === 'resume' && record.kind !== 'classroom-dialogue' && record.status === 'active' && experienceRestorable(record)) {
    experienceRecords.setActive(record.work, record.id);
    if (record.kind === 'tokki-experience') { tokkiExperience.reset(); tokkiExperience.resumeId = record.id; go('#tokki-experience'); }
    else { characterExperience.configure(record.work, record.role); characterExperience.reset(); characterExperience.resumeId = record.id; go(characterLink(record.work, record.role)); }
  }
});

container.addEventListener('keydown', event => {
  const dialog = container.querySelector('#room-create-dialog[open]');
  if (event.key !== 'Tab' || !dialog?.contains(event.target)) return;
  const controls = [...dialog.querySelectorAll('input, button')].filter(control => !control.disabled);
  const edge = event.shiftKey ? controls[0] : controls.at(-1);
  if (event.target === edge) {
    event.preventDefault();
    (event.shiftKey ? controls.at(-1) : controls[0])?.focus();
  }
});

container.addEventListener('cancel', event => {
  if (event.target.id === 'solo-role-dialog') {
    event.preventDefault();
    event.target.querySelector(bookEntry === 'briefing' ? '[data-action="choose-role"]' : '[data-action="pick-book"]').click();
    return;
  }
  if (event.target !== container.querySelector('#room-create-dialog')) return;
  event.preventDefault();
  closeRoomDialog();
}, true);
container.addEventListener('close', event => {
  if (!event.target.isConnected || event.target !== container.querySelector('#room-create-dialog') || event.target.open) return;
  closeRoomDialog();
}, true);

container.addEventListener('input', event => {
  if (['room-nickname', 'room-code', 'recovery-code', 'host-recovery-key'].includes(event.target.id)) entryDraft[event.target.name] = event.target.value;
  if (event.target.id === 'comparison-reflection') { const record = findAttempt(event.target.dataset.id); if (record) updateAttempt({ ...record, reflection: event.target.value }); }
  if (event.target.id === 'reflection' && active()) { updateAttempt({ ...active(), reflection: event.target.value }); refreshOwnSaveStatus(); }
  if (event.target.id === 'room-reflection' && roomAttempt()) { const attempt = { ...roomAttempt(), reflection: event.target.value }; updateAttempt(attempt); readingWriting.short(attempt, true); }
});
container.addEventListener('submit', async event => {
  if (event.target.id === 'experience-comparison-picker') {
    event.preventDefault();
    const partner = new FormData(event.target).get('partner');
    if (partner) {
      const picker = event.target.closest('.record-perspective-picker');
      if (picker) picker.open = false;
      go(experienceComparisonHref(event.target.dataset.current, String(partner)));
    }
    return;
  }
  if (event.target.id.startsWith('class-')) { event.preventDefault(); await handleClassSubmit(event.target, room, () => render({ focus: false }), () => go('#room')); return; }
  if (event.target.id !== 'room-entry') return;
  event.preventDefault();
  if (room.busy || room.pending || room.session || location.hash !== '#group' || (entryMode === 'create' && !roomDialogWork)) return;
  const generation = entryGeneration, mode = entryMode;
  const form = new FormData(event.target);
  entryDraft = { nickname: String(form.get('nickname') || ''), code: String(form.get('code') || ''), recoveryCode: String(form.get('recoveryCode') || ''), hostKey: String(form.get('hostKey') || '') };
  const entered = entryMode === 'host-recover' ? await room.recoverHost(entryDraft.code, entryDraft.hostKey) : entryMode === 'recover' ? await room.recover(entryDraft.code, entryDraft.recoveryCode) : await room.enter(entryMode, String(form.get('nickname') || ''), String(form.get('code') || ''), null, selectedEpisodeId);
  finishRoomEntry(entered, generation, mode);
});
document.querySelector('#private-memo').addEventListener('input', event => {
  const attempt = location.hash === '#room' ? roomAttempt() : active();
  if (attempt && ['#story', '#room'].includes(location.hash)) {
    const saved = updateAttempt({ ...attempt, memo: event.target.value });
    document.querySelector('#memo-status').textContent = attempt.activityVersion && discussionLog.preserve ? discussionLog.warning : saved ? '이 기기의 브라우저에 남겼어요. 공용 기기에서는 마친 뒤 확인하세요.' : '보관하지 못했어요. 새로고침 전에 메모를 따로 옮겨 주세요.';
  }
});
document.querySelector('.skip-link').addEventListener('click', event => {
  if (!container.hidden) {
    event.preventDefault();
    document.querySelector('#chapter-title').focus();
  }
});
document.querySelector('#tool-source').addEventListener('click', event => { const target = event.target.closest('[data-source-page]'); if (target && !target.disabled) { toolSourceIndex += Number(target.dataset.sourcePage); playEffect('page'); refreshSourceTool(); const next = document.querySelector(`#tool-source [data-source-page="${target.dataset.sourcePage}"]`); (next.disabled ? document.querySelector('#tool-source [data-source-page]:not(:disabled)') : next)?.focus(); } });
document.querySelectorAll('[data-tool-link]').forEach(link => link.addEventListener('click', () => document.querySelector('#tools-dialog').close()));
document.querySelectorAll('[data-tool-panel]').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('[data-tool-panel]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  document.querySelectorAll('#tools-dialog .tools-group').forEach(panel => { panel.hidden = panel.id !== `tools-${button.dataset.toolPanel}`; });
}));
window.addEventListener('hashchange', event => { if (new URL(event.oldURL).hash.startsWith(characterRoute) && new URL(event.oldURL).hash !== new URL(event.newURL).hash) characterExperience.reset(); if (new URL(event.oldURL).hash === '#tokki-experience' && new URL(event.newURL).hash !== '#tokki-experience') tokkiExperience.reset(); if (new URL(event.oldURL).hash === '#reading-preview' && new URL(event.newURL).hash !== '#reading-preview') literaryReader.resetSolo(); experienceConfirm = false; experienceDeleteFailed = false; entryGeneration++; roomDialogWork = null; books.reset(location.hash === '#solo' && Boolean(pendingParent)); if (location.hash !== '#solo' && location.hash !== '#lobby') pendingParent = null; readingEntry = ''; readingStep = 0; comparisonIndex = 0; if (location.hash === '#records') recordIndex = 0; render(); });
room.subscribe(function onRoomEvent(reason) {
  if (location.hash === '#room' && readingWriting.enabled && readingWriting.composing) {
    readingWriting.deferredRoomSnapshot ||= reason === 'snapshot';
    readingWriting.deferredRender = () => { const next = readingWriting.deferredRoomSnapshot ? 'snapshot' : reason; readingWriting.deferredRoomSnapshot = false; onRoomEvent(next); };
    return;
  }
  if (reason === 'snapshot' && room.snapshot?.round !== lastRoomRound) { lastRoomRound = room.snapshot.round; readingEntry = ''; readingStep = 0; reviewIndex = 0; showThought = false; }
  if (reason === 'snapshot') saveRoomRecords();
  if (reason === 'snapshot' && location.hash === '#story' && active()?.mode === 'group' && active()?.stage === 'finish') { render({ focus: false }); return; }
  if (location.hash === '#reading-records' && ['snapshot','status'].includes(reason)) { render({ focus: false }); return; }
  if (!['#room', '#group'].includes(location.hash) && !location.hash.startsWith('#class')) {
    if ((reason === 'snapshot' || reason === 'status') && (location.hash.startsWith('#record:') || location.hash.startsWith('#compare:')) && !document.querySelector('#comparison-reflection')) render({ focus: false });
    return;
  }
  if (isDialogueActivity(room.snapshot) && location.hash === '#room') {
    const s = room.snapshot;
    // Who takes part (roster edition) changes the screen too: a friend leaving, or this student being excluded.
    const key = JSON.stringify([s.phase, s.stage, s.paused, s.current?.dialogue?.revision, s.current?.first, s.current?.final, s.current?.acknowledged, s.participation?.me, s.participation?.readmittable, s.participation?.absent?.length]);
    const moved = classroomDialogue.renderKey !== key;
    const update = () => {
      // Pause and resume keep the private editor, so its focus, selection and caret come back.
      let previous = []; try { previous = JSON.parse(classroomDialogue.renderKey || '[]'); } catch {}
      const pauseOnly = moved && JSON.stringify(previous.filter((_, i) => i !== 2)) === JSON.stringify(JSON.parse(key).filter((_, i) => i !== 2));
      const editing = s.phase === 'playing' && document.activeElement?.matches('#character-authored, #character-reflection');
      classroomDialogue.renderKey = key;
      render({ focus: moved && !(pauseOnly && editing) && !document.querySelector('dialog[open]') });
    };
    if (classroomDialogue.composing) { classroomDialogue.deferredRender = update; return; }
    // A friend's progress or a connection change never rebuilds a field being typed in or a chosen meaning.
    if (!moved && (reason !== 'status' || document.activeElement?.matches('#character-authored, #character-reflection, [name="character-action"]'))) { classroomDialogue.refreshLocks(container); refreshRoomFeedback(); return; }
    update(); return;
  }
  if (isReadingActivity(room.snapshot) && location.hash === '#room') {
    const nextKey = JSON.stringify([room.snapshot.phase, room.snapshot.stage, room.snapshot.current?.reader?.position, room.snapshot.current?.reader?.anchor, room.snapshot.current?.reader?.comparison, room.snapshot.participation?.me, room.snapshot.participation?.readmittable, room.snapshot.participation?.absent?.length]);
    const moved = readingRoom.renderKey !== nextKey; readingRoom.renderKey = nextKey;
    if (reason === 'snapshot' && !moved && !room.snapshot.paused && document.activeElement.matches('[data-reading-note], [data-class-writing-field]')) return;
    if (!moved && readingWriting.enabled && document.activeElement.matches('[data-class-writing-field]')) return;
    render({ focus: moved && !document.querySelector('dialog[open]') }); return;
  }
  if (reason === 'busy') {
    pendingRoomFocus = captureFocus();
    container.querySelectorAll('[data-room-command]').forEach(button => {
      button.disabled = true;
      if (button.dataset.command === room.submitting || button.type === 'submit' || (room.submitting === 'done' && button.dataset.action === 'group-finish')) {
        const ownFinish = button.dataset.action === 'group-finish' && getEpisode(room.snapshot?.episode)?.readingSupport;
        if (ownFinish) { const status = container.querySelector('.own-finish-status'); if (status) status.textContent = '전하고 있어요'; }
        else button.textContent = '전하고 있어요';
      }
    });
    const nickname = container.querySelector('#room-create-dialog #room-nickname');
    if (nickname) nickname.readOnly = true;
    container.querySelectorAll('[name="room-choice"], [name="discussion-choice"], [name="shared-role"]').forEach(input => { input.disabled = true; });
    return;
  }
  if (document.activeElement.id === 'room-reflection' && (room.snapshot?.attempt?.stage === 'compare' || room.snapshot?.stage === 'wrap') && (!getEpisode(room.snapshot?.episode)?.readingSupport || (reason === 'snapshot' && lastRoomEditorContext === roomEditorContext() && !room.snapshot?.current?.acknowledged?.done))) return;
  const sceneChanged = location.hash === '#room' && lastRoomPageKey !== roomPageKey();
  if (reason === 'snapshot' && !sceneChanged && lastRoomEditorContext === roomEditorContext() && room.snapshot?.stage === 'wrap' && ['interpretation', 'comparison-stance'].includes(document.activeElement.name)) { refreshTools(); return; }
  render({ focus: sceneChanged && !document.querySelector('dialog[open]') });
  if (!room.busy) pendingRoomFocus = null;
});
render();
