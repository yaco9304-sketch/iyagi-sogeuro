import test from 'node:test';
import { readFileSync } from 'node:fs';
import { ensembleDigest } from '../server/ensemble-flow.js';
import { balanceFailures, surveyPaths } from './ensemble-paths.mjs';
import assert from 'node:assert/strict';
import { ensembleVersion } from '../dist/ensemble-content.js';
import { createEnsembleWorld, ensembleChoices, ensembleNode, ensembleStep, ensembleWorldView, validEnsembleWorld } from '../dist/ensemble-engine.js';
import { pictureAt } from '../dist/ensemble-picture-scenes.js';
import { turnIllustration } from '../dist/ensemble-turn-art.js';

const rabbit = 'palace-draft-v4', prince = 'happy-prince-v1', gildong = 'honggildong-v3';
const shirt = 'everlasting-shirt-v1', emperor = 'emperor-clothes-v1';
const advance = (world, action, speech) => ensembleStep(world, ensembleNode(world).actor, action, speech);
const play = (work, actions, edition = ensembleVersion) =>
  actions.reduce((world, action) => advance(world, action), createEnsembleWorld(work, ['a','b'], edition));
const ids = world => ensembleChoices(world).map(choice => choice.id);
const view = (world, seat) => ensembleWorldView(world, world.members[seat]);

const toShore = ['liver','quote','escort','mission','ask-safety','scope'];
test('both placements may arrive in either order, at the same revision, without showing the first choice to the other seat', () => {
  const start = play(rabbit, toShore);
  for (const first of [0,1]) for (const rabbitPlace of ['grass','water']) for (const turtlePlace of ['sand','water']) {
    const actions = ['rabbit-' + rabbitPlace, 'turtle-' + turtlePlace];
    for (const seat of [0,1]) assert(pictureAt(view(start, seat)).points.some(spot => spot.action === actions[seat]));
    const next = ensembleStep(start, first, actions[first]);
    const other = 1 - first;
    assert.equal(view(next, other).shorePositions, undefined);
    assert.equal(view(next, other).events.some(event => event.action === actions[first]), false);
    assert.throws(() => ensembleStep(next, first, actions[first], undefined, start.revision));
    const done = ensembleStep(next, other, actions[other], undefined, start.revision);
    const far = rabbitPlace === 'grass' && turtlePlace === 'water';
    for (const seat of [0,1]) assert.deepEqual(view(done, seat).shorePositions, {rabbit:rabbitPlace, turtle:turtlePlace, distance:far ? 'far' : 'near'});
    assert(validEnsembleWorld(done));
    assert.equal(ids(done).includes('whisper'), !far);
    assert.equal(ids(done).includes('silent'), far);
    assert.deepEqual(ids(advance(done, far ? 'silent' : 'whisper')), far ? ['saw'] : ['heard-quiet','saw']);
    assert.throws(() => ensembleStep(done, other, actions[other], undefined, start.revision));
  }
});

test('only relayed speech reaches the prince, and only a fanned child gives the swallow a line to repeat', () => {
  const start = play(prince, ['request','accept','deliver']);
  const bedside = advance(start, 'thimble'), sill = advance(start, 'sill');
  const left = view(bedside, 0), right = view(sill, 0);
  assert.deepEqual(left,right, 'both rooms present exactly the same waiting view to the prince');
  assert.deepEqual(turnIllustration(left),turnIllustration(right));
  assert(ids(advance(bedside,'fan')).includes('child-word'));
  assert(!ids(advance(bedside,'watch')).includes('child-word'));
  const child = advance(advance(bedside,'fan'),'child-word'), mother = advance(sill,'relay');
  assert.deepEqual(ids(child), ['ask-child','send-thanks']);
  assert.deepEqual(ids(mother), ['send-name','send-thanks']);
  assert.match(view(mother,0).text,/이걸 누가 보냈니/);
  assert.match(view(advance(mother,'send-name'),1).text,/창가에 다시 들러/);
  assert.equal(advance(sill,'brief').node,'ruby-next-plan');
});

test('Gildong can pass on exactly what he heard or keep it to himself', () => {
  const start = play(gildong, ['wish','comfort','reason']);
  assert(ids(advance(start,'relay-father')).includes('ask-sorry'));
  const line = '네가 마당에서 하던 이야기를 더 듣고 싶구나.';
  const heard = advance(advance(play(gildong,['wish']),'comfort',line),'reason');
  assert.equal(view(heard,0).pictureMemory,line);
  const shared = advance(heard,'relay-father'), quiet = advance(heard,'keep-word');
  assert(view(shared,1).text.includes(line));
  assert(!view(quiet,1).text.includes(line));
  assert(ids(shared).includes('ask-spoken'));
  assert(!ids(shared).includes('ask-sorry'), 'a classmate’s own words are never paraphrased as an apology');
  assert.deepEqual(ids(quiet),['wait','ask']);
  assert(validEnsembleWorld(shared));
});

test('Changnam decides what can be told to the class, and the class responds the next day', () => {
  const today = play(shirt, ['ask','shoes','tell','listen']);
  const allowed = advance(today,'invite-line'), privateWord = advance(today,'keep-between');
  assert.deepEqual(ids(allowed),['pass','between']);
  assert.deepEqual(ids(privateWord),['between']);
  assert.throws(() => advance(privateWord,'pass'));
  assert.match(view(advance(allowed,'pass'),1).text,/여기 자리 있어/);
  assert.match(view(advance(privateWord,'between'),1).text,/우리 사이에 그대로/);
});

test('the minister can correct the actual rumor or bring it privately to the emperor', () => {
  const parade = play(emperor, ['ask','truth','inspect','praise']);
  const crowd = advance(parade, 'to-crowd'), king = advance(parade,'to-king');
  assert.match(view(crowd,0).text,/무늬는 직공이 한 말/);
  assert.deepEqual(ids(crowd),['follow','tell-king']);
  assert.deepEqual(ids(king),['source','street']);
  assert.match(view(advance(crowd,'follow'),1).text,/신하도 보지 못했대/);
  assert.equal(advance(king,'source').node,'minister-public');
});

test('earlier saves keep the published five manuscripts and replay on their original edition', () => {
  const hashes = JSON.parse(readFileSync(new URL('./fixtures/ensemble-v15-digests.json',import.meta.url)));
  for (const [id, actions] of [[rabbit,toShore],[gildong,['wish','comfort','reason']],[prince,['request','accept','deliver']],[shirt,['ask','shoes','tell','listen']],[emperor,['ask','truth','inspect','praise']]]) {
    const old = play(id, actions, 'ensemble-v15'), updated = play(id, actions);
    assert.equal(old.edition,'ensemble-v15');
    assert.equal(ensembleDigest(id,old.edition),hashes[id]);
    assert(validEnsembleWorld(JSON.parse(JSON.stringify(old))));
    assert.equal(pictureAt(view(old,ensembleNode(old).actor)),null);
    assert(pictureAt(view(updated,ensembleNode(updated).actor)));
  }
});

test('all five picture editions can reach each written scene and meet the ending length requirement', () => {
  for (const episode of [rabbit,gildong,prince,shirt,emperor]) {
    const paths = surveyPaths(episode, ensembleVersion);
    assert.equal(paths.early,0,episode);
    assert.deepEqual(paths.problems,[],episode);
    assert.deepEqual(paths.unreached,[],episode);
    assert.deepEqual(balanceFailures(paths.endings),[],episode);
  }
});
