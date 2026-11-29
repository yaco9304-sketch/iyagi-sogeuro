import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { cp, mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash, randomUUID } from 'node:crypto';

const out = process.env.IYAGI_QA_OUTPUT; assert(out); await mkdir(out, { recursive: true });
const build = fileURLToPath(new URL('../build/', import.meta.url)), dir = await mkdtemp(join(tmpdir(), 'iyagi-packaged-'));
const checks = [], failures = []; let child;
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
async function start() {
  child = spawn(process.execPath, [join(dir, 'source/server.js')], { cwd: join(dir, 'source'), env: { ...process.env, PORT: '0', HOST: '127.0.0.1', IYAGI_DATA_FILE: join(dir, 'qa-rooms.json') }, stdio: ['ignore', 'pipe', 'pipe'] });
  let output = '', error = '';
  child.stderr.on('data', bytes => { error += bytes; });
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(Error('packaged server startup timed out: ' + error)), 15000);
    child.once('error', e => { clearTimeout(timer); reject(e); });
    child.once('exit', code => { clearTimeout(timer); if (!output.includes('http://')) reject(Error(`packaged server exited ${code}: ${error}`)); });
    child.stdout.on('data', bytes => { output += bytes; const match = output.match(/http:\/\/127\.0\.0\.1:(\d+)/); if (match) { clearTimeout(timer); resolve(match[0]); } });
  });
}
async function stop() { if (child && child.exitCode === null) { const ended = once(child, 'exit'); child.kill('SIGTERM'); await ended; } child = null; }
let origin;
async function request(path, body, token, expected = 200) {
  const response = await fetch(origin + path, { method: body ? 'POST' : 'GET', headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  const value = await response.json(); assert.equal(response.status, expected, JSON.stringify(value)); return value;
}
try {
  await cp(join(build, 'source'), join(dir, 'source'), { recursive: true });
  const manifest = JSON.parse(await readFile(join(build, 'manifest.json'), 'utf8'));
  for (const file of manifest.source) assert.equal(hash(await readFile(join(dir, file.path))), file.sha256, file.path);
  assert(manifest.source.some(f => f.path === 'source/README.md'));
  assert(!manifest.source.some(f => f.path.includes('.iyagi-data')));
  checks.push({ sourceFilesVerified: manifest.source.length, isolatedCopyOutsideProject: true, shippedClassData: false, rebuild: manifest.rebuild, rebuildFrom: manifest.rebuildFrom });
  origin = await start();
  const page = await fetch(origin), guide = await fetch(origin + '/teacher-guide.html');
  assert(page.ok && guide.ok);
  const landing = await page.text();
  assert.match(landing, /id="page-title"/);
  assert.doesNotMatch(landing, /초등\s*6학년/);
  assert((await guide.text()).includes('교사 복구 열쇠'));
  const key = 'ABCD-EFGH-JKMN';
  const teacher = await request('/api/classes', { episode: 'honggildong-v3', role: 'gildong', activityVersion: 'gildong-dialogue-v1', writingVersion: 'class-writing-v1', rosterVersion: 'class-roster-v1', teacherKey: key, groups: 1, requestId: randomUUID() }, null, 201);
  const code = teacher.snapshot.code, students = [];
  for (let i = 0; i < 4; i++) students.push(await request(`/api/classes/${code}/join`, { group: 1, nickname: '묶음검사' + i, protocol: 8, requestId: randomUUID() }));
  const state = async i => (await request(`/api/rooms/${students[i].snapshot.code}?protocol=8`, null, students[i].token)).snapshot;
  const act = async (i, type, extra = {}) => { const s = await state(i); return request(`/api/rooms/${s.code}/commands`, { protocol: 8, type, requestId: randomUUID(), round: s.round, activityVersion: s.activityVersion, instanceId: s.instanceId, contentDigest: s.contentDigest, beat: s.beat, configEpoch: s.configEpoch, version: s.version, ...extra }, students[i].token); };
  for (let i = 0; i < 4; i++) await act(i, 'ready', { ready: true });
  await request(`/api/classes/${code}/commands`, { type: 'start', requestId: randomUUID() }, teacher.token);
  for (let i = 0; i < 4; i++) { await act(i, 'first', { action: 'g-name' }); if (i < 3) assert.equal((await state(0)).current.firstChoices, undefined); }
  assert.equal((await state(0)).stage, 'discuss');
  checks.push({ actualPackagedCli: true, externalPackagesNeededForRuntime: false, fourSyntheticHttpParticipants: true, firstChoicePrivacy: true, reachedStage: 'discuss' });
  await stop();
  const stored = await readFile(join(dir, 'qa-rooms.json'), 'utf8'); assert(!stored.includes(key));
  origin = await start();
  assert.equal((await state(0)).current.first, 'g-name'); assert.equal((await state(0)).paused, true);
  const recovered = await request(`/api/classes/${code}/teacher`, { teacherKey: key, requestId: randomUUID() });
  await request(`/api/classes/${code}`, null, teacher.token, 401);
  await request(`/api/classes/${code}/commands`, { type: 'resume', group: 1, requestId: randomUUID() }, recovered.token);
  assert.equal((await state(0)).paused, false);
  checks.push({ temporaryDiskPersisted: true, cliRestart: true, choicesRetained: true, teacherRecovery: true, oldTeacherTokenRevoked: true });
  const friend = await request('/api/rooms', { episode: 'honggildong-v3', nickname: '친구방진행자', protocol: 4, requestId: randomUUID(), hostRecoveryVersion: 'friend-host-recovery-v1', hostKey: key }, null, 201);
  const friendCode = friend.snapshot.code, friendBody = { hostKey: key, requestId: randomUUID() };
  const newHost = await request(`/api/rooms/${friendCode}/host`, friendBody);
  assert.equal(newHost.snapshot.me, friend.snapshot.me); await request(`/api/rooms/${friendCode}?protocol=4`, null, friend.token, 401);
  await stop(); origin = await start();
  const retried = await request(`/api/rooms/${friendCode}/host`, friendBody);
  assert.equal(retried.token, newHost.token); assert.equal(retried.snapshot.me, friend.snapshot.me);
  checks.push({ packagedFriendHostRecovery: true, sameHostAcrossCliRestart: true, duplicateRecoveryReturnsSameToken: true });
} catch (error) { failures.push(error.stack); throw error; }
finally { await stop(); await writeFile(`${out}/evidence.json`, JSON.stringify({ checks, failures, scope: 'isolated packaged source CLI + HTTP synthetic four-seat class, not real teacher installation or school network' }, null, 2)); await rm(dir, { recursive: true, force: true }); }
