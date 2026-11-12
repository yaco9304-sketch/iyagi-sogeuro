import { cloudPool } from '../server/cloud-store.js';

const pool = cloudPool();
try {
  await pool.query(`CREATE TABLE IF NOT EXISTS iyagi_cloud_state (
    id text PRIMARY KEY,
    payload jsonb,
    updated_at timestamptz NOT NULL DEFAULT now()
  )`);
  console.log('Cloud state table is ready; existing rows preserved.');
} finally { await pool.end(); }
