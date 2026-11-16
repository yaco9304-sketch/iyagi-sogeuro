import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
test('separate teacher origin reaches the shared API; unrelated origins remain blocked', async t=>{
 const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 t.after(()=>{server.closeAllConnections();return new Promise(r=>server.close(r));});
 const base=`http://127.0.0.1:${server.address().port}`;
 const body={episode:'palace-draft-v4',role:'rabbit',groups:1,activityVersion:'ensemble-v1',writingVersion:'ensemble-writing-v1',teacherKey:'ABCD-EFGH-JKMN',requestId:crypto.randomUUID()};
 const send=origin=>fetch(base+'/api/classes',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(body)});
 assert.equal((await send('https://unrelated.invalid')).status,403);
 const allowed=await send('https://iyagi-sogeuro-teacher.vercel.app');assert.equal(allowed.status,201);
 const value=await allowed.json();assert(value.token);assert.equal(value.snapshot.episode,body.episode);
 const unauthorized=await fetch(base+`/api/classes/${value.snapshot.code}/writing`,{headers:{origin:'https://iyagi-sogeuro-teacher.vercel.app'}});assert.equal(unauthorized.status,401);
});
