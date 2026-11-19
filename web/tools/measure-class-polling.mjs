// Class polling load on a throwaway local PostgreSQL: N classes x 6 groups x 4 students plus one
// teacher per class, everyone polling every 1.5 s through the real cloud handler, the student whose
// turn it is acting at most every 3 s per pair. Runs the old single-row layout and the partitioned
// layout on the same fixture; the partitioned run starts by migrating the old row, so it also proves
// the migration on PostgreSQL.
//
// Usage: node web/tools/measure-class-polling.mjs <PostgreSQL bin dir> <results.json> [seconds]
// Never touches a remote database: the server is started here on a unix socket with a fresh data dir.
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { cpus, arch, platform } from 'node:os';
import { join, resolve } from 'node:path';
import { performance } from 'node:perf_hooks';
import { promisify } from 'node:util';
import pg from 'pg';
import { cloudHandler } from '../server/cloud-handler.js';
import { withCloudStore, encodeCloudStore } from '../server/cloud-store.js';
import { withPartitions, postgresPartitions } from '../server/cloud-partitions.js';
import { RoomStore } from '../server/room-store.js';
import { classroomCommand, createClassroom, joinClassroom } from '../server/classroom-store.js';
import { ensembleVersion, ensembleWritingVersion } from '../dist/ensemble-content.js';

const [bin, output, seconds = '20'] = process.argv.slice(2);
assert(bin && output, 'Usage: node web/tools/measure-class-polling.mjs <PostgreSQL bin dir> <results.json> [seconds]');
const run = promisify(execFile), invoke = (program, args) => run(resolve(bin, program), args);
const groups = 6, protocol = 9, pollMs = 1500, actMs = 3000, durationMs = Number(seconds) * 1000, poolSize = 10;
const root = await mkdtemp('/private/tmp/claude-501/iyagi-pg-');
const data = join(root, 'data'), log = join(root, 'postgres.log');
const report = {
  scope: `Local PostgreSQL on this Mac, unix socket, one Node process, pg pool max ${poolSize} (stands in for several function instances). ` +
    `${durationMs / 1000}s per run, polls every ${pollMs}ms, actions at most every ${actMs}ms per pair. Excludes Vercel, network, browsers and real students.`,
  environment: { platform: platform(), arch: arch(), cpu: cpus()[0].model, cores: cpus().length, node: process.version }, runs: [],
};
let started = false, database;

function fixture(classes) {
  const store = new RoomStore(), lessons = [];
  for (let c = 0; c < classes; c++) {
    const teacher = createClassroom(store, { episode: 'palace-draft-v4', role: 'rabbit', groups, activityVersion: ensembleVersion, writingVersion: ensembleWritingVersion, requestId: randomUUID() });
    const students = [];
    for (let g = 1; g <= groups; g++) for (let n = 0; n < 4; n++) {
      const pupil = joinClassroom(store, teacher.snapshot.code, { group: g, nickname: `학생${g}-${n + 1}`, protocol, requestId: randomUUID() });
      const s = store.get(pupil.snapshot.code, pupil.token, protocol);
      store.command(s.code, pupil.token, { protocol, type: 'ready', ready: true, requestId: randomUUID(), version: s.version, activityVersion: s.activityVersion, instanceId: s.instanceId, contentDigest: s.contentDigest, round: s.round, beat: s.beat, configEpoch: s.configEpoch });
      students.push({ room: pupil.snapshot.code, token: pupil.token });
    }
    classroomCommand(store, teacher.snapshot.code, teacher.token, { type: 'start', requestId: randomUUID() });
    lessons.push({ code: teacher.snapshot.code, token: teacher.token, students });
  }
  return { lessons, payload: JSON.stringify(encodeCloudStore(store)) };
}

const stats = values => {
  const sorted = [...values].sort((a, b) => a - b), at = q => sorted.length ? +sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))].toFixed(1) : null;
  return { count: sorted.length, p50: at(0.5), p95: at(0.95), p99: at(0.99), max: sorted.length ? +sorted.at(-1).toFixed(1) : null };
};
const sleep = ms => new Promise(done => setTimeout(done, ms));

async function measure(layout, classes) {
  await database.query('DROP TABLE IF EXISTS iyagi_cloud_state, iyagi_cloud_partition, iyagi_cloud_code, iyagi_cloud_presence, iyagi_cloud_meta');
  await database.query('CREATE TABLE iyagi_cloud_state (id text PRIMARY KEY, payload jsonb, updated_at timestamptz NOT NULL DEFAULT now())');
  const { lessons, payload } = fixture(classes);
  await database.query("INSERT INTO iyagi_cloud_state (id, payload) VALUES ('measure', $1)", [payload]);
  let transaction, migrationMs = null;
  if (layout === 'single-row') transaction = operation => withCloudStore(operation, { database, key: 'measure' });
  else {
    const backend = postgresPartitions(database, 'measure'), begin = performance.now();
    await backend.prepare();
    migrationMs = +(performance.now() - begin).toFixed(1);
    const { rows: [counts] } = await database.query("SELECT (SELECT count(*) FROM iyagi_cloud_partition WHERE env = 'measure') AS partitions, (SELECT count(*) FROM iyagi_cloud_code WHERE env = 'measure') AS codes");
    assert.equal(Number(counts.partitions), classes, 'one partition per migrated class');
    transaction = (operation, request) => withPartitions(operation, request, backend);
  }
  const server = createServer(cloudHandler(transaction));
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const samples = { teacherPoll: [], studentPoll: [], action: [] }, errors = {};
  const note = (kind, status) => { errors[`${kind} ${status}`] = (errors[`${kind} ${status}`] || 0) + 1; };
  async function call(kind, path, token, body) {
    const begin = performance.now();
    try {
      const response = await fetch(origin + path, { method: body ? 'POST' : 'GET', headers: { Authorization: `Bearer ${token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
      const value = await response.json();
      if (!response.ok) { note(kind, response.status); return null; }
      samples[kind].push(performance.now() - begin);
      return value;
    } catch (error) { note(kind, error.code || error.name); return null; }
  }
  const deadline = performance.now() + durationMs, lastAction = new Map(), acting = new Set();
  const loop = async (offset, body) => { await sleep(offset); while (performance.now() < deadline) { const begin = performance.now(); await body(); await sleep(Math.max(0, pollMs - (performance.now() - begin))); } };
  const loops = lessons.flatMap(lesson => [
    loop(Math.random() * pollMs, () => call('teacherPoll', `/api/classes/${lesson.code}`, lesson.token)),
    ...lesson.students.map(student => loop(Math.random() * pollMs, async () => {
      const value = await call('studentPoll', `/api/rooms/${student.room}?protocol=${protocol}`, student.token);
      const s = value?.snapshot, pair = s && `${s.code}:${s.current?.world}`;
      if (!s?.current?.myTurn || s.current.node === 'end' || acting.has(pair) || performance.now() - (lastAction.get(pair) ?? -Infinity) < actMs) return;
      acting.add(pair); lastAction.set(pair, performance.now());
      try {
        await call('action', `/api/rooms/${s.code}/commands`, student.token, { protocol, type: 'ensemble-action', action: s.current.choices[0].id, ensembleRevision: s.current.revision,
          requestId: randomUUID(), version: s.version, activityVersion: s.activityVersion, instanceId: s.instanceId, contentDigest: s.contentDigest, round: s.round, beat: s.beat, configEpoch: s.configEpoch });
      } finally { acting.delete(pair); }
    })),
  ]);
  await Promise.all(loops);
  server.closeAllConnections(); await new Promise(done => server.close(done));
  const total = Object.values(samples).reduce((n, list) => n + list.length, 0);
  const result = { layout, classes, groups: classes * groups, students: classes * groups * 4, teachers: classes, stateBytes: Buffer.byteLength(payload), migrationMs,
    completedPerSecond: +(total / (durationMs / 1000)).toFixed(1), teacherPoll: stats(samples.teacherPoll), studentPoll: stats(samples.studentPoll), action: stats(samples.action), errors };
  report.runs.push(result);
  console.log(JSON.stringify(result));
}

try {
  await invoke('initdb', ['-D', data, '-U', 'measure', '-A', 'trust', '--no-locale', '-E', 'UTF8']);
  await writeFile(join(data, 'postgresql.auto.conf'), [`listen_addresses = ''`, `unix_socket_directories = '${root}'`, 'unix_socket_permissions = 0700', 'max_connections = 50'].join('\n') + '\n');
  await invoke('pg_ctl', ['start', '-D', data, '-l', log, '-w']);
  started = true;
  database = new pg.Pool({ host: root, port: 5432, user: 'measure', database: 'postgres', ssl: false, max: poolSize, idleTimeoutMillis: 1000, connectionTimeoutMillis: 5000 });
  const { rows: [settings] } = await database.query("SELECT version(), current_setting('fsync') AS fsync, current_setting('synchronous_commit') AS synchronous_commit");
  Object.assign(report.environment, settings);
  for (const classes of [1, 5, 10]) for (const layout of ['single-row', 'partitioned']) await measure(layout, classes);
} finally {
  await database?.end();
  if (started) await invoke('pg_ctl', ['stop', '-D', data, '-m', 'fast', '-w']);
  await rm(root, { recursive: true, force: true });
  await writeFile(output, JSON.stringify(report, null, 2) + '\n');
}
