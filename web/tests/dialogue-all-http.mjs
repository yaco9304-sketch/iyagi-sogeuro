import assert from'node:assert/strict';import{randomUUID}from'node:crypto';import{mkdir,writeFile}from'node:fs/promises';import{createServer}from'../server.js';import{RoomStore}from'../server/room-store.js';import{dialogueDefinitions,replayDialogue,dialogueNextIds}from'../dist/dialogue-activity.js';
const out=process.env.IYAGI_QA_OUTPUT;assert(out);await mkdir(out,{recursive:true});const checks=[];const routes=(d,h=[])=>replayDialogue(h,undefined,d).state.place==='ended'?[h]:dialogueNextIds(h,d).flatMap(action=>routes(d,[...h,{action}]));let requests=0;
for(const d of Object.values(dialogueDefinitions)){
 let now=Date.now();const store=new RoomStore({clock:()=>now}),server=createServer({store});await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin=`http://127.0.0.1:${server.address().port}`;
 async function request(path,body,token,status=200){requests++;const r=await fetch(origin+path,{method:body?'POST':'GET',headers:{...(body?{'Content-Type':'application/json'}:{}),...(token?{Authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{})}),v=await r.json();assert.equal(r.status,status,JSON.stringify(v));return v;}
 try{let count=0;for(const path of routes(d)){
  const t=await request('/api/classes',{episode:d.episode,role:d.role,activityVersion:d.activityVersion,groups:1,requestId:randomUUID()},null,201),code=t.snapshot.code,students=[];
  for(let i=0;i<4;i++)students.push(await request(`/api/classes/${code}/join`,{protocol:5,group:1,nickname:'친구'+i,requestId:randomUUID()}));
  const state=async i=>(await request(`/api/rooms/${students[i].snapshot.code}?protocol=5`,null,students[i].token)).snapshot;
  const send=async(i,type,fields={},status=200)=>{const s=await state(i);return request(`/api/rooms/${s.code}/commands`,{type,protocol:5,activityVersion:d.activityVersion,instanceId:s.instanceId,contentDigest:s.contentDigest,version:s.version,round:s.round,beat:s.beat,configEpoch:s.configEpoch,requestId:randomUUID(),...fields},students[i].token,status);};
  const teacher=(type,fields={})=>request(`/api/classes/${code}/commands`,{type,requestId:randomUUID(),...fields},t.token);
  for(let i=0;i<4;i++)await send(i,'ready',{ready:true});await teacher('start');for(let i=0;i<4;i++)await send(i,'first',{action:path[0].action});for(let i=0;i<4;i++)await send(i,'discussion-done');for(let i=0;i<4;i++)await send(i,'final',{action:path[0].action});
  for(let i=0;i<4;i++){for(let n=1;n<path.length;n++)await send(i,'dialogue-action',{action:path[n].action,dialogueRevision:n});assert((await state(i)).current.dialogue.ended);await send(i,'read');}
  assert.equal((await state(0)).stage,'compare');for(let i=0;i<4;i++)await send(i,'compare-done');for(let i=0;i<4;i++)await send(i,'done');
  if(count===0){now+=20000;const recovered=await teacher('recover',{group:1,player:students[0].snapshot.me}),old=students[0];students[0]=await request(`/api/rooms/${recovered.recovery.room}/join`,{recoveryCode:recovered.recovery.code,protocol:5,requestId:randomUUID()});assert.equal((await state(0)).stage,'wrap');await request(`/api/rooms/${old.snapshot.code}?protocol=5`,null,old.token,401);}
  await teacher('close');assert.equal((await state(0)).phase,'closed');count++;}
 checks.push({activity:d.activityVersion,paths:count,seats:count*4,recovery:true,revokedToken:true});console.log(d.activityVersion,count,'routes pass');
 }finally{server.closeAllConnections();await new Promise(r=>server.close(r));}
}
await writeFile(out+'/evidence.json',JSON.stringify({result:'pass',checks,requests,scope:'real HTTP with synthetic independent participants; no production state'},null,2));
