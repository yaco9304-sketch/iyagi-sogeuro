import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  canReflectIndividually, ensembleEditions, ensembleWork, ensembleWorks, hasDeepEnsemble,
} from '../dist/ensemble-content.js';
import {
  createEnsembleWorld, ensembleChoices, ensembleEnding, ensembleNode, ensemblePartnerChoice,
  ensembleStep, ensembleWorldView, matches, validEnsembleWorld,
} from '../dist/ensemble-engine.js';
import {
  ensembleEvidence, ensembleLearning, ensembleSourcePages, workReflectionQuestion,
} from '../dist/ensemble-learning.js';
import { ensembleReadings } from '../dist/ensemble-readings.js';
import { ensembleArt } from '../dist/ensemble-art.js';
import { princeProseEdition, princeProseText } from '../dist/prince-pilot-prose.js';
import { ensembleDigest, ensemblePublic } from '../server/ensemble-flow.js';
import { createEnsembleStore } from '../src/services/ensemble-store.ts';
import { princeDiscussionFor } from '../src/experience/prince-discussion.ts';
import * as parse from '../src/contracts/ensemble.ts';

const edition = 'ensemble-v6';
const prince = 'happy-prince-v1';
const advance = (world, action, speech) => ensembleStep(world, ensembleNode(world).actor, action, speech);
const play = (episode, actions, chosen = edition) =>
  actions.reduce((world, action) => advance(world, action), createEnsembleWorld(episode, ['me', 'partner'], chosen));

test('published v5 manuscript digests stay pinned while v6 adds source pages across all five works', () => {
  const pinnedV5 = JSON.parse(readFileSync(new URL('./fixtures/ensemble-v5-digests.json', import.meta.url)));
  assert(edition in ensembleEditions);
  assert(hasDeepEnsemble(edition));
  assert(!hasDeepEnsemble('ensemble-v5'));
  for (const [episode, expectedDigest] of Object.entries(pinnedV5)) {
    assert.equal(ensembleDigest(episode, 'ensemble-v5'), expectedDigest, `v5 digest changed for ${episode}`);
    assert.notEqual(ensembleDigest(episode, edition), expectedDigest, `v6 digest must differ for ${episode}`);
    assert(canReflectIndividually(episode, edition), `v6 individual reflection enabled for ${episode}`);
    const v5Pages = ensembleReadings(episode, 'ensemble-v5');
    const v6Pages = ensembleReadings(episode, edition);
    assert(v6Pages.length > v5Pages.length, `${episode} adds deep source pages in v6`);
    assert.deepEqual(v6Pages.slice(0, v5Pages.length), v5Pages, `${episode} keeps earlier page indices intact`);
  }
  assert(canReflectIndividually(prince, 'ensemble-v5'));
  assert(!canReflectIndividually('palace-draft-v4', 'ensemble-v5'));
});

function walkV6(episode) {
  const work = ensembleWork(episode, edition), meters = work.meters;
  const factTexts = facts => work.keyFacts.map(f => f.cases.find(c => matches(facts, c.when))?.text ?? f.otherwise);
  const boardOf = facts => JSON.stringify([meters.map(m => facts[m.key]), factTexts(facts)]);
  const edges = new Map(), terminals = new Map(), endings = new Map();
  const stack = [createEnsembleWorld(episode, ['a', 'b'], edition)];
  while (stack.length) {
    const world = stack.pop(), key = JSON.stringify([world.node, world.facts]);
    if (edges.has(key)) continue;
    for (const m of meters) assert(Number.isInteger(world.facts[m.key]) && world.facts[m.key] >= m.min && world.facts[m.key] <= m.max, `${episode}/${m.key} at ${key}`);
    const node = ensembleNode(world);
    if (!node) {
      edges.set(key, []);
      const matching = work.endings.filter(e => matches(world.facts, e.when));
      assert.equal(matching.length, 1, `${episode}: exactly one ending for ${key}`);
      terminals.set(key, matching[0].id);
      if (!endings.has(matching[0].id)) {
        endings.set(matching[0].id, world);
        assert(validEnsembleWorld(world));
        assert.equal(ensembleEnding(world).id, matching[0].id);
      }
      continue;
    }
    const choices = ensembleChoices(world);
    assert(choices.length, `${episode}: no choice at ${key}`);
    const partnerChoice = ensemblePartnerChoice(world);
    assert(choices.some(c => c.id === partnerChoice), `${episode}: invalid partner choice at ${world.node}`);
    const next = choices.map(choice => {
      const after = ensembleStep(world, node.actor, choice.id);
      if (node.private && !choice.public) {
        assert.equal(boardOf(after.facts), boardOf(world.facts), `${episode}:${world.node}/${choice.id} leaked onto shared board`);
      }
      return after;
    });
    edges.set(key, next.map(after => JSON.stringify([after.node, after.facts])));
    stack.push(...next);
  }
  const reverse = new Map();
  for (const [from, tos] of edges) for (const to of tos) reverse.set(to, [...(reverse.get(to) ?? []), from]);
  const canEnd = new Set(terminals.keys()), queue = [...canEnd];
  while (queue.length) for (const from of reverse.get(queue.pop()) ?? []) if (!canEnd.has(from)) { canEnd.add(from); queue.push(from); }
  assert.equal(canEnd.size, edges.size, `${episode}: dead loop detected`);
  assert.deepEqual([...endings.keys()].sort(), work.endings.map(e => e.id).sort(), `${episode}: unreachable ending`);
}

test('v6: all five works terminate cleanly on every path, reach all endings and never leak private observations', () => {
  for (const episode of Object.keys(ensembleWorks)) walkV6(episode);
});

test('v6 Happy Prince: match-girl “lovely bit of glass” scene preserves information boundary and blind prince reply', () => {
  const beforeMatch = play(prince, ['request', 'accept', 'deliver', 'watch', 'report', 'stay', 'request', 'deliver', 'detail', 'heard', 'stay', 'request', 'deliver']);
  assert.equal(beforeMatch.node, 'match-look');
  const swallowPrivate = ensembleWorldView(beforeMatch, 'partner');
  const princeWaiting = ensembleWorldView(beforeMatch, 'me');
  assert.equal(swallowPrivate.myTurn, true);
  const privateArt = ensembleArt(swallowPrivate);
  assert.equal(privateArt?.src, 'assets/scenes/prince-match-look.webp');
  assert.notEqual(ensembleArt(princeWaiting)?.src, privateArt.src);
  assert.match(princeProseText(swallowPrivate, princeProseEdition), /참 예쁜 유리 조각이네!/);
  assert(!JSON.stringify(princeWaiting).includes('유리 조각'));

  // Private `wait` keeps the square observation hidden from the Prince until `match-return`
  const waited = advance(beforeMatch, 'wait', '소녀가 보석인 줄 모르더라');
  assert.equal(waited.node, 'match-return');
  assert(!JSON.stringify(ensembleWorldView(waited, 'me')).includes('소녀가 보석인 줄 모르더라'));

  const briefReply = advance(waited, 'brief');
  assert.equal(briefReply.node, 'match-prince-reply');
  assert.doesNotMatch(ensembleWorldView(briefReply, 'me').text, /유리 조각/);
  assert.equal(ensemblePartnerChoice(briefReply), 'grateful');

  const detailReply = advance(beforeMatch, 'detail');
  assert.equal(detailReply.node, 'match-prince-reply');
  assert.match(ensembleWorldView(detailReply, 'me').text, /예쁜 유리 조각/);
  assert.equal(ensemblePartnerChoice(detailReply), 'urge-leave');

  const intoCity = advance(detailReply, 'urge-leave');
  assert.equal(intoCity.node, 'city');
  const blindEnd = advance(intoCity, 'stay');
  assert.equal(ensembleEnding(blindEnd).id, 'blind');

  // Old v5 still goes straight from last-answer/deliver to city
  const v5AfterLast = play(prince, ['request', 'accept', 'deliver', 'watch', 'report', 'stay', 'request', 'deliver', 'detail', 'heard', 'stay', 'request', 'deliver'], 'ensemble-v5');
  assert.equal(v5AfterLast.node, 'city');
});

test('v6 deep passages and quote-aware reflection prompts work across all five works', () => {
  const expectedTitles = {
    'palace-draft-v4': [1, '은인이라 믿은 용왕과 의심한 신하', /은인이로다|자가사리/],
    'honggildong-v3': [0, '책상을 밀친 탄식과 돌아온 뒤의 눈물', /탄식|속으로 가엾게/],
    'happy-prince-v1': [0, '담장 안의 기쁨과 납 심장의 눈물', /행복한 왕자|즐거움|납 심장/],
    'everlasting-shirt-v1': [2, '두 벌 남았다는 거짓말과 어머니의 눈', /거짓말쟁이|어머니/],
    'emperor-clothes-v1': [1, '임금의 속생각과 입에서 입으로 퍼진 칭찬', /임금의 속생각|칭찬/],
  };
  for (const [episode, [scene, title, promptPattern]] of Object.entries(expectedTitles)) {
    const pages = ensembleSourcePages(episode, edition, scene);
    const target = pages.find(page => page.title === title);
    assert(target, `${episode} scene ${scene} includes ${title}`);
    const ev = ensembleEvidence(episode, edition, scene, { page: target.index, block: 0 });
    assert(ev, `${episode} resolves evidence block for ${title}`);

    let world = createEnsembleWorld(episode, ['me', 'partner'], edition);
    while (world.node !== 'end') world = advance(world, ensembleChoices(world)[0].id);
    const view = parse.current({ ...ensembleWorldView(world, 'me'), form: 'evidence-v1' });
    const prompt = workReflectionQuestion(view, ensembleLearning(view), ev, scene);
    assert.match(prompt, promptPattern, `${episode} dynamic reflection question`);
  }
  // Happy Prince scene 3 links both Mystery/Misery and opening lead heart for 수미상관
  const princeScene3 = ensembleSourcePages(prince, edition, 3).map(p => p.title);
  assert(princeScene3.includes('신기한 먼 나라와 가장 큰 신비'));
  assert(princeScene3.includes('담장 안의 기쁨과 납 심장의 눈물'));
});

test('v6 group discussion covers split-night Happy Prince pairs and all other four works', () => {
  const roster = ['a', 'b', 'c', 'd'].map(id => ({ id }));
  const makeView = (ep, w1, w2, studentIndex = 0) => {
    const worlds = [w1, w2].map((w, i) => ({
      ...structuredClone(w),
      members: [roster[i * 2].id, roster[i * 2 + 1].id],
      readers: [roster[i * 2].id, roster[i * 2 + 1].id],
    }));
    const room = { episode: ep, activityVersion: edition, reflectionForm: 'evidence-v1', roster, worlds, acks: { done: {} } };
    return parse.current(ensemblePublic(room, roster[studentIndex]));
  };

  // Happy Prince: Pair 1 stays with blind prince (`blind`), Pair 2 leaves after ruby (`journey`)
  const stayedBlind = play(prince, ['request', 'accept', 'deliver', 'watch', 'report', 'stay', 'request', 'deliver', 'detail', 'heard', 'stay', 'request', 'deliver', 'detail', 'urge-leave', 'stay']);
  const leftEarly = play(prince, ['request', 'accept', 'deliver', 'watch', 'report', 'leave']);
  const splitPrince = makeView(prince, stayedBlind, leftEarly, 0);
  const splitTurns = princeDiscussionFor(splitPrince, false);
  assert(splitTurns);
  assert.match(splitTurns[0], /앞을 볼 수 없는 왕자 곁에/);
  assert.match(splitTurns[0], /아직 이집트로 갈 수 있는 제비/);
  assert.match(splitTurns[1], /너는 이집트로 떠나야 해/);

  // Happy Prince: Both pairs deliver last sapphire — recalls whether match-girl's words were reported
  const matchBrief = play(prince, ['request', 'accept', 'deliver', 'watch', 'report', 'stay', 'request', 'deliver', 'detail', 'heard', 'stay', 'request', 'deliver', 'brief', 'grateful', 'stay']);
  const bothMatch = makeView(prince, stayedBlind, matchBrief, 0);
  const bothMatchTurns = princeDiscussionFor(bothMatch, false);
  assert.match(bothMatchTurns[0], /예쁜 유리 조각/);
  const secondPairView = makeView(prince, stayedBlind, matchBrief, 2);
  assert.match(princeDiscussionFor(secondPairView, false)[0], /건넸다는 말만 들었어요/);

  // Other four works all produce 2-turn discussions (both same-ending and split-ending)
  const tokkiLand = play('palace-draft-v4', ['liver', 'quote', 'escort', 'mission', 'confirm', 'mission', 'reveal', 'plead', 'leave']);
  const tokkiHeld = play('palace-draft-v4', ['stop', 'relay']);
  const tokkiSplit = princeDiscussionFor(makeView('palace-draft-v4', tokkiLand, tokkiHeld), false);
  assert(tokkiSplit && tokkiSplit.length === 2);
  assert.match(tokkiSplit[0], /결말에 닿았어요/);

  for (const ep of ['honggildong-v3', 'everlasting-shirt-v1', 'emperor-clothes-v1']) {
    let w = createEnsembleWorld(ep, ['a', 'b'], edition);
    while (w.node !== 'end') w = advance(w, ensembleChoices(w)[0].id);
    const turns = princeDiscussionFor(makeView(ep, w, w), false);
    assert(turns && turns.length === 2, `${ep} provides 2-step group discussion`);
  }
});

test('v6 solo bookmarks branch cleanly from a chosen scene, preserve firstThought and compare endings/meters', async () => {
  const stored = new Map();
  const priorStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: key => stored.get(key) ?? null, setItem: (key, value) => stored.set(key, value) },
  });
  try {
    const store = createEnsembleStore(`?solo=${prince}&seat=0`);
    store.firstNote('왜 행복한 왕자인데 눈물을 흘릴까?');
    store.begin();
    while (store.getSnapshot().screen.kind !== 'ending') {
      const s = store.getSnapshot().screen;
      if (s.kind === 'role-change') store.confirmRole(s.roleKey, s.scene.view.role);
      else if (s.kind === 'turn' && !s.scene.view.myTurn) await store.npc();
      else if (s.kind === 'turn') {
        store.select(s.scene.view.node === 'match-prince-reply' ? 'grateful' : s.scene.view.choices[0].id);
        await store.submit();
      }
    }
    const firstEnd = store.getSnapshot().screen;
    assert.equal(firstEnd.kind, 'ending');
    assert.equal(firstEnd.firstThought, '왜 행복한 왕자인데 눈물을 흘릴까?');
    assert.equal(firstEnd.scene.view.ending?.id, 'grey');
    assert.deepEqual(firstEnd.bookmarks.map(b => b.scene), [1, 2, 3]);

    // Jump back to Scene 2 (남은 눈과 머무름) without replaying Scenes 0 and 1
    store.restartFromScene(2);
    const resumed = store.getSnapshot().screen;
    assert.equal(resumed.kind, 'turn');
    assert.equal(resumed.scene.view.scene, 2);
    assert.equal(resumed.scene.view.node, 'last-request');
    store.select('keep');
    await store.submit();
    // v11: keeping the last eye brings the request back the next night; letting the swallow go leads to spring.
    assert.equal(store.getSnapshot().screen.scene.view.node, 'last-next-night');
    store.select('let-go');
    await store.submit();
    while (store.getSnapshot().screen.kind !== 'ending') {
      const s = store.getSnapshot().screen;
      if (s.kind === 'role-change') store.confirmRole(s.roleKey, s.scene.view.role);
      else if (!s.scene.view.myTurn) await store.npc();
      else { store.select(s.scene.view.choices[0].id); await store.submit(); }
    }

    const secondEnd = store.getSnapshot().screen;
    assert.equal(secondEnd.kind, 'ending');
    assert.equal(secondEnd.firstThought, '왜 행복한 왕자인데 눈물을 흘릴까?');
    assert.equal(secondEnd.scene.view.ending?.id, 'spring-return');
    assert.equal(secondEnd.previous?.ending?.id, 'grey');
    assert(Array.isArray(secondEnd.previous?.meters));
    const saved = parse.solo(JSON.parse(stored.get(`iyagi-ensemble-solo-v1:${prince}:seat0`)));
    assert(validEnsembleWorld(saved.world));
  } finally {
    if (priorStorage) Object.defineProperty(globalThis, 'localStorage', priorStorage);
    else delete globalThis.localStorage;
  }
});
