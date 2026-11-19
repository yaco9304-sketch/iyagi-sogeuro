import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { Readable } from 'node:stream';
import { RoomStore } from '../server/room-store.js';
import { cloudHandler } from '../server/cloud-handler.js';
import { encodeCloudStore, decodeCloudStore, withCloudStore } from '../server/cloud-store.js';
import { seedLegacyRoom } from './legacy-room.js';
import { dialogueDefinitions } from '../dist/dialogue-activity.js';
import { writingVersion } from '../server/class-writing-store.js';
import { ensembleWritingVersion } from '../dist/ensemble-content.js';

// JSONB emits object keys in increasing UTF-8 byte length and then byte order.
function jsonbRoundTrip(value) {
  if (Array.isArray(value)) return value.map(jsonbRoundTrip);
  if (!value || typeof value !== 'object') return value;
  const entries = Object.entries(value).sort(([left], [right]) => Buffer.byteLength(left) - Buffer.byteLength(right) || Buffer.compare(Buffer.from(left), Buffer.from(right)));
  return Object.fromEntries(entries.map(([key, item]) => [key, jsonbRoundTrip(item)]));
}
function persistedTransactions(serialize = structuredClone) {
  let payload = null;
  return { transaction: async operation => {
    const store = decodeCloudStore(structuredClone(payload));
    store.sweep();
    const result = await operation(store);
    payload = serialize(encodeCloudStore(store));
    return result;
  }, saved: () => structuredClone(payload) };
}

async function httpFixture(t, serialize) {
  const persistence = persistedTransactions(serialize);
  const server = http.createServer(cloudHandler(persistence.transaction));
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  t.after(async () => { server.closeAllConnections(); await new Promise(done => server.close(done)); });
  const origin = `http://127.0.0.1:${server.address().port}`;
  const call = async (path, data, token) => {
    const response = await fetch(origin + path, { method: data === undefined ? 'GET' : 'POST',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      ...(data !== undefined ? { body: JSON.stringify(data) } : {}) });
    return { status: response.status, body: await response.json() };
  };
  return { origin, call, ...persistence };
}

test('cloud requests share classroom state, readiness, submitted writing and deletion without leaking it to peers', async t => {
  const f = await httpFixture(t), d = dialogueDefinitions['gildong-dialogue-v1'];
  const created = await f.call('/api/classes', { episode: d.episode, role: d.role, activityVersion: d.activityVersion,
    groups: 1, writingVersion, rosterVersion: 'class-roster-v1', teacherKey: 'ABCD-EFGH-JKMN', requestId: randomUUID() });
  assert.equal(created.status, 201);
  const teacher = created.body, code = teacher.snapshot.code, students = [];
  for (let i = 0; i < 4; i++) {
    const joined = await f.call(`/api/classes/${code}/join`, { group: 1, nickname: `학생${i}`, protocol: 7, requestId: randomUUID() });
    assert.equal(joined.status, 200); students.push(joined.body);
  }
  const current = async i => {
    const state = await f.call(`/api/rooms/${students[i].snapshot.code}?protocol=7`, undefined, students[i].token);
    assert.equal(state.status, 200); return state.body.snapshot;
  };
  const command = async (i, type, fields = {}) => {
    const state = await current(i);
    const sent = await f.call(`/api/rooms/${state.code}/commands`, { type, protocol: 7,
      requestId: randomUUID(), version: state.version, round: state.round, beat: state.beat,
      configEpoch: state.configEpoch, activityVersion: state.activityVersion,
      instanceId: state.instanceId, contentDigest: state.contentDigest, ...fields }, students[i].token);
    assert.equal(sent.status, 200, JSON.stringify(sent.body));
    return sent.body.snapshot;
  };
  const teacherCommand = async type => {
    const result = await f.call(`/api/classes/${code}/commands`, { type, requestId: randomUUID() }, teacher.token);
    assert.equal(result.status, 200); return result;
  };
  for (let i = 0; i < 4; i++) await command(i, 'ready', { ready: true });
  await teacherCommand('start');
  for (let i = 0; i < 4; i++) await command(i, 'first', { action: 'g-name' });
  for (let i = 0; i < 4; i++) await command(i, 'discussion-done');
  for (let i = 0; i < 4; i++) await command(i, 'final', { action: 'g-name' });
  const state = await current(0);
  assert.equal(state.paused, false, 'recreating a function store must not pause every request');
  const submission = { requestId: randomUUID(), round: state.round, contentDigest: d.digest, expectedRevision: 0,
    speeches: [{ requestId: state.current.dialogue.actions[0].requestId, text: '클라우드 검증용 내 말' }],
    reflections: { [d.work.readings[0].passage]: '원작을 읽은 클라우드 감상' } };
  const submitted = await f.call(`/api/rooms/${state.code}/writing`, submission, students[0].token);
  assert.equal(submitted.status, 200); assert.equal(submitted.body.revision, 1);
  const repeated = await f.call(`/api/rooms/${state.code}/writing`, submission, students[0].token);
  assert.equal(repeated.body.revision, 1);
  const teacherRead = await f.call(`/api/classes/${code}/writing`, undefined, teacher.token);
  assert.equal(teacherRead.body.records[0].speeches[0].text, '클라우드 검증용 내 말');
  assert(!JSON.stringify(await current(1)).includes('클라우드 검증용'));
  const forbidden = await f.call(`/api/classes/${code}/writing`, undefined, students[1].token);
  assert.equal(forbidden.status, 401);
  await teacherCommand('close');
  const deleted = await f.call(`/api/classes/${code}/writing/delete`, { requestId: randomUUID() }, teacher.token);
  assert.equal(deleted.status, 200);
  assert.equal((await f.call(`/api/classes/${code}/writing`, undefined, teacher.token)).body.records.length, 0);
});

for (const activityVersion of ['ensemble-v3', 'ensemble-v4']) {
  test(`cloud resumes a playing ${activityVersion} class and validates its persisted event through JSONB key ordering`, async t => {
    const f = await httpFixture(t, jsonbRoundTrip), protocol = 9;
    const created = await f.call('/api/classes', { episode: 'palace-draft-v4', role: 'rabbit', groups: 1, activityVersion, writingVersion: ensembleWritingVersion, requestId: randomUUID() });
    assert.equal(created.status, 201);
    const { token, snapshot: { code } } = created.body;
    const students = [];
    for (let i = 0; i < 4; i++) {
      const joined = await f.call(`/api/classes/${code}/join`, { group: 1, nickname: `학생${i}`, protocol, requestId: randomUUID() });
      assert.equal(joined.status, 200);
      students.push(joined.body);
    }
    const room = students[0].snapshot.code;
    const current = async actor => {
      const view = await f.call(`/api/rooms/${room}?protocol=${protocol}`, undefined, students[actor].token);
      assert.equal(view.status, 200, JSON.stringify(view.body));
      return view.body.snapshot;
    };
    const send = async (actor, type, extra) => {
      const { version, activityVersion, instanceId, contentDigest, round, beat, configEpoch } = await current(actor);
      const result = await f.call(`/api/rooms/${room}/commands`, { protocol, type, requestId: randomUUID(), version, activityVersion, instanceId, contentDigest, round, beat, configEpoch, ...extra }, students[actor].token);
      assert.equal(result.status, 200, JSON.stringify(result.body));
      return result.body.snapshot;
    };
    for (let actor = 0; actor < 4; actor++) await send(actor, 'ready', { ready: true });
    assert.equal((await f.call(`/api/classes/${code}/commands`, { type: 'start', requestId: randomUUID() }, token)).status, 200);
    const actor = (await current(0)).current.actor;
    const scene = (await current(actor)).current;
    const changed = await send(actor, 'ensemble-action', { action: scene.choices[0].id, ensembleRevision: scene.revision });
    const teacher = await f.call(`/api/classes/${code}`, undefined, token);
    assert.equal(teacher.status, 200, JSON.stringify(teacher.body));
    assert.equal((await current(actor)).current.revision, changed.current.revision);
    assert.equal(teacher.body.snapshot.groups[0].ensemble.pairs.length, 2);
    const corrupt = f.saved();
    corrupt.saved.rooms[room].worlds[0].events[0].label = '변조된 기록';
    assert.throws(() => decodeCloudStore(corrupt), /역할 분담 기록을 읽지 못했어요/);
  });
}

test('cloud restoration retains connection timestamps and recovery limits; local restoration still pauses running rooms', () => {
  const store = new RoomStore(), created = seedLegacyRoom(store, { protocol: 3, nickname: '진행자', requestId: randomUUID() });
  const code = created.snapshot.code, room = store.rooms[code];
  room.phase = 'playing'; room.paused = false;
  store.seen.set(room.hostId, Date.now());
  store.recoveryAttempts.set(code, { startedAt: Date.now(), count: 3 });
  store.hostRecoveryAttempts.set(code, { since: Date.now(), count: 2 });
  const payload = structuredClone(encodeCloudStore(store)), restored = decodeCloudStore(payload);
  assert.equal(restored.rooms[code].paused, false);
  assert.equal(restored.connected(room.players[0]), true);
  assert.deepEqual(restored.recoveryAttempts.get(code), store.recoveryAttempts.get(code));
  assert.deepEqual(restored.hostRecoveryAttempts.get(code), store.hostRecoveryAttempts.get(code));
  assert.equal(new RoomStore({ snapshot: payload.saved }).rooms[code].paused, true);
  assert.throws(() => decodeCloudStore({ cloudVersion: 999 }), /Unsupported cloud state/);
});

test('Vercel-parsed bodies and rewritten API paths work; malformed and oversized input is rejected', async () => {
  const persistence = persistedTransactions(), handler = cloudHandler(persistence.transaction);
  async function invoke(body, headers = {}) {
    let result;
    await handler(Object.assign(Readable.from([]), { method: 'POST', url: '/api/index?__iyagi_api_path=/api/rooms',
      headers: { host: 'example.test', 'content-type': 'application/json', ...headers }, body }),
    { writeHead(status) { result = { status }; }, end(text) { result.body = JSON.parse(text); } });
    return result;
  }
  assert.equal((await invoke({ nickname: '첫방', episode: 'palace-draft-v4', protocol: 4, requestId: randomUUID() })).status, 201);
  assert.equal((await invoke('broken JSON')).status, 400);
  assert.equal((await invoke({ nickname: '이름' }, { origin: 'https://evil.test' })).status, 403);
  assert.equal((await invoke('가'.repeat(30000))).status, 413);
});

test('database failure never sends an acknowledged create response or sensitive connection details', async t => {
  const f = http.createServer(cloudHandler(async operation => {
    await operation(new RoomStore()); throw new Error('postgres://private-password@internal-host');
  }));
  await new Promise(done => f.listen(0, '127.0.0.1', done));
  t.after(async () => { f.closeAllConnections(); await new Promise(done => f.close(done)); });
  const response = await fetch(`http://127.0.0.1:${f.address().port}/api/rooms`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nickname: '실패검사', episode: 'palace-draft-v4', protocol: 4, requestId: randomUUID() }),
  });
  assert.equal(response.status, 503);
  assert(!JSON.stringify(await response.json()).includes('private-password'));
});

test('failed state transitions roll back on the same SQL client and always release the connection', async () => {
  const statements = []; let released = false;
  const client = { query: async sql => {
    statements.push(sql);
    return { rows: [{ payload: null }] };
  }, release: () => { released = true; } };
  await assert.rejects(withCloudStore(async () => { throw Error('transition failed'); },
    { database: { connect: async () => client }, key: 'test' }), /transition failed/);
  assert.equal(statements.at(-1), 'ROLLBACK'); assert(!statements.includes('COMMIT')); assert(released);
});

test('scheduled expiration accepts only the configured secret and never exposes stored records', async t => {
  const previous = process.env.CRON_SECRET;
  process.env.CRON_SECRET = 'local-test-secret';
  t.after(() => { if (previous === undefined) delete process.env.CRON_SECRET; else process.env.CRON_SECRET = previous; });
  let operations = 0;
  const server = http.createServer(cloudHandler(async operation => { operations++; return operation(new RoomStore()); }));
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  t.after(async () => { server.closeAllConnections(); await new Promise(done => server.close(done)); });
  const url = `http://127.0.0.1:${server.address().port}/api/maintenance`;
  assert.equal((await fetch(url)).status, 401); assert.equal(operations, 0);
  const valid = await fetch(url, { headers: { Authorization: 'Bearer local-test-secret' } });
  assert.equal(valid.status, 204); assert.equal(await valid.text(), ''); assert.equal(operations, 1);
});
