import { renderLegacy } from './render-legacy-scene.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {TokkiExperience,tokkiScriptR1} from '../dist/tokki-experience.js';
import {createExperience,enterCourt,applyAction} from '../dist/tokki-experience-engine.js';
import {ExperienceRecords,validExperienceRecord,recordText} from '../dist/experience-records.js';
import {princeSourceQuotes,princeEvidenceLine} from '../experiments/prince-reading-evidence.js';
import {createPreview,activeEntry,restorePreview,retryPreview,dispatchPreview} from '../experiments/prince-preview-state.js';
import {princePrototypeActions} from '../experiments/prince-three-nights.js';
import {princeMemories,princeStorageKey} from '../experiments/prince-records.js';
const memory=()=>{const map=new Map();return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};};
function rabbit(){const storage=memory(),store=new ExperienceRecords(storage),ui=new TokkiExperience(store);ui.attempt=['claim','persist','escort'].reduce((a,id)=>applyAction(a,id),enterCourt(createExperience()));ui.page='finish';return {ui,store};}
test('rabbit marks source dialogue, retains thought and text, and exports the distinction from simulation',()=>{
 const {ui,store}=rabbit();ui.annotations.claim={change:'same',mark:{turn:0,part:'said'}};ui.responses.claim='증거를 요구하는 말투가 마음에 남았어요.';
 assert.equal(ui.selectedReadingMark().label,'가상 체험에서 짚은 말');assert(ui.markSourceLine({page:1,block:1}));
 assert.match(ui.selectedReadingMark().text,/증거/);assert.equal(ui.annotations.claim.change,'same');
 const record=store.get(ui.attempt.id);assert(validExperienceRecord(record));const restored=new TokkiExperience(store);restored.restore(record);
 assert.deepEqual(restored.selectedReadingMark(),ui.selectedReadingMark());assert.match(recordText(record),/원작 대목에서 짚은 말/);assert.match(recordText(record),/생각이 그대로예요/);
 assert(restored.markSourceLine(null));assert.equal(restored.annotations.claim.change,'same');assert.equal(restored.responses.claim,ui.responses.claim);
});
test('rabbit accepts shore narration and plea within one topic, rejects omission, foreign topic and invented text',()=>{
 const {ui}=rabbit();ui.topic='shore';assert(ui.markSourceLine({page:2,block:0}));assert(ui.markSourceLine({page:3,block:0}));
 for(const mark of [{page:3,block:2},{page:1,block:0},{page:-1,block:0},{page:3,block:99},{turn:0,part:'said'}])assert.equal(ui.markSourceLine(mark),false);
 ui.reflectionPage=2;const saved=ui.record('active');const copy=new TokkiExperience({chain:()=>[saved]});copy.restore(saved);assert.equal(copy.sourcePage,2);
 assert.match(renderLegacy(copy),/두 동강/);assert.match(renderLegacy(copy),/data-source-block="0"/);
});
test('old rabbit summaries never become markable original quotations; old virtual marks survive',()=>{
 const {ui}=rabbit();ui.script=tokkiScriptR1;
 for(let i=0;i<ui.originalPages.length;i++){const p=ui.originalPages[i];if(!p.passage){ui.topic=p.id;assert.equal(ui.markSourceLine({page:i,block:0}),false);}}
 ui.topic='claim';ui.annotations.claim={mark:{turn:0,part:'said'}};assert.match(ui.selectedReadingMark().text,/나:/);
});
test('prince marks only translated quotation spans, never summary wording or invalid offsets',()=>{
 assert(princeSourceQuotes(0).length>0);assert.equal(princeSourceQuotes(7).length,0);assert.equal(princeSourceQuotes(12).length,0);
 assert.match(princeEvidenceLine({page:3,quote:1}).text,/시키는/);
 for(const mark of [null,{page:7,quote:0},{page:0,quote:99},{page:-1,quote:0},{page:0,quote:-1}])assert.equal(princeEvidenceLine(mark),null);
});
test('prince optional annotations preserve old saves and reject mismatched source references',()=>{
 const bundle=createPreview('evidence');assert(restorePreview(bundle));const ui=activeEntry(bundle).ui;
 ui.evidence=3;ui.evidenceMark={page:3,quote:1};ui.thoughtChange='clearer';assert(restorePreview(bundle));
 ui.evidence=2;assert.equal(restorePreview(bundle),null);ui.evidence=3;ui.thoughtChange='correct';assert.equal(restorePreview(bundle),null);
});
test('prince marked-only evidence is available to classroom memory and retry preserves parent annotations',()=>{
 let bundle=createPreview('parent');for(let i=0;i<60&&activeEntry(bundle).record.state.phase!=='reading';i++){
  const e=activeEntry(bundle),type=princePrototypeActions(e.record).find(a=>['request','ask_stay','continue','maintain','confirm','ask_city_report','read_original'].includes(a));assert(type);bundle=dispatchPreview(bundle,{type,revision:e.record.state.revision});
 }
 const e=activeEntry(bundle);assert.equal(e.record.state.phase,'reading');Object.assign(e.ui,{evidence:3,evidenceMark:{page:3,quote:1},thoughtChange:'same'});
 const storage=memory();storage.setItem(princeStorageKey,JSON.stringify(bundle));const result=princeMemories(storage);assert(!result.unreadable);assert.match(result.items[0].readings[0].marked,/시키는 대로/);assert.equal(result.items[0].readings[0].thoughtChange,'생각이 그대로예요');
 const retried=retryPreview(bundle,'child');assert.deepEqual(retried.attempts[0],e);assert.equal(activeEntry(retried).ui.evidence,null);assert.equal(activeEntry(retried).ui.evidenceMark,undefined);
});
