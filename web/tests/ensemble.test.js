import {readFileSync} from 'node:fs';
import {ensembleDigest} from '../server/ensemble-flow.js';
import {ensembleReadings} from '../dist/ensemble-readings.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {RoomStore} from '../server/room-store.js';
import {createClassroom,joinClassroom,classroomCommand} from '../server/classroom-store.js';
import {ensembleWorks,ensembleVersion,ensembleWritingVersion,ensembleWork,ensembleReflectionForm} from '../dist/ensemble-content.js';
import {ensembleChoices,createEnsembleWorld,ensembleStep,ensembleNode,validEnsembleWorld,ensembleWorldView} from '../dist/ensemble-engine.js';
import {getTeacherWriting,deleteTeacherWriting,teacherWritingText} from '../server/class-writing-store.js';
import {ensembleStateKey} from './ensemble-state-key.js';
import {ensembleLearning,ensembleEvidence} from '../dist/ensemble-learning.js';
const roles={'palace-draft-v4':'rabbit','honggildong-v3':'gildong','happy-prince-v1':'prince-statue','everlasting-shirt-v1':'shirt-changnam','emperor-clothes-v1':'emperor-minister'};
function fixture(episode,edition=ensembleVersion,reflectionForm){
 const store=new RoomStore(), t=createClassroom(store,{episode,role:roles[episode],groups:1,activityVersion:edition,writingVersion:ensembleWritingVersion,...(reflectionForm?{reflectionForm}:{}),requestId:randomUUID()});
 const students=Array.from({length:4},(_,i)=>joinClassroom(store,t.snapshot.code,{group:1,nickname:`학생${i+1}`,protocol:9,requestId:randomUUID()}));
 const state=i=>store.get(students[i].snapshot.code,students[i].token,9);
 const body=(i,action,extra={})=>{const s=state(i);return {type:'ensemble-action',action,ensembleRevision:s.current?.revision,protocol:9,activityVersion:s.activityVersion,instanceId:s.instanceId,contentDigest:s.contentDigest,version:s.version,round:s.round,beat:s.beat,configEpoch:s.configEpoch,requestId:randomUUID(),...extra};};
 const cmd=(i,b)=>store.command(students[i].snapshot.code,students[i].token,clean(b));
 students.forEach((_,i)=>cmd(i,body(i,undefined,{type:'ready',ready:true,action:undefined,ensembleRevision:undefined})));
 classroomCommand(store,t.snapshot.code,t.token,{type:'start',requestId:randomUUID()});
 return {store,t,students,state,body,cmd};
}
// Fields with undefined still count in direct store calls; use an HTTP-shaped request.
function clean(o){return JSON.parse(JSON.stringify(o));}
// Recorded v18 digests from the first five-book replay. Presentation edits
// must not cause RoomStore to reject an existing classroom.
const v18Digests = {
  'palace-draft-v4':'9821aab8c618d426d9b16d4232914bd7c2385346ec6d0234223b0d85cbe96b8f',
  'honggildong-v3':'244d435711921d62b07e419608ec5bb7ab043189c2b792db4cadd447de7acdfe',
  'happy-prince-v1':'a5ec52a2cc0de880d05e53b7f2e4422aa65eaefbadbbf88e3d92a7f83d078026',
  'everlasting-shirt-v1':'22817770fbc5c21d0d449002e96acfc478c92d8283637c152085053d289c96c4',
  'emperor-clothes-v1':'bffb0aa1f2d7355b86fda61fca4c37e27b0ffefbbb04757d581c2b17c3fe6a20'
 };
for (const [episode,digest] of Object.entries(v18Digests)) test(episode+' v18 restores both pairs with the original room digest',()=>{
 const f=fixture(episode,'ensemble-v18');
 assert.equal(f.state(0).contentDigest,digest);
 const actions=episode==='honggildong-v3' ? ['wish','rule','leave'] : [null];
 for (const action of actions) {
  const i=f.state(0).current.actor;
  f.cmd(i,f.body(i,action ?? f.state(i).current.choices[0].id));
 }
 const snapshot=clean({version:3,rooms:f.store.rooms,classrooms:f.store.classrooms});
 const restored=new RoomStore({snapshot,pauseOnRestore:false});
 f.students.forEach(({snapshot:{code},token},i)=>{
  const state=restored.get(code,token,9);
  assert.equal(state.contentDigest,digest);
  assert(!state.contentChanged);
  assert.deepEqual(state.current,f.state(i).current);
 });
});

for(const episode of Object.keys(ensembleWorks))test(`${episode}: four students share two isolated worlds; reading, private reflection, export, deletion`,()=>{
 const f=fixture(episode);
 assert.equal(f.state(0).current.world,1);assert.equal(f.state(2).current.world,2);
 for(let pair=0;pair<2;pair++){
  let steps=0;
  while(f.state(pair*2).current.node!=='end'){
   assert(++steps<60);const turn=f.state(pair*2).current.actor, i=pair*2+turn, s=f.state(i);
   const first=s.current.choices[0];assert(first);
   const b=f.body(i,first.id,{speech:steps===1?'우리 쌍만 읽을 말':first.label});
   const oldRevision=s.current.revision;
   f.cmd(i,b);f.cmd(i,b);assert.equal(f.state(i).current.revision,oldRevision+1);
   if(pair===0)assert.equal(f.state(2).current.revision,0);
  }
 }
 for(let i=0;i<4;i++)f.cmd(i,f.body(i,'read-original'));
 assert.equal(f.state(0).current.comparisons.length,2);
 assert(!JSON.stringify(f.state(2).current.comparisons).includes('우리 쌍만 읽을 말'));
 f.cmd(0,f.body(0,'reflect',{speech:'원작의 말을 근거로 한 내 생각',sourceScene:0}));
 assert(!JSON.stringify(f.state(1)).includes('원작의 말을 근거로 한 내 생각'));
 const writing=getTeacherWriting(f.store,f.t.snapshot.code,f.t.token);assert(writing.records.some(r=>r.reflections.some(v=>v.text.includes('내 생각'))));
 assert(teacherWritingText(f.store,f.t.snapshot.code,f.t.token).text.includes('원작의 말을 근거로 한 내 생각'));
 const restored=new RoomStore({snapshot:{version:3,rooms:f.store.rooms,classrooms:f.store.classrooms},pauseOnRestore:false});
 assert.equal(restored.get(f.students[0].snapshot.code,f.students[0].token,9).current.reflection.text,'원작의 말을 근거로 한 내 생각');
 classroomCommand(f.store,f.t.snapshot.code,f.t.token,{type:'close',requestId:randomUUID()});
 deleteTeacherWriting(f.store,f.t.snapshot.code,f.t.token,{requestId:randomUUID()});
 assert.equal(getTeacherWriting(f.store,f.t.snapshot.code,f.t.token).records.length,0);
 assert(!JSON.stringify(f.store.rooms).includes('우리 쌍만 읽을 말'));assert(!teacherWritingText(f.store,f.t.snapshot.code,f.t.token).text.includes('내 생각'));
});
test('a new Gildong classroom follows a protected night to the last scene and compares it with leaving for the stone gate',()=>{
 const f=fixture('honggildong-v3');
 const paths=[
  ['hurt','comfort','reason','wish','where','ask-shelter','offer','stay','hide','stay-again','allow','mother','value'],
  ['wish','rule','reason','wish','where','tell','safe-tell','thanks','refuse','watch','wait','rest'],
 ];
 for(const [pair,actions] of paths.entries()){
  for(const action of actions){
   const student=2*pair+f.state(2*pair).current.actor;
   const choice=f.state(student).current.choices.find(item=>item.id===action);
   assert(choice,action);
   f.cmd(student,f.body(student,action,{speech:choice.label}));
  }
 }
 assert.equal(f.state(0).current.ending.id,'home-mother');
 assert.equal(f.state(0).current.title,'집 안에서 맞은 날들');
 assert(f.state(0).current.events.some(event=>event.node==='morning'));
 assert(f.state(0).current.events.every(event=>event.node!=='den'));
 assert.equal(f.state(2).current.ending.id,'hidden');
 assert(f.state(2).current.events.some(event=>event.node==='den'));
 for(let i=0;i<4;i++)f.cmd(i,f.body(i,'read-original'));
 assert.deepEqual(f.state(0).current.comparisons.map(group=>group.ending.id),['home-mother','hidden']);
});

test('Prince refusal does not deliver ruby; out-of-turn actions and stale revisions cannot act for partner',()=>{
 const f=fixture('happy-prince-v1','ensemble-v2');
 assert.throws(()=>f.cmd(1,f.body(1,'request')));
 f.cmd(0,f.body(0,'request'));
 const old=f.body(1,'accept');f.cmd(1,f.body(1,'decline'));
 assert.throws(()=>f.cmd(1,old));
 const w=f.store.room(f.students[0].snapshot.code).worlds[0];assert.equal(w.facts.rubyDelivered,undefined);assert.equal(w.node,'end');
});
test('the current prince activity accepts an individual submission without opening the pair comparison',()=>{
 for(const edition of ['ensemble-v4','ensemble-v5']){
  const f=fixture('happy-prince-v1',edition,ensembleReflectionForm);
  f.cmd(0,f.body(0,'withdraw'));
  f.cmd(1,f.body(1,'rest'));
  const {scene:sourceScene,pages}=ensembleLearning(f.state(0).current);
  const text='루비가 남았고 제비가 잠시 쉬었다.';
  const submit={speech:text,meaning:'왕자는 제비에게 심부름을 부탁했다.',sourceScene,sourceMark:{page:pages[0].index,block:0}};
  assert.throws(()=>f.cmd(0,f.body(0,'reflect',submit)));
  f.cmd(0,f.body(0,'read-original'));
  if(edition==='ensemble-v4'){
   assert.throws(()=>f.cmd(0,f.body(0,'reflect',submit)),/모두 원작/);
   continue;
  }
  const request=f.body(0,'reflect',submit);
  f.cmd(0,request);f.cmd(0,request);
  assert.equal(f.state(0).current.reflection.text,text);
  assert.equal(f.state(0).current.comparisons,null);
  for(const i of [1,2,3]){
   assert.equal(f.state(i).current.read,false);
   assert.equal(f.state(i).current.reflection,null);
   assert(!JSON.stringify(f.state(i)).includes(text));
  }
  const record=getTeacherWriting(f.store,f.t.snapshot.code,f.t.token).records.find(record=>record.participant===f.state(0).me);
  assert.equal(record.reflections[0].text,text);
  assert(record.exchanges.some(e=>e.id==='event-'+f.state(0).current.events[0].id));
  const restored=new RoomStore({snapshot:{version:3,rooms:f.store.rooms,classrooms:f.store.classrooms},pauseOnRestore:false});
  assert.equal(restored.get(f.students[0].snapshot.code,f.students[0].token,9).current.reflection.text,text);
  f.cmd(2,f.body(2,'withdraw'));f.cmd(3,f.body(3,'leave'));
  for(const i of [1,2,3])f.cmd(i,f.body(i,'read-original'));
  assert.equal(f.state(0).current.comparisons.length,2);
  assert(!JSON.stringify(f.state(1).current.comparisons).includes(text));
 }
});
test('private observation stays with swallow until an explicit report',()=>{
 const f=fixture('happy-prince-v1');for(const [i,id] of [[0,'request'],[1,'accept'],[1,'deliver'],[1,'fan']])f.cmd(i,f.body(i,id));
 assert(!f.state(0).current.events.some(e=>e.label.includes('바람')));
 assert(f.state(1).current.events.some(e=>e.label.includes('바람')));
 f.cmd(1,f.body(1,'report'));assert(f.state(0).current.events.some(e=>e.label.includes('잠들어')));
});
test('first-day disclosure changes the teacher next-day context',()=>{
 let w=createEnsembleWorld('everlasting-shirt-v1',['a','b'],'ensemble-v2');
 for(const [actor,id] of [[1,'ask'],[0,'fire'],[0,'ask'],[1,'allow'],[0,'wait']])w=ensembleStep(w,actor,id);
 assert.equal(w.facts.fireKnown,true);assert.equal(w.node,'tomorrow');
});

test('all reachable choices lead to a finite, valid world with scene evidence; every role acts',()=>{
 for(const [id,work]of Object.entries(ensembleWorks)){
  const seen=new Set(),nodes=new Set(),actors=new Set(),stateKey=ensembleStateKey(work);
  function walk(w,path=new Set()){
   const key=stateKey(w);assert(!path.has(key),`${id}: non-progressing cycle at ${w.node}`);
   assert(w.revision<65,`${id}: excessive path`);if(seen.has(key))return;seen.add(key);
   if(w.node==='end'){assert(w.facts.outcome);return;}
   const n=ensembleNode(w);nodes.add(w.node);assert(work.scenes[n.scene].source);
   for(const actor of n.paired ? [0,1] : [n.actor]){
    actors.add(actor);const choices=ensembleChoices(w,actor);assert(choices.length);
    for(const c of choices){assert(!c.set.outcome||c.next==='end');walk(ensembleStep(w,actor,c.id),new Set([...path,key]));}
   }
  }
  walk(createEnsembleWorld(id,['a','b']));assert.equal(nodes.size,Object.keys(work.nodes).length,`${id}: unreachable node`);assert.equal(actors.size,2);
 }
});

test('classroom commands retain teacher authority; pause and restore preserve both pairs',()=>{
 const f=fixture('everlasting-shirt-v1');
 for(const type of ['start','pause','resume','reclaim-seat'])assert.throws(()=>f.cmd(0,f.body(0,undefined,{type,action:undefined,ensembleRevision:undefined})),e=>e.status===403);
 const pause={type:'pause',requestId:randomUUID()};classroomCommand(f.store,f.t.snapshot.code,f.t.token,pause);
 assert.throws(()=>f.cmd(1,f.body(1,'ask')));assert.equal(f.state(0).current.revision,0);
 classroomCommand(f.store,f.t.snapshot.code,f.t.token,{type:'resume',requestId:randomUUID()});
 f.cmd(1,f.body(1,'ask'));const before=f.state(0).current;
 const restored=new RoomStore({snapshot:{version:3,rooms:f.store.rooms,classrooms:f.store.classrooms}});
 const s=restored.get(f.students[0].snapshot.code,f.students[0].token,9);assert(s.paused);assert.deepEqual(s.current,before);
});

test('response lost on seat recovery can be retried once without rotating another token or losing the world',()=>{
 const f=fixture('happy-prince-v1');f.cmd(0,f.body(0,'request'));
 const r=f.store.rooms[f.students[1].snapshot.code],player=r.players[1];f.store.seen.delete(player.id);
 const recover=classroomCommand(f.store,f.t.snapshot.code,f.t.token,{type:'recover',group:1,player:player.id,requestId:randomUUID()}).recovery;
 const body={protocol:9,requestId:randomUUID(),recoveryCode:recover.code};
 const one=f.store.join(recover.room,body),two=f.store.join(recover.room,body);assert.equal(one.token,two.token);assert.equal(two.snapshot.current.node,'ruby-answer');assert.equal(two.snapshot.current.seat,1);
 assert.throws(()=>f.store.get(recover.room,f.students[1].token,9),e=>e.status===401);
});

test('read and reflection gate, changed duplicate bodies, and tampered saved worlds are rejected',()=>{
 const f=fixture('palace-draft-v4');assert.throws(()=>f.cmd(0,f.body(0,'read-original')));assert.throws(()=>f.cmd(0,f.body(0,'reflect',{speech:'x',sourceScene:0})));
 const b=f.body(0,'liver');f.cmd(0,b);assert.throws(()=>f.cmd(0,{...b,action:'stop'}));
 const snapshot={version:3,rooms:structuredClone(f.store.rooms),classrooms:f.store.classrooms};snapshot.rooms[f.students[0].snapshot.code].worlds[0].facts.onLand=true;
 assert.throws(()=>new RoomStore({snapshot}),e=>e.status===500);
});


test('teacher records keep private observations separate from messages and replies', () => {
 const f = fixture('emperor-clothes-v1','ensemble-v16');
 const note = '내 눈에 보이는 것을 따로 적었다.';
 const speech = '저와 함께 베틀을 보러 가시지요.';
 for (const action of ['separate-notes','both','compare','plan','together','inspect']) {
  const actor = f.state(0).current.actor;
  const message = action === 'both' ? note : action === 'together' ? speech : undefined;
  f.cmd(actor,f.body(actor,action,{speech:message}));
 }
 const args = [f.store,f.t.snapshot.code,f.t.token];
 const [minister, ...others] = getTeacherWriting(...args).records;
 assert.deepEqual(minister.privateNotes.map(n=>n.text),[note]);
 assert(!('response' in minister.privateNotes[0]));
 assert.deepEqual(minister.speeches.map(s=>s.text),[speech]);
 assert(!JSON.stringify(others).includes(note));
 for (const i of [1,2,3]) assert(!JSON.stringify(f.state(i)).includes(note));
 const {text} = teacherWritingText(...args);
 assert(text.includes(`[짝에게 전하지 않은 메모 · ${minister.privateNotes[0].meaning}]\n${note}`));
 assert(text.includes(`[${minister.speeches[0].meaning}]\n${speech}`));
});

test('all five v16 books keep the classroom digests published at 30bc0b2', () => {
 const digests = JSON.parse(readFileSync(new URL('./fixtures/ensemble-v16-digests.json', import.meta.url)));
 assert.deepEqual(Object.keys(digests).sort(), Object.keys(roles).sort());
 for (const [episode,digest] of Object.entries(digests)) assert.equal(ensembleDigest(episode,'ensemble-v16'),digest,episode);
});

test('only the matching v16 layout draft can resume a saved classroom and submit the next choice', () => {
 const drafts = [
  ['honggildong-v3', '129d71fdf21ab582a2f467e260e8a75d3a3cf0849c22bbc971f659a3fa9ca4cd', 'wish'],
  ['everlasting-shirt-v1', '6cc9a4de40816c611a137488f0ca63450477ba69db4e619bb737b95e08918b9e', 'ask'],
 ];
 for (const [episode,digest,action] of drafts) {
  const f = fixture(episode,'ensemble-v16');
  const {code} = f.students[0].snapshot;
  const room = f.store.rooms[code];
  const actor = f.state(0).current.actor;
  const command = f.body(actor,action);
  room.contentDigest = digest;
  const snapshot = clean({version:3,rooms:f.store.rooms,classrooms:f.store.classrooms});
  const restored = new RoomStore({snapshot,pauseOnRestore:false});
  const token = f.students[actor].token;
  assert.equal(restored.get(code,token,9).contentDigest,digest);
  assert.throws(() => restored.command(code,token,command), {status:409});
  const submitted = {...command,contentDigest:digest,requestId:randomUUID()};
  restored.command(code,token,submitted);
  restored.command(code,token,submitted);
  assert.deepEqual(restored.get(code,token,9).current.events.map(e=>e.action),[action]);
  room.contentDigest = drafts.find(([other])=>other!==episode)[1];
  assert.equal(f.state(0).contentChanged,true);
  room.contentDigest = digest;
  room.activityVersion = 'ensemble-v15';
  assert.equal(f.state(0).contentChanged,true);
 }
});

test('a changed manuscript is held read-only and can still be closed by its teacher',()=>{
 const f=fixture('happy-prince-v1'),room=f.store.rooms[f.students[0].snapshot.code];room.contentDigest='old-edition';
 assert.equal(f.state(0).contentChanged,true);
 assert.throws(()=>f.cmd(0,f.body(0,'request')));
 classroomCommand(f.store,f.t.snapshot.code,f.t.token,{type:'close',requestId:randomUUID()});assert.equal(f.store.rooms[room.code].phase,'closed');
});

const legacyDigests=JSON.parse(readFileSync(new URL('./fixtures/ensemble-v1-digests.json',import.meta.url)));
for(const episode of Object.keys(ensembleWorks))test(`${episode}: expanded prose preserves the v1 manuscript, action graph and old room through restore`,()=>{
 assert.equal(ensembleDigest(episode,'ensemble-v1'),legacyDigests[episode]);
 assert.notEqual(ensembleDigest(episode),legacyDigests[episode]);
 const old=ensembleWork(episode,'ensemble-v1'),current=ensembleWork(episode,'ensemble-v2');
 const withoutProse=work=>JSON.parse(JSON.stringify(work,(key,value)=>key==='text'?undefined:value));
 assert.deepEqual(withoutProse(current),withoutProse(old));
 assert.deepEqual(ensembleReadings(episode,'ensemble-v2'),ensembleReadings(episode,'ensemble-v1'));
 for(const [key,node]of Object.entries(old.nodes))assert(current.nodes[key].text.length>node.text.length*2,`${episode}/${key}: prose not expanded`);
 const f=fixture(episode,'ensemble-v1'),newRoom=fixture(episode);
 assert.equal(newRoom.state(0).activityVersion,ensembleVersion);
 assert.equal(newRoom.state(0).current.edition,ensembleVersion);
 let turns=0;
 while(f.state(0).current.node!=='end'){
  assert(++turns<65);const w=f.store.room(f.students[0].snapshot.code).worlds[0],node=ensembleNode(w),i=node.actor;
  assert.equal(f.state(i).current.text,node.variants?.find(v=>Object.entries(v.when).every(([k,v])=>w.facts[k]===v))?.text||old.nodes[w.node].text);
  f.cmd(i,f.body(i,f.state(i).current.choices[0].id));
  const restored=new RoomStore({snapshot:{version:3,rooms:f.store.rooms,classrooms:f.store.classrooms},pauseOnRestore:false});
  assert.deepEqual(restored.get(f.students[0].snapshot.code,f.students[0].token,9).current,f.state(0).current);
  assert(!f.state(0).contentChanged);
 }
});
test('unrecognized or absent world editions are rejected without dropping valid legacy progress',()=>{
 for(const edition of ['ensemble-v1','ensemble-v2','ensemble-v3']){
  const w=createEnsembleWorld('happy-prince-v1',['a','b'],edition);assert(validEnsembleWorld(w));
  const n=ensembleNode(w);assert.equal(ensembleWorldView(w,'a').text,n.text);
  for(const invalid of [undefined,'ensemble-v999']){
   const bad={...w,edition:invalid};assert.equal(validEnsembleWorld(bad),false);
   assert.throws(()=>ensembleStep(bad,0,'request'));
  }
 }
});

for(const episode of Object.keys(ensembleWorks))test(`${episode}: selected source reaches only teacher writing and survives room restore`,()=>{
 const f=fixture(episode);
 for(let pair=0;pair<2;pair++)while(f.state(pair*2).current.node!=='end'){
  const actor=pair*2+f.state(pair*2).current.actor;
  const choice=f.state(actor).current.choices[0];
  f.cmd(actor,f.body(actor,choice.id,{speech:choice.label}));
 }
 for(let i=0;i<4;i++)f.cmd(i,f.body(i,'read-original'));
 const view=f.state(0).current,learning=ensembleLearning(view),sourceScene=learning.scene,sourceMark={page:learning.pages[0].index,block:0};
 const before=f.state(0).version;
 for(const invalid of [{...sourceMark,page:0},{...sourceMark,block:999},{...sourceMark,text:'가짜 인용'}]){
  assert.throws(()=>f.cmd(0,f.body(0,'reflect',{speech:'내 해석',sourceScene,sourceMark:invalid})),error=>error.status===400);
  assert.equal(f.state(0).version,before);
 }
 const request=f.body(0,'reflect',{speech:'내 선택을 유지하지만 작품의 표현을 읽고 까닭이 더 분명해졌다.',sourceScene,sourceMark});
 f.cmd(0,request);f.cmd(0,request);
 const evidence=ensembleEvidence(episode,ensembleVersion,sourceScene,sourceMark);
 const writing=getTeacherWriting(f.store,f.t.snapshot.code,f.t.token),record=writing.records.find(record=>record.participant===f.state(0).me);
 assert.equal(record.reflections[0].source.text,evidence.text);assert.equal(record.reflections[0].source.location,evidence.location);
 assert(!JSON.stringify(f.state(1)).includes('까닭이 더 분명해졌다'));assert(!JSON.stringify(f.state(2)).includes('까닭이 더 분명해졌다'));
 const restored=new RoomStore({snapshot:{version:3,rooms:f.store.rooms,classrooms:f.store.classrooms},pauseOnRestore:false});
 assert.deepEqual(restored.get(f.students[0].snapshot.code,f.students[0].token,9).current.reflection.sourceMark,sourceMark);
 assert(teacherWritingText(f.store,f.t.snapshot.code,f.t.token).text.includes(evidence.text));
});

test('v3 evidence-form class replays a saved lens; v4 withdrawal goes to both students and uses the actual choices in reading',()=>{
 const old=fixture('palace-draft-v4','ensemble-v3',ensembleReflectionForm);
 old.cmd(0,old.body(0,'liver',{lens:'character'}));
 const restored=new RoomStore({snapshot:{version:3,rooms:old.store.rooms,classrooms:old.store.classrooms},pauseOnRestore:false});
 const oldState=restored.get(old.students[0].snapshot.code,old.students[0].token,9);
 assert.equal(oldState.current.form,ensembleReflectionForm);
 assert.equal(oldState.current.events[0].lens,'character');
 assert.equal(oldState.contentChanged,undefined);

 // v10 ended right after the swallow rested or left; v11 continues (ensemble-v11.test.js).
 const fresh=fixture('happy-prince-v1','ensemble-v10',ensembleReflectionForm);
 for(const [actor,answer] of [[0,'rest'],[2,'leave']]){
  fresh.cmd(actor,fresh.body(actor,'withdraw'));
  assert.equal(fresh.state(actor+1).current.node,'ruby-no-request');
  assert.equal(fresh.state(actor+1).current.events[0].label,'왕자의 칼자루에 루비가 그대로 있다');
  assert.equal(fresh.state(actor+1).current.myTurn,true);
  fresh.cmd(actor+1,fresh.body(actor+1,answer));
 }
 for(let i=0;i<4;i++)fresh.cmd(i,fresh.body(i,'read-original'));
 const stay=ensembleLearning(fresh.state(1).current), leave=ensembleLearning(fresh.state(3).current);
 assert.match(stay.question,/자기 판단으로 잠시 쉬었어요/);
 assert.match(leave.question,/여행을 계속했어요/);
 assert.equal(fresh.state(1).current.comparisons.length,2);
 assert(!JSON.stringify(fresh.state(1).current.comparisons).includes('이번 부탁을 하지 않기'));
 const sourceScene=stay.scene, sourceMark={page:stay.pages[0].index,block:0};
 fresh.cmd(1,fresh.body(1,'reflect',{sourceScene,sourceMark,meaning:'제비에게 루비를 옮겨 달라고 부탁했다.',speech:'부탁을 듣고 남는 것과 잠시 쉬는 일은 다르다.'}));
 const record=getTeacherWriting(fresh.store,fresh.t.snapshot.code,fresh.t.token).records.find(r=>r.participant===fresh.state(1).me);
 assert.equal(record.reflections[0].source.text,stay.pages[0].blocks[0]);
 assert(teacherWritingText(fresh.store,fresh.t.snapshot.code,fresh.t.token).text.includes(stay.pages[0].blocks[0]));
 assert.equal(fresh.state(0).current.reflection,null);
});
