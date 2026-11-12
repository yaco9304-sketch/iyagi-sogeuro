import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from '../server.js';
import { RoomStore } from '../server/room-store.js';
import { characterWorkFor } from '../dist/character-experience-data.js';
import { createCharacterAttempt, characterChoices, speakAsCharacter, characterResult } from '../dist/character-experience-engine.js';
const out = process.env.IYAGI_QA_OUTPUT || '../output/development/n4a-gildong-classroom-2026-11-07/main-http';
await mkdir(out, { recursive: true });
const work = characterWorkFor('honggildong-v3'), activityVersion = 'gildong-dialogue-v1', reports = [];
const temporary = await mkdtemp(join(tmpdir(), 'iyagi-n4a-http-'));
let now = Date.now(), store = new RoomStore({ file: join(temporary, 'rooms.json'), clock: () => now }), server, origin;
async function launch() { server = createServer({ store }); await new Promise(r => server.listen(0, '127.0.0.1', r)); origin = `http://127.0.0.1:${server.address().port}`; }
async function request(path, body, token, expected = 200) {
  const r = await fetch(origin + path, { method: body ? 'POST' : 'GET', headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  const v = await r.json(); assert.equal(r.status, expected, `${path}: ${JSON.stringify(v)}`); return v;
}
async function fixture(groups = 2) {
  const t = await request('/api/classes', { activityVersion, episode: work.episode, role: work.role, groups, requestId: randomUUID() }, null, 201);
  const code = t.snapshot.code, students = [];
  for (let i = 0; i < groups * 4; i++) students.push(await request(`/api/classes/${code}/join`, { group: Math.floor(i / 4) + 1, nickname: `학생${i + 1}`, requestId: randomUUID() }));
  const state = async i => (await request(`/api/rooms/${students[i].snapshot.code}?protocol=4`, null, students[i].token)).snapshot;
  const body = async (i, type, fields = {}) => { const s = await state(i); return { type, requestId: randomUUID(), version: s.version, protocol: 4, activityVersion, instanceId: s.instanceId, contentDigest: s.contentDigest, round: s.round, beat: s.beat, configEpoch: s.configEpoch, ...fields }; };
  const raw = async (i, input, status = 200) => (await request(`/api/rooms/${students[i].snapshot.code}/commands`, input, students[i].token, status)).snapshot;
  const send = async (i, type, fields, status) => raw(i, await body(i, type, fields), status);
  const teacher = async (type, fields = {}, status = 200) => request(`/api/classes/${code}/commands`, { type, requestId: randomUUID(), ...fields }, t.token, status);
  const start = async () => { for (let i = 0; i < students.length; i++) await send(i, 'ready', { ready: true }); await teacher('start'); };
  const branch = async actions => { await start(); for (let i = 0; i < 4; i++) await send(i, 'first', { action: 'g-hard' }); for (let i = 0; i < 4; i++) await send(i, 'discussion-done'); for (let i = 0; i < 4; i++) await send(i, 'final', { action: actions[i] }); };
  return { t, code, students, state, body, raw, send, teacher, start, branch };
}
await launch();
try {
  const f = await fixture(); await f.start();
  for (let i = 0; i < 3; i++) await f.send(i, 'first', { action: 'g-name' });
  let c = (await f.state(0)).current; assert(!c.firstChoices && !c.paths); assert.equal(c.dialogue.actions.length, 0);
  await f.send(3, 'first', { action: 'g-hard' });
  c = (await f.state(0)).current; assert.equal(c.firstChoices.length, 4); assert(!c.paths); assert.equal(c.dialogue.actions.length, 0);
  for (let i = 0; i < 4; i++) await f.send(i, 'discussion-done');
  const paths = [['g-name','g-mother','g-near'],['g-chance','g-why','g-sorrow'],['g-hard','g-hear','g-mother-later','g-outside'],['g-name','g-why','g-quiet']];
  for (let i = 0; i < 3; i++) await f.send(i, 'final', { action: paths[i][0] });
  assert.equal((await f.state(0)).current.dialogue.actions.length, 0);
  const final = await f.body(3, 'final', { action: paths[3][0] }); await f.raw(3, final); await f.raw(3, final);
  assert.equal((await f.state(3)).current.dialogue.actions.length, 1);
  reports.push({ check: 'first/final barriers, no early reaction, duplicate final receipt', pass: true });
  const a = await f.body(0, 'dialogue-action', { action: 'g-mother', dialogueRevision: 1 }), b = await f.body(1, 'dialogue-action', { action: 'g-why', dialogueRevision: 1 });
  await Promise.all([f.raw(0,a), f.raw(1,b)]); await f.raw(0,a);
  await f.raw(0, { ...a, action: 'g-why' }, 400); await f.raw(0, { ...a, requestId: randomUUID() }, 409);
  for (const field of ['speech','draft','reflection','memo']) await f.send(0, 'dialogue-action', { action: 'g-near', dialogueRevision: 2, [field]: 'N4A_PRIVATE_NEVER_NETWORK' }, 400);
  const one = await f.state(0), two = await f.state(0); assert.equal(JSON.stringify(one), JSON.stringify(two));
  reports.push({ check: 'concurrent own revisions, stable GET, receipt replay, stale and text rejection', pass: true });
  for (let i = 0; i < 4; i++) {
    for (let n = i < 2 ? 2 : 1; n < paths[i].length; n++) await f.send(i, 'dialogue-action', { action: paths[i][n], dialogueRevision: n });
    if (i < 3) assert(!(await f.state(i)).current.paths);
    await f.send(i, 'read');
  }
  for (let i = 0; i < 4; i++) {
    const s = await f.state(i); assert.equal(s.stage, 'compare'); assert.equal(s.current.paths.length, 4);
    for (const peer of s.current.paths) { const raw = JSON.stringify(peer); assert(!raw.includes('requestId')); assert(!raw.includes('"speech"')); assert(!raw.includes('"authored"')); }
  }
  for (let i = 0; i < 4; i++) await f.send(i, 'compare-done');
  for (let i = 0; i < 4; i++) await f.send(i, 'done');
  await f.teacher('close', { group: 1 }); assert.equal((await f.state(0)).phase, 'closed'); assert.equal((await f.state(4)).phase, 'playing');
  const overview = await request(`/api/classes/${f.code}`, null, f.t.token); assert.equal(overview.snapshot.closed, false);
  reports.push({ check: 'independent 3/3/4/3 paths, peer privacy, completed-group-only close', pass: true });
  const recovered = await fixture(1); await recovered.branch(['g-name','g-name','g-name','g-name']); now += 20000;
  const r = (await recovered.teacher('recover', { group: 1, player: recovered.students[0].snapshot.me })).recovery;
  const old = recovered.students[0]; const returned = await request(`/api/rooms/${r.room}/join`, { protocol: 4, recoveryCode: r.code, requestId: randomUUID() });
  await request(`/api/rooms/${old.snapshot.code}?protocol=4`, null, old.token, 401);
  assert.equal(returned.snapshot.current.dialogue.actions.length, 1); recovered.students[0] = returned;
  await new Promise(r => server.close(r)); store = new RoomStore({ file: join(temporary, 'rooms.json'), clock: () => now }); await launch();
  assert.equal((await recovered.state(0)).pauseReason, 'server-restart'); await recovered.teacher('resume');
  await recovered.send(0, 'dialogue-action', { action: 'g-mother', dialogueRevision: 1 });
  const file = await readFile(join(temporary, 'rooms.json'), 'utf8'); assert(!file.includes('N4A_PRIVATE_NEVER_NETWORK'));
  reports.push({ check: 'HTTP seat recovery, revoked token, file restart and resume, disk privacy', pass: true });
  // Every original N2 branch remains legal when shared in a classroom.
  const routes = [];
  function walk(attempt, ids = []) { if (characterResult(work, attempt)) { routes.push(ids); return; } for (const c of characterChoices(work, attempt)) walk(speakAsCharacter(work, attempt, c.id), [...ids,c.id]); }
  walk(createCharacterAttempt(work)); assert.equal(routes.length,39);
  for (const route of routes) {
    const g = await fixture(1); await g.branch(Array(4).fill(route[0]));
    for (let i = 0; i < 4; i++) { for (let n = 1; n < route.length; n++) await g.send(i, 'dialogue-action', { action: route[n], dialogueRevision: n }); assert((await g.state(i)).current.dialogue.ended); await g.send(i, 'read'); }
    assert.equal((await g.state(0)).stage, 'compare'); await g.teacher('close');
  }
  reports.push({ check: 'all N2 paths through real HTTP / four distinct seats', pass: true, routes: routes.length, participants: routes.length * 4 });
  await writeFile(join(out,'evidence.json'), JSON.stringify({ result: 'pass', reports, limitations: ['synthetic users; no student effect experiment', 'no production data or occupied ports used'] },null,2));
  console.log(JSON.stringify({ result: 'pass', reports }));
} finally { await new Promise(r => server.close(r)); await rm(temporary, { recursive:true,force:true }); }
