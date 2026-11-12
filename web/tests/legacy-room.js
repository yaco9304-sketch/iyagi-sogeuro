import { randomUUID, randomBytes, randomInt } from 'node:crypto';
import { RoomError } from '../server/room-store.js';
import { defaultEpisode, getEpisode } from '../dist/episode-registry.js';
import { nickname, requestId } from '../server/room-store.js';
const requireState = (ok,message,status=409) => { if (!ok) throw new RoomError(status,message); };
const participant = (name,key,host=false) => ({id:randomUUID(),token:randomBytes(32).toString('hex'),nickname:name,joinKey:key,role:null,ready:false,npc:false,left:false,host});
export function seedLegacyRoom(store, input) {
  const key = requestId(input.requestId), name = nickname(input.nickname);
  requireState(input.protocol === 3, '화면을 새로고침한 뒤 방을 만들어 주세요.');
  const episode = getEpisode(input.episode ?? defaultEpisode.id);
  requireState(episode, '작품을 골라 주세요.', 400);
  store.sweep();
  const existing = Object.values(store.rooms).find(room => room.createKey === key && store.clock() - room.createdAt < store.ttlMs);
  if (existing) {
    const host = existing.players.find(player => player.id === existing.hostId);
    requireState(host.nickname === name && existing.episode === episode.id, '같은 요청으로 다른 방을 만들 수 없어요.', 400);
    store.seen.set(host.id, store.clock());
    return { token: host.token, snapshot: store.view(existing, host) };
  }
  const live = Object.values(store.rooms).filter(room => store.clock() - room.createdAt < store.ttlMs);
  requireState(live.length < 100, '지금은 새 방을 만들 수 없어요. 잠시 뒤 다시 해 주세요.', 503);
  let code; do { code = String(randomInt(100000, 1000000)); } while (store.rooms[code]);
  const host = participant(name, key, true);
  const room = { code, episode: episode.id, createKey: key, createdAt: store.clock(), hostId: host.id, players: [host], phase: 'lobby', paused: false, pauseReason: '', version: 1, round: randomUUID(), attempt: null, rounds: [], receipts: {} };
  store.seen.set(host.id, store.clock()); store.commit(room);
  return { token: host.token, snapshot: store.view(room, host) };
  }
