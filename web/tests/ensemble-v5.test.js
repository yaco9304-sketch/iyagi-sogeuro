import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ensembleEditions, ensembleVersion, ensembleWork } from '../dist/ensemble-content.js';
import {
  createEnsembleWorld, ensembleBoard, ensembleChoices, ensembleEnding, ensembleNode, ensemblePartnerChoice,
  ensembleStep, ensembleWorldView, matches, validEnsembleWorld
} from '../dist/ensemble-engine.js';
import { ensembleDigest, ensemblePublic } from '../server/ensemble-flow.js';
import { ensembleBehaviourFingerprint } from './ensemble-behaviour-fingerprint.js';

const prince = 'happy-prince-v1', edition = 'ensemble-v5';
const fixture = name => JSON.parse(readFileSync(new URL(`./fixtures/${name}`, import.meta.url)));
const play = (actions, chosen = edition) => actions.reduce((world, action) => ensembleStep(world, ensembleNode(world).actor, action), createEnsembleWorld(prince, ['me', 'partner'], chosen));

test('v1–v4 replay, views, partner responses and learning links match the recording made before v5', () => {
  const recorded = fixture('ensemble-behaviour-v1-v4.json').editions;
  for (const [published, works] of Object.entries(recorded))
    for (const [episode, expected] of Object.entries(works))
      assert.deepEqual(ensembleBehaviourFingerprint(episode, published), expected, `${published}/${episode}`);
});

test('published v4 manuscripts keep their digests; v5 carries works without meters unchanged', () => {
  for (const [episode, digest] of Object.entries(fixture('ensemble-v4-digests.json'))) assert.equal(ensembleDigest(episode, 'ensemble-v4'), digest, episode);
  assert(edition in ensembleEditions);
  assert.notEqual(ensembleVersion, 'ensemble-v4');
  for (const episode of Object.keys(ensembleEditions['ensemble-v4'])) {
    if (ensembleWork(episode, edition).meters) continue;
    assert.deepEqual(ensembleWork(episode, edition), ensembleWork(episode, 'ensemble-v4'), episode);
    const world = createEnsembleWorld(episode, ['a', 'b'], edition);
    assert.deepEqual(world.facts, createEnsembleWorld(episode, ['a', 'b'], 'ensemble-v4').facts);
    assert.equal('board' in ensembleWorldView(world, 'a'), false);
  }
  const old = createEnsembleWorld(prince, ['a', 'b'], 'ensemble-v4'), view = ensembleWorldView(old, 'a');
  assert.equal('board' in view, false);
  assert(view.choices.every(choice => !('costs' in choice)));
});

test('numeric conditions and effects; literal values keep plain equality', () => {
  assert(matches({ n: 3 }, { n: { gte: 3 } }));
  assert(matches({ n: 3 }, { n: { gte: 2, lte: 3 } }));
  assert(!matches({ n: 4 }, { n: { lte: 3 } }));
  assert(!matches({ n: '3' }, { n: { gte: 0 } }));
  assert(!matches({}, { n: { lte: 0 } }));
  assert(matches({ flag: false }, { flag: false }));
  assert(!matches({}, { flag: false }));
  const world = createEnsembleWorld(prince, ['me', 'partner'], edition);
  assert.deepEqual([world.edition, world.facts.treasure, world.facts.nights], [edition, 4, 0]);
  const delivered = play(['request', 'accept', 'deliver']);
  assert.deepEqual([delivered.facts.treasure, delivered.facts.nights, delivered.facts.rubyDelivered], [3, 1, true]);
});

// Choices and next states depend only on the node and the facts, so one visit per (node, facts)
// state covers every path. Private observations must not change what both seats see on the board.
function walk(episode) {
  const work = ensembleWork(episode, edition), meters = work.meters;
  const factTexts = facts => work.keyFacts.map(f => f.cases.find(c => matches(facts, c.when))?.text ?? f.otherwise);
  const boardOf = facts => JSON.stringify([meters.map(m => facts[m.key]), factTexts(facts)]);
  const edges = new Map(), terminals = new Map(), endings = new Map(), stack = [createEnsembleWorld(episode, ['a', 'b'], edition)];
  while (stack.length) {
    const world = stack.pop(), key = JSON.stringify([world.node, world.facts]);
    if (edges.has(key)) continue;
    for (const m of meters) assert(Number.isInteger(world.facts[m.key]) && world.facts[m.key] >= m.min && world.facts[m.key] <= m.max, `${m.key} at ${key}`);
    const node = ensembleNode(world);
    if (!node) {
      edges.set(key, []);
      const matching = work.endings.filter(e => matches(world.facts, e.when));
      assert.equal(matching.length, 1, `exactly one ending for ${key}`);
      terminals.set(key, matching[0].id);
      if (!endings.has(matching[0].id)) { endings.set(matching[0].id, world); assert(validEnsembleWorld(world)); assert.equal(ensembleEnding(world).id, matching[0].id); }
      continue;
    }
    const choices = ensembleChoices(world);
    assert(choices.length, `no choice at ${key}`);
    const next = choices.map(choice => {
      const after = ensembleStep(world, node.actor, choice.id);
      if (node.private && !choice.public) assert.equal(boardOf(after.facts), boardOf(world.facts), `${world.node}/${choice.id} is private but changes the board`);
      return after;
    });
    edges.set(key, next.map(after => JSON.stringify([after.node, after.facts])));
    stack.push(...next);
  }
  // Every state can still reach an ending (no loop without a way out).
  const reverse = new Map();
  for (const [from, tos] of edges) for (const to of tos) reverse.set(to, [...(reverse.get(to) ?? []), from]);
  const canEnd = new Set(terminals.keys()), queue = [...canEnd];
  while (queue.length) for (const from of reverse.get(queue.pop()) ?? []) if (!canEnd.has(from)) { canEnd.add(from); queue.push(from); }
  assert.equal(canEnd.size, edges.size);
  assert.deepEqual([...endings.keys()].sort(), work.endings.map(e => e.id).sort());
  assert(work.endings.length >= 3);
  // Endings are told apart by the meters alone, and every meter and ending cites the original.
  assert(work.endings.every(e => Object.keys(e.when).length && Object.keys(e.when).every(key => meters.some(m => m.key === key))));
  for (const item of [...meters, ...work.endings]) assert(item.basis?.source && 'interpretive' in item.basis, `${episode}: basis for ${item.key ?? item.id}`);
  return edges.size;
}

test('v5: every meterized work ends on every path, reaches every ending, keeps meters in range and never leaks the board', () => {
  const meterized = Object.entries(ensembleEditions[edition]).filter(([, w]) => w.meters);
  assert(meterized.some(([episode]) => episode === prince));
  for (const [, w] of Object.entries(ensembleEditions[edition])) { assert((w.meters ?? []).length <= 2); assert((w.keyFacts ?? []).length <= 3); }
  for (const [episode] of meterized) assert(walk(episode) > (episode === prince ? 1000 : 1), episode);
});

test('v5 prince: the board shows each choice cost to both seats and the change right after it', () => {
  const asked = play(['request', 'accept']), swallow = ensembleWorldView(asked, 'partner');
  assert.deepEqual(swallow.choices.find(c => c.id === 'deliver').costs, [{ label: '왕자의 보석·금박', change: -1 }, { label: '제비가 머문 밤', change: 1 }]);
  assert.deepEqual(swallow.choices.find(c => c.id === 'return').costs, []);
  const before = ensembleWorldView(asked, 'me').board;
  assert.deepEqual(before.meters.map(m => [m.value, m.change]), [[4, 0], [0, 0]]);
  const after = play(['request', 'accept', 'deliver']);
  for (const id of ['me', 'partner']) {
    const board = ensembleWorldView(after, id).board;
    assert.deepEqual(board.meters.map(m => [m.key, m.value, m.change]), [['treasure', 3, -1], ['nights', 1, 1]]);
    assert.deepEqual(board.facts.filter(f => f.changed).map(f => f.text), ['이집트로 가는 길을 미루고 있다', '바느질하는 어머니']);
    assert.equal(board.meters[0].units.length, 4);
  }
  // The private visit to the house is the next event; the board stays as the prince last saw it.
  const visited = ensembleStep(after, 1, 'fan');
  assert.deepEqual(ensembleBoard(visited).meters.map(m => [m.value, m.change]), [[3, 0], [1, 0]]);
  assert.equal(ensembleWorldView(after, 'me').ending, null);
});

test('v5 prince: the thanks after the writer leads to the swallow choosing the third night', () => {
  const thanked = play(['request', 'accept', 'deliver', 'watch', 'report', 'stay', 'request', 'deliver', 'detail', 'heard']);
  assert.equal(thanked.node, 'eye-travel-choice');
  assert.match(ensembleWorldView(thanked, 'partner').text, /고맙다고 했다/);
  assert.equal(ensemblePartnerChoice(thanked), 'stay');
  const blind = ['stay', 'request', 'deliver', 'tell', 'request', 'give', 'detail', 'heard'].reduce((w, a) => ensembleStep(w, ensembleNode(w).actor, a), thanked);
  assert.deepEqual([blind.node, blind.facts.treasure, blind.facts.nights, ensembleEnding(blind).id], ['end', 0, 4, 'grey']);
  assert.equal(ensembleWorldView(blind, 'me').ending.title, '잿빛이 된 왕자와 추워지는 제비');
  // The old v4 path is unchanged: thanks goes straight to the last request.
  assert.equal(play(['request', 'accept', 'deliver', 'watch', 'report', 'stay', 'request', 'deliver', 'detail', 'heard'], 'ensemble-v4').node, 'last-request');
});

test('v5 rooms compare where each pair\'s meters ended and which ending that made', () => {
  const kept = play(['withdraw', 'leave']), given = play(['request', 'accept', 'deliver', 'watch', 'report', 'leave']);
  const roster = ['a', 'b', 'c', 'd'].map(id => ({ id }));
  const worlds = [kept, given].map((w, i) => ({ ...structuredClone(w), members: [roster[i * 2].id, roster[i * 2 + 1].id], readers: [roster[i * 2].id, roster[i * 2 + 1].id] }));
  const room = { episode: prince, activityVersion: edition, roster, worlds, acks: { done: {} } };
  const view = ensemblePublic(room, roster[0]);
  assert.deepEqual(view.comparisons.map(p => [p.ending.id, p.meters.map(m => m.value)]), [['kept', [4, 0]], ['journey', [3, 1]]]);
  const oldRoom = { ...room, activityVersion: 'ensemble-v4', worlds: [play(['withdraw', 'leave'], 'ensemble-v4'), play(['withdraw', 'rest'], 'ensemble-v4')].map((w, i) => ({ ...w, members: [roster[i * 2].id, roster[i * 2 + 1].id], readers: [roster[i * 2].id, roster[i * 2 + 1].id] })) };
  assert(ensemblePublic(oldRoom, roster[0]).comparisons.every(p => !('meters' in p) && !('ending' in p)));
});
