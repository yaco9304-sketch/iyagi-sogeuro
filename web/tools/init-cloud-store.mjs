import { cloudPool } from '../server/cloud-store.js';
import { schema } from '../server/cloud-partitions.js';

// Creates missing tables only. Existing rows, including the old single-row state, are preserved.
// The partition tables are also created on a function's first request; running this first only
// moves that step out of a student's request.
const pool = cloudPool();
try {
  await pool.query(`CREATE TABLE IF NOT EXISTS iyagi_cloud_state (
    id text PRIMARY KEY,
    payload jsonb,
    updated_at timestamptz NOT NULL DEFAULT now()
  )`);
  for (const statement of schema) await pool.query(statement);
  console.log('Cloud state and partition tables are ready; existing rows preserved.');
} finally { await pool.end(); }
