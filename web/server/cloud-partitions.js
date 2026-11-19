// Cloud persistence, one row per class (its group rooms included) or per friend room.
//
// The earlier layout (cloud-store.js withCloudStore) locked and rewrote one jsonb row that held every
// school's state on every request, polls included. Here:
// - a request loads only the partition its code belongs to;
// - GET requests read without a lock; they write only the poller's presence row, and fall back to a
//   locked write only when the read itself changed state (an expiry sweep, a paused friend room);
// - writes lock one partition row, so classes never wait for each other;
// - presence (`seen`) lives in its own small rows, so a poll never rewrites a class.
// The old single row is copied into partitions once, lazily, and is never modified (see migrateLegacy).
import { RoomStore, RoomError } from './room-store.js';
import { cloudPool, decodeCloudStore } from './cloud-store.js';
import { expiresAt } from './class-writing-store.js';

export const partitionVersion = 1;
export const legacyMarker = 'legacy-single-row';
export const schema = [
  `CREATE TABLE IF NOT EXISTS iyagi_cloud_partition (env text NOT NULL, id text NOT NULL, payload jsonb NOT NULL,
    expires_at timestamptz NOT NULL, updated_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (env, id))`,
  'CREATE INDEX IF NOT EXISTS iyagi_cloud_partition_expiry ON iyagi_cloud_partition (env, expires_at)',
  // Every class code, room code and create request id points at the partition that holds it.
  'CREATE TABLE IF NOT EXISTS iyagi_cloud_code (env text NOT NULL, code text NOT NULL, partition text NOT NULL, PRIMARY KEY (env, code))',
  'CREATE INDEX IF NOT EXISTS iyagi_cloud_code_partition ON iyagi_cloud_code (env, partition)',
  'CREATE TABLE IF NOT EXISTS iyagi_cloud_presence (env text NOT NULL, player text NOT NULL, seen_at bigint NOT NULL, PRIMARY KEY (env, player))',
  `CREATE TABLE IF NOT EXISTS iyagi_cloud_meta (env text NOT NULL, key text NOT NULL, value jsonb NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (env, key))`,
];
// Active partitions allowed at once; replaces the old global cap of 100 rooms shared by every school.
export const partitionLimit = () => Number(process.env.IYAGI_CLOUD_PARTITION_LIMIT) || 3000;
const presenceDays = 2;

export class PartitionConflict extends Error {}

export function encodePartition(store) {
  const rooms = new Set(Object.keys(store.rooms)), classes = new Set(Object.keys(store.classrooms));
  return { partitionVersion, saved: { version: classes.size ? 3 : 2, rooms: store.rooms, classrooms: store.classrooms },
    recoveryAttempts: [...store.recoveryAttempts].filter(([code]) => rooms.has(code)),
    hostRecoveryAttempts: [...store.hostRecoveryAttempts].filter(([code]) => rooms.has(code)),
    teacherAttempts: [...(store.teacherAttempts || [])].filter(([code]) => classes.has(code)) };
}
export function decodePartition(payload, seen = []) {
  const store = payload ? (() => {
    if (payload.partitionVersion !== partitionVersion || !payload.saved || !Array.isArray(payload.recoveryAttempts) || !Array.isArray(payload.hostRecoveryAttempts)) {
      throw new Error('Unsupported cloud partition; original row preserved');
    }
    const restored = new RoomStore({ snapshot: payload.saved, pauseOnRestore: false });
    restored.recoveryAttempts = new Map(payload.recoveryAttempts);
    restored.hostRecoveryAttempts = new Map(payload.hostRecoveryAttempts);
    if (payload.teacherAttempts?.length) restored.teacherAttempts = new Map(payload.teacherAttempts);
    return restored;
  })() : new RoomStore();
  store.seen = new Map(seen);
  return store;
}

export function playersOf(payload) {
  return Object.values(payload?.saved?.rooms || {}).flatMap(room => room.players.filter(p => !p.npc).map(p => p.id));
}
const unitCodes = store => [...Object.keys(store.classrooms), ...Object.keys(store.rooms)];
const aliases = store => [
  ...Object.values(store.classrooms).map(c => c.createKey && `class-req:${c.createKey}`),
  ...Object.values(store.rooms).filter(r => !r.classroom).map(r => r.createKey && `room-req:${r.createKey}`),
].filter(Boolean);
const owner = store => Object.keys(store.classrooms)[0] ?? Object.keys(store.rooms)[0] ?? null;
const expiry = store => Math.max(...[...Object.values(store.classrooms), ...Object.values(store.rooms)].map(v => expiresAt(v, store.ttlMs)));
function changedSeen(before, after) {
  return [...after].filter(([id, at]) => before.get(id) !== at);
}

// Which partition a request needs, read from its path (and, for creates, its request id).
export function routeOf({ method, pathname, body }) {
  if (pathname === '/api/maintenance') return { kind: 'maintenance' };
  const requestId = typeof body?.requestId === 'string' ? body.requestId : null;
  if (method === 'POST' && pathname === '/api/classes') return { kind: 'create', alias: requestId && `class-req:${requestId}` };
  if (method === 'POST' && pathname === '/api/rooms') return { kind: 'create', alias: requestId && `room-req:${requestId}` };
  const code = pathname.match(/^\/api\/(?:classes|rooms)\/(\d{6})(?:\/|$)/)?.[1];
  if (code) return { kind: 'code', code, read: method === 'GET' || method === 'HEAD' };
  return { kind: 'none' };
}

// The old single row, cut into the partitions this module reads. Pure; the caller stores the parts.
export function splitLegacyState(payload) {
  const store = decodeCloudStore(payload), parts = [], grouped = new Set();
  const part = (classrooms, rooms) => {
    const sub = new RoomStore();
    sub.classrooms = classrooms; sub.rooms = rooms;
    sub.recoveryAttempts = store.recoveryAttempts; sub.hostRecoveryAttempts = store.hostRecoveryAttempts;
    const encoded = JSON.parse(JSON.stringify(encodePartition(sub))), players = new Set(playersOf(encoded));
    parts.push({ id: owner(sub), payload: encoded, expiresAt: expiry(sub), codes: [...unitCodes(sub), ...aliases(sub)],
      seen: [...store.seen].filter(([id]) => players.has(id)) });
  };
  for (const [code, value] of Object.entries(store.classrooms)) {
    value.groups.forEach(room => grouped.add(room));
    part({ [code]: value }, Object.fromEntries(value.groups.map(room => [room, store.rooms[room]])));
  }
  for (const [code, room] of Object.entries(store.rooms)) if (!grouped.has(code)) part({}, { [code]: room });
  return parts;
}

async function readOnly(operation, code, backend) {
  const found = await backend.read(code), payload = found?.payload ?? null;
  const store = decodePartition(payload, await backend.presence(playersOf(payload)));
  const before = JSON.stringify(encodePartition(store)), loaded = new Map(store.seen);
  store.sweep();
  const value = await operation(store);
  if (JSON.stringify(encodePartition(store)) !== before) return null;
  await backend.touch(changedSeen(loaded, store.seen));
  return { value };
}

async function writeThrough(operation, route, tx, limit) {
  let id = await tx.resolve(route.kind === 'code' ? route.code : route.alias);
  const payload = id ? await tx.lock(id) : null;
  if (!payload) id = null;
  if (!id && route.kind === 'create' && await tx.count() >= limit) throw new RoomError(503, '지금은 새 수업을 열 수 없어요. 잠시 뒤 다시 해 주세요.');
  const store = decodePartition(payload, await tx.presence(playersOf(payload))), loaded = new Map(store.seen);
  store.sweep();
  const value = await operation(store);
  const target = id ?? owner(store);
  if (target && !unitCodes(store).length) await tx.drop(target);
  else if (target) {
    if (!id && (Object.keys(store.classrooms).length > 1 || (!Object.keys(store.classrooms).length && Object.keys(store.rooms).length > 1))) {
      throw new Error('A new cloud partition must hold one class or one room');
    }
    const codes = [...unitCodes(store), ...aliases(store)];
    if (!await tx.claim(codes, target)) throw new PartitionConflict('code taken');
    if (!await tx.write(target, encodePartition(store), expiry(store), !id)) throw new PartitionConflict('partition taken');
    if (id) await tx.prune(target, codes);
  }
  await tx.touch(changedSeen(loaded, store.seen));
  return value;
}

export async function withPartitions(operation, request, backend, { limit = partitionLimit() } = {}) {
  await backend.prepare();
  const route = routeOf(request);
  if (route.kind === 'maintenance') { await backend.maintenance(Date.now()); return operation(new RoomStore()); }
  if (route.kind === 'none') return operation(new RoomStore());
  if (route.kind === 'code' && route.read) {
    const done = await readOnly(operation, route.code, backend);
    if (done) return done.value;
  }
  // A conflict means a concurrent create took the same code or request id; the retry sees its result.
  for (let attempt = 1; ; attempt++) {
    try { return await backend.transaction(tx => writeThrough(operation, route, tx, limit)); }
    catch (error) { if (!(error instanceof PartitionConflict) || attempt >= 5) throw error; }
  }
}

export function postgresPartitions(database, env) {
  let ready = null;
  const presence = async (client, ids) => ids.length
    ? (await client.query('SELECT player, seen_at FROM iyagi_cloud_presence WHERE env = $1 AND player = ANY($2::text[])', [env, ids])).rows.map(r => [r.player, Number(r.seen_at)])
    : [];
  const touch = async (client, entries) => {
    if (!entries.length) return;
    await client.query(`INSERT INTO iyagi_cloud_presence (env, player, seen_at) SELECT $1, * FROM unnest($2::text[], $3::bigint[])
      ON CONFLICT (env, player) DO UPDATE SET seen_at = GREATEST(iyagi_cloud_presence.seen_at, excluded.seen_at)`,
    [env, entries.map(([id]) => id), entries.map(([, at]) => at)]);
  };
  const insertCodes = (client, codes, id) => client.query(`INSERT INTO iyagi_cloud_code (env, code, partition)
    SELECT $1, code, $3 FROM unnest($2::text[]) AS code ON CONFLICT (env, code) DO NOTHING`, [env, codes, id]);
  async function migrateLegacy(client) {
    if ((await client.query('SELECT 1 FROM iyagi_cloud_meta WHERE env = $1 AND key = $2', [env, legacyMarker])).rows.length) return;
    const table = (await client.query("SELECT to_regclass('iyagi_cloud_state') AS name")).rows[0].name;
    const source = table ? (await client.query('SELECT payload, updated_at FROM iyagi_cloud_state WHERE id = $1', [env])).rows[0] : null;
    const parts = source?.payload ? splitLegacyState(source.payload) : [];
    for (const part of parts) {
      // DO NOTHING: a partition already written by this layout is newer than the old row.
      await client.query(`INSERT INTO iyagi_cloud_partition (env, id, payload, expires_at) VALUES ($1, $2, $3::jsonb, to_timestamp($4 / 1000.0))
        ON CONFLICT (env, id) DO NOTHING`, [env, part.id, JSON.stringify(part.payload), part.expiresAt]);
      await insertCodes(client, part.codes, part.id);
      if (part.seen.length) await client.query(`INSERT INTO iyagi_cloud_presence (env, player, seen_at) SELECT $1, * FROM unnest($2::text[], $3::bigint[])
        ON CONFLICT (env, player) DO NOTHING`, [env, part.seen.map(([id]) => id), part.seen.map(([, at]) => at)]);
    }
    await client.query('INSERT INTO iyagi_cloud_meta (env, key, value) VALUES ($1, $2, $3::jsonb) ON CONFLICT (env, key) DO NOTHING',
      [env, legacyMarker, JSON.stringify({ partitions: parts.length, sourceUpdatedAt: source?.updated_at ?? null, legacyRowKept: Boolean(source) })]);
  }
  async function inTransaction(work) {
    const client = await database.connect();
    try {
      await client.query('BEGIN');
      await client.query("SET LOCAL lock_timeout = '10s'");
      await client.query("SET LOCAL statement_timeout = '15s'");
      const value = await work(client);
      await client.query('COMMIT');
      return value;
    } catch (error) {
      await client.query('ROLLBACK').catch(() => {});
      throw error;
    } finally { client.release(); }
  }
  return {
    prepare() {
      ready ??= inTransaction(async client => {
        await client.query("SELECT pg_advisory_xact_lock(hashtext('iyagi-cloud-partitions'))");
        for (const statement of schema) await client.query(statement);
        await migrateLegacy(client);
      }).catch(error => { ready = null; throw error; });
      return ready;
    },
    async read(code) {
      const { rows } = await database.query(`SELECT p.id, p.payload FROM iyagi_cloud_code c JOIN iyagi_cloud_partition p ON p.env = c.env AND p.id = c.partition
        WHERE c.env = $1 AND c.code = $2`, [env, code]);
      return rows[0] ?? null;
    },
    presence: ids => presence(database, ids),
    touch: entries => touch(database, entries),
    transaction: work => inTransaction(client => work({
      resolve: async code => code ? (await client.query('SELECT partition FROM iyagi_cloud_code WHERE env = $1 AND code = $2', [env, code])).rows[0]?.partition ?? null : null,
      lock: async id => (await client.query('SELECT payload FROM iyagi_cloud_partition WHERE env = $1 AND id = $2 FOR UPDATE', [env, id])).rows[0]?.payload ?? null,
      count: async () => Number((await client.query('SELECT count(*) AS n FROM iyagi_cloud_partition WHERE env = $1 AND expires_at > now()', [env])).rows[0].n),
      async claim(codes, id) {
        await insertCodes(client, codes, id);
        return !(await client.query('SELECT 1 FROM iyagi_cloud_code WHERE env = $1 AND code = ANY($2::text[]) AND partition <> $3 LIMIT 1', [env, codes, id])).rows.length;
      },
      async write(id, payload, until, created) {
        const sql = created
          ? `INSERT INTO iyagi_cloud_partition (env, id, payload, expires_at) VALUES ($1, $2, $3::jsonb, to_timestamp($4 / 1000.0))
             ON CONFLICT (env, id) DO NOTHING RETURNING id`
          : 'UPDATE iyagi_cloud_partition SET payload = $3::jsonb, expires_at = to_timestamp($4 / 1000.0), updated_at = now() WHERE env = $1 AND id = $2 RETURNING id';
        return (await client.query(sql, [env, id, JSON.stringify(payload), until])).rows.length === 1;
      },
      prune: (id, keep) => client.query('DELETE FROM iyagi_cloud_code WHERE env = $1 AND partition = $2 AND NOT (code = ANY($3::text[]))', [env, id, keep]),
      async drop(id) {
        await client.query('DELETE FROM iyagi_cloud_partition WHERE env = $1 AND id = $2', [env, id]);
        await client.query('DELETE FROM iyagi_cloud_code WHERE env = $1 AND partition = $2', [env, id]);
      },
      presence: ids => presence(client, ids),
      touch: entries => touch(client, entries),
    })),
    maintenance: now => inTransaction(async client => {
      await client.query('DELETE FROM iyagi_cloud_partition WHERE env = $1 AND expires_at < now()', [env]);
      await client.query(`DELETE FROM iyagi_cloud_code c WHERE c.env = $1 AND NOT EXISTS
        (SELECT 1 FROM iyagi_cloud_partition p WHERE p.env = c.env AND p.id = c.partition)`, [env]);
      await client.query('DELETE FROM iyagi_cloud_presence WHERE env = $1 AND seen_at < $2', [env, now - presenceDays * 86400000]);
    }),
  };
}

// The same contract in memory, for tests and local measurement. One write at a time; a failed
// transaction restores what it touched.
export function memoryPartitions({ legacy = null } = {}) {
  const db = { partitions: new Map(), codes: new Map(), presence: new Map(), meta: new Map() };
  const copy = value => JSON.parse(JSON.stringify(value));
  let chain = Promise.resolve();
  const presence = async ids => ids.filter(id => db.presence.has(id)).map(id => [id, db.presence.get(id)]);
  const touch = async entries => { for (const [id, at] of entries) db.presence.set(id, Math.max(at, db.presence.get(id) ?? -Infinity)); };
  const tx = {
    resolve: async code => (code && db.codes.get(code)) ?? null,
    lock: async id => db.partitions.has(id) ? copy(db.partitions.get(id).payload) : null,
    count: async () => [...db.partitions.values()].filter(p => p.expiresAt > Date.now()).length,
    async claim(codes, id) { for (const code of codes) if (!db.codes.has(code)) db.codes.set(code, id); return codes.every(code => db.codes.get(code) === id); },
    async write(id, payload, until, created) {
      if (created === db.partitions.has(id)) return false;
      db.partitions.set(id, { payload: copy(payload), expiresAt: until }); return true;
    },
    async prune(id, keep) { for (const [code, owner] of db.codes) if (owner === id && !keep.includes(code)) db.codes.delete(code); },
    async drop(id) { db.partitions.delete(id); for (const [code, owner] of db.codes) if (owner === id) db.codes.delete(code); },
    presence, touch,
  };
  const snapshot = () => Object.fromEntries(Object.entries(db).map(([key, map]) => [key, new Map(map)]));
  return {
    db,
    async prepare() {
      if (db.meta.has(legacyMarker)) return;
      const parts = legacy ? splitLegacyState(legacy) : [];
      for (const part of parts) {
        if (!db.partitions.has(part.id)) db.partitions.set(part.id, { payload: copy(part.payload), expiresAt: part.expiresAt });
        for (const code of part.codes) if (!db.codes.has(code)) db.codes.set(code, part.id);
        for (const [id, at] of part.seen) if (!db.presence.has(id)) db.presence.set(id, at);
      }
      db.meta.set(legacyMarker, { partitions: parts.length });
    },
    async read(code) { const id = db.codes.get(code); return id && db.partitions.has(id) ? { id, payload: copy(db.partitions.get(id).payload) } : null; },
    presence, touch,
    transaction(work) {
      const run = chain.then(async () => {
        const saved = snapshot();
        try { return await work(tx); } catch (error) { Object.assign(db, saved); throw error; }
      });
      chain = run.catch(() => {});
      return run;
    },
    async maintenance(now) {
      for (const [id, p] of db.partitions) if (p.expiresAt < now) await tx.drop(id);
      for (const [id, at] of db.presence) if (at < now - presenceDays * 86400000) db.presence.delete(id);
    },
  };
}

let backend = null;
export function partitionedCloudStore(operation, request) {
  backend ??= postgresPartitions(cloudPool(), process.env.VERCEL_ENV || 'development');
  return withPartitions(operation, request, backend);
}
