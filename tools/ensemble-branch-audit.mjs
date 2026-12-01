import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { ensembleWork, ensembleVersion } from '../web/dist/ensemble-content.js';
import { createEnsembleWorld, ensembleChoices, ensembleNode, ensemblePartnerChoice, ensembleStep, matches } from '../web/dist/ensemble-engine.js';

const edition = process.argv[2] ?? ensembleVersion;
assert(['ensemble-v9', 'ensemble-v10'].includes(edition), 'audit basis missing for edition');
const evidenceRoot = new URL(`../evidence/literature/${edition}/`, import.meta.url);
const sources = JSON.parse(readFileSync(new URL('reading-basis.json', evidenceRoot)));
const previous = edition === 'ensemble-v10' ? 'ensemble-v9' : 'ensemble-v8';

function inspect(episode, work, edition) {
 const turns = Object.values(work.nodes);
 const conditions = [
  ...turns.flatMap(turn => [turn.requires, ...turn.choices.map(choice => choice.when), ...(turn.variants ?? []).map(variant => variant.when)]),
  ...work.endings.map(ending => ending.when),
  ...(edition === 'ensemble-v10' ? work.keyFacts.flatMap(fact => fact.cases.map(entry => entry.when)) : []),
 ];
 const fields = [...new Set([...work.meters.map(meter => meter.key), ...conditions.flatMap(condition => Object.keys(condition ?? {}))])].sort();
 const keyOf = world => JSON.stringify([world.node, ensemblePartnerChoice(world), ...fields.map(field => world.facts[field])]);
 const initial = createEnsembleWorld(episode, ['first','second'], edition);
 const seen = new Set(), graph = new Map(), reached = new Map(), endings = new Set();
 const queue = [initial];
 for (const world of queue) {
  const key = keyOf(world);
  if (seen.has(key)) continue;
  seen.add(key);
  assert(work.meters.every(meter => world.facts[meter.key] >= meter.min && world.facts[meter.key] <= meter.max), episode + ': meter out of range');
  if (world.node === 'end') {
   const possible = work.endings.filter(ending => matches(world.facts, ending.when));
   assert.equal(possible.length, 1, episode + ': expected one ending');
   endings.add(possible[0].id);
   graph.set(key, []);
   continue;
  }
  const node = ensembleNode(world), choices = ensembleChoices(world);
  assert(matches(world.facts, node.requires), episode + '/' + world.node);
  assert(choices.length, episode + ': no action at ' + world.node);
  const nextKeys = [];
  for (const choice of choices) {
   const next = ensembleStep(world, node.actor, choice.id);
   const id = world.node + ':' + node.choices.indexOf(choice);
   if (!reached.has(id)) reached.set(id, {world,next});
   nextKeys.push(keyOf(next));
   queue.push(next);
  }
  graph.set(key, nextKeys);
 }
 const lengths = new Map(), visiting = new Set();
 function longest(key) {
  if (lengths.has(key)) return lengths.get(key);
  assert(!visiting.has(key), episode + ': state cycle');
  visiting.add(key);
  const successors = graph.get(key);
  const length = successors.length ? 1 + Math.max(...successors.map(longest)) : 0;
  visiting.delete(key);
  lengths.set(key, length);
  return length;
 }
 const maxChoices = longest(keyOf(initial));
 const nodes = Object.values(work.nodes);
 const choiceCount = nodes.reduce((sum,node) => sum + node.choices.length,0);
 assert.equal(reached.size,choiceCount,episode + ': unreachable choice');
 assert.equal(endings.size,work.endings.length,episode + ': unreachable ending');
 const merges = Object.keys(work.nodes).filter(id => nodes.flatMap(node => node.choices).filter(choice => choice.next===id).length>1);
 const conditional = nodes.reduce((sum,node) => sum + node.choices.filter(choice => choice.when).length,0);
 return {reached,merges,stats:{
  scenes:work.scenes.length,nodes:nodes.length,choices:choiceCount,reachableChoices:reached.size,reachableStates:seen.size,
  conditionalChoices:conditional,merges:merges.length,maxChoices,endings:[...endings].sort(),
 }};
}

const report = {
 edition, previous,
 scope: '혼자 하기와 서로 다른 역할을 맡는 수업의 공통 원고. 조건에 영향을 주지 않는 이력은 병합하고 서술 상태를 검사했다.',
 interpretation: '각 선택의 원작 근거는 해당 장면의 근거다. 모든 반응과 추가 경로를 원작 사실이라고 가정하지 않는다. 선택별 경로 예시는 도달 가능 증거다.',
 works: {},
};
for (const [episode,basis] of Object.entries(sources)) {
 const original = ensembleWork(episode,previous), current = ensembleWork(episode,edition);
 assert(basis.scenes.length === current.scenes.length,episode);
 const before = inspect(episode,original,previous), after = inspect(episode,current,edition);
 const event = new Set(basis.event);
 const choiceLink = new Set(Object.entries(current.nodes).flatMap(([id,n])=>n.choices.map(c=>id+'/'+c.id)));
 for (const id of event) assert(choiceLink.has(id),episode+'/'+id);
 const rows = Object.entries(current.nodes).flatMap(([id,node]) => {
  return node.choices.map((choice,index) => {
   const destination = current.nodes[choice.next];
   const formerly = original.nodes[id]?.choices.find(c=>c.id===choice.id&&JSON.stringify(c.when)===JSON.stringify(choice.when))
    ?? original.nodes[id]?.choices.find(c=>c.id===choice.id) ?? null;
   const {world,next} = after.reached.get(id+':'+index);
   const reply = destination?.variants?.find(v=>matches(next.facts,v.when));
   const fields = new Set(Object.keys({...node.requires,...choice.when,...choice.set,...destination?.requires,...reply?.when}));
   const differences = Object.fromEntries([...fields].map(key=>[key,{before:world.facts[key]??null,after:next.facts[key]??null}]));
   const changed = JSON.stringify(formerly)!==JSON.stringify(choice) ||
    JSON.stringify(original.nodes[id]?.text)!==JSON.stringify(node.text) ||
    JSON.stringify(original.nodes[id]?.variants)!==JSON.stringify(node.variants) ||
    JSON.stringify(original.nodes[id]?.requires)!==JSON.stringify(node.requires);
   const kind = event.has(id+'/'+choice.id)?'event':'state';
   return {
    id:id+'/'+choice.id,recordIndex:index,actor:current.scenes[node.scene].roles[node.actor],
    scene:current.scenes[node.scene].title,source:basis.scenes[node.scene],
    previous:formerly,next:choice.next,choice:choice.label,private:Boolean(node.private&&!choice.public),
    kind,precondition:choice.when??{},destinationRequirements:destination?.requires??{},effects:choice.set??{},
    currentState:differences,example:world.events.map(e=>e.node+'/'+e.action),
    reaction:destination ? {
     actor:current.scenes[destination.scene].roles[destination.actor],
     condition:reply?.when??{},firstParagraph:(reply?.text??destination.text).split('\n\n')[0],
    } : {ending:current.endings.find(e=>matches(next.facts,e.when)).id,result:next.facts.outcome},
    merge:destination&&after.merges.includes(choice.next)
     ? {node:choice.next,judgment:'공통 장면 도달 경로. 명시된 진입 조건을 충족하고 해당 상태의 변형을 읽는다.'}
     : null,
    review:changed?'수정 후 경로 검사':'기존 선택 구조 확인',
    interpretation:kind==='event'?'사건 발생·중단·순서 또는 마무리 위치를 바꾸거나 확정하는 경로. 원작과 다른 사건은 가상이다.':'같은 사건선에서 반응이나 보유 정보, 말하고자 하는 범위가 달라진다.',
   };
  });
 });
 report.works[episode] = {sourceFile:basis.file,sourceEdition:basis.edition,characters:basis.characters,before:before.stats,after:after.stats,rows};
}
writeFileSync(new URL('branch-audit.json', evidenceRoot), JSON.stringify(report,null,2)+'\n');
for (const [id,work] of Object.entries(report.works)) console.log(id,JSON.stringify({before:work.before,after:work.after}));
