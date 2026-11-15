import test from 'node:test';
import assert from 'node:assert/strict';
import {soloThoughts,appendSoloThought} from '../dist/solo-to-class.js';
import {soloFixture} from './fixtures/solo-thought.mjs';
import {rolePaths} from '../dist/role-paths.js';
test('all five works and eleven roles expose only same-work personal thoughts without writing storage',()=>{
 for(const [episode,roles] of Object.entries(rolePaths))for(const role of [roles.main,...roles.contrast]){
  const fixture=soloFixture(episode,role);const storage={getItem:key=>key===fixture.key?fixture.value:null,setItem(){assert.fail('read-only picker');}};
  const result=soloThoughts(storage,episode);assert.equal(result.unreadable,false);assert.equal(result.items.length,1);assert.equal(result.items[0].text,'혼자 생각한 까닭');assert.equal(result.items[0].role,role);
  assert.equal(soloThoughts(storage,episode==='honggildong-v3'?'everlasting-shirt-v1':'honggildong-v3').items.length,0);
 }
});
test('invalid records, unavailable storage and internal prince preview are not imported',()=>{
 assert.equal(soloThoughts({getItem(){throw Error('blocked');}},'honggildong-v3').unreadable,true);
 assert.equal(soloThoughts({getItem:()=>'{bad'},'happy-prince-v1').items.length,0);
 assert.equal(soloThoughts({getItem:key=>key==='iyagi-internal-prince-preview-v1'?soloFixture('happy-prince-v1','prince-statue').value:null},'happy-prince-v1').items.length,0);
});
test('chosen excerpt is appended, labelled as personal thought, never truncates or overwrites current writing',()=>{
 const item={roleName:'아버지',label:'체험 전 생각'};const current='지금 생각';
 assert.equal(appendSoloThought(current,item,'호칭의 뜻이 궁금했다',1000),'지금 생각\n\n[혼자 하기에서 남긴 생각 · 아버지 · 체험 전 생각]\n호칭의 뜻이 궁금했다');
 assert.throws(()=>appendSoloThought(current,item,'x'.repeat(1000),1000),/쓰던 글은 그대로/);
 assert.throws(()=>appendSoloThought(current,item,'  ',1000),/골라/);
 assert.equal(current,'지금 생각');
});
