import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {ensembleArt} from '../dist/ensemble-art.js';
import {ensembleArtCatalog} from '../dist/ensemble-art-catalog.js';
import {ensembleWorks,hasSpringEdition,supportsEnsembleEvidence} from '../dist/ensemble-content.js';
import {createEnsembleWorld,ensembleNode,ensembleChoices,ensembleStep,ensembleWorldView} from '../dist/ensemble-engine.js';
import {ensembleStateKey} from './ensemble-state-key.js';
const world=(episode,actions)=>actions.reduce((w,a)=>ensembleStep(w,ensembleNode(w).actor,a),createEnsembleWorld(episode,['a','b'],'ensemble-v2'));
const src=(w,seat=0)=>ensembleArt(ensembleWorldView(w,w.members[seat]))?.src;
test('art follows confirmed ruby movement and refusal; acceptance alone never removes the ruby',()=>{
 const id='happy-prince-v1',accepted=world(id,['request','accept']);
 assert.equal(src(accepted),ensembleArtCatalog.p01.src);
 assert.equal(src(world(id,['request','decline'])),ensembleArtCatalog.p02.src);
 assert.equal(src(world(id,['request','accept','deliver'])),ensembleArtCatalog['ruby-away'].src);
 const returned=world(id,['request','accept','deliver','fan','brief']);
 assert.equal(src(returned),ensembleArtCatalog['ruby-returned'].src);
 const one=ensembleStep(ensembleStep(returned,0,'request'),1,'deliver');assert.equal(src(one),ensembleArtCatalog.p03b.src);
 const two=ensembleStep(ensembleStep(one,0,'request'),1,'deliver');assert.equal(src(two),ensembleArtCatalog.p05.src);
 const gold=world(id,['request','accept','deliver','fan','brief','request','deliver','request','deliver','tell','request','give']);
 assert.equal(src(gold),ensembleArtCatalog.p04.src);
});
test('private bedroom observation changes only the observing swallow artwork until a public report',()=>{
 const w=world('happy-prince-v1',['request','accept','deliver']);
 assert.equal(src(w,1),ensembleArtCatalog['ruby-room'].src);assert.equal(src(w,0),ensembleArtCatalog['ruby-away'].src);
 const fanned=ensembleStep(w,1,'fan'),watched=ensembleStep(w,1,'watch');
 assert.deepEqual(ensembleWorldView(fanned,'a'),ensembleWorldView(watched,'a'));assert.equal(src(fanned,0),src(watched,0));
});
test('place changes, father responses and stopped procession retain their confirmed state',()=>{
 assert.equal(src(world('honggildong-v3',['wish','listen'])),ensembleArtCatalog.h01.src);
 assert.equal(src(world('honggildong-v3',['wish','rule'])),ensembleArtCatalog.h02.src);
 assert.equal(src(world('honggildong-v3',['wish','comfort'])),ensembleArtCatalog.h03.src);
 assert.equal(src(world('palace-draft-v4',['liver','quote','escort','delay'])),ensembleArtCatalog.t03b.src);
 assert.equal(src(world('palace-draft-v4',['liver','quote','escort','mission'])),ensembleArtCatalog.shore.src);
 assert.equal(src(world('emperor-clothes-v1',['look','truth','delay'])),ensembleArtCatalog.e03b.src);
 const procession=world('emperor-clothes-v1',['look','praise','inspect','praise','tell']);
 assert.equal(src(procession),ensembleArtCatalog.procession.src);
 assert.equal(src(ensembleStep(procession,1,'pause')),ensembleArtCatalog.e04d.src);
 assert.equal(src(ensembleStep(procession,1,'continue')),ensembleArtCatalog.procession.src);
});
test('teacher responses change the picture without exposing undisclosed fire or mother facts',()=>{
 for(const [action,key]of [['allow','s01'],['listen','s02'],['question','s03']]){
  const w=world('everlasting-shirt-v1',['ask','private','private',action]);assert.equal(src(w),ensembleArtCatalog[key].src);
  assert.equal(w.facts.fireKnown,undefined);assert.equal(w.facts.motherKnown,undefined);
 }
});
test('reachable nodes use existing art, with private observations shown only to the swallow',()=>{
 const used=new Set();
 const privateScenes = new Map([
  ['writer-look', 'prince-writer-look'],
  ['match-look', 'prince-match-look'],
  ['gold-observe', 'prince-gold-observe'],
 ]);
 const witnessed = new Set();
 for(const id of Object.keys(ensembleWorks)){
  const seen=new Set(),stateKey=ensembleStateKey(ensembleWorks[id]);function walk(w){
   const key=stateKey(w);
   for(const member of w.members){const v=ensembleWorldView(w,member),art=ensembleArt(v);
    if(id==='honggildong-v3'&&v.scene===3&&v.node!=='end'){assert.equal(art,null);continue;}
    if(id==='happy-prince-v1'&&hasSpringEdition(v.edition)){
     const ending=v.ending?.id;
     const winter=['egypt','prince-winter','winter-memory','winter-window','nile-memory','spring-choice'].includes(v.node);
     const spring=ending?.startsWith('spring-')||['spring-meeting','spring-answer','spring-alone'].includes(v.node);
     const blind=w.facts.eyesGiven===2 || w.facts.treasure<=1;
     const offstage=v.seat===1 && (v.node==='spring-alone'||ending==='spring-apart');
     if(offstage || (v.seat===0 && (ending==='blind'||ending==='grey'||(blind&&(winter||spring))))){
      assert.equal(art,null,`${v.node}/${v.seat} should not show another character's view`);
      continue;
     }
     if(spring)assert.match(art?.src,/prince-spring-square-v1/);
    }
    if(id==='palace-draft-v4' && hasSpringEdition(v.edition) && (v.node==='palace-rabbit'||v.ending?.id.startsWith('held-'))){
     const scene=v.seat===0?'palace-wait':w.facts.palaceTurtle==='plead'?'court-discussion':'solitary-shore';
     assert.equal(art?.src,`assets/scenes/tokki-${scene}-v1.webp`);
    }
    if(supportsEnsembleEvidence(v.edition)&&id==='happy-prince-v1'&&privateScenes.has(v.node)){
     const observation = ensembleArtCatalog[privateScenes.get(v.node)];
     if(v.seat===1){assert.equal(art,observation);witnessed.add(v.node);}
     else assert.notEqual(art,observation);
    }
    assert(art,`${id}/${w.node}: missing artwork`);assert(art.alt.trim());assert(art.width>0&&art.height>0);
    assert(existsSync(new URL('../dist/'+art.src,import.meta.url)),art.src);if(art.small)assert(existsSync(new URL('../dist/'+art.small,import.meta.url)));
    if(art.motion)assert(existsSync(new URL('../dist/'+art.motion,import.meta.url)),art.motion);
    used.add(art.src);
   }
   if(seen.has(key))return;seen.add(key);
   if(w.node!=='end')for(const c of ensembleChoices(w))walk(ensembleStep(w,ensembleNode(w).actor,c.id));
  }walk(createEnsembleWorld(id,['a','b']));
 }
 assert(used.size>=30,'Expected scene variety across five works');
 assert.deepEqual(witnessed, new Set(privateScenes.keys()));
});
