import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ensembleWork,ensembleWorks} from '../dist/ensemble-content.js';
import {createEnsembleWorld,ensembleStep,ensembleNode,ensembleChoices,ensembleWorldView,validEnsembleWorld} from '../dist/ensemble-engine.js';
import {ensembleLearning,ensembleSourcePages,ensembleEvidence} from '../dist/ensemble-learning.js';
import {ensembleDigest} from '../server/ensemble-flow.js';
import {ensembleArt} from '../dist/ensemble-art.js';
import {ensembleArtCatalog} from '../dist/ensemble-art-catalog.js';
const play=(id,actions,edition='ensemble-v3')=>actions.reduce((world,action)=>ensembleStep(world,ensembleNode(world).actor,action),createEnsembleWorld(id,['a','b'],edition));
const finish=id=>{let world=createEnsembleWorld(id,['a','b']);while(world.node!=='end'){assert(world.revision<65);world=ensembleStep(world,ensembleNode(world).actor,ensembleChoices(world)[0].id);}return world;};

for(const id of Object.keys(ensembleWorks)){
 test(`${id}: all scene links open source passages; summary and invented marks are not evidence`,()=>{
  const work=ensembleWork(id);
  for(let scene=0;scene<work.scenes.length;scene++){
   const pages=ensembleSourcePages(id,'ensemble-v3',scene);
   assert(pages.length,`${scene}: missing source link`);
   for(const page of pages){
    assert.notEqual(page.label,'원작 요약');assert.notEqual(page.label,'요약');
    const mark={page:page.index,block:0},evidence=ensembleEvidence(id,'ensemble-v3',scene,mark);
    assert(evidence);assert.equal(evidence.text,page.blocks[0]);assert(evidence.location);
    assert.equal(ensembleEvidence(id,'ensemble-v2',scene,mark),null);
    for(const bad of [{...mark,text:'만들어 낸 인용'},{...mark,block:-1},{...mark,page:999},{...mark,block:999}])assert.equal(ensembleEvidence(id,'ensemble-v3',scene,bad),null);
   }
  }
 });
 test(`${id}: actual exchanges select related reading and preserve an optional source mark through replay`,()=>{
  const world=finish(id);
  for(const member of world.members){
   const view=ensembleWorldView(world,member),learning=ensembleLearning(view);
   assert(learning.own||learning.received);assert(learning.pages.length);assert(learning.question);
   assert.equal(learning.own?.actor,view.seat);
   if(learning.reply){assert.notEqual(learning.reply.actor,view.seat);assert(learning.reply.id>learning.own.id);assert.equal(learning.reply.scene,learning.own.scene);}
   const mark={page:learning.pages[0].index,block:0};world.readers.push(member);
   world.reflections[member]={text:'말을 반복하는 까닭을 원작 대목과 견주었다.',scene:learning.scene,sourceMark:mark};
  }
  assert(validEnsembleWorld(world));
  const bad=structuredClone(world);bad.reflections.a.sourceMark.block=999;assert(!validEnsembleWorld(bad));
 });
 test(`${id}: v2 digest and saved progress remain unchanged`,()=>{
  const digests=JSON.parse(readFileSync(new URL('./fixtures/ensemble-v2-digests.json',import.meta.url)));
  assert.equal(ensembleDigest(id,'ensemble-v2'),digests[id]);
  let legacy=createEnsembleWorld(id,['a','b'],'ensemble-v2');
  for(let step=0;step<2;step++)legacy=ensembleStep(legacy,ensembleNode(legacy).actor,ensembleChoices(legacy)[0].id);
  assert(validEnsembleWorld(JSON.parse(JSON.stringify(legacy))));assert.equal(ensembleLearning(ensembleWorldView(legacy,'a')),null);
 });
}

test('travel happens only after the turtle answers the safety condition',()=>{
 let world=play('palace-draft-v4',['liver','quote','escort','heard']);
 assert.equal(world.node,'travel-condition');assert.notEqual(world.facts.onLand,true);
 world=ensembleStep(world,0,'ask-safety');assert.equal(world.node,'turtle-condition');assert.notEqual(world.facts.onLand,true);
 const held=ensembleStep(world,1,'hold');assert.notEqual(held.facts.onLand,true);assert.equal(held.node,'end');
 assert.equal(ensembleArt(ensembleWorldView(held,'a')).src,ensembleArtCatalog.t03b.src);
 const moved=ensembleStep(world,1,'scope');assert(moved.facts.onLand);assert(ensembleChoices(moved).some(choice=>choice.id==='remind-limit'));
 const mission=ensembleStep(world,1,'mission');assert(!ensembleChoices(mission).some(choice=>choice.id==='remind-limit'));
});

test('mother actually hears the child answer; the original-reading bridge is not invented dialogue',()=>{
 const world=play('honggildong-v3',['wish','listen','place','heard','leave','ask','why','limit','space','sit']);
 assert.equal(world.node,'parting');assert.equal(world.facts.motherDecision,'stayed-today');assert.notEqual(world.facts.toldThreat,true);
 assert(world.events.some(event=>event.node==='gildong-mother-answer'&&event.action==='limit'));
 const ended=finish('honggildong-v3'),learning=ensembleLearning(ensembleWorldView(ended,'a'));
 assert.notEqual(learning.own.node,'outside');assert.notEqual(learning.reply?.node,'outside');
});

test('scoped agreement does not deliver ruby and a final refusal cannot reopen negotiations',()=>{
 const world=play('happy-prince-v1',['request','limit','accept-scope']);
 assert.equal(world.node,'ruby-scope-answer');assert.notEqual(world.facts.rubyDelivered,true);
 const no=ensembleStep(world,1,'decline');assert.equal(no.node,'end');assert.notEqual(no.facts.rubyDelivered,true);
 const yes=ensembleStep(world,1,'accept');assert.equal(yes.node,'ruby-deliver');assert.notEqual(yes.facts.rubyDelivered,true);
 assert.equal(ensembleArt(ensembleWorldView(yes,'a')).src,ensembleArtCatalog.p01.src);
 assert(ensembleStep(yes,1,'deliver').facts.rubyDelivered);
});

test('private writer observation never becomes the prince’s own exchange or source evidence',()=>{
 let world=play('happy-prince-v1',['request','accept','deliver','fan','report','stay','request','deliver']);
 assert.equal(world.node,'writer-look');assert.equal(world.facts.eyesGiven,1);
 world=ensembleStep(world,1,'wait','작가에게 들은 말은 아직 나만 안다');
 assert(!JSON.stringify(ensembleWorldView(world,'a')).includes('작가에게 들은 말은'));
 const focus=ensembleLearning(ensembleWorldView(world,'a'));assert(!focus.reply?.private);assert(!focus.received?.private);
 world=ensembleStep(world,1,'detail');assert.equal(world.node,'writer-prince-reply');
 assert.equal(world.facts.writerReport,'detail');
});

test('an ending before my turn shows only the received action and does not invent my reply',()=>{
 const work=ensembleWork('happy-prince-v1'),world=play('happy-prince-v1',['scope','leave']);
 const view=ensembleWorldView(world,'a'),learning=ensembleLearning(view);
 assert(learning.own);assert.equal(learning.reply.action,'leave');
 const synthetic={...view,seat:1,events:[world.events[0]]},received=ensembleLearning(synthetic);
 assert.equal(received.own,null);assert.equal(received.reply,null);assert.equal(received.received.role,work.roles[0]);
});

test('the prince rereads the original request after seeing the swallow leave or rest',()=>{
 const id='happy-prince-v1',edition='ensemble-v5';
 for(const [actions,observed,original] of [
  [['withdraw','leave'],'지붕 너머로 날아갔어요.','하룻밤만'],
  [['ask','tell','withdraw','rest'],'발치에 앉아 날개를 접었어요.','하룻밤은 머물면서']
 ]){
  const world=play(id,actions,edition);
  assert.equal(world.node,'end');
  const prince=ensembleLearning(ensembleWorldView(world,'a'));
  const swallow=ensembleLearning(ensembleWorldView(world,'b'));
  assert.equal(prince.own.action,'withdraw');
  assert.equal(prince.reply.node,'ruby-no-request');
  assert.equal(prince.reply.action,actions.at(-1));
  assert(prince.question.includes(observed));
  assert(prince.question.includes('“'+original+'”'));
  assert.equal(swallow.question,ensembleWork(id,edition).nodes['ruby-no-request'].readingQuestions[actions.at(-1)]);
  assert(prince.pages.some(page=>page.text.includes(original)));
 }
});

test('new explanation and deferred-disclosure actions have artwork without changing scene facts',()=>{
 const father=play('honggildong-v3',['wish','explain-fear']);
 assert(ensembleArt(ensembleWorldView(father,'a')));assert.equal(father.node,'gildong-rule-answer');
 const teacher=play('everlasting-shirt-v1',['ask','private','private','defer']);
 assert(ensembleArt(ensembleWorldView(teacher,'a')));assert.notEqual(teacher.facts.fireKnown,true);
 const king=play('emperor-clothes-v1',['look','truth','inspect','check']);
 assert.equal(ensembleArt(ensembleWorldView(king,'b')).src,ensembleArtCatalog.loom.src);
});

// Saved-source scene rendering is covered by the actual React browser journey
// in react-student-browser.mjs, including a conflicting local draft after submit.
