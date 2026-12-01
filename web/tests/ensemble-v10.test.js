import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ensembleEditions, ensembleVersion } from '../dist/ensemble-content.js';
import { createEnsembleWorld, ensembleBoard, ensembleChoices, ensembleEnding, ensembleNode, ensemblePartnerChoice, ensembleStep, ensembleWorldView, validEnsembleWorld } from '../dist/ensemble-engine.js';
import { sceneLine } from '../dist/prince-scene-lines.js';
import { commonOriginal, princeDiscussionFor } from '../src/experience/prince-discussion.ts';
import { ensembleDigest } from '../server/ensemble-flow.js';

const oldEdition = 'ensemble-v9';
// v10 saved worlds keep replaying on their own manuscript after v11 became current.
const start = episode => createEnsembleWorld(episode, ['a', 'b'], 'ensemble-v10');
const step = (world, action) => ensembleStep(world, ensembleNode(world).actor, action);
const play = (world, ...actions) => actions.reduce(step, world);
const currentText = world => ensembleWorldView(world, world.members[ensembleNode(world).actor]).text;
const actions = world => ensembleChoices(world).map(choice => choice.id);
const pair = (world, pair) => ({ pair, ending: ensembleEnding(world), events: world.events.filter(event => !event.private) });
function groupDiscussion(first, second) {
  const view = ensembleWorldView(first, 'a');
  return princeDiscussionFor({ ...view, world: 1, comparisons: [pair(first, 1), pair(second, 2)] }, false);
}

test('v10 preserves all v9 manuscript digests and saved choices', () => {
  assert(Object.hasOwn(ensembleEditions, 'ensemble-v10'));
  const digests = JSON.parse(readFileSync(new URL('./fixtures/ensemble-v9-digests.json', import.meta.url)));
  for (const [episode, digest] of Object.entries(digests)) {
    assert.equal(ensembleDigest(episode, oldEdition), digest);
    let world = createEnsembleWorld(episode, ['a', 'b'], oldEdition);
    while (world.node !== 'end') world = step(world, ensemblePartnerChoice(world));
    assert(validEnsembleWorld(JSON.parse(JSON.stringify(world))));
    const original = commonOriginal(episode, ensembleVersion);
    assert(original?.blocks.length >= 2);
    assert.match(original.blocks.join(' '), {
      'palace-draft-v4': /은인이로다/,
      'honggildong-v3': /형을 형이라 부르는/,
      'happy-prince-v1': /너는 이집트로 떠나야 해/,
      'everlasting-shirt-v1': /고개를 숙였다/,
      'emperor-clothes-v1': /끝까지 계속해야 해/,
    }[episode]);
    assert.equal(commonOriginal(episode, oldEdition), null);
  }
});

test('Gildong discloses the attack before the father offers protection, and compares staying with departure', () => {
  const episode = 'honggildong-v3';
  const ready = play(start(episode), 'hurt', 'comfort', 'reason', 'wish', 'where');
  const unheard = play(start(episode), 'wish', 'rule', 'reason', 'wish', 'where');
  assert.equal(ready.node, unheard.node);
  assert.match(currentText(ready), /두 사람은 그날 내 손에 목숨을 잃었다/);
  assert.match(currentText(ready), /참인지 나는 모른다/);
  assert(!actions(unheard).includes('ask-shelter'));
  assert.equal(ensemblePartnerChoice(ready), 'ask-shelter');

  const offer = play(ready, 'ask-shelter', 'offer');
  assert.match(currentText(offer), /두 사람이 죽은 사실/);
  const stayed = step(offer, 'stay');
  assert.equal(ensembleEnding(stayed).id, 'sheltered');
  assert.match(ensembleBoard(stayed).facts[2].text, /방에 길동을 머물게/);
  assert(!stayed.events.some(event => event.node === 'den'));
  const leaving = play(offer, 'leave', 'safe');
  assert.match(currentText(leaving), /사람을 두어 나를 지키겠다고/);
  const left = play(leaving, 'thanks', 'temple', 'watch', 'wait', 'rest');
  assert.match(groupDiscussion(stayed, left).join(' '), /하룻밤 더 집에/);
  assert.match(groupDiscussion(stayed, left).join(' '), /허락을 받고도 집을 떠나요/);
});

test('Swallow delivers the last eye before deciding, and the Prince’s reply can change the program partner’s response', () => {
  const episode = 'happy-prince-v1';
  const cityTrip = play(start(episode), 'request', 'accept', 'deliver', 'watch', 'report', 'stay', 'request', 'deliver', 'detail', 'heard', 'stay', 'request', 'deliver');
  assert.equal(cityTrip.facts.staying, undefined);
  assert.doesNotMatch(currentText(step(cityTrip, 'wait')), /곁에 남겠다는 뜻/);
  const brief = step(cityTrip, 'brief');
  assert.doesNotMatch(sceneLine(episode, brief.events.at(-1), ensembleVersion).text, /곁에/);
  assert.doesNotMatch(JSON.stringify(ensembleWorldView(brief, 'a')), /유리 조각/);
  const urged = step(brief, 'urge-leave');
  const thanked = step(brief, 'grateful');
  assert.equal(urged.node, thanked.node);
  assert.match(currentText(urged), /이집트로 떠나라고/);
  assert.equal(ensemblePartnerChoice(urged), 'leave');
  assert.equal(ensemblePartnerChoice(thanked), 'stay');
  const left = step(urged, 'leave');
  assert.match(ensembleBoard(left).facts[1].text, /이집트 쪽으로 날아갔다/);
  assert.equal(left.facts.cityReported, undefined);
  assert.equal(left.facts.treasure, 1);
  assert.equal(ensembleEnding(left).id, 'departed-without-sight');
  assert.match(currentText(step(urged, 'stay')), /왕자는 도시를 둘러보고/);
  const stayed = play(thanked, 'stay', 'tell', 'request', 'give', 'detail', 'heard');
  assert.equal(ensembleEnding(stayed).id, 'grey');
  assert.match(groupDiscussion(left, stayed).join(' '), /제비가 떠날 때 왕자에게 남은 것/);
  const early = play(start(episode), 'withdraw', 'leave');
  assert.match(groupDiscussion(left, early).join(' '), /앞에서 다른 길로/);
});

test('Changnam can add one undisclosed fact or stop, and the Teacher sees only disclosed facts', () => {
  const episode = 'everlasting-shirt-v1';
  const open = play(start(episode), 'ask', 'private', 'private', 'defer', 'mother', 'remember', 'mother', 'ask');
  assert.equal(open.node, 'final-disclosure');
  assert(!actions(open).includes('mother'));
  assert.doesNotMatch(JSON.stringify(ensembleBoard(open)), /앞을 보지 못/);
  const disclosed = step(open, 'mother-sight'), stopped = step(open, 'stop');
  assert.equal(disclosed.facts.known, open.facts.known + 1);
  assert.equal(disclosed.facts.motherSightKnown, true);
  assert.match(ensembleWorldView(disclosed, 'a').text, /앞을 보지 못/);
  assert.equal(stopped.facts.motherSightKnown, false);
  assert.equal(stopped.facts.known, open.facts.known);
  const heard = play(start(episode), 'quiet', 'school', 'fire', 'tell', 'question', 'fire', 'ask', 'neighbors', 'heard', 'ask');
  assert.equal(ensemblePartnerChoice(heard), 'mother');
  const alreadyHeard = play(start(episode), 'quiet', 'school', 'fire', 'tell', 'listen', 'mother', 'ask', 'neighbors', 'heard', 'ask', 'mother-sight');
  assert.equal(alreadyHeard.facts.shirtCountTold, undefined);
  assert.equal(ensembleEnding(alreadyHeard).id, 'all');
  assert.doesNotMatch(ensembleEnding(alreadyHeard).text, /한 벌 더 있다고/);
});

test('Tokki reports the break and a silent minister does not retroactively speak', () => {
  const shore = play(start('palace-draft-v4'), 'liver', 'quote', 'escort', 'mission', 'ask-safety', 'scope');
  const confirmed = play(shore, 'remind-limit', 'report', 'explain', 'confirm');
  assert.match(currentText(confirmed), /한 번 더 확인/);
  assert.equal(ensembleChoices(confirmed).find(choice => choice.id === 'finish').label, '여기서 서로 갈 길을 가기');
  const atEnd = step(confirmed, 'boundary');
  assert.equal(atEnd.facts.leaving, true);
  assert.match(ensembleBoard(atEnd).facts[0].text, /돌아가지 않겠다고/);
  assert.match(ensembleBoard(atEnd).facts[1].text, /되물었다/);
  const silent = play(start('emperor-clothes-v1'), 'look', 'praise', 'inspect', 'praise', 'keep', 'ask', 'continue');
  assert.match(currentText(silent), /신하는 새 말을 보태지/);
  const paused = step(silent, 'pause');
  assert.equal(ensembleEnding(paused).id, 'late-stop');
  assert.doesNotMatch(ensembleWorldView(paused, 'a').text, /신하의 말을 다시 듣고/);
});
