import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const web = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const destination = resolve(web, 'build');
const manifestFile = resolve(destination, 'manifest.json');
const readManifest = async () => JSON.parse(await readFile(manifestFile, 'utf8'));
async function verify(manifest) {
  for (const entry of [...manifest.executable, ...manifest.source]) {
    const bytes = await readFile(resolve(destination, entry.path));
    assert.equal(bytes.length, entry.bytes, entry.path);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), entry.sha256, entry.path);
    if (entry.path.startsWith('source/')) assert.deepEqual(bytes, await readFile(resolve(web, entry.path.slice(7))), `current source: ${entry.path}`);
  }
}
const first = await readManifest();
await verify(first);
if (process.argv.includes('--rebuild')) {
  execFileSync(process.execPath, [resolve(web, 'tools/build-usb.mjs')], { cwd: web, stdio: 'inherit' });
  const second = await readManifest();
  await verify(second);
  assert.deepEqual(second.executable, first.executable, 'rebuild executable hashes');
  assert.deepEqual(second.source, first.source, 'rebuild source hashes');
}
console.log(`SHA-256 verified: ${first.executable.length} executable files, ${first.source.length} source files${process.argv.includes('--rebuild') ? '; rebuild identical' : ''}.`);
