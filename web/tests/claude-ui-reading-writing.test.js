// Actual Claude UI review (2026-11-07): device-side rules of ClassReadingWriting that the browser run cannot isolate.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ClassReadingWriting, readingWritingPrefix } from '../dist/class-reading-writing.js';
import { readingWritingVersion } from '../dist/class-writing-policy.js';

const memory = () => { const m = new Map(); return { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), m }; };
const fakeRoom = (calls, { fail = false } = {}) => ({
  snapshot: { writingVersion: readingWritingVersion, classroom: true, code: '123456', instanceId: 'i', round: 1, me: 'p1', contentDigest: 'd', paused: false },
  session: { code: '123456', token: 't' }, connected: true, busy: false, pending: null,
  async request(path, { method = 'GET', body } = {}) { calls.push({ method, body }); if (method === 'POST' && fail) throw Object.assign(Error('net'), {}); return method === 'POST' ? { revision: 1, record: { revision: 1, reflections: [] } } : { revision: 0, record: null }; }
});
const flush = () => new Promise(r => setTimeout(r, 0));

test('finish without submitting holds the failed request: a new page load does not send it, an explicit click sends the same request', async () => {
  const disk = memory(), calls = [];
  const a = new ClassReadingWriting(fakeRoom(calls, { fail: true }), () => disk);
  a.change('p', { text: '보낼 글' });
  assert.equal(await a.submit(), false);
  const failed = calls.filter(c => c.method === 'POST').at(-1).body;
  // The skip click handler marks the entry held before finishing.
  const root = new EventTarget(); root.querySelector = () => null; root.querySelectorAll = () => [];
  a.mount(root, { redraw() {}, skip() {} });
  const target = { disabled: false, hasAttribute: n => n === 'data-class-writing-skip', dataset: {}, closest() { return this; } };
  const click = new Event('click'); Object.defineProperty(click, 'target', { value: target }); root.dispatchEvent(click);
  assert.equal(JSON.parse([...disk.m.values()][0]).held, true);
  const calls2 = [], b = new ClassReadingWriting(fakeRoom(calls2), () => disk);
  b.tools(); await flush(); await flush();
  assert.deepEqual(calls2.map(c => c.method), ['GET'], 'reload only reads the submitted record');
  assert.match(b.entry().status, /보내지 못한 글이 이 기기에 있어요/);
  assert.equal(await b.submit(), true);
  assert.equal(calls2.find(c => c.method === 'POST').body.requestId, failed.requestId, 'explicit send reuses the held request');
  assert.equal(b.entry().held, false); assert.equal(b.entry().pending, null);
});

test('a lost reply without "finish without submitting" is still resent by itself on reload', async () => {
  const disk = memory(), calls = [];
  const a = new ClassReadingWriting(fakeRoom(calls, { fail: true }), () => disk);
  a.change('p', { text: '글' }); await a.submit();
  const calls2 = [], b = new ClassReadingWriting(fakeRoom(calls2), () => disk);
  b.tools(); await flush(); await flush();
  assert.equal(calls2[0].method, 'POST');
});

test('the one short thought field moves its draft when the passage changes', () => {
  const disk = memory(), w = new ClassReadingWriting(fakeRoom([]), () => disk);
  w.short({ reading: { passageId: 'a' }, reflection: '생각' });
  w.short({ reading: { passageId: 'b' }, reflection: '생각' });
  assert.deepEqual(Object.keys(w.entry().drafts), ['b'], 'never submitted under a: draft dropped');
  w.entry().own = { reflections: [{ passage: 'b', text: '제출한 글' }] };
  w.short({ reading: { passageId: 'c' }, reflection: '생각' });
  assert.deepEqual(w.entry().drafts, { b: { text: '' }, c: { text: '생각' } }, 'already submitted under b: explicitly emptied, so it shows the clear notice');
  assert.equal(w.cleared().length, 1);
  assert(disk.getItem(readingWritingPrefix + w.context().id).includes('"c"'));
});
