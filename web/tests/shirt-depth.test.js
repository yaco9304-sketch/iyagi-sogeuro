import test from 'node:test';
import assert from 'node:assert/strict';
import { changnamConversationV3 as changnam, teacherPerspectiveV2 as teacher, changnamConversationV2, teacherPerspectiveV1, characterWorkFor } from '../dist/character-experience-data.js';
import { createCharacterAttempt, speakAsCharacter, characterChoices } from '../dist/character-experience-engine.js';
import { characterScript, characterRecordRestorable } from '../dist/character-script.js';

const follow = (w, ids) => ids.reduce((a, id) => { const next = speakAsCharacter(w, a, id); assert.notEqual(next, a, id); return next; }, createCharacterAttempt(w));
test('the joke is misunderstood before the order; asking privately does not grant immediate understanding', () => {
  const joke = follow(changnam, ['s-joke']);
  assert.equal(joke.state.node, 'joke'); assert.match(joke.state.last.text, /무어냐/);
  const order = speakAsCharacter(changnam, joke, 's-bare-meaning');
  assert.equal(order.state.last.text, '벗어라!'); assert.equal(order.state.facts.noShirtKnown, undefined);
  const known = speakAsCharacter(changnam, order, 's-no-shirt');
  assert.equal(known.state.facts.noShirtKnown, true); assert.match(known.state.last.text, /입고/);
  const privateRequest = follow(changnam, ['s-private']);
  assert.equal(privateRequest.state.node, 'not-yet'); assert.equal(privateRequest.state.facts.noShirtKnown, undefined);
  const pending = speakAsCharacter(changnam, privateRequest, 's-wait-alone');
  assert.equal(pending.state.end, 'unresolved'); assert.doesNotMatch(pending.state.last.text, /불|어머니|셔츠/);
});
test('teacher can leave the cause unknown; learning the cause unlocks a distinct response', () => {
  const waiting = follow(teacher, ['st-time-first']); assert.equal(waiting.state.end, 'unknown');
  assert.equal(waiting.state.facts.noShirtKnown, undefined);
  const known = follow(teacher, ['st-command', 'st-meaning', 'st-why-shirt']);
  assert.equal(known.state.facts.noShirtKnown, true); assert.equal(known.state.node, 'known');
  assert(characterChoices(teacher, known).some(c => c.id === 'st-praise'));
  assert.doesNotMatch(JSON.stringify(teacher.nodes), /화재|마을에 불|어머니께/);
});
test('every path ends, keeps authored words, and restores its own edition', () => {
  for (const w of [changnam, teacher]) {
    const endings = new Set();
    const visit = a => {
      assert(a.state.history.length <= 6);
      const record = { kind: 'character-experience', work: w.episode, role: w.role, script: characterScript(w), attempt: a };
      assert(characterRecordRestorable(record));
      if (a.state.end) { endings.add(a.state.end); return; }
      const options = characterChoices(w, a); assert(options.length >= 2);
      for (const c of options) {
        const b = speakAsCharacter(w, a, c.id, '내가 직접 고친 말입니다.');
        assert.equal(b.state.history.at(-1).speech, '내가 직접 고친 말입니다.');
        visit(b);
      }
    };
    visit(createCharacterAttempt(w));
    assert.deepEqual(endings, new Set(Object.keys(w.endings)));
    assert.equal(characterWorkFor(w.episode, w.role), w);
  }
  for (const w of [changnamConversationV2, teacherPerspectiveV1]) {
    const a = speakAsCharacter(w, createCharacterAttempt(w), w.nodes[w.start].choices[0].id);
    assert(characterRecordRestorable({ kind: 'character-experience', work: w.episode, role: w.role, script: characterScript(w), attempt: a }));
  }
});
