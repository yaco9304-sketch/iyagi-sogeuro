import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { cpus, loadavg, arch, platform } from 'node:os';
import { join, resolve } from 'node:path';
import { promisify } from 'node:util';
import pg from 'pg';
import { cloudHandler } from '../server/cloud-handler.js';
import { withCloudStore, encodeCloudStore, decodeCloudStore } from '../server/cloud-store.js';
import { RoomStore } from '../server/room-store.js';
import { classroomCommand, createClassroom, joinClassroom } from '../server/classroom-store.js';
import { ensembleVersion, ensembleWritingVersion } from '../dist/ensemble-content.js';

const [bin, output] = process.argv.slice(2);
assert(bin && output, 'Usage: node web/tools/measure-local-class-postgres.mjs <PostgreSQL bin directory> <results.json>');
const run = promisify(execFile);
const root = await mkdtemp('/tmp/iyagi-pg-');
const data = join(root, 'data'), log = join(root, 'postgres.log');
const invoke = (program, args) => run(resolve(bin, program), args);
const environment = { platform: platform(), arch: arch(), cpu: cpus()[0].model, cores: cpus().length, loadBefore: loadavg(), node: process.version };
const report = { environment, runs: [] };
const groups = 6, protocol = 9;
let database, server, origin, started = false, measurements, transactionErrors;

function studentCommand(snapshot, type, extra) {
  const { version, activityVersion, instanceId, contentDigest, round, beat, configEpoch } = snapshot;
  return { protocol, type, requestId: randomUUID(), version, activityVersion, instanceId, contentDigest, round, beat, configEpoch, ...extra };
}
function makeFixture(classes, edition) {
  const store = new RoomStore();
  const lessons = Array.from({ length: classes }, () => {
    const teacher = createClassroom(store, {
      episode: 'palace-draft-v4', role: 'rabbit', groups, activityVersion: edition, writingVersion: ensembleWritingVersion, requestId: randomUUID(),
    });
    const { code } = teacher.snapshot;
    const rooms = Array.from({ length: groups }, (_, i) => Array.from({ length: 4 }, (_, n) => {
      const pupil = joinClassroom(store, code, { group: i + 1, nickname: `학생${i + 1}-${n + 1}`, protocol, requestId: randomUUID() });
      const snapshot = store.get(pupil.snapshot.code, pupil.token, protocol);
      store.command(snapshot.code, pupil.token, studentCommand(snapshot, 'ready', { ready: true }));
      return pupil;
    }));
    classroomCommand(store, code, teacher.token, { type: 'start', requestId: randomUUID() });
    return { teacher, rooms };
  });
  const actions = lessons.map(({ rooms }) => rooms.map(room => {
    const pupil = room[store.get(room[0].snapshot.code, room[0].token, protocol).current.actor];
    const snapshot = store.get(pupil.snapshot.code, pupil.token, protocol);
    const choice = snapshot.current.choices[0].id;
    return {
      path: `/api/rooms/${snapshot.code}/commands`,
      token: pupil.token,
      input: studentCommand(snapshot, 'ensemble-action', { action: choice, ensembleRevision: snapshot.current.revision }),
      revision: snapshot.current.revision,
      code: snapshot.code,
    };
  }));
  return { lessons, actions, payload: JSON.stringify(encodeCloudStore(store)) };
}
function measuredDatabase() {
  return {
    async connect() {
      const start = performance.now(), client = await database.connect();
      const timing = { poolMs: performance.now() - start, transactionMs: null, lockQueryMs: null, updateMs: null };
      measurements.push(timing);
      return {
        release() {
          timing.transactionMs = performance.now() - start - timing.poolMs;
          client.release();
        },
        async query(sql, values) {
          const field = sql.endsWith('FOR UPDATE') ? 'lockQueryMs' : sql.startsWith('UPDATE') ? 'updateMs' : null;
          if (field === null) return client.query(sql, values);
          const queryStart = performance.now();
          try { return await client.query(sql, values); }
          finally { timing[field] = performance.now() - queryStart; }
        },
      };
    },
  };
}
async function request(path, token, input, verify) {
  const start = performance.now();
  const response = await fetch(origin + path, {
    method: input ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${token}`, ...(input ? { 'Content-Type': 'application/json' } : {}) },
    ...(input ? { body: JSON.stringify(input) } : {}),
  });
  const value = await response.json(), ms = performance.now() - start;
  if (!response.ok) throw Object.assign(new Error('Synthetic HTTP request failed'), { status: response.status });
  verify(value.snapshot);
  return ms;
}
async function measure(label, classes, pairs, { warmup = false, edition = ensembleVersion } = {}) {
  const fixture = makeFixture(classes, edition);
  await database.query("INSERT INTO iyagi_cloud_state(id,payload) VALUES ('test',$1) ON CONFLICT (id) DO UPDATE SET payload=excluded.payload", [fixture.payload]);
  const logStart = (await readFile(log)).length;
  measurements = [];
  transactionErrors = [];
  const pending = [];
  for (let i = 0; i < pairs; i++) {
    const classIndex = i % classes;
    const action = fixture.actions[classIndex][Math.floor(i / classes)];
    const { teacher } = fixture.lessons[classIndex];
    pending.push(request(action.path, action.token, action.input, snapshot => {
      assert.equal(snapshot.code, action.code);
      assert.equal(snapshot.current.revision, action.revision + 1);
    }));
    pending.push(request(`/api/classes/${teacher.snapshot.code}`, teacher.token, undefined, snapshot => {
      assert.equal(snapshot.code, teacher.snapshot.code);
      assert.equal(snapshot.groups.length, groups);
      assert(snapshot.groups.every(group => group.phase === 'playing'));
    }));
  }
  const outcomes = await Promise.allSettled(pending);
  const logExcerpt = (await readFile(log)).subarray(logStart).toString();
  const lockWaitMs = [...logExcerpt.matchAll(/acquired [^\n]+ after ([\d.]+) ms/g)].map(match => Number(match[1]));
  const errors = outcomes.flatMap((outcome, i) => outcome.status === 'rejected' ? [{ operation: i % 2 ? 'poll' : 'action', name: outcome.reason.name, ...(outcome.reason.status ? { status: outcome.reason.status } : {}) }] : []);
  const { rows: [{ payload }] } = await database.query("SELECT payload FROM iyagi_cloud_state WHERE id = 'test'");
  const persisted = decodeCloudStore(payload);
  const actions = Array.from({ length: pairs }, (_, i) => fixture.actions[i % classes][Math.floor(i / classes)]);
  const written = actions.filter(action => persisted.rooms[action.code].worlds.some(world => world.revision === action.revision + 1 && world.events.some(event => event.requestId === action.input.requestId))).length;
  const values = outcomes.map(result => result.status === 'fulfilled' ? result.value : null);
  if (!warmup) report.runs.push({
    label, classes, edition, groups: classes * groups, students: classes * groups * 4, bytesBefore: Buffer.byteLength(fixture.payload),
    actionMs: values.filter((value, i) => i % 2 === 0 && value !== null), teacherPollMs: values.filter((value, i) => i % 2 === 1 && value !== null),
    recordedLockWaitMs: lockWaitMs, poolMs: measurements.map(item => item.poolMs), lockQueryMs: measurements.map(item => item.lockQueryMs),
    transactionMs: measurements.map(item => item.transactionMs), updateMs: measurements.map(item => item.updateMs),
    written, expectedWrites: pairs, errors, transactionErrors,
  });
  if (warmup) {
    assert.deepEqual(errors, []);
    assert.equal(written, pairs);
  }
  return { edition, written, teacherPolls: outcomes.filter((outcome, i) => i % 2 && outcome.status === 'fulfilled').length };
}

try {
  await invoke('initdb', ['-D', data, '-U', 'benchmark', '-A', 'trust', '--no-locale', '-E', 'UTF8']);
  await writeFile(join(data, 'postgresql.auto.conf'), [
    "listen_addresses = ''",
    `unix_socket_directories = '${root}'`,
    'unix_socket_permissions = 0700',
    'log_lock_waits = on',
    "deadlock_timeout = '1ms'",
  ].join('\n') + '\n');
  await invoke('pg_ctl', ['start', '-D', data, '-l', log, '-w']);
  started = true;
  database = new pg.Pool({ host: root, port: 5432, user: 'benchmark', database: 'postgres', password: '', ssl: false, max: 2, idleTimeoutMillis: 1000, connectionTimeoutMillis: 5000 });
  await database.query('CREATE TABLE iyagi_cloud_state (id text PRIMARY KEY, payload jsonb, updated_at timestamptz NOT NULL DEFAULT now())');
  const { rows: [settings] } = await database.query("SELECT version(), current_setting('fsync') as fsync, current_setting('synchronous_commit') as synchronous_commit");
  Object.assign(environment, settings);
  const handler = cloudHandler(async operation => {
    try { return await withCloudStore(operation, { database: measuredDatabase(), key: 'test' }); }
    catch (error) {
      transactionErrors.push({ name: error.name, message: error.message, ...(error.code ? { code: error.code } : {}) });
      throw error;
    }
  });
  server = createServer(handler);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
  const cohorts = [['one', 1, 4], ['five-same-requests', 5, 4], ['five-scaled-requests', 5, 20]];
  report.jsonbRecovery = [await measure('saved-v3', 1, 1, { warmup: true, edition: 'ensemble-v3' })];
  for (const cohort of cohorts) {
    const result = await measure(...cohort, { warmup: true });
    if (cohort[1] === 1) report.jsonbRecovery.push(result);
  }
  for (let i = 0; i < 5; i++) {
    for (const cohort of i % 2 ? [...cohorts].reverse() : cohorts) await measure(...cohort);
  }
  if (report.runs.some(sample => sample.errors.length || sample.written !== sample.expectedWrites)) process.exitCode = 1;
} finally {
  if (server) { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
  await database?.end();
  if (started) await invoke('pg_ctl', ['stop', '-D', data, '-m', 'fast', '-w']);
  await rm(root, { recursive: true, force: true });
  environment.loadAfter = loadavg();
  await writeFile(output, JSON.stringify(report, null, 2) + '\n');
}
