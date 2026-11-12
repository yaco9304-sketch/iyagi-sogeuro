import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

test('running the server through a filesystem alias starts it and serves the application', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'iyagi-cli-')), entry = join(dir, 'server-alias.mjs'); let child;
  try {
    await symlink(fileURLToPath(new URL('../server.js', import.meta.url)), entry);
    child = spawn(process.execPath, [entry], { env: { ...process.env, PORT: '0', HOST: '127.0.0.1', IYAGI_DATA_FILE: join(dir, 'rooms.json') }, stdio: ['ignore', 'pipe', 'pipe'] });
    const origin = await new Promise((resolve, reject) => {
      let output = '', error = ''; const timer = setTimeout(() => reject(Error('server did not listen')), 5000);
      child.stderr.on('data', bytes => { error += bytes; });
      child.once('error', e => { clearTimeout(timer); reject(e); });
      child.once('exit', code => { clearTimeout(timer); if (!output.includes('http://')) reject(Error(`server exited ${code} before listening: ${error}`)); });
      child.stdout.on('data', bytes => { output += bytes; const match = output.match(/http:\/\/127\.0\.0\.1:\d+/); if (match) { clearTimeout(timer); resolve(match[0]); } });
    });
    const response = await fetch(origin); assert.equal(response.status, 200); assert((await response.text()).includes('이야기 속으로'));
  } finally {
    if (child && child.exitCode === null) { const ended = once(child, 'exit'); child.kill('SIGTERM'); await ended; }
    await rm(dir, { recursive: true, force: true });
  }
});
