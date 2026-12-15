import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { ensembleVersion, ensembleWork, ensembleWritingVersion } from '../dist/ensemble-content.js';
import { emperorProposalPilot } from '../dist/ensemble-picture-editions.js';
import { createEnsembleWorld, ensembleChoices, ensembleNode, ensemblePartnerChoice, ensembleStep, ensembleWorldView, restoreEnsembleWorld } from '../dist/ensemble-engine.js';
import { ensembleLearning, ensembleSourcePages } from '../dist/ensemble-learning.js';
import { ensembleDigest } from '../server/ensemble-flow.js';
import { RoomStore } from '../server/room-store.js';
import { createClassroom } from '../server/classroom-store.js';

const episode = 'emperor-clothes-v1';
const node = 'king-plan-response';
const released = 'ensemble-v16';
const prefix = ['separate-notes', 'both', 'compare', 'plan'];
function proposal(edition, action, speech) {
  let world = createEnsembleWorld(episode, ['신하', '임금'], edition);
  for (const move of prefix) world = ensembleStep(world, ensembleNode(world).actor, move);
  return ensembleStep(world, 0, action, speech);
}

test('the emperor pilot changes only the response variants and keeps published manuscript and restoration intact', () => {
  assert.equal(ensembleVersion, 'ensemble-v18');
  const base = ensembleWork(episode, released), pilot = ensembleWork(episode, emperorProposalPilot);
  assert.deepEqual(ensembleWork(episode).nodes[node], pilot.nodes[node]);
  const { variants, ...turn } = pilot.nodes[node];
  assert.deepEqual(turn, base.nodes[node]);
  assert.deepEqual({ ...pilot, nodes: { ...pilot.nodes, [node]: turn } }, base);
  assert.deepEqual(variants.map(v => v.when), [{ verificationPlan: 'inspect' }, { verificationPlan: 'hold' }]);
  assert.equal(ensembleDigest(episode, released), '26d322c723fa6e52e9a0a7cfa49a7fe8d76afffabba1e7739be3ae12426e8b06');
  assert.notEqual(ensembleDigest(episode, released), ensembleDigest(episode, emperorProposalPilot));
  const savedViews = ['together', 'hold'].map(action => {
    const saved = proposal(released, action);
    const restored = restoreEnsembleWorld(JSON.parse(JSON.stringify(saved)));
    assert.deepEqual(restored, saved);
    return ensembleWorldView(restored, '임금').text;
  });
  assert.equal(savedViews[0], savedViews[1]);
});

test('a synthetic class can opt in for this work only; ordinary classroom creation keeps its published edition', () => {
  const input = { episode, role:'emperor-minister', groups:1, requestId:randomUUID(),
    activityVersion:emperorProposalPilot, writingVersion:ensembleWritingVersion };
  const store = new RoomStore();
  assert.throws(() => createClassroom(store, input), {status:400});
  assert.throws(() => createClassroom(store, {...input, allowEmperorPilot:true}), {status:400});
  assert.throws(() => createClassroom(store, {...input, episode:'honggildong-v3', role:'gildong'}, {allowEmperorPilot:true}), {status:400});
  assert.deepEqual(Object.keys(store.rooms), []);
  assert.equal(createClassroom(store, input, {allowEmperorPilot:true}).snapshot.activityVersion, emperorProposalPilot);
  assert.equal(createClassroom(store, {...input, requestId:randomUUID(), activityVersion:ensembleVersion}).snapshot.activityVersion, ensembleVersion);
});

for (const [offer, plan, words, oppositeSpeech] of [
  ['together', 'inspect', /신하와 함께 가면 거기에 무엇이 있는지 내 눈으로 볼 수 있다/, '행진 준비를 먼저 미루고 싶습니다.'],
  ['hold', 'hold', /행진 준비를 미루면 베틀을 살펴볼 시간이 생긴다/, '지금 함께 베틀을 보러 가시지요.'],
]) {
  test('the emperor can accept or counter the public proposal ' + offer, () => {
    const pilot = proposal(emperorProposalPilot, offer, oppositeSpeech);
    const published = proposal(released, offer, oppositeSpeech);
    const king = ensembleWorldView(pilot, '임금'), minister = ensembleWorldView(pilot, '신하');
    assert.match(king.text, words);
    assert.equal(pilot.facts.verificationPlan, plan);
    assert.equal(king.events.at(-1).action, offer);
    assert.equal(king.events.at(-1).speech, oppositeSpeech);
    assert(!king.text.includes(oppositeSpeech));
    assert(king.events.every(e => !e.private));
    assert(minister.events.some(e => e.node === 'loom-notes' && e.private));
    assert.equal(minister.myTurn, false);
    assert.equal(ensemblePartnerChoice(pilot), plan);
    assert.equal(ensemblePartnerChoice(pilot), ensemblePartnerChoice(published));
    assert.deepEqual(king.choices, ensembleWorldView(published, '임금').choices);
    assert.deepEqual(king.choices.map(c => c.id), ['inspect', 'hold']);
    assert.deepEqual(ensembleSourcePages(episode, emperorProposalPilot, king.scene), ensembleSourcePages(episode, released, king.scene));
    assert.equal(ensembleLearning(king).question, ensembleLearning(ensembleWorldView(published, '임금')).question);
    for (const [action, next] of [['inspect','inspection'], ['hold','weavers-press']]) {
      const decided = ensembleStep(pilot, 1, action), original = ensembleStep(published, 1, action);
      assert.equal(decided.node, next);
      assert.deepEqual({...decided, edition:released}, original);
      assert.deepEqual(restoreEnsembleWorld(JSON.parse(JSON.stringify(decided))), decided);
    }
  });
}

test('all published routes into the pilot decision preserve what the emperor knows and who decides', () => {
  const work = ensembleWork(episode, emperorProposalPilot);
  const ancestors = new Set([node]);
  for (let size = 0; size < ancestors.size;) {
    size = ancestors.size;
    for (const [name, scene] of Object.entries(work.nodes)) {
      if (scene.choices.some(choice => ancestors.has(choice.next))) ancestors.add(name);
    }
  }
  const pending = [createEnsembleWorld(episode, ['신하', '임금'], emperorProposalPilot)];
  const arrivals = new Map();
  let histories = 0;
  while (pending.length) {
    const world = pending.pop();
    if (world.node === node) {
      const king = ensembleWorldView(world, '임금'), offer = king.events.at(-1);
      assert.match(king.text, /베틀에 다녀온 신하의 보고를 들었다/);
      assert.match(king.text, /나는 아직 (베틀을 보지 못했다|옷감이 있는지 직접 확인하지 못했다)/);
      assert.match(king.text, /내가 정한다/);
      assert.deepEqual(king.choices.map(c => c.id), ['inspect', 'hold']);
      assert(!world.events.some(e => e.node === 'inspection'));
      const previous = king.events.at(-3);
      const key = previous.node + '/' + previous.action;
      if (!arrivals.has(key)) arrivals.set(key, new Set());
      arrivals.get(key).add(offer.action);
      histories++;
      continue;
    }
    for (const choice of ensembleChoices(world)) {
      if (ancestors.has(choice.next)) pending.push(ensembleStep(world, ensembleNode(world).actor, choice.id));
    }
  }
  assert.equal(histories, 70);
  assert.deepEqual([...arrivals.keys()].sort(), ['minister-pressure/fact', 'minister-pressure/tell', 'report/compare']);
  for (const offers of arrivals.values()) assert.deepEqual([...offers].sort(), ['hold', 'together']);
});
