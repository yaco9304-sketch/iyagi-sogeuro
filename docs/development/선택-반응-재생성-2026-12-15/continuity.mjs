// Local test of the plate on each visible turn. Never read or write student sessions.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { ensembleEditions } from '../../../web/dist/ensemble-content.js';
import { ensembleStateKey } from '../../../web/tests/ensemble-state-key.js';
import { createEnsembleWorld, ensembleWorldView, ensembleStep, ensembleNode, ensemblePartnerChoice } from '../../../web/dist/ensemble-engine.js';
import { soloDialogueSpeech } from '../../../web/dist/ensemble-content-v13.js';
import { turnIllustration } from '../../../web/dist/ensemble-turn-art.js';

const edition='ensemble-v18', hashes=new Map();
function hash(path) {
 if (!hashes.has(path)) {
  const file=readFileSync(new URL('../../../web/dist/'+path,import.meta.url));
  hashes.set(path,createHash('sha256').update(file).digest('hex'));
 }
 return hashes.get(path);
}

function verify(episode,seat,solo) {
 const state=ensembleStateKey(ensembleEditions[edition][episode]);
 const getView=w=>ensembleWorldView(w,w.members[seat]);
 const seen=new Set(), failures=new Map(), plates=new Set();
 let checks=0,finished=0,automatic=0;
 const start=createEnsembleWorld(episode,['a','b'],edition);
 function walk(world,src) {
  const view=getView(world);
  // Some states have equivalent remaining choices but very different artwork.
  const last=view.events.slice(-2).map(e=>[e.actor,e.node,e.action,e.id===view.revision]);
  const key=JSON.stringify([state(world),last,src.src,view.myTurn,view.shorePositions]);
  if (seen.has(key)) return;
  seen.add(key);
  const partner=1-seat;
  const other=ensembleWorldView(world,world.members[partner]);
  const actions=view.choices.map(c=>[seat,c.id]);
  if(!solo && other.myTurn) actions.push(...other.choices.map(c=>[partner,c.id]));
  if(solo && !view.myTurn) actions.push([partner,ensemblePartnerChoice(world)]);
  assert(actions.length,episode+' '+world.node);
  for (const [actor,id] of actions) {
   const step=(w,s,act)=>ensembleStep(w,s,act,soloDialogueSpeech(w,act));
   let next=step(world,actor,id);
   if (solo && actor===seat) {
    while (ensembleNode(next)?.actor===partner && !ensembleNode(next).paired) {
     const reply=ensemblePartnerChoice(next);
     if (!reply) break;
     next=step(next,partner,reply);
     if(episode!=='happy-prince-v1') break;
    }
   }
   const after=getView(next);
   // A pending position or another reader's private action can keep the same spread.
   const stable=!view.myTurn && !after.myTurn && after.node!=='end' && view.scene===after.scene &&
    view.role===after.role && view.events.at(-1)?.id===after.events.at(-1)?.id &&
    JSON.stringify(view.shorePositions)===JSON.stringify(after.shorePositions);
   const shown=stable ? src : turnIllustration(after,src.src);
   if (actor===seat) {
    checks++;
    if (next.revision-world.revision>1) automatic++;
    if (next.node==='end') finished++;
    plates.add(shown.src);
    if(hash(src.src)===hash(shown.src)|| hash(src.small??src.src)===hash(shown.small??shown.src)){
     const tag=[view.node,id,after.node,src.src];
     failures.set(tag.join('/'),{tag,path:world.events.map(e=>e.action)});
    }
    assert.equal(turnIllustration(after,'',shown.src).src,shown.src);
   }
   if(next.node!=='end') walk(next,shown);
  }
 }
 walk(start,turnIllustration(getView(start)));
 return {episode,seat,solo,states:seen.size,checks,automatic,finished,plates:plates.size,failures:[...failures.values()]};
}
const results=Object.keys(ensembleEditions[edition]).flatMap(ep=>[true,false].flatMap(solo=>[0,1].map(seat=>verify(ep,seat,solo))));
console.log(JSON.stringify(results,null,2));
for (const mode of [true,false]){
 const rows=results.filter(r=>r.solo===mode);
 console.error(mode?'solo':'pair',Object.fromEntries(['states','checks','automatic','finished'].map(k=>[k,rows.reduce((a,r)=>a+r[k],0)])));
}
if(results.some(r=>r.failures.length)) process.exitCode=1;
