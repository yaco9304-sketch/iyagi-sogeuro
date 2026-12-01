import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ensembleWork} from '../dist/ensemble-content.js';
import {ensembleBoard,ensembleChoices,ensembleEnding,ensembleNode,ensembleStep,ensembleWorldView,createEnsembleWorld,validEnsembleWorld} from '../dist/ensemble-engine.js';
import {ensembleReadings} from '../dist/ensemble-readings.js';
import {sceneLine} from '../dist/prince-scene-lines.js';
import {ensembleDigest} from '../server/ensemble-flow.js';

const previous = 'ensemble-v8';
const edition = 'ensemble-v9';
const digests = JSON.parse(readFileSync(new URL('./fixtures/ensemble-v8-digests.json', import.meta.url)));
const start = (id, version = edition) => createEnsembleWorld(id, ['a','b'], version);
const step = (world, id) => ensembleStep(world, ensembleNode(world).actor, id);
const play = (world, ...ids) => ids.reduce(step, world);
const turn = world => ensembleWorldView(world, world.members[ensembleNode(world).actor]);

test('v8 and v9 source markers and saved actions still replay', () => {
 for (const [id,digest] of Object.entries(digests)) {
  assert.equal(ensembleDigest(id,previous),digest);
  assert.deepEqual(ensembleReadings(id,edition),ensembleReadings(id,previous));
  assert.deepEqual(ensembleWork(id,edition).scenes,ensembleWork(id,previous).scenes);
  let saved = start(id,previous);
  while (saved.node!=='end') saved = step(saved,ensembleChoices(saved)[0].id);
  assert(validEnsembleWorld(JSON.parse(JSON.stringify(saved))),id);
 }
});

test('Gildong remembers the apology on a shared path and requires safety to stay', () => {
 const id = 'honggildong-v3';
 const heard = play(start(id),'hurt','comfort');
 const refused = play(start(id),'wish','rule');
 assert.match(turn(heard).text,/미안하다/);
 const withMemory = play(heard,'reason','wish','where');
 const other = play(refused,'reason','wish','where');
 assert.equal(withMemory.node,other.node);
 const goodbye = play(withMemory,'tell','safe');
 const withoutApology = play(other,'tell','safe');
 assert.match(turn(goodbye).text,/오늘은 나를 붙들 수 없음을/);
 assert.doesNotMatch(turn(withoutApology).text,/오늘은 나를 붙들 수 없음을/);
 assert.equal(step(goodbye,'thanks').node,'den');
 const request = step(withMemory,'ask-shelter');
 const denied = step(request,'hear');
 assert.equal(denied.node,'permission');
 assert.equal(denied.facts.shelterOffered,undefined);
 const stayed = play(request,'offer','stay');
 assert.equal(ensembleEnding(stayed).id,'sheltered');
 assert(stayed.events.every(event=>event.node!=='farewell'&&event.node!=='den'));
 assert(validEnsembleWorld(stayed));
 const rumor = play(goodbye,'thanks','temple','watch');
 assert(!ensembleChoices(rumor).some(c=>c.id==='report'||c.id==='letter'));
 const signed = play(goodbye,'thanks','refuse','granary','share','post');
 assert(ensembleChoices(signed).some(c=>c.id==='report'));
 assert.equal(play(signed,'wait','decoys').facts.decoys,true);
});

test('Tokki: no shore without consent to travel and a ride; the conversation remembers what was heard', () => {
 const ready = play(start('palace-draft-v4'),'liver','quote','escort','mission','ask-safety');
 const held = step(ready,'hold');
 assert.equal(held.facts.onLand,undefined);
 assert.equal(ensembleEnding(held).id,'harbor');
 const shore=step(ready,'scope');
 assert.equal(shore.facts.onLand,true);
 assert.match(turn(step(shore,'remind-limit')).text,/바닷길을 건너게 하겠다고/);
 assert.match(turn(step(shore,'reveal')).text,/간을 몸 밖에 둘 수 없다고/);
 const reported=play(shore,'leave','report');
 const pleaded=play(shore,'reveal','plead');
 assert.match(turn(reported).text,/왕에게 알리겠다고/);
 assert.match(turn(pleaded).text,/자기 처지가 어렵다고/);
 assert(!validEnsembleWorld({...shore,facts:{...shore.facts,onLand:false}}));
 assert.throws(()=>step({...shore,facts:{...shore.facts,onLand:false}},'reveal'),/상황이 바뀌었어요/);
});

test('Happy Prince: Swallow can leave after the last eye and only a sent report is public', () => {
 const before = play(start('happy-prince-v1'),'request','accept','deliver','watch','report','stay','request','deliver','detail','heard','stay','request','deliver');
 assert.equal(before.node,'match-look');
 assert.doesNotMatch(JSON.stringify(ensembleWorldView(before,'a')),/유리 조각/);
 const delayed = step(before,'wait');
 assert.doesNotMatch(JSON.stringify(ensembleWorldView(delayed,'a')),/유리 조각/);
 const brief = step(delayed,'brief');
 assert.doesNotMatch(ensembleWorldView(brief,'a').text,/유리 조각/);
 const thanked = step(brief,'grateful');
 assert.doesNotMatch(sceneLine(thanked.episode,thanked.events.at(-1)).text,/웃었|유리 조각/);
 const detailed = step(before,'detail');
 assert.match(ensembleWorldView(detailed,'a').text,/유리 조각/);
 assert.equal(ensembleWorldView(detailed,'a').events.at(-1).private,false);
 const choice = step(detailed,'urge-leave');
 const departure = step(choice,'leave');
 assert.equal(departure.facts.treasure,1);
 assert.equal(departure.facts.cityReported,undefined);
 assert.equal(ensembleEnding(departure).id,'departed-without-sight');
 const stayed = step(choice,'stay');
 assert.match(turn(stayed).text,/나는 남겠다고/);
 assert.equal(stayed.node,'city');
 const sourceEvents=play(detailed,'grateful','tell','request','give','detail','heard');
 assert.equal(ensembleEnding(sourceEvents).id,'grey');
});

test('Changnam: previously heard facts and disclosure limits matter on the next day', () => {
 const lessons = play(start('everlasting-shirt-v1'),'ask','private','private','defer');
 const waiting = step(lessons,'wait');
 assert(!ensembleChoices(waiting).some(c=>c.id==='remember'));
 const limit = play(waiting,'space','limit');
 assert.match(turn(limit).text,/재촉하지 않고/);
 assert(!ensembleChoices(limit).some(c=>c.id==='ask'));
 assert.equal(limit.facts.known,0);
 const mother = step(lessons,'mother');
 assert.match(turn(mother).text,/어머니께 셔츠를/);
 const spoken = play(mother,'remember','mother');
 assert.equal(spoken.facts.known,1);
 const reopened = step(spoken,'ask');
 assert.equal(reopened.node,'final-disclosure');
 const later = step(reopened,'later');
 assert.equal(ensembleEnding(later).id,'partial');
 assert.equal(later.facts.motherSightKnown,false);
 assert.equal(later.facts.boundary,'later');
 const disclosed = play(waiting,'ask','neighbors','remaining','mother','ask','tell','revise','revise');
 assert.equal(ensembleEnding(disclosed).id,'all');
 assert(disclosed.facts.motherSightKnown);
});

test('Emperor: praise can lead to a march; asking while walking does not stop it', () => {
 const inspection = play(start('emperor-clothes-v1'),'look','praise','inspect');
 const beforeMarch = play(inspection,'admit','own');
 assert.equal(beforeMarch.facts.procession,undefined);
 assert.equal(ensembleEnding(beforeMarch).id,'minister-word');
 const unheard = play(start('emperor-clothes-v1'),'look','truth','inspect','praise');
 assert(!ensembleChoices(unheard).some(c=>c.id==='correct'));
 const marching = play(inspection,'praise','keep');
 assert.match(turn(marching).text,/별다른 말을 붙이지 않고/);
 assert.equal(ensembleEnding(step(marching,'pause')).id,'child-stop');
 const asked = step(marching,'ask');
 assert.equal(asked.node,'minister-procession');
 assert.match(turn(asked).text,/직접 무엇을 봤는지/);
 const still = play(asked,'continue','continue');
 assert.equal(ensembleEnding(still).id,'to-the-end');
 assert.equal(ensembleBoard(still).meters.find(m=>m.key==='marched').value,3);
 const stopped = play(asked,'correct','pause');
 assert.equal(ensembleEnding(stopped).id,'late-stop');
});
