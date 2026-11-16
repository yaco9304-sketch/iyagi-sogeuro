import { ensembleEditions } from '../dist/ensemble-content.js';
import { createEnsembleWorld, ensembleChoices, ensembleStep, ensembleNode, ensembleWorldView } from '../dist/ensemble-engine.js';
const length = text => [...text].length;
const result = {method:'Unicode code points including spaces; node situation prose only, excludes choices, waiting text, endings, authored speech and separate source readings. Route selects the first available action at each turn.',editions:{}};
for (const [edition, works] of Object.entries(ensembleEditions)) {
 result.editions[edition] = Object.entries(works).map(([id,work])=>{
  let world=createEnsembleWorld(id,['a','b'],edition),turns=0;
  const seats=[{turns:0,characters:0},{turns:0,characters:0}];
  while(world.node!=='end') {
   if(++turns>100)throw Error(`Cycle in ${id}`);
   const node=ensembleNode(world),view=ensembleWorldView(world,world.members[node.actor]);
   seats[node.actor].turns++;seats[node.actor].characters+=length(view.text);
   world=ensembleStep(world,node.actor,ensembleChoices(world)[0].id);
  }
  return {id,title:work.title,scenes:work.scenes.length,nodes:Object.keys(work.nodes).length,nodeCharacters:Object.values(work.nodes).reduce((sum,n)=>sum+length(n.text),0),firstRoute:seats};
 });
}
console.log(JSON.stringify(result,null,2));
