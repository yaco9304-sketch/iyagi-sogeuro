import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {RoomStore} from '../server/room-store.js';
import {createClassroom,joinClassroom,classroomCommand} from '../server/classroom-store.js';
import {ensembleWorks,ensembleVersion,ensembleWritingVersion,ensembleReflectionForm} from '../dist/ensemble-content.js';
import {ensembleWorldView,validEnsembleWorld,validReflectionParts,lensScene,createEnsembleWorld,ensembleStep,ensembleChoices,ensembleNode,lastReflectionChoice,reflectionChoices,reflectionChoice} from '../dist/ensemble-engine.js';
import {ensembleTeacherProgress} from '../server/ensemble-flow.js';
import {classInsight} from '../server/class-insights.js';
import {getTeacherWriting,teacherWritingText} from '../server/class-writing-store.js';
import {ensembleSourcePages,ensembleEvidence, ensembleSourceExcerpt} from '../dist/ensemble-learning.js';
import {ensembleAuthorQuestions} from '../dist/ensemble-literary-data.js';

const roles={'palace-draft-v4':'rabbit','honggildong-v3':'gildong','happy-prince-v1':'prince-statue','everlasting-shirt-v1':'shirt-changnam','emperor-clothes-v1':'emperor-minister'};
const clean=o=>JSON.parse(JSON.stringify(o));

// Play both pairs to the end and let everyone read, so reflections are accepted.
function finished(episode,form,lens,edition=ensembleVersion,read=true){
 const store=new RoomStore(), t=createClassroom(store,{episode,role:roles[episode],groups:1,activityVersion:edition,writingVersion:ensembleWritingVersion,...(form?{reflectionForm:form}:{}),requestId:randomUUID()});
 const students=Array.from({length:4},(_,i)=>joinClassroom(store,t.snapshot.code,{group:1,nickname:`학생${i+1}`,protocol:9,requestId:randomUUID()}));
 const state=i=>store.get(students[i].snapshot.code,students[i].token,9);
 const body=(i,extra)=>{const s=state(i);return clean({type:'ensemble-action',ensembleRevision:s.current?.revision,protocol:9,activityVersion:s.activityVersion,instanceId:s.instanceId,contentDigest:s.contentDigest,version:s.version,round:s.round,beat:s.beat,configEpoch:s.configEpoch,requestId:randomUUID(),...extra});};
 const cmd=(i,b)=>store.command(students[i].snapshot.code,students[i].token,b);
 students.forEach((_,i)=>cmd(i,clean({...body(i,{type:'ready',ready:true}),ensembleRevision:undefined})));
 classroomCommand(store,t.snapshot.code,t.token,{type:'start',requestId:randomUUID()});
 for(let pair=0;pair<2;pair++)for(let n=0;state(pair*2).current.node!=='end';n++){assert(n<60);const i=pair*2+state(pair*2).current.actor,c=state(i).current;const ask=lens&&lensScene(episode,c.scene)&&!c.events.some(e=>e.actor===c.seat&&e.scene===c.scene&&e.lens);cmd(i,body(i,{action:c.choices[0].id,speech:c.choices[0].label,...(ask?{lens}:{})}));}
 if(read)for(let i=0;i<4;i++)cmd(i,body(i,{action:'read-original'}));
 const page=ensembleSourcePages(episode,edition,0)[0], block=page.blocks.findIndex(b=>b!=='……'&&!b.startsWith('‘……’은'));
 return {store,t,state,body,cmd,mark:{page:page.index,block}};
}

for(const episode of Object.keys(ensembleWorks)){
 test(`${episode}: optional reading keeps a choice-based reflection separate from a marked passage`,()=>{
  const f=finished(episode,ensembleReflectionForm,null,ensembleVersion,false);
  const current=f.state(0).current;
  const choice=lastReflectionChoice(episode,ensembleVersion,current.events,current.seat);
  const response={action:'reflect-choice',speech:'그때의 내 마음을 떠올렸다.',sourceScene:choice.scene};
  assert.throws(()=>f.cmd(0,f.body(0,{...response,sourceMark:f.mark})));
  f.cmd(0,f.body(0,response));
  assert.equal(f.state(0).current.read,false);
  assert.equal(f.state(0).current.reflection.kind,'choice');
  const record=getTeacherWriting(f.store,f.t.snapshot.code,f.t.token).records.find(r=>r.nickname==='학생1').reflections[0];
  assert.equal(record.text,response.speech);
  assert.equal(record.source,undefined);
  assert.match(teacherWritingText(f.store,f.t.snapshot.code,f.t.token).text,/내 선택을 돌아본 감상/);
  for(let i=1;i<4;i++)f.cmd(i,f.body(i,{action:'read-original'}));
  assert.equal(f.state(0).current.comparisons.length,2);
  for(const room of Object.values(f.store.rooms))for(const world of room.worlds||[])assert(validEnsembleWorld(world));
 });
 test(`${episode}: a student can return to an earlier decision and append one original passage without replacing the first answer`,()=>{
  const f = finished(episode, ensembleReflectionForm, null, ensembleVersion, false);
  const v = f.state(0).current, choices = reflectionChoices(episode, ensembleVersion, v.events, v.seat);
  const selected = choices[0], text = '그때 가장 마음에 걸린 일이었어요.';
  assert(selected);
  const send = (i, data) => f.cmd(i, f.body(i, data));
  const first = {action:'reflect-choice', choiceEvent:selected.id, reasonMode:'picked', sourceScene:selected.scene, speech:text};
  const partner = v.events.find(e => e.actor !== v.seat);
  if (partner && selected.actor === v.seat)
    assert.throws(() => send(0, {...first, choiceEvent:partner.id, sourceScene:partner.scene}));
  assert.throws(() => send(0, {...first, choiceEvent:99999}));
  assert.throws(() => send(0, {...first, reasonMode:'scored'}));
  send(0, first);
  const initial = structuredClone(f.state(0).current.reflection);
  assert.equal(initial.choiceEvent, selected.id);
  const savedRoom = () => Object.values(f.store.rooms).find(room => room.worlds?.length);
  const member = f.state(0).me;
  const progress = saved => ensembleTeacherProgress(saved).pairs.flatMap(p => p.members).find(m => m.id === member);
  assert.equal(progress(savedRoom()).basis, 'choice');
  const scene = (selected.scene + 1) % ensembleWorks[episode].scenes.length;
  const page = ensembleSourcePages(episode, ensembleVersion, scene)[0];
  const block = page.blocks.findIndex((_,i) => ensembleSourceExcerpt(episode, ensembleVersion, scene, {page:page.index, block:i}));
  const mark = {page:page.index, block};
  const update = {action:'reflect-add-source', sourceScene:scene, sourceMark:mark, speech:'원작의 그 말을 다시 읽었어요.'};
  assert.throws(() => send(1, update), /먼저/);
  assert.throws(() => send(0, {...update, sourceMark:{page:-1,block:0}}));
  assert.throws(() => send(0, {...update, speech:'가'.repeat(501)}));
  assert.equal(f.state(0).current.read, false);
  const body = f.body(0, update);
  f.cmd(0, body);
  f.cmd(0, body);
  const {addition, ...preserved} = f.state(0).current.reflection;
  assert.deepEqual(preserved, initial);
  assert.deepEqual(addition, {scene, sourceMark:mark, text:update.speech});
  assert.throws(() => send(0, update), /이미/);
  const other = JSON.stringify(f.state(2).current);
  assert(!other.includes(text) && !other.includes(update.speech));
  assert.equal(f.state(0).current.read, true);
  assert.equal(f.state(1).current.read, false);
  const room = savedRoom();
  const world = room.worlds.find(w => w.members.includes(member));
  assert.deepEqual(world.readers, [member], 'one confirmation even when delivery is retried');
  const legacy = structuredClone(room);
  legacy.worlds.find(w => w.members.includes(member)).readers = [];
  for (const saved of [room, legacy]) {
    const pair = saved.worlds.find(w => w.members.includes(member));
    assert(validEnsembleWorld(pair));
    assert(ensembleWorldView(pair, member).read);
    assert(progress(saved).read);
    assert.equal(progress(saved).basis, 'source');
    assert.deepEqual(classInsight(saved).original.map(row => row.count), [1, 1]);
  }
  assert.deepEqual(legacy.worlds.find(w => w.members.includes(member)).readers, [], 'reading an old record does not rewrite it');
  const mine = getTeacherWriting(f.store,f.t.snapshot.code,f.t.token).records.find(r=>r.nickname==='학생1');
  assert.equal(mine.revision,2);
  const excerpt = ensembleSourceExcerpt(episode, ensembleVersion, scene, mark).text;
  assert.equal(mine.reflections[0].source.text, excerpt);
  assert(mine.reflections[0].choiceLabel.includes(selected.speech || selected.label));
  assert.equal(mine.reflections[0].reasonMode,'picked');
  assert.equal(mine.reflections[0].additionText,update.speech);
  const printed = teacherWritingText(f.store,f.t.snapshot.code,f.t.token).text;
  for (const line of [text, update.speech, excerpt, '예시 문장을 고름']) assert(printed.includes(line));
  for (const room of Object.values(f.store.rooms)) for (const world of room.worlds || []) assert(validEnsembleWorld(world));
  // A submission made by the previous client stores only the scene.
  const old = f.state(1).current;
  const last = reflectionChoice(episode, ensembleVersion, old.events, old.seat, undefined);
  send(1, {action:'reflect-choice',sourceScene:last.scene,speech:'이전에 남긴 생각'});
  send(1, {action:'reflect-add-source',sourceScene:scene,sourceMark:mark});
  assert.equal(f.state(1).current.reflection.addition.text,undefined);
 });
 test(`${episode}: evidence-v1 class requires a marked line and its meaning`,()=>{
  const f=finished(episode,ensembleReflectionForm);
  assert.equal(f.state(0).current.form,'evidence-v1');
  assert.throws(()=>f.cmd(0,f.body(0,{action:'reflect',speech:'생각',sourceScene:0})),/짚고/);
  assert.throws(()=>f.cmd(0,f.body(0,{action:'reflect',speech:'생각',sourceScene:0,sourceMark:f.mark})),/짚고/);
  assert.throws(()=>f.cmd(0,f.body(0,{action:'reflect',speech:'생각',sourceScene:0,sourceMark:f.mark,meaning:'뜻',extra:{kind:'grade',text:'x'}})),/500자/);
  f.cmd(0,f.body(0,{action:'reflect',speech:' 인물에 대한 생각 ',sourceScene:0,sourceMark:f.mark,meaning:' 말에서 안 것 ',extra:{kind:'self',text:' 내 경험 '}}));
  f.cmd(1,f.body(1,{action:'reflect',speech:'둘째 생각',sourceScene:0,sourceMark:f.mark,meaning:'둘째 뜻'}));
  const mine=f.state(0).current.reflection;
  assert.deepEqual([mine.text,mine.meaning,mine.extra],['인물에 대한 생각','말에서 안 것',{kind:'self',text:'내 경험'}]);
  assert.equal(f.state(1).current.reflection.extra,undefined);
  for(const room of Object.values(f.store.rooms))for(const w of room.worlds||[])assert(validEnsembleWorld(w));
  const records=getTeacherWriting(f.store,f.t.snapshot.code,f.t.token).records, first=records.find(r=>r.nickname==='학생1').reflections[0];
  assert.equal(first.meaning,'말에서 안 것');assert.deepEqual(first.extra,{kind:'self',text:'내 경험'});
  const txt=teacherWritingText(f.store,f.t.snapshot.code,f.t.token).text;
  assert.match(txt,/이 말에서 알 수 있는 것\n말에서 안 것/);assert.match(txt,/더 생각해 보기 · 내 삶과 견주기\n내 경험/);
  assert(!txt.includes('둘째 뜻\n더 생각해 보기'));
 });
 test(`${episode}: classes opened before evidence-v1 keep the old reflection`,()=>{
  const f=finished(episode);
  assert.equal(f.state(0).current.form,undefined);
  assert.throws(()=>f.cmd(0,f.body(0,{action:'reflect',speech:'생각',sourceScene:0,meaning:'뜻'})),/요청 형식/);
  f.cmd(0,f.body(0,{action:'reflect',speech:'예전 방식의 생각',sourceScene:0}));
  assert.equal(f.state(0).current.reflection.text,'예전 방식의 생각');
  assert.match(teacherWritingText(f.store,f.t.snapshot.code,f.t.token).text,/예전 방식의 생각\n함께 읽은 원작 요약/);
 });
 test(`${episode}: author question exists`,()=>assert.match(ensembleAuthorQuestions[episode],/^작가는 왜 .+\?/));
}

test('reflection parts reject blank, oversized, or unknown extras',()=>{
 assert(validReflectionParts({}));
 assert(validReflectionParts({meaning:'뜻',extra:{kind:'author',text:'작가'}}));
 assert(!validReflectionParts({meaning:'  '}));
 assert(!validReflectionParts({meaning:'가'.repeat(501)}));
 assert(!validReflectionParts({extra:{kind:'self',text:'가'.repeat(1001)}}));
 assert(!validReflectionParts({extra:{kind:'self',text:'x',score:1}}));
 assert(!validReflectionParts({extra:['self','x']}));
});

test('reflectionForm only opens current-edition role-sharing classes',()=>{
 const store=new RoomStore();
 assert.throws(()=>createClassroom(store,{episode:'palace-draft-v4',role:'rabbit',groups:1,activityVersion:'ensemble-v2',writingVersion:ensembleWritingVersion,reflectionForm:ensembleReflectionForm,requestId:randomUUID()}),/마무리 글 판본/);
 assert.throws(()=>createClassroom(store,{episode:'palace-draft-v4',role:'rabbit',groups:1,activityVersion:ensembleVersion,writingVersion:ensembleWritingVersion,reflectionForm:'evidence-v9',requestId:randomUUID()}),/마무리 글 판본/);
});

for(const episode of Object.keys(ensembleWorks)){
 test(`${episode}: v4 lens is recorded at key scenes in evidence-v1 classes only`,()=>{
  const f=finished(episode,ensembleReflectionForm,'self','ensemble-v4');
  const lensed=f.state(0).current.events.filter(e=>e.lens);
  assert(lensed.length>=1);assert(lensed.every(e=>lensScene(episode,e.scene)&&e.lens==='self'));
  for(const room of Object.values(f.store.rooms))for(const w of room.worlds||[])assert(validEnsembleWorld(w));
  f.cmd(0,f.body(0,{action:'reflect',speech:'생각',sourceScene:0,sourceMark:f.mark,meaning:'뜻'}));
  const record=getTeacherWriting(f.store,f.t.snapshot.code,f.t.token).records.find(r=>r.nickname==='학생1');
  assert.match(record.reflections[0].lens,/내가 하고 싶어서/);
  assert.match(teacherWritingText(f.store,f.t.snapshot.code,f.t.token).text,/행동을 고른 까닭 · .+내가 하고 싶어서/);
  assert.throws(()=>finished(episode,undefined,'self','ensemble-v4'),/요청 형식/);
 });
 test(`${episode}: v4 engine rejects lens outside key scenes, unknown lens, and old editions`,()=>{
  let w=createEnsembleWorld(episode,['a','b'],'ensemble-v4');
  for(let n=0;w.node!=='end';n++){assert(n<60);const node=ensembleNode(w),c=ensembleChoices(w)[0];
   if(!lensScene(episode,node.scene))assert.throws(()=>ensembleStep(w,node.actor,c.id,undefined,w.revision,null,'both'),/까닭/);
   assert.throws(()=>ensembleStep(w,node.actor,c.id,undefined,w.revision,null,'brave'),/까닭/);
   w=ensembleStep(w,node.actor,c.id,undefined,w.revision,null,lensScene(episode,node.scene)?'character':undefined);}
  assert(validEnsembleWorld(w));
  const tampered=structuredClone(w);tampered.events.find(e=>e.lens).lens='self';
  assert(validEnsembleWorld(tampered));
  delete tampered.events.find(e=>e.lens).lens;tampered.events[0].lens='both';
  assert.equal(validEnsembleWorld(tampered),lensScene(episode,tampered.events[0].scene));
  const old=createEnsembleWorld(episode,['a','b'],'ensemble-v2'),node=ensembleNode(old);
  assert.throws(()=>ensembleStep(old,node.actor,ensembleChoices(old)[0].id,undefined,0,null,'self'),/까닭/);
 });
}

// ensemble-v5 moves the lens question from each key action to the ending.
for(const episode of Object.keys(ensembleWorks)){
 test(`${episode}: v5 asks the lens once at the ending, about the student's own action`,()=>{
  assert.throws(()=>finished(episode,ensembleReflectionForm,'self'),/까닭/);
  const f=finished(episode,ensembleReflectionForm), mine=f.state(0).current, partner=f.state(1).current;
  assert.equal(mine.edition,ensembleVersion);
  assert(mine.events.every(e=>e.lens===undefined));
  const own=mine.events.findLast(e=>e.actor===mine.seat), other=partner.events.findLast(e=>e.actor===partner.seat);
  const reflect=(i,extra)=>f.body(i,{action:'reflect',speech:'생각',sourceScene:0,sourceMark:f.mark,meaning:'뜻',...extra});
  assert.throws(()=>f.cmd(0,reflect(0,{lens:'brave',lensEvent:own.id})),/까닭/);
  if(other)assert.throws(()=>f.cmd(0,reflect(0,{lens:'self',lensEvent:other.id})),/까닭/);
  assert.throws(()=>f.cmd(0,reflect(0,{lens:'self'})),/까닭/);
  f.cmd(0,reflect(0,{lens:'self',lensEvent:own.id}));
  assert.deepEqual([f.state(0).current.reflection.lens,f.state(0).current.reflection.lensEvent],['self',own.id]);
  for(const room of Object.values(f.store.rooms))for(const w of room.worlds||[])assert(validEnsembleWorld(w));
  const tampered=structuredClone(Object.values(f.store.rooms).flatMap(room=>room.worlds||[])[0]);
  tampered.reflections[tampered.members[0]].lensEvent=9999;
  assert.equal(validEnsembleWorld(tampered),false);
  const record=getTeacherWriting(f.store,f.t.snapshot.code,f.t.token).records.find(r=>r.nickname==='학생1');
  assert.match(record.reflections[0].lens,/내가 하고 싶어서/);
  assert.match(teacherWritingText(f.store,f.t.snapshot.code,f.t.token).text,/행동을 고른 까닭 · .+내가 하고 싶어서/);
 });
}

test('a later original excerpt may quote the Dragon King, while the surrounding summary stays part of the reader',()=>{
 const ep='palace-draft-v4', scene=1, mark={page:7,block:0};
 assert(ensembleEvidence(ep,ensembleVersion,scene,mark));
 assert.equal(ensembleSourceExcerpt(ep,ensembleVersion,scene,mark),null);
 assert.match(ensembleSourceExcerpt(ep,ensembleVersion,scene,{page:7,block:1}).text,/은인이로다/);
 assert.equal(ensembleSourceExcerpt(ep,ensembleVersion,scene,{page:7,block:2}),null);
});
