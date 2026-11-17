import { renderLegacy } from './render-legacy-scene.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { characterWorkFor, characterWorks, ministerConversationV2 as old, ministerConversationV3 as work, ministerConversationV4 } from '../dist/character-experience-data.js';
import { createCharacterAttempt, characterChoices, speakAsCharacter, characterResult } from '../dist/character-experience-engine.js';
import { characterScript, replayCharacterAttempt, characterWorkForRecord, characterRecordRestorable } from '../dist/character-script.js';
import { dialogueDefinitions, dialogueForRole } from '../dist/dialogue-activity.js';
import { CharacterExperience } from '../dist/character-experience.js';

const follow = (ids, manuscript = work) => ids.reduce((a, id) => {
  const next = speakAsCharacter(manuscript, a, id);
  assert.notEqual(next, a, id); return next;
}, createCharacterAttempt(manuscript));

test('asking for details changes the speech preview, actual report and answer; unknown detail never appears', () => {
  const told = follow(['e-detail', 'e-check']), untold = follow(['e-unseen', 'e-check']);
  const report = a => characterChoices(work, a).find(c => c.id === 'e-report-heard');
  assert.match(report(told).speech, /금빛 바탕에 은빛 덩굴무늬/);
  assert.doesNotMatch(report(untold).speech, /금빛|은빛/);
  for (const a of [told, untold]) {
    const b = speakAsCharacter(work, a, 'e-report-heard');
    assert.equal(b.state.history.at(-1).speech, report(a).speech);
    assert.equal(b.state.last.text.includes('은빛'), Boolean(a.state.facts.descriptionKnown));
    assert(replayCharacterAttempt(work, b));
  }
});

test('the emperor remembers a report he heard; the final answer is the student’s choice', () => {
  const atLoom = follow(['e-detail', 'e-check', 'e-report-seen']);
  assert.equal(characterResult(work, atLoom), null);
  assert.equal(atLoom.state.node, 'beside-emperor');
  assert.match(atLoom.state.last.text, /그대는 보이지 않았다고/);
  const changed = speakAsCharacter(work, atLoom, 'e-follow');
  assert.match(changed.state.last.text, /아까는 안 보인다고/);
  const stood = speakAsCharacter(work, atLoom, 'e-stand');
  const waited = speakAsCharacter(work, atLoom, 'e-wait');
  assert.equal(new Set([changed, stood, waited].map(a => a.state.end)).size, 3);
  assert.equal(atLoom.state.history.length, 3, 'branching does not mutate the earlier attempt');
});

test('every new route terminates, replays, and preserves authored words without interpreting them', () => {
  const ends = [];
  function visit(a) {
    assert(a.state.history.length <= 5);
    if (characterResult(work, a)) { ends.push(a); return; }
    for (const c of characterChoices(work, a)) {
      const b = speakAsCharacter(work, a, c.id);
      assert.notEqual(b, a); assert(replayCharacterAttempt(work, b));
      const authored = speakAsCharacter(work, a, c.id, '<b>내가 직접 쓰는 말</b>');
      assert.equal(authored.state.history.at(-1).speech, '<b>내가 직접 쓰는 말</b>');
      assert.equal(authored.state.last.text, b.state.last.text);
      assert(replayCharacterAttempt(work, authored));
      assert.equal(speakAsCharacter(work, a, c.id, '', a.state.revision), a);
      visit(b);
    }
  }
  visit(createCharacterAttempt(work));
  assert.equal(ends.length, 72);
  assert.deepEqual(new Set(ends.map(a => a.state.end)), new Set(Object.keys(work.endings)));
  assert.equal(Math.max(...ends.map(a => a.state.history.length)), 5);
});

test('new solo uses v4; every existing class digest and old manuscript is unchanged and v2 resumes', () => {
  const before = JSON.parse(readFileSync(new URL('./fixtures/minister-editions.json', import.meta.url)));
  assert.deepEqual(Object.fromEntries([...characterWorks, work].map(w => [w.version, characterScript(w)])), before.characters);
  assert.deepEqual(Object.fromEntries(Object.entries(dialogueDefinitions).filter(([, d]) => !d.learningSupport).map(([k, d]) => [k, d.digest])), before.classes);
  assert.equal(characterWorkFor(work.episode, work.role), ministerConversationV4);
  assert.equal(dialogueForRole(work.episode, work.role).work, ministerConversationV4);
  const attempt = follow(['e-detail', 'e-check'], old);
  const record = { kind: 'character-experience', work: old.episode, role: old.role, script: characterScript(old), attempt };
  assert.equal(characterWorkForRecord(record), old); assert(characterRecordRestorable(record));
});

test('new original reading separates the later scene, exposes inner speech only after play, and stays readable', () => {
  assert.equal(work.readings[0].pages.length, 4);
  assert(work.readings[0].pages.at(-1).some(p => p.kind === 'omission'));
  assert(work.readings[0].pages.at(-1).some(p => p.speaker === '임금의 속생각'));
  assert.doesNotMatch(JSON.stringify(work.nodes), /임금의 속생각|내가 어리석은가/);
  const ui = new CharacterExperience(); ui.configure(work);
  assert.equal(ui.work, work);
  ui.attempt = follow(['e-detail', 'e-check', 'e-report-seen', 'e-stand']); ui.page = 'original'; ui.sourcePage = 3;
  assert.match(renderLegacy(ui), /중간 생략/); assert.match(renderLegacy(ui), /임금의 속생각/);
});
