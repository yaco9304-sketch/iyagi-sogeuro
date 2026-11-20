import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ensembleWork } from '../dist/ensemble-content.js';
import {
  createEnsembleWorld, ensembleBoard, ensembleChoices, ensembleEnding, ensembleNode, ensemblePartnerChoice,
  ensembleStep, ensembleWorldView, validEnsembleWorld
} from '../dist/ensemble-engine.js';

const hong = 'honggildong-v3', edition = 'ensemble-v5';
const work = ensembleWork(hong, edition);
const step = (world, action) => ensembleStep(world, ensembleNode(world).actor, action);
const play = (actions, chosen = edition) => actions.reduce(step, createEnsembleWorld(hong, ['me', 'partner'], chosen));
// Scenes 0~2 as in v4: the moon, the mother's room, the farewell.
const home = ['wish', 'rule', 'leave', 'threat', 'stay', 'tell', 'safe', 'thanks'];
const meters = world => [world.facts.shared, world.facts.pursuit];

test('v5 홍길동전 plays scene 3 instead of stopping at the reading bridge; v4 is unchanged', () => {
  assert.equal(play(home).node, 'den');
  assert.equal(play(home, 'ensemble-v4').node, 'outside');
  assert.equal(work.nodes.outside, undefined);
  assert.equal(ensembleWork(hong, 'ensemble-v4').nodes.outside.kind, 'bridge');
  assert.deepEqual(work.meters.map(m => [m.key, m.min, m.max, m.start]), [['shared', 0, 2, 0], ['pursuit', 0, 4, 0]]);
  assert.deepEqual(meters(createEnsembleWorld(hong, ['a', 'b'])), [0, 0]);
  for (const node of ['den', 'hwalbin', 'granary', 'name', 'father-rumor', 'next-step']) assert.equal(work.nodes[node].scene, 3, node);
  assert.equal(work.nodes['father-rumor'].actor, 1);
  assert.equal(work.scenes[3].roles[1], '아버지');
});

test('v5 홍길동전 keeps the scene 0~2 variants that read facts', () => {
  const heard = play(['wish', 'listen', 'name', 'heard']);
  assert.equal(heard.node, 'reply');
  assert.equal(ensembleWorldView(heard, 'me').text, ensembleWorldView(play(['wish', 'listen', 'name', 'heard'], 'ensemble-v4'), 'me').text);
  assert.match(ensembleWorldView(heard, 'me').text, /되짚어/);
  const sat = play(['wish', 'rule', 'leave', 'wish', 'why', 'limit', 'space', 'sit']);
  assert.equal(sat.facts.motherDecision, 'stayed-today');
  assert.match(ensembleWorldView(sat, 'me').text, /어머니 곁에 앉아/);
  // Facts no condition reads are no longer recorded; the event log still names every action.
  assert.equal(sat.facts.first, undefined);
  assert.deepEqual(sat.events.map(e => e.action), ['wish', 'rule', 'leave', 'wish', 'why', 'limit', 'space', 'sit']);
});

test('v5 홍길동전: each choice cost shows to the seat that chooses, and both seats see the same board after it', () => {
  const den = play(home), gildong = ensembleWorldView(den, 'me');
  assert.equal(gildong.myTurn, true);
  assert.deepEqual(gildong.choices.map(c => [c.id, c.costs]), [['temple', [{ label: '길동을 쫓는 관아', change: 1 }]], ['refuse', []]]);
  assert.deepEqual(ensembleWorldView(den, 'partner').choices, []);
  const temple = step(den, 'temple');
  for (const id of ['me', 'partner']) {
    const board = ensembleWorldView(temple, id).board;
    assert.deepEqual(board.meters.map(m => [m.key, m.value, m.change]), [['shared', 0, 0], ['pursuit', 1, 1]]);
    assert.deepEqual(board.facts.filter(f => f.changed).map(f => [f.label, f.text]),
      [['길동의 이름', '절에서는 ‘홍판서 댁 자제’로 알려졌다'], ['최근에 한 일', '절의 재물을 무리의 소굴로 가져갔다']]);
  }
  const granary = ['granary'].reduce(step, temple);
  assert.deepEqual(ensembleWorldView(granary, 'me').choices.map(c => [c.id, c.costs]),
    [['share', [{ label: '가난한 사람에게 간 몫', change: 1 }]], ['keep', []]]);
  const named = ['keep', 'post'].reduce(step, granary);
  // The father's seat sees the cost of reporting his son, and the rumour of the posted name.
  const father = ensembleWorldView(named, 'partner');
  assert.equal(father.myTurn, true);
  assert.match(father.text, /활빈당 행수 홍길동/);
  assert.deepEqual(father.choices.map(c => [c.id, c.costs]), [['wait', []], ['report', [{ label: '길동을 쫓는 관아', change: 1 }]], ['letter', []]]);
  const reported = step(named, 'report');
  assert.deepEqual(ensembleBoard(reported).meters.map(m => [m.value, m.change]), [[0, 0], [3, 1]]);
  assert.deepEqual(ensembleWorldView(reported, 'me').board, ensembleWorldView(reported, 'partner').board);
  assert.equal(ensembleWorldView(reported, 'me').board.facts[2].text, '도적이 내 아들이라고 조정에 알렸다');
  const last = ensembleWorldView(reported, 'me');
  assert.match(last.text, /홍판서의 아들이라는 것을 알았다/);
  assert.deepEqual(last.choices.map(c => [c.id, c.costs]), [
    ['decoys', [{ label: '길동을 쫓는 관아', change: 1 }]],
    ['give', [{ label: '가난한 사람에게 간 몫', change: 1 }, { label: '길동을 쫓는 관아', change: 1 }]],
    ['rest', []]]);
});

test('v5 홍길동전: reporting needs a rumour that names the family, the eight 길동 need the posted name', () => {
  const quiet = play([...home, 'refuse', 'watch']);
  assert.equal(quiet.node, 'father-rumor');
  assert.match(ensembleWorldView(quiet, 'partner').text, /아무 소식이 없다/);
  assert.deepEqual(ensembleChoices(quiet).map(c => c.id), ['wait', 'letter']);
  const letter = step(quiet, 'letter');
  assert.match(ensembleWorldView(letter, 'me').text, /아버지가 보낸 사람/);
  assert.deepEqual(ensembleChoices(letter).map(c => c.id), ['give', 'rest']);
  const temple = play([...home, 'temple', 'watch']);
  assert.match(ensembleWorldView(temple, 'partner').text, /홍판서 댁 자제/);
  assert(ensembleChoices(temple).some(c => c.id === 'report'));
  const nameless = play([...home, 'refuse', 'granary', 'share', 'nameless', 'wait']);
  assert.equal(ensembleChoices(nameless).some(c => c.id === 'decoys'), false);
});

// One full path per ending, from the opening line to the ending card.
const endings = {
  hidden: { path: ['refuse', 'watch', 'wait', 'rest'], meters: [0, 0], title: '소굴 안의 우두머리' },
  'quiet-help': { path: ['refuse', 'granary', 'share', 'nameless', 'letter', 'rest'], meters: [1, 0], title: '조용히 나눈 몫' },
  // The original's own events: the temple, the granary taken to the den, the name, the eight 길동.
  wanted: { path: ['temple', 'granary', 'keep', 'post', 'wait', 'decoys'], meters: [0, 3], title: '쫓기는 도적의 우두머리' },
  hwalbin: { path: ['temple', 'granary', 'share', 'post', 'report', 'give'], meters: [2, 4], title: '쫓기는 활빈당' }
};
for (const [id, { path, meters: expected, title }] of Object.entries(endings)) {
  test(`v5 홍길동전 ending ${id}: one full path`, () => {
    const world = play([...home, ...path]);
    assert.equal(world.node, 'end');
    assert.deepEqual(meters(world), expected);
    assert.equal(ensembleEnding(world).id, id);
    assert(validEnsembleWorld(world));
    for (const seat of ['me', 'partner']) {
      const view = ensembleWorldView(world, seat);
      assert.equal(view.ending.title, title);
      assert.ok(view.text.length > 10, 'the last choice leaves an outcome');
    }
  });
}

test('v5 홍길동전: the partner always has an authored action in scene 3, so solo play never stalls', () => {
  const seen = new Set(), stack = [play(home)];
  let turns = 0;
  while (stack.length) {
    const world = stack.pop(), key = JSON.stringify([world.node, world.facts]);
    if (seen.has(key) || world.node === 'end') continue;
    seen.add(key);
    const action = ensemblePartnerChoice(world);
    assert(ensembleChoices(world).some(c => c.id === action), `${world.node}: ${action}`);
    turns++;
    for (const c of ensembleChoices(world)) stack.push(step(world, c.id));
  }
  assert(turns > 20);
  // The partner 길동 answers the father's plea with the 활빈 he claims before the king (1468), so the
  // father's seat can reach a second ending in solo play; otherwise he follows the original.
  const pleaded = play([...home, 'temple', 'granary', 'keep', 'post', 'letter']);
  assert.equal(ensemblePartnerChoice(pleaded), 'give');
  assert.equal(ensembleEnding(step(pleaded, 'give')).id, 'hwalbin');
  assert.equal(ensemblePartnerChoice(play([...home, 'temple', 'granary', 'keep', 'post', 'wait'])), 'decoys');
  assert.equal(ensemblePartnerChoice(play([...home, 'temple', 'granary', 'keep', 'post'])), 'wait');
});

test('v5 홍길동전: every meter, ending and new scene cites lines that exist in the transcript', () => {
  const lines = readFileSync(new URL('../../evidence/literature/honggildong.txt', import.meta.url), 'utf8').split('\n');
  const cited = text => [...text.matchAll(/(\d{4})(?:~(\d{4}))?행?/g)].flatMap(([, a, b]) => [Number(a), Number(b ?? a)]);
  for (const item of [...work.meters, ...work.endings]) {
    const numbers = cited(item.basis.source);
    assert(numbers.length, item.key ?? item.id);
    for (const n of numbers) assert(n >= 1080 && n <= lines.length && lines[n - 1].trim(), `${item.key ?? item.id}: line ${n}`);
    assert(item.basis.interpretive === false || typeof item.basis.interpretive === 'string');
  }
  // Spot-check that the cited lines say what the basis claims.
  assert.match(lines[1307], /할빈당/);
  assert.match(lines[1315], /ᄒᆡᆼ슈 홍길동/);
  assert.match(lines[1319], /쳐쇼의 도라오니/);
  assert.match(lines[1277], /홍판셔 ᄃᆡᆨ ᄌᆞ졔/);
  assert.match(lines[1297], /관군을 죠발/);
  // The ending texts name what was gained or given up, never a grade.
  for (const ending of work.endings) assert.doesNotMatch(ending.text, /점수|성공|실패|좋은 결말|나쁜/);
});
