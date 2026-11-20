import test from 'node:test';
import assert from 'node:assert/strict';
import { ensembleWork } from '../dist/ensemble-content.js';
import { createEnsembleWorld, ensembleChoices, ensembleEnding, ensembleNode, ensembleStep, ensembleWorldView, validEnsembleWorld } from '../dist/ensemble-engine.js';

const emperor = 'emperor-clothes-v1', edition = 'ensemble-v5';
const play = (actions, chosen = edition) => actions.reduce((world, action) => ensembleStep(world, ensembleNode(world).actor, action), createEnsembleWorld(emperor, ['minister', 'king'], chosen));
const meters = world => [world.facts.praise, world.facts.marched];
const praised = ['return', 'praise', 'inspect', 'praise'];

test('v5 emperor: one full path per ending, chosen by the meters', () => {
  const paths = {
    unsaid: ['look', 'truth', 'delay'],
    'minister-word': ['return', 'praise', 'delay'],
    'child-stop': [...praised, 'keep', 'pause'],
    'late-stop': [...praised, 'keep', 'continue', 'continue', 'pause'],
    'to-the-end': [...praised, 'keep', 'continue', 'continue', 'continue'],
  };
  const expected = { unsaid: [0, 0], 'minister-word': [1, 0], 'child-stop': [3, 1], 'late-stop': [3, 2], 'to-the-end': [3, 3] };
  assert.deepEqual(Object.keys(paths).sort(), ensembleWork(emperor, edition).endings.map(e => e.id).sort());
  for (const [id, actions] of Object.entries(paths)) {
    const world = play(actions);
    assert.equal(world.node, 'end', id);
    assert.deepEqual(meters(world), expected[id], id);
    assert.equal(ensembleEnding(world).id, id);
    assert(validEnsembleWorld(world), id);
    for (const seat of ['minister', 'king']) assert.equal(ensembleWorldView(world, seat).ending.id, id);
  }
  // The king's admission at the loom ends before any procession; the minister's earlier praise still counts.
  assert.equal(ensembleEnding(play(['return', 'praise', 'inspect', 'admit', 'confirm'])).id, 'minister-word');
  assert.equal(ensembleEnding(play(['look', 'truth', 'inspect', 'admit', 'confirm'])).id, 'unsaid');
  // The king pausing without praising never starts the procession; asking the minister mid-procession stops it.
  assert.equal(ensembleEnding(play(['return', 'uncertain', 'question', 'separate', 'delay'])).id, 'unsaid');
  assert.equal(ensembleEnding(play([...praised, 'tell', 'answer', 'ask'])).id, 'child-stop');
});

test('v5 emperor: each seat sees what its own choice costs, and both seats see the change right after it', () => {
  const reporting = play(['return']), minister = ensembleWorldView(reporting, 'minister');
  assert.deepEqual(minister.choices.find(c => c.id === 'praise').costs, [{ label: '옷감을 칭찬한 사람', change: 1 }]);
  for (const id of ['truth', 'uncertain', 'compare']) assert.deepEqual(minister.choices.find(c => c.id === id).costs, []);
  assert.deepEqual(ensembleWorldView(reporting, 'king').choices, []);

  const atLoom = play(['return', 'praise', 'inspect']), king = ensembleWorldView(atLoom, 'king');
  assert.deepEqual(king.choices.find(c => c.id === 'praise').costs, [{ label: '옷감을 칭찬한 사람', change: 2 }, { label: '행진', change: 1 }]);
  assert.deepEqual(king.choices.find(c => c.id === 'admit').costs, []);
  assert.match(king.text, /신하는 이 옷감이 아름답다고 보고했다/);
  assert.doesNotMatch(ensembleWorldView(play(['look', 'truth', 'inspect']), 'king').text, /아름답다고 보고했다/);

  const walking = play(praised);
  for (const seat of ['minister', 'king']) {
    const board = ensembleWorldView(walking, seat).board;
    assert.deepEqual(board.meters.map(m => [m.key, m.value, m.change]), [['praise', 3, 2], ['marched', 1, 1]]);
    assert.equal('units' in board.meters[1], false);
    assert.deepEqual(board.facts.filter(f => f.changed).map(f => f.label), ['임금이 남 앞에서 한 말', '거리의 말']);
  }
  const hearing = play([...praised, 'keep']), last = ensembleWorldView(hearing, 'king');
  assert.deepEqual(last.choices.map(c => [c.id, c.costs]), [['continue', [{ label: '행진', change: 1 }]], ['pause', []], ['ask', []]]);
  const ended = play([...praised, 'keep', 'pause']);
  assert.equal(ensembleWorldView(ended, 'minister').board.facts[1].text, '행진을 멈추고 들은 말에 답했다');
});

test('v5 emperor: the minister\'s private look at the loom shows no cost and leaves the board as it was', () => {
  const start = createEnsembleWorld(emperor, ['minister', 'king'], edition), view = ensembleWorldView(start, 'minister');
  assert(view.choices.every(c => c.private && c.costs.length === 0));
  for (const choice of ensembleChoices(start)) {
    const after = ensembleStep(start, 0, choice.id), board = ensembleWorldView(after, 'king').board;
    assert(board.meters.every(m => m.value === 0 && m.change === 0));
    assert(board.facts.every(f => !f.changed));
  }
});

test('v5 emperor: v4 stays without meters and its routes are unchanged', () => {
  const old = play([...praised, 'keep', 'continue', 'continue', 'continue'], 'ensemble-v4');
  assert.equal(old.node, 'end');
  assert.equal('praise' in old.facts, false);
  assert.equal('board' in ensembleWorldView(old, 'king'), false);
  const v4 = ensembleWork(emperor, 'ensemble-v4'), v5 = ensembleWork(emperor, edition);
  for (const [id, node] of Object.entries(v4.nodes))
    assert.deepEqual(v5.nodes[id].choices.map(c => [c.id, c.next]), node.choices.map(c => [c.id, c.next]), id);
});

test('v5 emperor: meter keys are not v4 facts, and every (node, facts) state is visited once', () => {
  const work = ensembleWork(emperor, edition), keys = work.meters.map(m => m.key);
  for (const node of Object.values(work.nodes)) for (const choice of node.choices)
    for (const key of keys) assert(!(key in (choice.set ?? {})) || typeof choice.set[key] === 'object', `${key} set as a literal`);
  const seen = new Set(), stack = [createEnsembleWorld(emperor, ['a', 'b'], edition)], endings = new Map();
  while (stack.length) {
    const world = stack.pop(), key = JSON.stringify([world.node, world.facts]);
    if (seen.has(key)) continue;
    seen.add(key);
    if (world.node === 'end') { const id = ensembleEnding(world).id; endings.set(id, (endings.get(id) ?? 0) + 1); continue; }
    stack.push(...ensembleChoices(world).map(c => ensembleStep(world, ensembleNode(world).actor, c.id)));
  }
  console.log(`emperor v5: ${seen.size} states, terminals per ending ${JSON.stringify(Object.fromEntries(endings))}`);
  assert.equal(endings.size, 5);
});
