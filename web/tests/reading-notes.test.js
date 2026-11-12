import test from 'node:test';
import assert from 'node:assert/strict';
import { ReadingNotes } from '../dist/reading-notes.js';
const storage = () => { const data = new Map(); return { getItem: k => data.get(k) ?? null, setItem: (k,v) => data.set(k,v), removeItem: k => data.delete(k) }; };
test('private notes survive reload, isolate attempts/questions and can be deleted', () => {
  const disk = storage(), a = new ReadingNotes(() => disk);
  const passage = { page: 'o07', title: '천사의 선택', start: 0, end: 3, text: '대목' };
  assert(a.update('attempt-a','reflection:value',{ memo: '내 해석', passage }));
  const b = new ReadingNotes(() => disk);
  assert.equal(b.entry('attempt-a','reflection:value').note.memo,'내 해석');
  assert.equal(b.entry('attempt-a','decision').note.memo,'');
  assert.equal(b.entry('attempt-b','reflection:value').note.memo,'');
  assert(b.clear('attempt-a','reflection:value'));
  assert.equal(new ReadingNotes(() => disk).entry('attempt-a','reflection:value').note.memo,'');
});
test('unreadable stored data is preserved; quota and deletion failures are explicit', () => {
  const disk = storage(), notes = new ReadingNotes(() => disk), key = notes.key('a','decision');
  disk.setItem(key,'broken-original');
  assert(!notes.update('a','decision',{memo:'temporary'})); assert.equal(disk.getItem(key),'broken-original');
  assert(notes.entry('a','decision').warning);
  assert(notes.clear('a','decision')); assert(notes.update('a','decision',{memo:'new'}));
  disk.setItem = () => { throw Error('quota'); }; assert(!notes.update('a','decision',{memo:'unsaved'}));
  assert.equal(notes.entry('a','decision').note.memo,'unsaved'); assert(notes.entry('a','decision').warning);
  disk.removeItem = () => { throw Error('denied'); }; assert(!notes.clear('a','decision')); assert(notes.entry('a','decision').warning);
});

test('memory-only solo notes cannot leak to a new reading and create no storage keys', () => {
  const notes = new ReadingNotes(); assert(notes.update('solo','decision',{memo:'첫 경로'}));
  assert.equal(new ReadingNotes().entry('solo','decision').note.memo,'');
  assert(notes.clear('solo','decision')); assert.equal(notes.entry('solo','decision').note.memo,'');
});
test('concurrent tab writes cannot resurrect a removed note or overwrite another tab', () => {
  const disk = storage(), a = new ReadingNotes(()=>disk), b = new ReadingNotes(()=>disk);
  a.entry('room','decision'); b.entry('room','decision');
  assert(a.update('room','decision',{memo:'A'})); assert(!b.update('room','decision',{memo:'B'}));
  assert.equal(JSON.parse(disk.getItem(a.key('room','decision'))).memo,'A');
  assert(new ReadingNotes(()=>disk).clear('room','decision')); assert(!a.update('room','decision',{memo:'resurrect'}));
  assert.equal(disk.getItem(a.key('room','decision')),null);
});

test('a stale tab cannot delete another tab’s newer memo', () => {
  const disk = storage(), a = new ReadingNotes(() => disk), b = new ReadingNotes(() => disk);
  a.update('a','decision',{memo:'first'}); b.entry('a','decision');
  a.update('a','decision',{memo:'newer'});
  assert.equal(b.clear('a','decision'),false);
  assert.equal(new ReadingNotes(() => disk).entry('a','decision').note.memo,'newer');
  assert.match(b.entry('a','decision').warning,/다른 창/);
});
