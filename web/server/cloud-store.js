import pg from 'pg';
import { RoomStore } from './room-store.js';

let pool;
export function cloudPool() {
  if (!pool) {
    if (!process.env.IYAGI_DATABASE_URL) throw new Error('Cloud database is not configured');
    const connection = new URL(process.env.IYAGI_DATABASE_URL);
    connection.searchParams.set('sslmode', 'verify-full');
    pool = new pg.Pool({ connectionString: connection.toString(), max: 2,
      connectionTimeoutMillis: 5000, idleTimeoutMillis: 1000 });
    pool.on('error', error => console.error('Cloud connection error', error.code || error.name));
  }
  return pool;
}

export function encodeCloudStore(store) {
  const players = new Set(Object.values(store.rooms).flatMap(room => room.players.map(player => player.id)));
  return { cloudVersion: 1, saved: { version: Object.keys(store.classrooms).length ? 3 : 2,
    rooms: store.rooms, classrooms: store.classrooms },
    seen: [...store.seen].filter(([id]) => players.has(id)),
    recoveryAttempts: [...store.recoveryAttempts], hostRecoveryAttempts: [...store.hostRecoveryAttempts] };
}

export function decodeCloudStore(payload) {
  if (!payload) return new RoomStore();
  if (payload.cloudVersion !== 1 || !payload.saved || !Array.isArray(payload.seen) ||
      !Array.isArray(payload.recoveryAttempts) || !Array.isArray(payload.hostRecoveryAttempts)) {
    throw new Error('Unsupported cloud state; original row preserved');
  }
  const store = new RoomStore({ snapshot: payload.saved, pauseOnRestore: false });
  store.seen = new Map(payload.seen);
  store.recoveryAttempts = new Map(payload.recoveryAttempts);
  store.hostRecoveryAttempts = new Map(payload.hostRecoveryAttempts);
  return store;
}

export async function withCloudStore(operation, { database = cloudPool(), key = process.env.VERCEL_ENV || 'development' } = {}) {
  const client = await database.connect();
  try {
    await client.query('BEGIN');
    await client.query("SET LOCAL lock_timeout = '10s'");
    await client.query("SET LOCAL statement_timeout = '15s'");
    await client.query('INSERT INTO iyagi_cloud_state (id, payload) VALUES ($1, NULL) ON CONFLICT (id) DO NOTHING', [key]);
    const result = await client.query('SELECT payload FROM iyagi_cloud_state WHERE id = $1 FOR UPDATE', [key]);
    const store = decodeCloudStore(result.rows[0].payload);
    store.sweep();
    const value = await operation(store);
    await client.query('UPDATE iyagi_cloud_state SET payload = $2::jsonb, updated_at = now() WHERE id = $1',
      [key, JSON.stringify(encodeCloudStore(store))]);
    await client.query('COMMIT');
    return value;
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally { client.release(); }
}
