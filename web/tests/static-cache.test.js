import test from 'node:test';
import assert from 'node:assert/strict';
import {readdir} from 'node:fs/promises';
import {createServer} from '../server.js';
import {RoomStore} from '../server/room-store.js';
test('static conditional requests preserve byte ranges and private API responses',async()=>{
 const server=createServer({store:new RoomStore()});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const root=`http://127.0.0.1:${server.address().port}`;
 try {
  const first=await fetch(root+'/story-app.js');const original=await first.text(),etag=first.headers.get('etag');assert(etag);assert.equal(first.status,200);
  assert.equal(first.headers.get('cache-control'),'no-cache');
  const shared=(await readdir(new URL('../dist/react/',import.meta.url))).find(name=>/^shared-[A-Z0-9]+\.js$/.test(name));
  assert(shared);
  const bundle=await fetch(root+'/react/'+shared,{method:'HEAD'});
  assert.equal(bundle.status,200);
  assert.equal(bundle.headers.get('cache-control'),'public, max-age=31536000, immutable');
  for(const match of [etag,'W/'+etag,'"other", '+etag,'*']){
   const res=await fetch(root+'/story-app.js',{headers:{'If-None-Match':match}});assert.equal(res.status,304);assert.equal(await res.text(),'');
  }
  const fresh=await fetch(root+'/story-app.js',{headers:{'If-None-Match':'"old"'}});assert.equal(fresh.status,200);
  const partial=await fetch(root+'/story-app.js',{headers:{Range:'bytes=0-9','If-Range':etag}});assert.equal(partial.status,206);assert.equal((await partial.arrayBuffer()).byteLength,10);
  for(const stale of ['"old"','W/'+etag]){const res=await fetch(root+'/story-app.js',{headers:{Range:'bytes=0-9','If-Range':stale}});assert.equal(res.status,200);assert.equal(await res.text(),original);}
  const bad=await fetch(root+'/story-app.js',{headers:{Range:'bytes=999999999-'}});assert.equal(bad.status,416);
  const head=await fetch(root+'/story-app.js',{method:'HEAD',headers:{Range:'bytes=0-9'}});assert.equal(head.status,200);assert.equal(head.headers.get('etag'),etag);assert.equal(await head.text(),'');
  const api=await fetch(root+'/api/rooms/000000');assert.equal(api.headers.get('cache-control'),'no-store');assert.equal(api.headers.get('etag'),null);
 }finally{server.closeAllConnections();await new Promise(r=>server.close(r));}
});
