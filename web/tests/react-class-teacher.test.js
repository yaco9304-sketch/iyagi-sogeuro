import test from 'node:test';
import assert from 'node:assert/strict';
import {RoomStore} from '../server/room-store.js';
import {createServer} from '../server.js';
import {episodes} from '../dist/episode-registry.js';
import {dialogueForRole} from '../dist/dialogue-activity.js';
import {createClassTeacherStore} from '../src/services/class-teacher-store.ts';
import {parseClassSession,parseClassWriting,classTeacherSessionKey} from '../src/contracts/class-teacher.ts';
const memory=()=>{const m=new Map();return{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k),m};};
async function fixture(t,disk=memory()){
 const backend=new RoomStore(),server=createServer({store:backend});await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin=`http://127.0.0.1:${server.address().port}`,posts=[],uis=[];let lose='',gate=null;
 const fetcher=async(path,init)=>{if(init?.method==='POST')posts.push({path,body:JSON.parse(init.body)});const response=await fetch(origin+path,init);if(gate&&(gate.method??'GET')===init?.method){const g=gate;gate=null;g.enter();await g.wait;}if(lose===path&&init?.method==='POST'){lose='';throw new TypeError('accepted response lost');}return response;};
 const make=(storage=disk)=>{const ui=createClassTeacherStore({storage:()=>storage,fetcher,confirmAction:()=>true});ui.start();ui.activate();uis.push(ui);return ui;};
 t.after(async()=>{uis.forEach(u=>u.dispose());server.closeAllConnections();await new Promise(r=>server.close(r));});
 return{backend,origin,posts,disk,make,lose(path){lose=path;},gate(method='GET'){let enter,release;const entered=new Promise(r=>enter=r),wait=new Promise(r=>release=r);gate={enter,wait,method};return{entered,release};}};
}
for(const work of episodes)for(const role of work.roles)test(`${work.id}/${role.id}: typed teacher creates the current frozen class without implicit form posts`,async t=>{const f=await fixture(t),ui=f.make();ui.form('episode',work.id);ui.form('role',role.id);ui.form('groups','1');assert.equal(f.posts.length,0);await ui.create();const s=ui.getSnapshot();assert(s.session);assert.equal(s.snapshot.episode,work.id);assert.equal(s.snapshot.role,role.id);assert.equal(s.snapshot.groups.length,1);const definition=dialogueForRole(work.id,role.id);assert.equal(s.snapshot.activityVersion,definition?.activityVersion??'');assert.equal(s.snapshot.writingVersion,definition?'class-writing-v1':'class-reading-writing-v1');assert.match(s.session.teacherKey,/^[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}$/);assert(!JSON.stringify(s.snapshot).includes(s.session.teacherKey));assert.equal(JSON.parse(f.disk.getItem(classTeacherSessionKey)).pending,null);});
test('lost accepted creation and reload keep the exact original request id and body',async t=>{const f=await fixture(t),a=f.make();a.form('groups','1');f.lose('/api/classes');await a.create();assert.equal(Object.keys(f.backend.classrooms).length,1);const pending=structuredClone(a.getSnapshot().pending);a.dispose();const b=f.make();assert.deepEqual(b.getSnapshot().pending,pending);assert.equal(f.posts.length,1);await b.retry();assert.equal(Object.keys(f.backend.classrooms).length,1);assert.deepEqual(f.posts[1],f.posts[0]);assert(b.getSnapshot().session);});
test('lost teacher recovery is retryable and revokes the former teacher without exposing its writing',async t=>{const f=await fixture(t),a=f.make();a.form('groups','1');await a.create();const own=a.getSnapshot().session,b=f.make(memory());b.form('code',own.code);b.form('key',own.teacherKey);f.lose(`/api/classes/${own.code}/teacher`);await b.recover();assert(b.getSnapshot().pending);const request=f.posts.at(-1);await b.retry();assert.deepEqual(f.posts.at(-1),request);assert.notEqual(b.getSnapshot().session.token,own.token);await a.refresh();assert(a.getSnapshot().revoked);assert.equal(a.getSnapshot().writing,null);assert.equal(a.getSnapshot().feedbacks.length,0);});
test('a late class read cannot restore a forgotten session or override a newer command',async t=>{const f=await fixture(t),u=f.make();u.form('groups','1');await u.create();const gate=f.gate(),poll=u.refresh();await gate.entered;u.forget();gate.release();await poll;assert.equal(u.getSnapshot().session,null);assert.equal(u.getSnapshot().snapshot,null);assert.equal(u.getSnapshot().writing,null);await u.create();const older=f.gate(),before=u.refresh();await older.entered;await u.command({type:'close'});assert(u.getSnapshot().snapshot.closed);older.release();await before;assert(u.getSnapshot().snapshot.closed);});
test('closing a workspace stops class polling and does not mutate remembered requests',async t=>{const f=await fixture(t),u=f.make();u.form('groups','1');await u.create();const saved=f.disk.getItem(classTeacherSessionKey);u.stop();await u.refresh();assert.equal(f.disk.getItem(classTeacherSessionKey),saved);const posts=f.posts.length;u.form('groups','2');await u.create();assert.equal(f.posts.length,posts);u.start();});
test('unreadable saved credentials are preserved and invalid groups do not send requests',async t=>{const disk=memory();disk.setItem(classTeacherSessionKey,'{broken');const f=await fixture(t,disk),u=f.make();assert(u.getSnapshot().error);u.form('groups','0');await u.create();assert.equal(f.posts.length,0);assert.equal(disk.getItem(classTeacherSessionKey),'{broken');});
test('legacy pending bodies retain optional fields, and writing documents retain opaque export metadata',()=>{const body={episode:'happy-prince-v1',role:'prince-swallow',groups:1,activityVersion:'literary-class-v2',requestId:crypto.randomUUID()};const s=parseClassSession({session:null,pending:{path:'/api/classes',body}});assert.equal(s.pending.body,body);assert.equal(JSON.stringify(s.pending.body),JSON.stringify(body));const raw={deleted:false,expiresAt:1,opaque:'kept',records:[{round:'r',participant:'p',nickname:'나',group:1,revision:1,speeches:[],reflections:[],unknown:{original:true}}]},parsed=parseClassWriting(raw);assert.equal(parsed.document,raw);assert.equal(parsed.records[0].document,raw.records[0]);parsed.records[0].document.feedback={revision:1,writingRevision:1,text:'의견'};assert.equal(raw.records[0].feedback.text,'의견');assert.equal(raw.records[0].unknown.original,true);});

test('accepted writing deletion clears cached private writing even when the workspace closes before its response',async t=>{const f=await fixture(t),u=f.make();u.form('groups','1');await u.create();await u.command({type:'close'});await u.writingAction('load');assert(u.getSnapshot().writing);const gate=f.gate('POST'),deletion=u.writingAction('delete');await gate.entered;u.stop();gate.release();await deletion;assert.equal(u.getSnapshot().writing,null);assert.deepEqual(u.getSnapshot().feedbacks,[]);assert.equal(u.getSnapshot().writingLoading,false);u.start();await u.writingAction('load');assert.equal(u.getSnapshot().writing.deleted,true);});

test('a delayed writing response cannot restore records deleted in a second tab',async t=>{
 const f=await fixture(t),u=f.make();
 u.form('groups','1');
 await u.create();
 await u.command({type:'close'});
 await u.writingAction('load');
 assert.equal(u.getSnapshot().writing.deleted,false);
 const gate=f.gate(),oldRead=u.writingAction('load');
 await gate.entered;
 try {
  const {code,token}=u.getSnapshot().session;
  const response=await fetch(f.origin+'/api/classes/'+code+'/writing/delete',{
   method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},
   body:JSON.stringify({requestId:crypto.randomUUID()})
  });
  assert(response.ok);
  await u.refresh();
  assert(u.getSnapshot().snapshot.writingDeleted);
 } finally {gate.release();}
 await oldRead;
 assert.equal(u.getSnapshot().writing,null);
 assert.equal(u.getSnapshot().writingLoading,false);
 await u.writingAction('load');
 assert.equal(u.getSnapshot().writing.deleted,true);
});
