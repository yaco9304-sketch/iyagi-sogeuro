import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { RoomStore } from '../server/room-store.js';
import { cloudHandler } from '../server/cloud-handler.js';
import { encodeCloudStore } from '../server/cloud-store.js';
import { createClassroom, joinClassroom } from '../server/classroom-store.js';
import { memoryPartitions, withPartitions, routeOf, splitLegacyState } from '../server/cloud-partitions.js';
import { ensembleVersion, ensembleWritingVersion } from '../dist/ensemble-content.js';

const protocol = 9;
async function fixture(t, backend = memoryPartitions(), options) {
  let transactions = 0;
  const spied = { ...backend, transaction(work) { transactions++; return backend.transaction(work); } };
  const server = http.createServer(cloudHandler((operation, request) => withPartitions(operation, request, spied, options)));
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  t.after(async () => { server.closeAllConnections(); await new Promise(done => server.close(done)); });
  const origin = `http://127.0.0.1:${server.address().port}`;
  const call = async (path, data, token) => {
    const response = await fetch(origin + path, { method: data === undefined ? 'GET' : 'POST',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      ...(data !== undefined ? { body: JSON.stringify(data) } : {}) });
    return { status: response.status, body: await response.json() };
  };
  return { backend, call, origin, transactions: () => transactions };
}
const classBody = (groups = 1, requestId = randomUUID()) => ({ episode: 'palace-draft-v4', role: 'rabbit', groups, activityVersion: ensembleVersion, writingVersion: ensembleWritingVersion, requestId });
async function playingClass(f) {
  const created = await f.call('/api/classes', classBody());
  assert.equal(created.status, 201);
  const { token, snapshot: { code } } = created.body, students = [];
  for (let i = 0; i < 4; i++) students.push((await f.call(`/api/classes/${code}/join`, { group: 1, nickname: `학생${i}`, protocol, requestId: randomUUID() })).body);
  const room = students[0].snapshot.code;
  const view = async i => (await f.call(`/api/rooms/${room}?protocol=${protocol}`, undefined, students[i].token)).body.snapshot;
  const send = async (i, type, extra) => {
    const { version, activityVersion, instanceId, contentDigest, round, beat, configEpoch } = await view(i);
    const result = await f.call(`/api/rooms/${room}/commands`, { protocol, type, requestId: randomUUID(), version, activityVersion, instanceId, contentDigest, round, beat, configEpoch, ...extra }, students[i].token);
    assert.equal(result.status, 200, JSON.stringify(result.body));
    return result.body.snapshot;
  };
  for (let i = 0; i < 4; i++) await send(i, 'ready', { ready: true });
  assert.equal((await f.call(`/api/classes/${code}/commands`, { type: 'start', requestId: randomUUID() }, token)).status, 200);
  return { code, token, room, students, view, send };
}

test('routes find their partition from the path, and creates from their request id', () => {
  assert.deepEqual(routeOf({ method: 'GET', pathname: '/api/classes/123456', body: null }), { kind: 'code', code: '123456', read: true });
  assert.deepEqual(routeOf({ method: 'POST', pathname: '/api/rooms/654321/commands', body: {} }), { kind: 'code', code: '654321', read: false });
  assert.deepEqual(routeOf({ method: 'POST', pathname: '/api/classes', body: { requestId: 'abc' } }), { kind: 'create', alias: 'class-req:abc' });
  assert.deepEqual(routeOf({ method: 'POST', pathname: '/api/rooms', body: { requestId: 'abc' } }), { kind: 'create', alias: 'room-req:abc' });
  assert.equal(routeOf({ method: 'GET', pathname: '/api/maintenance' }).kind, 'maintenance');
  assert.equal(routeOf({ method: 'GET', pathname: '/api/other' }).kind, 'none');
});

test('a class and its group rooms live in one partition; polling reads take no write transaction', async t => {
  const f = await fixture(t), lesson = await playingClass(f);
  const { db } = f.backend;
  assert.equal(db.partitions.size, 1);
  assert.equal(db.codes.get(lesson.code), lesson.code);
  assert.equal(db.codes.get(lesson.room), lesson.code);
  const actor = (await lesson.view(0)).current.actor, scene = (await lesson.view(actor)).current;
  const before = f.transactions();
  for (let i = 0; i < 4; i++) await lesson.view(i);
  const teacher = await f.call(`/api/classes/${lesson.code}`, undefined, lesson.token);
  assert.equal(teacher.status, 200);
  assert.equal(teacher.body.snapshot.groups[0].players.every(p => p.connected), true, 'presence written by polls is read back');
  assert.equal(f.transactions(), before, 'GETs ran without a locked write');
  const changed = await lesson.send(actor, 'ensemble-action', { action: scene.choices[0].id, ensembleRevision: scene.revision });
  assert.equal((await lesson.view(actor)).current.revision, changed.current.revision);
  assert(f.transactions() > before);
});

test('a classroom create can read its request again after a code reservation conflict', async t => {
  const memory = memoryPartitions();
  let claims = 0;
  const backend = {
    ...memory,
    transaction(work) {
      return memory.transaction(tx => work({
        ...tx,
        async claim(codes, id) {
          claims++;
          return claims === 1 ? false : tx.claim(codes, id);
        },
      }));
    },
  };
  const f = await fixture(t, backend);
  const body = classBody(2);
  const created = await f.call('/api/classes', body);
  assert.equal(created.status, 201, JSON.stringify(created.body));
  assert.equal(f.transactions(), 2);
  assert.equal(claims, 2);
  assert.equal(created.body.snapshot.groups.length, 2);
  assert.equal(backend.db.partitions.size, 1);
  assert.equal(backend.db.codes.get(`class-req:${body.requestId}`), created.body.snapshot.code);
});

test('the room cap is per class: thirty ten-group classes open, and a class code never collides', async t => {
  const f = await fixture(t);
  const codes = [];
  for (let i = 0; i < 30; i++) {
    const created = await f.call('/api/classes', classBody(10));
    assert.equal(created.status, 201, JSON.stringify(created.body));
    codes.push(created.body.snapshot.code);
  }
  assert.equal(new Set(codes).size, 30);
  assert.equal(f.backend.db.partitions.size, 30);
  assert.equal([...f.backend.db.codes.keys()].filter(code => /^\d{6}$/.test(code)).length, 30 * 11);
});

test('the total of active partitions is bounded, and a duplicate create returns the first class', async t => {
  const f = await fixture(t, memoryPartitions(), { limit: 2 });
  const body = classBody();
  const [first, again] = await Promise.all([f.call('/api/classes', body), f.call('/api/classes', body)]);
  assert.equal(first.body.token, again.body.token);
  assert.equal(f.backend.db.partitions.size, 1);
  assert.equal((await f.call('/api/rooms', { nickname: '친구방', episode: 'palace-draft-v4', protocol: 4, requestId: randomUUID() })).status, 201);
  const refused = await f.call('/api/classes', classBody());
  assert.equal(refused.status, 503);
  assert.equal(f.backend.db.partitions.size, 2);
});

test('an expired class is dropped by a read or by maintenance', async t => {
  const previous = process.env.CRON_SECRET;
  process.env.CRON_SECRET = 'partition-test';
  t.after(() => { if (previous === undefined) delete process.env.CRON_SECRET; else process.env.CRON_SECRET = previous; });
  const f = await fixture(t);
  const a = (await f.call('/api/classes', classBody())).body, b = (await f.call('/api/classes', classBody())).body;
  const expire = code => { const p = f.backend.db.partitions.get(code); for (const v of [...Object.values(p.payload.saved.classrooms), ...Object.values(p.payload.saved.rooms)]) v.retentionUntil = Date.now() - 1; p.expiresAt = Date.now() - 1; };
  expire(a.snapshot.code);
  assert.equal((await f.call(`/api/classes/${a.snapshot.code}`, undefined, a.token)).status, 404);
  assert(!f.backend.db.partitions.has(a.snapshot.code));
  assert(![...f.backend.db.codes.values()].includes(a.snapshot.code));
  expire(b.snapshot.code);
  assert.equal((await fetch(`${f.origin}/api/maintenance`, { headers: { Authorization: 'Bearer partition-test' } })).status, 204);
  assert.equal(f.backend.db.partitions.size, 0);
  assert.equal(f.backend.db.codes.size, 0);
});

function legacyPayload() {
  const store = new RoomStore();
  const lessons = [0, 1].map(() => createClassroom(store, { ...classBody(2), teacherKey: 'ABCD-EFGH-JKMN' }));
  const pupil = joinClassroom(store, lessons[0].snapshot.code, { group: 1, nickname: '옛학생', protocol, requestId: randomUUID() });
  const friend = store.create({ nickname: '친구', protocol: 4, episode: 'palace-draft-v4', requestId: randomUUID() });
  store.seen.set(store.rooms[pupil.snapshot.code].players[0].id, Date.now());
  store.recoveryAttempts.set(friend.snapshot.code, { startedAt: Date.now(), count: 2 });
  return { payload: JSON.parse(JSON.stringify(encodeCloudStore(store))), lessons, pupil, friend };
}

test('the old single row is split into partitions once, lazily, idempotently, and left unchanged', async t => {
  const legacy = legacyPayload(), original = structuredClone(legacy.payload);
  const parts = splitLegacyState(legacy.payload);
  assert.deepEqual(parts.map(p => p.id).sort(), [...legacy.lessons.map(l => l.snapshot.code), legacy.friend.snapshot.code].sort());
  const backend = memoryPartitions({ legacy: legacy.payload }), f = await fixture(t, backend);
  const lesson = legacy.lessons[0];
  const teacher = await f.call(`/api/classes/${lesson.snapshot.code}`, undefined, lesson.token);
  assert.equal(teacher.status, 200, 'old classes are readable after the lazy migration');
  assert.equal(teacher.body.snapshot.groups[0].players[0].nickname, '옛학생');
  assert.equal((await f.call(`/api/rooms/${legacy.pupil.snapshot.code}?protocol=${protocol}`, undefined, legacy.pupil.token)).status, 200);
  assert.equal((await f.call(`/api/rooms/${legacy.friend.snapshot.code}?protocol=4`, undefined, legacy.friend.token)).status, 200);
  const friendPart = backend.db.partitions.get(legacy.friend.snapshot.code).payload;
  assert.deepEqual(friendPart.recoveryAttempts.map(([code]) => code), [legacy.friend.snapshot.code]);
  assert.equal(backend.db.partitions.size, 3);
  assert.equal(backend.db.codes.get(`class-req:${original.saved.classrooms[lesson.snapshot.code].createKey}`), lesson.snapshot.code);
  // A rerun after a partition changed keeps the newer partition and adds nothing.
  backend.db.partitions.get(lesson.snapshot.code).payload.saved.classrooms[lesson.snapshot.code].version = 99;
  backend.db.meta.clear();
  await backend.prepare();
  await backend.prepare();
  assert.equal(backend.db.partitions.size, 3);
  assert.equal(backend.db.partitions.get(lesson.snapshot.code).payload.saved.classrooms[lesson.snapshot.code].version, 99);
  assert.deepEqual(legacy.payload, original, 'the old row is read, never rewritten');
  assert.throws(() => splitLegacyState({ cloudVersion: 999 }), /Unsupported cloud state/);
});
