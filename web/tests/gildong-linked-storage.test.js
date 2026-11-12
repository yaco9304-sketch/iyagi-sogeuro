import test from 'node:test';
import assert from 'node:assert/strict';
import { createGildongLinkedScenes } from '../dist/gildong-linked-scenes.js';
import { characterWorkFor, resumableCharacterEditions } from '../dist/character-experience-data.js';
import { CharacterExperience } from '../dist/character-experience.js';
import { ExperienceRecords, validExperienceRecord } from '../dist/experience-records.js';
import { characterScript, characterRecordRestorable, characterWorkForRecord } from '../dist/character-script.js';
import { createCharacterAttempt, characterChoices, speakAsCharacter, characterResult } from '../dist/character-experience-engine.js';

const old = characterWorkFor('honggildong-v3', 'gildong');
const candidate = createGildongLinkedScenes(old, characterWorkFor('honggildong-v3', 'mother').readings[0]);
const memory = () => {
  const data = new Map();
  return { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
};
function endings(attempt = createCharacterAttempt(candidate)) {
  return characterResult(candidate, attempt) ? [attempt] : characterChoices(candidate, attempt).flatMap(choice => endings(speakAsCharacter(candidate, attempt, choice.id)));
}

test('candidate edition can store and reopen all 105 endings with reading position and responses; old records remain resumable', () => {
  const oldDigest = characterScript(old), oldSource = JSON.stringify(old);
  const storage = memory(), store = new ExperienceRecords(storage);
  const previous = new CharacterExperience(store);
  previous.configure(old);
  previous.attempt = speakAsCharacter(old, previous.attempt, characterChoices(old, previous.attempt)[0].id, '아버지, 제 말을 들어 주십시오.');
  previous.page = 'play'; previous.persist();
  const oldRecord = store.get(previous.attempt.id);
  assert(characterRecordRestorable(oldRecord));
  assert(!characterRecordRestorable({ ...oldRecord, script: characterScript(candidate) }));

  // Register only in this isolated test process; the student catalogue stays on its reviewed edition.
  const length = resumableCharacterEditions.length;
  resumableCharacterEditions.push(old, candidate);
  try {
    const routes = endings();
    assert.equal(routes.length, 105);
    for (const attempt of routes) {
      const ui = new CharacterExperience(store);
      ui.configure(candidate); ui.attempt = attempt; ui.page = 'original';
      ui.originalIndex = 2; ui.topic = 2; ui.sourcePage = 1;
      ui.responses = { [candidate.readings[2].id]: '소인과 소자라는 말이 다르게 들린다.' };
      ui.annotations = { [candidate.readings[2].id]: { mark: { page: 1, block: 0 }, change: 'clearer' } };
      const record = ui.record('active');
      assert(validExperienceRecord(record));
      store.put(record, { active: true });
      const reopened = new ExperienceRecords(storage), restored = new CharacterExperience(reopened);
      assert.equal(characterWorkForRecord(reopened.get(record.id)), candidate);
      assert(characterRecordRestorable(reopened.get(record.id)));
      restored.configure(candidate); restored.resumeId = record.id; restored.enter();
      assert.equal(restored.work, candidate);
      assert.deepEqual(restored.attempt.state, attempt.state);
      assert.deepEqual(restored.responses, ui.responses);
      assert.deepEqual(restored.annotations, ui.annotations);
      assert.equal(restored.originalIndex, 2); assert.equal(restored.sourcePage, 1);
      restored.configure(old.episode, old.role);
      assert.equal(restored.work, candidate, 'route redraw keeps explicitly resumed edition');
    }
    const restoredOld = new CharacterExperience(new ExperienceRecords(storage));
    restoredOld.configure(candidate); restoredOld.resumeId = oldRecord.id; restoredOld.enter();
    assert.equal(restoredOld.work, old);
    assert.deepEqual(restoredOld.attempt.state, oldRecord.attempt.state);
    assert.deepEqual(store.get(oldRecord.id), oldRecord);
    assert.equal(characterWorkFor(old.episode, old.role), old, 'candidate is not exposed in the product catalogue');
  } finally { resumableCharacterEditions.splice(length); }
  assert.equal(characterScript(old), oldDigest);
  assert.equal(JSON.stringify(old), oldSource);
});
