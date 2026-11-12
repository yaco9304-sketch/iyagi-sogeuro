import { seedLegacyRoom } from './legacy-room.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { RoomStore, RoomError } from '../server/room-store.js';
import { createServer } from '../server.js';
import { request as httpRequest } from 'node:http';

const input = (nickname = '토끼') => ({ protocol: 3, nickname, requestId: randomUUID() });
function session(store, { npc = false } = {}) {
  const first = seedLegacyRoom(store, input('하나'));
  const code = first.snapshot.code;
  const tokens = [first.token];
  if (!npc) tokens.push(store.join(code, input('둘')).token, store.join(code, input('셋')).token, store.join(code, input('넷')).token);
  const command = (who, type, data = {}) => store.command(code, tokens[who], { requestId: randomUUID(), version: store.get(code, tokens[who]).version, round: store.get(code, tokens[who]).round, type, ...data });
  ['rabbit', 'turtle', 'king', 'minister'].forEach((role, i) => {
    if (npc && i > 0) command(0, 'npc', { role });
    else { command(i, 'role', { role }); command(i, 'ready', { ready: true }); }
  });
  command(0, 'start');
  return { code, tokens, command };
}

test('four distinct participants have unique roles and only their own action', () => {
  const store = new RoomStore();
  const { code, tokens, command } = session(store);
  assert.throws(() => command(1, 'action', { action: 'plead' }), /다른 인물/);
  assert.throws(() => command(1, 'pause'), error => error.status === 403);
  assert.throws(() => store.get(code, code), error => error.status === 401);
  const state = command(0, 'action', { action: 'plead' });
  assert.deepEqual(state.attempt.actions, ['plead']);
  assert.equal(store.get(code, tokens[1]).attempt.stage, 'response');
  assert(!JSON.stringify(state.players).includes('token'));
});

test('the same action request is applied once; old versions and altered reuse are rejected', () => {
  const store = new RoomStore();
  const { code, tokens, command } = session(store);
  const original = { requestId: randomUUID(), version: store.get(code, tokens[0]).version, round: store.get(code, tokens[0]).round, type: 'action', action: 'ask' };
  store.command(code, tokens[0], original);
  command(0, 'advance');
  const replay = store.command(code, tokens[0], original);
  assert.deepEqual(replay.attempt.actions, ['ask']);
  assert.equal(replay.attempt.stage, 'scene');
  assert.throws(() => store.command(code, tokens[0], { ...original, requestId: randomUUID() }), /상황이 바뀌었어요/);
  assert.throws(() => store.command(code, tokens[0], { ...original, action: 'plead' }), error => error.status === 400);
});

test('role collision, missing readiness, and create/join retries', () => {
  const store = new RoomStore();
  const creation = { ...input('진행자'), protocol: 4, episode: 'palace-draft-v4' };
  const created = store.create(creation); assert.equal(store.create(creation).token, created.token);
  const legacy = input('진행자'), a = seedLegacyRoom(store, legacy), b = seedLegacyRoom(store, legacy);
  assert.equal(a.snapshot.code, b.snapshot.code); assert.equal(a.token, b.token);
  const code = a.snapshot.code, joining = input('친구');
  const c = store.join(code, joining), d = store.join(code, joining);
  assert.equal(c.token, d.token); assert.equal(d.snapshot.players.length, 2);
  const send = (token, type, data = {}) => store.command(code, token, { requestId: randomUUID(), version: store.get(code, token).version, round: store.get(code, token).round, type, ...data });
  send(a.token, 'role', { role: 'rabbit' });
  assert.throws(() => send(c.token, 'role', { role: 'rabbit' }), /친구가 고른/);
  assert.throws(() => send(a.token, 'start'), /모든 인물/);
});

test('host disconnect pauses shared state; reconnect retains role and needs explicit resume', () => {
  let time = 0;
  const store = new RoomStore({ clock: () => time });
  const { code, tokens, command } = session(store);
  command(0, 'action', { action: 'plead' }); command(0, 'advance');
  time = 13000;
  const paused = store.get(code, tokens[1]);
  assert.equal(paused.paused, true);
  assert.equal(paused.pauseReason, 'host-offline');
  assert.deepEqual(paused.attempt.actions, ['plead']);
  const restored = store.get(code, tokens[0]);
  assert.equal(restored.paused, true);
  assert.equal(restored.players.find(item => item.id === restored.me).role, 'rabbit');
  store.get(code, tokens[2]); store.get(code, tokens[3]);
  assert.equal(command(0, 'resume').paused, false);
});

test('an unavailable participant can be explicitly replaced and program actions use the common engine', () => {
  let time = 0;
  const store = new RoomStore({ clock: () => time });
  const { code, tokens, command } = session(store);
  command(0, 'action', { action: 'plead' }); command(0, 'advance');
  time = 13000; store.get(code, tokens[0]); store.get(code, tokens[2]); store.get(code, tokens[3]);
  const replaced = command(0, 'npc', { role: 'turtle' });
  assert.equal(replaced.players.find(item => item.role === 'turtle').npc, true);
  assert.throws(() => store.get(code, tokens[1]), error => error.status === 401);
  assert.deepEqual(command(0, 'program').attempt.actions, ['plead', 'request']);
});

test('confirmed actions survive server restart, duplicate replay, and a new round', () => {
  const directory = mkdtempSync(join(tmpdir(), 'iyagi-rooms-')), file = join(directory, 'rooms.json');
  try {
    let store = new RoomStore({ file });
    const { code, tokens } = session(store, { npc: true });
    const action = { requestId: randomUUID(), version: store.get(code, tokens[0]).version, round: store.get(code, tokens[0]).round, type: 'action', action: 'ask' };
    store.command(code, tokens[0], action);
    store = new RoomStore({ file });
    assert.equal(store.get(code, tokens[0]).paused, true);
    assert.deepEqual(store.command(code, tokens[0], action).attempt.actions, ['ask']);
    const send = (type, fields = {}) => store.command(code, tokens[0], { requestId: randomUUID(), version: store.get(code, tokens[0]).version, round: store.get(code, tokens[0]).round, type, ...fields });
    send('resume'); send('advance'); send('program'); send('advance'); send('program'); send('advance'); send('program');
    const end = send('advance'); assert.equal(end.attempt.stage, 'compare');
    send('done');
    const restarted = send('restart'); assert.equal(restarted.phase, 'lobby');
    assert.notEqual(restarted.round, end.round);
    assert.deepEqual(JSON.parse(readFileSync(file)).rooms[code].rounds[0].attempt.actions, ['ask', 'check', 'investigate', 'verify']);
  } finally { rmSync(directory, { recursive: true }); }
});

test('a failed disk write never publishes an unpersisted action', () => {
  const store = new RoomStore();
  const { code, tokens, command } = session(store);
  const before = store.get(code, tokens[0]);
  store.persist = () => { throw Error('disk unavailable'); };
  assert.throws(() => command(0, 'action', { action: 'ask' }), /disk unavailable/);
  assert.deepEqual(store.get(code, tokens[0]).attempt.actions, []);
  assert.equal(store.get(code, tokens[0]).version, before.version);
});

test('readiness can arrive concurrently, while a previous round cannot finish a new round', () => {
  const store = new RoomStore();
  const { code, tokens, command } = session(store);
  ['plead', 'check', 'listen', 'protect'].forEach((action, index) => { command(index, 'action', { action }); command(0, 'advance'); });
  const beforeDone = store.get(code, tokens[0]);
  const oldDone = { requestId: randomUUID(), round: beforeDone.round, version: beforeDone.version, type: 'done' };
  store.command(code, tokens[0], oldDone);
  assert.throws(() => command(0, 'restart'), /친구들이 마무리/);
  // Students submit from the same previously seen version.
  store.command(code, tokens[1], { ...oldDone, requestId: randomUUID() });
  store.command(code, tokens[2], { ...oldDone, requestId: randomUUID() });
  store.command(code, tokens[3], { ...oldDone, requestId: randomUUID() });
  const restarted = command(0, 'restart');
  assert.throws(() => store.command(code, tokens[0], { ...oldDone, requestId: randomUUID(), version: restarted.version }), /새 이야기가/);
  assert.equal(store.get(code, tokens[0]).players.find(player => player.host).done, false);
});

test('expired rooms are removed from persisted state', () => {
  let now = 0;
  const store = new RoomStore({ clock: () => now, ttlMs: 100 });
  const { snapshot } = seedLegacyRoom(store, input());
  now = 101; store.sweep();
  assert.equal(Object.keys(store.rooms).length, 0);
  assert.throws(() => store.room(snapshot.code), error => error.status === 404);
});

test('a program seat can be released for a new student in the lobby', () => {
  const store = new RoomStore();
  const { code, tokens, command } = session(store, { npc: true });
  ['ask', 'check', 'investigate', 'verify'].forEach((action, index) => { if (!index) command(0, 'action', { action }); else command(0, 'program'); command(0, 'advance'); });
  command(0, 'done'); command(0, 'restart'); command(0, 'release-npc', { role: 'turtle' });
  const joined = store.join(code, input('새친구'));
  assert.equal(joined.snapshot.players.length, 4);
  assert(!joined.snapshot.players.some(player => player.role === 'turtle'));
  assert.throws(() => store.command(code, joined.token, { type: 'release-npc', role: 'king', requestId: randomUUID(), version: joined.snapshot.version, round: joined.snapshot.round }), error => error.status === 403);
});

test('HTTP boundary authenticates rooms, rejects cross-origin writes, and serves only dist', async () => {
  const server = createServer({ store: new RoomStore() });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  try {
    const created = await fetch(`${origin}/api/rooms`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...input('한글별명'), protocol: 4, episode: 'palace-draft-v4' }) });
    assert.equal(created.status, 201);
    const { token, snapshot } = await created.json();
    assert.equal((await fetch(`${origin}/api/rooms/${snapshot.code}?protocol=4`)).status, 401);
    const state = await fetch(`${origin}/api/rooms/${snapshot.code}?protocol=4`, { headers: { Authorization: `Bearer ${token}` } });
    assert.equal((await state.json()).snapshot.players[0].nickname, '한글별명');
    const cross = await fetch(`${origin}/api/rooms`, { method: 'POST', headers: { Origin: 'http://elsewhere.test', 'Content-Type': 'application/json' }, body: JSON.stringify(input()) });
    assert.equal(cross.status, 403);
    assert.equal((await fetch(`${origin}/server.js`)).status, 404);
    assert.equal((await fetch(`${origin}/%zz`)).status, 404);
    assert.equal((await fetch(`${origin}/story-engine.js`)).status, 200);
    const video = await fetch(`${origin}/assets/landing-bg.mp4`, { headers: { Range: 'bytes=0-99' } });
    assert.equal(video.status, 206);
    assert.equal(video.headers.get('content-type'), 'video/mp4');
    assert.match(video.headers.get('content-range'), /^bytes 0-99\/\d+$/);
    assert.equal((await video.arrayBuffer()).byteLength, 100);
    assert.equal((await fetch(`${origin}/assets/landing-bg.mp4`, { headers: { Range: 'bytes=999999999-' } })).status, 416);
    assert.equal((await fetch(`${origin}/api/rooms`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '[]' })).status, 400);
    const split = await new Promise((resolve, reject) => {
      const request = httpRequest(`${origin}/api/rooms`, { method: 'POST', headers: { 'Content-Type': 'application/json' } }, response => {
        const chunks = []; response.on('data', chunk => chunks.push(chunk)); response.on('end', () => resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))));
      });
      request.on('error', reject);
      const bytes = Buffer.from(JSON.stringify({ ...input('한글조각'), protocol: 4, episode: 'palace-draft-v4' }));
      for (let i = 0; i < bytes.length; i++) request.write(bytes.subarray(i, i + 1));
      request.end();
    });
    assert.equal(split.snapshot.players[0].nickname, '한글조각');
  } finally { await new Promise(resolve => server.close(resolve)); }
});
