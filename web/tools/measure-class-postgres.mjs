import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {randomUUID} from 'node:crypto';
import {mkdir,writeFile} from 'node:fs/promises';
import {cloudPool,withCloudStore,encodeCloudStore} from '../server/cloud-store.js';
import {createClassroom,joinClassroom} from '../server/classroom-store.js';
import {dialogueDefinitions} from '../dist/dialogue-activity.js';

// Explicit opt-in: remote database, isolated synthetic rows, no production key.
assert.equal(process.env.IYAGI_MEASURE_POSTGRES,'1','Set IYAGI_MEASURE_POSTGRES=1 for the bounded remote measurement');
const database=cloudPool(),fixtures=[],results=[],errors=[];
const out=new URL('../../output/development/completion-2026-11-13/performance/',import.meta.url);
await mkdir(out,{recursive:true});
const proof={claim:'Baseline of one and five synthetic classes in the current whole-state transaction; no speedup or capacity claim',scope:'Mac client to configured PostgreSQL, original max-2 connection pool, four concurrent polls, five alternating runs. Includes network/pool/transaction wait; excludes Vercel HTTP, browser, real students and multi-instance load.',results,errors,cleanup:false};
async function poll(fixture,index){
 const started=performance.now(),queries=[];let poolMs=0,bodyMs=0;
 const measured={connect:async()=>{
  const begin=performance.now(),client=await database.connect();poolMs=performance.now()-begin;
  return {release:()=>client.release(),query:async(sql,args)=>{
   const t=performance.now();try{return await client.query(sql,args);}finally{queries.push({operation:sql.split(' ')[0],ms:performance.now()-t});}
  }};
 }};
 const answer=await withCloudStore(store=>{
  const begin=performance.now(),pupil=fixture.students[index%fixture.students.length];
  assert.equal(Object.keys(store.classrooms).length,fixture.classes);
  const snapshot=store.get(pupil.snapshot.code,pupil.token,7);
  assert.equal(snapshot.players.length,4);
  bodyMs=performance.now()-begin;return snapshot.code;
 },{database:measured,key:fixture.key});
 assert.equal(answer,fixture.students[index%fixture.students.length].snapshot.code);
 return {ms:performance.now()-started,poolMs,bodyMs,queries};
}
try{
 for(const classes of [1,5]){
  const key=`measurement-20261113-${randomUUID()}`;const fixture={classes,key,students:[]};fixtures.push(fixture);
  fixture.bytes=await withCloudStore(store=>{
   const d=dialogueDefinitions['gildong-dialogue-v1'];
   for(let c=0;c<classes;c++){
    const t=createClassroom(store,{episode:d.episode,role:d.role,activityVersion:d.activityVersion,groups:6,teacherKey:'ABCD-EFGH-JKMN',requestId:randomUUID()});
    for(let i=0;i<24;i++)fixture.students.push(joinClassroom(store,t.snapshot.code,{group:Math.floor(i/4)+1,nickname:`검사${i}`,protocol:7,requestId:randomUUID()}));
   }
   return Buffer.byteLength(JSON.stringify(encodeCloudStore(store)));
  },{database,key});
  await poll(fixture,0);
 }
 for(let run=0;run<5;run++)for(const fixture of (run%2?[...fixtures].reverse():fixtures)){
  const started=performance.now();const settled=await Promise.allSettled(Array.from({length:4},(_,i)=>poll(fixture,run*4+i)));
  const samples=settled.filter(r=>r.status==='fulfilled').map(r=>r.value);
  for(const r of settled.filter(r=>r.status==='rejected'))errors.push({classes:fixture.classes,run,error:r.reason.code||r.reason.name});
  results.push({classes:fixture.classes,pupils:fixture.students.length,groups:fixture.classes*6,bytes:fixture.bytes,run,wallMs:performance.now()-started,success:samples.length,failed:4-samples.length,samples});
  if(errors.length)throw Error('Measurement requests failed');
 }
 for(const fixture of fixtures){
  const {rows}=await database.query('SELECT payload FROM iyagi_cloud_state WHERE id=$1',[fixture.key]);
  assert.equal(Object.keys(rows[0].payload.saved.classrooms).length,fixture.classes);
  assert.equal(Object.keys(rows[0].payload.saved.rooms).length,fixture.classes*6);
 }
 proof.summary=fixtures.map(f=>{
  const values=results.filter(r=>r.classes===f.classes).flatMap(r=>r.samples.map(s=>s.ms)).sort((a,b)=>a-b);
  return {classes:f.classes,samples:values.length,medianMs:(values[9]+values[10])/2,minMs:values[0],maxMs:values.at(-1)};
 });
}catch(error){errors.push({error:error.code||error.name});process.exitCode=1;}
finally{
 try{
  if(fixtures.length){const keys=fixtures.map(f=>f.key);assert(keys.every(k=>k.startsWith('measurement-20261113-')));await database.query('DELETE FROM iyagi_cloud_state WHERE id=ANY($1::text[])',[keys]);const {rows}=await database.query('SELECT count(*)::int AS count FROM iyagi_cloud_state WHERE id=ANY($1::text[])',[keys]);assert.equal(rows[0].count,0);}
  proof.cleanup=true;
 }catch(error){errors.push({cleanup:error.code||error.name});process.exitCode=1;}
 await writeFile(new URL('postgres-baseline.json',out),JSON.stringify(proof,null,2));await database.end();
 console.log(JSON.stringify({summary:proof.summary,errors,cleanup:proof.cleanup}));
}
