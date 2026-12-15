// Replay an action and its automatic reply exactly as for the visual survey.
// Use only local synthetic readers. Record which public actions can play sounds.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEnsembleWorld, ensembleNode, ensemblePartnerChoice, ensembleStep, ensembleWorldView} from '../../../web/dist/ensemble-engine.js';
import {soloDialogueSpeech} from '../../../web/dist/ensemble-content-v13.js';
import {sceneSound, sceneSounds} from '../../../web/dist/scene-sound.js';

const survey=JSON.parse(readFileSync(new URL('../../../output/development/choice-sound-20261215/after.json',import.meta.url)));
const step=(w,actor,id)=>ensembleStep(w,actor,id,soloDialogueSpeech(w,id));
const heard=new Set();
const books=survey.map(({episode,title,cases})=>{
 const samples=[];
 let decisions=0;
 for(const {node,prefix,choices,seat} of cases) {
  const start=prefix.reduce((w,[player,id])=>step(w,player,id),createEnsembleWorld(episode,['a','b'],'ensemble-v18'));
  const pov=w=>ensembleWorldView(w,w.members[seat]);
  const before=pov(start);
  assert.equal(before.node,node);
  assert(before.myTurn);
  for (const {id,label} of choices) {
   decisions++;
   let w=step(start,seat,id);
   while (ensembleNode(w)?.actor===1-seat && !ensembleNode(w).paired) {
    const move=ensemblePartnerChoice(w);
    if(!move)break;
    w=step(w,1-seat,move);
    if (episode!=='happy-prince-v1') break;
   }
   const view=pov(w),effect=sceneSound(before,view,true);
   assert.equal(sceneSound(before,view,false),undefined);
   assert.equal(sceneSound(view,view,true),undefined);
   if(effect) {
    assert(sceneSounds.has(effect));
    heard.add(effect);
    samples.push({node,id,label,effect});
   }
  }
 }
 return {episode,title,decisions,samples};
});
console.log(JSON.stringify(books,null,2));
assert.deepEqual(heard,sceneSounds);
