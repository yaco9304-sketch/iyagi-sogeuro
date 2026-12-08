import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { connectedEntriesV1 } from '../dist/connected-entry-data-v1.js';
import { connectedEntry, newConnectedReading, validConnectedReading } from '../dist/connected-entry.js';
import { createEnsembleWorld, ensembleNode, ensembleChoices, ensembleStep } from '../dist/ensemble-engine.js';
import { editorialData } from '../dist/editorial-copy.js';
import { firstReadingFor } from '../dist/first-reading.js';
import { solo as parseSolo } from '../src/contracts/ensemble.ts';
import { createEnsembleStore } from '../src/services/ensemble-store.ts';

const values = new Map();
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) } });
const read = key => JSON.parse(values.get(key));
const keyFor = entry => `iyagi-ensemble-solo-v1:${entry.work}:seat${entry.seat}`;
const open = entry => createEnsembleStore(`?solo=${entry.work}&seat=${entry.seat}`);
const members = entry => entry.seat === 0 ? ['me', 'partner'] : ['partner', 'me'];

test('published entry-v1 snapshots cannot silently change under existing notes', () => {
  assert.equal(Object.keys(connectedEntriesV1).length, 10);
  assert.equal(createHash('sha256').update(JSON.stringify(connectedEntriesV1)).digest('hex'), 'cbcf2aacbad010a49a2511cd91f2fcd8933321e7ab61cec003e7be8888bfcd63');
  const copy = connectedEntry('happy-prince-v1', 'prince-swallow'); copy.config.pages[0].blocks[0].text = 'edited';
  assert.notEqual(copy.config.pages[0].blocks[0].text, connectedEntry(copy.work, copy.role).config.pages[0].blocks[0].text);
});

for (const entry of Object.values(connectedEntriesV1)) {
  test(`${entry.work}/${entry.role}: new start, note, full journey and exact restart archive`, async () => {
    values.clear(); const store = open(entry), key = keyFor(entry);
    assert.equal(store.getSnapshot().screen.kind, 'first-reading');
    assert.deepEqual(store.getSnapshot().screen.config.pages, editorialData(entry.config.pages).map(page => ({ ...page, blocks: page.blocks.map(block => ({ ...block, speaker: block.speaker ?? null })) })));
    assert.equal(read(key).firstReading, undefined);
    assert.equal(read(key).world.node, entry.node);
    store.firstNote('처음 읽고 쓴 내 생각');
    for (let i = 0; i < entry.config.pages.length; i++) store.firstPage(1);
    const saved = values.get(key), reopened = open(entry);
    assert.equal(reopened.getSnapshot().screen.kind, 'resume');
    assert.equal(values.get(key), saved, 'the decision screen leaves the saved reading untouched');
    reopened.resume();
    assert.equal(reopened.getSnapshot().screen.reading.position, entry.config.pages.length);
    assert.equal(reopened.getSnapshot().screen.reading.note, '처음 읽고 쓴 내 생각');
    store.begin();
    for (let i = 0; i < 80 && store.getSnapshot().screen.kind !== 'ending'; i++) {
      const s = store.getSnapshot().screen;
      if (s.kind === 'role-change') store.confirmRole(s.roleKey, s.scene.view.role);
      else { assert.equal(s.kind, 'turn'); if (s.scene.view.myTurn) { store.select(s.scene.view.choices[0].id); if (s.askLens) store.setLens('character'); await store.submit(); } else await store.npc(); }
    }
    assert.equal(store.getSnapshot().screen.kind, 'ending');
    assert.equal(store.getSnapshot().screen.firstThought, '처음 읽고 쓴 내 생각');
    const previous = read(key); store.restart();
    assert.deepEqual(read(`iyagi-ensemble-archive:${previous.id}`), previous);
    assert.equal(store.getSnapshot().screen.kind, 'first-reading');
    assert.equal(read(key).entryReading.note, '');
    assert.notEqual(read(key).id, previous.id);
    assert.equal(read(key).previousId, previous.id);
    // The new attempt's ending shows the archived attempt beside it.
    for (let i = 0; i < entry.config.pages.length; i++) store.firstPage(1);
    store.begin();
    for (let i = 0; i < 80 && store.getSnapshot().screen.kind !== 'ending'; i++) {
      const s = store.getSnapshot().screen;
      if (s.kind === 'role-change') store.confirmRole(s.roleKey, s.scene.view.role);
      else if (s.scene.view.myTurn) { store.select(s.scene.view.choices.at(-1).id); if (s.askLens) store.setLens('self'); await store.submit(); } else await store.npc();
    }
    const ending = store.getSnapshot().screen;
    assert.equal(ending.kind, 'ending');
    assert.deepEqual(ending.previous.events, previous.world.events.filter(e => !e.private));
    assert.equal(ending.previous.outcome, previous.world.facts.outcome ?? '');
  });

  test(entry.work + '/' + entry.role + ': an opening note in another tab preserves accepted events and cannot revive a restarted attempt', async () => {
    values.clear();
    const key = keyFor(entry), playing = open(entry);
    const other = open(entry);
    other.resume();
    playing.firstNote('처음 든 생각');
    playing.begin();
    let screen = playing.getSnapshot().screen;
    if (screen.kind === 'role-change') {
      playing.confirmRole(screen.roleKey, screen.scene.view.role);
      screen = playing.getSnapshot().screen;
    }
    assert.equal(screen.kind, 'turn');
    if (screen.scene.view.myTurn) {
      playing.select(screen.scene.view.choices[0].id);
      if (screen.askLens) playing.setLens('character');
      await playing.submit();
    } else await playing.npc();
    const accepted = read(key);
    assert(accepted.world.events.length > 0);
    await other.firstNote(' 그리고 다른 생각', '');
    const merged = read(key);
    assert.deepEqual(merged.world, accepted.world);
    assert(merged.entryReading.entered);
    assert.equal(merged.entryReading.note, '처음 든 생각 그리고 다른 생각');

    playing.restart();
    const restarted = read(key);
    assert.notEqual(restarted.id, accepted.id);
    other.firstNote('앞 회차에서 적던 말');
    assert.deepEqual(read(key), restarted);
    assert.deepEqual(read('iyagi-ensemble-archive:' + accepted.id), merged);
  });

  test(`${entry.work}/${entry.role}: old and mixed UI records retain their own excerpts and metadata`, () => {
    values.clear(); const key = keyFor(entry), old = { id: 'old', world: createEnsembleWorld(entry.work, members(entry)), firstReading: { version: 'first-reading-v1', key: entry.config.key, position: 0, note: '旧版のメモ', entered: false, extra: { page: 'old-only' } }, future: { kept: true } };
    values.set(key, JSON.stringify(old)); const store = open(entry); store.resume();
    assert.equal(store.getSnapshot().screen.legacyReading, true);
    assert.deepEqual(store.getSnapshot().screen.config.pages.map(p => p.title), firstReadingFor(entry.work, entry.role).pages.map(p => p.title));
    assert.deepEqual(read(key), old);
    const mixed = { ...old, entryReading: { ...newConnectedReading(entry.work, entry.role), note: 'new note' } };
    values.set(key, JSON.stringify(mixed)); const updated = open(entry); updated.resume(); updated.firstNote('changed entry only');
    assert.deepEqual(read(key).firstReading, old.firstReading);
    assert.deepEqual(read(key).future, old.future);
    const advanced = read(key); advanced.world = ensembleStep(advanced.world, ensembleNode(advanced.world).actor, ensembleChoices(advanced.world)[0].id);
    values.set(key, JSON.stringify(advanced)); const resumed = open(entry); resumed.resume();
    assert.notEqual(resumed.getSnapshot().screen.kind, 'first-reading');
    assert.deepEqual(read(key), advanced);
  });

  test(`${entry.work}/${entry.role}: invalid snapshot, work or seat cannot relabel a note`, () => {
    const initial = newConnectedReading(entry.work, entry.role); assert(validConnectedReading(initial));
    for (const bad of [{ ...initial, version: 'unknown' }, { ...initial, position: -1 }, { ...initial, position: 99 }, { ...initial, note: 'a'.repeat(1001) }, { ...initial, context: { ...initial.context, node: 'edited' } }]) assert.equal(validConnectedReading(bad), false);
    assert.throws(() => parseSolo({ id: 'wrong-seat', world: createEnsembleWorld(entry.work, [...members(entry)].reverse()), entryReading: initial }));
    values.clear(); const key = keyFor(entry), corrupted = { id: 'bad', world: createEnsembleWorld(entry.work, members(entry)), entryReading: { ...initial, context: {} } };
    values.set(key, JSON.stringify(corrupted)); open(entry);
    assert.deepEqual(read([...values.keys()].find(k => k.startsWith('iyagi-ensemble-incompatible:'))), corrupted);
    values.clear(); const wrongSeat = { id: 'old-wrong-seat', world: createEnsembleWorld(entry.work, [...members(entry)].reverse()) };
    values.set(key, JSON.stringify(wrongSeat)); open(entry);
    assert.deepEqual(read([...values.keys()].find(k => k.startsWith('iyagi-ensemble-incompatible:'))), wrongSeat);
    assert.equal(read(key).world.members.indexOf('me'), entry.seat);
  });
}
