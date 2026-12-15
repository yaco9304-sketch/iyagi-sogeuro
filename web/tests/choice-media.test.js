import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { ensembleWorks, ensembleWork } from '../dist/ensemble-content.js';
import { createEnsembleWorld, ensembleNode, ensembleStep, ensembleWorldView, ensembleChoices, ownDecisions } from '../dist/ensemble-engine.js';
import { turnIllustration } from '../dist/ensemble-turn-art.js';
import { choiceClip } from '../dist/choice-clips.js';
import { characterThreads, characterPortrait } from '../dist/character-portrait.js';
import { ensembleStateKey } from './ensemble-state-key.js';
import { settledReactions } from './fixtures/settled-reactions.js';

const [rabbit, family, prince, school, clothes] = ['palace-draft-v4','honggildong-v3','happy-prince-v1','everlasting-shirt-v1','emperor-clothes-v1'];
const initial=(episode,edition)=>createEnsembleWorld(episode,['a','b'],edition);
const advance=(w,a)=>ensembleStep(w,ensembleNode(w).actor,a);
const play=(id,actions,edition)=>actions.split(' ').reduce(advance,initial(id,edition));
const view=(w,s)=>ensembleWorldView(w,w.members[s]);
const src=(w,s=0)=>turnIllustration(view(w,s)).src;
const record=path=>JSON.parse(readFileSync(new URL('../../evidence/media/'+path,import.meta.url),'utf8'));
const sha=path=>createHash('sha256').update(readFileSync(new URL('../../'+path,import.meta.url))).digest('hex');

// The source archive stays outside the web bundle and is available on the production workstation.
function checkSource(entry) {
 assert.match(entry.source_sha256,/^[a-f0-9]{64}$/);
 if (!entry.original.startsWith('output/') || existsSync(new URL('../../'+entry.original,import.meta.url)))
  assert.equal(sha(entry.original),entry.source_sha256);
}

test('art shows a confirmed gesture, with no knowledge of another role’s private observation',()=>{
 const court=play(rabbit,'liver quote escort delay');
 assert.match(src(advance(court,'swear-demand')),/turtle-turns/);
 assert.match(src(advance(court,'swear-ask')),/turtle-hears/);
 assert.match(src(advance(court,'go-with')),/turtle-throne/);
 assert.doesNotMatch(src(play(rabbit,'liver quote escort delay swear-ask','ensemble-v16')),/-v17/);
 const shore=play(rabbit,'liver quote escort mission ask-safety scope rabbit-grass turtle-sand whisper heard-quiet');
 assert.doesNotMatch(src(shore),/separation/);
 assert.notEqual(src(advance(shore,'look')),src(advance(shore,'run')));
 assert.match(src(play(family,'ask'),1),/gildong-asks/);
 assert.match(src(play(family,'hurt'),1),/gildong-hurt/);
 assert.match(src(play(family,'wish listen')),/father-pauses/);
 const quiet=play(family,'wish comfort reason keep-word');
 assert.doesNotMatch(src(quiet),/wick/);
 assert.match(src(advance(quiet,'wait')),/wick/);
 assert.doesNotMatch(src(advance(quiet,'ask')),/wick/);
 assert.match(src(quiet),/gildong-seated/);
 assert.match(src(play(family,'wish rule reason relay-father')),/mother-cloth/);
 const home=play(family,'wish comfort reason threat stay ask-shelter offer stay expel stay-again allow mother value');
 assert.match(src(home),/family-night/);
 assert.doesNotMatch(src(home,1),/family-night/);
 const room=play(prince,'request accept deliver');
 assert.equal(src(advance(room,'thimble')),src(advance(room,'sill')));
 assert.match(src(advance(room,'sill'),1),/ruby-palm/);
 assert.doesNotMatch(src(advance(room,'thimble'),1),/ruby-palm/);
 const invited=play(school,'ask shoes tell listen invite-line');
 for (const seat of [0,1]) {
  assert.doesNotMatch(src(invited,seat),/welcome/);
  assert.match(src(advance(invited,'pass'),seat),/welcome/);
  assert.doesNotMatch(src(advance(invited,'between'),seat),/welcome/);
 }
 const parade=play(clothes,'ask truth inspect praise');
 const earlier=play(clothes,'ask truth inspect praise','ensemble-v17');
 assert.match(src(advance(earlier,'to-king'),1),/march-minister-v17/);
 assert.match(src(advance(parade,'to-king'),1),/minister-news-v18/);
 assert.doesNotMatch(src(advance(parade,'to-crowd'),1),/march-minister|minister-news/);
});

test('every new asset has its source record and matches its hash; films are short, silent H.264 derivatives',()=>{
 const {records}=record('choice-scenes-20261214.json');
 for (const r of Object.values(records)) {
  assert(r.prompt.length>60 && r.references.length);
  assert.equal(Object.keys(r.derivatives).length,r.selected?2:0);
  for (const [path,d] of Object.entries(r.derivatives)) assert.equal(sha(path),d.sha256);
 }
 for(const [path,frame] of Object.entries({...record('choice-frames-20261214.json'), ...record('choice-family-20261214.json')})){
  assert.equal(sha(path),frame.sha256);
  checkSource(frame);
 }
 const clips=record('choice-clips-20261214.json');
 for (const [path,c] of Object.entries(clips)) {
  assert.equal(sha(path),c.sha256);
  checkSource(c);
  assert(c.flags.includes('-an') && c.flags.includes('+faststart') && c.bytes<550000 && c.video.duration>=2 && c.video.duration<=3);
  assert.equal(c.video.codec_name,'h264');
 }
});

test('a visible gesture is triggered once only by a committed action on a matching edition and seat',()=>{
 const start=play(prince,'request');
 const before=view(start,1), after=view(advance(start,'accept'),1);
 assert.equal(choiceClip(before,after,true).id,'accept');
 assert.equal(choiceClip(after,after,true),null);
 assert.equal(choiceClip(after,before,true),null);
 for (const changes of [{edition:'ensemble-v16'},{seat:0},{episode:rabbit},{revision:0},{world:4},{node:'end'},{events:[]},{events:[{...after.events.at(-1),private:true}]}])
  assert.equal(choiceClip(before,{...after,...changes},false),null);
 assert.equal(choiceClip(view(initial(prince),1),after,false),null);
 const priv=play(prince,'request accept deliver');
 for(const seat of [0,1])assert.equal(choiceClip(view(priv,seat),view(advance(priv,'sill'),seat),false),null);
});

test('the turtle’s three answers have distinct gestures and the match girl is visible only to the swallow',()=>{
 const gate=play(rabbit,'liver quote escort mission ask-safety');
 for(const action of ['scope','mission','hold']) {
  const next=advance(gate,action);
  for (const seat of [0,1]) assert.equal(choiceClip(view(gate,seat),view(next,seat),false)?.id,action);
 }
 const last=play(prince,'request accept deliver fan report stay request-tell deliver detail heard stay request');
 const after=advance(last,'deliver');
 assert.equal(choiceClip(view(last,1),view(after,1),false)?.id,'match');
 assert.equal(choiceClip(view(last,0),view(after,0),false),null);
 const leaving=play(family,'wish rule reason threat stay tell safe-tell thanks');
 assert.match(src(leaving),/gildong-gate/);
 assert.doesNotMatch(src(leaving,1),/gildong-gate/);
});

test('all clips and all selected pictures have an actual reachable action in one of the five works',()=>{
 const images=new Set(), clips=new Set();
 for(const id of Object.keys(ensembleWorks)) for(const edition of ['ensemble-v17','ensemble-v18']){
  const seen=new Set(), key=ensembleStateKey(ensembleWork(id,edition));
  function walk(w) {
   if(w.node==='end'||seen.has(key(w)))return;
   seen.add(key(w));
   for(const c of ensembleChoices(w)) {
    const next=advance(w,c.id);
    for(const s of [0,1]){
     images.add('web/dist/'+src(next,s));
     const clip=choiceClip(view(w,s),view(next,s),false);
     if(clip)clips.add('web/dist/'+clip.src);
    }
    walk(next);
   }
  }
  walk(initial(id,edition));
 }
 for(const r of Object.values(record('choice-scenes-20261214.json').records)) if(r.selected)
  assert(Object.keys(r.derivatives).some(path=>images.has(path)),r.original);
 for(const path of Object.keys({...record('choice-frames-20261214.json'), ...record('choice-family-20261214.json')}))
  if(!path.endsWith('-640.webp')) assert(images.has(path),path);
 assert.deepEqual([...clips].sort(),Object.keys({...record('choice-clips-20261214.json'),...record('choice-echoes-20261214.json'),
  ...record('reaction-refresh-20261215.json').clips, ...record('choice-sound-20261215.json').clips}).sort());
});

test('questions refer to two possible decisions of one role, never an invented action or the partner’s private text',()=>{
 for(const [id,roles] of Object.entries(characterThreads)){
  const book=ensembleWorks[id],key=ensembleStateKey(book);
  for(const [role,threads] of Object.entries(roles))for(const [tags,question] of threads) {
   const keys=tags.split(' '),seen=new Set();
   for(const tag of keys){
    const [node,act]=tag.split('/'),n=book.nodes[node];
    assert(n?.choices.some(c=>c.id===act),tag);
    assert.equal(book.scenes[n.scene].roles[n.actor],role);
   }
   const witness=(w,got)=>{
    const sig=key(w)+'/'+got;
    if(got>=2)return true;
    if(seen.has(sig)||w.node==='end')return false;
    seen.add(sig);
    return ensembleChoices(w).some(c=>witness(advance(w,c.id),got+Number(keys.includes(w.node+'/'+c.id))));
   };
   assert(witness(initial(id),0),question);
  }
  let w=initial(id);
  while(w.node!=='end') w=advance(w,ensembleChoices(w)[0].id);
  for(const seat of [0,1]){
   const v=view(w,seat), mine=ownDecisions(id,v.edition,v.events,seat);
   const p=characterPortrait(v,mine);
   assert(p,id);
   assert(p.question.endsWith('?'));
   assert(p.evidence.every(e=>mine.includes(e)&&e.actor===seat&&e.role===p.role));
   assert(p.evidence[0].id<p.evidence[1].id);
   assert.equal(characterPortrait(v,mine.slice(0,1)),null);
   assert.equal(characterPortrait({...v,edition:'ensemble-v16'},mine),null);
  }
 }
});

test('v18 uses the completed gesture, in its own place, without revealing it to other roles',()=>{
 const cases=[
  [rabbit,1,'liver separate-evidence claim','both','report'],
  [rabbit,1,'liver separate-evidence claim','quote','king'],
  [rabbit,0,'stop relay swear-demand mission rabbit-water turtle-sand','hear','listen-still'],
  [family,0,'wish rule','reason','speak'],
  [family,0,'wish rule reason wish stay tell safe-tell','worry','gate'],
  [prince,1,'request accept deliver fan report stay request-tell object ask','deliver','writer'],
  [school,1,'','greet','greet'],
  [clothes,1,'separate-notes both compare inspect','check','inspect']
 ];
 for (const [id,seat,path,act,cue] of cases){
  for(const edition of ['ensemble-v17','ensemble-v18']){
   const w=path?play(id,path,edition):initial(id,edition);
   const after=advance(w,act), before=view(w,seat);
   const move=choiceClip(before,view(after,seat),true);
   if(edition==='ensemble-v17'){
    assert.equal(move?.id,id===prince?'roof':undefined);
    continue;
   }
   assert.equal(move?.id,cue,id+'/'+act);
   if(id===prince || cue==='gate'||cue==='speak')assert.equal(choiceClip(view(w,1-seat),view(after,1-seat),false),null);
   assert.equal(choiceClip({...before,seat:1-seat},view(after,seat),false),null);
   assert.equal(choiceClip(before,{...view(after,seat),events:before.events},false),null);
  }
 }
});
test('the added clips match their sources and the recorded exports',()=>{
 const catalogue=record('overrides.json'), clips=record('choice-echoes-20261214.json');
 assert.equal(Object.keys(clips).length,8);
 for(const [path,clip] of Object.entries(clips)){
  checkSource(clip);
  assert.equal(sha(path),clip.sha256);
  assert.equal(catalogue[path].source_sha256,clip.source_sha256);
  assert(catalogue[path].prompt && catalogue[path].reference_input);
  assert(clip.flags.includes('-an') && clip.flags.includes('+faststart'));
  assert(clip.bytes<550000 && clip.video.duration>=2 && clip.video.duration<=3);
  assert.equal(clip.video.codec_name,'h264');
 }
});

test('a later gesture has a visible subject, only after the response that permits it',()=>{
 const report=play(rabbit,'liver separate-evidence claim');
 assert.match(src(advance(advance(report,'both'),'escort'),1),/threshold/);
 assert.doesNotMatch(src(advance(advance(report,'quote'),'escort'),1),/threshold/);
 const farewell=play(family,'wish rule reason wish stay');
 assert.match(src(advance(advance(farewell,'regret'),'heart')),/annex/);
 assert.doesNotMatch(src(advance(advance(farewell,'ask'),'heart')),/annex/);
 const visit=play(prince,'request accept deliver fan');
 assert.match(src(advance(visit,'report'),1),/prince-distant-window/);
 assert.doesNotMatch(src(advance(visit,'brief'),1),/prince-distant-window/);
 const teacher=play(school,'greet fire private');
 assert.match(src(advance(advance(teacher,'question'),'invite-line'),1),/shirt-friend/);
 assert.doesNotMatch(src(advance(advance(teacher,'listen'),'invite-line'),1),/shirt-friend/);
 const parade=play(clothes,'separate-notes both compare inspect praise to-crowd follow');
 const asked=advance(parade,'ask');
 assert.doesNotMatch(src(asked,1),/march-minister/);
 assert.match(src(advance(asked,'correct'),1),/march-minister/);
 assert.doesNotMatch(src(advance(asked,'continue'),1),/march-minister/);
 assert.doesNotMatch(src(advance(advance(parade,'continue'),'correct'),1),/march-minister/);
});

test('the five readers see the final pose for their own route, before and after a reload',()=>{
 const {clips,stills} = record('reaction-refresh-20261215.json');
 const reached = new Set();
 for (const [name,id,seat,steps,node,cue] of settledReactions) {
  const path=steps.split(' '), action=path.pop();
  const w=path.reduce(advance,initial(id,'ensemble-v18')), next=advance(w,action);
  const before=view(w,seat), after=view(next,seat);
  assert.equal(after.node,node);
  const still=turnIllustration(after,turnIllustration(before).src);
  assert.equal(still.src,'assets/scenes/'+name+'-v18.webp');
  assert.equal(turnIllustration(after,'',still.src).src,still.src);
  const film=choiceClip(before,after,false);
  assert.equal(film?.id,cue,name);
  assert.equal(choiceClip(after,after,true),null);
  assert.doesNotMatch(src(play(id,steps,'ensemble-v17'),seat),/-v18/);
  for(const url of [still.src,still.small]) {
   const file='web/dist/'+url;
   assert(stills[file],file);
   assert.equal(stills[file].width,url===still.src?still.width:640);
   if(url===still.src) assert.equal(stills[file].height,still.height);
   reached.add(file);
  }
  if (!film) continue;
  assert.deepEqual(film.frame,still);
  assert.equal(choiceClip(before,{...after,events:after.events.slice(0,-1)},true),null);
  const clip=clips['web/dist/'+film.src], pose=stills['web/dist/'+still.src];
  assert.equal(clip.original,pose.original);
  assert.equal(clip.first+clip.count-1,pose.frame);
  assert.equal(clip.description,film.description);
  assert.equal(clip.video.codec_name,'h264');
  assert(clip.flags.includes('-an') && clip.flags.includes('+faststart') && clip.bytes<=480000);
  assert(+clip.video.duration>=2 && +clip.video.duration<=3);
  reached.add('web/dist/'+film.src);
 }
 assert.deepEqual([...reached].sort(),Object.keys({...clips,...stills}).sort());
 for(const [file,media] of Object.entries({...clips,...stills})) {
  checkSource(media);
  assert.equal(sha(file),media.sha256);
 }
});

test('every exported plate and clip links to selected service output and the recorded reference inputs',()=>{
 const {flow,kling,clips,stills}=record('reaction-refresh-20261215.json');
 const exports=Object.values({...clips,...stills});
 const used=new Set(exports.map(e=>e.original));
 for(const job of Object.values(kling)) if(job.selected)used.add(job.reference.path);
 const index=new Map([...Object.values(flow),...Object.values(kling)].map(j=>[j.path,j]));
 const verify=asset=>checkSource({original:asset.path,source_sha256:asset.sha256});
 for(const job of index.values()){
  assert.equal(job.selected,used.has(job.path),job.path);
  verify(job);
  assert(job.prompt.length>60 && job.model && job.usage);
  const refs=job.references ?? [job.firstFrame];
  assert(refs.length>0);
  assert.deepEqual(job.reference_input,refs.map(r=>r.path));
  refs.forEach(verify);
  if(job.reference)verify(job.reference);
 }
 for(const file of exports){
  const source=index.get(file.original);
  assert(source?.selected,file.original);
  assert.equal(file.source_sha256,source.sha256);
 }
});

test('no preview of a private choice, of a decision to pass on a message or of an unseen home',()=>{
 const memory=play(prince,'request question explain decline bird tell hope');
 const bird=advance(memory,'companions'), river=advance(memory,'landmark');
 for(const w of [bird,river]){
  for(const seat of [0,1]) assert.equal(choiceClip(view(memory,seat),view(w,seat),false),null);
  assert.doesNotMatch(src(advance(advance(w,'tell'),'hear-journey'),0),/reed-(companions|landmark)/);
 }
 assert.equal(src(bird,0),src(river,0));
 assert.notEqual(src(bird,1),src(river,1));
 const asking=play(school,'ask shoes tell listen invite-line');
 for(const s of [0,1]){
  assert.doesNotMatch(src(asking,s),/welcome/);
  assert.equal(choiceClip(view(asking,s),view(advance(asking,'between'),s),false),null);
  assert.equal(choiceClip(view(asking,s),view(advance(asking,'pass'),s),false).id,'make-room');
 }
 const heard=play(school,'quiet shoes shoes tell question mother ask-tell');
 assert.doesNotMatch(src(heard,1),/shirt-gift/);
 const father=play(family,'wish rule reason threat stay tell safe-tell thanks temple watch');
 assert.doesNotMatch(src(father,0),/father-dusk/);
 const quiet=play(family,'wish rule reason keep-word');
 assert.equal(choiceClip(view(quiet,0),view(advance(quiet,'ask'),0),false),null);
 assert.equal(choiceClip(view(quiet,1),view(advance(quiet,'wait'),1),false),null);
});

test('a shared shore is revealed only after both positions arrive in either order',()=>{
 const start=play(rabbit,'stop relay swear-ask scope');
 const plates = new Set();
 for(const r of ['rabbit-water','rabbit-grass']) for(const t of ['turtle-water','turtle-sand']){
  const actions=[r,t];
  const results=[0,1].map(first=>{
   const one=ensembleStep(start,first,actions[first]);
   for(const seat of [0,1]){
    assert.equal(view(one,seat).shorePositions,undefined);
    assert.doesNotMatch(src(one,seat),/shore-footprints-v18|shore-foam-v18/);
   }
   const other=1-first;
   assert(!view(one,other).events.some(e=>e.action===actions[first]));
   const both=ensembleStep(one,other,actions[other]);
   assert.deepEqual(view(both,0).shorePositions,view(both,1).shorePositions);
   assert.equal(src(both,0),src(both,1));
   const expected=r==='rabbit-grass' ? (t==='turtle-water'?'rabbit-grass-v17':'tokki-shore-reply')
    : (t==='turtle-water'?'shore-foam-v18':'shore-footprints-v18');
   assert(src(both).endsWith('/'+expected+'.webp'));
   return src(both);
  });
  assert.equal(results[0],results[1]);
  plates.add(results[0]);
 }
 assert.equal(plates.size,4);
});

test('the morning farewell requires a night at home, and only a signed notice bears the name',()=>{
 const home=play(family,'hurt comfort reason wish stay ask-shelter offer stay');
 for(const decision of ['hide','expel'])for(const reason of ['leave-status','leave-deaths']) {
  const left=advance(advance(home,decision),reason);
  assert.match(src(left,1),decision==='hide'?/son-distance-v18/:/dawn-son/);
  assert.match(src(advance(left,'safe-tell'),0),reason==='leave-deaths'?/father-sorrow-v18/:/dawn-father/);
 }
 const night=play(family,'wish rule reason threat why limit space uncertain');
 assert.match(src(night),/gildong-annex/);
 assert.doesNotMatch(src(advance(night,'tell'),1),/dawn-son|son-distance/);
 assert.doesNotMatch(src(advance(advance(night,'tell'),'safe-tell')),/dawn-father|father-sorrow/);
 const gate=play(family,'wish rule reason wish stay tell safe-tell thanks temple granary share');
 assert.doesNotMatch(src(gate),/gate-notice|gate-bare/);
 for(const act of ['wait','letter','report']){
  const heard=advance(advance(gate,'post'),act);
  assert.match(src(heard),/gate-notice/);
  assert.doesNotMatch(src(heard,1),/gate-notice|gate-bare/);
 }
 assert.match(src(advance(advance(gate,'nameless'),'wait')),/gate-bare/);
});

test('the father’s question, permission to call out and the exercise proposal have separate pictures',()=>{
 const path=settledReactions.find(row=>row[0]==='brother-reply')[3].split(' ').slice(0,-1);
 const home=path.reduce(advance,initial(family,'ensemble-v18'));
 assert.match(src(advance(home,'allow')),/brother-reply/);
 assert.doesNotMatch(src(advance(home,'allow'),1),/brother-reply/);
 for(const seat of [0,1]){
  assert.doesNotMatch(src(advance(home,'watch'),seat),/brother-reply|father-study/);
  assert.match(src(advance(home,'talk'),seat),/father-study/);
 }
 const step=play(school,'ask show-movement');
 assert.match(src(step,1),/shirt-step/);
 const offer=advance(step,'join');
 assert.match(src(advance(offer,'propose'),1),/jacket-offer/);
 for (const action of ['tell','ask','private']) assert.doesNotMatch(src(advance(offer,action),1),/jacket-offer/);
});

test('the minister’s private observation changes the approach to the king only for the minister',()=>{
 const look=play(clothes,'look'), ask=play(clothes,'ask');
 const notes=play(clothes,'separate-notes'), both=advance(notes,'both'), empty=advance(notes,'empty');
 for(const w of [ask,both]) {
  assert.match(src(w),/royal-return/);
  assert.doesNotMatch(src(w,1),/royal-return/);
  assert.equal(view(w,1).events.length,0);
 }
 for(const w of [look,empty]) assert.doesNotMatch(src(w),/royal-return/);
 assert.equal(src(look,1),src(ask,1));
 assert.equal(src(both,1),src(empty,1));
});

test('only the swallow can picture the girl running, when describing her reaction',()=>{
 const path=settledReactions.find(row=>row[0]==='match-lane')[3].split(' ').slice(0,-1);
 const looking=path.reduce(advance,initial(prince,'ensemble-v18'));
 for (const from of [looking,advance(looking,'wait')]) {
  const detailed=advance(from,'detail'), brief=advance(from,'brief');
  assert.doesNotMatch(src(from,1),/match-lane/);
  assert.match(src(detailed,1),/match-lane/);
  assert.doesNotMatch(src(detailed,0),/match-lane/);
  assert.doesNotMatch(src(brief,1),/match-lane/);
  for(const reply of ['urge-leave','grateful']){
   const result=advance(detailed,reply);
   assert.doesNotMatch(src(result,0),/match-lane/);
   assert.doesNotMatch(src(advance(brief,reply),1),/match-lane/);
   assert.match(turnIllustration(view(result,1),src(from,1)).src,/match-lane/);
   assert.match(turnIllustration(view(result,1),src(detailed,1)).src,/last-jewel/);
   const afterGap={...view(result,1),events:[view(result,1).events.at(-1)]};
   assert.doesNotMatch(turnIllustration(afterGap).src,/match-lane/);
  }
 }
});

test('the ruby and the last gold leaf change places only in the swallow’s visible scenes',()=>{
 const house=play(prince,'request accept deliver');
 for(const route of [house,advance(house,'thimble')]){
  const fan=advance(route,'fan'), watch=advance(route,'watch');
  assert.match(src(fan,1),/ruby-breeze/);
  assert.doesNotMatch(src(watch,1),/ruby-breeze/);
  assert.equal(src(fan,0),src(watch,0));
  assert.doesNotMatch(src(fan,0),/ruby-breeze/);
 }
 const gold=play(prince,settledReactions.find(row=>row[0]==='gold-return')[3]);
 assert.match(src(gold,1),/gold-return/);
 assert.doesNotMatch(src(gold,0),/gold-return/);
});
