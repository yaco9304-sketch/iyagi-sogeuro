import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {
  createEnsembleWorld, ensembleWorldView, ensembleNode, ensembleStep, ensemblePartnerChoice, validEnsembleWorld
} from '../dist/ensemble-engine.js';
import {soloDialogueSpeech} from '../dist/ensemble-content-v13.js';
import {turnIllustration} from '../dist/ensemble-turn-art.js';
import {choiceClip} from '../dist/choice-clips.js';
import {choiceEcho} from '../dist/ensemble-echoes.js';
import {sceneSound,sceneSounds} from '../dist/scene-sound.js';
import {gestures,gestureStills} from './fixtures/choice-gestures.js';
import {forks} from './fixtures/choice-forks.js';

const image = (v,old) => turnIllustration(v,old).src;
const view = (w,seat) => ensembleWorldView(w,w.members[seat]);
const move = (w,id) => ensembleStep(w,ensembleNode(w).actor,id,soloDialogueSpeech(w,id));
const play = (episode,path,edition='ensemble-v18') =>
  path.split(' ').filter(Boolean).reduce(move,createEnsembleWorld(episode,['a','b'],edition));

function solo(w,seat,id) {
  let next=move(w,id);
  while (ensembleNode(next)?.actor===1-seat && !ensembleNode(next).paired) {
    next=move(next,ensemblePartnerChoice(next));
    if (w.episode!=='happy-prince-v1') break;
  }
  return view(next,seat);
}

test('50 forks keep distinct static pictures even with films and audio disabled',()=>{
  let pairs=0;
  for (const [book,seat,path,node,...actions] of forks) {
    const w=play(book,path), before=view(w,seat);
    assert.equal(w.node,node);
    assert(before.myTurn);
    const prior=image(before), images=new Set();
    for(const id of actions) {
      const next=solo(w,seat,id);
      assert(next.myTurn,book+' '+node+' '+id);
      const current=image(next,prior);
      assert.notEqual(current,prior,node+' '+id);
      assert(!images.has(current),book+' '+node+' '+id+' '+current);
      assert.equal(turnIllustration(next,'',current).src,current);
      images.add(current);
    }
    // A repair for two options must not make a third or fourth option look identical.
    for (const alternative of before.choices.filter(c=>!actions.includes(c.id))) {
      const next=solo(w,seat,alternative.id);
      if (next.node==='end' || !next.myTurn) continue;
      assert(!images.has(image(next,prior)),book+' '+node+' '+alternative.id);
    }
    pairs+=actions.length*(actions.length-1)/2;
  }
  assert.equal(pairs,68);
});

test('the reader sees a distinct consequence on entering a shared passage',()=>{
  const nodes=new Set(['clarify','prince-winter','winter-window','teacher-rethink']);
  for (const [book,seat,path,node,...actions] of forks.filter(r=>nodes.has(r[3]))) {
    const w=play(book,path);
    const lines=actions.map(action=>{
      const next=solo(w,seat,action), event=next.events.find(e=>e.id===w.revision+1);
      const line=choiceEcho(next,event,true);
      assert.ok(line,node+' '+action);
      assert.notEqual(line,event.label);
      assert.equal(choiceEcho({...next,seat:1-seat},event,true),undefined);
      assert.equal(choiceEcho({...next,edition:'ensemble-v17'},event,true),undefined);
      return line;
    });
    assert.equal(new Set(lines).size,actions.length);
  }
});

test('one film per work belongs to the correct role, confirmed revision and world',()=>{
  assert.equal(new Set(gestures.map(row=>row[1])).size,5);
  const sounds=['surf','sleeve','flight','wind','timber'];
  for(const [i,[id,book,seat,full,node,prefix,action]] of gestures.entries()) {
    const w=play(book,prefix), before=view(w,seat);
    const after=solo(w,seat,action);
    const all=play(book,full), prev=play(book,full.split(' ').slice(0,-1).join(' '));
    assert(validEnsembleWorld(all));
    assert.equal(after.node,node);
    assert.deepEqual(view(all,seat).events,after.events);
    assert.equal(choiceClip(before,after,true)?.id,id);
    assert.equal(choiceClip(view(prev,seat),after,false)?.id,id);
    assert.equal(choiceClip(view(prev,1-seat),view(all,1-seat),false),null);
    assert.equal(sceneSound(before,after,true),'story-'+sounds[i]);
    assert.equal(sceneSound(before,after,false),undefined);
    assert.equal(sceneSound(view(prev,seat),after,false),undefined);
    for (const invalid of [after,{...before,world:'elsewhere'},{...before,seat:1-seat},
      {...before,episode:'another'},{...before,myTurn:false},{...before,edition:'ensemble-v17'}]) {
      assert.equal(sceneSound(invalid,after,true),undefined);
    }
    assert.equal(sceneSound(before,{...after,events:after.events.slice(0,-1)},true),undefined);
    assert.equal(sceneSound(before,{...after,node:'end'},true),undefined);
    assert.equal(sceneSound({...before,edition:'ensemble-v17'},{...after,edition:'ensemble-v17'},true),undefined);
  }
});

test('neither the bird’s thoughts nor the prince’s private memory change the other seat’s media',()=>{
  const w=play('happy-prince-v1','ask tell withdraw leave city');
  const bird=new Set(), statue=new Set();
  for(const act of ['tell','forget','wonder']) {
    const pick=move(w,act);
    statue.add(image(view(pick,0)));
    assert.equal(sceneSound(view(w,1),view(pick,1),true),undefined);
    const views=['watch','hope','regret'].map(a=>view(move(pick,a),1));
    const remembered=views.map(v=>image(v));
    assert.equal(new Set(remembered).size,1);
    bird.add(remembered[0]);
    for (const v of views) assert.equal(sceneSound(view(w,1),v,true),undefined);
  }
  assert.equal(statue.size,1);
  assert.equal(bird.size,3);
});

test('public caution changes the shore without giving away either private position',()=>{
  const w=play('palace-draft-v4','stop relay swear-ask scope');
  for (const seat of [0,1]) {
    const base=image(view(w,seat));
    assert.match(base,/shore-caution/);
    const options=seat===0?['rabbit-water','rabbit-grass']:['turtle-water','turtle-sand'];
    for(const action of options) {
      const waiting=ensembleStep(w,seat,action);
      assert.notEqual(image(view(waiting,seat)),base);
      const partner=view(waiting,1-seat);
      assert.equal(image(partner),base);
      assert(!partner.shorePositions);
      assert.equal(sceneSound(view(w,1-seat),partner,true),undefined);
    }
  }
});

test('art, poses, silent movies and eleven synthesized sounds match the production files',()=>{
  const url=path=>new URL('../../'+path,import.meta.url);
  const sha=path=>createHash('sha256').update(readFileSync(url(path))).digest('hex');
  const {flow,kling,clips,stills,sounds}=JSON.parse(readFileSync(url('evidence/media/choice-sound-20261215.json'),'utf8'));
  const reached=new Set();
  for(const [id,episode,seat,steps,node] of [...gestures,...gestureStills]) {
    const world=play(episode,steps);
    assert.equal(world.node,node);
    const picture=turnIllustration(view(world,seat));
    for(const path of [picture.src,picture.small]) {
      assert(path.includes('/'+id+'-v18'));
      const key='web/dist/'+path;
      assert.equal(sha(key),stills[key].sha256);
      assert.equal(stills[key].source_sha256,(kling[id]??flow[id]).sha256);
      reached.add(key);
    }
    const shot=clips['web/dist/assets/reactions/cue-'+id+'.mp4'];
    if (!kling[id]) {
      assert(!shot);
      continue;
    }
    assert.equal(kling[id].reference.sha256,flow[id].sha256);
    assert.equal(shot.first+shot.count-1,stills['web/dist/'+picture.src].frame);
    assert.equal(shot.count,Number(shot.video.nb_frames));
    assert.equal(shot.source_sha256,kling[id].sha256);
    assert(shot.bytes<=480000 && +shot.video.duration>=2 && +shot.video.duration<=3);
    assert(shot.flags.includes('-an'));
    assert.equal(sha(shot.path),shot.sha256);
  }
  assert.deepEqual(reached,new Set(Object.keys(stills)));
  assert.equal(Object.keys(clips).length,gestures.length);
  for (const f of [...Object.values(flow),...Object.values(kling)]) {
    assert(f.prompt && f.reference_input.length && f.tool && f.model);
    if(existsSync(url(f.path))) assert.equal(sha(f.path),f.sha256);
  }
  assert.equal(sha(sounds.generator.path),sounds.generator.sha256);
  assert.equal(sceneSounds.size,11);
  assert.deepEqual(new Set([...sceneSounds].map(id=>'web/dist/assets/sounds/'+id+'.mp3')),new Set(Object.keys(sounds.results)));
  for (const item of Object.values(sounds.results)) {
    assert.equal(sha(item.path),item.sha256);
    assert(item.bytes>0 && item.bytes<32000 && item.seconds<3);
    if (existsSync(url(item.original.path))) assert.equal(sha(item.original.path),item.original.sha256);
  }
});
