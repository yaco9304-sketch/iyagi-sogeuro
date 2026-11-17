import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {RoomStore} from '../server/room-store.js';
import {createClassroom,joinClassroom,classroomCommand} from '../server/classroom-store.js';
import {readingDigestFor} from '../server/reading-flow.js';
import {RoomClient} from '../dist/room-client.js';
import {ReadingRoom} from '../dist/reading-room.js';
import {readingVersions,manuscriptForReading} from '../dist/reading-activity.js';
import {ReadingNotes} from '../dist/reading-notes.js';
import {createDeepReadingStore} from '../src/services/deep-reading-store.ts';
import {readerManuscript,readerState} from '../src/contracts/deep-reading.ts';
const manuscript=JSON.parse(readFileSync(new URL('../dist/literary-reader-data.json',import.meta.url)));
const memory=()=>{const m=new Map();return{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
function fixture(version){
 const previous={window:globalThis.window,location:globalThis.location,localStorage:globalThis.localStorage,innerWidth:globalThis.innerWidth,innerHeight:globalThis.innerHeight,CSS:globalThis.CSS};
 const events=new EventTarget();globalThis.CSS={escape:value=>value};globalThis.window=events;events.confirm=()=>true;globalThis.location={hash:'#room'};globalThis.localStorage=memory();globalThis.innerWidth=1180;globalThis.innerHeight=820;
 const server=new RoomStore(),teacher=createClassroom(server,{episode:'happy-prince-v1',role:'prince-swallow',activityVersion:'literary-class-v3',groups:1,requestId:crypto.randomUUID()});if(version!=='literary-class-v3'){server.classrooms[teacher.snapshot.code].activityVersion=version;for(const code of server.classrooms[teacher.snapshot.code].groups){server.rooms[code].activityVersion=version;server.rooms[code].contentDigest=readingDigestFor(version);}}const users=Array.from({length:4},(_,i)=>joinClassroom(server,teacher.snapshot.code,{group:1,protocol:7,nickname:`학생${i}`,requestId:crypto.randomUUID()})),posts=[],uis=[],clients=[],owners=[];let lost=false;
 const snap=i=>server.get(users[i].snapshot.code,users[i].token,7);
 for(let i=0;i<4;i++){
  const c=new RoomClient();c.session={code:users[i].snapshot.code,token:users[i].token,protocol:7};c.start=()=>{};c.request=async(_path,o={})=>{if(o.method==='POST'){posts.push(structuredClone(o.body));const snapshot=server.command(c.session.code,c.session.token,o.body);if(lost){lost=false;throw Error('lost accepted reply');}return{snapshot};}return{snapshot:snap(i)};};c.accept(snap(i));const owner=new ReadingRoom(c);owner.reader.manuscripts=Object.fromEntries(readingVersions.map(v=>[v,manuscriptForReading(manuscript,v)]));owner.reader.contentDigests=Object.fromEntries(readingVersions.map(v=>[v,readingDigestFor(v)]));const noteDisk=memory();owner.reader.notes=new ReadingNotes(()=>noteDisk);const ui=createDeepReadingStore(owner.reader,owner,'class');c.subscribe(()=>ui.refresh());clients.push(c);owners.push(owner);uis.push(ui);
 }
 function refresh(){clients.forEach((c,i)=>{c.accept(snap(i));uis[i].refresh();});}
 return{server,teacher,users,clients,owners,uis,posts,snap,refresh,lose(){lost=true;},teach(type){classroomCommand(server,teacher.snapshot.code,teacher.token,{type,...(type==='reading-advance'?{group:1}:{}),requestId:crypto.randomUUID()});refresh();},async ready(){for(const c of clients)await c.command('ready',{ready:true});refresh();},close(){uis.forEach(u=>u.dispose());clients.forEach(c=>{c.listeners.clear();c.forget();});Object.assign(globalThis,previous);}};
}
async function at(ui,id){for(let n=0;n<120&&ui.getSnapshot().s.position!==id;n++)await ui.action('next');assert.equal(ui.getSnapshot().s.position,id);}
async function choose(ui,id){ui.select(id);await ui.action('commit');}
for(const version of readingVersions)for(const first of ['a','b','c'])test(`${version}/${first}: React deep-reading store completes canonical four-student branching, private notes, comparison and original`,async()=>{
 const f=fixture(version);try{
  assert(f.uis.every(ui=>!ui.getSnapshot().mismatch),'archived lobby uses its own manuscript digest before start');await f.ready();f.teach('start');const frozen=f.clients.map(c=>[c.snapshot.contentDigest,c.snapshot.activityVersion,c.snapshot.instanceId]);
  for(let i=0;i<4;i++){const ui=f.uis[i];await at(ui,'d1');ui.select(first);assert.equal(f.snap(i).current.reader.choices.first,null);await ui.action('commit');await at(ui,'d2-first');await choose(ui,['take','seek','leave','take'][i]);if(i===0)assert.equal(f.snap(i).current.firstChoices,undefined);}
  f.refresh();assert(f.uis.every(ui=>ui.getSnapshot().room.firstChoices.length===4));
  if(version!=='literary-class-v1'){const ui=f.uis[0];ui.note('decision','PRIVATE_학생의 까닭 <script>');await ui.action('reread',`${first}2`);await ui.action('mark-passage');assert(ui.getSnapshot().notes.decision.passage);await ui.action('return');assert.equal(ui.getSnapshot().s.position,'reconsider');assert.equal(ui.getSnapshot().notes.decision.memo,'PRIVATE_학생의 까닭 <script>');}
  for(const ui of f.uis)await ui.action('next');f.teach('reading-advance');
  for(let i=0;i<4;i++){const ui=f.uis[i];assert.equal(ui.getSnapshot().s.position,'d2-final');await choose(ui,['seek','take','leave','take'][i]);for(let n=0;!f.snap(i).current.acknowledged.read;n++){assert(n<30);await ui.action('next');}}f.refresh();assert.equal(f.snap(0).stage,'compare');
  for(const ui of f.uis){for(let n=0;!ui.getSnapshot().comparison.last;n++){assert(n<30);await ui.action('compare-next');}await ui.action('compare-done');}f.teach('reading-advance');
  for(const ui of f.uis){await at(ui,'reflection');await ui.action('question','value');await ui.action('reread','o06');await ui.action('return');assert.equal(ui.getSnapshot().s.question,'value');await ui.action('next');assert.equal(ui.getSnapshot().s.position,'finish');}
  f.refresh();assert(f.uis.every(ui=>ui.getSnapshot().room.ack.done));assert(!JSON.stringify(f.posts).includes('PRIVATE_'));assert(!JSON.stringify(f.server.rooms).includes('PRIVATE_'));assert.deepEqual(f.clients.map(c=>[c.snapshot.contentDigest,c.snapshot.activityVersion,c.snapshot.instanceId]),frozen);assert(f.owners.every(o=>o.records.some(r=>r.done)));
 }finally{f.close();}
});
test('deep-reading lost accepted choice retries identical pending request body',async()=>{const f=fixture('literary-class-v3');try{await f.ready();f.teach('start');const ui=f.uis[0];await at(ui,'d1');ui.select('b');f.lose();await ui.action('commit');const original=f.posts.at(-1);assert(f.clients[0].pending);await f.clients[0].retry();assert.deepEqual(f.posts.at(-1),original);assert.equal(f.snap(0).current.reader.choices.first,'b');}finally{f.close();}});
test('deep-reading boundary rejects malformed manuscript/reader data',()=>{assert.throws(()=>readerManuscript({...manuscript,pages:[{id:'r01',title:'x',blocks:[{kind:'fiction',text:42}]}]}));assert.throws(()=>readerState({position:'r01',anchor:'0',choices:{}}));});
