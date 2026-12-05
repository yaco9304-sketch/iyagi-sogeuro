import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { ensembleVersion } from '../dist/ensemble-content.js';
import { dialogueScene, soloDialogueSpeech } from '../dist/ensemble-content-v13.js';
import { createEnsembleWorld, ensembleChoices, ensembleNode, ensemblePartnerChoice, ensembleStep, ensembleWorldView, validEnsembleWorld } from '../dist/ensemble-engine.js';
import { reactionVideoForEvent } from '../dist/reaction-videos.js';
import { ensembleDigest } from '../server/ensemble-flow.js';
import { dialogueExchange } from '../src/services/dialogue-exchange.ts';

const paths = {
  'palace-draft-v4': ['stop', 'relay'],
  'honggildong-v3': ['wish', 'rule', 'leave', 'threat', 'stay', 'tell'],
  'happy-prince-v1': ['request', 'question', 'explain', 'accept', 'deliver', 'fan', 'report', 'stay'],
  'everlasting-shirt-v1': ['greet', 'fire', 'private', 'listen', 'mother'],
  'emperor-clothes-v1': ['look', 'compare', 'plan', 'hold', 'hold'],
};
const step = (world, action) => ensembleStep(world, ensembleNode(world).actor, action, soloDialogueSpeech(world, action));

test('v12 saved classrooms keep their original manuscripts', () => {
  const previous = JSON.parse(readFileSync(new URL('./fixtures/ensemble-v12-digests.json', import.meta.url)));
  for (const [episode, digest] of Object.entries(previous)) assert.equal(ensembleDigest(episode, 'ensemble-v12'), digest, episode);
});

for (const [episode, path] of Object.entries(paths)) {
  test(episode + ': each spoken line elicits its own visible reply', () => {
    const world = path.reduce(step, createEnsembleWorld(episode, ['a', 'b']));
    assert.equal(world.edition, ensembleVersion);
    const scene = dialogueScene(episode, world.edition);
    assert.equal(world.node, scene.node);
    const replies = scene.lines.map(line => {
      assert(ensembleChoices(world).some(choice => choice.id === line.id));
      const said = step(world, line.id);
      assert.equal(ensemblePartnerChoice(said), line.reply);
      if (episode === 'happy-prince-v1') {
        const view = ensembleWorldView(said, said.members[ensembleNode(said).actor]);
        const film = reactionVideoForEvent(view, view.events.at(-1));
        assert.equal(film.id, 'first-sapphire-request-v1');
        assert.equal(film.line.text, scene.opening + line.end);
      }
      const answered = step(said, line.reply);
      assert(validEnsembleWorld(answered));
      for (const member of answered.members) {
        const exchange = dialogueExchange(ensembleWorldView(answered, member));
        assert.equal(exchange.said.speech, scene.opening + line.end);
        assert.equal(exchange.reply.speech, line.answer);
      }
      return line.answer;
    });
    assert.equal(new Set(replies).size, 2);
  });
}

test('saved v14 classes and solo conversations replay the published words', () => {
  const archived = JSON.parse(readFileSync(new URL('./fixtures/ensemble-v14-dialogue.json', import.meta.url)));
  for (const [episode, { digest, lines }] of Object.entries(archived)) {
    assert.equal(ensembleDigest(episode, 'ensemble-v14'), digest);
    const fork = paths[episode].reduce(step, createEnsembleWorld(episode, ['a', 'b'], 'ensemble-v14'));
    for (const [id, spoken, reply] of lines) {
      const said = step(fork, id);
      const answered = step(said, ensemblePartnerChoice(said));
      assert.deepEqual(answered.events.slice(-2).map(event => event.speech), [spoken, reply]);
      assert(validEnsembleWorld(answered));
    }
  }
});

test('Changnam can keep an earlier boundary with either question', () => {
  const episode = 'everlasting-shirt-v1';
  const path = [...paths[episode].slice(0, -1), 'wait'];
  const fork = path.reduce(step, createEnsembleWorld(episode, ['a', 'b']));
  for (const line of dialogueScene(episode, fork.edition).lines) {
    const said = step(fork, line.id);
    assert.equal(ensemblePartnerChoice(said), 'limit');
    const exchange = step(said, 'limit');
    assert.match(exchange.events.at(-1).speech, /이만 할게요|싶지 않아요/);
    assert(validEnsembleWorld(exchange));
    assert(ensembleChoices(said).some(choice => choice.id === 'neighbors'), 'a human listener can still choose to tell');
  }
});

test('Changnam can tell the class after starting the fire story the day before', () => {
  const episode = 'everlasting-shirt-v1';
  const path = [...paths[episode].slice(0, -1), 'fire', 'ask-tell'];
  const said = path.reduce(step, createEnsembleWorld(episode, ['a', 'b']));
  assert.equal(ensemblePartnerChoice(said), 'neighbors');
  assert.match(step(said, 'neighbors').events.at(-1).speech, /어제 마을에 불이 났다고 말씀드렸지요/);
});
