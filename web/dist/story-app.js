import { roomReadingSupport, readFeedbackNote, sendFeedbackReply } from './student-feedback.js';
import { discussionReadLimit } from './discussion-ui.js';
import { recordText } from './literature.js';
import { createAttempt, validAttempt, episodeFor } from './story-engine.js';
import { applyPresentation } from './book-presentation.js';
import { ensembleWorks, isEnsemble } from './ensemble-content.js';
import { experienceComparisonRoute, experienceComparisonIds } from './experience-comparison.js';
import { openPerspectiveReading } from './react/perspective-panel.js';
import { prepareShelfArt } from './book-selection.js';
import { attemptStorageKey as storageKey } from './story-storage-keys.js';
import { attachRoomTurnNotice } from './turn-notice.js';
import { ClassReadingWriting } from './class-reading-writing.js';
import { ClassroomDialogue } from './classroom-dialogue.js';
import { isDialogueActivity, dialogueRecordCurrent } from './dialogue-activity.js';
import { mountArchiveStory, mountArchiveNotice, openSynopsis } from './react/archive-story.js';
import { mountBookWorkspace } from './react/book-workspace.js';
import { mountRecordWorkspace, recordsRoute, mountActivityTools } from './react/record-workspace.js';
import { mountRoomWorkspace, supportsRoom, mountClassTimer } from './react/room-workspace.js';
import { mountDeepReading } from './react/deep-reading.js';
import { mountClassDialogue } from './react/class-dialogue.js';
import { mountLegacyScene, supportsLegacyScene } from './react/legacy-scene.js';
import { TokkiExperience } from './tokki-experience.js';
import { sharedExperienceRecords, downloadRecordText, statusText, safeLocalStorage } from './experience-records.js';
const experienceRecords = sharedExperienceRecords();
const tokkiExperience = new TokkiExperience(experienceRecords);
import { characterRecordRestorable } from './character-script.js';
import { CharacterExperience } from './character-experience.js';
import { characterWorkFor } from './character-experience-data.js';
const characterExperience = new CharacterExperience(experienceRecords);
const experienceRecordRoute = '#experience-record:';
// A classroom record is never resumed; it only tells whether its script is the current one.
const experienceRestorable = record => record.kind === 'classroom-dialogue' ? dialogueRecordCurrent(record) : record.kind === 'tokki-experience' ? tokkiExperience.restorable(record) : characterRecordRestorable(record);
const characterRoute = '#character-experience:';
const characterTarget = hash => hash.slice(characterRoute.length).split('/');
import { princeRecordSummary } from './prince-three-nights/prince-records.js';
const characterLink = (id, role) => characterRoute + id + (characterWorkFor(id)?.role === role ? '' : '/' + role);
import { ReadingRoom } from './reading-room.js';
import { isReadingActivity } from './reading-activity.js';
import { LiteraryReader } from './literary-reader.js';
const literaryReader = new LiteraryReader();
import { createEntryStore, entryRoute, mountEntryWorkspace } from './react/entry-workspace.js';
import { DiscussionRecords } from './discussion-records.js';
import { personalRoomRecords } from './room-records.js';
import { comparisonCandidates, roleComparisonParent } from './attempt-comparison.js';
import { defaultEpisode, episodes, getEpisode } from './episode-registry.js';
let episode = defaultEpisode;
let selectedEpisodeId = defaultEpisode.id;
const roleById = (id, attempt) => (attempt ? episodeFor(attempt) : episode).roles.find(role => role.id === id);
import { roomClient as room } from './room-client.js';
attachRoomTurnNotice(room, getEpisode);
const readingWriting = new ClassReadingWriting(room);
// The teacher's stage timer, shown on every class activity screen (src/room/ClassTimer.tsx).
const classTimerHost = Object.assign(document.createElement('div'), { className: 'class-timer-host' });
document.body.append(classTimerHost);
mountClassTimer(classTimerHost, {
  deadline: () => (location.hash === '#room' && room.snapshot?.classroom && room.snapshot.timer?.deadline) || null,
  subscribe(listener) { const stop = room.subscribe(listener); window.addEventListener('hashchange', listener); return () => { stop(); window.removeEventListener('hashchange', listener); }; },
  now: () => Date.now() + room.clockOffset,
});
const readingRoom = new ReadingRoom(room, readingWriting);
const classroomDialogue = new ClassroomDialogue(room);
const experienceOwner = id => classroomDialogue.store.get(id) ? classroomDialogue.store : experienceRecords;
const experienceById = id => experienceOwner(id).get(id);
let bookWorkspace = null;
let legacyScene = null;
let recordWorkspace = null;
let roomWorkspace = null;
let dialogueWorkspace = null;
let deepWorkspace = null;
let activityTools = null;
let archiveWorkspace = null;
let fallbackWorkspace = null;
let bookBackAt = -Infinity;

const container = document.querySelector('#experience');
const landing = document.querySelector('.landing');
const notice = document.querySelector('#story-save-status');
const utilityNav = document.querySelector('.utility-nav');
let library = { version: 1, activeId: null, attempts: [] };
let storageBlocked = false;
let preserveOriginal = false;
let recoveryNotice = '';
let pendingParent = null;
let chosenRole = defaultEpisode.roles[0].id;
let entryWorkspace = null;
const entryStore = createEntryStore({
  read: () => room, hash: () => location.hash,
  navigate:go,
  selectWork(id) { selectedEpisodeId = id; chosenRole = getEpisode(id).roles[0].id; pendingParent = null; episode = getEpisode(id); applyPresentation(document.body, episode.presentation); applyPresentation(container, episode.presentation); },
  preview() { const value = getEpisode(selectedEpisodeId); return {title:value.title,subtitle:value.subtitle,roles:value.roles}; },
  startPreview() { start('preview',getEpisode(selectedEpisodeId).roles[0].id); },
  leave: leaveRoom, forget() { room.forget(); go('#group'); }, poll: () => room.poll(), hideRecovery() { room.recoveryCode = null; }, retry: () => room.retry(), request: path => room.request(path),
  enter: (...args) => room.enter(...args), recover: (...args) => room.recover(...args), recoverHost: (...args) => room.recoverHost(...args),
});
function disposeEntry() { entryWorkspace?.dispose(); entryWorkspace = null; }
function renderEntry() {
  if (location.hash === '#group') prepareShelfArt();
  disposeBooks(); disposeLegacyScene(); disposeRecords();
  container.classList.remove('preparation-page'); container.classList.toggle('group-entry-page', location.hash !== '#lobby'); container.classList.toggle('class-entry-page', location.hash.startsWith('#class'));
  if (!entryWorkspace) { utilityNav.remove(); notice.remove(); container.replaceChildren(); entryWorkspace = mountEntryWorkspace(container, { store:entryStore, utility:utilityNav, notice, offline:location.protocol==='file:' }); }
  else entryWorkspace.refresh();
  refreshTools();
}
function disposeDeepReading() { deepWorkspace?.dispose(); deepWorkspace=null; }
function renderDeepReading(mode) {
  disposeRoom();disposeDialogue();disposeBooks();disposeLegacyScene();disposeRecords();disposeEntry();
  container.classList.remove('preparation-page','group-entry-page','class-entry-page');
  const reader=mode==='solo'?literaryReader:readingRoom.reader;
  if(deepWorkspace&&(deepWorkspace.mode!==mode||deepWorkspace.reader!==reader))disposeDeepReading();
  if(!deepWorkspace){utilityNav.remove();notice.remove();container.replaceChildren();deepWorkspace=mountDeepReading(container,{mode,reader,owner:readingRoom,utility:utilityNav,notice});}else deepWorkspace.refresh();
  activityTools?.refresh();
}
function disposeDialogue() { dialogueWorkspace?.dispose(); dialogueWorkspace = null; }
function renderDialogue() {
  syncRoomContext(); disposeRoom(); disposeBooks(); disposeLegacyScene(); disposeRecords(); disposeEntry();
  container.classList.remove('preparation-page','group-entry-page','class-entry-page');
  if (!dialogueWorkspace) { utilityNav.remove(); notice.remove(); container.replaceChildren(); dialogueWorkspace = mountClassDialogue(container,{owner:classroomDialogue,utility:utilityNav,notice}); }
  else dialogueWorkspace.refresh();
  activityTools?.refresh();
}
function disposeRoom() { roomWorkspace?.dispose(); roomWorkspace = null; }
function syncRoomContext() {
  const current=getEpisode(room.snapshot?.episode);if(current){episode=current;if(document.body.dataset.bookTheme!==current.presentation)applyPresentation(document.body,current.presentation);if(container.dataset.bookTheme!==current.presentation)applyPresentation(container,current.presentation);}
  const values={bgmContext:'group',bgmWork:room.snapshot?.episode||'',bgmDiscussion:room.snapshot?String(['discuss','compare'].includes(room.snapshot.stage)):'unknown'};
  for(const [key,value] of Object.entries(values))if(document.body.dataset[key]!==value)document.body.dataset[key]=value;
}
function renderRooms() {
  syncRoomContext(); saveRoomRecords(); disposeBooks(); disposeLegacyScene(); disposeRecords(); disposeEntry();
  container.classList.remove('preparation-page','group-entry-page','class-entry-page');
  if (!roomWorkspace) {
    utilityNav.remove(); notice.remove(); container.replaceChildren();
    roomWorkspace = mountRoomWorkspace(container, { writer:readingWriting, utility:utilityNav, notice, bridge:{
      read() { const attempt=roomAttempt(); return {room,attempt,warning:room.snapshot?.activityVersion?discussionLog.warning||'':storageBlocked?'기록을 보관하지 못했어요. 새로고침 전에 글을 따로 옮겨 주세요.':'',canRetrySave:room.snapshot?.activityVersion?discussionLog.dirty&&!discussionLog.preserve:storageBlocked,canCompare:Boolean(attempt&&!unreadBranch(attempt)&&comparisonCandidates(attempt,peers(attempt)).length),compareLabel:attempt&&roleComparisonParent(attempt,peers(attempt))?'역할 전후 비교':'다른 시도와 비교'}; },
      readingSupport:(round,body)=>roomReadingSupport(room,round,body),navigate:go,command:(type,fields)=>room.command(type,fields),retry:()=>room.retry(),leave:leaveRoom,forget(){room.forget();go('#group');},reload:()=>location.reload(),hideRecovery(){room.recoveryCode=null;},confirm:message=>confirm(message),
      update(values){const attempt=roomAttempt();if(attempt)updateAttempt({...attempt,...values});},finish:finishRoom,syncShort(touched){readingWriting.short(roomAttempt(),touched);},storage:()=>safeLocalStorage(),refreshTools(){activityTools?.refresh();},retrySave(){if(room.snapshot?.activityVersion)discussionLog.retry();else save();},
    }});
  } else roomWorkspace.refresh();
  activityTools?.refresh();
}
function finishRoom() {
  if (room.snapshot?.activityVersion) {
    if (readingWriting.enabled) { readingWriting.short(roomAttempt()); const context=readingWriting.context().id;readingWriting.submit().then(ok=>{if(ok&&readingWriting.context()?.id===context)room.command('done');}); }
    else room.command('done');
    return;
  }
  const current=roomAttempt(),state=room.snapshot,me=state?.players.find(p=>p.id===state.me),route=location.hash;
  if(me?.done&&current){library.activeId=current.id;save();go('#story');return;}
  room.command('done').then(ok=>{const latest=library.attempts.find(item=>item.id===current?.id);if(ok&&latest){updateAttempt({...latest,stage:'finish'});library.activeId=latest.id;save();if(location.hash!==route)return;if(state.host)render();else go('#story');}});
}
function leaveRoom() {
  if (room.busy || (room.snapshot?.classroom && room.snapshot.phase === 'playing')) return;
  if (hostAway()) { if (confirm('이 기기에서만 방 연결을 해제해요. 내 기록과 자리는 남아요. 다시 들어오려면 진행자에게 복구코드를 받아요.')) { room.forget(); go('#group'); } return; }
  if (room.pending || (!room.snapshot && !room.unavailable)) return;
  if (!confirm(room.snapshot?.host && !room.snapshot.classroom ? '방을 끝낼까요?' : '방을 나갈까요?')) return;
  if (!room.snapshot || room.unavailable || room.snapshot.phase === 'closed' || room.snapshot.contentChanged) { room.forget(); go('#group'); return; }
  room.command('leave').then(ok => { if (ok) { room.forget(); go('#group'); } });
}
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
  activityTools?.refresh(); recordWorkspace?.refresh(); roomWorkspace?.refresh(); archiveWorkspace?.refresh();
}

function go(hash) {
  if (location.hash === hash) render();
  else location.hash = hash;
}

function start(mode, role) {
  const attempt = createAttempt(mode, role, pendingParent, selectedEpisodeId);
  pendingParent = null;
  library.attempts.push(attempt);
  library.activeId = attempt.id;
  save();
  go('#story');
}

function bookConfiguration() {
  const current = active(), parent = library.attempts.find(item => item.id === pendingParent && item.episode === selectedEpisodeId);
  return { work: selectedEpisodeId, role: chosenRole, parent: parent ? { id: parent.id, name: roleById(parent.role, parent).name } : null,
    resume: current ? { id: current.id, title: episodeFor(current).title, kind: current.stage === 'finish' ? 'record' : 'resume' } : null };
}
function disposeBooks() { bookWorkspace?.dispose(); bookWorkspace = null; }
function disposeLegacyScene() { legacyScene?.dispose(); legacyScene = null; }
function renderLegacyScene(owner) {
  disposeBooks();
  container.classList.remove('preparation-page', 'group-entry-page', 'class-entry-page');
  if (legacyScene?.owner !== owner) {
    disposeLegacyScene(); utilityNav.remove(); notice.remove(); container.replaceChildren();
    legacyScene = mountLegacyScene(container, { owner, utility: utilityNav, notice,
      onBoundary() { queueMicrotask(() => render()); },
      onSynopsis() { openSynopsis(episode.id); },
      onPerspective(work, role) { openPerspectiveReading(work, role); },
    });
  } else legacyScene.refresh();
  refreshTools();
}
function startBook(work, role, mode, replayOf) {
  selectedEpisodeId = work; chosenRole = role; episode = getEpisode(work);
  const seat = ensembleWorks[work]?.roles.indexOf(roleById(role).name) ?? -1;
  if ((mode === 'story' || mode === 'play') && !pendingParent && seat >= 0) {
    const target = `ensemble.html?solo=${encodeURIComponent(work)}&seat=${seat}`;
    location.assign(mode === 'play' ? target + '&opening=play' + (replayOf ? '&replay=' + encodeURIComponent(replayOf) : '') : target); return;
  }
  if (work === defaultEpisode.id && role === 'rabbit' && !pendingParent) {
    tokkiExperience.reset(); tokkiExperience.page = 'opening'; go('#tokki-experience');
  } else if (!pendingParent && characterWorkFor(work, role)) {
    characterExperience.configure(work, role); characterExperience.reset(); go(characterLink(work, role));
  } else start('solo', role);
}
function renderBooks() {
  prepareShelfArt();
  container.classList.add('preparation-page'); container.classList.remove('group-entry-page', 'class-entry-page');
  if (!bookWorkspace) {
    utilityNav.remove(); notice.remove(); container.replaceChildren();
    bookWorkspace = mountBookWorkspace(container, { config: bookConfiguration(), actions: {
      select(work, role) { selectedEpisodeId = work; chosenRole = role; },
      start: startBook,
      resume(kind, id) { if (kind === 'record') { go(`#record:${id}`); } else go('#story'); },
      cancelRetry() { pendingParent = null; go('#story'); },
    }, utility: utilityNav, notice });
    let previous = 'pick';
    const sync = () => {
      const state = bookWorkspace.store.getSnapshot();
      selectedEpisodeId = state.work.id; chosenRole = state.role.id; pendingParent = state.parent?.id || null; episode = getEpisode(state.work.id);
      if (previous !== 'pick' && state.phase.kind === 'pick') bookBackAt = performance.now();
      previous = state.phase.kind;
      applyPresentation(document.body, episode.presentation); applyPresentation(container, episode.presentation);
      document.body.dataset.bgmContext = 'solo'; document.body.dataset.bgmWork = state.phase.kind === 'pick' ? '' : state.work.id;
    };
    bookWorkspace.store.subscribe(sync); sync();
  } else bookWorkspace.configure(bookConfiguration());
  refreshTools();
}

function hostAway(state = room.snapshot) {
  return Boolean(state?.activityVersion && !state.contentChanged && state.phase === 'playing' && state.paused && !state.host && state.players.find(player => player.host)?.connected === false);
}

function roomAttempt(snapshot = room.snapshot) {
  if (isEnsemble(snapshot) || isDialogueActivity(snapshot)) return null;
  if (snapshot?.activityVersion) return discussionLog.find(`${snapshot.round}-${snapshot.me}`);
  return snapshot && library.attempts.find(item => item.id === `${snapshot.round}-${snapshot.me}`);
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

function recordsConfiguration() {
  const experiences = [...experienceRecords.list(), ...classroomDialogue.store.list()];
  const seat = room.session && room.snapshot;
  const inbox = seat?.teacherFeedback && seat.classroom ? {
    notice: seat.teacherFeedback, round: seat.round, participant: seat.me, title: ensembleWorks[seat.episode]?.title ?? '함께 읽은 작품',
    recordId: experiences.find(r => r.classroom?.round === seat.round && r.classroom?.participant === seat.me)?.id ?? null,
  } : null;
  return { inbox, experiences, attempts: allAttempts(), currentIds: experiences.filter(experienceRestorable).map(r=>r.id),
    blockedIds: allAttempts().filter(unreadBranch).map(r=>r.id), warning: [statusText(experienceRecords),statusText(classroomDialogue.store)].filter(Boolean).join(' '),
    discussionWarning: discussionLog.warning || '', canRetry: discussionLog.dirty && !discussionLog.preserve, prince: princeRecordSummary(safeLocalStorage()) };
}
function toolsConfiguration() {
  const viewingComparison = location.hash.startsWith('#compare:'), viewingRecord = location.hash.startsWith('#record:') || viewingComparison;
  let viewedId = location.hash.slice(8);
  if (viewingComparison) { try { viewedId = decodeURIComponent(location.hash.slice(9).split(':')[0]); } catch { viewedId = ''; } }
  const attempt = viewingRecord ? findAttempt(viewedId) : location.hash === '#room' ? roomAttempt() : active();
  const editable = Boolean(attempt && ['#story','#room'].includes(location.hash));
  const limit = unreadBranch(attempt) ? room.snapshot ? discussionReadLimit(room.snapshot) : 0 : Infinity;
  return { attempt: attempt || null, viewingRecord, editable, beforeFirst: location.hash === '#room' && room.snapshot?.activityVersion && room.snapshot.phase === 'playing' && !attempt,
    limit: limit === Infinity ? null : limit, warning: editable && attempt.activityVersion && (discussionLog.dirty || discussionLog.blocked || discussionLog.preserve) ? discussionLog.warning || '보관하지 못했어요. 새로고침 전에 메모를 따로 옮겨 주세요.' : '' };
}
function refreshTools() { activityTools?.refresh(); refreshDiscussionSaveStatus(); }
function disposeRecords() { recordWorkspace?.dispose(); recordWorkspace = null; }
function resumeExperienceRecord(id) {
  const record = experienceById(id);
  if (!record || record.kind === 'classroom-dialogue' || record.status !== 'active' || !experienceRestorable(record)) return;
  experienceRecords.setActive(record.work,record.id);
  if (record.kind === 'tokki-experience') { tokkiExperience.reset(); tokkiExperience.resumeId=record.id;go('#tokki-experience'); }
  else { characterExperience.configure(record.work,record.role);characterExperience.reset();characterExperience.resumeId=record.id;go(characterLink(record.work,record.role)); }
}
function downloadOldRecord(id) {
  const record=findAttempt(id);
  if (!record || unreadBranch(record)) return;
  const url=URL.createObjectURL(new Blob([recordText(record)],{type:'text/plain;charset=utf-8'})),link=document.createElement('a');link.href=url;link.download=`${episodeFor(record).title}-내기록.txt`;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function renderRecords() {
  disposeBooks();container.classList.remove('preparation-page','group-entry-page','class-entry-page');
  if (!recordWorkspace) {
    utilityNav.remove();notice.remove();container.replaceChildren();
    recordWorkspace=mountRecordWorkspace(container,{ hash:location.hash,utility:utilityNav,notice,bridge:{
      read:recordsConfiguration,readFeedback:round=>readFeedbackNote(room,round),sendFeedback:reply=>sendFeedbackReply(room,reply),navigate(hash,options){if(options?.replace){history.replaceState(null,'',hash);render({focus:false});}else go(hash);},resume:resumeExperienceRecord,
      remove(id){const record=experienceById(id);return Boolean(record && (record.kind==='classroom-dialogue'?classroomDialogue.forget(id):experienceRecords.remove([id])));},
      download(kind,id){if(kind==='attempt')downloadOldRecord(id);else{const record=experienceById(id);if(record)downloadRecordText(record);}},
      update(id,values){const record=findAttempt(id);return Boolean(record&&!unreadBranch(record)&&updateAttempt({...record,...values}));},
      retrySave(){discussionLog.retry();},
    }});
  } else recordWorkspace.refresh();
  refreshTools();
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

function disposeArchive() { archiveWorkspace?.dispose(); archiveWorkspace=null; }
function renderArchive() {
  disposeBooks(); container.classList.remove('preparation-page','group-entry-page','class-entry-page');
  if (!archiveWorkspace) {
    utilityNav.remove();notice.remove();container.replaceChildren();
    archiveWorkspace=mountArchiveStory(container,{utility:utilityNav,notice,bridge:{
      read() { const attempt=active(),state=room.snapshot;return {attempt,storageBlocked,warning:recoveryNotice,canCompare:Boolean(attempt&&!unreadBranch(attempt)&&comparisonCandidates(attempt,peers(attempt)).length),compareLabel:attempt&&roleComparisonParent(attempt,peers(attempt))?'역할 전후 비교':'다른 시도와 비교',newRound:Boolean(attempt?.mode==='group'&&room.session&&state&&state.phase!=='closed'&&`${state.round}-${state.me}`!==attempt.id)}; },
      update:updateAttempt,retrySave:save,navigate:go,
      returnRoom(){go('#room');room.poll();},
      retry(){const attempt=active();if(!attempt)return;selectedEpisodeId=(episodes.find(item=>item.id===attempt.episode)||episodes.find(item=>item.title===episodeFor(attempt).title)||defaultEpisode).id;chosenRole=getEpisode(selectedEpisodeId).roles.find(role=>role.id!==attempt.role)?.id||getEpisode(selectedEpisodeId).roles[0].id;pendingParent=attempt.episode===selectedEpisodeId?attempt.id:null;go(attempt.mode==='preview'?'#lobby':'#solo');},
    }});
  } else archiveWorkspace.refresh();
  refreshTools();
}
function render() {
  if(location.hash==='#room'&&!room.session)history.replaceState(history.state,'','#group');
  if(location.hash==='#room'&&room.session&&isEnsemble(room.snapshot)){entryStore.configure();disposeEntry();disposeRoom();location.replace('./ensemble.html');return;}
  discussionLog.retry();
  const wasStory = !container.hidden;
  const hash = location.hash;
  episode = viewEpisode();
  entryStore.configure();
  if (!entryRoute(hash)) disposeEntry();
  if (hash!=='#room'||!supportsRoom(room.snapshot)) disposeRoom();
  if (hash !== '#story') disposeArchive();
  fallbackWorkspace?.dispose(); fallbackWorkspace=null;
  if(hash!=='#room'||!isDialogueActivity(room.snapshot)) disposeDialogue();
  if(!['#reading-preview','#reading-records'].includes(hash)&&!(hash==='#room'&&isReadingActivity(room.snapshot)))disposeDeepReading();
  const isLanding = !hash || hash === '#play-modes';
  const isReadingRoom = hash === '#room' && isReadingActivity(room.snapshot);
  const isDialogueClass = hash === '#room' && isDialogueActivity(room.snapshot);
  const isPalaceExperience = hash === '#tokki-experience';
  const isCharacterExperience = hash.startsWith(characterRoute);
  if (!isCharacterExperience && location.search) {
    const url = new URL(location.href);
    if (url.searchParams.has('attempt') || (url.searchParams.has('from') && url.searchParams.has('turn'))) {
      url.searchParams.delete('attempt');
      url.searchParams.delete('from');
      url.searchParams.delete('turn');
      history.replaceState(history.state,'',url);
    }
  }
  if (isCharacterExperience) characterExperience.configure(...characterTarget(hash));
  if (isCharacterExperience && !characterExperience.entered) {
    const url = new URL(location.href), from = url.searchParams.get('from'), turn = url.searchParams.get('turn');
    characterExperience.resumeId = from || url.searchParams.get('attempt') || characterExperience.resumeId;
    characterExperience.enter();
    if (from && turn !== null && /^\d+$/.test(turn) && characterExperience.attempt?.id === from &&
        characterExperience.forkChoice(Number(turn))) {
      url.searchParams.delete('from'); url.searchParams.delete('turn');
      url.searchParams.set('attempt',characterExperience.attempt.id);
      history.replaceState(history.state,'',url);
    }
  }
  if (isPalaceExperience && !tokkiExperience.entered) tokkiExperience.enter();
  const isDialogueExperience = isPalaceExperience || isCharacterExperience || isDialogueClass;
  container.classList.toggle('tokki-experience', isDialogueExperience);
  container.classList.toggle('character-experience', isCharacterExperience || isDialogueClass);
  container.classList.remove('conversation-experience');
  const isLiteraryPreview = hash === '#reading-preview' || isReadingRoom || hash === '#reading-records';
  container.classList.toggle('literary-preview', isLiteraryPreview);
  landing.hidden = !isLanding;
  container.hidden = isLanding;
  document.body.classList.toggle('in-story', !isLanding);
  applyPresentation(document.body, episode.presentation);
  const musicContext = isLanding ? 'landing' : (hash.startsWith('#group:') || ['#group', '#room', '#lobby'].includes(hash)) ? 'group' : 'solo';
  document.body.dataset.bgmDiscussion = hash === '#room' && room.session && !room.snapshot ? 'unknown' : String(hash === '#room' && ['discuss', 'compare'].includes(room.snapshot?.stage));
  const musicWork = isLanding || (hash.startsWith('#group:') || ['#group', '#lobby', '#records', '#reading-records'].includes(hash)) || (hash === '#solo' && (!bookWorkspace || bookWorkspace.store.getSnapshot().phase.kind === 'pick')) || (hash === '#room' && !room.snapshot) ? '' : episode.id;
  if (document.body.dataset.bgmWork !== musicWork) document.body.dataset.bgmWork = musicWork;
  if (document.body.dataset.bgmContext !== musicContext) document.body.dataset.bgmContext = musicContext;
  document.querySelector('.skip-link').href = isLanding ? '#play-modes' : '#chapter-title';
  document.querySelector('.skip-link').textContent = isLanding ? '이야기 시작 메뉴로 이동' : '현재 이야기 본문으로 이동';
  if (isLanding) {
    disposeLegacyScene();
    disposeRecords();
    disposeBooks();
    delete document.body.dataset.bookTheme;
    document.body.insertBefore(notice, landing);
    document.body.insertBefore(utilityNav, document.querySelector('#settings-dialog'));
    document.querySelector('.mode-description').textContent = active() ? '이어 할 이야기와 새 이야기 보기' : '혼자 인물이 되어 보기';
    if (wasStory) document.querySelector('[data-mode="solo"]').focus({ preventScroll: true });
    refreshTools();
    return;
  }
  if (hash==='#reading-preview'||hash==='#reading-records'||(isReadingRoom&&location.protocol!=='file:')) { renderDeepReading(hash==='#reading-preview'?'solo':hash==='#reading-records'?'records':'class'); return; }
  if (entryRoute(hash)) { renderEntry(); return; }
  if(hash==='#room'&&location.protocol!=='file:'&&isDialogueActivity(room.snapshot)){renderDialogue();return;}
  if (hash==='#room'&&location.protocol!=='file:'&&supportsRoom(room.snapshot)) { renderRooms(); return; }
  if (recordsRoute(hash)) { disposeLegacyScene(); renderRecords(); return; }
  disposeRecords();
  const legacyOwner = isPalaceExperience ? tokkiExperience : isCharacterExperience ? characterExperience : null;
  if (supportsLegacyScene(legacyOwner)) { renderLegacyScene(legacyOwner); return; }
  disposeLegacyScene();
  if(hash==='#story'&&active()){renderArchive();return;}
  disposeArchive();
  if((location.protocol==='file:'&&hash==='#room')||isPalaceExperience||isCharacterExperience){
    disposeBooks();utilityNav.remove();notice.remove();container.replaceChildren();
    fallbackWorkspace=mountArchiveNotice(container,{utility:utilityNav,notice,offline:location.protocol==='file:'&&hash==='#room'});return;
  }
  renderBooks();
}

// The shelf puts the home link where book-back was. A repeated tap stays on the shelf.
container.addEventListener('click',event=>{if(event.target.closest('.chapter-nav a[href="#"]')&&performance.now()-bookBackAt<600)event.preventDefault();});
document.querySelector('.skip-link').addEventListener('click',event=>{if(!container.hidden){event.preventDefault();document.querySelector('#chapter-title')?.focus();}});
window.addEventListener('hashchange',event=>{disposeLegacyScene();disposeArchive();if(new URL(event.oldURL).hash.startsWith(characterRoute)&&new URL(event.oldURL).hash!==new URL(event.newURL).hash)characterExperience.reset();if(new URL(event.oldURL).hash==='#tokki-experience'&&new URL(event.oldURL).hash!==new URL(event.newURL).hash)tokkiExperience.reset();if(new URL(event.oldURL).hash==='#reading-preview'&&new URL(event.oldURL).hash!==new URL(event.newURL).hash)literaryReader.resetSolo();disposeBooks();if(location.hash!=='#solo'&&location.hash!=='#lobby')pendingParent=null;render();});
room.subscribe(function onRoomEvent(reason) {
  if (location.hash === '#room' && readingWriting.enabled && readingWriting.composing) {
    readingWriting.deferredRoomSnapshot ||= reason === 'snapshot';
    readingWriting.deferredRender = () => { const next = readingWriting.deferredRoomSnapshot ? 'snapshot' : reason; readingWriting.deferredRoomSnapshot = false; onRoomEvent(next); };
    return;
  }
  if (reason === 'snapshot') saveRoomRecords();
  if (recordsRoute(location.hash) && recordWorkspace && (reason === 'snapshot' || reason === 'forget')) recordWorkspace.refresh();
  if (reason === 'snapshot' && location.hash === '#story' && active()?.mode === 'group' && active()?.stage === 'finish') { render({ focus: false }); return; }
  if (location.hash === '#reading-records' && ['snapshot','status'].includes(reason)) { render({ focus: false }); return; }
  if (!['#room', '#group'].includes(location.hash) && !location.hash.startsWith('#group:') && !location.hash.startsWith('#class')) {
    if ((reason === 'snapshot' || reason === 'status') && (location.hash.startsWith('#record:') || location.hash.startsWith('#compare:')) && !document.querySelector('#comparison-reflection')) render({ focus: false });
    return;
  }
  if (entryRoute(location.hash)) { entryStore.configure(); return; }
  if (location.hash==='#room'&&(roomWorkspace||supportsRoom(room.snapshot))) { if(roomWorkspace&&supportsRoom(room.snapshot)) { syncRoomContext(); roomWorkspace.refresh(); activityTools?.refresh(); } else render({focus:false}); return; }
  if(isDialogueActivity(room.snapshot)&&location.hash==='#room'){if(dialogueWorkspace){syncRoomContext();dialogueWorkspace.refresh();activityTools?.refresh();}else render({focus:false});return;}
  if(isReadingActivity(room.snapshot)&&location.hash==='#room'){if(deepWorkspace)deepWorkspace.refresh();else render({focus:false});return;}
  render();
});
activityTools = mountActivityTools(document.querySelector('#tools-dialog'), { read: toolsConfiguration, writeMemo(value) {
  const attempt=location.hash==='#room'?roomAttempt():active();
  return Boolean(attempt && ['#story','#room'].includes(location.hash) && updateAttempt({...attempt,memo:value}));
} });
render();
