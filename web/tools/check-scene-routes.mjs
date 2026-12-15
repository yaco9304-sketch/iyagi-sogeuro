import { ensembleWorks,ensembleVersion } from '../dist/ensemble-content.js';
import { createEnsembleWorld,ensembleChoices,ensembleStep,ensembleWorldView,ensembleNode } from '../dist/ensemble-engine.js';
import { turnIllustrations } from '../dist/ensemble-turn-art.js';
import { ensembleStateKey } from '../tests/ensemble-state-key.js';
import { surveyPaths,balanceFailures } from '../tests/ensemble-paths.mjs';
import { existsSync } from 'node:fs';

const books=[];
for (const [episode,work] of Object.entries(ensembleWorks)){
 const visited=new Set(),plates=new Set(),routes=new Map(),key=ensembleStateKey(work);
 const inspect=world=>{
  const last=world.events.at(-1);
  const signature=key(world)+'/'+(last?.node??'')+'/'+(last?.action??'');
  if(visited.has(signature))return;
  visited.add(signature);
  for(const [seat,member] of world.members.entries()){
   const v=ensembleWorldView(world,member),e=v.events.at(-1),images=turnIllustrations(v).filter(Boolean);
   const action=e?e.node+'/'+e.action:'start',role=v.role,scene=v.scene,node=v.node;
   if(!images.length)throw Error(episode+'/'+node);
   for(const p of images){
    for(const src of [p.src,p.small,p.motion].filter(Boolean))if(!existsSync(new URL('../dist/'+src,import.meta.url)))throw Error(src);
    plates.add(p.src);
   }
   const files=images.map(p=>p.src);
   const row={seat,role,scene,node,action,turn:v.myTurn,ending:v.ending?.id,files};
   routes.set(JSON.stringify(row),row);
  }
  if(world.node==='end')return;
  for(const choice of ensembleChoices(world))inspect(ensembleStep(world,choice.actor??ensembleNode(world).actor,choice.id));
 };
 inspect(createEnsembleWorld(episode,['a','b']));
 const {endings,early,problems,unreached}=surveyPaths(episode,ensembleVersion);
 const failures=[...problems,...unreached,...balanceFailures(endings)];
 const paths=Object.values(endings).reduce((sum,e)=>sum+e.paths,0);
 const count=Object.values(work.nodes).reduce((n,node)=>n+Object.values(node.arrivals??{}).reduce((k,row)=>k+Object.keys(row).length,0),0);
 console.error(episode, Object.keys(work.nodes).length,'nodes',visited.size,'states',paths,'paths',Object.keys(endings).length,'endings',plates.size,'plates',routes.size,'views',count,'responses', early,'early',failures);
 books.push({episode,count,paths,endings,early,failures,plates:[...plates],routes:[...routes.values()]});
 if(early||failures.length)process.exitCode=1;
}
console.log(JSON.stringify({edition:ensembleVersion,books},null,2));
