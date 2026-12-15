import test from 'node:test';
import assert from 'node:assert/strict';
import {createEnsembleWorld} from '../dist/ensemble-engine.js';
import { finish, scenarios } from './fixtures/played-paths.js';
import {books} from '../src/contracts/books.ts';
import {shelfHistory,bookTrails,comparedTrail} from '../src/services/rereading.ts';
import {firstPlayedFork} from '../src/services/played-fork.ts';

const family='honggildong-v3', prince='happy-prince-v1', rabbit='palace-draft-v4', emperor='emperor-clothes-v1', school='everlasting-shirt-v1';

for(const [id,seat,route,a,b,words,other] of scenarios){
 test(id+' compares confirmed responses even when the pair reached the same ending',()=>{
  const old=finish(id,seat,route+' '+a), now=finish(id,seat,route+' '+b);
  const saved=structuredClone([old,now]);
  const pair=firstPlayedFork(old,now);
  assert.equal(pair.id,route.split(' ').length+1);
  assert.match(pair.previous.result,words);
  assert.match(pair.current.result,other);
  assert.deepEqual([old,now],saved);
  assert.equal(firstPlayedFork(now,now),undefined);
 });
}

test('identical replies can diverge four actions later, while a second changed decision ends attribution',()=>{
 const old=finish(emperor,0,'separate-notes empty compare plan hold hold town-announce march to-crowd');
 const next=finish(emperor,0,'separate-notes both compare plan hold hold town-announce march to-crowd');
 const pair=firstPlayedFork(old,next);
 assert.equal(pair.id,2);
 assert.match(pair.previous.result,/보지 못/);
 assert.match(pair.current.result,/무늬/);
 assert.equal(pair.later,true);
 const unrelated=finish(emperor,0,'separate-notes both compare plan together inspect praise tell');
 assert.equal(firstPlayedFork(old,unrelated),undefined);
});

test('a pair requires two complete solo records with identical prefixes, edition and seat',()=>{
 const old=finish(family,0,'wish rule leave');
 for(const other of [
  finish(family,0,'wish rule reason','ensemble-v17'),finish(family,1,'wish rule reason'),
  finish(family,0,'wish comfort reason'),finish(school,0,'greet'),
  createEnsembleWorld(family,['me','peer']),{...old,members:['pupilA','pupilB']}
 ])assert.equal(firstPlayedFork(old,other),undefined);
});

test('the map links a completed replay to its source even when another record is newer',()=>{
 const disk=new Map(), book=books.find(b=>b.id===family);
 const storage={ get length(){return disk.size;},key:i=>[...disk.keys()][i],getItem:k=>disk.get(k) };
 const put=(id,savedAt,world,previousId)=>disk.set('iyagi-ensemble-archive:'+id,JSON.stringify({id,savedAt,world,previousId}));
 put('original',1,finish(family,0,'wish rule reason'));
 put('other',2,finish(family,0,'wish rule question'));
 put('current',3,finish(family,0,'wish rule leave'),'original');
 let trails=bookTrails(book,shelfHistory(storage));
 const compare=()=>comparedTrail(trails[0],trails);
 const pair=compare();
 assert.match(pair.previous.result,/다른 집 아이들/);
 assert.match(pair.current.result,/길동아/);
 assert.match(pair.href,/from=current&turn=3/);
 disk.delete('iyagi-ensemble-archive:original');
 trails=bookTrails(book,shelfHistory(storage));
 assert.equal(compare(),undefined);
});

test('the teacher now sees the difference before the follow-up question',()=>{
 const common='greet fire private listen invite-line pass remember separate listen tell ';
 const first=finish(school,1,common+'revise ask neighbors');
 const second=finish(school,1,common+'hear ask stop');
 const pair=firstPlayedFork(first,second);
 assert.equal(pair.id,11);
 assert.equal(pair.later,false);
 assert.match(pair.previous.result,/겉옷만 보고/);
 assert.match(pair.current.result,/잠시 말이 끊겼다/);
});

test('winter memories compare the later response after the same follow-up by the reader',()=>{
 const winter='ask tell withdraw leave city wonder ';
 const waiting=['watch','hope','regret'];
 const reactions=[/지켜보던 창/,/오던 쪽/,/보내던 때/];
 const routes=[
  [prince,0,winter+'watch landmark ','watch remember-town return','tell remember-town return',/겨울 내내/,/창 이야기/]
 ];
 for(const [a,b] of [[0,1],[0,2],[1,2]]){
  routes.push([prince,0,winter,waiting[a]+' landmark watch', waiting[b]+' landmark watch', reactions[a],reactions[b]]);
 }
 for(const [id,seat,common,first,second,a,b] of routes){
  const pair=firstPlayedFork(finish(id,seat,common+first),finish(id,seat,common+second));
  assert.equal(pair.later,true);
  assert.match(pair.previous.result,a);
  assert.match(pair.current.result,b);
 }
});
