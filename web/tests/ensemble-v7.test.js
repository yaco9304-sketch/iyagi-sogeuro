import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ensembleWork } from '../dist/ensemble-content.js';
import { createEnsembleWorld, ensembleChoices, ensembleNode, ensembleStep, ensembleWorldView, validEnsembleWorld } from '../dist/ensemble-engine.js';
import { ensembleReadings } from '../dist/ensemble-readings.js';
import { princeProseEdition, princeProseText } from '../dist/prince-pilot-prose.js';
import { ensembleDigest } from '../server/ensemble-flow.js';

const previous = 'ensemble-v6';
const edition = 'ensemble-v7';
const digests = JSON.parse(readFileSync(new URL('./fixtures/ensemble-v6-digests.json', import.meta.url)));
const proseLength = text => [...text].length;

test('v7 expands each chapter, variant and ending while keeping old rooms and source markers readable', () => {
  for (const [episode, digest] of Object.entries(digests)) {
    const oldWork = ensembleWork(episode, previous), work = ensembleWork(episode, edition);
    assert.equal(ensembleDigest(episode, previous), digest);
    assert.notEqual(ensembleDigest(episode, edition), digest);
    assert.deepEqual(ensembleReadings(episode, edition), ensembleReadings(episode, previous));
    assert.deepEqual(Object.keys(work.nodes), Object.keys(oldWork.nodes));
    for (const [id, node] of Object.entries(work.nodes)) {
      const old = oldWork.nodes[id];
      assert(node.text.includes('\n\n'), `${episode}/${id} needs distinct narrative paragraphs`);
      const oldSoloText = princeProseText({ edition: previous, episode, node: id, myTurn: true, text: old.text }, princeProseEdition);
      assert(proseLength(node.text) > proseLength(oldSoloText), `${episode}/${id} needs more story than the previous solo reader`);
      assert.deepEqual(node.choices.map(({ label, ...choice }) => choice), old.choices.map(({ label, ...choice }) => choice));
      assert.deepEqual(node.partner, old.partner);
      assert.equal(node.private, old.private);
      for (const [index, variant] of (node.variants ?? []).entries()) {
        assert.deepEqual(variant.when, old.variants[index].when);
        assert(proseLength(variant.text) > proseLength(old.variants[index].text), `${episode}/${id}/${index} needs a longer variant`);
      }
    }
    for (const [scene, { title }] of work.scenes.entries()) {
      const length = manuscript => Object.values(manuscript.nodes).filter(node => node.scene === scene)
        .reduce((sum, node) => sum + proseLength(node.text), 0);
      assert(length(work) > length(oldWork), `${episode}/${title} needs more story`);
    }
    for (const [index, ending] of work.endings.entries()) {
      assert.deepEqual(ending.when, oldWork.endings[index].when);
      assert(ending.text.includes('\n\n') && proseLength(ending.text) > proseLength(oldWork.endings[index].text));
    }
    let before = createEnsembleWorld(episode, ['a', 'b'], previous);
    let now = createEnsembleWorld(episode, ['a', 'b'], edition);
    while (now.node !== 'end') {
      const actor = ensembleNode(now).actor, action = ensembleChoices(now)[0].id;
      const view = ensembleWorldView(now, now.members[actor]);
      assert.notEqual(view.text, ensembleWorldView(before, before.members[actor]).text);
      assert.equal(princeProseText(view, princeProseEdition), view.text);
      before = ensembleStep(before, actor, action);
      now = ensembleStep(now, actor, action);
    }
    assert(validEnsembleWorld(now));
    assert(validEnsembleWorld(JSON.parse(JSON.stringify(before))));
    assert.deepEqual(now.facts, before.facts);
  }
});

test('v7 prince only hears about the glass after the swallow reports those words', () => {
  let world = createEnsembleWorld('happy-prince-v1', ['prince', 'swallow'], edition);
  const actions = ['request', 'accept', 'deliver', 'watch', 'report', 'stay', 'request', 'deliver', 'detail', 'heard', 'stay', 'request', 'deliver'];
  for (const action of actions) world = ensembleStep(world, ensembleNode(world).actor, action);
  assert.equal(world.node, 'match-look');
  assert.match(ensembleWorldView(world, 'swallow').text, /유리 조각/);
  assert.doesNotMatch(JSON.stringify(ensembleWorldView(world, 'prince')), /유리 조각/);

  const brief = ensembleWorldView(ensembleStep(world, 1, 'brief'), 'prince');
  assert.doesNotMatch(JSON.stringify(brief), /유리 조각|웃으며/);
  assert.match(brief.choices.find(choice => choice.id === 'grateful').label, /고마움/);
  const detail = ensembleWorldView(ensembleStep(world, 1, 'detail'), 'prince');
  assert.match(detail.text, /유리 조각/);
});
