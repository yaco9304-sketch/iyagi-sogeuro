import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { RoomError, requestId } from './room-store.js';
import { activityVersion } from '../dist/discussion-engine.js';
import { friendHostRecoveryVersion, hostKeyPattern, normalizeHostKey } from '../dist/friend-host-key.js';

const need = (ok, message, status = 400) => { if (!ok) throw new RoomError(status, message); };
const errorText = '방 코드와 진행자 복구 열쇠를 확인해 주세요.';
const hash = value => createHash('sha256').update(value).digest('hex');
const keyHash = key => hash(`iyagi-friend-host-recovery:${key}`);
const failureWindow = 10 * 60 * 1000;
export function friendHostOptions(input) {
  if (input.hostRecoveryVersion === undefined && input.hostKey === undefined) return null;
  need(input.hostRecoveryVersion === friendHostRecoveryVersion && typeof input.hostKey === 'string' && hostKeyPattern.test(input.hostKey), '진행자 복구 열쇠를 확인한 뒤 방을 만들어 주세요.');
  return { version: friendHostRecoveryVersion, keyHash: keyHash(input.hostKey), usedRequests: [] };
}
export function validFriendHostRoom(room) {
  if (!Object.hasOwn(room, 'hostRecovery')) return true;
  const value = room.hostRecovery;
  return room.activityVersion === activityVersion && !room.classroom && room.players.some(p => p.id === room.hostId)
    && value && value.version === friendHostRecoveryVersion && /^[a-f0-9]{64}$/.test(value.keyHash)
    && Object.keys(value).every(k => ['version', 'keyHash', 'usedRequests'].includes(k))
    && Array.isArray(value.usedRequests) && value.usedRequests.length <= 64 && new Set(value.usedRequests).size === value.usedRequests.length
    && value.usedRequests.every(id => typeof id === 'string' && /^[a-zA-Z0-9-]{16,80}$/.test(id));
}
export function recoverFriendHost(store, code, input) {
  need(input && typeof input === 'object' && !Array.isArray(input) && Object.keys(input).every(k => ['hostKey', 'requestId'].includes(k)), '복구 요청 형식을 확인해 주세요.');
  requestId(input.requestId);
  const attempts = store.hostRecoveryAttempts, now = store.clock(), prior = attempts.get(code);
  if (prior && now - prior.since >= failureWindow) attempts.delete(code);
  const room = store.rooms[code], key = normalizeHostKey(input.hostKey);
  const eligible = room && room.activityVersion === activityVersion && !room.classroom && room.phase !== 'closed'
    && now < room.createdAt + store.ttlMs && room.hostRecovery?.version === friendHostRecoveryVersion && validFriendHostRoom(room);
  need(eligible, errorText);
  const matches = key && timingSafeEqual(Buffer.from(keyHash(key), 'hex'), Buffer.from(room.hostRecovery.keyHash, 'hex'));
  // Anyone in the room knows its code, so wrong guesses must not lock the real host out (or block the retry of an
  // accepted recovery whose answer was lost). The 12-character key, not this counter, is what resists guessing;
  // the counter only slows a device that keeps typing a wrong key.
  if (!matches) {
    const old = attempts.get(code), count = (old?.count || 0) + 1; attempts.set(code, { since: old?.since ?? now, count });
    throw new RoomError(count > 8 ? 429 : 400, count > 8 ? '복구 열쇠를 여러 번 잘못 넣었어요. 적어 둔 열쇠를 다시 확인해 주세요.' : errorText);
  }
  const host = room.players.find(p => p.id === room.hostId && !p.left);
  need(host, errorText);
  need(!store.view(room, host).contentChanged, '작품 판본을 확인한 뒤 다시 열어 주세요.', 409);
  if (room.hostRecovery.usedRequests.includes(input.requestId)) {
    need(host.joinKey === input.requestId, '이미 다른 화면에서 이어받았어요. 열쇠로 다시 이어받아 주세요.', 409);
    attempts.delete(code); store.seen.set(host.id, now);
    return { token: host.token, snapshot: store.view(room, host) };
  }
  need(room.hostRecovery.usedRequests.length < 64, '이 방의 기기 변경 횟수를 모두 사용했어요. 마지막으로 이어받은 기기에서 계속해 주세요.', 409);
  const next = structuredClone(room), player = next.players.find(p => p.id === next.hostId);
  next.retiredTokens = [...(next.retiredTokens || []), hash(player.token)];
  player.token = randomBytes(32).toString('hex'); player.joinKey = input.requestId;
  next.hostRecovery.usedRequests.push(input.requestId);
  if (next.phase === 'playing') { next.paused = true; next.pauseReason = 'host-recovered'; }
  next.version++;
  store.commit(next);
  attempts.delete(code); store.seen.set(player.id, now);
  return { token: player.token, snapshot: store.view(next, player) };
}
