import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { mkdtempSync, readFileSync, writeFileSync, readdirSync, statSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { RoomStore } from '../server/room-store.js';
import { seedLegacyRoom } from './legacy-room.js';
import { episodes } from '../dist/episode-registry.js';
import { DiscussionRecords, discussionStorageKey } from '../dist/discussion-records.js';
const input = (extra = {}) => ({ protocol: 4, nickname: '학생', episode: episodes[0].id, requestId: randomUUID(), ...extra });
function fixture() {
  let now = 0; const store = new RoomStore({ clock: () => now });
  const creation = input(), a = store.create(creation), code = a.snapshot.code, tokens = [a.token];
  for (let i = 1; i < 4; i++) tokens.push(store.join(code, {protocol:4,requestId:randomUUID(),nickname:`학생${i}`}).token);
  const get = i => store.get(code, tokens[i], 4);
  const body = (i, type, fields = {}) => { const s = get(i); return { protocol: 4, activityVersion: s.activityVersion, instanceId: s.instanceId, contentDigest: s.contentDigest, configEpoch: s.configEpoch, round: s.round, beat: s.beat, type, requestId: randomUUID(), ...fields }; };
  const send = (i, type, fields) => store.command(code, tokens[i], body(i, type, fields));
  return { store, creation, code, tokens, get, body, send, tick: n => { now += n; } };
}
test('protocol4 create retries preserve identity; every older protocol is rejected before sweep or writes', () => {
 const f = fixture(); let writes = 0, sweeps = 0; f.store.persist = () => writes++; f.store.sweep = () => sweeps++;
 for (const protocol of [undefined, 2, 3]) for (const requestId of [f.creation.requestId, randomUUID()]) assert.throws(() => f.store.create({ protocol, requestId, nickname: '!' }), e => e.status === 409);
 assert.equal(writes, 0); assert.equal(sweeps, 0); assert.equal(f.store.create(f.creation).token, f.tokens[0]);
 assert.throws(() => f.store.create({ ...f.creation, episode: episodes[1].id }), e => e.status === 400);
});
test('blocked snapshots never replay; all writes/recovery/retry are guarded before mutation and GET/sweep/restart preserve bytes', () => {
 for (const missing of [false, true]) {
  const f = fixture(); for (let i=0;i<4;i++) f.send(i,'ready',{ready:true});f.send(0,'start');
  const command = f.body(0,'leave'); const room = f.store.rooms[f.code]; if (missing) room.episode='deleted-edition'; else room.contentDigest='changed';
  const directory=mkdtempSync(join(tmpdir(),'p16-blocked-')),file=join(directory,'rooms.json');
  try {
   const original=JSON.stringify({version:2,rooms:f.store.rooms},null,3);writeFileSync(file,original);
   const restored=new RoomStore({file,clock:()=>0});
   const s=restored.get(f.code,f.tokens[0],4); assert.equal(s.contentChanged,true);for(const key of ['current','prelude'])assert.equal(s[key],null);for(const key of ['records','players'])assert.deepEqual(s[key],[]);
   assert.equal(s.firstChoices,undefined);assert.equal(s.paths,undefined);
   for(const operation of [()=>restored.create(f.creation),()=>restored.join(f.code,{protocol:4,requestId:randomUUID(),nickname:'새학생'}),()=>restored.join(f.code,{protocol:4,requestId:randomUUID(),recoveryCode:'000000'}),()=>restored.command(f.code,f.tokens[0],command)])assert.throws(operation,e=>e.status===409);
   restored.sweep();assert.equal(readFileSync(file,'utf8'),original);assert.equal(restored.rooms[f.code].paused,false);
   assert(restored.create(input()).token);
  } finally {rmSync(directory,{recursive:true});}
 }
});
test('unsupported schema/activity and backup collision preserve originals; v1 legacy backup is exact and private', () => {
 const directory=mkdtempSync(join(tmpdir(),'p16-backup-')),file=join(directory,'rooms.json');
 try {
  const legacy=new RoomStore({clock:()=>0});const session=seedLegacyRoom(legacy,{protocol:3,nickname:'학생',requestId:randomUUID()});
  const raw=JSON.stringify({version:1,rooms:legacy.rooms},null,4);writeFileSync(file,raw);const restored=new RoomStore({file,clock:()=>0});restored.create(input());
  const backup=readdirSync(directory).find(n=>n.endsWith('.bak'));assert.equal(readFileSync(join(directory,backup),'utf8'),raw);assert.equal(statSync(join(directory,backup)).mode&0o777,0o600);assert(restored.get(session.snapshot.code,session.token));
  for(const value of [{version:99,rooms:{}},{version:2,rooms:{x:{players:[],activityVersion:'future'}}},{rooms:{}}]) {const text=JSON.stringify(value);writeFileSync(file,text);assert.throws(()=>new RoomStore({file}));assert.equal(readFileSync(file,'utf8'),text);}
  const next=JSON.stringify({version:1,rooms:{}});writeFileSync(file,next);const hash=createHash('sha256').update(next).digest('hex');const target=`${file}.v1-${hash.slice(0,12)}.bak`;writeFileSync(target,'collision');
  const conflict=new RoomStore({file});assert.throws(()=>conflict.create(input()),/충돌/);assert.equal(readFileSync(file,'utf8'),next);assert.equal(readFileSync(target,'utf8'),'collision');
 }finally{rmSync(directory,{recursive:true});}
});
test('command prototype keys reject with 400 and recovery failures share status/message',()=>{
 const f=fixture();for(const type of ['constructor','__proto__','toString'])assert.throws(()=>f.send(0,type),e=>e.status===400);
 const legacy=seedLegacyRoom(f.store,{protocol:3,nickname:'옛방',requestId:randomUUID()});
 const failures=[()=>f.store.join('000000',input({recoveryCode:'000000'})),()=>f.store.join(legacy.snapshot.code,input({recoveryCode:'000000'})),()=>f.store.join(f.code,{protocol:4,requestId:randomUUID(),recoveryCode:'000000'})].map(fn=>{try{fn();}catch(e){return [e.status,e.message];}});assert.deepEqual(failures[0],failures[1]);assert.deepEqual(failures[0],failures[2]);
});
test('v2 dirty retry retains fresh private input, never writes v1, future schema is never overwritten',()=>{
 const map=new Map([['iyagi-attempts-v1','  old bytes  ']]),writes=[];let fail=false;
 const storage={getItem:key=>map.get(key)??null,setItem:(key,value)=>{writes.push(key);if(fail)throw Error('quota');map.set(key,value);}};
 const log=new DiscussionRecords(storage),f=fixture();for(let i=0;i<4;i++)f.send(i,'ready',{ready:true});f.send(0,'start');f.send(0,'first',{action:episodes[0].scenes[0].choices[0].id});log.merge(f.get(0));
 fail=true;assert.equal(log.update({...log.attempts[0],memo:'fresh private text'}),false);assert(log.dirty);log.merge(f.get(0));assert.equal(log.attempts[0].memo,'fresh private text');fail=false;assert(log.retry());assert.equal(new DiscussionRecords(storage).attempts[0].memo,'fresh private text');assert(!writes.includes('iyagi-attempts-v1'));
 const raw=JSON.stringify({version:99,attempts:[]});map.set(discussionStorageKey,raw);writes.length=0;const future=new DiscussionRecords(storage);future.merge(f.get(0));assert.equal(map.get(discussionStorageKey),raw);assert.equal(writes.length,0);
});
