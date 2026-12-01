import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ensembleVersion } from '../dist/ensemble-content.js';
import { createEnsembleWorld, ensembleBoard, ensembleChoices, ensembleEnding, ensembleNode, ensembleStep, ensembleWorldView, validEnsembleWorld } from '../dist/ensemble-engine.js';
import { ensembleDigest } from '../server/ensemble-flow.js';
import { ensembleArt } from '../dist/ensemble-art.js';
import { balanceFailures, surveyPaths } from './ensemble-paths.mjs';

const prince = 'happy-prince-v1';
const start = (edition = ensembleVersion) => createEnsembleWorld(prince, ['prince', 'swallow'], edition);
const step = (world, action) => ensembleStep(world, ensembleNode(world).actor, action);
const play = (world, ...actions) => actions.reduce(step, world);
const prose = world => ensembleWorldView(world, world.members[ensembleNode(world).actor]).text;

test('v11 saved runs keep their manuscript and can still be replayed', () => {
 assert.equal(ensembleVersion, 'ensemble-v12');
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
 const spring = play(winter, 'watch', 'landmark', 'remember-town');
 assert.match(prose(spring), /큰 강을 끼고 날면/);
 assert(!ensembleWorldView(spring, 'swallow').events.some(event => event.node === 'winter-memory'));
 assert.match(prose(step(spring, 'return')), /기억해 둔 창들/);
 const reunion = play(spring, 'return', 'ask-help');
 assert.equal(reunion.node, 'spring-answer');
 assert.equal(ensembleNode(reunion).actor, 1);
 const ending = step(reunion, 'look');
 assert.equal(ensembleEnding(ending).id, 'spring-return');
 assert.match(ensembleWorldView(ending, 'prince').text, /광장을 돌아보고/);
 assert.equal(ending.events.length, 10);
 const apart = step(spring, 'elsewhere');
 assert(!ensembleBoard(apart).facts.some(fact => fact.text.includes('다른 강가로 날아갔다')));
 assert.equal(ensembleEnding(step(apart, 'wait')).id, 'spring-apart');
});

test('v12 reaches the last scene and meets the agreed ending-balance rule', () => {
 const survey = surveyPaths(prince, ensembleVersion);
 assert.equal(survey.early, 0);
 assert.deepEqual(survey.problems, []);
 assert.deepEqual(survey.unreached, []);
 assert.deepEqual(balanceFailures(survey.endings), []);
});
