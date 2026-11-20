import test from 'node:test';
import assert from 'node:assert/strict';
import { ensembleWork } from '../dist/ensemble-content.js';
import {
  createEnsembleWorld, ensembleBoard, ensembleChoices, ensembleEnding, ensembleNode, ensemblePartnerChoice,
  ensembleStep, ensembleWorldView, validEnsembleWorld
} from '../dist/ensemble-engine.js';

const shirt = 'everlasting-shirt-v1', edition = 'ensemble-v5';
const work = ensembleWork(shirt, edition);
const pieces = ['fireKnown', 'neighborsKnown', 'motherKnown', 'motherSightKnown'];
const CHANGNAM = 0, TEACHER = 1;
const play = (actions, chosen = edition) => actions.reduce((world, action) => ensembleStep(world, ensembleNode(world).actor, action), createEnsembleWorld(shirt, ['changnam', 'teacher'], chosen));
const told = facts => pieces.filter(flag => facts[flag] === true).length;

const paths = {
  kept: ['ask', 'shoes', 'ask', 'allow', 'join', 'acknowledge', 'wait', 'space', 'limit', 'thanks'],
  partial: ['ask', 'fire', 'tell', 'question', 'mother', 'remember', 'limit', 'revise'],
  all: ['ask', 'shoes', 'ask', 'allow', 'join', 'acknowledge', 'wait', 'ask', 'neighbors', 'remaining', 'mother', 'listen', 'tell', 'hear', 'thanks'],
};

// One visit per (node, facts) state, as in ensemble-v5.test.js, with checks specific to this work.
test('v5 shirt: the meter counts each piece once, only 창남 moves it, and the computer partner always has a move', () => {
  const seen = new Set(), stack = [createEnsembleWorld(shirt, ['a', 'b'], edition)], endings = {};
  while (stack.length) {
    const world = stack.pop(), key = JSON.stringify([world.node, world.facts]);
    if (seen.has(key)) continue;
    seen.add(key);
    assert.equal(world.facts.known, told(world.facts), `meter matches what was told at ${key}`);
    const node = ensembleNode(world);
    if (!node) {
      const ending = ensembleEnding(world).id;
      endings[ending] = (endings[ending] ?? 0) + 1;
      // The ending that says 창남 told his mother about “one more shirt” only shows when he did.
      if (ending === 'all') assert.equal(world.facts.shirtCountTold, true, key);
      continue;
    }
    const choices = ensembleChoices(world);
    assert.equal(new Set(choices.map(c => c.id)).size, choices.length, `one copy per choice at ${key}`);
    assert(choices.some(c => c.id === ensemblePartnerChoice(world)), `partner move at ${key}`);
    for (const c of choices) {
      const after = ensembleStep(world, node.actor, c.id);
      if (node.actor === TEACHER) assert.equal(after.facts.known, world.facts.known, `${world.node}/${c.id} is the teacher's`);
      assert(after.facts.known >= world.facts.known, `${world.node}/${c.id} never takes back what was heard`);
      stack.push(after);
    }
  }
  assert.deepEqual(Object.keys(endings).sort(), ['all', 'kept', 'partial']);
  assert(seen.size > 100, `walked ${seen.size}`);
  console.log(JSON.stringify({ states: seen.size, terminals: endings }));
});

test('v5 shirt: a telling shows its cost to 창남 and the change to both seats; the teacher sees no cost', () => {
  const asked = play(['ask']);
  const changnam = ensembleWorldView(asked, 'changnam'), teacher = ensembleWorldView(asked, 'teacher');
  assert.deepEqual(changnam.choices.map(c => [c.id, c.costs]), [
    ['shoes', []], ['fire', [{ label: '선생님이 들은 창남의 사정', change: 1 }]], ['private', []], ['show-movement', []]]);
  assert.deepEqual(teacher.choices, []);
  assert.deepEqual(ensembleWorldView(createEnsembleWorld(shirt, ['changnam', 'teacher'], edition), 'teacher').choices.map(c => c.costs), [[], [], [], []]);
  for (const view of [changnam, teacher]) {
    assert.deepEqual(view.board.meters.map(m => [m.key, m.value, m.change]), [['known', 0, 0]]);
    assert.deepEqual(view.board.facts.map(f => f.text), ['아직 듣지 못했다', '어디까지 말할지 창남이 정한다']);
  }
  const fire = play(['ask', 'fire']);
  for (const id of ['changnam', 'teacher']) {
    const board = ensembleWorldView(fire, id).board;
    assert.deepEqual(board.meters.map(m => [m.value, m.change]), [[1, 1]]);
    assert.deepEqual(board.facts.filter(f => f.changed).map(f => f.text), ['마을에 난 불']);
  }
  // The board never names a piece before 창남 says it, so the teacher seat cannot read ahead.
  const before = JSON.stringify(ensembleBoard(asked));
  assert.doesNotMatch(before, /어머니|이웃|불/);
});

test('v5 shirt: a piece already heard is offered as “more”, with no change; the neighbours story brings the fire with it', () => {
  const today = play(['ask', 'fire', 'tell', 'question']);
  const choices = ensembleWorldView(today, 'changnam').choices;
  assert.deepEqual(choices.map(c => [c.id, c.label, c.costs.length]), [
    ['fire', '불이 난 마을 이야기를 조금 더 하기', 0],
    ['mother', '어머니께 셔츠를 드린 사정을 전하기', 1],
    ['wait', '자세한 사정은 나중에 이야기하기', 0]]);
  assert.equal(ensembleStep(today, CHANGNAM, 'fire').facts.known, 1);
  const neighbours = play(['ask', 'shoes', 'ask', 'allow', 'join', 'acknowledge', 'wait', 'ask']);
  assert.deepEqual(ensembleWorldView(neighbours, 'changnam').choices.find(c => c.id === 'neighbors').costs, [{ label: '선생님이 들은 창남의 사정', change: 2 }]);
  const afterFire = play(['ask', 'fire', 'tell', 'question', 'wait', 'ask']);
  assert.deepEqual(ensembleWorldView(afterFire, 'changnam').choices.find(c => c.id === 'neighbors').costs, [{ label: '선생님이 들은 창남의 사정', change: 1 }]);
  // The saved event keeps the label 창남 actually saw.
  assert.equal(ensembleStep(today, CHANGNAM, 'fire').events.at(-1).label, '불이 난 마을 이야기를 조금 더 하기');
});

test('v5 shirt: keeping something back shows on the board, and telling later clears it', () => {
  const later = play(['ask', 'shoes', 'ask', 'allow', 'join', 'acknowledge', 'wait']);
  assert.deepEqual(ensembleBoard(later).facts.map(f => [f.text, f.changed]), [['아직 듣지 못했다', false], ['자세한 이야기는 나중에 하기로 했다', true]]);
  const family = play([...paths.all.slice(0, 12), 'limit']);
  assert.deepEqual(ensembleBoard(family).facts.map(f => f.text), ['마을에 난 불 · 이웃에게 나눈 옷 · 어머니께 드린 셔츠', '가족 이야기는 지금 더 하지 않기로 했다']);
  const opened = play(['ask', 'private', 'tell', 'listen', 'fire']);
  assert.deepEqual(ensembleBoard(opened).facts.map(f => f.text), ['마을에 난 불', '어디까지 말할지 창남이 정한다']);
});

test('v5 shirt: one full path per ending, each valid and shown to both seats', () => {
  const expected = { kept: [0, '창남이 지켜 둔 이야기'], partial: [2, '들은 만큼 달라 보이는 차림'], all: [4, '차림 뒤의 이야기를 모두 들은 날'] };
  for (const [id, actions] of Object.entries(paths)) {
    const end = play(actions);
    assert.equal(end.node, 'end', id);
    assert(validEnsembleWorld(end), id);
    assert.equal(end.facts.known, expected[id][0], id);
    for (const seat of ['changnam', 'teacher']) assert.deepEqual([ensembleWorldView(end, seat).ending.id, ensembleWorldView(end, seat).ending.title], [id, expected[id][1]]);
  }
  assert.equal(ensembleBoard(play(paths.all)).facts[0].text, '마을에 난 불 · 이웃에게 나눈 옷 · 어머니께 드린 셔츠 · 앞을 보지 못하시는 어머니');
});

test('v5 shirt: v4 rooms keep their manuscript; every v4 path still exists in v5', () => {
  const old = play(paths.all, 'ensemble-v4');
  assert.equal(old.node, 'end');
  assert(!('known' in old.facts));
  assert.equal('board' in ensembleWorldView(old, 'changnam'), false);
  const v4 = ensembleWork(shirt, 'ensemble-v4');
  for (const [id, node] of Object.entries(v4.nodes)) {
    const v5 = work.nodes[id];
    assert.deepEqual([v5.scene, v5.actor, v5.text, v5.partner], [node.scene, node.actor, node.text, node.partner], id);
    for (const c of node.choices) assert(v5.choices.filter(copy => copy.id === c.id).every(copy => copy.next === c.next), `${id}/${c.id} keeps its route`);
    assert.deepEqual([...new Set(v5.choices.map(c => c.id))], node.choices.map(c => c.id), id);
  }
});
