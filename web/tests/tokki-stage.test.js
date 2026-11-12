import test from 'node:test';
import assert from 'node:assert/strict';
import { createExperience, enterCourt, applyAction, availableActions, outcome, retryExperience } from '../dist/tokki-experience-engine.js';
import { turnPrompts } from '../dist/tokki-experience-data.js';
import { stageFor, splitLine } from '../dist/tokki-stage.js';

test('the stage preserves every response and its speaker, including mixed authored histories and endings', () => {
  let states = 0;
  const speakers = new Set();
  function visit(a) {
    states++;
    const ending = outcome(a), scene = stageFor(a, ending ? 'ending' : 'play');
    const expected = ending?.text || a.state.last?.text || turnPrompts['foyer-start'].text;
    assert.equal(scene.line.before + scene.line.quote + scene.line.after, expected);
    assert.equal(scene.speaker, scene.line.quote ? ending?.speaker || a.state.last.speaker : null);
    speakers.add(scene.speaker);
    assert.equal(scene.meaningDriven, Boolean(scene.mine?.meaningDriven));
    if (scene.mine) assert(scene.mineLabel.startsWith(ending ? '용왕 앞에서' : '방금'));
    if (a.state.place === 'foyer') assert.deepEqual(scene.figures, ['turtle']);
    if (a.state.place === 'court') assert.deepEqual(scene.figures, ['turtle', 'king']);
    if (ending) {
      assert.deepEqual(scene.mine, a.state.history.at(-1));
      assert.equal(scene.afterLabel, '이어진 상황');
      assert.equal(scene.place, ending.id === 'search' ? 'departure' : 'court');
      assert.equal(stageFor(retryExperience(a), 'play').mine, null);
      return;
    }
    if (a.state.place === 'foyer') visit(enterCourt(a));
    for (const action of availableActions(a)) {
      visit(applyAction(a, action));
      visit(applyAction(a, action, undefined, '내가 따로 쓴 문장'));
    }
  }
  visit(createExperience());
  assert.equal(states, 3752);
  assert.deepEqual(speakers, new Set([null, 'king', 'turtle']));
});

test('unrecognized quotation shapes remain readable without inventing a speaker', () => {
  for (const text of ['따옴표 없는 상황', '“첫 말” 다음에 “다른 말”', '“닫히지 않은 말']) {
    assert.deepEqual(splitLine(text), { before: text, quote: '', after: '' });
  }
});
