import test from 'node:test';
import assert from 'node:assert/strict';
import { RoomClient } from '../dist/room-client.js';

test('leaving without a loaded snapshot does not lock later commands', async () => {
  const client = new RoomClient();
  client.session = { code: '123456', token: 'a'.repeat(64) };
  client.request = () => { throw Error('should not send without state'); };
  assert.equal(await client.command('leave'), false);
  assert.equal(client.busy, false);
  assert.equal(client.pending, null);
  client.busy = true; client.forget();
  assert.equal(client.busy, false);
  assert.equal(client.session, null);
});

test('a late response cannot reopen a forgotten room', async () => {
  const client = new RoomClient();
  const snapshot = { code: '123456', version: 1, round: 'round', phase: 'lobby', players: [], attempt: null };
  client.session = { code: '123456', token: 'a'.repeat(64) }; client.snapshot = snapshot;
  let resolve;
  client.request = () => new Promise(done => { resolve = done; });
  const pending = client.command('ready', { ready: true });
  client.forget(); resolve({ snapshot: { ...snapshot, version: 2 } });
  await pending;
  assert.equal(client.snapshot, null); assert.equal(client.session, null); assert.equal(client.busy, false);
});


test('late recovery cannot reopen a forgotten room and a new beat clears command errors', async () => {
  const client = new RoomClient(); let resolve;
  client.request = () => new Promise(done => { resolve = done; });
  const request = client.recover('123456', '123456'); client.forget();
  resolve({ token: 'new', snapshot: { code: '123456', version: 1 } }); await request;
  assert.equal(client.session, null); assert.equal(client.snapshot, null); assert.equal(client.busy, false);
  client.snapshot = { code: '123456', version: 1, beat: 1 }; client.errorKind = 'command'; client.error = 'old';
  client.accept({ code: '123456', version: 2, beat: 2 }); assert.equal(client.error, '');
});

test('forget clears failed pending locally, preserves generation defense and reports removal failure', async () => {
 const client = new RoomClient();
 const prior = globalThis.sessionStorage;
 globalThis.sessionStorage = { removeItem() { throw Error('denied'); } };
 try {
  client.session={code:'123456',token:'a'.repeat(64)};client.pending={kind:'command'};
  let requests=0; client.request=()=>{requests++;};
  client.forget();
  assert.equal(requests,0);assert.equal(client.session,null);assert.equal(client.pending,null);
  assert.match(client.storageWarning,/지우지 못.*새로고침/);
 } finally { if(prior===undefined)delete globalThis.sessionStorage;else globalThis.sessionStorage=prior; }
});


test('student recovery remembers its request across lost responses and reload', async () => {
  const prior = globalThis.sessionStorage, data = new Map();
  globalThis.sessionStorage = { getItem: k => data.get(k) ?? null, setItem: (k,v) => data.set(k,v), removeItem: k => data.delete(k) };
  try {
    const first = new RoomClient(); let sent;
    first.request = async (_path, { body }) => { sent = body; throw Error('response lost'); };
    assert.equal(await first.recover('123456', '654321'), false);
    assert.equal(first.pending?.entry, 'student-recover');
    const reloaded = new RoomClient(); reloaded.start = () => {};
    reloaded.request = async (path, { body }) => {
      assert.equal(path, '/api/rooms/123456/join'); assert.deepEqual(body, sent);
      return { token: 'a'.repeat(64), snapshot: { code: '123456', protocol: 8, version: 2 } };
    };
    assert.equal(await reloaded.retry(), true); assert.equal(reloaded.pending, null);
    assert.equal(data.has('iyagi-room-pending-v1'), false);
    assert.equal(reloaded.session.token, 'a'.repeat(64));
  } finally { if (prior === undefined) delete globalThis.sessionStorage; else globalThis.sessionStorage = prior; }
});


test('student recovery reuses an interrupted submission but separates a different code', async () => {
  const client = new RoomClient(), sent = [];
  client.request = async (_path, { body }) => { sent.push(body); throw Error('before send'); };
  await client.recover('123456', '654321'); await client.recover('123456', '654321');
  assert.deepEqual(sent[0], sent[1]);
  await client.recover('123456', '111111'); assert.notEqual(sent[2].requestId, sent[1].requestId);
  client.forget(); await client.recover('123456', '111111'); assert.notEqual(sent[3].requestId, sent[2].requestId);
});
