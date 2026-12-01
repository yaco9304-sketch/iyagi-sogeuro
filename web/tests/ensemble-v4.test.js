import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ensembleVersion, ensembleWorks } from '../dist/ensemble-content.js';
import {
  createEnsembleWorld, ensembleChoices, ensembleNode, ensemblePartnerChoice,
  ensembleStep, ensembleWorldView, validEnsembleWorld
} from '../dist/ensemble-engine.js';
import { ensembleEvidence, ensembleLearning } from '../dist/ensemble-learning.js';
import { ensembleReadings } from '../dist/ensemble-readings.js';
import { ensembleArt } from '../dist/ensemble-art.js';
import { ensembleArtCatalog } from '../dist/ensemble-art-catalog.js';
import { ensembleDigest, ensemblePublic } from '../server/ensemble-flow.js';
import { solo as parseSolo } from '../src/contracts/ensemble.ts';
import { createEnsembleStore } from '../src/services/ensemble-store.ts';
import { ensembleStateKey } from './ensemble-state-key.js';

const works = Object.keys(ensembleWorks);
const prince = 'happy-prince-v1';
const advance = (world, action, speech) => ensembleStep(world, ensembleNode(world).actor, action, speech);
const play = (work, actions, edition = ensembleVersion) =>
  actions.reduce((world, action) => advance(world, action), createEnsembleWorld(work, ['me', 'partner'], edition));

test('published v3 manuscript digests and evidence page numbers remain stable for all five works', () => {
  const expected = JSON.parse(readFileSync(new URL('./fixtures/ensemble-v3-digests.json', import.meta.url)));
  for (const episode of works) {
    assert.equal(ensembleDigest(episode, 'ensemble-v3'), expected[episode]);
    assert.notEqual(ensembleDigest(episode, ensembleVersion), expected[episode]);
    assert.deepEqual(ensembleReadings(episode, 'ensemble-v4'), ensembleReadings(episode, 'ensemble-v3'));
    assert.deepEqual(ensembleReadings(episode, 'ensemble-v5'), ensembleReadings(episode, 'ensemble-v3'));
  }
});

// In v10 an early withdrawal ended the story; v11 continues it (ensemble-v11.test.js).
test('early withdrawal leaves the swallow a real choice and the ruby untouched', () => {
  const initial = createEnsembleWorld(prince, ['me', 'partner'], 'ensemble-v10');
  const after = advance(initial, 'withdraw', '언제 출발하니?');
  const swallow = ensembleWorldView(after, 'partner');
  const princeView = ensembleWorldView(after, 'me');
  assert.equal(after.node, 'ruby-no-request');
  assert.equal(swallow.myTurn, true);
  assert.match(swallow.text, /친구들은 먼저 이집트로/);
  assert.doesNotMatch(swallow.text, /아이|어머니|말없이|쉬어 갈 자리를 내/);
  assert.deepEqual(swallow.choices.map(choice => choice.id), ['leave', 'rest']);
  assert.equal(princeView.events[0].label, '이번 부탁을 하지 않기');
  assert.equal(swallow.events[0].label, '왕자의 칼자루에 루비가 그대로 있다');
  assert.equal(swallow.events[0].speech, '언제 출발하니?');
  assert.throws(() => ensembleStep(after, 0, 'leave'));
  assert.equal(ensembleArt(princeView).src, ensembleArtCatalog['ruby-before'].src);
  assert.equal(ensembleArt(swallow).src, ensembleArtCatalog.statue.src);

  const afterTalk = play(prince, ['ask', 'tell', 'withdraw'], 'ensemble-v10');
  assert.match(ensembleWorldView(afterTalk, 'partner').text, /왕자와 말을 나누었다/);
  assert.doesNotMatch(ensembleWorldView(afterTalk, 'partner').text, /아이|어머니|쉬어 갈 자리를 내/);
  assert.equal(ensemblePartnerChoice(afterTalk), 'leave');
  assert.equal(ensemblePartnerChoice(after), 'rest');

  const leave = advance(after, 'leave');
  const rest = advance(after, 'rest');
  assert.notEqual(leave.facts.outcome, rest.facts.outcome);
  for (const end of [leave, rest]) {
    assert.equal(end.node, 'end');
    assert.match(end.facts.outcome, /루비는 왕자의 칼자루에 남았다/);
    assert.equal(end.facts.rubyDelivered, undefined);
    assert(validEnsembleWorld(end));
    const learning = ensembleLearning(ensembleWorldView(end, 'me'));
    assert.equal(learning.own.action, 'withdraw');
    assert.match(learning.question, end === leave ? /“하룻밤만”/ : /“하룻밤은 머물면서”/);
    assert.equal(learning.reply.action, end === leave ? 'leave' : 'rest');
    assert(learning.pages.some(page => page.title === '하룻밤을 부탁하는 왕자'));
  }
  assert.notEqual(ensembleLearning(ensembleWorldView(leave, 'partner')).question,
    ensembleLearning(ensembleWorldView(rest, 'partner')).question);
  const old = play(prince, ['withdraw'], 'ensemble-v3');
  assert.equal(old.node, 'end');
  assert(validEnsembleWorld(old));
});

for (const episode of works) {
  test(`${episode}: both roles take a public choice on every new classroom ending`, () => {
    const work = ensembleWorks[episode], key = ensembleStateKey(work), seen = new Set();
    function explore(world, acted = 0) {
      const state = `${key(world)}/${acted}`;
      if (seen.has(state)) return;
      seen.add(state);
      if (world.node === 'end') {
        assert.equal(acted, 3, JSON.stringify(world.events.map(event => [event.node, event.action])));
        return;
      }
      const node = ensembleNode(world), choices = ensembleChoices(world);
      for (const choice of choices) {
        const next = advance(world, choice.id);
        const deliberate = choices.length > 1 && node.kind !== 'bridge' && !next.events.at(-1).private;
        explore(next, deliberate ? acted | (1 << node.actor) : acted);
      }
    }
    explore(createEnsembleWorld(episode, ['me', 'partner']));
  });

  test(`${episode}: either solo role can reach an ending with authored partner responses`, () => {
    const work = ensembleWorks[episode];
    for (const [id, node] of Object.entries(work.nodes)) {
      assert(node.choices.some(choice => choice.id === node.partner.fallback), id);
      for (const [key, response] of Object.entries(node.partner.after)) {
        const [expectedNode, expectedChoice] = key.split('/');
        assert(work.nodes[expectedNode]?.choices.some(choice => choice.id === expectedChoice), key);
        assert(node.choices.some(choice => choice.id === response), response);
      }
    }
    for (const seat of [0, 1]) {
      const sources = new Set();
      function explore(world) {
        if (world.node === 'end') {
          const learning = ensembleLearning(ensembleWorldView(world, world.members[seat]));
          if (episode === prince && learning.own?.action === 'withdraw' && learning.reply?.node === 'ruby-no-request') {
            assert.match(learning.question, learning.reply.action === 'leave' ? /“하룻밤만”/ : /“하룻밤은 머물면서”/);
          } else {
            assert([learning.own, learning.reply, learning.received].some(event =>
              event && work.nodes[event.node].readingQuestions?.[event.action] === learning.question), learning.question);
          }
          if (!sources.has(learning.scene)) {
            const page = learning.pages[0];
            assert(ensembleEvidence(episode, ensembleVersion, learning.scene, {page:page.index, block:0}));
            assert(validEnsembleWorld(world));
            sources.add(learning.scene);
          }
          return;
        }
        const node = ensembleNode(world), choices = ensembleChoices(world);
        const partnerChoice = ensemblePartnerChoice(world);
        assert(choices.some(choice => choice.id === partnerChoice));
        assert(world.revision < 65);
        for (const action of node.actor === seat ? choices.map(choice => choice.id) : [partnerChoice])
          explore(advance(world, action));
      }
      explore(createEnsembleWorld(episode, ['me', 'partner']));
      assert(sources.size > 0);
    }
  });
}

test('the same response turn can react differently to a heard action in every work', () => {
  const cases = [
    ['palace-draft-v4', ['liver'], 'check', ['ask'], 'question'],
    ['honggildong-v3', ['wish'], 'rule', ['hurt'], 'comfort'],
    [prince, ['request'], 'question', ['ask', 'tell', 'request'], 'limit'],
    ['everlasting-shirt-v1', ['greet', 'shoes', 'tell'], 'question', ['greet', 'shoes', 'ask'], 'allow'],
    ['emperor-clothes-v1', ['look', 'truth'], 'inspect', ['ask', 'praise'], 'ask-pressure']
  ];
  for (const [episode, actions, expected, otherActions, otherExpected] of cases) {
    const first = play(episode, actions), second = play(episode, otherActions);
    assert.equal(first.node, second.node);
    assert.equal(ensemblePartnerChoice(first), expected);
    assert.equal(ensemblePartnerChoice(second), otherExpected);
  }
  const minister = play('emperor-clothes-v1', ['ask']);
  assert.equal(ensemblePartnerChoice(minister), 'praise');
  assert.equal(ensembleWorldView(minister, 'partner').events.length, 0);
  const old = play(prince, ['request'], 'ensemble-v3');
  assert.equal(ensemblePartnerChoice(old), 'accept');
});

test('solo reads a pinned old partner turn and archives it before using the new manuscript', async () => {
  const stored = new Map();
  const priorStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {getItem: key => stored.get(key) ?? null, setItem: (key, value) => stored.set(key, value)}
  });
  try {
    const key = `iyagi-ensemble-solo-v1:${prince}:seat0`;
    const seed = {id:'old-prince', proseEdition:'prince-prose-v1', world:play(prince, ['request'], 'ensemble-v3')};
    parseSolo(seed);
    stored.set(key, JSON.stringify(seed));

    const store = createEnsembleStore(`?solo=${prince}&seat=0`);
    store.resume();
    await store.npc();
    const old = JSON.parse(stored.get(key));
    assert.equal(old.world.edition, 'ensemble-v3');
    assert.equal(old.world.events.at(-1).action, 'accept');
    store.restart();
    assert.deepEqual(JSON.parse(stored.get('iyagi-ensemble-archive:old-prince')), old);
    store.begin();
    assert.equal(store.getSnapshot().screen.scene.view.edition, ensembleVersion);
    store.select('withdraw');
    await store.submit();
    await store.npc();
    // v11: the resting swallow no longer ends the story; the prince may ask again the next night.
    assert.equal(store.getSnapshot().screen.scene.view.node, 'ruby-next-night');
    store.select('let-go');
    await store.submit();
    while (store.getSnapshot().screen.kind !== 'ending') {
      const s = store.getSnapshot().screen;
      if (s.kind === 'role-change') store.confirmRole(s.roleKey, s.scene.view.role);
      else if (!s.scene.view.myTurn) await store.npc();
      else { store.select(s.scene.view.choices[0].id); await store.submit(); }
    }
    const end = store.getSnapshot().screen;
    assert.equal(end.scene.view.ending.id, 'spring-return');
    assert.equal(end.question, end.learning.question);
    const page = end.pages[0];
    store.open('reading');
    assert.equal(store.getSnapshot().dialog.canContinueToWriting, false);
    store.pickSource(end.sourceScene, {page:page.index, block:0}, '#dialog-pick');
    assert.equal(store.getSnapshot().dialog.kind, 'reading');
    assert.equal(store.getSnapshot().dialog.canContinueToWriting, true);
    assert.equal(store.getSnapshot().screen.scene.view.read, false);
    await store.continueToWriting();
    assert.equal(store.getSnapshot().dialog, null);
    assert.equal(store.getSnapshot().focus.selector, '#reflection-title');
    assert.equal(store.getSnapshot().screen.scene.view.read, true);
    store.setMeaning('왕자가 제비에게 부탁한 것은 루비를 가져가는 일이었다.');
    store.setText('체험에서는 제비가 잠깐 쉬었지만 작품에서는 일을 맡았다.');
    store.sourceScene(1);
    assert.equal(store.getSnapshot().screen.sourceScene, 1);
    assert.equal(store.getSnapshot().screen.evidence.title, page.title);
    assert.equal(store.getSnapshot().draft.sourceScene, end.sourceScene);
    assert.equal(store.getSnapshot().draft.sourceMark.page, page.index);
    assert.match(store.getSnapshot().draft.text, /제비가 잠깐 쉬었지만/);
    store.cancelSourceBrowse();
    assert.equal(store.getSnapshot().screen.sourceScene, end.sourceScene);
    await store.reflect();
    assert.match(store.getSnapshot().error, /까닭/);
    assert.equal(end.lensEvent, end.learning.own.id);
    store.setLens('both');
    await store.reflect();
    const saved = parseSolo(JSON.parse(stored.get(key)));
    assert.equal(saved.world.reflections.me.sourceMark.page, page.index);
    assert.equal(saved.world.reflections.me.text, '체험에서는 제비가 잠깐 쉬었지만 작품에서는 일을 맡았다.');
    assert.deepEqual([saved.world.reflections.me.lens, saved.world.reflections.me.lensEvent], ['both', end.learning.own.id]);
  } finally {
    if (priorStorage) Object.defineProperty(globalThis, 'localStorage', priorStorage);
    else delete globalThis.localStorage;
  }
});

test('early prince endings use each role’s public aftermath in class and after reopening solo', () => {
  const stored = new Map();
  const priorStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {getItem: key => stored.get(key) ?? null, setItem: (key, value) => stored.set(key, value)}
  });
  try {
    const cases = [
      [['withdraw', 'leave'], /제비가 지붕 너머로 날아가는/, /나는 루비를 옮기지 않고 지붕 너머로 날아갔다/, '하룻밤을 부탁하는 왕자'],
      [['ask', 'tell', 'withdraw', 'rest'], /제비는 내 발치에 앉아/, /나는 왕자 발치에서 날개를 접고/, '하룻밤을 부탁하는 왕자'],
      [['request', 'decline', 'release'], /나는 제비를 보내 주었고/, /왕자는 나를 보내 주었고/, '하룻밤을 부탁하는 왕자'],
      [['request', 'accept', 'return'], /제비는 보석을 전하기 전에 돌아와/, /왕자에게 맡을 수 없다고 알렸다/, '추운 밤에 따뜻하다는 말']
    ];
    for (const [actions, princeLine, swallowLine, title] of cases) {
      const speech = '내 말은 이대로 남겨 둘게요.';
      const world = actions.reduce((w, action) => advance(w, action, speech), createEnsembleWorld(prince, ['me', 'partner'], 'ensemble-v5'));
      assert.equal(world.node, 'end');
      assert.equal(world.facts.rubyDelivered, undefined);
      const room = { episode: prince, activityVersion: 'ensemble-v5', worlds: [world] };
      for (const [seat, expected] of [princeLine, swallowLine].entries()) {
        const member = world.members[seat];
        const view = ensemblePublic(room, {id:member});
        const learning = ensembleLearning(view);
        assert.match(learning.aftermath, expected);
        assert.match(learning.aftermath, /원작/);
        assert(learning.pages.some(page => page.title === title));
        assert(view.events.every(event => event.speech === speech));
        const soloWorld = seat === 0 ? world : {...world, members: world.members.toReversed()};
        const id = `prince-aftermath-${actions.at(-1)}-${seat}`;
        stored.set(`iyagi-ensemble-solo-v1:${prince}:seat${seat}`, JSON.stringify({id, world:soloWorld}));
        const store = createEnsembleStore(`?solo=${prince}&seat=${seat}`);
        store.resume();
        const end = store.getSnapshot().screen;
        assert.equal(end.kind, 'ending');
        assert.equal(end.learning.aftermath, learning.aftermath);
        assert(end.scene.view.events.every(event => event.speech === speech));
        store.setText('내가 쓰던 감상');
        const reopened = createEnsembleStore(`?solo=${prince}&seat=${seat}`);
        reopened.resume();
        assert.equal(reopened.getSnapshot().draft.text, '내가 쓰던 감상');
      }
      const old = play(prince, actions, 'ensemble-v4');
      assert.equal(ensembleLearning(ensembleWorldView(old, 'me')).aftermath, undefined);
      stored.set(`iyagi-ensemble-solo-v1:${prince}:seat0`, JSON.stringify({id:'old-ending', world:old}));
      const reopened = createEnsembleStore(`?solo=${prince}&seat=0`);
      reopened.resume();
      const oldEnd = reopened.getSnapshot().screen;
      assert.equal(oldEnd.kind, 'ending');
      assert.equal(oldEnd.learning.aftermath, undefined);
    }
  } finally {
    if (priorStorage) Object.defineProperty(globalThis, 'localStorage', priorStorage);
    else delete globalThis.localStorage;
  }
});

test('replay accepts reordered JSON keys and rejects changed or extra values', () => {
  const world = play(prince, ['ask', 'tell', 'withdraw', 'rest']);
  const sortKeys = (_, value) => value && typeof value === 'object' && !Array.isArray(value)
    ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.length - b.length || a.localeCompare(b))) : value;
  const restored = JSON.parse(JSON.stringify(world, sortKeys));
  assert.notEqual(JSON.stringify(world.facts), JSON.stringify(restored.facts));
  assert.notEqual(JSON.stringify(world.events), JSON.stringify(restored.events));
  assert(validEnsembleWorld(restored));
  const withExtra = structuredClone(restored);
  withExtra.events[0].invented = {text:'바뀐 말'};
  assert(!validEnsembleWorld(withExtra));
  restored.facts.talkedBeforeRest = false;
  assert(!validEnsembleWorld(restored));
});
