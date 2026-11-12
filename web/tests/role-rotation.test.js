import { seedLegacyRoom } from './legacy-room.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RoomStore } from '../server/room-store.js';
import { episodes } from '../dist/episode-registry.js';
import { createAttempt, advance, submitAction } from '../dist/story-engine.js';
import { personalRoomRecords } from '../dist/room-records.js';
import { roleComparisonParent, comparisonPartner } from '../dist/attempt-comparison.js';

function fixture(episode = episodes[0]) {
  let time = 0;
  const store = new RoomStore({ clock: () => time });
  const input = () => ({ protocol: 3, episode: episode.id, nickname: '학생', requestId: crypto.randomUUID() });
  const host = seedLegacyRoom(store, input()), code = host.snapshot.code;
  const users = [host, ...episode.roles.slice(1).map(() => store.join(code, input()))];
  const packet = (type, fields = {}) => { const state = store.get(code, host.token); return { type, requestId: crypto.randomUUID(), round: state.round, version: state.version, ...fields }; };
  const send = (i, type, fields = {}) => store.command(code, users[i].token, packet(type, fields));
  users.forEach((_, i) => { send(i, 'role', { role: episode.roles[i].id }); send(i, 'ready', { ready: true }); });
  send(0, 'start');
  const finish = () => { for (const scene of episode.scenes) { const state = store.get(code, host.token), owner = state.players.find(p => p.role === scene.actor); if (owner.npc) send(0, 'program'); else send(users.findIndex(u => u.snapshot.me === owner.id), 'action', { action: scene.choices[0].id }); send(0, 'advance'); } };
  return { store, code, users, send, packet, finish, input, later: () => { time += 13000; } };
}
for (const episode of episodes) test(`${episode.id}: atomic rotation, retry, old round, readiness, disconnect and unchanged restart`, () => {
  const f = fixture(episode), { store, code, users, send, packet } = f;
  assert.throws(() => send(0, 'restart-roles'), /마친 뒤/);
  f.finish(); assert.throws(() => send(1, 'restart-roles'), e => e.status === 403);
  send(0, 'done'); assert.throws(() => send(0, 'restart-roles'), /친구들이/);
  users.slice(1).forEach((_, i) => send(i + 1, 'done'));
  const before = store.get(code, users[0].token), request = packet('restart-roles');
  const rotated = store.command(code, users[0].token, request);
  assert.deepEqual(rotated.players.map(p => p.role), [...episode.roles.slice(1), episode.roles[0]].map(r => r.id));
  assert.equal(new Set(rotated.players.map(p => p.role)).size, 4);
  assert(rotated.players.every(p => !p.ready && !p.done));
  assert.equal(rotated.rounds.length, 1); assert.deepEqual(rotated.rounds[0].roles, Object.fromEntries(before.players.map(p => [p.id, p.role])));
  assert.equal(store.command(code, users[0].token, request).version, rotated.version);
  assert.throws(() => store.command(code, users[0].token, { ...request, requestId: crypto.randomUUID() }), /새 이야기가/);
  assert.throws(() => send(0, 'start'), /모든 인물/);
  users.forEach((_, i) => send(i, 'ready', { ready: true }));
  f.later(); users.slice(0, 3).forEach(u => store.get(code, u.token));
  assert.throws(() => send(0, 'start'), /모든 인물/);
  assert.equal(store.get(code, users[3].token).players.find(p => p.id === users[3].snapshot.me).role, episode.roles[0].id);
  send(0, 'start'); f.finish(); users.forEach((_, i) => send(i, 'done'));
  const maintained = send(0, 'restart'); assert.deepEqual(maintained.players.map(p => p.role), rotated.players.map(p => p.role));
});

test('roundRoles retains a replaced human, adds the NPC, rotates vacancies, and never invents an old participant', () => {
  const f = fixture(), { store, code, users, send } = f;
  const originalId = users[1].snapshot.me;
  f.later(); [0, 2, 3].forEach(i => store.get(code, users[i].token));
  send(0, 'npc', { role: 'turtle' }); f.finish(); [0, 2, 3].forEach(i => send(i, 'done'));
  send(3, 'leave'); const rotated = send(0, 'restart-roles');
  assert.equal(rotated.rounds[0].roles[originalId], 'turtle');
  const npc = rotated.players.find(p => p.npc); assert.equal(rotated.rounds[0].roles[npc.id], 'turtle'); assert(npc.ready);
  assert(!rotated.players.some(p => p.role === 'rabbit'));
  const joined = store.join(code, f.input());
  assert.equal(rotated.rounds[0].roles[joined.snapshot.me], undefined);
  assert.deepEqual(personalRoomRecords(joined.snapshot, []), []);
  const newcomer = (type, fields = {}) => { const state = store.get(code, joined.token); return store.command(code, joined.token, { type, ...fields, round: state.round, version: state.version, requestId: crypto.randomUUID() }); };
  newcomer('role', { role: 'rabbit' }); newcomer('ready', { ready: true });
  send(0, 'ready', { ready: true }); send(2, 'ready', { ready: true }); send(0, 'start');
  const current = personalRoomRecords(store.get(code, joined.token), []);
  assert.equal(current.length, 1); assert.equal(current[0].parentId, null);
});

test('old room without roundRoles archives only current participants and old editions reject rotation', () => {
  const f = fixture(); delete f.store.rooms[f.code].roundRoles;
  f.finish(); f.users.forEach((_, i) => f.send(i, 'done'));
  const before = f.store.get(f.code, f.users[0].token); f.send(3, 'leave');
  const result = f.send(0, 'restart-roles'); assert.equal(result.rounds[0].roles[before.players[3].id], undefined);
  f.store.rooms[f.code].episode = 'palace-draft-v2';
  assert.throws(() => f.send(0, 'restart-roles'), /이전 판본/);
});

test('personal round linkage uses only immediate same-edition participation and keeps all private fields', () => {
  let first = createAttempt('group', 'rabbit');
  for (const scene of episodes[0].scenes) first = advance(submitAction(first, scene.choices[0].id));
  const snapshot = { me: 'me', players: [{ id: 'me', role: 'turtle' }], rounds: [{ round: 'a', attempt: first, roles: { me: 'rabbit' } }], round: 'b', attempt: first };
  const privateRecord = { ...first, id: 'a-me', parentId: null, stage: 'finish', memo: '비밀 메모', stance: '확장', reflection: '비밀 생각' };
  const original = JSON.stringify(privateRecord);
  let records = personalRoomRecords(snapshot, [privateRecord]);
  assert.equal(JSON.stringify(records[0]), original); assert.equal(records[1].parentId, 'a-me');
  snapshot.rounds.push({ round: 'absent', attempt: first, roles: {} });
  assert.equal(personalRoomRecords(snapshot, records).at(-1).parentId, null);
  snapshot.rounds.at(-1).roles.me = 'rabbit'; snapshot.rounds.at(-1).attempt = { ...first, episode: 'palace-draft-v2' };
  assert.equal(personalRoomRecords(snapshot, records).at(-1).parentId, null);
});

test('only a valid parent with a changed role gets the role-comparison label', () => {
  const parent = advance(submitAction(createAttempt('solo', 'rabbit'), 'plead'));
  const current = { ...parent, id: 'current', parentId: parent.id, role: 'turtle' };
  assert.equal(roleComparisonParent(current, [parent]), parent);
  assert.equal(roleComparisonParent({ ...current, role: 'rabbit' }, [parent]), null);
  assert.equal(roleComparisonParent({ ...current, parentId: 'lost' }, [parent]), null);
  assert.equal(comparisonPartner({ ...current, parentId: 'lost' }, [parent]), parent);
  assert.equal(roleComparisonParent({ ...current, episode: 'palace-draft-v2' }, [parent]), null);
});
