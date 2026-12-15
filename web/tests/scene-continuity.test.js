import assert from 'node:assert/strict';
import test from 'node:test';
import { createEnsembleWorld, ensembleNode, ensembleStep, ensembleWorldView, isRecalledQuote } from '../dist/ensemble-engine.js';
import { turnIllustration, passageIllustration } from '../dist/ensemble-turn-art.js';
import { performedLine } from '../dist/ensemble-performed-lines.js';
import { reasonsForChoice } from '../src/experience/choice-reasons.ts';

test('the present scene and the first page of a memory have different subjects', () => {
  for (const [id, present, memory] of [
    ['palace-draft-v4', /court-immersive/, /tokki-meet/],
    ['honggildong-v3', /gildong-father-pov/, /gildong-brothers/],
  ]) {
    const view = ensembleWorldView(createEnsembleWorld(id, ['me', 'peer']), 'me');
    const opening = turnIllustration(view);
    assert.match(opening.src, present);
    assert.match(passageIllustration(view, 0, opening).src, memory);
  }
});

test('the turtle can relay what was said without inventing a liver claim or changing a student reply', () => {
  for (const [action, speech, expected] of [
    ['liver', '', '간을 산에 두고'],
    ['ask', '', '육지로 돌아갈 길'],
    ['ask', '나를 집으로 데려다줄 수 있소?', '나를 집으로 데려다줄 수 있소?'],
  ]) {
    let world = createEnsembleWorld('palace-draft-v4', ['me', 'peer']);
    for (const [id, words] of [[action, speech], ['quote', '']]) {
      world = ensembleStep(world, ensembleNode(world).actor, id, words);
    }
    const v = ensembleWorldView(world, 'me'), [own, reply] = v.events;
    const spoken = performedLine(v.episode, v.edition, reply, true, v.events);
    assert(spoken.speech && spoken.text.includes(expected));
    assert(isRecalledQuote(world, 'me', own.id, expected));
    assert(isRecalledQuote(world, 'me', own.id, reply.label));
    assert.equal(performedLine(v.episode, v.edition, reply, false, v.events).text, reply.label);
    assert.equal(performedLine(v.episode, v.edition, {...reply, speech:'내가 직접 들은 말을 전할게.'}, true, v.events).text, '내가 직접 들은 말을 전할게.');
  }
});

test('both the four recalled shore actions and four paired positions offer action-specific reasons', () => {
  const recalled = [['shore-part','look'], ['shore','reveal'], ['last','explain'], ['shore-goodbye','boundary']];
  const offered = recalled.map(([node, action]) => reasonsForChoice('palace-draft-v4', {node,action}));
  assert(offered.every(reasons => reasons?.length === 2));
  assert.equal(new Set(offered.flat()).size, 8);
  const choices = [['shore-positions', 'rabbit-water'], ['shore-rabbit-position', 'rabbit-grass'],
    ['shore-positions','turtle-water'], ['shore-turtle-position','turtle-sand']];
  const words = choices.flatMap(([node, action]) => {
    const reasons = reasonsForChoice('palace-draft-v4', {node, action});
    assert.equal(reasons.length, 2);
    return reasons;
  });
  assert.equal(new Set(words).size, 8);
  assert.equal(reasonsForChoice('palace-draft-v4', {node:'another-scene',action:'rabbit-water'}),undefined);
});

test('only Changnam sees the listening teacher when the two speak apart from the class', () => {
  function after(actions, edition) {
    return actions.reduce((world, action) => ensembleStep(world, ensembleNode(world).actor, action),
      createEnsembleWorld('everlasting-shirt-v1', ['창남', '선생님'], edition));
  }
  const drawn = (world, reader, previous) => turnIllustration(ensembleWorldView(world, reader), previous?.src);
  const invitation = drawn(after(['quiet']), '창남');
  const question = drawn(after(['quiet', 'shoes']), '창남', invitation);
  assert.notEqual(invitation.src, question.src);
  assert.match(question.src, /shirt-teacher-aside/);

  const details = after(['ask', 'shoes', 'tell', 'listen']);
  assert.equal(drawn(after(['ask','shoes','tell','listen'],'ensemble-v17'), '창남').src, question.src);
  assert.match(drawn(details, '창남').src, /school-listen-v18/);
  assert.match(drawn(details, '선생님').src, /teacher-changnam-pov/);
  const entrusted = ensembleStep(details, ensembleNode(details).actor, 'keep-between');
  for (const reader of details.members) {
    const before = drawn(details, reader);
    assert.notEqual(drawn(entrusted, reader, before).src, before.src);
  }
});
