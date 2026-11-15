import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ministerConversationV4 as work, ministerConversationV3, ministerConversationV2, characterWorks } from '../dist/character-experience-data.js';
import { createCharacterAttempt, characterChoices, speakAsCharacter, characterResult } from '../dist/character-experience-engine.js';
import { characterScript, replayCharacterAttempt, characterWorkForRecord, characterRecordRestorable } from '../dist/character-script.js';
import { CharacterExperience } from '../dist/character-experience.js';
import { dialogueDefinitions, dialogueForRole } from '../dist/dialogue-activity.js';

const follow = (ids, edition = work) => ids.reduce((a, id) => {
  const next = speakAsCharacter(edition, a, id);
  assert.notEqual(next, a, id); return next;
}, createCharacterAttempt(edition));

test('learning the description changes the praise and the subsequent action, without inventing unknown knowledge', () => {
  for (const known of [true, false]) {
    const a = follow([known ? 'e-detail' : 'e-unseen', 'e-check']);
    const choice = characterChoices(work, a).find(c => c.id === 'e-report-praise');
    assert.equal(choice.speech.includes('금빛'), known);
    const b = speakAsCharacter(work, a, choice.id);
    assert.equal(b.state.history.at(-1).speech, choice.speech);
    if (known) { assert.equal(b.state.end, 'praised'); assert.match(b.state.last.text, /은빛/); }
    else {
      assert.equal(b.state.node, 'describe'); assert.match(b.state.last.text, /어떤 빛깔/);
      assert.equal(speakAsCharacter(work, b, 'e-no-detail').state.end, 'unexplained');
      const asked = speakAsCharacter(work, b, 'e-ask-detail');
      assert.equal(asked.state.end, 'borrowed'); assert.equal(asked.state.facts.descriptionKnown, true);
      assert.equal(asked.state.last.speaker, 'weaver');
    }
  }
});

test('previous promises are remembered without exposing the king’s unspoken thoughts or rewarding honesty', () => {
  for (const [ids, remembered] of [[['e-praise', 'e-check'], /훌륭하다고/], [['e-detail', 'e-leave'], /무늬를 전하신다고/]]) {
    const a = follow([...ids, 'e-report-seen']);
    assert.match(a.state.last.transition, remembered);
    assert.equal(a.state.last.speaker, 'emperorNear');
    assert.match(speakAsCharacter(work, a, 'e-follow').state.last.text, /그대 눈에도 이제/);
  }
  const praise = follow(['e-unseen', 'e-check', 'e-report-praise']);
  assert.equal(praise.state.last.speaker, 'emperor');
  assert.match(praise.state.last.transition, /고개를 끄덕인다/);
  assert.doesNotMatch(JSON.stringify(work.nodes), /임금의 속생각|내가 어리석은가/);
});

test('all v4 routes terminate and replay; authored words are kept without being interpreted', () => {
  const endings = new Set(); let paths = 0;
  function visit(a) {
    assert(a.state.history.length <= 5);
    if (characterResult(work, a)) { endings.add(a.state.end); paths++; return; }
    for (const c of characterChoices(work, a)) {
      const b = speakAsCharacter(work, a, c.id);
      assert.notEqual(b, a); assert(replayCharacterAttempt(work, b));
      const authored = speakAsCharacter(work, a, c.id, '<b>내가 직접 쓴 말</b>');
      assert.equal(authored.state.history.at(-1).speech, '<b>내가 직접 쓴 말</b>');
      assert.equal(authored.state.last.text, b.state.last.text);
      assert.equal(authored.state.end, b.state.end); assert(replayCharacterAttempt(work, authored));
      visit(b);
    }
  }
  visit(createCharacterAttempt(work));
  assert.deepEqual(endings, new Set(Object.keys(work.endings)));
  assert.equal(paths, 78);
});

test('comparison opens the relevant original scene and exports a separately marked omission', () => {
  for (const [ids, page] of [[['e-detail', 'e-check', 'e-report-seen', 'e-stand'], 3], [['e-detail', 'e-check', 'e-report-heard', 'e-admit', 'e-wait'], 3], [['e-detail', 'e-check', 'e-report-praise'], 2]]) {
    const ui = new CharacterExperience(); ui.configure(work); ui.attempt = follow(ids);
    assert.equal(ui.comparePage(), page);
    assert.match(ui.record('active').snapshot.readings[0].text, /\[제작진 안내: 중간 생략/);
  }
});

test('both old solo editions and all 26 class definitions and 20 role links remain unchanged', () => {
  const baseline = JSON.parse(readFileSync(new URL('./fixtures/minister-editions.json', import.meta.url)));
  assert.deepEqual(Object.fromEntries([...characterWorks, ministerConversationV3].map(w => [w.version, characterScript(w)])), baseline.characters);
  assert.deepEqual(Object.fromEntries(Object.entries(dialogueDefinitions).filter(([, d]) => !d.learningSupport).map(([k, d]) => [k, d.digest])), baseline.classes);
  const upgraded = { 'emperor-clothes-v1/emperor-minister': 'minister-dialogue-v2', 'everlasting-shirt-v1/shirt-changnam': 'changnam-dialogue-v2', 'everlasting-shirt-v1/shirt-teacher': 'teacher-perspective-dialogue-v2' };
  for (const [key, version] of Object.entries(baseline.roleClasses)) {
    assert.equal(dialogueForRole(...key.split('/'))?.activityVersion ?? null, (dialogueForRole(...key.split('/'))?.roleLearning ? key.split('/')[1]+'-role-learning-dialogue-v1' : upgraded[key] || version), key);
  }
  for (const edition of [ministerConversationV2, ministerConversationV3]) {
    const attempt = follow(['e-detail', 'e-check'], edition);
    const record = { kind: 'character-experience', work: edition.episode, role: edition.role, script: characterScript(edition), attempt };
    assert.equal(characterWorkForRecord(record), edition); assert(characterRecordRestorable(record));
  }
});
