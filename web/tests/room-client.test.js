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
