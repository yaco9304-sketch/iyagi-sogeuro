import { dialogueActivity, isDialogueActivity, dialogueDigest } from '../dist/dialogue-activity.js';
import { dialogueCounts, dialogueWaiting } from './dialogue-flow.js';
import { readingActivity, isReadingActivity } from '../dist/reading-activity.js';
import { readingDigest, canAdvanceReading } from './reading-flow.js';
import { randomUUID, randomBytes, randomInt, createHash } from 'node:crypto';
import { RoomError, requestId, nickname } from './room-store.js';
import { episodes, getEpisode, roleFor } from '../dist/episode-registry.js';
import { groupSize } from '../dist/discussion-engine.js';
import { newDiscussion, joinDiscussion, discussionCommand, discussionView, guardDiscussion } from './discussion-store.js';

const need = (condition, message, status = 409) => { if (!condition) throw new RoomError(status, message); };
const stamp = input => createHash('sha256').update(JSON.stringify(Object.fromEntries(Object.entries(input).sort(([a], [b]) => a.localeCompare(b))))).digest('hex');
const fields = (input, allowed) => need(Object.keys(input).every(key => allowed.includes(key)), '요청 형식을 확인해 주세요.', 400);
function classroom(store, code) {
  const value = store.classrooms[code];
  need(value && store.clock() - value.createdAt < store.ttlMs, '수업 코드를 확인해 주세요.', 404);
  return value;
}
function authorize(value, token) { need(token && value.token === token, '교사 화면을 연 탭으로 돌아가 주세요.', 401); }
const live = room => room.players.filter(p => !p.left);
const ready = (store, room) => room.phase === 'lobby' && live(room).length === groupSize && live(room).every(p => p.ready && store.connected(p));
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
  return { code, episode: value.episode, role: value.role, ...(value.activityVersion ? { activityVersion: value.activityVersion } : {}), groups: childRooms(store, value).map(room => ({ number: room.group, count: live(room).length, open: room.phase === 'lobby' && live(room).length < groupSize })) };
}
export function classroomView(store, value) {
  return { code: value.code, episode: value.episode, role: value.role, ...(value.activityVersion ? { activityVersion: value.activityVersion } : {}), closed: value.closed, version: value.version,
    groups: childRooms(store, value).map(room => ({ number: room.group, phase: room.phase, stage: room.stage, paused: room.paused, pauseReason: room.pauseReason, canStart: ready(store, room), ...(isReadingActivity(room) ? { canAdvance: canAdvanceReading(room), initialCount: Object.values(room.readers || {}).filter(r => r.choices.initial).length } : {}),
      players: live(room).map(p => ({ id: p.id, nickname: p.nickname, ready: p.ready, connected: store.connected(p), facilitator: p.id === room.hostId })),
      ...(isDialogueActivity(room) ? { waiting: dialogueWaiting(room) } : {}),
      counts: isDialogueActivity(room) ? dialogueCounts(room) : Object.fromEntries(['discussed', 'read', 'compared', 'done'].map(key => [key, Object.keys(room.acks[key]).length])) })) };
}
export function getClassroom(store, code, token) { const value = classroom(store, code); authorize(value, token); store.sweep(); return classroomView(store, classroom(store, code)); }
export function createClassroom(store, input) {
  fields(input, ['episode', 'role', 'groups', 'requestId', 'activityVersion']); requestId(input.requestId);
  const episode = episodes.find(e => e.id === input.episode);
  need(episode && roleFor(episode.id, input.role), '작품과 인물을 확인해 주세요.', 400);
  need(input.activityVersion === undefined || (input.activityVersion === dialogueActivity && input.episode === 'honggildong-v3' && input.role === 'gildong') || (input.activityVersion === readingActivity && input.episode === 'happy-prince-v1' && input.role === 'prince-swallow'), '이 작품과 인물의 읽기 판본을 확인해 주세요.', 400);
  need(Number.isInteger(input.groups) && input.groups >= 1 && input.groups <= 10, '모둠 수는 1~10개로 정해 주세요.', 400);
  const previous = Object.values(store.classrooms).find(c => c.createKey === input.requestId && store.clock() - c.createdAt < store.ttlMs);
  if (previous) { need(previous.createStamp === stamp(input), '같은 요청으로 다른 수업을 만들 수 없어요.', 400); return { token: previous.token, snapshot: classroomView(store, previous) }; }
  store.sweep();
  need(Object.keys(store.rooms).length + input.groups <= 100, '지금은 새 수업을 열 수 없어요.', 503);
  return transaction(store, draft => {
    const code = availableCode(draft), groups = [];
    const value = { ...(input.activityVersion ? { activityVersion: input.activityVersion } : {}), code, episode: episode.id, role: input.role, groups, createdAt: store.clock(), token: randomBytes(32).toString('hex'), createKey: input.requestId, createStamp: stamp(input), closed: false, version: 1, receipts: {} };
    draft.classrooms[code] = value;
    for (let i = 1; i <= input.groups; i++) {
      const roomCode = availableCode(draft);
      const room = newDiscussion(draft, { episode, code: roomCode, key: randomUUID() });
      if (input.activityVersion === readingActivity) { room.activityVersion = readingActivity; room.contentDigest = readingDigest; }
      if (input.activityVersion === dialogueActivity) { room.activityVersion = dialogueActivity; room.contentDigest = dialogueDigest; }
      room.classroom = code; room.group = i; room.sharedRole = input.role;
      draft.rooms[roomCode] = room; groups.push(roomCode);
    }
    return { token: value.token, snapshot: classroomView(draft, value) };
  });
}
export function joinClassroom(store, code, input) {
  fields(input, ['group', 'nickname', 'requestId']); requestId(input.requestId); nickname(input.nickname);
  const value = classroom(store, code);
  need(!value.closed, '끝난 수업이에요.');
  need(Number.isInteger(input.group) && input.group >= 1 && input.group <= value.groups.length, '우리 모둠 번호를 골라 주세요.', 400);
  const rooms = childRooms(store, value);
  const existing = rooms.find(room => room.players.some(p => p.joinKey === input.requestId && !p.left));
  need(!existing || existing.group === input.group, '같은 요청으로 모둠을 바꿀 수 없어요.', 400);
  return transaction(store, draft => joinDiscussion(draft, draft.room(value.groups[input.group - 1]), { protocol: 4, nickname: input.nickname, requestId: input.requestId }));
}
export function classroomCommand(store, code, token, input) {
  const value = classroom(store, code); authorize(value, token);
  fields(input, ['type', 'requestId', 'group', 'player']); requestId(input.requestId);
  need(['start', 'pause', 'resume', 'close', 'recover', 'remove', 'reading-advance'].includes(input.type), '수업 명령을 확인해 주세요.', 400);
  const signature = stamp(input), receipt = value.receipts[input.requestId];
  if (receipt) { need(receipt.stamp === signature, '이미 쓴 요청이에요.', 400); return { snapshot: classroomView(store, value), ...(receipt.recovery ? { recovery: receipt.recovery } : {}) }; }
  need(!value.closed, '끝난 수업이에요.');
  if (['recover', 'remove', 'reading-advance'].includes(input.type)) need(Number.isInteger(input.group) && input.group >= 1 && input.group <= value.groups.length && (input.type === 'reading-advance' ? input.player === undefined : typeof input.player === 'string'), '모둠과 학생을 확인해 주세요.', 400);
  else if (value.activityVersion === dialogueActivity && ['pause', 'resume', 'close'].includes(input.type) && input.group !== undefined) need(Number.isInteger(input.group) && input.group >= 1 && input.group <= value.groups.length && input.player === undefined, '모둠을 확인해 주세요.', 400);
  else need(input.group === undefined && input.player === undefined, '요청 형식을 확인해 주세요.', 400);
  return transaction(store, draft => {
    const next = draft.classrooms[code]; let recovery;
    for (const room of childRooms(draft, next)) {
      if (input.group && input.group !== room.group) continue;
      if (!(isDialogueActivity(room) && input.type === 'close')) guardDiscussion(room);
      if (input.type === 'close' && room.phase === 'closed') continue;
      if (input.type === 'close') { room.phase = 'closed'; room.paused = true; room.aborted = room.stage !== 'wrap' || Object.keys(room.acks.done).length !== groupSize; room.recoveries = {}; room.version++; continue; }
      if (input.type === 'start' && !ready(draft, room)) continue;
      if (['pause', 'resume'].includes(input.type) && (room.phase !== 'playing' || (input.type === 'pause' ? room.paused : !room.paused))) continue;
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
      const result = discussionCommand(draft, room, host, { type: input.type === 'recover' ? 'reclaim-seat' : input.type, requestId: input.requestId, protocol: 4, activityVersion: room.activityVersion, instanceId: room.instanceId, contentDigest: room.contentDigest, version: room.version, round: room.round, beat: room.beat, configEpoch: room.configEpoch, ...(input.type === 'recover' ? { player: input.player } : {}) }, true);
      if (result.recoveryCode) recovery = { code: result.recoveryCode, room: room.code, group: room.group, nickname: room.players.find(p => p.id === input.player).nickname };
    }
    next.closed = input.type === 'close' && input.group === undefined; next.version++;
    next.receipts[input.requestId] = { stamp: signature, ...(recovery ? { recovery } : {}) };
    const keys = Object.keys(next.receipts); if (keys.length > 256) delete next.receipts[keys[0]];
    return { snapshot: classroomView(draft, next), ...(recovery ? { recovery } : {}) };
  });
}
