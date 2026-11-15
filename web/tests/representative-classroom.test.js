import test from 'node:test';import assert from 'node:assert/strict';
import {randomUUID,createHash} from 'node:crypto';import {readFileSync,mkdtempSync,writeFileSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';
import {RoomStore} from '../server/room-store.js';import {createClassroom,joinClassroom,classroomCommand,getClassroom} from '../server/classroom-store.js';
import {dialogueDefinitions,dialogueDefinitionFor,dialogueForRole,dialogueStartIds,replayDialogue,dialogueNextIds,dialogueDigest,dialogueRecordCurrent} from '../dist/dialogue-activity.js';
import {createExperience,enterCourt,availableActions,applyAction,outcome,legacyVersion} from '../dist/tokki-experience-engine.js';import * as legacyTokkiData from '../dist/tokki-experience-data.js';import {contentDigest} from '../dist/content-digest.js';
import {characterWorks} from '../dist/character-experience-data.js';import {characterScript} from '../dist/character-script.js';import {tokkiScript} from '../dist/tokki-experience.js';import {episodes} from '../dist/episode-registry.js';
import {characterMoment} from '../dist/character-experience-engine.js';import {ClassroomDialogue} from '../dist/classroom-dialogue.js';
const defs=Object.values(dialogueDefinitions),baseline=JSON.parse(readFileSync(new URL('../../output/development/finish-2026-11-07/before-contracts.json',import.meta.url)));
export function classFixture(d,options={}){
 const store=new RoomStore(options),teacher=createClassroom(store,{episode:d.episode,role:d.role,activityVersion:d.activityVersion,groups:1,requestId:randomUUID()});
 const students=Array.from({length:4},(_,i)=>joinClassroom(store,teacher.snapshot.code,{group:1,nickname:'학생'+i,protocol:5,requestId:randomUUID()}));
 const state=i=>store.get(students[i].snapshot.code,students[i].token,5);
 const body=(i,type,fields={})=>{const s=state(i);return {type,protocol:5,activityVersion:s.activityVersion,instanceId:s.instanceId,contentDigest:s.contentDigest,requestId:randomUUID(),round:s.round,beat:s.beat,configEpoch:s.configEpoch,version:s.version,...fields};};
 const raw=(i,input)=>store.command(students[i].snapshot.code,students[i].token,input),send=(i,type,fields)=>raw(i,body(i,type,fields));
 const command=(type,fields={})=>classroomCommand(store,teacher.snapshot.code,teacher.token,{type,requestId:randomUUID(),...fields});
 const start=()=>{for(let i=0;i<4;i++)send(i,'ready',{ready:true});command('start');};
 return {store,teacher,students,state,body,raw,send,command,start};
}
const routes=(d,actions=[])=>{const a=replayDialogue(actions,undefined,d);return a.state.place==='ended'?[actions]:dialogueNextIds(actions,d).flatMap(action=>routes(d,[...actions,{action,requestId:randomUUID()}]));};
test('five solo fingerprints and every original episode remain unchanged',()=>{
 for(const w of characterWorks)assert.equal(characterScript(w),baseline.scripts[w.episode]);assert.equal(`${legacyTokkiData.version}#${contentDigest({...legacyTokkiData})}`,baseline.scripts['tokki-palace']);assert.match(tokkiScript,/^tokki-palace-experience-v5#/);assert.equal(dialogueDigest,'gildong-conversation-v3#7e3980f8');
 for(const e of episodes)assert.equal(createHash('sha256').update(JSON.stringify(e)).digest('hex'),baseline.episodes[e.id]);
});
test('court-derived class has exactly the 38 original court paths, same choices, reaction, speaker and source; writing changes no canonical response',()=>{
 const d=dialogueDefinitions['tokki-court-dialogue-v1'];let leaves=0;
 function walk(a,history=[]){const c=replayDialogue(history,undefined,d);assert.deepEqual(dialogueNextIds(history,d),availableActions(a));
  if(outcome(a)){leaves++;assert.equal(c.state.end,'end-'+outcome(a).id);return;}
  for(const action of availableActions(a)){const next=applyAction(a,action),h=[...history,{action,requestId:randomUUID()}],generated=replayDialogue(h,undefined,d),written=replayDialogue(h,()=> '내가 직접 쓴 말',d);
   for(const [key,value]of Object.entries({response:next.state.last.text,speaker:next.state.last.speaker,origin:next.state.last.origin})){assert.deepEqual(generated.state.history.at(-1)[key],value);assert.deepEqual(written.state.history.at(-1)[key],value);}
   assert.equal(written.state.history.at(-1).speech,'내가 직접 쓴 말');walk(next,h);
  }}walk(enterCourt(createExperience(legacyVersion)));assert.equal(leaves,38);
 assert(!Object.values(d.work.nodes).some(n=>n.choices.some(c=>['protest','clarify'].includes(c.id))));
});
test('every new class route has an actual shared-passage moment and isolated source ids',()=>{
 for(const d of defs){for(const path of routes(d)){const a=replayDialogue(path,undefined,d);assert(characterMoment(d.work,a,d.work.readings[0].passage),d.activityVersion);}
 const ui=new ClassroomDialogue({snapshot:null});ui.configure(d.work);assert(ui.passage().reading);assert.equal(dialogueRecordCurrent({kind:'classroom-dialogue',work:d.episode,role:d.role,script:d.digest}),dialogueForRole(d.episode,d.role)?.digest===d.digest);}
});
test('new activities refuse old-tab joins, GET and commands without mutating any classroom state',()=>{
 for(const d of defs.filter(d=>d.protocol===5)){const f=classFixture(d);const before=JSON.stringify([f.store.rooms,f.store.classrooms]);
  assert.throws(()=>joinClassroom(f.store,f.teacher.snapshot.code,{group:1,nickname:'옛탭',requestId:randomUUID(),protocol:4}),e=>e.status===409);
  assert.throws(()=>f.store.get(f.students[0].snapshot.code,f.students[0].token,4),e=>e.status===409);
  assert.equal(JSON.stringify([f.store.rooms,f.store.classrooms]),before);f.start();const request={...f.body(0,'first',{action:dialogueStartIds(d)[0]}),protocol:4};const active=JSON.stringify(f.store.rooms);assert.throws(()=>f.raw(0,request),e=>e.status===409);assert.equal(JSON.stringify(f.store.rooms),active);
 }});
test('all five definitions keep independent paths, privacy barriers, pause and teacher group close',()=>{
 for(const d of defs){const f=classFixture(d),paths=routes(d),picked=[paths[0],paths.at(-1),paths[Math.floor(paths.length/2)],paths[1]];f.start();
  for(let i=0;i<4;i++){f.send(i,'first',{action:picked[i][0].action});if(i<3){assert.equal(f.state(0).current.firstChoices,undefined);assert.equal(f.state(0).current.dialogue.actions.length,0);}}
  const unchanged=JSON.stringify(f.state(0).current.dialogue);for(let i=0;i<4;i++)f.send(i,'discussion-done');assert.equal(JSON.stringify(f.state(0).current.dialogue),unchanged);
  f.command('pause',{group:1});assert.throws(()=>f.send(0,'final',{action:picked[0][0].action}),e=>e.status===409);f.command('resume',{group:1});
  for(let i=0;i<4;i++)f.send(i,'final',{action:picked[i][0].action});
  for(let i=0;i<4;i++){for(let n=1;n<picked[i].length;n++){const request=f.body(i,'dialogue-action',{action:picked[i][n].action,dialogueRevision:n});f.raw(i,request);f.raw(i,request);}
   assert.equal(f.state(i).current.dialogue.ended,true);if(i<3)assert.equal(f.state(i).current.paths,undefined);f.send(i,'read');}
  assert.equal(f.state(0).stage,'compare');for(const p of f.state(0).current.paths)for(const step of p.steps)for(const key of ['speech','authored','requestId'])assert(!Object.hasOwn(step,key));
  const teacher=JSON.stringify(getClassroom(f.store,f.teacher.snapshot.code,f.teacher.token));assert(!teacher.includes('firstChoices'));assert(!teacher.includes('speech'));
  for(let i=0;i<4;i++)f.send(i,'compare-done');for(let i=0;i<4;i++)f.send(i,'done');f.command('close',{group:1});assert.equal(f.state(0).phase,'closed');assert.equal(f.state(0).current.aborted,false);
 }});
test('each new definition survives file restart and rejects a corrupted path while preserving its file',()=>{
 for(const d of defs.filter(d=>d.protocol===5)){const dir=mkdtempSync(join(tmpdir(),'iyagi-n4b-'));try{const file=join(dir,'rooms.json'),f=classFixture(d,{file});f.start();for(let i=0;i<4;i++)f.send(i,'first',{action:dialogueStartIds(d)[0]});for(let i=0;i<4;i++)f.send(i,'discussion-done');for(let i=0;i<4;i++)f.send(i,'final',{action:dialogueStartIds(d)[0]});
  const again=new RoomStore({file});assert.equal(again.get(f.students[0].snapshot.code,f.students[0].token,5).pauseReason,'server-restart');
  const raw=JSON.parse(readFileSync(file,'utf8'));const room=Object.values(raw.rooms).find(r=>r.classroom);room.dialogue[room.roster[0].id].actions.push({action:'wrong-action',requestId:randomUUID()});const bad=JSON.stringify(raw);writeFileSync(file,bad);assert.throws(()=>new RoomStore({file}));assert.equal(readFileSync(file,'utf8'),bad);
 }finally{rmSync(dir,{recursive:true,force:true});}}
});
