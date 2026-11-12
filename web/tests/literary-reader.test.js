import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createReaderState, readerSequence, decideReader, readingParts } from '../dist/literary-reader-state.js';
const data = JSON.parse(readFileSync(new URL('../dist/literary-reader-data.json', import.meta.url)));

test('all 27 reconsiderations execute only the final second action', () => {
  for (const first of ['a','b','c']) for (const initial of ['take','seek','leave']) for (const final of ['take','seek','leave']) {
    let state = createReaderState(); state.position = 'd1';
    state = decideReader(state, first); state.position = 'd2-first';
    state = decideReader(state, initial);
    assert.equal(state.position, 'reconsider');
    assert(!readerSequence(state).some(id => id.endsWith('-result')));
    state.position = 'd2-final'; state = decideReader(state, final);
    assert.deepEqual(state.choices, { first, initial, final });
    assert.equal(state.position, `${final}-result`);
    assert.deepEqual(readerSequence(state).filter(id => id.endsWith('-result')), [`${final}-result`]);
    assert(readerSequence(state).indexOf('original') < readerSequence(state).indexOf('o01'));
  }
});

test('returning to a committed choice cannot replace it or execute twice', () => {
  let state = { ...createReaderState(), position: 'd1' };
  state = decideReader(state, 'a'); state.position = 'd1';
  assert.strictEqual(decideReader(state,'b'), state);
  state.position = 'r04'; assert.strictEqual(decideReader(state,'a'), state);
  state.position = 'd2-final'; assert.strictEqual(decideReader(state,'take'), state);
});

test('page reflow keeps every character, its source type, and its reading anchor', () => {
  for (const page of data.pages) for (const capacity of [160,180,240,300,Infinity]) {
    const parts = readingParts(page,capacity);
    assert.equal(parts.flatMap(part=>part.blocks).map(block=>block.text).join(''), page.blocks.map(block=>block.text).join(''));
    assert.equal(parts[0].start,0);
    for(let i=1;i<parts.length;i++) assert.equal(parts[i].start,parts[i-1].end);
    for(const part of parts) for(const block of part.blocks) assert(page.blocks.some(source=>source.kind===block.kind && source.text.includes(block.text)));
    for(let anchor=0;anchor<parts.at(-1).end;anchor+=31) assert.equal(parts.filter(part=>part.start<=anchor&&anchor<part.end).length,1);
  }
});

test('full-reading source corpus remains byte-identical to the reviewed manuscript', () => {
  const source = JSON.parse(readFileSync(new URL('../../output/development/phase-43/manuscript/happy-prince-swallow.json',import.meta.url)));
  assert.deepEqual(data,source);
});
