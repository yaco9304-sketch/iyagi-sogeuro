import test from 'node:test';
import assert from 'node:assert/strict';
import { ClassReadingWriting, readingWritingPrefix } from '../dist/class-reading-writing.js';
import { readingWritingVersion } from '../dist/class-writing-policy.js';

const memory = () => { const map = new Map(); return { map, getItem: k => map.get(k) ?? null, setItem: (k, v) => map.set(k, v), removeItem: k => map.delete(k) }; };
function fixture(storage = memory()) {
  let own = null, drop = false, delay = null;
  const requests = [], receipts = new Map();
  const room = { session: { code: '123456', token: 'student-token' }, connected: true, busy: false, pending: null,
    snapshot: { writingVersion: readingWritingVersion, classroom: '654321', code: '123456', instanceId: 'instance', round: 'round', me: 'student0', contentDigest: 'edition', paused: false },
    async request(path, { method = 'GET', body } = {}) {
      requests.push({ path, method, body: structuredClone(body) });
      if (method === 'GET') { if (delay) await delay; return { record: own, revision: own?.revision || 0 }; }
      if (!receipts.has(body.requestId)) {
        const named = Object.fromEntries((own?.reflections || []).map(r => [r.passage, r]));
        for (const [id, value] of Object.entries(body.reflections)) named[id] = { passage: id, title: id, text: value.text };
        own = { revision: (own?.revision || 0) + 1, speeches: [], reflections: Object.values(named) }; receipts.set(body.requestId, own.revision);
      }
      if (drop) { drop = false; throw Error('lost reply'); }
      return { record: own, revision: own.revision };
    },
  };
  return { room, storage, requests, client: new ClassReadingWriting(room, () => storage), lost: () => { drop = true; }, delay: promise => { delay = promise; }, own: () => own };
}

test('writing stays local until explicit submit; pending copy survives a lost reply and reload sends the exact same request', async () => {
  const f = fixture(); f.client.change('reflection:change', { text: '확정할 생각' });
  assert.equal(f.requests.length, 0); f.lost();
  assert.equal(await f.client.submit(), false); assert.equal(f.own().revision, 1);
  const body = f.requests.find(r => r.method === 'POST').body;
  f.client.change('reflection:change', { text: '실패 뒤 다시 고친 글' });
  const reload = new ClassReadingWriting(f.room, () => f.storage);
  assert.equal(await reload.submit({ resendOnly: true }), true);
  assert.equal(f.own().revision, 1); assert.equal(f.own().reflections[0].text, '확정할 생각');
  assert.deepEqual(f.requests.filter(r => r.method === 'POST').map(r => r.body), [body, body]);
  assert.equal(reload.value('reflection:change'), '실패 뒤 다시 고친 글');
  assert.equal(reload.entry().pending, null);
});

test('a submission freezes the words at the click; typing while awaiting GET remains an unsubmitted draft', async () => {
  const f = fixture(); let release; const gate = new Promise(r => { release = r; }); f.delay(gate);
  f.client.change('decision', { text: '누른 순간의 글' });
  const sending = f.client.submit();
  f.client.change('decision', { text: '누른 뒤에 쓴 초안' }); release();
  assert.equal(await sending, true);
  assert.equal(f.own().reflections[0].text, '누른 순간의 글');
  assert.equal(f.client.value('decision'), '누른 뒤에 쓴 초안'); assert.match(f.client.entry().status, /다시 제출해야/);
});

test('fresh-device blank sends no clearing field; only deliberately emptied writing clears the named passage', async () => {
  const f = fixture(); f.client.change('decision', { text: '이미 제출한 글' }); await f.client.submit();
  const next = new ClassReadingWriting(f.room, () => memory());
  // One persistent fresh storage object, as a fresh browser would provide.
  const disk = memory(); next.storage = () => disk;
  await next.load(); assert.equal(next.value('decision'), '');
  await next.submit();
  assert.deepEqual(f.requests.filter(r => r.method === 'POST').at(-1).body.reflections, {});
  assert.equal(f.own().reflections[0].text, '이미 제출한 글');
  next.change('decision', { text: '' }); assert.equal(next.cleared().length, 1); await next.submit();
  assert.equal(f.own().reflections[0].text, '');
});

test('room/round/participant isolation and device-only clearing preserve server writing', async () => {
  const f = fixture(); f.client.change('decision', { text: '학생0 글' }); await f.client.submit();
  const entry = f.client.entry(); f.room.snapshot = { ...f.room.snapshot, me: 'student1' }; assert.equal(f.client.value('decision'), '');
  f.room.snapshot = { ...f.room.snapshot, me: 'student0', round: 'next-round' }; assert.equal(f.client.value('decision'), '');
  f.room.snapshot = { ...f.room.snapshot, round: 'round' }; assert.equal(f.client.entry(), entry);
  const revision = f.own().revision; assert.equal(f.client.clear(), true);
  assert.equal(f.client.value('decision'), ''); assert.equal(f.own().revision, revision); assert.equal(f.own().reflections[0].text, '학생0 글');
});

test('an in-flight submit or own-record load cannot act in a different participant context', async () => {
  const f = fixture(); let release;
  const gate = new Promise(r => { release = r; }); f.delay(gate);
  f.client.change('decision', { text: '첫 학생의 글' });
  const firstEntry = f.client.entry(), pending = f.client.submit();
  f.room.snapshot = { ...f.room.snapshot, me: 'other-student' };
  f.room.session = { ...f.room.session, token: 'other-token' };
  release(); assert.equal(await pending, false);
  assert.equal(f.requests.filter(r => r.method === 'POST').length, 0);
  assert.equal(f.client.entry().own, null); assert.deepEqual(f.client.entry().drafts, {});
  assert.equal(firstEntry.drafts.decision.text, '첫 학생의 글');

  const a = fixture(); a.client.change('decision', { text: '이미 제출한 첫 학생 글' }); await a.client.submit();
  let loaded; a.delay(new Promise(r => { loaded = r; }));
  let redraws = 0; a.client.redraw = () => { redraws++; };
  const loading = a.client.load(); a.room.snapshot = { ...a.room.snapshot, me: 'new-student' };
  loaded(); await loading;
  assert.equal(a.client.entry().own, null); assert.equal(redraws, 0, 'old response does not draw another student’s submission');
});

test('corrupt records and concurrent tab writes are preserved; failed storage removal never claims success', () => {
  const f = fixture(), key = readingWritingPrefix + f.client.context().id;
  f.storage.setItem(key, 'broken old data'); assert.equal(f.client.entry().preserve, true);
  f.client.change('decision', { text: '내보낼 글' }); assert.equal(f.storage.getItem(key), 'broken old data');
  assert.equal(f.client.clear(), false); assert.match(f.client.entry().warning, /지우지 못했어요/);
  const a = fixture(), b = new ClassReadingWriting(a.room, () => a.storage); a.client.entry(); b.entry();
  b.change('decision', { text: '다른 창의 글' }); const written = a.storage.getItem(readingWritingPrefix + b.context().id);
  a.client.change('decision', { text: '이 창의 글' });
  assert.equal(a.storage.getItem(readingWritingPrefix + b.context().id), written); assert.match(a.client.entry().warning, /다른 창/);
});

test('old classes, private notes and unrelated stored records are never scanned or uploaded', async () => {
  const f = fixture(); f.storage.setItem('iyagi-reading-note-v1:private', 'PRIVATE_NOTE');
  f.storage.setItem('iyagi-attempts-v1', 'OLD_SOLO_WRITING');
  f.client.change('reflection:change', { text: '낼 글' }); await f.client.submit();
  const sent = JSON.stringify(f.requests); assert(!sent.includes('PRIVATE_NOTE') && !sent.includes('OLD_SOLO_WRITING'));
  f.room.snapshot.writingVersion = undefined; assert.equal(await f.client.submit(), false); assert.equal(f.client.enabled, false);
});
