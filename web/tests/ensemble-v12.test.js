import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createEnsembleWorld, ensembleBoard, ensembleChoices, ensembleEnding, ensembleNode, ensembleStep, ensembleWorldView, validEnsembleWorld } from '../dist/ensemble-engine.js';
import { ensembleDigest } from '../server/ensemble-flow.js';
import { ensembleArt } from '../dist/ensemble-art.js';
import { balanceFailures, surveyPaths } from './ensemble-paths.mjs';

const prince = 'happy-prince-v1';
const editionV12 = 'ensemble-v12';
const start = (edition = editionV12) => createEnsembleWorld(prince, ['prince', 'swallow'], edition);
const step = (world, action) => ensembleStep(world, ensembleNode(world).actor, action);
const play = (world, ...actions) => actions.reduce(step, world);
const prose = world => ensembleWorldView(world, world.members[ensembleNode(world).actor]).text;

test('v11 saved runs keep their manuscript and can still be replayed', () => {
 const digests = JSON.parse(readFileSync(new URL('./fixtures/ensemble-v11-digests.json', import.meta.url)));
 for (const [work, digest] of Object.entries(digests)) assert.equal(ensembleDigest(work, 'ensemble-v11'), digest);
 const old = play(start('ensemble-v11'), 'request', 'decline', 'release');
 assert.equal(old.node, 'egypt');
 assert(validEnsembleWorld(old));
});

test('permission to leave changes no location until the swallow acts', () => {
 const offered = play(start(), 'request', 'decline', 'release');
 assert.equal(offered.node, 'farewell-0');
 assert.equal(offered.facts.hasDeparted, undefined);
 assert.equal(ensembleNode(offered).actor, 1);
 assert.deepEqual(ensembleChoices(offered).map(choice => choice.id), ['leave', 'stay']);
 assert.equal(step(offered, 'leave').node, 'departure-witness');
 const voluntary = play(offered, 'stay', 'thank');
 assert.match(prose(voluntary), /고맙다고 하셨다/);
 assert.equal(voluntary.facts.hasDeparted, undefined);
 assert.equal(step(voluntary, 'deliver').node, 'ruby-observe');
 const repeated = play(start(), 'withdraw', 'rest', 'let-go');
 assert.equal(repeated.node, 'farewell-0');
 assert.equal(repeated.facts.hasDeparted, undefined);
});

test('winter choices have consequences in spring and distant observations are private', () => {
 const witness = play(start(), 'withdraw', 'leave');
 const egypt = step(witness, 'bird');
 assert.match(ensembleArt(ensembleWorldView(egypt, 'swallow')).src, /prince-nile/);
 assert.doesNotMatch(ensembleArt(ensembleWorldView(egypt, 'prince')).src, /prince-nile/);
 const winter = step(egypt, 'tell');
 assert.match(ensembleArt(ensembleWorldView(winter, 'prince')).src, /prince-winter/);
 assert(!ensembleWorldView(winter, 'prince').events.some(event => event.node === 'egypt'));
 const window = play(winter, 'watch', 'landmark');
 assert.equal(window.node, 'winter-window');
 assert.match(prose(window), /칼자루에는 루비가 그대로/);
 const spring = play(window, 'tell', 'remember-town');
 assert.match(prose(spring), /큰 강을 끼고 날면/);
 assert(!ensembleWorldView(spring, 'swallow').events.some(event => event.node === 'winter-memory'));
 assert.match(prose(step(spring, 'return')), /기억해 둔 창들/);
 assert.match(prose(step(spring, 'return')), /창 이야기부터 하기로 했다/);
 const reunion = play(spring, 'return', 'ask-help');
 assert.equal(reunion.node, 'spring-answer');
 assert.equal(ensembleNode(reunion).actor, 1);
 const ending = step(reunion, 'look');
 assert.equal(ensembleEnding(ending).id, 'spring-return');
 assert.match(ensembleWorldView(ending, 'prince').text, /광장을 돌아보고/);
 assert.equal(ending.events.length, 11);
 const apart = step(spring, 'elsewhere');
 assert(!ensembleBoard(apart).facts.some(fact => fact.text.includes('다른 강가로 날아갔다')));
 assert.match(prose(apart), /들려줄 제비는 오지 않았다/);
 assert.equal(ensembleEnding(step(apart, 'wait')).id, 'spring-apart');
});

test('a swallow who offers to stay still hears that the jewel is an eye before taking it', () => {
 // Original order: "one night longer" comes before the prince names his eye (Gutenberg 902, 743~764, 805~824).
 const eye = play(start(), 'request', 'accept', 'deliver', 'fan', 'report', 'stay', 'stop', 'let-go', 'stay', 'thank');
 assert.equal(eye.node, 'eye-final');
 assert.match(prose(eye), /두 눈뿐이고/);
 assert.match(prose(eye), /그렇게 못 해요/);
 assert.deepEqual(ensembleChoices(eye).map(choice => choice.id), ['deliver']);
});

test('v12 reaches the last scene and meets the agreed ending-balance rule', () => {
 const survey = surveyPaths(prince, editionV12);
 assert.equal(survey.early, 0);
 assert.deepEqual(survey.problems, []);
 assert.deepEqual(survey.unreached, []);
 assert.deepEqual(balanceFailures(survey.endings), []);
});
