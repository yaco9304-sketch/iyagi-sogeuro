import test from 'node:test';
import assert from 'node:assert/strict';
import {episodes} from '../dist/episode-registry.js';
import {characterWorkFor} from '../dist/character-experience-data.js';
import {rolePaths,perspectiveReadings} from '../dist/role-paths.js';
test('all twenty roles retain a route while new entry separates eleven encounters and nine source readings',()=>{
 let experiences=0,readings=0;
 for(const e of episodes){const p=rolePaths[e.id],ids=[p.main,...p.contrast,...p.reading];assert.equal(new Set(ids).size,4);assert.deepEqual(new Set(ids),new Set(e.roles.map(r=>r.id)));
 experiences+=1+p.contrast.length;readings+=p.reading.length;
 for(const id of p.reading){assert(characterWorkFor(e.id,id),'old role can still resume');const source=perspectiveReadings(e.id,id);assert(source.length);assert(source.every(r=>r.location&&r.pages.flat().every(b=>b.text)));}
 }
 assert.equal(experiences,11);assert.equal(readings,9);
});

test('source-only minister readings do not presume a prior role experience',()=>{
 const readings=perspectiveReadings('palace-draft-v4','minister');
 assert(readings.every(r=>!r.time?.includes('체험보다')));
 assert(readings.some(r=>r.time?.includes('그 뒤')));
});
