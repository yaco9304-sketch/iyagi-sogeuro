import { isEnsemble } from '../dist/ensemble-content.js';
import { restoreEnsembleWorld } from '../dist/ensemble-engine.js';
import { validEnsembleRoom } from './ensemble-flow.js';
import { expiresAt } from './class-writing-store.js';
import { isDialogueActivity, acceptsDialogueProtocol } from '../dist/dialogue-activity.js';
import { validDialogueRoom } from './dialogue-flow.js';
import { validRoster } from './class-roster.js';
import { validFriendHostRoom, recoverFriendHost } from './friend-host-recovery.js';
import { isReadingActivity } from '../dist/reading-activity.js';
import { discussionView, createDiscussion, joinDiscussion, discussionCommand, discussionContentMatches, guardDiscussion, recoveryError } from './discussion-store.js';
import { activityVersion } from '../dist/discussion-engine.js';
import { randomUUID, randomBytes, createHash } from 'node:crypto';
import { existsSync, readFileSync, mkdirSync, openSync, writeFileSync, fsyncSync, closeSync, renameSync, unlinkSync, linkSync } from 'node:fs';
import { dirname } from 'node:path';
import { episodes, getEpisode, roleFor } from '../dist/episode-registry.js';
import { createAttempt, submitAction, advance, programAction } from '../dist/story-engine.js';

export class RoomError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const requireState = (condition, message, status = 409) => { if (!condition) throw new RoomError(status, message); };
export function nickname(value) {
  requireState(typeof value === 'string' && /^[\p{L}\p{N} _.-]{1,12}$/u.test(value.trim()), '별명을 1~12자로 적어 주세요.', 400);
  return value.trim();
}
export function requestId(value) {
  requireState(typeof value === 'string' && /^[a-zA-Z0-9-]{16,80}$/.test(value), '요청 정보를 확인해 주세요.', 400);
  return value;
}
const fingerprint = value => createHash('sha256').update(JSON.stringify(Object.fromEntries(Object.keys(value).sort().map(key => [key, value[key]])))).digest('hex');
const participant = (name, key, host = false) => ({ id: randomUUID(), token: randomBytes(32).toString('hex'), nickname: name, joinKey: key, role: null, ready: false, npc: false, left: false, host });

export class RoomStore {
  constructor({ file = null, snapshot = null, pauseOnRestore = true, clock = Date.now, disconnectMs = 12000, ttlMs = 24 * 60 * 60 * 1000 } = {}) {
    requireState(!(file && snapshot), '방 저장 위치를 확인해 주세요.', 500);
    this.file = file; this.clock = clock; this.disconnectMs = disconnectMs; this.ttlMs = ttlMs;
    this.seen = new Map(); this.recoveryAttempts = new Map(); this.hostRecoveryAttempts = new Map();
    const original = file && existsSync(file) ? readFileSync(file) : null;
    const saved = snapshot ?? (original ? JSON.parse(original.toString('utf8')) : { version: 2, rooms: {} });
    requireState([1, 2, 3].includes(saved.version), '지원하지 않는 방 기록이에요. 원본을 보존했어요.', 500);
    requireState(saved.rooms && typeof saved.rooms === 'object' && !Array.isArray(saved.rooms), '방 기록을 읽지 못했어요.', 500);
    for (const room of Object.values(saved.rooms)) {
      requireState(room && typeof room === 'object' && Array.isArray(room.players) && (!Object.hasOwn(room, 'activityVersion') || (room.activityVersion === activityVersion || isReadingActivity(room) || isDialogueActivity(room) || isEnsemble(room))), '지원하지 않는 방 활동이에요. 원본을 보존했어요.', 500);
      requireState(validFriendHostRoom(room), '진행자 복구 정보를 읽지 못했어요. 원본을 보존했어요.', 500);
    }
    requireState(!saved.classrooms || (typeof saved.classrooms === 'object' && !Array.isArray(saved.classrooms) && Object.values(saved.classrooms).every(value => value && Array.isArray(value.groups) && value.groups.every(code => saved.rooms[code]?.classroom === value.code))), '수업 기록을 읽지 못했어요. 원본을 보존했어요.', 500);
    this.classrooms = structuredClone(saved.classrooms || {});
    const backup = original && { bytes: original, version: saved.version };
    this.rooms = structuredClone(saved.rooms); this.backupOriginal = saved.version === 1 ? backup : null;
    let changed = false;
    for (const room of Object.values(this.rooms)) {
      if (!Object.hasOwn(room, 'activityVersion')) {
        room.episode ??= room.attempt?.episode || 'palace-draft-v2';
        requireState(getEpisode(room.episode), '방의 작품 정보를 읽지 못했어요.', 500);
      } else if (!discussionContentMatches(room)) continue;
      if (isEnsemble(room) && Array.isArray(room.worlds)) {
        room.worlds = room.worlds.map(savedWorld => {
          const restored = restoreEnsembleWorld(savedWorld);
          if (restored && restored !== savedWorld) {
            this.backupOriginal = backup;
            changed = true;
          }
          return restored ?? savedWorld;
        });
      }
      if (isEnsemble(room)) requireState(validEnsembleRoom(room), '역할 분담 기록을 읽지 못했어요. 원본을 보존했어요.', 500);
      if (isDialogueActivity(room)) requireState(validDialogueRoom(room), '방 기록을 읽지 못했어요. 원본을 보존했어요.', 500);
      requireState(validRoster(room), '방 기록을 읽지 못했어요. 원본을 보존했어요.', 500);
      if (pauseOnRestore && room.phase === 'playing' && !room.paused) {
        room.paused = true; room.pauseReason = room.activityVersion ? 'server-restart' : 'host-offline'; room.version++; changed = true;
      }
    }
    if (changed) this.persist(this.rooms);
  }
  backup() {
    if (!this.backupOriginal) return;
    const { bytes: original, version } = this.backupOriginal, digest = createHash('sha256').update(original).digest('hex');
    const target = `${this.file}.v${version}-${digest.slice(0, 12)}.bak`, temporary = `${target}.${randomUUID()}.tmp`;
    let fd;
    try {
      fd = openSync(temporary, 'wx', 0o600); writeFileSync(fd, original); fsyncSync(fd); closeSync(fd); fd = undefined;
      try { linkSync(temporary, target); } catch (error) {
        if (error.code !== 'EEXIST') throw error;
        requireState(createHash('sha256').update(readFileSync(target)).digest('hex') === digest, '원본 백업 이름이 충돌했어요. 원본을 보존했어요.', 500);
      }
      unlinkSync(temporary);
      fd = openSync(dirname(this.file), 'r'); fsyncSync(fd); closeSync(fd); fd = undefined;
      this.backupOriginal = null;
    } finally { if (fd !== undefined) closeSync(fd); if (existsSync(temporary)) unlinkSync(temporary); }
  }
  persist(rooms, classrooms = this.classrooms) {
    if (!this.file) return;
    mkdirSync(dirname(this.file), { recursive: true }); this.backup();
    const temporary = `${this.file}.${randomUUID()}.tmp`;
    let fd;
    try {
      fd = openSync(temporary, 'wx', 0o600); writeFileSync(fd, JSON.stringify({ version: Object.keys(classrooms).length ? 3 : 2, rooms, ...(Object.keys(classrooms).length ? { classrooms } : {}) }));
      fsyncSync(fd); closeSync(fd); fd = undefined; renameSync(temporary, this.file);
    } catch (error) {
      if (fd !== undefined) closeSync(fd);
      if (existsSync(temporary)) unlinkSync(temporary);
      throw error;
    }
  }
  commit(room) {
    const next = { ...this.rooms, [room.code]: room };
    this.persist(next);
    this.rooms = next;
    return room;
  }
  commitClassrooms(rooms, classrooms) {
    this.persist(rooms, classrooms); this.rooms = rooms; this.classrooms = classrooms;
  }
  // A teacher's test seat counts as present: the teacher plays it from tabs that may sit in the background.
  connected(player) { if (!player) return false; return player.npc || player.test === true || (!player.left && this.clock() - (this.seen.get(player.id) ?? -Infinity) <= this.disconnectMs); }
  room(code) {
    const room = this.rooms[code];
    requireState(room && this.clock() < expiresAt(room, this.ttlMs), '방을 찾을 수 없어요. 코드를 확인해 주세요.', 404);
    return room;
  }
  auth(room, token) {
    const player = room.players.find(item => !item.left && !item.npc && item.token === token);
    requireState(player, room.retiredTokens?.includes(createHash('sha256').update(token).digest('hex')) ? '다른 기기로 옮겨졌어요. 이 탭을 닫아 주세요.' : '방에 다시 참가해 주세요.', 401);
    this.seen.set(player.id, this.clock());
    return player;
  }
  sweep() {
    const activeClasses = Object.fromEntries(Object.entries(this.classrooms).filter(([, value]) => this.clock() < expiresAt(value, this.ttlMs)));
    if (Object.keys(activeClasses).length !== Object.keys(this.classrooms).length) this.commitClassrooms(this.rooms, activeClasses);
    for (const [code, attempts] of this.recoveryAttempts) if (this.clock() - attempts.startedAt >= 60000) this.recoveryAttempts.delete(code);
    for (const [code, attempts] of this.hostRecoveryAttempts) if (this.clock() - attempts.since >= 10 * 60 * 1000 || !this.rooms[code]) this.hostRecoveryAttempts.delete(code);
    for (const [code, room] of Object.entries(this.rooms)) {
      if (this.clock() >= expiresAt(room, this.ttlMs)) {
        const next = { ...this.rooms }; delete next[code]; this.persist(next); this.rooms = next; this.recoveryAttempts.delete(code); continue;
      }
      if ((room.activityVersion === activityVersion || isReadingActivity(room) || isDialogueActivity(room) || isEnsemble(room)) && !discussionContentMatches(room)) continue;
      if ((isReadingActivity(room) || isDialogueActivity(room) || isEnsemble(room)) && room.classroom) continue;
      if (room.phase === 'playing' && !room.paused && !this.connected(room.players.find(player => player.id === room.hostId))) {
        this.commit({ ...room, paused: true, pauseReason: 'host-offline', version: room.version + 1 });
      }
    }
  }
  view(room, player) {
    if ((room.activityVersion === activityVersion || isReadingActivity(room) || isDialogueActivity(room) || isEnsemble(room))) return discussionView(this, room, player);
    return { code: room.code, version: room.version, episode: room.episode, phase: room.phase, paused: room.paused, pauseReason: room.pauseReason,
      me: player.id, host: player.id === room.hostId, round: room.round,
      players: room.players.filter(item => !item.left).map(item => ({ id: item.id, nickname: item.nickname, role: item.role, ready: item.ready, done: Boolean(item.done || item.npc), npc: item.npc, connected: this.connected(item), host: item.id === room.hostId })),
      attempt: room.attempt, rounds: room.rounds,
    };
  }
  // A class student the teacher moved to another group keeps their token; the old room code finds them.
  seatRoom(code, token) {
    const room = this.room(code), holds = item => item?.players.some(p => !p.left && !p.npc && p.token === token);
    if (!room.classroom || !token || holds(room)) return room;
    return this.classrooms[room.classroom]?.groups.map(c => this.rooms[c]).find(holds) ?? room;
  }
  get(code, token, protocol) {
    let room = this.seatRoom(code, token);
    requireState(!room.activityVersion || acceptsDialogueProtocol(room, protocol), '화면을 새로고침한 뒤 다시 참가해 주세요.');
    const player = this.auth(room, token);
    this.sweep(); room = this.room(room.code);
    return this.view(room, player);
  }
  create(input) {
    requireState([4, 5, 6].includes(input?.protocol), '화면을 새로고침한 뒤 방을 만들어 주세요.');
    return createDiscussion(this, input);
  }
  recoverHost(code, input) { return recoverFriendHost(this, code, input); }
  join(code, input) {
    if (input.recoveryCode !== undefined) {
      const candidate = this.rooms[code];
      if ((candidate?.activityVersion === activityVersion || isReadingActivity(candidate) || isDialogueActivity(candidate) || isEnsemble(candidate))) guardDiscussion(candidate);
      if (!candidate || (candidate.activityVersion !== activityVersion && !isReadingActivity(candidate) && !isDialogueActivity(candidate) && !isEnsemble(candidate)) || this.clock() >= expiresAt(candidate, this.ttlMs)) throw recoveryError();
    }
    let room = this.room(code);
    requireState(!room.classroom || input.recoveryCode !== undefined, '수업 코드로 참가해 주세요.', 403);
    if ((room.activityVersion === activityVersion || isReadingActivity(room) || isDialogueActivity(room) || isEnsemble(room))) { guardDiscussion(room); return joinDiscussion(this, room, input); }
    requireState(getEpisode(room.episode).roles.length === 4 ? [3, 4, 5, 6].includes(input.protocol) : (room.episode.startsWith('palace-') || input.protocol >= 2), '화면을 새로고침한 뒤 다시 참가해 주세요.');
    const key = requestId(input.requestId), name = nickname(input.nickname);
    let player = room.players.find(item => item.joinKey === key && !item.left);
    if (player) requireState(player.nickname === name, '같은 요청으로 다른 별명을 쓸 수 없어요.', 400);
    else {
      requireState(room.phase === 'lobby', '이미 시작한 방이에요. 진행자에게 알려 주세요.');
      requireState(room.players.filter(item => !item.left).length < getEpisode(room.episode).roles.length, '방에 모든 인물이 모였어요.');
      player = participant(name, key);
      room = this.commit({ ...room, players: [...room.players, player], version: room.version + 1 });
    }
    this.seen.set(player.id, this.clock());
    return { token: player.token, snapshot: this.view(room, player) };
  }
  restartRound(next, episode, rotate, host) {
    host();
    requireState(episodes.includes(episode), '이전 판본의 방이에요. 기록을 남긴 뒤 새 방에서 시작해 주세요.');
    requireState(next.attempt?.stage === 'compare', '이야기를 마친 뒤 다시 시작해요.');
    const players = next.players.filter(item => !item.left);
    requireState(players.every(item => item.done || item.npc), '친구들이 마무리하면 다시 시작해요.');
    next.rounds.push({ round: next.round, attempt: next.attempt, roles: next.roundRoles || Object.fromEntries(players.map(item => [item.id, item.role])) });
    for (const item of players) {
      if (rotate && item.role) item.role = episode.roles[(episode.roles.findIndex(role => role.id === item.role) + 1) % episode.roles.length].id;
      item.ready = Boolean(item.npc); item.done = false;
    }
    const roles = players.map(item => item.role).filter(Boolean);
    requireState(new Set(roles).size === roles.length, '인물 배정을 확인해 주세요.');
    next.attempt = null; next.roundRoles = null; next.round = randomUUID(); next.phase = 'lobby'; next.paused = false; next.pauseReason = '';
  }
  command(code, token, input) {
    let room = this.seatRoom(code, token);
    if ((room.activityVersion === activityVersion || isReadingActivity(room) || isDialogueActivity(room) || isEnsemble(room))) guardDiscussion(room);
    const player = this.auth(room, token);
    this.sweep(); room = this.room(room.code);
    if ((room.activityVersion === activityVersion || isReadingActivity(room) || isDialogueActivity(room) || isEnsemble(room))) return discussionCommand(this, room, player, input);
    const id = requestId(input.requestId), key = `${player.id}:${id}`, hash = fingerprint(input);
    if (room.receipts[key]) {
      requireState(room.receipts[key] === hash, '이미 쓴 요청이에요. 다시 골라 주세요.', 400);
      return this.view(room, player);
    }
    requireState(input.type === 'leave' || input.round === room.round, '새 이야기가 시작됐어요. 현재 화면에서 다시 골라 주세요.');
    const concurrentSafe = ['role', 'ready', 'done', 'leave'].includes(input.type);
    requireState(Number.isInteger(input.version) && input.version >= 1 && input.version <= room.version && (input.version === room.version || concurrentSafe), '상황이 바뀌었어요. 현재 장면에서 다시 골라 주세요.');
    requireState(room.phase !== 'closed', '끝난 방이에요.');
    const episode = getEpisode(room.episode);
    const next = structuredClone(room), me = next.players.find(item => item.id === player.id);
    const host = () => requireState(player.id === next.hostId, '진행자만 할 수 있어요.', 403);
    const lobby = () => requireState(next.phase === 'lobby', '대기실에서만 바꿀 수 있어요.');
    const playing = () => requireState(next.phase === 'playing' && !next.paused, '이야기가 멈춰 있어요.');
    switch (input.type) {
      case 'role':
        lobby(); requireState(roleFor(episode, input.role), '인물을 골라 주세요.', 400);
        requireState(!next.players.some(item => !item.left && item.id !== me.id && item.role === input.role), '친구가 고른 인물이에요.');
        me.role = input.role; me.ready = false; break;
      case 'ready':
        lobby(); requireState(me.role && typeof input.ready === 'boolean', '인물을 먼저 골라 주세요.', 400);
        me.ready = input.ready; break;
      case 'start':
        host(); lobby();
        requireState(episodes.includes(episode), '이전 판본의 방이에요. 새 방에서 시작해 주세요.');
        requireState(episode.roles.every(role => next.players.some(item => !item.left && item.role === role.id && item.ready && this.connected(item))), '모든 인물이 준비하면 시작해요.');
        next.roundRoles = Object.fromEntries(next.players.filter(item => !item.left).map(item => [item.id, item.role]));
        next.phase = 'playing'; next.attempt = createAttempt('group', episode.roles[0].id, null, episode.id); break;
      case 'action': {
        playing(); const scene = episode.scenes[next.attempt.actions.length];
        requireState(next.attempt.stage === 'scene' && scene?.actor === me.role, '지금은 다른 인물의 차례예요.');
        const result = submitAction(next.attempt, input.action);
        requireState(result !== next.attempt, '지금 고를 수 없는 행동이에요.', 400);
        next.attempt = result; break;
      }
      case 'program': {
        host(); playing();
        const actor = episode.scenes[next.attempt.actions.length]?.actor;
        requireState(next.attempt.stage === 'scene' && next.players.some(item => !item.left && item.npc && item.role === actor), '프로그램 인물의 차례가 아니에요.');
        next.attempt = submitAction(next.attempt, programAction(next.attempt)); break;
      }
      case 'advance':
        host(); playing(); requireState(next.attempt.stage === 'response', '아직 행동을 기다리고 있어요.');
        next.attempt = advance(next.attempt); break;
      case 'pause':
        host(); requireState(next.phase === 'playing', '이야기가 시작되면 멈출 수 있어요.');
        next.paused = true; next.pauseReason = 'manual'; break;
      case 'resume':
        host(); requireState(next.phase === 'playing' && next.paused, '현재 장면을 확인해 주세요.');
        requireState(next.players.filter(item => !item.left).every(item => this.connected(item)), '아직 돌아오지 않은 인물이 있어요.');
        next.paused = false; next.pauseReason = ''; break;
      case 'npc': {
        host(); requireState(roleFor(episode, input.role), '인물을 확인해 주세요.', 400);
        const previous = next.players.find(item => !item.left && item.role === input.role);
        requireState(!previous || (!previous.npc && previous.id !== me.id && !this.connected(previous)), '비어 있거나 연결이 끊긴 인물만 바꿀 수 있어요.');
        if (previous) previous.left = true;
        requireState(next.players.filter(item => !item.left).length < episode.roles.length, '모든 인물이 이미 있어요.');
        const npc = { id: randomUUID(), nickname: '프로그램', role: input.role, ready: true, npc: true, left: false };
        next.players.push(npc);
        if (next.phase === 'playing' && next.roundRoles) next.roundRoles[npc.id] = npc.role;
        break;
      }
      case 'release-npc': {
        host(); lobby(); const npc = next.players.find(item => !item.left && item.npc && item.role === input.role);
        requireState(npc, '프로그램이 맡은 인물을 골라 주세요.'); npc.left = true; break;
      }
      case 'restart':
      case 'restart-roles':
        this.restartRound(next, episode, input.type === 'restart-roles', host); break;
      case 'done':
        requireState(next.attempt?.stage === 'compare', '이야기를 마친 뒤 정리해요.'); me.done = true; break;
      case 'leave':
        if (player.id === next.hostId) { next.phase = 'closed'; next.paused = true; }
        else { me.left = true; me.ready = false; if (next.phase === 'lobby') me.role = null; }
        break;
      default: throw new RoomError(400, '할 수 없는 요청이에요.');
    }
    next.version++;
    next.receipts[key] = hash;
    const receipts = Object.keys(next.receipts);
    if (receipts.length > 512) delete next.receipts[receipts[0]];
    this.commit(next);
    return this.view(next, me);
  }
}
