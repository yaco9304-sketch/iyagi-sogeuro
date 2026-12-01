import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createEnsembleWorld, ensembleNode, ensembleStep, ensembleWorldView,
} from '../dist/ensemble-engine.js';
import {
  ensembleEvidence, ensembleLearning, ensembleSourcePages, princeReflectionQuestion,
} from '../dist/ensemble-learning.js';
import { createEnsembleStore } from '../src/services/ensemble-store.ts';

const prince = 'happy-prince-v1';
const advance = (world, action) => ensembleStep(world, ensembleNode(world).actor, action);
const play = (actions, edition = 'ensemble-v5') =>
  actions.reduce((world, action) => advance(world, action), createEnsembleWorld(prince, ['me', 'partner'], edition));

test('Happy Prince v5 reflection question matches both actual branch and picked quote speaker/passage', () => {
  const leaveWorld = play(['withdraw', 'leave']);
  const restWorld = play(['withdraw', 'rest']);
  const princeLeave = ensembleWorldView(leaveWorld, 'me');
  const princeRest = ensembleWorldView(restWorld, 'me');
  const swallowLeave = ensembleWorldView(leaveWorld, 'partner');
  const swallowRest = ensembleWorldView(restWorld, 'partner');

  const princeAsk = ensembleEvidence(prince, 'ensemble-v5', 0, { page: 5, block: 1 });
  const swallowReply = ensembleEvidence(prince, 'ensemble-v5', 0, { page: 6, block: 1 });
  const swallowEgypt = ensembleEvidence(prince, 'ensemble-v5', 0, { page: 5, block: 0 });
  assert(princeAsk && swallowReply && swallowEgypt);

  const qLeavePrince = princeReflectionQuestion(princeLeave, ensembleLearning(princeLeave), princeAsk, 0);
  const qLeaveSwallow = princeReflectionQuestion(princeLeave, ensembleLearning(princeLeave), swallowReply, 0);
  const qRestPrince = princeReflectionQuestion(princeRest, ensembleLearning(princeRest), princeAsk, 0);
  const qRestSwallow = princeReflectionQuestion(princeRest, ensembleLearning(princeRest), swallowReply, 0);

  // All four combinations must be distinct and match both branch outcome and quote speaker.
  assert.equal(new Set([qLeavePrince, qLeaveSwallow, qRestPrince, qRestSwallow]).size, 4);
  assert.match(qLeavePrince, /지붕 너머로 날아갔어요/);
  assert.match(qLeavePrince, /짚은 왕자의 말/);
  assert.doesNotMatch(qLeavePrince, /짚은 제비의 답/);

  assert.match(qLeaveSwallow, /지붕 너머로 날아갔어요/);
  assert.match(qLeaveSwallow, /짚은 제비의 답/);
  assert.doesNotMatch(qLeaveSwallow, /짚은 왕자의 말/);

  assert.match(qRestPrince, /발치에 앉아 잠시 쉬었어요/);
  assert.match(qRestPrince, /짚은 왕자의 말/);

  assert.match(qRestSwallow, /발치에 앉아 잠시 쉬었어요/);
  assert.match(qRestSwallow, /짚은 제비의 답/);

  // Swallow role view reflects swallow's branch and picked speaker without claiming prince's private intent.
  const qSwallowEgypt = princeReflectionQuestion(swallowLeave, ensembleLearning(swallowLeave), swallowEgypt, 0);
  assert.match(qSwallowEgypt, /루비를 옮기지 않고 지붕 너머로 날아갔어요/);
  assert.match(qSwallowEgypt, /짚은 제비의 말/);
  const qSwallowRestReply = princeReflectionQuestion(swallowRest, ensembleLearning(swallowRest), swallowReply, 0);
  assert.match(qSwallowRestReply, /발치에 앉아 잠시 쉬었어요/);
  assert.match(qSwallowRestReply, /짚은 제비의 답/);
});

test('switching to an unexperienced scene quote never presupposes unexperienced events or wrong speakers', () => {
  const earlyEnd = play(['withdraw', 'leave']);
  const view = ensembleWorldView(earlyEnd, 'me');
  const learning = ensembleLearning(view);

  // Scene 1: swallow refuses to pluck the eye
  const eyeRefusal = ensembleEvidence(prince, 'ensemble-v5', 1, { page: 11, block: 2 });
  const qEye = princeReflectionQuestion(view, learning, eyeRefusal, 1);
  assert.match(qEye, /아직 겪지 않은 대목/);
  assert.match(qEye, /짚은 제비의 말과 행동/);
  assert.doesNotMatch(qEye, /작가에게 전해졌어요|한쪽 눈을 남겨/);

  // Scene 1: writer speaks
  const writerLine = ensembleEvidence(prince, 'ensemble-v5', 1, { page: 12, block: 0 });
  const qWriter = princeReflectionQuestion(view, learning, writerLine, 1);
  assert.match(qWriter, /아직 겪지 않은 대목/);
  assert.match(qWriter, /짚은 작가의 말/);

  // Scene 3: art professor speaks
  const professorLine = ensembleEvidence(prince, 'ensemble-v5', 3, { page: 9, block: 6 });
  const qProf = princeReflectionQuestion(view, learning, professorLine, 3);
  assert.match(qProf, /아직 겪지 않은 대목/);
  assert.match(qProf, /짚은 미술 교수의 말/);
  assert.doesNotMatch(qProf, /금박이 거리의 사람들에게 나누어졌어요/);

  // Experienced Scene 3 (gold given) reflects actual branch when picking Scene 3 or Scene 0
  const goldWorld = play(['request', 'accept', 'deliver', 'watch', 'report', 'stay', 'request', 'deliver', 'detail', 'heard', 'stay', 'request', 'deliver', 'tell', 'request', 'give', 'detail', 'heard']);
  const goldView = ensembleWorldView(goldWorld, 'me');
  const qGoldProf = princeReflectionQuestion(goldView, ensembleLearning(goldView), professorLine, 3);
  assert.match(qGoldProf, /금박이 거리의 사람들에게 나누어졌어요/);
  assert.match(qGoldProf, /짚은 미술 교수의 말/);

  const rubyQuote = ensembleEvidence(prince, 'ensemble-v5', 0, { page: 4, block: 0 });
  const qGoldScene0 = princeReflectionQuestion(goldView, ensembleLearning(goldView), rubyQuote, 0);
  assert.match(qGoldScene0, /어머니의 집에 전해졌어요/);
  assert.match(qGoldScene0, /짚은 왕자의 말/);
});

test('Happy Prince v5 ending original dialog opens scoped to linked scene first and allows optional full browse', async () => {
  const stored = new Map();
  const priorStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: key => stored.get(key) ?? null, setItem: (key, value) => stored.set(key, value) },
  });
  try {
    // v10 ended right after an early withdrawal; this dialog check reopens that saved v10 ending.
    const ended = play(['withdraw', 'rest'], 'ensemble-v10');
    stored.set(`iyagi-ensemble-solo-v1:${prince}:seat0`, JSON.stringify({ id: 'v10-prince-withdraw', world: ended }));
    const store = createEnsembleStore(`?solo=${prince}&seat=0`);
    store.resume();

    const end = store.getSnapshot().screen;
    assert.equal(end.kind, 'ending');
    assert.equal(end.scene.view.edition, 'ensemble-v10');
    assert.equal(ensembleSourcePages(prince, 'ensemble-v5', 0).length, 4);
    const scene0Pages = ensembleSourcePages(prince, end.scene.view.edition, 0);
    assert.equal(scene0Pages.length, 5);

    store.open('reading');
    let dialog = store.getSnapshot().dialog;
    assert.equal(dialog.kind, 'reading');
    assert.equal(dialog.scope, 'scene');
    assert.equal(dialog.index, 0);
    assert.equal(dialog.count, 5);
    assert.equal(dialog.totalCount, 17);
    assert.equal(dialog.pageIndex, scene0Pages[0].index);

    // Stepping backward at start of scoped range does not jump to summary page 3
    store.page(-1);
    dialog = store.getSnapshot().dialog;
    assert.equal(dialog.index, 0);
    assert.equal(dialog.pageIndex, scene0Pages[0].index);

    // Stepping forward moves through all 5 scene pages and stops at 5/5
    store.page(1);
    assert.equal(store.getSnapshot().dialog.index, 1);
    assert.equal(store.getSnapshot().dialog.pageIndex, scene0Pages[1].index);
    store.page(1);
    store.page(1);
    store.page(1);
    store.page(1);
    assert.equal(store.getSnapshot().dialog.index, 4);
    assert.equal(store.getSnapshot().dialog.pageIndex, scene0Pages[4].index);

    // Picking quote in scoped mode stores real pageIndex and updates question to match speaker + branch
    store.pickSource(0, { page: scene0Pages[2].index, block: 1 }, '#dialog-pick-6-1');
    await store.continueToWriting();
    const afterWrite = store.getSnapshot().screen;
    assert.equal(afterWrite.kind, 'ending');
    assert.match(afterWrite.question, /발치에 앉아 잠시 쉬었어요/);
    assert.match(afterWrite.question, /짚은 제비의 답/);

    // Optional full browse opens all 17 pages and can return to scene-only mode
    store.open('reading');
    assert.equal(store.getSnapshot().dialog.scope, 'scene');
    store.setReadingScope('all');
    assert.equal(store.getSnapshot().dialog.scope, 'all');
    assert.equal(store.getSnapshot().dialog.count, 17);
    store.setReadingScope('scene');
    assert.equal(store.getSnapshot().dialog.scope, 'scene');
    assert.equal(store.getSnapshot().dialog.count, 5);
  } finally {
    if (priorStorage) Object.defineProperty(globalThis, 'localStorage', priorStorage);
    else delete globalThis.localStorage;
  }
});
