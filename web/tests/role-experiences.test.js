import { renderLegacy } from './render-legacy-scene.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import{existsSync}from'node:fs';
import{roleWorks as legacyRoleWorks}from'../dist/role-experience-data.js';import{characterWorkFor}from'../dist/character-experience-data.js';import{createCharacterAttempt,characterChoices,speakAsCharacter,characterResult,characterMoment}from'../dist/character-experience-engine.js';
import{characterRecordRestorable,characterScript}from'../dist/character-script.js';import{CharacterExperience}from'../dist/character-experience.js';import{roleActivityInfo}from'../dist/role-activity-info.js';import{episodes}from'../dist/episode-registry.js';
const roleWorks=legacyRoleWorks.map(work=>characterWorkFor(work.episode,work.role));
function paths(w,a=createCharacterAttempt(w)){return characterResult(w,a)?[a]:characterChoices(w,a).flatMap(c=>paths(w,speakAsCharacter(w,a,c.id)));}
test('seven source-grounded roles each expose independent speech, contextual art and a real comparison on all 83 routes',()=>{
 assert.equal(roleWorks.length,7);let count=0;const ids=new Set();for(const w of roleWorks){assert.equal(characterWorkFor(w.episode,w.role),w);assert(existsSync(new URL('../dist/'+w.art.src,import.meta.url)));assert(w.opening.length<=2);assert(w.sourceExplanation);for(const r of w.readings){assert(!ids.has(r.passage));ids.add(r.passage);assert(r.pages?.length&&r.reading&&r.location&&r.help);}
 for(const a of paths(w)){count++;if(w.role==='shirt-teacher')assert(a.state.history.length>=1&&a.state.history.length<=5);else assert.equal(a.state.history.length,2);assert(characterMoment(w,a,w.readings[0].passage));for(const step of a.state.history){assert(step.origin&&step.response&&step.speech);assert(['adapted','new','original'].includes(step.origin.kind));}const ui=new CharacterExperience();ui.configure(w);ui.attempt=a;ui.page='finish';const html=renderLegacy(ui);assert(!html.includes('character-extra-readings'));assert(!html.includes('undefined'));assert(html.includes('내 체험에서'));}}
 assert.equal(count,83);
});
test('earlier speech changes the later response while typed words remain private expressions of a selected meaning',()=>{
 for(const w of roleWorks){const firsts=characterChoices(w,createCharacterAttempt(w)),states=firsts.map(c=>speakAsCharacter(w,createCharacterAttempt(w),c.id));let memory=false;
 for(const c of characterChoices(w,states[0])){const replies=states.map(a=>speakAsCharacter(w,a,c.id).state.history.at(-1).response);if(new Set(replies).size>1)memory=true;}
 // Mother and parent deliberately vary the decision/response immediately without claiming a forced later memory.
 if(!['mother','emperor-parent'].includes(w.role))assert(memory,w.role);
 const canonical=speakAsCharacter(w,createCharacterAttempt(w),firsts[0].id),typed=speakAsCharacter(w,createCharacterAttempt(w),firsts[0].id,'<b>내가 쓴 말</b>');assert.equal(typed.state.history[0].speech,'<b>내가 쓴 말</b>');assert.equal(typed.state.history[0].response,canonical.state.history[0].response);
 }});
test('records restore only the matching role, and switching a role does not erase its earlier active draft',()=>{
 const records=[],store={get:id=>records.find(r=>r.id===id),list:()=>records,activeFor:()=>records.at(-1),chain:()=>[]};
 const father=roleWorks.find(w=>w.role==='father'),mother=roleWorks.find(w=>w.role==='mother');const a=new CharacterExperience();a.configure(father);a.selected='hf-listen';a.draft='쓰던 아버지 말';a.draftEdited=true;a.editing=true;records.push(a.record('active'));
 const b=new CharacterExperience();b.configure(mother);b.selected='hm-listen';records.push(b.record('active'));const c=new CharacterExperience(store);c.configure(father);c.enter();assert.equal(c.entry,records[0].id);assert(!c.restorable(records[1]));assert(c.restorable(records[0]));assert(characterRecordRestorable(records[0]));assert.equal(records[0].script,characterScript(father));
 const broken={...records[0],role:'mother'};assert(!characterRecordRestorable(broken));
});
test('all twenty roles state their activity format and retained fictional scenes are identified as adaptations',()=>{
 let count=0;for(const e of episodes)for(const r of e.roles){count++;const info=roleActivityInfo(e.id,r.id);assert(info.label);if(['brother','prince-mother','prince-mayor','shirt-friend','emperor-child'].includes(r.id))assert(info.situation?.match(/가상|새로/));}assert.equal(count,20);
});
