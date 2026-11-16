import test from 'node:test';
import assert from 'node:assert/strict';
import { createLegacySceneStore } from '../src/services/legacy-scene-store.ts';
import { CharacterExperience } from '../dist/character-experience.js';
import { TokkiExperience, tokkiScript, tokkiScriptR1, tokkiScriptInterim } from '../dist/tokki-experience.js';
import { characterWorkFor, resumableCharacterEditions } from '../dist/character-experience-data.js';
import { episodes } from '../dist/episode-registry.js';
import { ExperienceRecords, validExperienceRecord } from '../dist/experience-records.js';

function records() { const map = new Map(); return new ExperienceRecords({ getItem: key => map.get(key) ?? null, setItem: (key, value) => map.set(key, value) }); }
const targets = episodes.flatMap(e => e.roles.map(r => characterWorkFor(e.id, r.id))).filter(Boolean);
function character(work, store = records()) { const owner = new CharacterExperience(store); owner.configure(work); owner.entered = true; return owner; }
for (const work of targets) test(`${work.episode}/${work.role}: scene choices, writing, revision latch and saved replay`, () => {
  const owner = character(work), store = createLegacySceneStore(owner, () => {});
  store.begin(); if (owner.firstReading) { store.firstNote('先に読んだときのメモ'); store.firstBegin(); }
  const start = structuredClone(owner.attempt), first = store.getSnapshot().screen;
  assert.equal(first.kind, 'conversation'); const selected = first.choices[0]; store.select(selected.id);
  assert.deepEqual(owner.attempt, start, 'selection never submits');
  if (!selected.action) { store.edit(); store.write('내 눈앞에서 들은 말을 다시 생각하고 답합니다.'); store.cancel(); store.edit(); assert.equal(store.getSnapshot().screen.draft, '내 눈앞에서 들은 말을 다시 생각하고 답합니다.'); }
  store.commit(first.revision); const committed = structuredClone(owner.attempt);
  store.commit(first.revision); assert.deepEqual(owner.attempt, committed, 'queued duplicate submit does not advance');
  let count = 0;
  while (!store.getSnapshot().screen.ending && count++ < 40) { const s = store.getSnapshot().screen; store.select(s.choices[0].id); store.commit(s.revision); }
  assert(store.getSnapshot().screen.ending);
  const saved = owner.store.get(owner.attempt.id); assert(validExperienceRecord(saved));
  const resumed = character(work, owner.store); resumed.restore(saved); const newStore = createLegacySceneStore(resumed, () => {});
  assert.deepEqual(newStore.getSnapshot().screen.history, store.getSnapshot().screen.history);
  assert.equal(resumed.firstReading?.note, owner.firstReading?.note);
});

for (const work of resumableCharacterEditions) test(`${work.version}/${work.role}: historic script and added record metadata survive a new UI edit`, () => {
  const owner = character(work); owner.page = 'play'; const record = { ...owner.record('active'), extraArchiveMetadata: { original: 'kept' } };
  record.ui.futureReaderMetadata = { originalPage: 7 }; owner.store.put(record, { active: true });
  const restored = character(characterWorkFor(work.episode, work.role), owner.store); restored.restore(owner.store.get(record.id));
  const before = structuredClone(restored.attempt), store = createLegacySceneStore(restored, () => {}), view = store.getSnapshot().screen;
  store.select(view.choices[0].id);
  const after = owner.store.get(record.id); assert.equal(after.script, record.script); assert.equal(after.createdAt, record.createdAt); assert.deepEqual(after.attempt, before);
  assert.deepEqual(after.extraArchiveMetadata, record.extraArchiveMetadata); assert.deepEqual(after.ui.futureReaderMetadata, record.ui.futureReaderMetadata);
  assert.equal(restored.work, work);
});

for (const script of [tokkiScript, tokkiScriptR1, tokkiScriptInterim]) test(`rabbit ${script.split('#')[0]}: draft, court and result preserve script`, () => {
  const owner = new TokkiExperience(records()); owner.page = 'play'; owner.script = script;
  let exited = 0; const store = createLegacySceneStore(owner, () => exited++); store.select(store.getSnapshot().screen.choices[0].id); store.edit(); store.write('자라야, 용왕 앞에서 내 말도 들어 다오.');
  store.cancel(); store.edit(); assert.equal(store.getSnapshot().screen.draft, '자라야, 용왕 앞에서 내 말도 들어 다오.');
  store.commit(store.getSnapshot().screen.revision); store.enter();
  for (let i = 0; i < 40 && !store.getSnapshot().screen.ending; i++) { const s = store.getSnapshot().screen; store.select(s.choices[0].id); store.commit(s.revision); }
  assert(store.getSnapshot().screen.ending); assert.equal(owner.store.get(owner.attempt.id).script, script);
  const restored = new TokkiExperience(owner.store); restored.restore(owner.store.get(owner.attempt.id)); assert.equal(restored.script, script); assert.deepEqual(restored.attempt, owner.attempt);
  store.original(); assert.equal(exited, 0); assert.equal(owner.page, 'original'); assert.equal(store.getSnapshot().screen.kind, 'original');
});

test('no selection and overlong authored speech never change the attempt', () => {
  const owner = character(targets[0]); owner.page = 'play'; const store = createLegacySceneStore(owner, () => {}), before = structuredClone(owner.attempt);
  store.commit(0); assert(store.getSnapshot().error); assert.deepEqual(owner.attempt, before);
  store.select(store.getSnapshot().screen.choices[0].id); store.edit(); store.write('가'.repeat(101)); store.commit(0);
  assert(store.getSnapshot().error.includes('100자')); assert.deepEqual(owner.attempt, before);
});
