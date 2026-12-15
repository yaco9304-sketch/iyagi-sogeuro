import test from 'node:test';
import assert from 'node:assert/strict';
import {ensembleVersion,ensembleWorks,ensembleWork} from '../dist/ensemble-content.js';
import {createEnsembleWorld,ensembleNode,ensembleChoices,ensembleStep,ensemblePartnerChoice,ensembleWorldView,restoreEnsembleWorld} from '../dist/ensemble-engine.js';
import {ensembleStateKey} from './ensemble-state-key.js';
import {surveyPaths,balanceFailures} from './ensemble-paths.mjs';

const step=(w,action,line)=>ensembleStep(w,ensembleNode(w).actor,action,line);
const play=(id,moves)=>moves.reduce((w,a)=>step(w,a),createEnsembleWorld(id,['a','b']));
const read=(w,seat=ensembleNode(w).actor)=>ensembleWorldView(w,w.members[seat]);
const previous='ensemble-v16';

for(const [id,book] of Object.entries(ensembleWorks)) {
 test(id+' reads only confirmed public actions, retaining published decisions and endings',()=>{
  const old=ensembleWork(id,previous);
  assert.deepEqual(book.scenes,old.scenes);
  assert.deepEqual(book.endings,old.endings);
  assert.deepEqual(Object.keys(book.nodes),Object.keys(old.nodes));
  const expected=new Set();
  for(const [name,node] of Object.entries(book.nodes)) {
   assert.deepEqual(node.choices,old.nodes[name].choices);
   assert.deepEqual(node.partner,old.nodes[name].partner);
   for(const [from,row] of Object.entries(node.arrivals??{})) {
    assert.equal(new Set(Object.values(row)).size,Object.keys(row).length);
    for(const action of Object.keys(row)) expected.add(from+'/'+action);
   }
  }
  assert(expected.size>=8);
  const key=ensembleStateKey(book),seen=new Set(),observed=new Set();
  function walk(w) {
   if(w.node==='end'||seen.has(key(w)))return;
   seen.add(key(w));
   for(const option of ensembleChoices(w)){
    const next=step(w,option.id),arrival=ensembleNode(next)?.arrivals?.[w.node]?.[option.id];
    if(arrival&&!observed.has(w.node+'/'+option.id)) {
     assert(!next.events.at(-1).private);
     assert.notEqual(ensembleNode(next).actor,ensembleNode(w).actor);
     const visible=read(next);
     assert(visible.myTurn);
     assert(visible.text.startsWith(arrival.split('.')[0]),w.node+'/'+option.id+' '+visible.text.slice(0,66));
     assert.doesNotMatch(visible.text,/undefined|null|\[object/);
     assert(!read(next,ensembleNode(w).actor).text.includes(arrival.slice(0,12)));
     const legacy={...next,edition:previous};
     assert.deepEqual(read(legacy).choices,visible.choices);
     assert.equal(ensemblePartnerChoice(next),ensemblePartnerChoice(legacy));
     assert.deepEqual(read(restoreEnsembleWorld(JSON.parse(JSON.stringify(next)))),visible);
     observed.add(w.node+'/'+option.id);
    }
    walk(next);
   }
  }
  walk(createEnsembleWorld(id,['a','b']));
  assert.deepEqual(observed,expected);
  const result=surveyPaths(id,ensembleVersion);
  assert.equal(result.early,0);
  assert.deepEqual([...result.problems,...result.unreached,...balanceFailures(result.endings)],[]);
  const pathCounts=obj=>Object.fromEntries(Object.entries(obj.endings).map(([ending,m])=>[ending,m.paths]));
  assert.deepEqual(pathCounts(result),pathCounts(surveyPaths(id,previous)));
 });
}

test('the swallow remembers the true recipient and a question reveals no destination to the prince',()=>{
 const id='happy-prince-v1';
 const route=['request','accept','deliver','sill','relay'];
 assert.match(read(play(id,[...route,'send-name'])).text,/창가에 다시 들러/);
 const thanks=read(play(id,[...route,'send-thanks'])).text;
 assert.match(thanks,/어머니가 루비를 받고/);
 assert.doesNotMatch(thanks,/골무/);
 const ask=ensembleWork(id).nodes['ruby-again'].arrivals.travel;
 assert.doesNotMatch(ask.ask,/이집트|따뜻한 곳/);
 assert.match(ask.tell,/이집트/);
});
test('the emperor retains the public offer alongside a contradictory personal line',()=>{
 const id='emperor-clothes-v1';
 const before=play(id,['separate-notes','both','compare','plan']);
 const a=read(step(before,'together','준비를 미루시지요.'),1),b=read(step(before,'hold'),1);
 assert.notEqual(a.text,b.text);
 assert.equal(a.events.at(-1).speech,'준비를 미루시지요.');
 assert(!a.events.some(e=>e.private));
 assert.equal(a.text,read(step(before,'together'),1).text);
 assert.deepEqual(a.choices,b.choices);
});
