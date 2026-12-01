import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ensembleWork as workForEdition } from '../dist/ensemble-content.js';
import { createEnsembleWorld as worldForEdition, ensembleBoard, ensembleChoices, ensembleEnding, ensembleNode, ensemblePartnerChoice, ensembleStep, ensembleWorldView, matches, validEnsembleWorld } from '../dist/ensemble-engine.js';
import { princeDiscussionFor } from '../src/experience/prince-discussion.ts';
import { ensembleDigest } from '../server/ensemble-flow.js';
import { balanceFailures, surveyPaths } from './ensemble-paths.mjs';

const episode = 'honggildong-v3';
const edition = 'ensemble-v11';
const ensembleWork = work => workForEdition(work, edition);
const createEnsembleWorld = (work, seats, version = edition) => worldForEdition(work, seats, version);
const start = () => createEnsembleWorld(episode, ['a', 'b']);
const step = (world, action) => ensembleStep(world, ensembleNode(world).actor, action);
const play = (world, ...actions) => actions.reduce(step, world);
const reader = world => world.members[ensembleNode(world).actor];
const text = world => ensembleWorldView(world, reader(world)).text;
const actions = world => ensembleChoices(world).map(choice => choice.id);
const sheltered = () => play(start(), 'hurt', 'comfort', 'reason', 'wish', 'where', 'ask-shelter', 'offer', 'stay');
const pair = (world, number) => ({ pair: number, ending: ensembleEnding(world), events: world.events.filter(event => !event.private) });

test('every v10 manuscript stays byte-identical for saved worlds', () => {
  const digests = JSON.parse(readFileSync(new URL('./fixtures/ensemble-v10-digests.json', import.meta.url)));
  for (const [work, digest] of Object.entries(digests)) assert.equal(ensembleDigest(work, 'ensemble-v10'), digest, work);
  const old = play(createEnsembleWorld(episode, ['a', 'b'], 'ensemble-v10'), 'hurt', 'comfort', 'reason', 'wish', 'where', 'ask-shelter', 'offer', 'stay');
  assert.equal(ensembleEnding(old).id, 'sheltered');
});

test('every reachable Gildong path ends in the last scene, and every turn is reachable', () => {
  const work = ensembleWork(episode), last = work.scenes.length - 1, seen = new Set(), states = new Set(), endings = new Set();
  (function explore(world) {
    const key = world.node + JSON.stringify(world.facts);
    if (states.has(key)) return;
    states.add(key);
    if (world.node === 'end') {
      assert.equal(world.events.at(-1).scene, last, JSON.stringify(world.events.map(event => event.node + '/' + event.action)));
      const ending = ensembleEnding(world);
      assert(ending, 'every end has an ending');
      endings.add(ending.id);
      return;
    }
    seen.add(world.node);
    const choices = ensembleChoices(world);
    assert(choices.length, world.node);
    for (const choice of choices) explore(step(world, choice.id));
  })(start());
  assert.deepEqual(Object.keys(work.nodes).filter(id => !seen.has(id)), []);
  assert.deepEqual([...endings].sort(), ['hidden', 'home-mother', 'home-study', 'hwalbin', 'quiet-help', 'wanted']);
  assert(!work.endings.some(ending => ending.id === 'sheltered'));
});

test('the guarded night leads to a morning where the father acts and Gildong decides again', () => {
  const night = sheltered();
  assert.equal(night.node, 'morning');
  assert.match(text(night), /인형이 내 앞에 와서 숨기지 못하고/);
  assert.deepEqual(actions(night), ['expel', 'hide', 'hear']);
  const expelled = step(night, 'expel'), hidden = step(night, 'hide'), heard = step(night, 'hear');
  assert.match(text(expelled), /초난을 집에서 내보내셨다/);
  assert.match(text(hidden), /조용히 덮였다/);
  assert.match(text(heard), /끝까지 들으셨다/);
  for (const morning of [expelled, hidden, heard]) {
    assert.match(text(morning), /(불러도 된다는 말씀은 하지 않으셨다|부르지 못)/);
    assert.deepEqual(actions(morning), ['leave-status', 'leave-deaths', 'stay-again']);
  }
  assert.equal(ensemblePartnerChoice(heard), 'stay-again');
  assert.equal(ensemblePartnerChoice(expelled), 'leave-status');
});

test('leaving after the morning shares the farewell and the stone gate but keeps the reason', () => {
  const status = play(sheltered(), 'expel', 'leave-status');
  const deaths = play(sheltered(), 'expel', 'leave-deaths');
  assert.match(text(status), /받는 대우는 그대로라며/);
  assert.match(text(deaths), /죽음을 지고 이 집에 머물 수 없다며/);
  const statusFarewell = step(status, 'safe'), deathsFarewell = step(deaths, 'safe');
  assert.match(text(statusFarewell), /어머니와 내가 받는 대우는 하룻밤으로 바뀌지 않는다/);
  assert.match(text(deathsFarewell), /내가 지고 가야 한다/);
  const gate = step(statusFarewell, 'thanks');
  assert.equal(gate.node, 'den');
  assert.match(text(gate), /^아침 해가 뜬 뒤에 집을 나섰다/);
  assert.equal(text(gate).match(/돌문을/g)?.length, 1);
  assert.equal(ensembleWorldView(gate, 'a').title, '집 밖에서 얻은 힘');
  const rumor = play(gate, 'refuse', 'watch');
  assert.equal(rumor.node, 'father-rumor');
  assert.match(text(rumor), /하룻밤은 지켜 줄 수 있었지만/);
  const done = play(rumor, 'wait', 'rest');
  assert.equal(ensembleEnding(done).id, 'hidden');
  assert.match(ensembleBoard(done).facts[2].text, /기다린다/);
  assert(validEnsembleWorld(JSON.parse(JSON.stringify(done))));
});

test('Gildong never treats the threat as gone when his father covered it up', () => {
  const morning = play(sheltered(), 'hide');
  assert.match(text(morning), /초난은 아직 이 집에 있다/);
  assert(!ensembleChoices(morning).some(choice => choice.label.includes('위험이 걷혀')));
  const beforeLeaving = step(morning, 'leave-status');
  assert.match(text(beforeLeaving), /그 밤 일을 밖에 알리지 말라고 일렀다/);
  assert.match(text(step(beforeLeaving, 'safe')), /초난은 아직 집에 있다/);
  const heard = play(sheltered(), 'hear', 'leave-deaths', 'safe');
  assert.match(text(heard), /그 밤에 겪은 일을 끝까지 들어 주셨다/);
  const late = play(morning, 'stay-again', 'watch', 'leave-late');
  assert.match(text(late), /산정에서 여러 날을 보낸 뒤/);
  assert.equal(text(late).match(/돌문을/g)?.length, 1);
});

test('staying again reaches an independent last scene inside the house', () => {
  const home = play(sheltered(), 'hide', 'stay-again');
  assert.equal(home.node, 'household');
  const view = ensembleWorldView(home, 'b');
  assert.equal(view.scene, 3);
  assert.equal(view.title, '집 안에서 맞은 날들');
  assert.match(view.text, /산정에 머물게 하고/);
  const allowed = step(home, 'allow');
  assert.match(text(allowed), /형은 잠시 머뭇거렸다/);
  assert.match(ensembleBoard(allowed).facts[2].text, /집에 남은 길동에게/);
  const evening = step(allowed, 'mother');
  assert.equal(evening.node, 'household-evening');
  assert.match(text(evening), /어머니 곁을 떠나지 않는다/);
  assert.match(text(evening), /관상녀가 한 말처럼/);
  assert.equal(ensemblePartnerChoice(evening), 'value');
  const mother = step(evening, 'value');
  assert.match(ensembleBoard(mother).facts[2].text, /재주를 아낀다고/);
  const ending = ensembleWorldView(mother, 'a');
  assert.equal(ending.title, '집 안에서 맞은 날들');
  assert.equal(ending.ending.id, 'home-mother');
  assert.match(ending.ending.text, /서자라는 사실은 그대로였다/);
  assert.equal(ensembleEnding(play(home, 'watch', 'study', 'warn')).id, 'home-study');
  const late = play(home, 'talk', 'leave-late');
  assert.equal(late.node, 'den');
  assert.match(text(late), /^산정에서 여러 날을 보낸 뒤 집을 나섰다/);
  assert.match(text(play(late, 'refuse', 'watch')), /곁에 두고 지켜보는 것만으로는/);
});

test('a class that compares staying home with leaving talks about what protection changed', () => {
  const home = play(sheltered(), 'hide', 'stay-again', 'allow', 'mother', 'value');
  const left = play(start(), 'wish', 'rule', 'reason', 'wish', 'where', 'tell', 'safe', 'thanks', 'refuse', 'watch', 'wait', 'rest');
  const view = ensembleWorldView(home, 'a');
  const questions = princeDiscussionFor({ ...view, world: 1, comparisons: [pair(home, 1), pair(left, 2)] }, false);
  assert.match(questions.join(' '), /한 쌍에서는 길동이 집에 남았고/);
  assert.match(questions.join(' '), /집을 떠난 까닭을 찾아보세요/);
});

const emperor = 'emperor-clothes-v1';
const emperorStart = () => createEnsembleWorld(emperor, ['a', 'b']);

test('every reachable Emperor path ends in the last scene, and the two early endings are gone', () => {
  const work = ensembleWork(emperor), last = work.scenes.length - 1, states = new Set(), seen = new Set(), endings = new Set();
  (function explore(world) {
    const key = world.node + JSON.stringify(world.facts);
    if (states.has(key)) return;
    states.add(key);
    if (world.node === 'end') {
      assert.equal(world.events.at(-1).scene, last, JSON.stringify(world.events.map(event => event.node + '/' + event.action)));
      endings.add(ensembleEnding(world).id);
      return;
    }
    seen.add(world.node);
    const choices = ensembleChoices(world);
    assert(choices.length, world.node);
    for (const choice of choices) explore(step(world, choice.id));
  })(emperorStart());
  assert.deepEqual(Object.keys(work.nodes).filter(id => !seen.has(id)), []);
  assert.deepEqual([...endings].sort(), ['child-stop', 'late-stop', 'quiet-close', 'spoke-plainly', 'to-the-end', 'weavers-seized']);
});

test('a delayed procession comes back once as the weavers press, then the king inspects or marches unseen', () => {
  const delayed = play(emperorStart(), 'look', 'truth', 'delay');
  assert.equal(delayed.node, 'weavers-press');
  assert.match(text(delayed), /비단과 금실을 더 달라고/);
  assert.equal(ensemblePartnerChoice(delayed), 'empty');
  const deadline = step(delayed, 'empty');
  assert.match(text(deadline), /베틀 위에 오르지 않았다고 아뢴다/);
  assert.deepEqual(actions(deadline), ['inspect', 'march']);
  const inspecting = step(deadline, 'inspect');
  assert.equal(inspecting.node, 'inspection');
  assert(!actions(inspecting).includes('delay'), 'the second delay is not offered');
  const unseen = step(deadline, 'march');
  assert.equal(unseen.node, 'public');
  assert.match(text(unseen), /베틀을 직접 보지 않은 채/);
  const heard = play(unseen, 'tell');
  assert.match(text(heard), /베틀을 직접 보러 가지 않았다/);
  const lastTurn = play(unseen, 'keep');
  assert.match(text(lastTurn), /옷이 보이지 않아도 거울 앞에서 입는 시늉/);
  assert.match(ensembleBoard(lastTurn).facts[1].text, /베틀을 보지 않은 채/);
  const ended = play(lastTurn, 'continue', 'continue', 'continue');
  assert.equal(ensembleEnding(ended).id, 'to-the-end');
});

test('the emperor remembers seeing the empty loom even if he postponed his verdict', () => {
  const inspected = play(emperorStart(), 'look', 'praise', 'inspect', 'delay', 'empty', 'march');
  assert.match(text(inspected), /베틀 앞에 다녀왔다/);
  assert.match(ensembleBoard(inspected).facts[1].text, /무엇을 보았는지 밝히지 않고 행진/);
  const told = step(inspected, 'tell');
  assert.match(text(told), /내 눈으로 확인한 빈 베틀/);
  for (const lastTurn of [step(told, 'answer'), step(inspected, 'correct'), step(inspected, 'keep')]) {
    assert.match(text(lastTurn), /베틀이 비어 있는 것을 보고도/);
    assert.doesNotMatch(text(lastTurn), /보러 가지 않았/);
  }
});

test('naming the empty loom leads to the day the procession was planned', () => {
  const named = play(emperorStart(), 'look', 'praise', 'inspect', 'admit', 'own');
  assert.equal(named.node, 'exposed-weavers');
  const view = ensembleWorldView(named, 'a');
  assert.equal(view.scene, 2);
  assert.equal(view.title, '빈 베틀이 드러난 뒤');
  assert.match(view.text, /처음에 그 옷감을 아름답다고 보고했다/);
  assert.equal(ensemblePartnerChoice(named), 'own-report');
  const unpraised = play(emperorStart(), 'look', 'truth', 'inspect', 'admit', 'confirm');
  assert(!actions(unpraised).includes('own-report'));
  const king = step(named, 'own-report');
  assert.match(text(king), /처음 한 칭찬부터 바로잡겠다고/);
  assert.equal(ensembleEnding(step(king, 'speak')).id, 'spoke-plainly');
  assert.equal(ensembleEnding(step(king, 'quiet')).id, 'quiet-close');
  const seized = step(step(unpraised, 'recover'), 'seize');
  assert.equal(ensembleEnding(seized).id, 'weavers-seized');
  assert.match(ensembleBoard(seized).facts[1].text, /붙잡으라고/);
  assert.equal(ensembleWorldView(seized, 'b').title, '빈 베틀이 드러난 뒤');
});

const shirt = 'everlasting-shirt-v1';

test('Changnam can take part after sharing a fact, holding back, or asking to speak later', () => {
  const firstDay = play(createEnsembleWorld(shirt, ['a', 'b']), 'ask', 'shoes', 'tell', 'listen', 'wait', 'ask');
  const asked = play(firstDay, 'mother', 'ask');
  assert.equal(asked.node, 'final-disclosure');
  const reveal = step(asked, 'fire');
  assert.match(text(reveal), /마을에 불이 났다는 말을 이제 들었다/);
  assert.doesNotMatch(text(reveal), /보지 못하신/);
  const stop = step(asked, 'stop'), later = step(asked, 'later');
  assert.match(text(stop), /멈춘 자리에서 더 묻지 않았다/);
  assert.match(text(later), /나중에 따로 이야기하고 싶다/);
  for (const detail of [reveal, stop, later]) {
    assert.deepEqual(actions(detail), ['invite', 'start']);
    const joined = step(detail, ensemblePartnerChoice(detail));
    assert.match(text(joined), /겉옷/);
    assert.deepEqual(actions(joined), ['line', 'place']);
    assert.match(ensembleWorldView(step(joined, 'line'), 'a').text, /함께 팔을 들었다/);
    assert.match(ensembleWorldView(step(joined, 'place'), 'a').text, /같은 구령에 맞춰 팔을 들었다/);
  }
  // When Changnam kept his story, the teacher has one more turn after the exercise (80% rule).
  const privateStory = play(firstDay, 'limit', 'revise');
  const exercised = step(privateStory, 'place');
  assert.equal(exercised.node, 'after-class');
  assert.match(text(exercised), /서 있던 자리에서 팔을 들었다/);
  assert.match(text(step(privateStory, 'line')), /줄로 돌아오자 옆 아이가 한 발짝 비켜 주었다/);
  const kept = step(exercised, ensemblePartnerChoice(exercised));
  assert.equal(ensembleEnding(kept).id, 'kept');
  assert.equal(kept.facts.known, 0);
  assert.equal(kept.events.at(-1).scene, 2);
  assert(validEnsembleWorld(JSON.parse(JSON.stringify(kept))));
});

// branch_design.md §10: every invented ending carries at least 80% of the original ending's text.
function balance(episode) {
  const work = ensembleWork(episode), memo = new Map();
  const conditions = work.endings.map(ending => ending.when);
  for (const node of Object.values(work.nodes)) {
    conditions.push(node.requires, ...node.choices.map(choice => choice.when), ...(node.variants ?? []).map(variant => variant.when));
  }
  const fields = [...new Set(conditions.flatMap(when => Object.keys(when ?? {})))];
  const textOf = (node, facts) => (node.variants ?? []).find(item => matches(facts, item.when))?.text ?? node.text;
  const walk = world => {
    const key = JSON.stringify([world.node, ...fields.map(field => world.facts[field])]);
    if (memo.has(key)) return memo.get(key);
    const result = {};
    if (world.node === 'end') result[ensembleEnding(world).id] = {paths: 1, chars: 0};
    else {
      const node = ensembleNode(world), size = textOf(node, world.facts).length;
      for (const choice of ensembleChoices(world)) for (const [id, sub] of Object.entries(walk(step(world, choice.id)))) {
        const total = result[id] ??= {paths: 0, chars: 0};
        total.paths += sub.paths;
        total.chars += sub.chars + sub.paths * size;
      }
    }
    memo.set(key, result);
    return result;
  };
  const totals = walk(createEnsembleWorld(episode, ['a', 'b']));
  return Object.fromEntries(work.endings.filter(ending => totals[ending.id]).map(ending => [ending.id, {original: !ending.basis?.interpretive, average: totals[ending.id].chars / totals[ending.id].paths}]));
}

for (const work of [episode, emperor, shirt]) test(`${work}: every invented ending reads at least 80% of the original ending`, () => {
  const endings = Object.entries(balance(work));
  const original = Math.min(...endings.filter(([, item]) => item.original).map(([, item]) => item.average));
  for (const [id, item] of endings) assert(item.average >= original * 0.8, `${id}: ${Math.round(item.average)} < 80% of ${Math.round(original)}`);
});

// Every work: no path ends before the last scene, no turn is stranded, and the 80% rule holds.
const allWorks = ['palace-draft-v4', 'honggildong-v3', 'happy-prince-v1', 'everlasting-shirt-v1', 'emperor-clothes-v1'];
for (const work of allWorks) test(`${work}: every path reaches the last scene and every invented ending keeps 80% of the original`, () => {
  const survey = surveyPaths(work, 'ensemble-v11');
  assert.equal(survey.early, 0);
  assert.deepEqual(survey.problems, []);
  assert.deepEqual(survey.unreached, []);
  assert.deepEqual(balanceFailures(survey.endings), []);
});

const tokki = 'palace-draft-v4';
const tokkiStart = () => createEnsembleWorld(tokki, ['a', 'b']);

test('a delayed departure brings the court back once in Tokki, and the rabbit can still reach the shore', () => {
  const delayed = play(tokkiStart(), 'liver', 'quote', 'escort', 'delay');
  assert.equal(delayed.node, 'court-presses');
  assert.match(text(delayed), /자라가 출발을 미루자/);
  assert.match(text(delayed), /배를 가르고 보자/);
  assert.equal(ensemblePartnerChoice(delayed), 'go-with');
  const resolve = step(delayed, 'go-with');
  assert.equal(resolve.node, 'turtle-resolve');
  assert.match(text(resolve), /다시는 늦추지 마라/);
  const shore = step(resolve, 'scope');
  assert.equal(shore.node, 'shore');
  assert(actions(shore).includes('remind-limit'));
  const refused = play(tokkiStart(), 'stop', 'relay');
  assert.equal(refused.node, 'court-presses');
  assert.match(text(refused), /아무것도 약속하지 않았다고/);
  assert.deepEqual(actions(refused), ['swear']);
  const swore = play(refused, 'swear', 'mission');
  assert.equal(swore.node, 'shore');
  assert.equal(swore.facts.road, 2);
  const again = play(tokkiStart(), 'liver', 'quote', 'escort', 'delay', 'go-with', 'mission');
  assert(!JSON.stringify(again.events).includes('"court-presses","scene":1,"actor":0,"action":"hold-out"'));
});

test('holding out keeps the rabbit in the palace for the last scene', () => {
  const held = play(tokkiStart(), 'liver', 'quote', 'escort', 'mission', 'wait', 'hold-out');
  assert.equal(held.node, 'palace-kept');
  const view = ensembleWorldView(held, 'b');
  assert.equal(view.scene, 2);
  assert.equal(view.title, '용궁에 붙들린 토끼');
  assert.match(view.text, /자가사리/);
  const rabbit = step(held, 'ask-place');
  assert.match(text(rabbit), /바위의 생김새/);
  for (const [action, ending] of [['wait', 'held-waiting'], ['bargain', 'held-bargain'], ['befriend', 'held-listening']]) {
    const done = step(rabbit, action);
    assert.equal(ensembleEnding(done).id, ending);
    assert.equal(ensembleWorldView(done, 'a').title, '용궁에 붙들린 토끼');
  }
  assert.match(ensembleBoard(rabbit).facts[2].text, /토끼를 용궁에 두고/);
});

const prince = 'happy-prince-v1';
const princeStart = () => createEnsembleWorld(prince, ['a', 'b']);

test('a held-back request comes back the next night once in The Happy Prince', () => {
  const withdrawn = play(princeStart(), 'request', 'question', 'withdraw');
  assert.equal(withdrawn.node, 'ruby-next-night');
  assert.equal(ensembleWorldView(withdrawn, 'a').title, '다음 밤, 다시 루비');
  assert.match(text(withdrawn), /오렌지를 달라고/);
  const answer = step(withdrawn, 'ask-again');
  assert.deepEqual(actions(answer), ['accept', 'leave']);
  const delivering = step(answer, 'accept');
  assert.equal(delivering.node, 'ruby-deliver');
  assert(!actions(delivering).includes('return'), 'the second pause is not offered');
  const eye = play(princeStart(), 'request', 'accept', 'deliver', 'watch', 'report', 'stay', 'stop');
  assert.equal(eye.node, 'eye-next-night');
  assert.match(text(eye), /너무 추워서 더 쓸 수 없다/);
  assert.equal(play(eye, 'ask-again', 'deliver').node, 'writer-look');
  const match = play(princeStart(), 'request', 'accept', 'deliver', 'watch', 'report', 'stay', 'request', 'deliver', 'detail', 'heard', 'stay', 'keep');
  assert.equal(match.node, 'last-next-night');
  assert.match(text(match), /아버지가 때릴 것이다/);
  assert.equal(play(match, 'ask-again', 'deliver').node, 'match-look');
});

test('a departed swallow goes on to Egypt, the prince keeps his winter, and spring decides the ending', () => {
  const left = play(princeStart(), 'request', 'accept', 'deliver', 'watch', 'report', 'leave');
  assert.equal(left.node, 'egypt');
  const egypt = ensembleWorldView(left, 'b');
  assert.equal(egypt.title, '이집트로 간 제비');
  assert.match(egypt.text, /루비를 어머니의 집에 놓고 왔다/);
  const winter = step(left, 'tell');
  assert.equal(winter.node, 'prince-winter');
  assert.equal(ensembleWorldView(winter, 'a').title, '제비가 떠난 겨울');
  assert.match(text(winter), /루비가 빠진 자리/);
  assert(actions(winter).includes('watch') && !actions(winter).includes('listen'));
  const spring = step(winter, 'hope');
  assert.match(text(spring), /왕자 이야기를 했다/);
  assert.equal(ensembleEnding(play(spring, 'return', 'thank')).id, 'spring-return');
  assert.equal(ensembleEnding(play(spring, 'elsewhere', 'wait')).id, 'spring-apart');
  const blind = play(princeStart(), 'request', 'accept', 'deliver', 'watch', 'report', 'stay', 'request', 'deliver', 'detail', 'heard', 'stay', 'request', 'deliver', 'detail', 'urge-leave', 'leave');
  assert.equal(blind.node, 'egypt');
  assert.match(text(blind), /마지막 눈을 광장의 소녀에게/);
  const blindWinter = step(blind, 'tell');
  assert(actions(blindWinter).includes('listen') && !actions(blindWinter).includes('watch'));
  const released = play(princeStart(), 'request', 'decline', 'release');
  assert.equal(released.node, 'egypt');
  assert.match(text(released), /칼자루에는 루비가 그대로/);
  assert.match(ensembleBoard(play(spring, 'return', 'thank')).facts[1].text, /봄에 왕자 곁으로 돌아왔다/);
});
