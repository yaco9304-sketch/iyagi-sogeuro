import test from 'node:test';
import { episode as oldEpisode } from '../dist/story-data-v1.js';
import assert from 'node:assert/strict';
import { createAttempt, submitAction, advance } from '../dist/story-engine.js';
import { comparisonCandidates, comparisonPartner, compareAttempts } from '../dist/attempt-comparison.js';
function attempt(actions, parentId = null) {
  let value = createAttempt('solo', 'rabbit', parentId);
  for (const action of actions) value = advance(submitAction(value, action));
  return value;
}
test('comparison distinguishes the same action with a different prior context, without mutating records', () => {
  const before = attempt(['plead','check','listen']);
  const after = attempt(['ask','check','listen'], before.id);
  const original = JSON.stringify([before,after]);
  const rows = compareAttempts(after,before);
  assert.match(rows[0].difference,/다른 행동/);
  assert.match(rows[1].difference,/같은 행동, 반응은 달라요/);
  assert.notEqual(rows[1].before.choice.response,rows[1].after.choice.response);
  assert.match(rows[2].difference,/반응이 같아요/);
  assert.equal(JSON.stringify([before,after]),original);
});
test('only comparable recorded editions are offered, preferring the retry parent', () => {
  const before=attempt(['ask']), other=attempt(['plead']), current=attempt(['ask'],before.id);
  const old={...other,id:'old',episode:oldEpisode.id}, empty=createAttempt('solo','rabbit');
  const all=[before,other,current,old,empty];
  assert.deepEqual(comparisonCandidates(current,all),[before,other]);
  assert.equal(comparisonPartner(current,all).id,before.id);
  assert.equal(comparisonPartner(current,all,other.id).id,other.id);
  assert.equal(comparisonPartner(null,all),null);
  assert.deepEqual(compareAttempts(current,old),[]);
});
test('unfinished attempts expose missing actions without inventing outcomes', () => {
  const before=attempt(['plead','check','listen']), current=attempt(['ask']);
  const rows=compareAttempts(current,before);
  assert.equal(rows.length,3);
  assert.equal(rows[1].after,null);
  assert.match(rows[1].difference,/아직/);
});
