import test from 'node:test';
import assert from 'node:assert/strict';
import { createEnsembleWorld, ensembleNode, ensembleStep, ensembleWorldView } from '../dist/ensemble-engine.js';
import { soloDialogueSpeech } from '../dist/ensemble-content-v13.js';
import { pictureAt } from '../dist/ensemble-picture-scenes.js';
import { turnIllustration } from '../dist/ensemble-turn-art.js';
import { illustratedChoices } from './fixtures/illustrated-choices.js';

function step(w,action) {
 const n=ensembleNode(w);
 const actor=n.paired ? n.choices.find(c=>c.id===action).actor : n.actor;
 return ensembleStep(w,actor,action,soloDialogueSpeech(w,action));
}
function play({episode,path},edition) {
 return path.split(' ').reduce(step,createEnsembleWorld(episode,['a','b'],edition));
}
const see=(w,seat)=>ensembleWorldView(w,w.members[seat]);
for (const example of illustratedChoices) {
 const {node,seat}=example;
 test(node+' offers exactly the playable actions in the reading spread',()=>{
  const w=play(example), view=see(w,seat);
  assert.equal(view.node,node);
  assert.equal(pictureAt(see(w,1-seat)),null);
  assert.equal(pictureAt(see(play(example,'ensemble-v17'),seat)),null);
  const picture=pictureAt(view);
  assert.ok(picture?.inStory);
  assert.ok(picture.inStory.some(file=>turnIllustration(view).src.endsWith('/'+file+'.webp')));
  assert.equal(picture.points.length,2);
  assert.deepEqual(picture.points.map(s=>s.action).sort(),view.choices.map(c=>c.id).sort());
  for (const spot of picture.points) {
   const after=step(w,spot.action);
   assert.equal(after.events.at(-1).action,spot.action);
   assert.equal(after.revision,w.revision+1);
   assert.ok(spot.x>=23 && spot.x<=77 && spot.y>=24 && spot.y<=76);
  }
 });
}
test('a teacher cannot pass on a confidence kept between two people',()=>{
 const target=illustratedChoices.find(c=>c.node==='teacher-entrusted');
 const w=play({...target,path:target.path.replace('invite-line','keep-between')});
 const view=see(w,target.seat);
 assert.deepEqual(view.choices.map(c=>c.id),['between']);
 assert.equal(pictureAt(view),null);
});
