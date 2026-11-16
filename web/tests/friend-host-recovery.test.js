import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { RoomStore } from '../server/room-store.js';
import { createServer } from '../server.js';
import { RoomClient } from '../dist/room-client.js';
import { friendHostRecoveryVersion, normalizeHostKey, newHostKey, hostKeyPattern } from '../dist/friend-host-key.js';
import { createClassroom } from '../server/classroom-store.js';
import { choiceScene } from '../dist/discussion-engine.js';

const key = 'ABCD-EFGH-JKMN';
const newInput = () => ({ nickname: '진행자', protocol: 4, episode: 'honggildong-v3', requestId: randomUUID(), hostRecoveryVersion: friendHostRecoveryVersion, hostKey: key });
const recovery = () => ({ hostKey: key, requestId: randomUUID() });
const status = value => error => error.status === value;
const progress = room => Object.fromEntries(['activityVersion', 'contentDigest', 'sharedRole', 'roster', 'round', 'beat', 'configEpoch', 'stage', 'submissions', 'acks', 'archivedRounds'].map(k => [k, structuredClone(room[k])]));
function fixture(options = {}, legacy = false) {
  const store = new RoomStore(options), input = newInput(); if (legacy) { delete input.hostKey; delete input.hostRecoveryVersion; }
  const host = store.create(input), code = host.snapshot.code, tokens = [host.token];
  for (let i = 1; i < 4; i++) tokens.push(store.join(code, { protocol: 4, requestId: randomUUID(), nickname: '친구' + i }).token);
  const get = i => store.get(code, tokens[i], 4);
  const send = (i, type, fields = {}) => { const s = get(i); return store.command(code, tokens[i], { type, protocol: 4, activityVersion: s.activityVersion, instanceId: s.instanceId, contentDigest: s.contentDigest, requestId: randomUUID(), round: s.round, beat: s.beat, configEpoch: s.configEpoch, version: s.version, ...fields }); };
  const start = () => { for (let i = 0; i < 4; i++) send(i, 'ready', { ready: true }); send(0, 'start'); };
  return { store, input, host, code, tokens, get, send, start };
}

test('new friend rooms store only a key hash; all participant snapshots keep the key and auth metadata private', () => {
  const f = fixture(); assert.equal(f.get(0).hostRecoveryVersion, friendHostRecoveryVersion);
  assert(!JSON.stringify(f.store.rooms).includes(key));
  for (let i = 0; i < 4; i++) { const value = JSON.stringify(f.get(i)); assert(!value.includes(key) && !value.includes('keyHash') && !value.includes('usedRequests')); }
  assert.equal(f.store.create(f.input).token, f.host.token);
  assert.throws(() => f.store.create({ ...f.input, hostKey: 'BCDE-FGHJ-KMNP' }), status(400));
  for (const input of [{ ...newInput(), hostKey: undefined }, { ...newInput(), hostRecoveryVersion: 'wrong' }, { ...newInput(), hostKey: '123456' }]) assert.throws(() => f.store.create(input), status(400));
  assert.match(newHostKey(), hostKeyPattern); assert.equal(normalizeHostKey(' abcd efgh jkmn '), key);
});

test('recovery retains the same host and every accepted choice; old tokens lose authority and a retry rotates nothing twice', () => {
  const f = fixture(); f.start(); const choices = choiceScene('honggildong-v3', 'gildong').choices;
  for (let i = 0; i < 4; i++) f.send(i, 'first', { action: choices[i % choices.length].id });
  const before = progress(f.store.rooms[f.code]), body = recovery(), oldToken = f.tokens[0];
  const value = f.store.recoverHost(f.code, body); f.tokens[0] = value.token;
  assert.equal(value.snapshot.me, f.host.snapshot.me); assert.equal(value.snapshot.host, true); assert.equal(value.snapshot.paused, true);
  assert.deepEqual(progress(f.store.rooms[f.code]), before); assert.notEqual(value.token, oldToken);
  assert.throws(() => f.store.get(f.code, oldToken, 4), e => e.status === 401 && /다른 기기/.test(e.message));
  const version = f.get(0).version; assert.equal(f.store.recoverHost(f.code, { ...body, hostKey: 'abcd efgh jkmn' }).token, value.token); assert.equal(f.get(0).version, version);
  assert.throws(() => f.store.create(f.input), status(409));
  f.send(0, 'resume'); for (let i = 0; i < 4; i++) f.send(i, 'discussion-done'); f.send(0, 'open-final');
  assert.equal(f.get(0).stage, 'final');
});

test('a later recovery wins; an earlier retry cannot regain its token or mutate the room', () => {
  const f = fixture(), first = recovery(), second = recovery();
  const a = f.store.recoverHost(f.code, first), b = f.store.recoverHost(f.code, second), before = JSON.stringify(f.store.rooms);
  assert.notEqual(a.token, b.token); assert.throws(() => f.store.get(f.code, a.token, 4), status(401));
  assert.throws(() => f.store.recoverHost(f.code, first), status(409)); assert.equal(JSON.stringify(f.store.rooms), before);
  assert.equal(f.store.recoverHost(f.code, second).token, b.token);
});

test('bounded recovery receipts never evict an old request and let it regain authority', () => {
  const f = fixture(), first = recovery(); f.store.recoverHost(f.code, first);
  let last;
  for (let i = 1; i < 64; i++) { last = recovery(); f.store.recoverHost(f.code, last); }
  const before = JSON.stringify(f.store.rooms);
  assert.throws(() => f.store.recoverHost(f.code, first), status(409));
  assert.throws(() => f.store.recoverHost(f.code, recovery()), status(409));
  assert.equal(f.store.recoverHost(f.code, last).token, f.store.rooms[f.code].players[0].token);
  assert.equal(JSON.stringify(f.store.rooms), before);
});

test('wrong keys, public code alone, ordinary six-digit recovery, old rooms, classrooms, closed and expired rooms cannot recover a host', () => {
  let time = 1000; const f = fixture({ clock: () => time }), before = JSON.stringify(f.store.rooms);
  for (const input of [{ requestId: randomUUID() }, { ...recovery(), hostKey: 'BCDE-FGHJ-KMNP' }, { ...recovery(), hostKey: '123456' }]) assert.throws(() => f.store.recoverHost(f.code, input), status(400));
  assert.equal(JSON.stringify(f.store.rooms), before);
  assert.throws(() => f.store.recoverHost('000000', recovery()), status(400)); assert(!f.store.hostRecoveryAttempts.has('000000'));
  const old = fixture({}, true); assert.throws(() => old.store.recoverHost(old.code, recovery()), status(400)); assert.equal(old.get(0).hostRecoveryVersion, undefined);
  const teacher = createClassroom(f.store, { episode: 'honggildong-v3', role: 'gildong', groups: 1, requestId: randomUUID() });
  assert.throws(() => f.store.recoverHost(teacher.snapshot.code, recovery()), status(400));
  f.send(0, 'leave'); assert.throws(() => f.store.recoverHost(f.code, recovery()), status(400));
  const expired = fixture({ clock: () => time }); time += 24 * 60 * 60 * 1000; assert.throws(() => expired.store.recoverHost(expired.code, recovery()), status(400));
});

test('wrong keys are throttled per room without changing data or locking out the correct key; the window expires', () => {
  let time = 0; const f = fixture({ clock: () => time }), before = JSON.stringify(f.store.rooms);
  const wrong = () => f.store.recoverHost(f.code, { ...recovery(), hostKey: 'BCDE-FGHJ-KMNP' });
  for (let i = 0; i < 8; i++) assert.throws(wrong, status(400));
  assert.throws(wrong, status(429)); assert.equal(JSON.stringify(f.store.rooms), before);
  // A friend who knows the room code and floods wrong keys cannot lock the real host out.
  const accepted = recovery(), first = f.store.recoverHost(f.code, accepted);
  assert.equal(first.snapshot.me, f.host.snapshot.me); assert.equal(f.store.hostRecoveryAttempts.size, 0);
  // Nor block the retry of an accepted recovery whose answer was lost: same request, same token, no second rotation.
  for (let i = 0; i < 9; i++) assert.throws(wrong, status(i < 8 ? 400 : 429));
  assert.equal(f.store.recoverHost(f.code, accepted).token, first.token);
  time = 10 * 60 * 1000; for (let i = 0; i < 9; i++) assert.throws(wrong, status(i < 8 ? 400 : 429));
  time = 20 * 60 * 1000; assert.throws(wrong, status(400));
});

test('disk failure preserves bytes, token and presence; recovery survives restart and corrupted metadata is never rewritten', () => {
  const dir = mkdtempSync(join(tmpdir(), 'iyagi-friend-host-'));
  try {
    const file = join(dir, 'rooms.json'), f = fixture({ file }); f.start();
    const before = JSON.stringify(f.store.rooms), bytes = readFileSync(file), seen = new Map(f.store.seen), persist = f.store.persist, body = recovery();
    f.store.persist = () => { throw Error('disk full'); }; assert.throws(() => f.store.recoverHost(f.code, body), /disk full/);
    assert.equal(JSON.stringify(f.store.rooms), before); assert.deepEqual(readFileSync(file), bytes); assert.deepEqual(f.store.seen, seen);
    f.store.persist = persist; const first = f.store.recoverHost(f.code, body), restarted = new RoomStore({ file });
    assert.equal(restarted.recoverHost(f.code, body).token, first.token); assert.throws(() => restarted.get(f.code, f.host.token, 4), status(401));
    const data = JSON.parse(readFileSync(file)); data.rooms[f.code].hostRecovery.keyHash = key;
    const bad = JSON.stringify(data); writeFileSync(file, bad); assert.throws(() => new RoomStore({ file }), /원본을 보존/); assert.equal(readFileSync(file, 'utf8'), bad);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('the real HTTP boundary handles concurrent device recovery and never gives a key in a GET', async () => {
  const f = fixture(), server = createServer({ store: f.store }); await new Promise(r => server.listen(0, '127.0.0.1', r));
  const origin = `http://127.0.0.1:${server.address().port}`;
  try {
    const post = body => fetch(`${origin}/api/rooms/${f.code}/host`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const responses = await Promise.all([post(recovery()), post(recovery())]); const values = await Promise.all(responses.map(r => r.json())); assert(responses.every(r => r.ok));
    const current = f.store.rooms[f.code].players.find(p => p.id === f.host.snapshot.me).token;
    assert.equal(values.filter(v => v.token === current).length, 1);
    for (const value of values) assert(!JSON.stringify(value).includes(key) && !JSON.stringify(value).includes('keyHash'));
    assert.equal((await fetch(`${origin}/api/rooms/${f.code}/host`)).status, 405);
    assert.equal((await fetch(`${origin}/api/rooms/${f.code}?protocol=4`, { headers: { Authorization: `Bearer ${f.tokens[1]}` } })).status, 200);
  } finally { server.closeAllConnections(); await new Promise(r => server.close(r)); }
});

test('the client keeps the exact create key and recovery request across lost replies/reload; forgetting rejects late recovery', async () => {
  const prior = globalThis.sessionStorage, values = new Map(); globalThis.sessionStorage = { getItem: k => values.get(k) || null, setItem: (k, v) => values.set(k, v), removeItem: k => values.delete(k) };
  try {
    const client = new RoomClient(), sent = []; client.start = () => {};
    client.request = async (url, options) => { sent.push(structuredClone(options.body)); throw Error('lost reply'); };
    assert.equal(await client.enter('create', '진행자', '', null, 'honggildong-v3'), false); const original = sent[0];
    assert.match(original.hostKey, hostKeyPattern); assert.equal(original.hostRecoveryVersion, friendHostRecoveryVersion);
    await client.retry(); assert.deepEqual(sent[1], original); client.forget();
    assert.equal(await client.recoverHost('123456', key), false); const body = structuredClone(client.pending.body);
    const reloaded = new RoomClient(); reloaded.start = () => {}; let received;
    reloaded.request = async (url, options) => { assert(url.endsWith('/host')); received = options.body; return { token: 'a'.repeat(64), snapshot: { code: '123456', version: 2, protocol: 4 } }; };
    assert.equal(await reloaded.retry(), true); assert.deepEqual(received, body); assert.equal(reloaded.session.hostKey, key); assert.equal(reloaded.pending, null);
    reloaded.forget(); let resolve; reloaded.request = () => new Promise(done => { resolve = done; }); const pending = reloaded.recoverHost('123456', key); reloaded.forget(); resolve({ token: 'b'.repeat(64), snapshot: { code: '123456', version: 3 } });
    assert.equal(await pending, false); assert.equal(reloaded.session, null);
  } finally { if (prior === undefined) delete globalThis.sessionStorage; else globalThis.sessionStorage = prior; }
});

test('after recovery the paused facilitator is told how to continue, and friends are told who will', async () => {
  const { discussionView } = await import('./render-room-content.mjs');
  const helpers = { title: (a, b) => `<h1>${a}${b}</h1>`, button: (a, b) => `<button data-action="${a}">${b}</button>`, roomButton: (a, b) => `<button data-command="${a}">${b}</button>`, escape: String, feedback: '', wrap: () => '' };
  const f = fixture(); f.start();
  const recovered = f.store.recoverHost(f.code, recovery());
  const host = discussionView(f.store.get(f.code, recovered.token, 4), helpers), friend = discussionView(f.get(1), helpers);
  assert.match(host, /새 기기로 돌아와 잠시 멈춰 두었어요\. .*‘진행 도움’에서 ‘계속하기’/); assert(!host.includes('진행자가 다시 열어요'));
  assert.match(host, /<summary>진행 도움<\/summary><button[^>]*data-command="resume"[^>]*>계속하기<\/button>/);
  assert.match(friend, /진행자가 다른 기기로 돌아왔어요\. 진행자가 다시 열어요\./); assert(!friend.includes('진행 도움'));
  f.store.command(f.code, recovered.token, { type: 'resume', protocol: 4, ...(s => ({ activityVersion: s.activityVersion, instanceId: s.instanceId, contentDigest: s.contentDigest, round: s.round, beat: s.beat, configEpoch: s.configEpoch, version: s.version }))(f.store.get(f.code, recovered.token, 4)), requestId: randomUUID() });
  f.store.command(f.code, recovered.token, { type: 'pause', protocol: 4, ...(s => ({ activityVersion: s.activityVersion, instanceId: s.instanceId, contentDigest: s.contentDigest, round: s.round, beat: s.beat, configEpoch: s.configEpoch, version: s.version }))(f.store.get(f.code, recovered.token, 4)), requestId: randomUUID() });
  assert.match(discussionView(f.store.get(f.code, recovered.token, 4), helpers), /잠시 멈췄어요\. 아래 ‘진행 도움’에서 ‘계속하기’/);
  assert.match(discussionView(f.get(2), helpers), /잠시 멈췄어요\. 진행자가 다시 열어요\./);
});
