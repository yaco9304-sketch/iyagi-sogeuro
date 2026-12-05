import assert from 'node:assert/strict';
import test from 'node:test';
import { ensembleWorks, ensembleVersion } from '../dist/ensemble-content.js';
import { ensembleChoices, ensembleEnding, ensembleNode, createEnsembleWorld, ensembleStep } from '../dist/ensemble-engine.js';
import { ensembleEvidence, ensembleSourcePages } from '../dist/ensemble-learning.js';
import { princeDiscussionFor, commonOriginal } from '../src/experience/prince-discussion.ts';
import { ensembleStateKey } from './ensemble-state-key.js';

test('two swallows can leave on the first night and still compare the request they heard', () => {
 const episode = 'happy-prince-v1';
 let world = createEnsembleWorld(episode, ['a', 'b']);
 for (const choice of ['request', 'decline', 'release', 'leave', 'city', 'tell', 'watch', 'landmark', 'watch', 'remember-town', 'return', 'ask-help', 'look']) {
  world = ensembleStep(world, ensembleNode(world).actor, choice);
 }
 const ending = ensembleEnding(world);
 assert.equal(ending.id, 'spring-return');
 const comparisons = [1, 2].map(pair => ({pair, ending, events: world.events.filter(event => !event.private)}));
 const [experience, original] = princeDiscussionFor({episode, edition: ensembleVersion, world: 1, comparisons}, false);
 assert.match(experience, /두 쌍의 제비는 남쪽으로 떠났어요/);
 assert.match(experience, /처음 만난 밤/);
 assert.match(original, /원작에서 왕자는 제비에게 하룻밤만/);
});

// Use one actual playthrough per ending and the same public event boundary as the classroom.
for (const [episode, work] of Object.entries(ensembleWorks)) {
 test(episode + ': every pair of endings has a grounded discussion and a readable original', () => {
  const endings = new Map(), seen = new Set(), key = ensembleStateKey(work);
  function walk(world) {
   if (world.node === 'end') {
    const ending = ensembleEnding(world);
    if (!endings.has(ending.id)) endings.set(ending.id, { ending, events: world.events.filter(event => !event.private) });
    return;
   }
   const state = key(world);
   if (seen.has(state) || endings.size === work.endings.length) return;
   seen.add(state);
   for (const choice of ensembleChoices(world)) walk(ensembleStep(world, ensembleNode(world).actor, choice.id));
  }
  walk(createEnsembleWorld(episode, ['a', 'b']));
  assert.equal(endings.size, work.endings.length);
  for (const a of endings.values()) for (const b of endings.values()) {
   const view = {episode, edition: ensembleVersion, world: 1, comparisons: [{...a, pair: 1}, {...b, pair: 2}]};
   const [experience, original] = princeDiscussionFor(view, false);
   assert(experience && original && (experience + original).includes('원작'));
   if (a.ending.id !== b.ending.id) {
    assert(experience.includes(a.ending.title));
    assert(experience.includes(b.ending.title));
   }
   const ids = [a.ending.id, b.ending.id];
   if (ids.every(id => id.startsWith('held-'))) {
    assert.match(experience, /두 쌍 모두 토끼가 용궁에 남/);
    assert.doesNotMatch(experience, /육지/);
   }
   if (ids.every(id => id === 'kept')) assert.doesNotMatch(experience, /새로 알게 된/);
   if (episode === 'emperor-clothes-v1' && ids.every(id => ['spoke-plainly','weavers-seized','quiet-close'].includes(id))) {
    assert.match(experience, /행진하기 전에/);
    assert.doesNotMatch(experience, /꺼낸 칭찬|행진 길에서/);
   }
   if (episode === 'happy-prince-v1') {
    const left = ids.filter(id => id.startsWith('spring-')).length;
    if (left === 1) assert.match(experience, /한 쌍에서는 제비가 남쪽으로 떠났어요/);
    if (left === 2) assert.match(experience, /두 쌍의 제비는 남쪽으로 떠났어요/);
   }
  }
  const source = commonOriginal(episode, ensembleVersion);
  assert(source.blocks.length && source.question && source.title);
  for (const block of source.blocks) {
   const found = work.scenes.some((_, scene) => ensembleSourcePages(episode, ensembleVersion, scene).some(page => {
    const index = page.blocks.indexOf(block);
    return index >= 0 && ensembleEvidence(episode, ensembleVersion, scene, {page:page.index, block:index})?.text === block;
   }));
   assert(found, block);
  }
 });
}
