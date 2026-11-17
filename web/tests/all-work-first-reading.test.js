import { renderFirstReading, renderLegacy } from './render-legacy-scene.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {firstReadingFor,newFirstReading,validFirstReading} from '../dist/first-reading.js';
import {rolePaths} from '../dist/role-paths.js';
import {CharacterExperience} from '../dist/character-experience.js';
import {TokkiExperience} from '../dist/tokki-experience.js';
import {ExperienceRecords,validExperienceRecord,recordText} from '../dist/experience-records.js';
const cases=Object.entries(rolePaths).flatMap(([id,r])=>[r.main,...r.contrast].filter(role=>role!=='prince-statue').map(role=>[id,role]));
const memory=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}};
const owner=(store,id,role)=>{if(role==='rabbit')return new TokkiExperience(store);const ui=new CharacterExperience(store);ui.configure(id,role);return ui;};
test('all ten other playable roles have source-backed initial pages and no newly authored story text',()=>{
 assert.equal(cases.length,10);assert.equal(new Set(cases.map(([id])=>id)).size,5);
 for(const [id,role] of cases){const c=firstReadingFor(id,role);assert(c);assert(c.question);assert(c.pages.every(p=>p.blocks.length&&p.location&&p.label.includes('원작 대목')));assert(validFirstReading(newFirstReading(c)));}
 const teacher=firstReadingFor('everlasting-shirt-v1','shirt-teacher');assert.doesNotMatch(JSON.stringify(teacher.pages),/없어서 못 입|어머니께/);
});
test('every role persists initial position and thought, restores it, and exports it separately from later thoughts',()=>{
 for(const [id,role] of cases){
  const storage=memory(),store=new ExperienceRecords(storage),ui=owner(store,id,role);
  ui.page='first-reading';ui.firstReading.position=ui.firstReadingConfig().pages.length;ui.firstReading.note='처음 짚은 말 <script>읽기</script>';ui.persist();
  const saved=store.get(ui.attempt.id);assert(saved);assert(validExperienceRecord(saved));
  const fresh=owner(new ExperienceRecords(storage),id,role);fresh.restore(saved);assert.equal(fresh.page,'first-reading');assert.deepEqual(fresh.firstReading,ui.firstReading);
  assert.match(recordText(saved),/처음 짚은 말/);assert(!renderLegacy(fresh).includes('<script>읽기</script>'));assert.match(renderLegacy(fresh),/&lt;script&gt;/);
  const legacy=structuredClone(saved);delete legacy.ui.firstReading;legacy.ui.page='play';fresh.restore(legacy);assert.equal(fresh.firstReading,null);assert.equal(fresh.page,'play');
 }
});
test('invalid initial-reading payloads are rejected without accepting a different role source',()=>{
 const ui=owner(new ExperienceRecords(memory()),'honggildong-v3','gildong');ui.page='first-reading';const r=ui.record('active');
 for(const patch of [{position:-1},{position:99},{note:2},{note:'x'.repeat(1001)},{entered:'true'},{version:'future'},{key:'honggildong-v3/father'}]){const bad=structuredClone(r);Object.assign(bad.ui.firstReading,patch);assert.equal(validExperienceRecord(bad),false);}
});
test('storage failure retains in-memory first thoughts and offers the existing failure notice',()=>{
 const ui=owner(new ExperienceRecords({getItem:()=>null,setItem:()=>{throw Error('quota')}}),'emperor-clothes-v1','emperor-minister');
 ui.page='first-reading';ui.firstReading.note='보이지 않는 것을 어떻게 말할까';ui.persist();assert.equal(ui.firstReading.note,'보이지 않는 것을 어떻게 말할까');assert.match(renderLegacy(ui),/보관하지 못/);assert.match(recordText(ui.record('active')),/보이지 않는 것을/);
});
test('optional thought uses a labelled form and escape-safe content without a minimum length',()=>{
 const c=firstReadingFor('everlasting-shirt-v1','shirt-changnam'),s=newFirstReading(c);s.position=c.pages.length;s.note='<img src=x>';
 const html=renderFirstReading(c,s);assert.match(html,/name="initialThought"/);assert.match(html,/type="submit"/);assert.doesNotMatch(html,/required|minlength/);assert.match(html,/&lt;img src=x&gt;/);
});
