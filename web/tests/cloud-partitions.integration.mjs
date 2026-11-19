// The partitioned cloud store against a throwaway local PostgreSQL (never a remote database).
// Usage: node web/tests/cloud-partitions.integration.mjs <PostgreSQL bin dir>
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join, resolve } from 'node:path';
import { performance } from 'node:perf_hooks';
import { promisify } from 'node:util';
import pg from 'pg';
import { cloudHandler } from '../server/cloud-handler.js';
import { encodeCloudStore } from '../server/cloud-store.js';
import { withPartitions, postgresPartitions } from '../server/cloud-partitions.js';
import { RoomStore } from '../server/room-store.js';
import { createClassroom, joinClassroom } from '../server/classroom-store.js';
import { ensembleVersion, ensembleWritingVersion } from '../dist/ensemble-content.js';

const [bin] = process.argv.slice(2);
assert(bin, 'Usage: node web/tests/cloud-partitions.integration.mjs <PostgreSQL bin dir>');
const run = promisify(execFile), invoke = (program, args) => run(resolve(bin, program), args);
const root = await mkdtemp('/private/tmp/claude-501/iyagi-pgi-'), data = join(root, 'data');
const checks = [];
let started = false, database, server;
const classBody = (requestId = randomUUID()) => ({ episode: 'palace-draft-v4', role: 'rabbit', groups: 2, activityVersion: ensembleVersion, writingVersion: ensembleWritingVersion, requestId });
try {
  await invoke('initdb', ['-D', data, '-U', 'check', '-A', 'trust', '--no-locale', '-E', 'UTF8']);
  await writeFile(join(data, 'postgresql.auto.conf'), `listen_addresses = ''\nunix_socket_directories = '${root}'\nunix_socket_permissions = 0700\n`);
  await invoke('pg_ctl', ['start', '-D', data, '-l', join(root, 'log'), '-w']);
  started = true;
  database = new pg.Pool({ host: root, port: 5432, user: 'check', database: 'postgres', ssl: false, max: 6 });

  // An old single row, as the earlier layout left it.
  const old = new RoomStore(), lesson = createClassroom(old, { ...classBody(), teacherKey: 'ABCD-EFGH-JKMN' });
  const pupil = joinClassroom(old, lesson.snapshot.code, { group: 1, nickname: '옛학생', protocol: 9, requestId: randomUUID() });
  const friend = old.create({ nickname: '친구', protocol: 4, episode: 'palace-draft-v4', requestId: randomUUID() });
  await database.query('CREATE TABLE iyagi_cloud_state (id text PRIMARY KEY, payload jsonb, updated_at timestamptz NOT NULL DEFAULT now())');
  const legacy = JSON.stringify(encodeCloudStore(old));
  await database.query("INSERT INTO iyagi_cloud_state (id, payload) VALUES ('check', $1)", [legacy]);

  const backend = postgresPartitions(database, 'check');
  server = createServer(cloudHandler((operation, request) => withPartitions(operation, request, backend)));
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const call = async (path, data, token) => {
    const response = await fetch(origin + path, { method: data === undefined ? 'GET' : 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, ...(data !== undefined ? { body: JSON.stringify(data) } : {}) });
    return { status: response.status, body: await response.json() };
  };

  const teacher = await call(`/api/classes/${lesson.snapshot.code}`, undefined, lesson.token);
  assert.equal(teacher.status, 200);
  assert.equal(teacher.body.snapshot.groups[0].players[0].nickname, '옛학생');
  assert.equal((await call(`/api/rooms/${pupil.snapshot.code}?protocol=9`, undefined, pupil.token)).status, 200);
  assert.equal((await call(`/api/rooms/${friend.snapshot.code}?protocol=4`, undefined, friend.token)).status, 200);
  const { rows: [kept] } = await database.query("SELECT payload::text = $1::jsonb::text AS same FROM iyagi_cloud_state WHERE id = 'check'", [legacy]);
  assert.equal(kept.same, true);
  checks.push('old single row migrated lazily on first request; old class, pupil and friend room readable; old row unchanged');

  await postgresPartitions(database, 'check').prepare();
  const { rows: [{ n }] } = await database.query("SELECT count(*)::int AS n FROM iyagi_cloud_partition WHERE env = 'check'");
  assert.equal(n, 2);
  checks.push('a second migration attempt (new process) adds nothing');

  const body = classBody();
  const [a, b] = await Promise.all([call('/api/classes', body), call('/api/classes', body)]);
  assert.equal(a.body.token, b.body.token);
  const second = await call('/api/classes', classBody());
  assert.notEqual(second.body.snapshot.code, a.body.snapshot.code);
  const { rows: [{ m }] } = await database.query("SELECT count(*)::int AS m FROM iyagi_cloud_partition WHERE env = 'check'");
  assert.equal(m, 4);
  checks.push('concurrent duplicate create returns one class; another create gets its own partition');

  // Hold the write lock on one class: its polls still answer at once, and another class still writes.
  const locker = await database.connect();
  await locker.query('BEGIN');
  await locker.query("SELECT 1 FROM iyagi_cloud_partition WHERE env = 'check' AND id = $1 FOR UPDATE", [a.body.snapshot.code]);
  const begin = performance.now();
  assert.equal((await call(`/api/classes/${a.body.snapshot.code}`, undefined, a.body.token)).status, 200);
  const joined = await call(`/api/classes/${second.body.snapshot.code}/join`, { group: 1, nickname: '다른반', protocol: 9, requestId: randomUUID() });
  assert.equal(joined.status, 200);
  assert.equal((await call(`/api/rooms/${joined.body.snapshot.code}?protocol=9`, undefined, joined.body.token)).status, 200);
  const waited = performance.now() - begin;
  assert(waited < 1000, `took ${waited}ms while another class was locked`);
  await locker.query('ROLLBACK'); locker.release();
  checks.push(`while class A's row was write-locked, A's teacher poll and class B's join+poll finished in ${waited.toFixed(0)}ms`);

  const { rows: [presence] } = await database.query("SELECT count(*)::int AS n FROM iyagi_cloud_presence WHERE env = 'check'");
  assert(presence.n >= 2);
  await database.query("UPDATE iyagi_cloud_partition SET expires_at = now() - interval '1 second' WHERE env = 'check' AND id = $1", [second.body.snapshot.code]);
  await backend.maintenance(Date.now());
  const { rows: [left] } = await database.query("SELECT count(*)::int AS n, (SELECT count(*)::int FROM iyagi_cloud_code WHERE env = 'check' AND partition = $1) AS codes FROM iyagi_cloud_partition WHERE env = 'check'", [second.body.snapshot.code]);
  assert.deepEqual(left, { n: 3, codes: 0 });
  checks.push('maintenance removes an expired partition and its codes');
  console.log(JSON.stringify({ result: 'pass', checks }, null, 2));
} catch (error) {
  console.error(JSON.stringify({ result: 'fail', checks, error: error.message }, null, 2));
  process.exitCode = 1;
} finally {
  if (server) { server.closeAllConnections(); await new Promise(done => server.close(done)); }
  await database?.end();
  if (started) await invoke('pg_ctl', ['stop', '-D', data, '-m', 'fast', '-w']);
  await rm(root, { recursive: true, force: true });
}
