import {performance} from 'node:perf_hooks';
import {randomUUID} from 'node:crypto';
import {writeFile} from 'node:fs/promises';
import {RoomStore} from '../server/room-store.js';
import {createClassroom,joinClassroom} from '../server/classroom-store.js';
import {encodeCloudStore,decodeCloudStore} from '../server/cloud-store.js';
import {dialogueDefinitions} from '../dist/dialogue-activity.js';
const results=[];
for(const classes of [1,5,10]){
 const store=new RoomStore(),students=[],d=dialogueDefinitions['gildong-dialogue-v1'];
 for(let c=0;c<classes;c++){
  const t=createClassroom(store,{episode:d.episode,role:d.role,activityVersion:d.activityVersion,groups:6,teacherKey:'ABCD-EFGH-JKMN',requestId:randomUUID()});
  for(let i=0;i<24;i++)students.push(joinClassroom(store,t.snapshot.code,{group:Math.floor(i/4)+1,nickname:`검사${i}`,protocol:7,requestId:randomUUID()}));
 }
 let payload=encodeCloudStore(store);const durations=[];
 for(let n=0;n<25;n++){
  const begin=performance.now(),s=decodeCloudStore(structuredClone(payload));s.sweep();const pupil=students[n%students.length];s.get(pupil.snapshot.code,pupil.token,7);const text=JSON.stringify(encodeCloudStore(s));payload=JSON.parse(text);
  if(n>=5)durations.push(performance.now()-begin);
 }
 durations.sort((a,b)=>a-b);
 results.push({classes,pupils:students.length,groups:classes*6,serializedBytes:Buffer.byteLength(JSON.stringify(payload)),samples:durations.length,p50ms:durations[9],p95ms:durations[18]});
}
const proof={scope:'Local synthetic state decode, sweep, one authenticated get, encode, JSON roundtrip. No SQL, network, lock wait, concurrent requests or real class observed.',results};
await writeFile(new URL('../../output/development/literary-refinement-2026-11-12/state-cost.json',import.meta.url),JSON.stringify(proof,null,2)+'\n');console.log(JSON.stringify(proof));
