import test from 'node:test';
import assert from 'node:assert/strict';
import {createEntryStore} from '../src/services/entry-store.ts';
import {classInformation} from '../src/contracts/entry.ts';
import {RoomClient} from '../dist/room-client.js';
import {RoomStore} from '../server/room-store.js';
import {createClassroom,classroomInfo,joinClassroom} from '../server/classroom-store.js';
const deferred=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b;});return{promise,resolve,reject};};
function setup(hash='#group',extra={}){const input={session:null,snapshot:null,pending:null,busy:false,error:'',...extra},calls=[];let route=hash;const bridge={read:()=>input,hash:()=>route,navigate:h=>{route=h;calls.push(['navigate',h]);},selectWork:id=>calls.push(['work',id]),preview:()=>({title:'토끼전',subtitle:'',roles:[{id:'rabbit',name:'토끼'}]}),startPreview:()=>calls.push(['preview']),leave:()=>calls.push(['leave']),forget:()=>calls.push(['forget']),poll:()=>{},hideRecovery:()=>{input.recoveryCode=null;},retry:async()=>true,request:async()=>{},enter:async(...args)=>{calls.push(['enter',...args]);return true;},recover:async(...args)=>{calls.push(['recover',...args]);return true;},recoverHost:async(...args)=>{calls.push(['host',...args]);return true;}};const store=createEntryStore(bridge);return{input,calls,bridge,store,route:h=>{route=h;store.configure();}};}
test('typing and notifications do not submit, duplicate submits are gated, late responses never hijack a changed route',async()=>{const x=setup(),gate=deferred();x.bridge.enter=async(...args)=>{x.calls.push(args);await gate.promise;return true;};assert.equal(x.store.getSnapshot().mode,'choose');await x.store.submit();assert.equal(x.calls.length,0);x.store.mode('create');x.store.work('honggildong-v3');x.store.field('nickname','내별명');x.store.refresh();assert.equal(x.store.getSnapshot().draft.nickname,'내별명');assert.equal(x.calls.length,1);const first=x.store.submit();await x.store.submit();assert.equal(x.calls.length,2);x.route('#solo');gate.resolve();await first;assert(!x.calls.some(a=>a[0]==='navigate'));assert.equal(x.store.getSnapshot().busy,false);});
test('pending retry keeps original request even while friend modes and drafts change',async()=>{const body={nickname:'원래별명',episode:'honggildong-v3',requestId:'fixed'},x=setup('#group',{pending:{kind:'entry',entry:'create',code:'',body}}),original=JSON.stringify(x.input.pending);let count=0;x.bridge.retry=async()=>{count++;return true;};x.store.mode('join');x.store.field('nickname','덮기');x.store.field('code','012345');await x.store.submit();assert.equal(x.store.getSnapshot().draft.nickname,'원래별명');assert.equal(JSON.stringify(x.input.pending),original);await x.store.retry();assert.equal(count,1);assert.deepEqual(x.calls.at(-1),['navigate','#room']);});
test('an invite looks up its code once, ignores a stale response and never joins without confirmation',async()=>{
 const x=setup('#class:012345'),first=deferred(),second=deferred(),reads=[];
 x.bridge.request=path=>{reads.push(path);return path.includes('012345')?first.promise:second.promise;};
 x.store.configure(); x.store.configure();
 x.route('#class:654321');
 first.resolve({code:'012345',episode:'palace-draft-v4',role:'rabbit',groups:[]});
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(x.store.getSnapshot().info,null);
 assert.equal(x.store.getSnapshot().busy,true);
 second.resolve({code:'654321',episode:'honggildong-v3',role:'gildong',groups:[{number:1,count:0,open:true}]});
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(x.store.getSnapshot().info.code,'654321');
 assert.equal(x.store.getSnapshot().draft.group,'1');
 x.store.configure();
 assert.deepEqual(reads,['/api/classes/012345/info','/api/classes/654321/info']);
 assert.deepEqual(x.calls,[]);
});
test('a friend invitation fills only the public room code and leaves an existing seat and a pending request alone',()=>{
 for(const extra of [{},{session:{code:'010010'}},{pending:{kind:'entry',entry:'create',body:{nickname:'내이름'}}}]){
  const x=setup('#group:012345',extra);x.store.configure();
  if(extra.session)assert.equal(x.store.getSnapshot().kind,'existing');
  else if(extra.pending)assert.equal(x.store.getSnapshot().mode,'create');
  else {assert.equal(x.store.getSnapshot().mode,'join');assert.equal(x.store.getSnapshot().draft.code,'012345');}
  assert.deepEqual(x.calls,[]);
 }
});
test('native class lookup boundary rejects malformed or unrelated info',async()=>{for(const bad of [{}, {code:'123456',episode:'missing',role:'rabbit',groups:[]}])assert.throws(()=>classInformation(bad));const x=setup('#class:123456');x.bridge.request=async()=>({code:'654321',episode:'palace-draft-v4',role:'rabbit',groups:[]});await x.store.submit();assert.equal(x.store.getSnapshot().kind,'class-code');assert.match(x.store.getSnapshot().error,/코드/);});
test('preview readiness and active-class exit restrictions remain local and explicit',()=>{const x=setup('#lobby');x.store.startPreview();assert.equal(x.calls.length,0);x.store.ready();x.store.startPreview();assert.deepEqual(x.calls,[['preview']]);x.route('#group');x.route('#lobby');assert.equal(x.store.getSnapshot().ready,false);const y=setup('#group',{session:{code:'012345'},snapshot:{classroom:true,phase:'playing'}});y.store.leave();assert.equal(y.calls.length,0);});
test('student and host recovery preserve leading-zero codes and never run on configure',async()=>{const x=setup();x.store.mode('recover');x.store.field('code','012345');x.store.field('recoveryCode','001234');await x.store.submit();assert.deepEqual(x.calls[0],['recover','012345','001234']);const y=setup('#class-recover');y.store.field('recoveryRoom','000123');y.store.field('classRecovery','012300');y.store.refresh();assert.equal(y.calls.length,0);await y.store.submit();assert.deepEqual(y.calls[0],['recover','000123','012300']);});
test('real RoomClient lost-success retry uses identical payload and returns the original room',async()=>{const server=new RoomStore(),client=new RoomClient({storage:null}),calls=[];let lose=true,route='#group';client.start=()=>{};client.request=async(path,options)=>{calls.push(JSON.stringify(options.body));const value=server.create(options.body);if(lose){lose=false;throw new Error('lost response');}return value;};const x=setup();x.bridge.read=()=>client;x.bridge.hash=()=>route;x.bridge.navigate=h=>{route=h;};x.bridge.enter=(...args)=>client.enter(...args);x.bridge.retry=()=>client.retry();const store=createEntryStore(x.bridge);client.subscribe(()=>store.configure());store.mode('create');store.work('honggildong-v3');store.field('nickname','복구검증');await store.submit();assert(client.pending);assert.equal(Object.keys(server.rooms).length,1);store.close();await store.retry();assert.equal(route,'#room');assert.equal(client.pending,null);assert.equal(calls[0],calls[1]);assert.equal(Object.keys(server.rooms).length,1);client.forget();});
for(const episode of ['palace-draft-v4','honggildong-v3','happy-prince-v1','everlasting-shirt-v1','emperor-clothes-v1'])test(`${episode}: real class info and join preserve existing activity/writing/roster editions`,async()=>{const server=new RoomStore(),created=createClassroom(server,{episode,role:episode==='palace-draft-v4'?'rabbit':episode==='honggildong-v3'?'gildong':episode==='happy-prince-v1'?'prince-statue':episode==='everlasting-shirt-v1'?'shirt-changnam':'emperor-minister',groups:1,requestId:crypto.randomUUID()}),code=created.snapshot.code,x=setup(`#class:${code}`);x.bridge.request=async()=>classroomInfo(server,code);let args;x.bridge.enter=async(...a)=>{args=a;return true;};await x.store.submit();const info=x.store.getSnapshot().info;assert(info);x.store.field('className','새친구');x.store.field('group','1');await x.store.submit();assert.deepEqual(args,['class','새친구',code,null,undefined,1,info.activityVersion,info.writingVersion,info.rosterVersion]);});

test('class lookup network errors are readable and allow a corrected code without a pending POST',async()=>{const x=setup('#class:012345');x.bridge.request=async()=>{throw new TypeError('Failed to fetch');};await x.store.submit();assert.match(x.store.getSnapshot().error,/수업에 연결하지 못했어요/);assert.equal(x.store.getSnapshot().locked,false);x.store.field('classCode','001234');x.bridge.request=async()=>({code:'001234',episode:'palace-draft-v4',role:'rabbit',groups:[{number:1,count:0,open:true}]});await x.store.submit();assert.equal(x.store.getSnapshot().kind,'class-join');assert.equal(x.store.getSnapshot().error,'');assert.equal(x.input.pending,null);});

test('returning to the friend entry opens the menu and keeps an unsent nickname', () => {
 const { store, route } = setup();
 store.mode('create');
 store.field('nickname', '토끼');
 route('#class');
 route('#group');
 assert.equal(store.getSnapshot().mode, 'choose');
 assert.equal(store.getSnapshot().draft.nickname, '토끼');
});
