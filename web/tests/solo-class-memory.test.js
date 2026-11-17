import {renderClassDialogue} from './render-class-dialogue.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {soloMemories} from '../dist/solo-class-memory.js';
import {rolePaths} from '../dist/role-paths.js';
import {soloFixture} from './fixtures/solo-thought.mjs';
import {ClassroomDialogue} from '../dist/classroom-dialogue.js';
import {dialogueForRole} from '../dist/dialogue-activity.js';

test('all eleven solo roles can recall their same-work note without changing storage',()=>{
 for(const [episode,roles] of Object.entries(rolePaths))for(const role of [roles.main,...roles.contrast]){
  const fixture=soloFixture(episode,role,'내가 남긴 근거');
  const disk={getItem:key=>key===fixture.key?fixture.value:null,setItem(){assert.fail('read-only');},removeItem(){assert.fail('read-only');}};
  const result=soloMemories(disk,episode);
  assert.equal(result.unreadable,false);assert.equal(result.items.length,1);
  assert.equal(result.items[0].role,role);assert(result.items[0].readings.some(r=>r.response==='내가 남긴 근거'&&r.text));
  assert.equal(soloMemories(disk,episode==='honggildong-v3'?'everlasting-shirt-v1':'honggildong-v3').items.length,0);
 }
});
test('chosen lines remain available without a written reflection and stored wording is preserved',()=>{
 const fixture=soloFixture('honggildong-v3','father','');const data=JSON.parse(fixture.value);
 data.records[0].snapshot.lines=[{kind:'mine',label:'나',text:'당시 고른 말 <img src=x>'},{kind:'reply',label:'길동',text:'당시 돌아온 말'}];
 data.records[0].snapshot.readings[0].marked='원작 대목 · 당시 표시';
 const disk={getItem:()=>JSON.stringify(data)};
 const item=soloMemories(disk,'honggildong-v3').items[0];
 assert.deepEqual(item.lines,data.records[0].snapshot.lines);assert.equal(item.readings[0].marked,'원작 대목 · 당시 표시');
});
test('empty, corrupt, blocked, and internal-preview records cannot become a recalled experience',()=>{
 assert.deepEqual(soloMemories(null,'happy-prince-v1'),{items:[],unreadable:false});
 for(const disk of [{getItem:()=>'{bad'},{getItem(){throw Error('blocked');}}])assert.deepEqual(soloMemories(disk,'happy-prince-v1'),{items:[],unreadable:true});
 const fixture=soloFixture('happy-prince-v1','prince-statue');
 assert.equal(soloMemories({getItem:key=>key==='iyagi-internal-prince-preview-v1'?fixture.value:null},'happy-prince-v1').items.length,0);
});

test('every primary classroom shows actual first and final judgments without enabling unsupported submission fields',()=>{
 for(const [episode,roles] of Object.entries(rolePaths)){
  const definition=dialogueForRole(episode,roles.main),choices=definition.work.nodes[definition.work.start].choices;
  for(const final of [choices[0],choices.at(-1)]){
   const room={snapshot:{stage:'wrap',current:{first:choices[0].id,final:final.id}}};
   const ui=new ClassroomDialogue(room,null);ui.configure(definition.work);ui.definition=definition;
   const markup=renderClassDialogue(ui, 'judgment');
   assert(markup.includes('data-class-judgments'));assert(markup.includes(choices[0].label));assert(markup.includes(final.label));
   assert.equal(markup.includes('name="discussion-thought-change"'),Boolean(definition.learningSupport));
   room.snapshot.stage='first';assert.equal(renderClassDialogue(ui, 'judgment'),'','no later judgment before it exists');
  }
 }
});

test('a thought-change-only record remains readable without uploading or inventing a reflection',()=>{
 const fixture=soloFixture('honggildong-v3','father','');const data=JSON.parse(fixture.value);
 data.records[0].snapshot.readings[0].thoughtChange='생각이 그대로예요';
 data.records[0].snapshot.readings[0].thoughtBasis='끝까지 듣기';
 const disk={getItem:()=>JSON.stringify(data),setItem(){assert.fail('must not write');}};
 const item=soloMemories(disk,'honggildong-v3').items[0];
 assert.equal(item.readings[0].thoughtChange,'생각이 그대로예요');assert.equal(item.readings[0].thoughtBasis,'끝까지 듣기');assert.equal(item.readings[0].response,'');
});
