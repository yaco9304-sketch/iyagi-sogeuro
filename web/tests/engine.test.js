import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultEpisode as episode } from '../dist/episode-registry.js';
import { createAttempt, submitAction, advance, historyOf, programAction, connectionText, validAttempt } from '../dist/story-engine.js';

test('all eight action paths retain choices and reach comparison for every role', () => {
  for (const role of episode.roles) {
    for (let bits = 0; bits < 16; bits++) {
      let attempt = createAttempt('solo', role.id);
      for (let index = 0; index < 4; index++) {
        const choice = episode.scenes[index].choices[(bits >> index) & 1];
        attempt = submitAction(attempt, choice.id);
        assert.equal(attempt.stage, 'response');
        assert(historyOf(attempt).at(-1).choice.response.length > 0);
        assert(validAttempt(attempt));
        attempt = advance(attempt);
        assert(validAttempt(attempt));
      }
      assert.equal(attempt.stage, 'compare');
      assert.equal(historyOf(attempt).length, 4);
    }
  }
});

test('pending confirmation cannot submit twice or skip another character', () => {
  const before = createAttempt('solo', 'rabbit');
  assert.equal(submitAction(before, 'listen'), before);
  assert.equal(advance(before), before);
  const after = submitAction(before, 'ask');
  assert.equal(submitAction(after, 'plead'), after);
  assert.deepEqual(before.actions, []);
});

test('program reactions depend on the preceding action and carry it forward', () => {
  const first = createAttempt('solo', 'rabbit');
  const a = advance(submitAction(first, 'plead'));
  const b = advance(submitAction(first, 'ask'));
  assert.notEqual(programAction(a), programAction(b));
  assert(connectionText(a, 1).includes('내 목숨'));
  assert(connectionText(b, 1).includes('누가'));
  const a2 = advance(submitAction(a, programAction(a)));
  const b2 = advance(submitAction(b, programAction(b)));
  assert.notEqual(programAction(a2), programAction(b2));
  assert.notEqual(historyOf(submitAction(a, 'check'))[1].choice.response, historyOf(submitAction(b, 'check'))[1].choice.response);
});

test('previous episode records retain their original wording', () => {
  const archived = { ...createAttempt('solo', 'rabbit'), episode: 'palace-draft-v1', actions: ['ask'], stage: 'response' };
  assert(validAttempt(archived));
  assert(historyOf(archived)[0].choice.label.includes('먼저 묻는다'));
  const current = submitAction(createAttempt('solo', 'rabbit'), 'ask');
  assert.notEqual(historyOf(current)[0].choice.label, historyOf(archived)[0].choice.label);
});

test('new attempts retain parent identity without mutating previous choices', () => {
  const previous = submitAction(createAttempt('solo', 'rabbit'), 'ask');
  const next = createAttempt('solo', 'turtle', previous.id);
  assert.notEqual(next.id, previous.id);
  assert.equal(next.parentId, previous.id);
  assert.deepEqual(next.actions, []);
  assert.deepEqual(previous.actions, ['ask']);
});

test('corrupt stored states are rejected before rendering', () => {
  const good = createAttempt('solo', 'king');
  assert(validAttempt(good));
  for (const patch of [
    { actions: ['listen'] }, { stage: 'finish' }, { stage: 'response' },
    { role: 'unknown' }, { memo: null }, { actions: [null] },
    { mode: 'online' }, { reflection: 'a'.repeat(2001) }, { parentId: {} },
  ]) assert.equal(validAttempt({ ...good, ...patch }), false, JSON.stringify(patch));
  assert.equal(validAttempt(null), false);
});
