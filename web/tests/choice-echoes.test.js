import { performedLine } from '../dist/ensemble-performed-lines.js';
import { echoCases as cases } from './fixtures/choice-echoes.js';
import { choiceEcho } from '../dist/ensemble-echoes.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { ensembleVersion, ensembleWork } from '../dist/ensemble-content.js';
import { ensembleDigest } from '../server/ensemble-flow.js';
import { createEnsembleWorld, ensembleNode, ensemblePartnerChoice, ensembleStep,
 ensembleWorldView, restoreEnsembleWorld, ownDecisions } from '../dist/ensemble-engine.js';
import { soloDialogueSpeech } from '../dist/ensemble-content-v13.js';

const legacy = 'ensemble-v17';
const rabbit='palace-draft-v4', family='honggildong-v3', prince='happy-prince-v1',
 school='everlasting-shirt-v1', emperor='emperor-clothes-v1';
const hashes = {
 [rabbit]:'48c4ccabbe3c2bf322cfbb772000c50d3fe093ccb58c12d4315213be15703114',
 [family]:'7f08474aecc8ce67947072a2d783c4bd2e8b13f69699cd575ee29d3008c4691c',
 [prince]:'847bc18dda8841145dd969c777b593759585d30b074f6046cb739bd7c77d0732',
 [school]:'7167e891b57ff4361fdc079c6292e0ff5a2fc85a1b8d9d3408c09b18dd3de900',
 [emperor]:'94f7bee019da41462e1dd83211db6f338efd44c471c5badef5a6117a934a1769'
};
function move(w, action, line = soloDialogueSpeech(w, action)) {
 const n=ensembleNode(w);
 const actor = n.paired ? n.choices.find(c=>c.id===action).actor : n.actor;
 return ensembleStep(w,actor,action,line);
}
function play(id, path, edition) {
 return path.split(' ').reduce((w,a)=>move(w,a),createEnsembleWorld(id,['a','b'],edition));
}
function receive(w, seat, action) {
 let next=move(w,action);
 while (ensembleNode(next)?.actor===1-seat && !ensembleNode(next).paired) {
  next=move(next,ensemblePartnerChoice(next));
  if (w.episode!==prince) break;
 }
 return next;
}
const view=(w,seat)=>ensembleWorldView(w,w.members[seat]);

test('Gildong sees the short wording after restoring a turn, keeping a solo reply out of the paired scene',()=>{
 for (const action of ['question','leave']) {
  const saved = receive(play(family,'wish rule','ensemble-v18'),0,action);
  const reader = view(restoreEnsembleWorld(JSON.parse(JSON.stringify(saved))),0);
  const choice = ownDecisions(family,reader.edition,reader.events,0).at(-1);
  assert.equal(choice.action,action);
  assert.equal(choiceEcho(reader,choice,true),action==='question'
   ? '길동이 걸음을 멈췄다. 아버지는 무엇이 걱정이실까?'
   : '“길동아.” 돌아보니 아버지가 고개를 숙이고 계셨다.');
  if(action==='leave') assert.equal(choiceEcho(reader,choice,false),'길동이 뒤로 물러섰다. 뜰에는 돌을 밟는 발소리만 났다.');
 }
});

test('v18 leaves every previous manuscript, saved turn and possible action in v17 intact',()=>{
 assert.equal(ensembleVersion,'ensemble-v18');
 for (const [id,hash] of Object.entries(hashes)){
  assert.equal(ensembleDigest(id,legacy),hash);
  assert.notEqual(ensembleDigest(id,ensembleVersion),hash);
  const old=ensembleWork(id,legacy), book=ensembleWork(id);
  assert.deepEqual(old.endings,book.endings);
  for(const [key,n] of Object.entries(old.nodes)){
   assert.deepEqual(book.nodes[key].choices,n.choices);
   assert.deepEqual(book.nodes[key].partner,n.partner);
  }
 }
});

for(const [id,seat,path,node,actions] of cases) {
 test(id+' '+node+' distinguishes '+actions+' when control returns to the reader',()=>{
  const before=play(id,path);
  assert.equal(before.node,node);
  assert.equal(ensembleNode(before).actor,seat);
  const results=[];
  for(const action of actions.split(' ')){
   const w=receive(before,seat,action);
   const reader=view(w,seat);
   assert.equal(reader.myTurn,true);
   const choice=ownDecisions(id,w.edition,reader.events,seat).at(-1);
   assert.equal(choice.action,action);
   const old=receive(play(id,path,legacy),seat,action);
   assert.deepEqual(view(old,seat).choices,reader.choices);
   assert.deepEqual(w.events,old.events);
   for(const saved of [old,w])assert.deepEqual(view(restoreEnsembleWorld(JSON.parse(JSON.stringify(saved))),seat),view(saved,seat));
   const line=choiceEcho(reader,choice);
   assert.ok(line && line!==choice.label && line!==choice.speech && line.length<=78,action+': '+line);
   assert.equal(choiceEcho(view(w,1-seat),choice),undefined);
   assert.equal(choiceEcho(view(old,seat),choice),undefined);
   results.push(line);
  }
  assert.equal(new Set(results).size,results.length);
 });
}

test('only the authored solo partner speaks for a father or prince, while the Dragon King is a narrator character',()=>{
 function line(id,path,seat,solo) {
  const reader=view(play(id,path),seat);
  return choiceEcho(reader,reader.events.at(-1),solo);
 }
 assert.match(line(family,'wish rule reason',0,true),/다른 집 아이들/);
 assert.match(line(family,'wish rule leave',0,true),/길동아/);
 assert.doesNotMatch(line(family,'wish rule leave',0,false),/길동아/);
 assert.match(line(prince,'request accept deliver fan brief',1,true),/왕자.*[?]/);
 assert.match(line(prince,'request accept deliver fan report',1,true),/왕자.*잠/);
 assert.doesNotMatch(line(prince,'request accept deliver fan brief',1,false),/“|잠들|시원/);
 assert.match(line(rabbit,'liver separate-evidence claim both',1,false),/용왕.*직접/);
 assert.match(line(rabbit,'liver separate-evidence claim quote',1,true),/용왕.*토끼의 말/);
});

test('a real partner can wait, answer differently, or add a line without the engine putting a reply in their mouth',()=>{
 const waiting=play(school,'greet fire private question');
 const choice=waiting.events.at(-1);
 const line=world=>choiceEcho(view(world,1),choice);
 assert.doesNotMatch(line(waiting),/한마디/);
 const free='선생님, 저랑 둘이서만 이야기하고 싶어요.';
 const keep=move(waiting,'keep-between',free), invite=move(waiting,'invite-line',free);
 assert.doesNotMatch(line(keep),/한마디/);
 assert.match(line(invite),/한마디/);
 assert.equal(view(invite,1).events.at(-1).speech,free);
 assert.equal(line(invite),line(move(waiting,'invite-line')));
 assert.equal(choiceEcho(view(keep,0),choice),undefined);
});

const memories = [
 [rabbit,1,'liver separate-evidence claim','both quote','escort mission confirm scope turtle-water rabbit-water reveal','plea'],
 [family,0,'wish rule','reason leave','wish stay tell safe-tell','farewell'],
 [family,0,'ask explain-fear','difference separate finish','wish stay tell safe-tell','farewell'],
 [prince,1,'request accept deliver fan','report brief','stay request-tell','eye-answer'],
 [prince,1,'request question explain decline bird','forget wonder','hope landmark tell hear-journey return ask-news','spring-answer'],
 [school,1,'greet fire private','listen question','invite-line pass','tomorrow'],
 [school,1,'ask show-movement join propose allow join','acknowledge listen','invite-line pass','tomorrow'],
 [school,1,'ask show-movement join propose private mother','keep-jacket time','keep-between between','tomorrow'],
 [emperor,0,'look uncertain question','admit separate','inspect praise','public'],
 [emperor,0,'look compare plan','together hold','inspect praise','public'],
 [emperor,0,'look compare plan hold hold','demand empty','inspect praise','public']
];
for (const [id,seat,start,alternatives,rest,target] of memories) {
 test(id+' '+alternatives+' is remembered at '+target+' only by the role who acted',()=>{
  const options=alternatives.split(' ');
  const texts=options.map(x=>{
   const path=[start,x,rest].join(' ');
   const world=play(id,path), old=play(id,path,legacy);
   const reader=view(world,seat);
   assert.equal(reader.node,target);
   assert.equal(reader.myTurn,true);
   assert.equal(view(world,1-seat).text,view(old,1-seat).text);
   assert.notEqual(reader.text,view(old,seat).text);
   assert.deepEqual(reader.choices,view(old,seat).choices);
   assert.equal(view(restoreEnsembleWorld(JSON.parse(JSON.stringify(world))),seat).text,reader.text);
   return reader.text;
  });
  assert.equal(new Set(texts).size,options.length);
 });
}

test('all six established differences still surface after the same intervening actions',()=>{
 for(const [id,seat,start,alts,follow] of [
  [prince,0,'ask tell withdraw leave city wonder','watch hope regret','watch'],
  [prince,0,'ask tell withdraw leave city wonder watch landmark','watch tell','remember-town'],
  [school,1,'greet fire private listen invite-line pass remember separate listen tell','revise hear','ask'],
  [emperor,0,'separate-notes','empty both','compare hold town-announce to-crowd']
 ]) {
  const texts=alts.split(' ').map(action=>{
   let world=play(id,start);
   for(const choice of [action,...follow.split(' ')]){
    assert.equal(ensembleNode(world).actor,seat);
    world=receive(world,seat,choice);
   }
   assert(view(world,seat).myTurn);
   return view(world,seat).text;
  });
  assert.equal(new Set(texts).size,texts.length,id);
 }
});

test('an actual partner turn gives a distinct solo answer to each cue without altering the recorded line',()=>{
 let paired=0;
 for(const [episode,seat,path,node,actions] of cases) {
  const before=play(episode,path);
  const replies=actions.split(' ').map(action=>{
   const reader=view(receive(before,seat,action),seat);
   const other=reader.events.at(-1);
   if(other.actor===seat)return;
   const say=(program,events=reader.events,last=other,edition=reader.edition)=>performedLine(episode,edition,last,program,events);
   const written={...other,speech:'내가 직접 남긴 말입니다.'};
   assert.equal(say(true,reader.events,written).text,written.speech);
   assert.deepEqual(say(false),say(false,[]));
   assert.deepEqual(say(true,reader.events,other,legacy),say(true,[],other,legacy));
   const hidden=reader.events.map(e=>e.id===before.revision+1?{...e,private:true}:e);
   assert.deepEqual(say(true,hidden),say(true,[]));
   return say(true).text;
  });
  if(replies.every(r=>r==null))continue;
  paired++;
  assert(replies.every(Boolean));
  assert.equal(new Set(replies).size,replies.length,node);
 }
 assert.equal(paired,12);
});
