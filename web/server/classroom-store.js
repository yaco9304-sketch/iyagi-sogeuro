import { liveReading,sharedStages } from './reading-coach.js';
import { emperorProposalPilot } from '../dist/ensemble-picture-editions.js';
import { isEnsemble, ensembleFor, ensembleWritingVersion, supportsEnsembleEvidence, ensembleReflectionForm as reflectionForm } from '../dist/ensemble-content.js';
import { ensembleDigest, ensembleTeacherProgress } from './ensemble-flow.js';
import { classDiscoveries } from './class-discoveries.js';
import { classInsight } from './class-insights.js';
import { readingWritingVersion } from '../dist/class-writing-policy.js';
import { readingWritingDefinition } from './class-reading-writing.js';
import { writingVersion, writingRetentionMs, expiresAt } from './class-writing-store.js';
import { isDialogueActivity, dialogueDefinitionFor, acceptsDialogueProtocol, rosterVersion, roomProtocol } from '../dist/dialogue-activity.js';
import { activeRoster, isExcluded, everyActive, minParticipants, readmittable } from './class-roster.js';
import { dialogueCounts, dialogueWaiting } from './dialogue-flow.js';
import { readingActivity, isReadingActivity } from '../dist/reading-activity.js';
import { readingDigest, canAdvanceReading } from './reading-flow.js';
import { randomUUID, randomBytes, randomInt, createHash } from 'node:crypto';
import { RoomError, requestId, nickname } from './room-store.js';
import { episodes, roleFor } from '../dist/episode-registry.js';
import { groupSize } from '../dist/discussion-engine.js';
import { newDiscussion, joinDiscussion, discussionCommand, guardDiscussion, settleRoom } from './discussion-store.js';
import { teacherTestEnabled, addTestSeats, testSeats } from './teacher-test.js';
import { opsCommand, opsCommands, classOpsView, groupOpsView, joinGroup, groupOpen, pauseSkip } from './class-ops.js';
import { validTeacherKey, teacherKeyHash, normalizeTeacherKey, keyMatches, checkThrottle, noteFailure, clearFailures, retiredTeacherToken, tokenHash } from './teacher-recovery.js';

const need = (condition, message, status = 409) => { if (!condition) throw new RoomError(status, message); };
const stamp = input => createHash('sha256').update(JSON.stringify(Object.fromEntries(Object.entries(input).sort(([a], [b]) => a.localeCompare(b))))).digest('hex');
const fields = (input, allowed) => need(Object.keys(input).every(key => allowed.includes(key)), '요청 형식을 확인해 주세요.', 400);
function classroom(store, code) {
  const value = store.classrooms[code];
  need(value && store.clock() < expiresAt(value, store.ttlMs), '수업 코드를 확인해 주세요.', 404);
  return value;
}
function authorize(value, token) {
  if (token && value.token === token) return;
  need(!retiredTeacherToken(value, token), '다른 화면에서 이 수업을 이어받았어요. 이 화면은 닫아도 돼요.', 401);
  need(false, value.teacherKeyHash ? '교사 화면을 연 탭으로 돌아가거나, 교사 복구 열쇠로 수업을 이어받아 주세요.' : '교사 화면을 연 탭으로 돌아가 주세요.', 401);
}
const live = room => room.players.filter(p => !p.left);
const allReady = (store, room) => live(room).every(p => p.ready && store.connected(p));
const ready = (store, room) => room.phase === 'lobby' && live(room).length === groupSize && allReady(store, room);
// Roster edition only: a teacher may start a group of exactly three who are all ready and connected.
const readyThree = (store, room) => Boolean(room.rosterVersion) && room.phase === 'lobby' && live(room).length === minParticipants && allReady(store, room);
// What the teacher card shows about who takes part. Names and steps only, never choices.
function rosterSummary(store, room) {
  if (!room.rosterVersion) return {};
  const started = room.roster.length > 0, active = started ? activeRoster(room) : [];
  return { rosterVersion: room.rosterVersion, canStartThree: readyThree(store, room), minimum: minParticipants,
    participation: started ? { count: active.length, total: room.roster.length, startedWith: room.startedWith || null,
      excluded: room.roster.filter(p => isExcluded(room, p.id)).map(p => ({ id: p.id, nickname: p.nickname, stage: room.excluded[p.id].stage, readmittable: readmittable(room, p.id), connected: store.connected(room.players.find(x => x.id === p.id)) })),
      canExclude: room.phase === 'playing' && active.length > minParticipants } : null };
}
const childRooms = (store, value) => value.groups.map(code => store.room(code));
const availableCode = (store, reserved = []) => {
  let code; do { code = String(randomInt(100000, 1000000)); } while (store.rooms[code] || store.classrooms[code] || reserved.includes(code));
  return code;
};
// Child commands and the class receipt commit together, including on disk failure.
function transaction(store, update) {
  const draft = Object.create(store);
  draft.rooms = structuredClone(store.rooms); draft.classrooms = structuredClone(store.classrooms);
  draft.seen = new Map(store.seen); draft.recoveryAttempts = new Map(store.recoveryAttempts);
  draft.persist = () => {};
  const result = update(draft);
  store.commitClassrooms(draft.rooms, draft.classrooms);
  store.seen = draft.seen; store.recoveryAttempts = draft.recoveryAttempts;
  return result;
}
export function classroomInfo(store, code) {
  const value = classroom(store, code);
  need(!value.closed, '끝난 수업이에요. 선생님에게 알려 주세요.');
  return { ...(value.writingVersion ? {writingVersion:value.writingVersion,retentionUntil:value.retentionUntil} : {}), ...(value.rosterVersion ? { rosterVersion: value.rosterVersion } : {}), code, episode: value.episode, role: value.role, ...(value.activityVersion ? { activityVersion: value.activityVersion } : {}), ...(value.assignments ? { assigned: true } : {}), groups: childRooms(store, value).map(room => ({ number: room.group, count: live(room).length, open: groupOpen(store, value, room) })) };
}
function readingWaiting(room) {
  if (room.phase !== 'playing') return [];
  if (room.stage === 'reading') return activeRoster(room).filter(player => !room.readers?.[player.id]?.choices.initial).map(player => player.nickname);
  const acknowledgment = { discuss: 'discussed', final: 'read', compare: 'compared', original: 'done' }[room.stage];
  return acknowledgment ? activeRoster(room).filter(player => !room.acks[acknowledgment][player.id]).map(player => player.nickname) : [];
}
export function classroomView(store, value) {
  const rooms = childRooms(store, value);
  const discoveries = classDiscoveries(value, rooms);
  const writingCounts = new Map();
  for (const { group, participant } of Object.values(value.writings ?? {})) {
    if (!writingCounts.has(group)) writingCounts.set(group, new Set());
    writingCounts.get(group).add(participant);
  }
  return { ...(discoveries ? {discoveries} : {}), ...(value.reflectionForm ? { reflectionForm: value.reflectionForm } : {}), ...(value.writingVersion ? {writingVersion:value.writingVersion,retentionUntil:value.retentionUntil,writingDeleted:Boolean(value.writingDeleted)} : {}), ...(value.rosterVersion ? { rosterVersion: value.rosterVersion } : {}), code: value.code, episode: value.episode, role: value.role, ...(value.activityVersion ? { activityVersion: value.activityVersion } : {}), closed: value.closed, version: value.version,
    ...(teacherTestEnabled() ? { test: { enabled: true, seats: testSeats(rooms) } } : {}),
    ...classOpsView(value),
    groups: rooms.map(room => ({ number: room.group, phase: room.phase, stage: room.stage, paused: room.paused, pauseReason: room.pauseReason, ...(isEnsemble(room) ? {ensemble:ensembleTeacherProgress(room), liveReading:liveReading(value,room)} : sharedStages(value) ? {liveReading:liveReading(value,room),readingStages:sharedStages(value)} : {}), insight: classInsight(room, value), canStart: ready(store, room), ...rosterSummary(store, room), ...(isReadingActivity(room) ? { canAdvance: canAdvanceReading(room), initialCount: room.readers ? activeRoster(room).filter(p => room.readers[p.id]?.choices.initial).length : 0 } : {}),
      players: live(room).map(p => ({ id: p.id, nickname: p.nickname, ready: p.ready, connected: store.connected(p), facilitator: p.id === room.hostId, ...(p.test ? { test: true } : {}), ...(room.rosterVersion && isExcluded(room, p.id) ? { excluded: true } : {}) })),
      ...(isDialogueActivity(room) ? { waiting: dialogueWaiting(room) } : isReadingActivity(room) ? { waiting: readingWaiting(room) } : {}),
      ...(value.writingVersion && !isEnsemble(room) ? { writingSubmitted: writingCounts.get(room.group)?.size ?? 0 } : {}),
      ...groupOpsView(room),
      counts: isDialogueActivity(room) ? dialogueCounts(room) : Object.fromEntries(['discussed', 'read', 'compared', 'done'].map(key => [key, (room.roster.length ? activeRoster(room) : []).filter(p => room.acks[key][p.id]).length])) })) };
}
export function getClassroom(store, code, token) { const value = classroom(store, code); authorize(value, token); store.sweep(); return classroomView(store, classroom(store, code)); }
export function createClassroom(store, input, { allowEmperorPilot = false } = {}) {
  // Only the local synthetic classroom passes this option. HTTP requests cannot enable it.
  need(input?.activityVersion !== emperorProposalPilot || allowEmperorPilot, '이 판본은 로컬 파일럿 수업에서만 열 수 있어요.', 400);
  fields(input, ['episode', 'role', 'groups', 'requestId', 'activityVersion', 'teacherKey', 'writingVersion', 'rosterVersion', 'reflectionForm']); requestId(input.requestId);
  need(input.reflectionForm === undefined || (input.reflectionForm === reflectionForm && ((isEnsemble(input) && supportsEnsembleEvidence(input.activityVersion)) || Boolean(dialogueDefinitionFor(input)?.roleLearning && input.writingVersion === writingVersion))), '마무리 글 판본을 확인해 주세요.', 400);
  need(input.rosterVersion === undefined || input.rosterVersion === rosterVersion, '모둠 인원 판본을 확인해 주세요.', 400);
  need(!isEnsemble(input) || (input.rosterVersion === undefined && input.writingVersion === ensembleWritingVersion),'역할 분담 활동은 네 명·별도 글 수집 판본으로 열어요.',400);
  // Optional: a class opened without a key keeps working the old way, from the tab that opened it.
  need(input.teacherKey === undefined || validTeacherKey(input.teacherKey), '교사 복구 열쇠 형식을 확인해 주세요.', 400);
  const keyHash = input.teacherKey === undefined ? null : teacherKeyHash(input.teacherKey);
  const signed = keyHash ? { ...input, teacherKey: keyHash } : input;
  need(input.writingVersion === undefined || (input.writingVersion === ensembleWritingVersion && ensembleFor(input)) || ((input.writingVersion === writingVersion && dialogueDefinitionFor(input)) || (input.writingVersion === readingWritingVersion && readingWritingDefinition(input))), '글 수집 판본을 확인해 주세요.', 400);
  const episode = episodes.find(e => e.id === input.episode);
  need(episode && roleFor(episode.id, input.role), '작품과 인물을 확인해 주세요.', 400);
  need(input.activityVersion === undefined || ensembleFor(input) || Boolean(dialogueDefinitionFor(input)) || (input.activityVersion === readingActivity && input.episode === 'happy-prince-v1' && input.role === 'prince-swallow'), '이 작품과 인물의 읽기 판본을 확인해 주세요.', 400);
  need(Number.isInteger(input.groups) && input.groups >= 1 && input.groups <= 10, '모둠 수는 1~10개로 정해 주세요.', 400);
  const previous = Object.values(store.classrooms).find(c => c.createKey === input.requestId && store.clock() < expiresAt(c, store.ttlMs));
  if (previous) { need(previous.createStamp === stamp(signed), '같은 요청으로 다른 수업을 만들 수 없어요.', 400); need(!previous.teacherRecovery, '이미 다른 화면에서 이어받은 수업이에요. 교사 복구 열쇠로 이어받아 주세요.', 409); return { token: previous.token, snapshot: classroomView(store, previous) }; }
  store.sweep();
  return transaction(store, draft => {
    const code = availableCode(draft), groups = [];
    const value = { ...(input.activityVersion ? { activityVersion: input.activityVersion } : {}), code, episode: episode.id, role: input.role, groups, createdAt: store.clock(), token: randomBytes(32).toString('hex'), ...(keyHash ? { teacherKeyHash: keyHash } : {}), createKey: input.requestId, createStamp: stamp(signed), closed: false, version: 1, receipts: {} };
    if(input.writingVersion){value.writingVersion=input.writingVersion;value.retentionUntil=store.clock()+writingRetentionMs;value.writings={};value.writingReceipts={};}
    if (input.rosterVersion) value.rosterVersion = rosterVersion;
    if (input.reflectionForm) value.reflectionForm = input.reflectionForm;
    draft.classrooms[code] = value;
    for (let i = 1; i <= input.groups; i++) {
      const roomCode = availableCode(draft);
      const room = newDiscussion(draft, { episode, code: roomCode, key: randomUUID() });
      if (isEnsemble(input)) { room.activityVersion=input.activityVersion; room.contentDigest=ensembleDigest(input.episode,input.activityVersion); if (input.reflectionForm) room.reflectionForm=input.reflectionForm; }
      if (input.activityVersion === readingActivity) { room.activityVersion = readingActivity; room.contentDigest = readingDigest; }
      if (dialogueDefinitionFor(input)) { room.activityVersion = input.activityVersion; room.contentDigest = dialogueDefinitionFor(input).digest; if (input.reflectionForm) room.reflectionForm = input.reflectionForm; }
      if(input.writingVersion){room.writingVersion=input.writingVersion;room.retentionUntil=value.retentionUntil;}
      if (input.rosterVersion) room.rosterVersion = rosterVersion;
      room.classroom = code; room.group = i; room.sharedRole = input.role;
      draft.rooms[roomCode] = room; groups.push(roomCode);
    }
    return { token: value.token, snapshot: classroomView(draft, value) };
  });
}
export function joinClassroom(store, code, input) {
  fields(input, ['group', 'nickname', 'requestId', 'protocol']); requestId(input.requestId); nickname(input.nickname);
  const value = classroom(store, code);
  need(!value.closed, '끝난 수업이에요.');
  need(input.group === undefined || (Number.isInteger(input.group) && input.group >= 1 && input.group <= value.groups.length), '우리 모둠 번호를 골라 주세요.', 400);
  need(acceptsDialogueProtocol(value, input.protocol ?? 4), '화면을 새로고침한 뒤 다시 참가해 주세요.');
  const rooms = childRooms(store, value);
  const existing = rooms.find(room => room.players.some(p => p.joinKey === input.requestId && !p.left));
  // A seat the teacher's list or a teacher move placed answers the same request from its new group.
  const placed = existing?.players.find(p => p.joinKey === input.requestId && !p.left).placed;
  need(!existing || existing.group === input.group || placed, '같은 요청으로 모둠을 바꿀 수 없어요.', 400);
  const target = existing ? { group: existing.group, placed: false } : joinGroup(store, value, input);
  return transaction(store, draft => {
    const room = draft.room(value.groups[target.group - 1]), result = joinDiscussion(draft, room, { protocol: input.protocol ?? 4, nickname: input.nickname, requestId: input.requestId });
    if (target.placed) draft.room(room.code).players.find(p => p.joinKey === input.requestId && !p.left).placed = 'list';
    return result;
  });
}
export function classroomCommand(store, code, token, input) {
  const value = classroom(store, code); authorize(value, token);
  if (input?.type === 'test-students') return fillTestStudents(store, value, input);
  if (opsCommands.includes(input?.type)) return opsCommand(store, value, input, { transaction, view: classroomView, stamp });
  fields(input, ['type', 'requestId', 'group', 'player', 'players']); requestId(input.requestId);
  need(['start', 'pause', 'resume', 'close', 'recover', 'remove', 'reading-advance', ...rosterCommands].includes(input.type), '수업 명령을 확인해 주세요.', 400);
  need(input.players === undefined || input.type === 'start-three', '요청 형식을 확인해 주세요.', 400);
  const signature = stamp(input), receipt = value.receipts[input.requestId];
  if (receipt) { need(receipt.stamp === signature, '이미 쓴 요청이에요.', 400); return { snapshot: classroomView(store, value), ...(receipt.recovery ? { recovery: receipt.recovery } : {}), ...(receipt.results ? { results: receipt.results } : {}) }; }
  need(!value.closed || input.type === 'recover', '끝난 수업이에요.');
  if (rosterCommands.includes(input.type)) return rosterCommand(store, code, value, input, signature);
  if (['recover', 'remove', 'reading-advance'].includes(input.type)) need(Number.isInteger(input.group) && input.group >= 1 && input.group <= value.groups.length && (input.type === 'reading-advance' ? input.player === undefined : typeof input.player === 'string'), '모둠과 학생을 확인해 주세요.', 400);
  else if ((isEnsemble(value) || isDialogueActivity(value) || value.rosterVersion) && ['pause', 'resume', 'close'].includes(input.type) && input.group !== undefined) need(Number.isInteger(input.group) && input.group >= 1 && input.group <= value.groups.length && input.player === undefined, '모둠을 확인해 주세요.', 400);
  else need(input.group === undefined && input.player === undefined, '요청 형식을 확인해 주세요.', 400);
  return transaction(store, draft => {
    const next = draft.classrooms[code], results = []; let recovery;
    for (const room of childRooms(draft, next)) {
      if (input.group && input.group !== room.group) continue;
      if (!((isDialogueActivity(room) || isEnsemble(room)) && input.type === 'close')) guardDiscussion(room);
      if (input.type === 'close' && room.phase === 'closed') continue;
      // Finished means every active participant finished; an excluded student is neither waited for nor counted as done.
      if (input.type === 'close') { room.phase = 'closed'; room.paused = true; room.aborted = room.stage !== 'wrap' || (room.rosterVersion ? !everyActive(room, p => room.acks.done[p.id]) : Object.keys(room.acks.done).length !== groupSize); room.recoveries = {}; room.version++; continue; }
      if (input.type === 'start' && !ready(draft, room)) continue;
      if (['pause', 'resume'].includes(input.type) && (room.phase !== 'playing' || (input.type === 'pause' ? room.paused : !room.paused))) { results.push({ group: room.group, outcome: 'skipped', reason: pauseSkip(room, input.type) }); continue; }
      if (['pause', 'resume'].includes(input.type)) results.push({ group: room.group, outcome: input.type === 'pause' ? 'paused' : 'resumed' });
      if (input.type === 'remove') {
        need(room.phase === 'lobby', '시작 전에는 자리를 비우고, 시작 후에는 복구코드를 사용해 주세요.');
        const player = room.players.find(p => p.id === input.player && !p.left);
        need(player && !draft.connected(player), '연결이 끊긴 학생만 자리를 비울 수 있어요.');
        player.left = true; player.ready = false;
        if (room.hostId === player.id) room.hostId = live(room)[0]?.id || null;
        room.version++; continue;
      }
      const host = room.players.find(p => p.id === room.hostId);
      need(host, '아직 학생이 들어오지 않았어요.');
      const result = discussionCommand(draft, room, host, { type: input.type === 'recover' ? 'reclaim-seat' : input.type, requestId: input.requestId, protocol: roomProtocol(room), activityVersion: room.activityVersion, instanceId: room.instanceId, contentDigest: room.contentDigest, version: room.version, round: room.round, beat: room.beat, configEpoch: room.configEpoch, ...(input.type === 'recover' ? { player: input.player } : {}) }, true);
      if (result.recoveryCode) recovery = { code: result.recoveryCode, room: room.code, group: room.group, nickname: room.players.find(p => p.id === input.player).nickname };
    }
    next.closed ||= input.type === 'close' && input.group === undefined; next.version++;
    next.receipts[input.requestId] = { stamp: signature, ...(recovery ? { recovery } : {}), ...(results.length ? { results } : {}) };
    const keys = Object.keys(next.receipts); if (keys.length > 256) delete next.receipts[keys[0]];
    return { snapshot: classroomView(draft, next), ...(recovery ? { recovery } : {}), ...(results.length ? { results } : {}) };
  });
}

// Roster edition commands (state contract: phase-c/state-contract.md). Each changes one group.
const rosterCommands = ['start-three', 'exclude', 'readmit'];
function rosterCommand(store, code, value, input, signature) {
  need(value.rosterVersion === rosterVersion, '이 수업은 모둠 인원을 바꿀 수 없어요. 새로 연 수업에서 쓸 수 있어요.');
  need(Number.isInteger(input.group) && input.group >= 1 && input.group <= value.groups.length, '모둠을 확인해 주세요.', 400);
  if (input.type === 'start-three') need(input.player === undefined && Array.isArray(input.players) && input.players.length === minParticipants && input.players.every(id => typeof id === 'string') && new Set(input.players).size === minParticipants, '모둠과 학생을 확인해 주세요.', 400);
  else need(typeof input.player === 'string', '모둠과 학생을 확인해 주세요.', 400);
  return transaction(store, draft => {
    const next = draft.classrooms[code], room = draft.room(next.groups[input.group - 1]);
    guardDiscussion(room);
    need(room.rosterVersion === rosterVersion, '이 모둠은 인원을 바꿀 수 없어요.');
    if (input.type === 'start-three') {
      need(room.phase === 'lobby', '이미 시작한 모둠이에요.');
      need(live(room).length > 2, '2명 이하로는 시작할 수 없어요. 다른 모둠과 합치거나 혼자 하기로 읽게 해 주세요.');
      need(live(room).length === minParticipants && live(room).every(p => input.players.includes(p.id)), '모둠 인원이 바뀌었어요. 화면을 확인하고 다시 정해 주세요.');
      need(allReady(draft, room), '세 명 모두 준비하고 연결되어 있어야 시작해요.');
      const host = room.players.find(p => p.id === room.hostId);
      discussionCommand(draft, room, host, { type: 'start', requestId: input.requestId, protocol: roomProtocol(room), activityVersion: room.activityVersion, instanceId: room.instanceId, contentDigest: room.contentDigest, version: room.version, round: room.round, beat: room.beat, configEpoch: room.configEpoch }, true, { participants: minParticipants });
    } else {
      const group = structuredClone(room), member = group.roster.find(p => p.id === input.player), player = group.players.find(p => p.id === input.player && !p.left);
      need(group.phase === 'playing', input.type === 'exclude' ? '활동 중에만 뺄 수 있어요. 시작 전에는 빈자리로 바꿔 주세요.' : '활동 중에만 다시 넣을 수 있어요.');
      need(member && player, '이 모둠에서 이번 활동을 함께한 학생인지 확인해 주세요.');
      if (input.type === 'exclude') {
        need(!isExcluded(group, member.id), '이미 이번 활동에서 뺀 학생이에요.');
        need(!draft.connected(player), '연결이 끊긴 학생만 뺄 수 있어요.');
        need(activeRoster(group).length - 1 >= minParticipants, '남는 학생이 3명보다 적어 뺄 수 없어요. 복구코드를 주거나 이 모둠을 마쳐 주세요.');
        group.excluded = { ...group.excluded, [member.id]: { at: draft.clock(), stage: group.stage, beat: group.beat, reason: 'disconnected' } };
        // The old same-character activity is paged by a student; that role passes to someone still taking part.
        if (group.hostId === member.id) group.hostId = (activeRoster(group).find(p => draft.connected(group.players.find(x => x.id === p.id))) || activeRoster(group)[0]).id;
        settleRoom(group);
      } else {
        need(isExcluded(group, member.id), '이번 활동에서 빠진 학생이 아니에요.');
        need(readmittable(group, member.id), '이미 다음 단계로 넘어가 이번 활동에는 다시 넣을 수 없어요. 지금까지 고른 것은 그대로 남아요.');
        const rest = { ...group.excluded }; delete rest[member.id]; group.excluded = rest;
      }
      group.version++; draft.rooms[room.code] = group;
    }
    next.version++;
    next.receipts[input.requestId] = { stamp: signature };
    const keys = Object.keys(next.receipts); if (keys.length > 256) delete next.receipts[keys[0]];
    return { snapshot: classroomView(draft, next) };
  });
}

// Teacher test mode (command `test-students`): fill the empty seats of one group with ready test
// students (see teacher-test.js). Sending the same request again returns the same seats.
function fillTestStudents(store, value, input) {
  need(teacherTestEnabled(), '테스트 모드가 꺼져 있어요.', 404);
  fields(input, ['type', 'group', 'requestId']); requestId(input.requestId);
  const code = value.code, signature = stamp(input), receipt = value.receipts[input.requestId];
  if (receipt) { need(receipt.stamp === signature, '이미 쓴 요청이에요.', 400); return { snapshot: classroomView(store, value) }; }
  need(!value.closed, '끝난 수업이에요.');
  need(Number.isInteger(input.group) && input.group >= 1 && input.group <= value.groups.length, '모둠을 확인해 주세요.', 400);
  return transaction(store, draft => {
    const next = draft.classrooms[code], room = draft.room(next.groups[input.group - 1]);
    guardDiscussion(room);
    need(room.phase === 'lobby', '시작하기 전에만 테스트 학생을 채울 수 있어요.');
    if (addTestSeats(room).length) room.version++;
    next.version++;
    next.receipts[input.requestId] = { stamp: signature };
    const keys = Object.keys(next.receipts); if (keys.length > 256) delete next.receipts[keys[0]];
    return { snapshot: classroomView(draft, next) };
  });
}

// A teacher whose tab, browser or device was lost takes the class back with the class code and the
// teacher key. Students keep their seats and progress. The previous teacher token stops working.
// Sending the same request again returns the token it issued, until a newer recovery replaces it.
export function recoverTeacher(store, code, input) {
  fields(input, ['teacherKey', 'requestId']); requestId(input.requestId);
  const value = classroom(store, code);
  need(value.teacherKeyHash, '이 수업은 복구 열쇠 없이 열렸어요. 수업을 연 탭에서 이어 주세요.', 409);
  checkThrottle(store, code);
  const key = normalizeTeacherKey(input.teacherKey);
  if (!keyMatches(value, key)) { noteFailure(store, code); throw new RoomError(401, '수업 코드와 교사 복구 열쇠를 확인해 주세요.'); }
  clearFailures(store, code);
  if (value.teacherRecovery?.requestId === input.requestId) return { token: value.token, snapshot: classroomView(store, value) };
  return transaction(store, draft => {
    const next = draft.classrooms[code];
    next.retiredTeacherTokens = [...(next.retiredTeacherTokens || []), tokenHash(next.token)].slice(-16);
    next.token = randomBytes(32).toString('hex'); next.teacherRecovery = { requestId: input.requestId, at: store.clock() }; next.version++;
    return { token: next.token, snapshot: classroomView(draft, next) };
  });
}
