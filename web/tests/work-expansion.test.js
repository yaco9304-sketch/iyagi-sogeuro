import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { episodes } from '../dist/episode-registry.js';
import { digestFor } from '../server/discussion-store.js';
const read = path => readFileSync(new URL('../../'+path,import.meta.url),'utf8');
const normal = text => text.normalize('NFC').replace(/\s+/g,' ');
test('published and archived seven editions keep the same content digests after catalogue expansion',()=>{
 for(const row of JSON.parse(read('output/development/phase-37/baseline.json'))) assert.equal(digestFor(row.id),row.sha256,row.id);
});
test('every added source quote exists verbatim in the acquired edition, not in invented branches',()=>{
 for(const e of episodes.slice(2)){
  const original=normal(read(e.source.evidence.replace('.html','.txt')));
  assert.equal(e.roles.length,4);assert.equal(new Set(e.scenes.map(s=>s.actor)).size,4);
  for(const p of e.passages){assert(original.includes(normal(p.quote)),`${e.id}/${p.id}`);assert(e.scenes.some(s=>s.id===p.sceneId));assert(p.readingLabel);assert(p.question);assert.equal(p.interpretations.length,0);}
 }
});
test('new works have distinct themes and do not claim current textbook inclusion',()=>{
 assert.deepEqual(episodes.slice(2).map(e=>e.presentation),['world-literature','modern-literature','world-literature']);
 for(const e of episodes.slice(2)) assert.doesNotMatch(JSON.stringify(e),/2022 개정 교과서 수록|교과서 원문/);
});

test('archived original files match their source evidence hashes',()=>{
 for(const source of JSON.parse(read('evidence/literature/phase37/source-manifest.json'))) for(const file of source.files) assert.equal(createHash('sha256').update(readFileSync(new URL('../../'+file.path,import.meta.url))).digest('hex'),file.sha256,file.path);
});
