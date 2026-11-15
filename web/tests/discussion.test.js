import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, readFileSync, writeFileSync, rmSync, existsSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { RoomStore } from '../server/room-store.js';
import { encodeCloudStore, decodeCloudStore } from '../server/cloud-store.js';
import { createServer } from '../server.js';
import { episodes } from '../dist/episode-registry.js';
import { createAttempt, submitAction, advance, programAction, historyOf } from '../dist/story-engine.js';
import { replayDiscussion, validateDiscussionEpisode, choiceScene } from '../dist/discussion-engine.js';
import { DiscussionRecords, discussionStorageKey } from '../dist/discussion-records.js';
import { seedLegacyRoom } from './legacy-room.js';
function setup(options = {}, episode = episodes[0], role = episode.roles[0].id) {
  const store = new RoomStore(options), input = name => ({ nickname: name, protocol: 4, requestId: randomUUID(), episode: episode.id });
  const a = store.create(input('하나')), code = a.snapshot.code, tokens = [a.token];
  for (const name of ['둘', '셋', '넷']) { const body = input(name); delete body.episode; tokens.push(store.join(code, body).token); }
  const get = i => store.get(code, tokens[i], 4);
  const body = (i, type, fields = {}) => { const s = get(i); return { protocol: 4, activityVersion: s.activityVersion, instanceId: s.instanceId, contentDigest: s.contentDigest, requestId: randomUUID(), round: s.round, beat: s.beat, configEpoch: s.configEpoch, type, ...fields }; };
  const send = (i, type, fields) => store.command(code, tokens[i], body(i, type, fields));
  if (role !== episode.roles[0].id) send(0, 'set-role', { role });
  for (let i = 0; i < 4; i++) send(i, 'ready', { ready: true }); send(0, 'start');
  const choices = choiceScene(episode.id, role).choices.map(item => item.id);
  const first = () => { for (let i = 0; i < 4; i++) send(i, 'first', { action: choices[i % choices.length] }); };
  const final = () => { first(); for (let i = 0; i < 4; i++) send(i, 'discussion-done'); send(0, 'open-final'); for (let i = 0; i < 4; i++) send(i, 'final', { action: choices[(i + 1) % choices.length] }); };
  return { store, code, tokens, get, body, send, choices, first, final };
}
test('pure replay matches solo engine for both works, every role and choice', () => {
  for (const episode of episodes) {
    assert(validateDiscussionEpisode(episode));
    assert(!validateDiscussionEpisode({ ...episode, scenes: episode.scenes.slice(1) }));
    for (const role of episode.roles) for (const choice of choiceScene(episode.id, role.id).choices) {
      let solo = createAttempt('solo', role.id, null, episode.id);
      while (solo.stage !== 'compare') { const scene = episode.scenes[solo.actions.length]; solo = advance(submitAction(solo, scene.actor === role.id ? choice.id : programAction(solo))); }
      const replay = replayDiscussion(episode.id, role.id, choice.id);
      assert.deepEqual(replay.actions, solo.actions); assert.deepEqual(historyOf(replay), historyOf(solo));
    }
  }
});
test('concurrent submissions use round and beat, explicit confirmation gates, exact retries', () => {
  const f = setup(), commands = [0, 1, 2, 3].map(i => f.body(i, 'first', { action: f.choices[i % 2] }));
  commands.forEach((body, i) => f.store.command(f.code, f.tokens[i], body));
  assert.equal(f.get(0).stage, 'discuss'); assert.equal(f.get(0).current.firstChoices.length, 4);
  assert.equal(f.store.command(f.code, f.tokens[0], commands[0]).stage, 'discuss');
  assert.throws(() => f.store.command(f.code, f.tokens[0], { ...commands[0], action: f.choices[1] }), /이미 쓴/);
  assert.throws(() => f.send(0, 'open-final'));
  [0, 1, 2, 3].forEach(i => f.send(i, 'discussion-done')); f.send(0, 'open-final');
  assert.throws(() => f.store.command(f.code, f.tokens[0], { ...commands[0], requestId: randomUUID() }));
  const finals = [0, 1, 2, 3].map(i => f.body(i, 'final', { action: f.choices[(i + 1) % 2] }));
  finals.forEach((body, i) => f.store.command(f.code, f.tokens[i], body));
  assert.equal(f.get(0).stage, 'branch'); assert.equal(f.get(0).current.paths, undefined);
  [0, 1, 2, 3].forEach(i => f.send(i, 'read'));
  assert.equal(f.get(0).stage, 'compare'); assert.equal(f.get(0).current.paths.length, 4);
  assert.throws(() => f.send(0, 'open-wrap')); [0, 1, 2, 3].forEach(i => f.send(i, 'compare-done')); f.send(0, 'open-wrap');
  assert.equal(f.get(0).stage, 'wrap'); assert.throws(() => f.send(0, 'next-round'));
});
test('differential privacy: changing another first/final cannot alter own GET, POST retry or archive', () => {
  const f = setup();
  f.send(1, 'first', { action: f.choices[0] });
  const before = f.get(0), id = f.get(1).me;
  f.store.rooms[f.code].submissions[id].first.action = f.choices[1];
  assert.deepEqual(f.get(0), before);
  f.send(0, 'first', { action: f.choices[0] }); f.send(2, 'first', { action: f.choices[0] }); f.send(3, 'first', { action: f.choices[0] });
  [0, 1, 2, 3].forEach(i => f.send(i, 'discussion-done')); f.send(0, 'open-final');
  const request = f.body(0, 'final', { action: f.choices[0] }); f.store.command(f.code, f.tokens[0], request); f.send(1, 'final', { action: f.choices[0] });
  const a = f.get(0), retry = f.store.command(f.code, f.tokens[0], request);
  f.store.rooms[f.code].submissions[id].final.action = f.choices[1];
  assert.deepEqual(f.get(0), a); assert.deepEqual(f.store.command(f.code, f.tokens[0], request), retry);
  const archive = f.send(0, 'abort-round'); assert.equal(archive.records.at(-1).aborted, true); assert.equal(archive.records.at(-1).attempt, undefined);
  const archived = f.store.rooms[f.code].archivedRounds[0], hidden = f.get(0); archived.submissions[id].final.action = f.choices[0]; assert.deepEqual(f.get(0), hidden);
  const forbidden = new Set(['token', 'joinKey', 'receipts', 'recoveries', 'requestId', 'acceptedAt', 'memo', 'reflection', 'reading', 'stance']);
  function scan(value, key = '') { if (forbidden.has(key)) { assert(['memo', 'reflection', 'stance'].includes(key) && value === '', key); } if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) scan(v, k); }
  scan(f.get(0));
  assert.throws(() => f.send(0, 'ready', { ready: true, memo: 'secret' }), /형식/);
});
test('last first/final write failure does not publish or lose receipt; retry commits once', () => {
  const f = setup(); [0, 1, 2].forEach(i => f.send(i, 'first', { action: f.choices[0] }));
  const body = f.body(3, 'first', { action: f.choices[1] }), before = f.get(0), persist = f.store.persist;
  f.store.persist = () => { throw Error('disk full'); };
  assert.throws(() => f.store.command(f.code, f.tokens[3], body), /disk full/); assert.deepEqual(f.get(0), before);
  f.store.persist = persist; f.store.command(f.code, f.tokens[3], body); assert.equal(f.get(0).stage, 'discuss');
  [0, 1, 2, 3].forEach(i => f.send(i, 'discussion-done')); f.send(0, 'open-final'); [0, 1, 2].forEach(i => f.send(i, 'final', { action: f.choices[0] }));
  const final = f.body(3, 'final', { action: f.choices[1] }), last = f.get(0); f.store.persist = () => { throw Error('disk full'); };
  assert.throws(() => f.store.command(f.code, f.tokens[3], final)); assert.deepEqual(f.get(0), last); f.store.persist = persist;
  f.store.command(f.code, f.tokens[3], final); assert.equal(f.get(0).stage, 'branch');
});
test('abort is always incomplete, preserves final only with no first fallback and no path before branch', () => {
  const first = setup(); first.send(0, 'first', { action: first.choices[0] }); const one = first.send(0, 'abort-round').records[0];
  assert(one.aborted); assert.equal(one.final, null); assert.equal(one.attempt, undefined);
  const all = setup(); all.final(); const record = all.send(0, 'abort-round').records[0]; assert(record.aborted); assert(record.branchReached); assert.equal(record.attempt.actions.length, 4);
  assert.equal(all.get(0).current, null);
});
test('recovery is one-use, hashed, expiry-bound, rotates old token and preserves round state', () => {
  let time = 0; const f = setup({ clock: () => time }); f.send(1, 'first', { action: f.choices[1] });
  const player = f.get(1).me, oldToken = f.tokens[1]; time = 13001; f.get(0);
  const before = structuredClone(f.store.rooms[f.code]), response = f.send(0, 'reclaim-seat', { player });
  assert(response.recoveryCode); assert(!JSON.stringify(f.store.rooms).includes(response.recoveryCode));
  assert(!f.get(0).recoveryCode); assert.equal(f.get(0).paused, false);
  const recovered = f.store.join(f.code, { protocol: 4, requestId: randomUUID(), recoveryCode: response.recoveryCode });
  assert.equal(recovered.snapshot.me, player); assert.equal(recovered.snapshot.stage, before.stage); assert.equal(recovered.snapshot.beat, before.beat); assert.equal(recovered.snapshot.current.first, f.choices[1]);
  assert.throws(() => f.store.get(f.code, oldToken, 4), e => e.status === 401);
  assert.throws(() => f.store.join(f.code, { protocol: 4, requestId: randomUUID(), recoveryCode: response.recoveryCode }));
  f.tokens[1] = recovered.token; time += 13001; f.get(0); const newer = f.send(0, 'reclaim-seat', { player });
  f.get(1); assert.throws(() => f.store.join(f.code, { protocol: 4, requestId: randomUUID(), recoveryCode: newer.recoveryCode }));
});
test('recovery reissue, expiry, attempts, disk failure and disconnected lobby remove', () => {
  let time = 0; const f = setup({ clock: () => time }); const id = f.get(1).me; time = 13000; f.get(0);
  const first = f.send(0, 'reclaim-seat', { player: id }).recoveryCode, second = f.send(0, 'reclaim-seat', { player: id }).recoveryCode;
  const recover = code => f.store.join(f.code, { protocol: 4, requestId: randomUUID(), recoveryCode: code });
  assert.throws(() => recover(first));
  time += 300001; f.get(0); assert.throws(() => recover(second));
  const third = f.send(0, 'reclaim-seat', { player: id }).recoveryCode; for (let i = 0; i < 5; i++) assert.throws(() => recover('wrong'));
  assert.throws(() => recover(third));
  time += 60000; assert.equal(recover(third).snapshot.me, id);
  time += 13001; f.get(0);
  for (let i = 0; i < 5; i++) assert.throws(() => recover('wrong'));
  const valid = f.send(0, 'reclaim-seat', { player: id }).recoveryCode, persist = f.store.persist;
  f.store.persist = () => { throw Error('disk full'); }; assert.throws(() => recover(valid)); f.store.persist = persist;
  assert.equal(recover(valid).snapshot.me, id);
  f.send(0, 'abort-round'); assert.throws(() => f.send(0, 'remove', { player: id })); time += 13000; f.get(0);
  assert.equal(f.send(0, 'remove', { player: id }).players.length, 3);
});
test('O7: five failures and locked valid codes never write or extend the fixed room window', () => {
  let time = 0; const f = setup({ clock: () => time }), id = f.get(1).me;
  time = 13001; f.get(0);
  const code = f.send(0, 'reclaim-seat', { player: id }).recoveryCode;
  f.send(0, 'reclaim-seat', { player: f.store.rooms[f.code].players[2].id });
  const room = structuredClone(f.store.rooms[f.code]);
  let commits = 0, persists = 0;
  const commit = f.store.commit, persist = f.store.persist;
  f.store.commit = function (next) { commits++; return commit.call(this, next); };
  f.store.persist = function (next) { persists++; return persist.call(this, next); };
  const recover = recoveryCode => f.store.join(f.code, { protocol: 4, requestId: randomUUID(), recoveryCode });
  const reject = recoveryCode => {
    assert.throws(() => recover(recoveryCode), e => e.status === 400 && e.message === '방과 복구코드를 확인해 주세요.');
    assert.deepEqual(f.store.rooms[f.code], room); assert.equal(commits, 0); assert.equal(persists, 0);
  };
  for (const bad of ['wrong', '', null, 'x'.repeat(33), '9999999']) reject(bad);
  assert.deepEqual(f.store.recoveryAttempts.get(f.code), { startedAt: time, failures: 5 });
  reject(code); time += 59999; reject(code);
  assert.deepEqual(f.store.recoveryAttempts.get(f.code), { startedAt: 13001, failures: 5 });
  time++; const recovered = recover(code);
  assert.equal(recovered.snapshot.me, id); assert.equal(commits, 1); assert.equal(persists, 1);
  assert.equal(f.store.recoveryAttempts.has(f.code), false);
  assert.equal(f.store.rooms[f.code].version, room.version + 1);
});
test('file v1 backup, unsupported file preservation and restart with explicit resume', () => {
  const dir = mkdtempSync(join(tmpdir(), 'iyagi-p16-')), file = join(dir, 'rooms.json');
  try {
    const old = JSON.stringify({ version: 1, rooms: {} }); writeFileSync(file, old); const f = setup({ file }); assert.equal(readFileSync(join(dir, readdirSync(dir).find(name => name.endsWith('.bak'))), 'utf8'), old);
    f.send(0, 'first', { action: f.choices[0] }); const restarted = new RoomStore({ file }); const restored = restarted.get(f.code, f.tokens[0], 4); assert(restored.paused); assert.equal(restored.pauseReason, 'server-restart'); assert.equal(restored.current.first, f.choices[0]);
    const current = f.body(0, 'resume'); restarted.command(f.code, f.tokens[0], current); assert.equal(restarted.get(f.code, f.tokens[0], 4).paused, false);
    const future = JSON.stringify({ version: 99, rooms: {} }); writeFileSync(file, future); assert.throws(() => new RoomStore({ file })); assert.equal(readFileSync(file, 'utf8'), future);
  } finally { rmSync(dir, { recursive: true }); }
});
test('v4 read/write negotiation, no silent edition fallback, private fields rejected at HTTP boundary', async () => {
  const f = setup(), server = createServer({ store: f.store }); await new Promise(resolve => server.listen(0, '127.0.0.1', resolve)); const url = `http://127.0.0.1:${server.address().port}`;
  try {
    const headers = { Authorization: `Bearer ${f.tokens[0]}` }; assert.equal((await fetch(`${url}/api/rooms/${f.code}`, { headers })).status, 409);
    assert.equal((await fetch(`${url}/api/rooms/${f.code}?protocol=4`, { headers })).status, 200);
    assert.throws(() => f.store.create({ protocol: 4, requestId: randomUUID(), nickname: '가', episode: 'missing' }));
    const body = f.body(0, 'first', { action: f.choices[0], reflection: 'never share' });
    assert.equal((await fetch(`${url}/api/rooms/${f.code}/commands`, { method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })).status, 400);
  } finally { await new Promise(resolve => server.close(resolve)); }
});
test('v2 personal records preserve local text, internal parents, first-only export boundary and v1 bytes', () => {
  const map = new Map([['iyagi-attempts-v1', 'old exact bytes']]), storage = { getItem: key => map.get(key) ?? null, setItem: (key, value) => map.set(key, value) }, records = new DiscussionRecords(storage), f = setup();
  f.send(0, 'first', { action: f.choices[0] }); records.merge(f.get(0)); assert.equal(records.attempts[0].actions.length, 0); records.attempts[0].memo = 'local'; records.save();
  f.send(0, 'abort-round'); records.merge(f.get(0)); assert.equal(records.attempts[0].memo, 'local'); assert(records.attempts[0].discussion.aborted); assert.equal(map.get('iyagi-attempts-v1'), 'old exact bytes');
  assert(new DiscussionRecords(storage).attempts[0].memo === 'local');
  storage.setItem(discussionStorageKey, JSON.stringify({ version: 2, attempts: [...records.attempts, { bad: true }] }));
  const restored = new DiscussionRecords(storage); assert.equal(restored.attempts.length, 1); assert([...map.keys()].some(key => key.includes('-recovery-')));
  storage.setItem = () => { throw Error('quota'); }; assert.equal(restored.save(), false); assert(restored.blocked);
});

for (const stageName of ['first', 'discuss', 'final', 'branch', 'compare', 'wrap']) {
  test(`${stageName}: reload projection, host disconnect/restart, recovery and abort preserve the exact round`, () => {
    const directory=mkdtempSync(join(tmpdir(),'p16-stage-')),file=join(directory,'rooms.json');let now=0;
    try {
      const f=setup({file,clock:()=>now});
      if(stageName!=='first')f.first();
      if(!['first','discuss'].includes(stageName)){for(let i=0;i<4;i++)f.send(i,'discussion-done');f.send(0,'open-final');}
      if(['branch','compare','wrap'].includes(stageName))for(let i=0;i<4;i++)f.send(i,'final',{action:f.choices[i%2]});
      if(['compare','wrap'].includes(stageName))for(let i=0;i<4;i++)f.send(i,'read');
      if(stageName==='wrap'){for(let i=0;i<4;i++)f.send(i,'compare-done');f.send(0,'open-wrap');f.send(0,'done');}
      const original=f.get(0);assert.equal(original.stage,stageName);assert.deepEqual(f.get(0),original);
      now+=13001;const paused=f.get(1);assert(paused.paused);assert.equal(paused.pauseReason,'host-offline');f.send(0,'resume');
      f.get(0);const id=f.get(2).me;now+=13001;f.get(0);
      const response=f.send(0,'reclaim-seat',{player:id});assert.match(response.recoveryCode,/^\d{6}$/);
      const generation=f.store.rooms[f.code].version;const retry=f.store.command;
      const recovered=f.store.join(f.code,{protocol:4,requestId:randomUUID(),recoveryCode:response.recoveryCode});assert.equal(recovered.snapshot.me,id);assert.equal(recovered.snapshot.stage,stageName);assert.equal(f.store.rooms[f.code].version,generation+1);
      assert.throws(()=>f.store.get(f.code,f.tokens[2],4),e=>e.status===401&&e.message.includes('다른 기기로'));f.tokens[2]=recovered.token;
      const restarted=new RoomStore({file,clock:()=>now});const current=restarted.get(f.code,f.tokens[0],4);assert.equal(current.stage,stageName);assert.equal(current.round,original.round);assert(current.paused);assert.equal(current.pauseReason,'server-restart');
      const send=(type,fields={})=>restarted.command(f.code,f.tokens[0],{...f.body(0,type,fields),beat:current.beat});send('resume');
      const aborted=send('abort-round'),last=aborted.records.at(-1);assert(last.aborted);assert.equal(last.done,stageName==='wrap');assert.equal(last.branchReached,['branch','compare','wrap'].includes(stageName));
      if(!last.branchReached)assert.equal(last.attempt,undefined);
      assert.equal(aborted.phase,'lobby');assert.notEqual(aborted.round,original.round);
    } finally {rmSync(directory,{recursive:true});}
  });
}
test('last read, abort and token rotation write failures are atomic; done survives subsequent interruption',()=>{
 let time=0;const f=setup({clock:()=>time});f.final();[0,1,2].forEach(i=>f.send(i,'read'));
 const body=f.body(3,'read'),before=f.get(0),persist=f.store.persist;f.store.persist=()=>{throw Error('disk full');};assert.throws(()=>f.store.command(f.code,f.tokens[3],body));assert.deepEqual(f.get(0),before);f.store.persist=persist;f.store.command(f.code,f.tokens[3],body);
 for(let i=0;i<4;i++)f.send(i,'compare-done');f.send(0,'open-wrap');f.send(0,'done');
 const log=new DiscussionRecords({getItem:()=>null,setItem:()=>{}});log.merge(f.get(0));assert.equal(log.attempts[0].stage,'finish');
 const abort=f.body(0,'abort-round'),previous=f.get(0);f.store.persist=()=>{throw Error('disk full');};assert.throws(()=>f.store.command(f.code,f.tokens[0],abort));assert.deepEqual(f.get(0),previous);f.store.persist=persist;log.merge(f.store.command(f.code,f.tokens[0],abort));assert.equal(log.attempts[0].stage,'finish');assert(log.attempts[0].discussion.aborted);
});
test('last role compares only the selected scene and never accepts an earlier shared compare page',()=>{
 const episode=episodes[1],role=episode.roles.at(-1).id,f=setup({},episode,role);f.final();for(let i=0;i<4;i++)f.send(i,'read');assert.equal(f.get(0).current.page,3);assert.throws(()=>f.send(0,'compare-page',{page:2}),e=>e.status===400);assert.equal(f.send(0,'compare-page',{page:3}).current.page,3);
});

test('HTTP simultaneous first/final submissions and duplicate requests each advance the beat exactly once', async()=>{
 const f=setup(),server=createServer({store:f.store});await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin=`http://127.0.0.1:${server.address().port}`;
 const post=(i,body)=>fetch(`${origin}/api/rooms/${f.code}/commands`,{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${f.tokens[i]}`},body:JSON.stringify(body)});
 try{
  const first=[0,1,2,3].map(i=>f.body(i,'first',{action:f.choices[i%2]})),beat=f.get(0).beat;
  const responses=await Promise.all(first.map((b,i)=>post(i,b)));assert(responses.every(r=>r.status===200));const outputs=await Promise.all(responses.map(r=>r.json()));assert.equal(f.get(0).beat,beat+1);assert.equal(f.get(0).stage,'discuss');
  assert.equal(outputs.filter(value=>value.snapshot.current.firstChoices).length,1);for(const value of outputs)assert.equal(value.snapshot.current.paths,undefined);
  await Promise.all(first.map((b,i)=>post(i,b)));assert.equal(f.get(0).beat,beat+1);
  for(let i=0;i<4;i++)f.send(i,'discussion-done');f.send(0,'open-final');const nextBeat=f.get(0).beat;
  const final=[0,1,2,3].map(i=>f.body(i,'final',{action:f.choices[(i+1)%2]}));const finalResponses=await Promise.all(final.map((b,i)=>post(i,b)));assert(finalResponses.every(r=>r.status===200));for(const r of finalResponses)assert.equal((await r.json()).snapshot.current.paths,undefined);assert.equal(f.get(0).beat,nextBeat+1);
  await Promise.all(final.map((b,i)=>post(i,b)));assert.equal(f.get(0).beat,nextBeat+1);
 }finally{await new Promise(r=>server.close(r));}
});

test('first and final privacy across GET, command retry/error, create retry, join retry and aborted archives',()=>{
 for(const kind of ['first','final'])for(const observer of [0,2]){
  const f=setup();if(kind==='final'){f.first();for(let i=0;i<4;i++)f.send(i,'discussion-done');f.send(0,'open-final');}
  f.send(1,kind,{action:f.choices[0]});const own=f.body(observer,kind,{action:f.choices[0]});f.store.command(f.code,f.tokens[observer],own);
  const room=f.store.rooms[f.code],other=room.players[1].id,player=room.players[observer];
  const creation={protocol:4,requestId:room.createKey,nickname:room.players[0].nickname,episode:room.episode};
  const joining={protocol:4,requestId:player.joinKey,nickname:player.nickname};
  const error=()=>{try{f.store.command(f.code,f.tokens[observer],{...own,action:'invalid'});}catch(e){return{status:e.status,message:e.message};}};
  const project=()=>({get:f.get(observer),retry:f.store.command(f.code,f.tokens[observer],own),create:f.store.create(creation).snapshot,join:f.store.join(f.code,joining).snapshot,error:error()});
  const before=project();room.submissions[other][kind].action=f.choices[1];assert.deepEqual(project(),before);
  f.send(0,'abort-round');const archive=f.get(observer);f.store.rooms[f.code].archivedRounds[0].submissions[other][kind].action=f.choices[0];assert.deepEqual(f.get(observer),archive);
 }
});

test('O7: reissue resets only after persistence; a failed reissue keeps the old code and lock', () => {
  let time = 0; const f = setup({ clock: () => time }), id = f.get(1).me;
  time = 13001; f.get(0);
  const old = f.send(0, 'reclaim-seat', { player: id }).recoveryCode;
  const recover = code => f.store.join(f.code, { protocol: 4, requestId: randomUUID(), recoveryCode: code });
  for (let i = 0; i < 5; i++) assert.throws(() => recover('wrong'));
  const request = f.body(0, 'reclaim-seat', { player: id }), room = structuredClone(f.store.rooms[f.code]);
  const attempts = structuredClone(f.store.recoveryAttempts.get(f.code)), persist = f.store.persist;
  f.store.persist = () => { throw Error('disk full'); };
  assert.throws(() => f.store.command(f.code, f.tokens[0], request), /disk full/);
  assert.deepEqual(f.store.rooms[f.code], room); assert.deepEqual(f.store.recoveryAttempts.get(f.code), attempts);
  assert.throws(() => recover(old), e => e.status === 400 && e.message === '방과 복구코드를 확인해 주세요.');
  f.store.persist = persist;
  const response = f.store.command(f.code, f.tokens[0], request);
  assert.match(response.recoveryCode, /^\d{6}$/); assert.equal(f.store.recoveryAttempts.has(f.code), false);
  assert.equal(recover(response.recoveryCode).snapshot.me, id);
  assert.throws(() => recover(old), e => e.status === 400);
});

test('O7: failed recovery persistence keeps bytes, token, code, presence and failure count intact', () => {
  const directory = mkdtempSync(join(tmpdir(), 'p21-o7-atomic-')), file = join(directory, 'rooms.json');
  let time = 0;
  try {
    const f = setup({ file, clock: () => time }), id = f.get(1).me, oldToken = f.tokens[1];
    f.send(1, 'first', { action: f.choices[0] }); time = 13001; f.get(0);
    const code = f.send(0, 'reclaim-seat', { player: id }).recoveryCode;
    const recover = recoveryCode => f.store.join(f.code, { protocol: 4, requestId: randomUUID(), recoveryCode });
    assert.throws(() => recover('wrong'));
    const room = structuredClone(f.store.rooms[f.code]), bytes = readFileSync(file), seen = new Map(f.store.seen);
    const attempts = structuredClone(f.store.recoveryAttempts.get(f.code)), persist = f.store.persist;
    f.store.persist = () => { throw Error('disk full'); };
    assert.throws(() => recover(code), /disk full/);
    assert.deepEqual(f.store.rooms[f.code], room); assert.deepEqual(readFileSync(file), bytes);
    assert.deepEqual(f.store.seen, seen); assert.deepEqual(f.store.recoveryAttempts.get(f.code), attempts);
    f.store.persist = persist;
    const recovered = recover(code); assert.equal(recovered.snapshot.me, id); assert.equal(recovered.snapshot.current.first, f.choices[0]);
    assert.notEqual(recovered.token, oldToken); assert.throws(() => f.store.join(f.code, { protocol: 4, requestId: randomUUID(), recoveryCode: code }), e => e.status === 400);
    assert.throws(() => f.store.get(f.code, oldToken, 4), e => e.status === 401 && e.message.includes('다른 기기로'));
    assert.throws(() => recover(code), e => e.status === 400);
  } finally { rmSync(directory, { recursive: true }); }
});

test('O7: invalid phase, roster, seat, connection, expiry, round and instance never consume a code', () => {
  const changes = [
    (room, id) => { room.phase = 'lobby'; },
    (room, id) => { room.roster = room.roster.filter(player => player.id !== id); },
    (room, id) => { room.players = room.players.filter(player => player.id !== id); },
    (room, id) => { room.players.find(player => player.id === id).left = true; },
    (room, id, store, time) => { store.seen.set(id, time); },
    (room, id, store, time) => { room.recoveries[id].expires = time; },
    (room, id) => { room.recoveries[id].round = randomUUID(); },
    (room, id) => { room.recoveries[id].instanceId = randomUUID(); },
    (room, id) => { room.recoveries[room.hostId] = room.recoveries[id]; delete room.recoveries[id]; },
  ];
  for (const change of changes) {
    let time = 0; const f = setup({ clock: () => time }), id = f.get(1).me;
    time = 13001; f.get(0);
    const code = f.send(0, 'reclaim-seat', { player: id }).recoveryCode;
    change(f.store.rooms[f.code], id, f.store, time);
    if (Object.hasOwn(f.store.rooms[f.code].recoveries, f.store.rooms[f.code].hostId)) f.store.seen.delete(f.store.rooms[f.code].hostId);
    const room = structuredClone(f.store.rooms[f.code]); let writes = 0;
    f.store.commit = f.store.persist = () => { writes++; };
    assert.throws(() => f.store.join(f.code, { protocol: 4, requestId: randomUUID(), recoveryCode: code }), e => e.status === 400 && e.message === '방과 복구코드를 확인해 주세요.');
    assert.deepEqual(f.store.rooms[f.code], room); assert.equal(writes, 0);
  }
});

test('O7: room counters are isolated; missing, legacy and TTL-expired rooms never gain counters', () => {
  let time = 0; const f = setup({ clock: () => time }), id = f.get(1).me;
  time = 13001; f.get(0);
  const code = f.send(0, 'reclaim-seat', { player: id }).recoveryCode;
  const other = f.store.create({ protocol: 4, nickname: '다른방', episode: episodes[1].id, requestId: randomUUID() });
  const legacy = seedLegacyRoom(f.store, { protocol: 3, nickname: '옛방', requestId: randomUUID() });
  const recover = (room, recoveryCode) => f.store.join(room, { protocol: 4, requestId: randomUUID(), recoveryCode });
  for (let i = 0; i < 5; i++) assert.throws(() => recover(other.snapshot.code, 'wrong'));
  const before = structuredClone(f.store.rooms);
  for (const room of ['000000', legacy.snapshot.code]) assert.throws(() => recover(room, code), e => e.status === 400 && e.message === '방과 복구코드를 확인해 주세요.');
  assert.deepEqual(f.store.rooms, before); assert.equal(f.store.recoveryAttempts.size, 1);
  assert.equal(recover(f.code, code).snapshot.me, id);
  time = f.store.ttlMs;
  assert.throws(() => recover(f.code, code), e => e.status === 400);
  assert.equal(f.store.recoveryAttempts.has(f.code), false);
});

test('O7: expired windows and deleted rooms are swept from memory without failure writes', () => {
  let time = 0; const f = setup({ clock: () => time, ttlMs: 20000 }), id = f.get(1).me;
  time = 13001; f.get(0); f.send(0, 'reclaim-seat', { player: id });
  assert.throws(() => f.store.join(f.code, { protocol: 4, requestId: randomUUID(), recoveryCode: 'wrong' }));
  time = 20000; f.store.sweep(); assert.equal(f.store.rooms[f.code], undefined); assert.equal(f.store.recoveryAttempts.size, 0);
  time = 0; const g = setup({ clock: () => time });
  assert.throws(() => g.store.join(g.code, { protocol: 4, requestId: randomUUID(), recoveryCode: 'wrong' }));
  const room = structuredClone(g.store.rooms[g.code]); let writes = 0;
  g.store.persist = () => { writes++; }; time = 60000;
  g.store.seen.set(g.store.rooms[g.code].hostId, time); g.store.sweep();
  assert.equal(g.store.recoveryAttempts.size, 0); assert.equal(writes, 0); assert.deepEqual(g.store.rooms[g.code], room);
});

test('O7: old persisted recoveryFailures is ignored and preserved without migration; restart clears memory counters', () => {
  const directory = mkdtempSync(join(tmpdir(), 'p21-o7-old-')), file = join(directory, 'rooms.json'); let time = 0;
  try {
    const f = setup({ clock: () => time }), id = f.get(1).me;
    assert.equal(Object.hasOwn(f.store.rooms[f.code], 'recoveryFailures'), false);
    time = 13001; f.get(0); const code = f.send(0, 'reclaim-seat', { player: id }).recoveryCode;
    f.send(0, 'pause'); f.store.rooms[f.code].recoveryFailures = 999;
    const original = JSON.stringify({ version: 2, rooms: f.store.rooms }, null, 3); writeFileSync(file, original);
    const restored = new RoomStore({ file, clock: () => time });
    assert.equal(readFileSync(file, 'utf8'), original); assert.equal(restored.recoveryAttempts.size, 0);
    const recover = (store, recoveryCode) => store.join(f.code, { protocol: 4, requestId: randomUUID(), recoveryCode });
    for (let i = 0; i < 5; i++) assert.throws(() => recover(restored, 'wrong'));
    assert.throws(() => recover(restored, code), e => e.status === 400);
    assert.equal(readFileSync(file, 'utf8'), original);
    const restarted = new RoomStore({ file, clock: () => time });
    assert.equal(readFileSync(file, 'utf8'), original); assert.equal(restarted.recoveryAttempts.size, 0);
    assert.equal(recover(restarted, code).snapshot.me, id);
    assert.equal(restarted.rooms[f.code].recoveryFailures, 999);
    assert.equal(JSON.parse(readFileSync(file, 'utf8')).rooms[f.code].recoveryFailures, 999);
  } finally { rmSync(directory, { recursive: true }); }
});

test('O7: authenticated round endings and host leave still retire outstanding recovery codes', () => {
  for (const ending of ['abort-round', 'next-round', 'leave']) {
    let time = 0; const f = setup({ clock: () => time });
    if (ending === 'next-round') {
      f.final(); for (let i = 0; i < 4; i++) f.send(i, 'read');
      for (let i = 0; i < 4; i++) f.send(i, 'compare-done'); f.send(0, 'open-wrap');
      for (let i = 0; i < 4; i++) f.send(i, 'done');
    }
    const id = f.get(1).me; time = 13001; f.get(0);
    const code = f.send(0, 'reclaim-seat', { player: id }).recoveryCode;
    f.send(0, ending); assert.deepEqual(f.store.rooms[f.code].recoveries, {});
    assert.throws(() => f.store.join(f.code, { protocol: 4, requestId: randomUUID(), recoveryCode: code }), e => e.status === 400);
  }
});


test('lost recovery response retries once across persistence without rotating again', () => {
  let time = 0; const dir = mkdtempSync(join(tmpdir(), 'iyagi-recovery-'));
  try {
    const file = join(dir, 'rooms.json'), f = setup({ file, clock: () => time });
    f.send(1, 'first', { action: f.choices[1] });
    const player = f.get(1).me, oldToken = f.tokens[1]; time = 13001; f.get(0);
    const recoveryCode = f.send(0, 'reclaim-seat', { player }).recoveryCode;
    const input = { protocol: 4, requestId: randomUUID(), recoveryCode };
    const first = f.store.join(f.code, input), after = structuredClone(f.store.rooms[f.code]);
    const retry = f.store.join(f.code, input);
    assert.equal(retry.token, first.token); assert.deepEqual(f.store.rooms[f.code], after);
    const restored = new RoomStore({ file, clock: () => time });
    const replay = restored.join(f.code, input);
    assert.equal(replay.token, first.token); assert.equal(replay.snapshot.me, player);
    assert.equal(replay.snapshot.current.first, f.choices[1]); assert.equal(replay.snapshot.paused, true);
    assert.throws(() => restored.get(f.code, oldToken, 4), e => e.status === 401);
    assert.throws(() => restored.join(f.code, { ...input, requestId: randomUUID() }));
    assert.throws(() => restored.join(f.code, { ...input, recoveryCode: 'bad' }));
    assert(!readFileSync(file, 'utf8').includes(recoveryCode));
    time += 13001; f.get(0);
    f.send(0, 'reclaim-seat', { player });
    assert.throws(() => f.store.join(f.code, input), 'reissuing invalidates the old receipt');
    time += 300001;
    assert.throws(() => restored.join(f.code, input), 'retry does not extend expiry');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});


test('consumed recovery rejects changed identity, token generation and retired activities', () => {
  for (const change of [
    r => { r.phase = 'closed'; },
    r => { r.roster = []; },
    r => { r.players[1].left = true; },
    r => { r.players[1].token = 'f'.repeat(64); },
    r => { r.round = randomUUID(); },
    r => { r.instanceId = randomUUID(); }
  ]) {
    let time = 0; const f = setup({ clock: () => time }), player = f.get(1).me;
    time = 13001; f.get(0);
    const input = { protocol: 4, requestId: randomUUID(), recoveryCode: f.send(0, 'reclaim-seat', { player }).recoveryCode };
    f.store.join(f.code, input); change(f.store.rooms[f.code]);
    assert.throws(() => f.store.join(f.code, input));
  }
});

test('concurrent HTTP recovery and cloud state roundtrip preserve the same token', async () => {
  let time = Date.now(); const f = setup({ clock: () => time }), player = f.get(1).me;
  time += 13001; f.get(0);
  const input = { protocol: 4, requestId: randomUUID(), recoveryCode: f.send(0, 'reclaim-seat', { player }).recoveryCode };
  const server = createServer({ store: f.store });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const url = `http://127.0.0.1:${server.address().port}/api/rooms/${f.code}/join`;
    const replies = await Promise.all([1,2].map(async () => {
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) });
      assert.equal(r.status, 200); return r.json();
    }));
    assert.equal(replies[0].token, replies[1].token);
    assert.equal(replies[0].snapshot.version, replies[1].snapshot.version);
    const restored = decodeCloudStore(JSON.parse(JSON.stringify(encodeCloudStore(f.store))));
    assert.equal(restored.join(f.code, input).token, replies[0].token);
    assert(!JSON.stringify(replies[0].snapshot).includes('tokenHash'));
  } finally { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
});


test('a recovery request cannot switch to another student code', () => {
  let time = 0; const f = setup({ clock: () => time });
  const one = f.get(1).me, two = f.get(2).me; time = 13001; f.get(0);
  const firstCode = f.send(0, 'reclaim-seat', { player: one }).recoveryCode;
  const otherCode = f.send(0, 'reclaim-seat', { player: two }).recoveryCode;
  const input = { protocol: 4, requestId: randomUUID(), recoveryCode: firstCode };
  f.store.join(f.code, input);
  assert.throws(() => f.store.join(f.code, { ...input, recoveryCode: otherCode }));
  assert.equal(f.store.join(f.code, { ...input, requestId: randomUUID(), recoveryCode: otherCode }).snapshot.me, two);
});
