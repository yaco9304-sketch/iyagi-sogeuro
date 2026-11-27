import test from 'node:test';
import assert from 'node:assert/strict';
import { ensembleWork } from '../dist/ensemble-content.js';
import { createEnsembleWorld, ensembleEnding, ensembleNode, ensemblePartnerChoice, ensembleStep, ensembleWorldView, validEnsembleWorld } from '../dist/ensemble-engine.js';

const tokki = 'palace-draft-v4', edition = 'ensemble-v5';
const play = (actions, chosen = edition) => actions.reduce((world, action) => ensembleStep(world, ensembleNode(world).actor, action), createEnsembleWorld(tokki, ['rabbit', 'turtle'], chosen));
const meters = world => [world.facts.road, world.facts.doubt];
const doubt = change => ({ label: '용궁의 의심', change }), road = change => ({ label: '육지로 가는 길', change });

test('v5 tokki: one full path per ending, chosen by the meters', () => {
  const paths = {
    held: ['liver', 'check', 'alone', 'wait'],
    palace: ['stop', 'relay'],
    harbor: ['liver', 'quote', 'escort', 'delay'],
    trusted: ['liver', 'quote', 'escort', 'mission', 'confirm', 'mission', 'reveal', 'plead', 'leave'],
    doubted: ['liver', 'check', 'escort', 'heard', 'ask-safety', 'scope', 'remind-limit', 'confirm', 'explain', 'full', 'reason'],
  };
  const expected = { held: [0, 3], palace: [0, 2], harbor: [1, 1], trusted: [2, 1], doubted: [2, 2] };
  assert.deepEqual(Object.keys(paths).sort(), ensembleWork(tokki, edition).endings.map(e => e.id).sort());
  for (const [id, actions] of Object.entries(paths)) {
    const world = play(actions);
    assert.equal(world.node, 'end', id);
    assert.deepEqual(meters(world), expected[id], id);
    assert.equal(ensembleEnding(world).id, id);
    assert(validEnsembleWorld(world), id);
    for (const seat of ['rabbit', 'turtle']) assert.equal(ensembleWorldView(world, seat).ending.id, id);
  }
  // The same land path ends differently by how much doubt the palace kept: a turtle who reported the claim
  // as unchecked leaves doubt behind; one who reported it as the rabbit's words does not.
  const land = ['escort', 'mission', 'confirm', 'mission', 'reveal', 'plead', 'leave'];
  assert.equal(ensembleEnding(play(['liver', 'check', ...land])).id, 'doubted');
  assert.equal(ensembleEnding(play(['liver', 'quote', ...land])).id, 'trusted');
  // Insisting twice brings the doubt to zero; the turtle holding back before the sea keeps the rabbit at the palace.
  const insisted = play(['ask', 'question', 'claim', 'escort', 'mission', 'ask-safety', 'hold']);
  assert.deepEqual([meters(insisted), ensembleEnding(insisted).id], [[1, 1], 'harbor']);
});

test('v5 tokki: each seat sees what its own choice costs, and both seats see the change right after it', () => {
  const start = createEnsembleWorld(tokki, ['rabbit', 'turtle'], edition), rabbit = ensembleWorldView(start, 'rabbit');
  assert.deepEqual([start.edition, ...meters(start)], [edition, 0, 2]);
  assert.deepEqual(rabbit.choices.map(c => [c.id, c.costs]), [['liver', [doubt(-1)]], ['ask', []], ['stop', []], ['ask-need', []]]);
  assert.deepEqual(ensembleWorldView(start, 'turtle').choices, []);

  const claimed = play(['liver']);
  for (const seat of ['rabbit', 'turtle']) {
    const board = ensembleWorldView(claimed, seat).board;
    assert.deepEqual(board.meters.map(m => [m.key, m.value, m.change]), [['doubt', 1, -1], ['road', 0, 0]]);
    assert.deepEqual(board.meters[1].units, ['용왕의 허락', '육지 도착']);
    assert.deepEqual(board.facts.filter(f => f.changed).map(f => f.text), ['간을 육지에 두고 왔다고 말했다']);
  }
  const turtle = ensembleWorldView(claimed, 'turtle');
  assert.deepEqual(turtle.choices.map(c => [c.id, c.costs]), [['quote', []], ['check', [doubt(1)]], ['question', []], ['separate-evidence', []]]);

  const reported = play(['liver', 'check']), asking = ensembleWorldView(reported, 'rabbit');
  assert.deepEqual(asking.choices.map(c => [c.id, c.costs]), [['escort', [road(1)]], ['alone', [doubt(1)]], ['withdraw', []]]);
  for (const seat of ['rabbit', 'turtle']) {
    const board = ensembleWorldView(reported, seat).board;
    assert.deepEqual(board.meters.map(m => [m.value, m.change]), [[2, 1], [0, 0]]);
    assert.deepEqual(board.facts.filter(f => f.changed).map(f => [f.label, f.text]), [['자라의 보고', '토끼의 말을 확인하지 못했다고 함께 알렸다']]);
  }

  const departing = play(['liver', 'quote', 'escort', 'mission', 'confirm']);
  assert.deepEqual(ensembleWorldView(departing, 'turtle').choices.map(c => [c.id, c.costs]), [['scope', [road(1)]], ['mission', [road(1)]], ['hold', []]]);
  const landed = ensembleStep(departing, 1, 'scope');
  for (const seat of ['rabbit', 'turtle']) {
    const board = ensembleWorldView(landed, seat).board;
    assert.deepEqual(board.meters.map(m => [m.value, m.change]), [[1, 0], [2, 1]]);
    assert.equal(board.facts[2].text, '육지에 닿았지만 간은 아직 받지 못했다');
  }
  // On land nothing moves the meters; the board still records what each character said.
  const pleaded = play(['liver', 'quote', 'escort', 'mission', 'confirm', 'scope', 'reveal', 'plead']);
  assert.deepEqual(meters(pleaded), [2, 1]);
  assert.deepEqual(ensembleWorldView(pleaded, 'rabbit').board.facts.map(f => f.text), ['간을 몸 밖에 둘 수 없다고 자라에게 밝혔다', '토끼에게 들은 말이라고 전했다', '빈손으로 돌아갈 처지를 토끼에게 털어놓았다']);
});

test('v5 tokki: the turtle hears the courtiers\' doubt where the original voices it, and the program partner still answers', () => {
  const doubted = play(['liver', 'check', 'escort']), trusted = play(['liver', 'quote', 'escort']);
  assert.match(ensembleWorldView(doubted, 'turtle').text, /신하 하나는 토끼를 용궁에 남겨 두고 나만 보내자고 했지만, 용왕은 그 말을 물리쳤다/);
  assert.doesNotMatch(ensembleWorldView(trusted, 'turtle').text, /신하 하나는/);
  assert.match(ensembleWorldView(play(['liver', 'check', 'alone']), 'turtle').text, /혼자 나가면 간을 가져오지 않을 것/);
  const insistedAlone = play(['liver', 'question', 'claim', 'alone']);
  assert.equal(insistedAlone.facts.doubt, 1);
  assert.doesNotMatch(ensembleWorldView(insistedAlone, 'turtle').text, /혼자 나가면/);
  // Partner responses are the v4 ones: the program turtle answers the escort request and reports the claim as unchecked.
  assert.equal(ensemblePartnerChoice(play(['liver'])), 'check');
  assert.equal(ensemblePartnerChoice(doubted), 'heard');
  // v4 keeps its manuscript: no meters, and the same path ends without an ending card.
  const old = play(['liver', 'check', 'alone', 'wait'], 'ensemble-v4');
  assert.deepEqual([old.node, 'doubt' in old.facts, 'board' in ensembleWorldView(old, 'rabbit')], ['end', false, false]);
});

test('v5 tokki: every meter and ending cites the scan by page and column', () => {
  const work = ensembleWork(tokki, edition);
  for (const item of [...work.meters, ...work.endings]) {
    assert.match(item.basis.source, /^『토생전』 필사본 스캔 PDF \d+쪽/, item.key ?? item.id);
    assert(item.basis.interpretive === false || (typeof item.basis.interpretive === 'string' && item.basis.interpretive.length), item.key ?? item.id);
  }
  assert.equal(work.keyFacts.length, 3);
});
