import { studentNotice } from './reading-coach.js';
import { isEnsemble } from '../dist/ensemble-content.js';
import { ensembleContentMatches, ensemblePublic, ensembleCommand, startEnsemble } from './ensemble-flow.js';
import { isDialogueActivity, dialogueDefinitionFor, acceptsDialogueProtocol, roomProtocol } from '../dist/dialogue-activity.js';
import { activeRoster, sharedRoster, markShared, everyActive, isActive, isExcluded, sees, participationView } from './class-roster.js';
import { startDialogue, publicDialogueRound, dialogueCommand, settleDialogue } from './dialogue-flow.js';
import { isReadingActivity } from '../dist/reading-activity.js';
import { readingDigestFor, readingPublic, startReading, advanceReading, readingAction, settleReading } from './reading-flow.js';
import { randomUUID, randomBytes, randomInt, createHash } from 'node:crypto';
import { RoomError, nickname, requestId } from './room-store.js';
import { episodes, getEpisode, roleFor } from '../dist/episode-registry.js';
import { activityVersion, groupSize, validateDiscussionEpisode, choiceScene, discussionPrelude, replayDiscussion } from '../dist/discussion-engine.js';
import { friendHostOptions } from './friend-host-recovery.js';
import { reflectionForm } from '../dist/reading-support.js';
const need = (value, message = '상황이 바뀌었어요. 현재 화면에서 다시 해 주세요.', status = 409) => { if (!value) throw new RoomError(status, message); };
const hash = value => createHash('sha256').update(value).digest('hex');
const fingerprint = value => hash(JSON.stringify(Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)))));
const digests = new Map();
export function digestFor(id) {
  const episode = getEpisode(id);
  if (!episode) return null;
  if (!digests.has(id)) digests.set(id, hash(JSON.stringify(episode)));
  return digests.get(id);
}
export const discussionContentMatches = room => isEnsemble(room) ? Boolean(room.classroom && ensembleContentMatches(room)) : isDialogueActivity(room) ? Boolean(room.classroom && dialogueDefinitionFor(room)?.digest === room.contentDigest) : isReadingActivity(room) ? room.episode === 'happy-prince-v1' && room.contentDigest === readingDigestFor(room.activityVersion) : room.activityVersion === activityVersion && Boolean(getEpisode(room.episode)) && room.contentDigest === digestFor(room.episode);
export function guardDiscussion(room) { need(discussionContentMatches(room), '작품 자료가 바뀌었어요. 진행자에게 알려 주세요.'); }
export const recoveryError = () => new RoomError(400, '방과 복구코드를 확인해 주세요.');
const seat = (name, key) => ({ id: randomUUID(), nickname: name, token: randomBytes(32).toString('hex'), joinKey: key, ready: false, left: false });
const fields = {
  'ensemble-action': ['action', 'ensembleRevision', 'speech', 'sourceScene', 'sourceMark', 'meaning', 'extra', 'lens', 'lensEvent', 'choiceEvent', 'reasonMode', 'quote'],
  'dialogue-action': ['action', 'dialogueRevision'],
  'reading-action': ['action', 'value', 'page', 'capacity', 'readingRevision'], 'reading-advance': [],
  'set-role': ['role'], ready: ['ready'], start: [], first: ['action'], 'discussion-done': [], 'open-final': [], final: ['action'], read: [],
  'compare-page': ['page'], 'compare-done': [], 'open-wrap': [], done: [], 'abort-round': [], 'next-round': [], pause: [], resume: [], leave: [], remove: ['player'], 'reclaim-seat': ['player'],
};
const common = ['protocol', 'activityVersion', 'instanceId', 'contentDigest', 'requestId', 'version', 'round', 'beat', 'configEpoch', 'type'];
function validateInput(input) {
  need(Object.hasOwn(fields, input.type) && Object.keys(input).every(key => [...common, ...fields[input.type]].includes(key)), '요청 형식을 확인해 주세요.', 400);
  requestId(input.requestId);
}
function livePlayers(room) { return room.players.filter(player => !player.left); }
function roundRecord(room, player) {
  const mine = room.submissions[player.id] || {};
  const result = { round: room.round, role: room.sharedRole, episode: room.episode, roster: room.roster.map(item => ({ id: item.id, nickname: item.nickname })), stage: room.stage,
    first: mine.first?.action || null, final: mine.final?.action || null, done: Boolean(room.acks.done[player.id]), aborted: Boolean(room.aborted), branchReached: Boolean(room.branchReached) };
  if (mine.final && room.branchReached) result.attempt = replayDiscussion(room.episode, room.sharedRole, mine.final.action);
  return result;
}
function publicRound(room, player) {
  const mine = roundRecord(room, player);
  const active = activeRoster(room);
  const counts = Object.fromEntries(['first', 'final'].map(kind => [kind, active.filter(item => room.submissions[item.id]?.[kind]).length]));
  const checks = Object.fromEntries(['discussed', 'read', 'compared', 'done'].map(kind => [kind, active.filter(item => room.acks[kind][item.id]).length]));
  const result = { ...mine, counts: { ...counts, ...checks }, acknowledged: Object.fromEntries(Object.keys(room.acks).map(kind => [kind, Boolean(room.acks[kind][player.id])])), page: room.comparePage };
  if (room.firstPublished && sees(room, 'first', player.id)) result.firstChoices = sharedRoster(room, 'first').map(item => ({ id: item.id, nickname: item.nickname, action: room.submissions[item.id]?.first?.action || null }));
  if (room.finalPublished && sees(room, 'final', player.id)) result.paths = sharedRoster(room, 'final').map(item => ({ id: item.id, nickname: item.nickname, first: room.submissions[item.id].first.action, final: room.submissions[item.id].final.action, attempt: replayDiscussion(room.episode, room.sharedRole, room.submissions[item.id].final.action) }));
  if (room.hostId === player.id) result.waiting = Object.fromEntries([...Object.keys(room.acks), 'first', 'final'].map(kind => [kind, active.filter(item => ['first', 'final'].includes(kind) ? !room.submissions[item.id]?.[kind] : !room.acks[kind][item.id]).map(item => item.nickname)]));
  return result;
}
// The teacher's stage timer, shown to students of a playing class group. Only the deadline is stored.
const classTimer = (store, room) => { const deadline = room.classroom && room.phase === 'playing' ? store.classrooms?.[room.classroom]?.deadline : null; return deadline ? { timer: { deadline } } : {}; };
function savedFeedback(store, room, playerId) {
  const lesson = room.writingVersion && store.classrooms[room.classroom];
  const note = lesson?.feedback?.[`${room.round}:${playerId}`];
  return !lesson?.writingDeleted && (note?.text || note?.responses?.length) ? note : null;
}
export function discussionView(store, room, player) {
  if (!discussionContentMatches(room)) return { activityVersion: room.activityVersion, protocol: roomProtocol(room), instanceId: room.instanceId, contentDigest: room.contentDigest, code: room.code, episode: room.episode, version: room.version, phase: room.phase, round: room.round, host: room.hostId === player.id, me: player.id, contentChanged: true, current: null, records: [], prelude: null, players: [] };
  const note = savedFeedback(store, room, player.id);
  return { activityVersion: room.activityVersion, protocol: roomProtocol(room), instanceId: room.instanceId, contentDigest: room.contentDigest, code: room.code, episode: room.episode, version: room.version,
    ...(room.hostRecovery ? { hostRecoveryVersion: room.hostRecovery.version } : {}),
    ...(room.writingVersion ? {writingVersion:room.writingVersion,retentionUntil:room.retentionUntil} : {}), ...(room.reflectionForm ? {reflectionForm:room.reflectionForm} : {}), ...(room.rosterVersion ? { rosterVersion: room.rosterVersion, participation: participationView(room, player) } : {}), classroom: room.classroom || null, group: room.group || null, phase: room.phase, stage: room.stage, round: room.round, beat: room.beat, configEpoch: room.configEpoch, sharedRole: room.sharedRole,
    paused: room.paused, pauseReason: room.pauseReason, host: room.hostId === player.id, me: player.id,
    ...classTimer(store, room),
    ...(room.classroom && room.writingVersion ? {readingNotice:studentNotice(store.classrooms[room.classroom],room,player.id)} : {}),
    ...(room.writingVersion ? {teacherFeedback: note ? {revision: note.revision, answered: !note.text || Boolean(note.responses?.some(r => r.feedbackRevision === note.revision))} : null} : {}),
    players: livePlayers(room).map(item => ({ id: item.id, nickname: item.nickname, ready: item.ready, connected: store.connected(item), host: item.id === room.hostId, role: isEnsemble(room) ? ensemblePublic(room, item)?.role || null : room.sharedRole, done: Boolean(room.acks.done[item.id]) })),
    current: isEnsemble(room) ? ensemblePublic(room, player) : isDialogueActivity(room) ? room.roster.length ? publicDialogueRound(room, player) : null : isReadingActivity(room) ? readingPublic(room, player) : room.roster.length ? publicRound(room, player) : null,
    records: isEnsemble(room) ? [] : isDialogueActivity(room) ? [] : isReadingActivity(room) ? [] : [...room.archivedRounds, ...(room.roster.length ? [room] : [])].filter(item => item.roster.some(member => member.id === player.id)).map(item => roundRecord(item, player)),
    prelude: isEnsemble(room) || isDialogueActivity(room) || isReadingActivity(room) ? null : discussionPrelude(room.episode, room.sharedRole),
  };
}
export function createDiscussion(store, input) {
  need(Object.keys(input).every(key => ['protocol', 'nickname', 'episode', 'requestId', 'hostRecoveryVersion', 'hostKey'].includes(key)), '요청 형식을 확인해 주세요.', 400);
  const hostRecovery = friendHostOptions(input);
  const key = requestId(input.requestId), name = nickname(input.nickname), episode = episodes.find(item => item.id === input.episode);
  const old = Object.values(store.rooms).find(room => room.createKey === key && store.clock() - room.createdAt < store.ttlMs);
  if (old?.activityVersion === activityVersion) guardDiscussion(old);
  need(validateDiscussionEpisode(episode), '이 활동으로 시작할 수 없는 판본이에요.', 400);
  if (old) {
    need(old.activityVersion === activityVersion, '같은 요청으로 다른 방을 만들 수 없어요.');
    guardDiscussion(old);
    need(old.episode === episode.id && old.players[0].nickname === name, '같은 요청으로 다른 방을 만들 수 없어요.', 400);
    need((old.hostRecovery?.keyHash || null) === (hostRecovery?.keyHash || null), '같은 요청으로 다른 방을 만들 수 없어요.', 400);
    need(!old.hostRecovery?.usedRequests.length, '이미 다른 기기에서 이어받은 방이에요. 진행자 복구 열쇠로 돌아와 주세요.');
    store.seen.set(old.players[0].id, store.clock()); return { token: old.players[0].token, snapshot: discussionView(store, old, old.players[0]) };
  }
  store.sweep();
  need(Object.keys(store.rooms).length < 100, '지금은 새 방을 만들 수 없어요.', 503);
  let code; do { code = String(randomInt(100000, 1000000)); } while (store.rooms[code] || store.classrooms[code]);
  const host = seat(name, key);
  const room = newDiscussion(store, { episode, code, key, host });
  if (hostRecovery) room.hostRecovery = hostRecovery;
  store.commit(room); store.seen.set(host.id, store.clock());
  return { token: host.token, snapshot: discussionView(store, room, host) };
}
export function newDiscussion(store, { episode, code, key, host = null }) {
  return { activityVersion, instanceId: randomUUID(), contentDigest: digestFor(episode.id), code, episode: episode.id, createKey: key, createdAt: store.clock(), hostId: host?.id || null,
    players: host ? [host] : [], phase: 'lobby', stage: 'lobby', sharedRole: episode.roles[0].id, configEpoch: 1, version: 1, round: randomUUID(), beat: 0,
    paused: false, pauseReason: '', submissions: {}, acks: { discussed: {}, read: {}, compared: {}, done: {} }, roster: [], archivedRounds: [], receipts: {}, recoveries: {},
    comparePage: 0, firstPublished: false, finalPublished: false, branchReached: false, aborted: false };
}
export function joinDiscussion(store, room, input) {
  guardDiscussion(room);
  if (input.recoveryCode !== undefined) {
    if (!acceptsDialogueProtocol(room, input.protocol) || !Object.keys(input).every(key => ['protocol', 'requestId', 'recoveryCode'].includes(key))) throw recoveryError();
    try { requestId(input.requestId); } catch { throw recoveryError(); }
    return reclaim(store, room, input);
  }
  need(acceptsDialogueProtocol(room, input.protocol), '화면을 새로고침한 뒤 다시 참가해 주세요.');
  need(Object.keys(input).every(key => ['protocol', 'nickname', 'requestId'].includes(key)), '요청 형식을 확인해 주세요.', 400);
  const key = requestId(input.requestId), name = nickname(input.nickname);
  let player = room.players.find(item => item.joinKey === key && !item.left);
  if (player) need(player.nickname === name);
  else {
    need(room.phase === 'lobby', '이미 시작한 방이에요. 진행자에게 복구코드를 받아 주세요.');
    need(livePlayers(room).length < groupSize, '네 명이 모두 모였어요.');
    player = seat(name, key); const next = structuredClone(room); next.players.push(player); if (!next.hostId) next.hostId = player.id; next.version++; store.commit(next); room = next;
  }
  store.seen.set(player.id, store.clock());
  return { token: player.token, snapshot: discussionView(store, room, player) };
}
function reclaim(store, room, input) {
  requestId(input.requestId);
  const now = store.clock();
  let attempts = store.recoveryAttempts.get(room.code);
  if (attempts && now - attempts.startedAt >= 60000) { store.recoveryAttempts.delete(room.code); attempts = undefined; }
  if (attempts?.failures >= 5) throw recoveryError();
  const failed = () => {
    store.recoveryAttempts.set(room.code, { startedAt: attempts?.startedAt ?? now, failures: (attempts?.failures ?? 0) + 1 });
    throw recoveryError();
  };
  if (typeof input.recoveryCode !== 'string' || input.recoveryCode.length > 32) return failed();
  const codeHash = hash(input.recoveryCode.trim()), signature = fingerprint(input);
  const previous = Object.values(room.recoveries).find(value => value.receipt?.requestId === input.requestId);
  if (previous && previous.receipt.signature !== signature) return failed();
  const found = Object.entries(room.recoveries).find(([, value]) => value.hash === codeHash);
  if (!found) return failed();
  const [id, value] = found, candidate = room.players.find(item => item.id === id);
  const closedFeedback = room.phase === 'closed' && value.forFeedback && savedFeedback(store, room, id);
  if ((room.phase !== 'playing' && !closedFeedback) || !room.roster.some(item => item.id === id) || !candidate || (!room.classroom && candidate.id === room.hostId) || candidate.left || value.expires <= now || value.round !== room.round || value.instanceId !== room.instanceId) return failed();
  if (value.receipt) {
    if (value.receipt.requestId !== input.requestId || value.receipt.signature !== signature || value.receipt.tokenHash !== hash(candidate.token)) return failed();
    store.seen.set(id, now);
    return { token: candidate.token, snapshot: discussionView(store, room, candidate) };
  }
  if (store.connected(candidate)) return failed();
  const next = structuredClone(room), player = next.players.find(item => item.id === id);
  next.retiredTokens = [...(next.retiredTokens || []), hash(player.token)];
  player.token = randomBytes(32).toString('hex'); player.joinKey = input.requestId;
  next.recoveries[id].receipt = { requestId: input.requestId, signature, tokenHash: hash(player.token) };
  next.version++;
  store.commit(next); store.seen.set(id, store.clock());
  return { token: player.token, snapshot: discussionView(store, next, player) };
}
// Old same-character activity: steps every participant finishes move on by themselves;
// discuss and compare wait for the facilitator, whose check counts active participants only.
function settleDiscussion(room) {
  if (room.phase !== 'playing') return;
  const move = value => { room.stage = value; room.beat++; if (value === 'compare') room.comparePage = getEpisode(room.episode).scenes.indexOf(choiceScene(room.episode, room.sharedRole)); };
  const chosen = kind => everyActive(room, item => room.submissions[item.id]?.[kind]);
  if (room.stage === 'first' && chosen('first')) { room.firstPublished = true; markShared(room, 'first'); move('discuss'); }
  else if (room.stage === 'final' && chosen('final')) { room.branchReached = true; move('branch'); }
  else if (room.stage === 'branch' && everyActive(room, item => room.acks.read[item.id])) { room.finalPublished = true; markShared(room, 'final'); move('compare'); }
}
export function settleRoom(room) { if (isDialogueActivity(room)) settleDialogue(room); else if (isReadingActivity(room)) settleReading(room); else settleDiscussion(room); }
// Round commands a student excluded from this activity can no longer send.
const roundCommands = ['first', 'final', 'discussion-done', 'dialogue-action', 'read', 'compare-done', 'done', 'reading-action', 'open-final', 'compare-page', 'open-wrap'];
export function discussionCommand(store, room, player, input, teacher = false, { participants = groupSize } = {}) {
  guardDiscussion(room);
  if (isDialogueActivity(room) && !teacher) need(!['set-role', 'start', 'pause', 'resume', 'abort-round', 'next-round', 'reading-advance', 'open-final', 'open-wrap', 'compare-page', 'remove', 'reclaim-seat'].includes(input.type), '선생님이 수업을 진행해요.', 403);
  validateInput(input);
  if (isEnsemble(room)) need(['ensemble-action','ready','start','pause','resume','leave','remove','reclaim-seat'].includes(input.type),'이 역할 분담 활동에서는 사용할 수 없어요.',400);
  else need(input.type !== 'ensemble-action','역할 분담 활동을 확인해 주세요.',400);
  if (!isDialogueActivity(room)) need(input.type !== 'dialogue-action', '이 방의 대화 활동을 확인해 주세요.', 400);
  if (isReadingActivity(room)) need(['ready', 'start', 'pause', 'resume', 'leave', 'remove', 'reclaim-seat', 'reading-action', 'reading-advance'].includes(input.type), '이 읽기 활동에서는 사용할 수 없어요.', 400);
  else need(!input.type.startsWith('reading-'), '이 방의 읽기 활동을 확인해 주세요.', 400);
  if (room.classroom && !teacher) need(!['set-role', 'start', 'pause', 'resume', 'abort-round', 'next-round', 'reading-advance', ...(isEnsemble(room) ? ['remove','reclaim-seat'] : [])].includes(input.type), '선생님이 수업을 진행해요.', 403);
  need(acceptsDialogueProtocol(room, input.protocol) && input.activityVersion === room.activityVersion && input.instanceId === room.instanceId && input.contentDigest === room.contentDigest, '화면과 작품 판본을 새로고침해 주세요.');
  const key = `${player.id}:${input.requestId}`, stamp = fingerprint(input);
  if (room.receipts[key]) { need(room.receipts[key] === stamp, '이미 쓴 요청이에요.', 400); return discussionView(store, room, player); }
  const recoverFeedback = room.phase === 'closed' && teacher && input.type === 'reclaim-seat' && savedFeedback(store, room, input.player);
  need(room.phase !== 'closed' || recoverFeedback, '끝난 방이에요.');
  need(input.round === room.round);
  if (room.phase === 'lobby') need(input.configEpoch === room.configEpoch);
  else need(input.beat === room.beat);
  const next = structuredClone(room), me = next.players.find(item => item.id === player.id);
  const host = () => need(teacher || me.id === next.hostId, '진행자만 할 수 있어요.', 403);
  const lobby = () => need(next.phase === 'lobby', '대기실에서만 바꿀 수 있어요.');
  const stage = value => need(next.phase === 'playing' && next.stage === value && !next.paused, next.paused ? '잠시 멈췄어요.' : undefined);
  const all = kind => everyActive(next, item => next.acks[kind][item.id]);
  const move = value => { next.stage = value; next.beat++; if (value === 'compare') next.comparePage = getEpisode(next.episode).scenes.indexOf(choiceScene(next.episode, next.sharedRole)); };
  if (!teacher && next.phase === 'playing' && roundCommands.includes(input.type)) need(!isExcluded(next, me.id), '이번 활동에서 빠졌어요. 선생님에게 알려 주세요.');
  if (input.type === 'done' && next.reflectionForm === reflectionForm && !next.acks.done[me.id]) {
    const submitted = store.classrooms[next.classroom]?.writings?.[`${next.round}:${me.id}`];
    need(submitted?.reflections.some(r => Number.isInteger(r.mark?.page) && r.meaning && r.text.trim()),
      '원작에서 짚은 말과 두 글을 제출한 뒤 마칠 수 있어요.');
  }
  let recoveryCode;
  if (!isDialogueActivity(next) || !dialogueCommand(next, me, input, store.clock())) switch (input.type) {
    case 'ensemble-action': ensembleCommand(next, me, input); break;
    case 'reading-action': need(input.readingRevision === next.readers?.[me.id]?.revision); readingAction(next, me, input); next.readers[me.id].revision++; break;
    case 'reading-advance': need(teacher, '선생님이 다음 장을 열어요.', 403); advanceReading(next); break;
    case 'set-role': host(); lobby(); need(roleFor(next.episode, input.role), '인물을 골라 주세요.', 400); next.sharedRole = input.role; next.configEpoch++; next.players.forEach(item => { item.ready = false; }); break;
    case 'ready': lobby(); need(typeof input.ready === 'boolean', '준비를 확인해 주세요.', 400); me.ready = input.ready; break;
    case 'start': host(); lobby(); need(validateDiscussionEpisode(getEpisode(next.episode))); need(livePlayers(next).length === (next.rosterVersion && teacher ? participants : groupSize) && livePlayers(next).every(item => item.ready && store.connected(item)), '네 명 모두 준비하면 시작해요.'); next.roster = livePlayers(next).map(item => ({ id: item.id, nickname: item.nickname })); next.phase = 'playing';
      if (next.rosterVersion) { next.startedWith = { count: next.roster.length, decision: next.roster.length === groupSize ? 'full' : 'teacher-three', at: store.clock() }; next.excluded = {}; } if (isEnsemble(next)) startEnsemble(next); else if (isReadingActivity(next)) startReading(next); else { if (isDialogueActivity(next)) startDialogue(next); move('first'); } break;
    case 'first':
    case 'final': {
      stage(input.type); need(isActive(next, me.id));
      need(choiceScene(next.episode, next.sharedRole).choices.some(choice => choice.id === input.action), '지금 고를 수 없는 행동이에요.', 400);
      next.submissions[me.id] ||= {};
      const previous = next.submissions[me.id][input.type];
      if (previous) need(previous.action === input.action, '이미 확정한 선택이에요.');
      else next.submissions[me.id][input.type] = { action: input.action, requestId: input.requestId, acceptedAt: store.clock() };
      settleDiscussion(next);
      break;
    }
    case 'discussion-done': stage('discuss'); next.acks.discussed[me.id] = true; break;
    case 'open-final': host(); stage('discuss'); need(all('discussed'), '모두 이야기를 마치면 다시 골라요.'); move('final'); break;
    case 'read': stage('branch'); next.acks.read[me.id] = true; settleDiscussion(next); break;
    case 'compare-page': host(); stage('compare'); need(Number.isInteger(input.page) && input.page >= getEpisode(next.episode).scenes.indexOf(choiceScene(next.episode, next.sharedRole)) && input.page < getEpisode(next.episode).scenes.length, '쪽을 확인해 주세요.', 400); next.comparePage = input.page; break;
    case 'compare-done': stage('compare'); next.acks.compared[me.id] = true; break;
    case 'open-wrap': host(); stage('compare'); need(all('compared'), '모두 비교를 마치면 정리해요.'); move('wrap'); break;
    case 'done': stage('wrap'); next.acks.done[me.id] = true; break;
    case 'pause': host(); need(next.phase === 'playing'); next.paused = true; next.pauseReason = 'manual'; break;
    case 'resume': host(); need(next.phase === 'playing' && next.paused); next.paused = false; next.pauseReason = ''; break;
    case 'abort-round': host(); need(next.phase === 'playing'); next.aborted = true; archive(next); break;
    case 'next-round': host(); stage('wrap'); need(all('done'), '모두 마무리하면 다시 시작해요.'); archive(next); break;
    case 'leave':
      if (me.id === next.hostId && !next.classroom) { if (next.phase === 'playing') next.aborted = true; next.phase = 'closed'; next.paused = true; next.recoveries = {}; }
      else { need(next.phase === 'lobby', '진행 중에는 진행자에게 중단을 부탁해 주세요.'); me.left = true; me.ready = false; if (me.id === next.hostId) next.hostId = livePlayers(next)[0]?.id || null; }
      break;
    case 'remove': { host(); lobby(); const other = next.players.find(item => item.id === input.player && !item.left); need(other && (teacher || other.id !== next.hostId) && !store.connected(other), '연결이 끊긴 친구만 자리를 비울 수 있어요.'); other.left = true; break; }
    case 'reclaim-seat': {
      host(); need((next.phase === 'playing' || recoverFeedback) && next.roster.some(item => item.id === input.player)); const other = next.players.find(item => item.id === input.player && !item.left); need(other && (teacher || other.id !== next.hostId) && !store.connected(other), '연결이 끊긴 친구에게만 복구코드를 줄 수 있어요.');
      do { recoveryCode = String(randomInt(100000, 1000000)); } while (Object.values(store.rooms).some(item => Object.values(item.recoveries || {}).some(value => value.expires > store.clock() && value.hash === hash(recoveryCode)))); next.recoveries[other.id] = { hash: hash(recoveryCode), round: next.round, instanceId: next.instanceId, expires: store.clock() + 5 * 60 * 1000, ...(recoverFeedback ? {forFeedback: true} : {}) }; break;
    }
  }
  next.version++; next.receipts[key] = stamp;
  const keys = Object.keys(next.receipts); if (!isEnsemble(next) && keys.length > 512) delete next.receipts[keys[0]];
  store.commit(next);
  const view = discussionView(store, next, me);
  if (recoveryCode) { store.recoveryAttempts.delete(room.code); view.recoveryCode = recoveryCode; }
  return view;
}
function archive(room) {
  room.recoveries = {};
  room.archivedRounds.push({ round: room.round, episode: room.episode, sharedRole: room.sharedRole, roster: room.roster, submissions: room.submissions, acks: room.acks,
    stage: room.stage, branchReached: room.branchReached, aborted: room.aborted, firstPublished: room.firstPublished, finalPublished: room.finalPublished,
    ...(room.rosterVersion ? { excluded: room.excluded || {}, shared: room.shared || {}, startedWith: room.startedWith || null } : {}) });
  // Who took part belongs to the round that ended; the next round starts from its own lobby.
  if (room.rosterVersion) { room.excluded = {}; delete room.shared; delete room.startedWith; }
  room.round = randomUUID(); room.phase = 'lobby'; room.stage = 'lobby'; room.beat = 0; room.configEpoch++; room.roster = []; room.submissions = {};
  room.acks = { discussed: {}, read: {}, compared: {}, done: {} }; room.firstPublished = false; room.finalPublished = false; room.branchReached = false; room.aborted = false; room.comparePage = 0;
  room.paused = false; room.pauseReason = ''; room.players.forEach(item => { item.ready = false; });
}
