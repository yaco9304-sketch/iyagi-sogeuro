import {tokkiScriptR1} from '../dist/tokki-experience.js';
import { renderTurn, renderLegacy } from './render-legacy-scene.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {characterWorks} from '../dist/character-experience-data.js';
import {CharacterExperience} from '../dist/character-experience.js';
import {characterScript,characterRecordRestorable} from '../dist/character-script.js';
import {createCharacterAttempt,characterChoices,speakAsCharacter,characterResult,characterMoment} from '../dist/character-experience-engine.js';
import {TokkiExperience,tokkiScript} from '../dist/tokki-experience.js';
import {createExperience,enterCourt,applyAction,availableActions,outcome,comparisonFor,legacyVersion} from '../dist/tokki-experience-engine.js';
import {originalPages} from '../dist/tokki-experience-data.js';
import {episodes} from '../dist/episode-registry.js';
import {ExperienceRecords} from '../dist/experience-records.js';
const before=JSON.parse(readFileSync(new URL('../../output/development/n3-four-readings-2026-11-07/before-contracts.json',import.meta.url)));
const old=JSON.parse(readFileSync(new URL('../../output/development/n3-four-readings-2026-11-07/before-records.json',import.meta.url)));
const semantic=a=>({actions:a.state.history.map(h=>({action:h.action,speech:h.speech,response:h.response,speaker:h.speaker,listeners:h.listeners,transition:h.transition||'',facts:h.facts||null})),end:a.state.end||a.state.agreement||'hold'});
const paths=(w,a=createCharacterAttempt(w))=>characterResult(w,a)?[a]:characterChoices(w,a).flatMap(c=>paths(w,speakAsCharacter(w,a,c.id)));
const rabbit=(a=createExperience())=>outcome(a)?[a]:[...(a.state.place==='foyer'?rabbit(enterCourt(a)):[]),...availableActions(a).flatMap(id=>rabbit(applyAction(a,id)))];
const memory=()=>{const data=new Map();return new ExperienceRecords({getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)});};

test('N3 preserves every episode byte projection, Gildong script and all 222 existing solo semantic routes',()=>{
 for(const e of episodes)assert.equal(createHash('sha256').update(JSON.stringify(e)).digest('hex'),before.episodeHashes[e.id],e.id);
 assert.equal(characterScript(characterWorks[0]),before.scripts[characterWorks[0].episode]);
 for(const w of characterWorks)assert.deepEqual(paths(w).map(semantic),before.routes[w.episode]);
 // Phase K v5 changes only the other-medicine branch; the saved v4 edition keeps all 108 routes exactly.
 assert.equal(rabbit(createExperience(legacyVersion)).length,108);assert.deepEqual(rabbit(createExperience(legacyVersion)).map(semantic),before.routes['tokki-palace']);
});

test('all 75 refined character routes compare an actual first exchange with a sourced or invented reaction',()=>{
 let count=0;
 for(const w of characterWorks.slice(1))for(const a of paths(w)){
  count++;const m=characterMoment(w,a,w.readings[0].passage);assert(m);assert.equal(m,a.state.history[0]);
  const ui=new CharacterExperience();ui.configure(w);ui.attempt=a;ui.page='finish';ui.sourcePage=ui.comparePage();
  assert(renderLegacy(ui, 'comparison').includes(m.response));assert(!renderLegacy(ui, 'comparison').includes('이 대목의 사건을 겪지 않았어요'));
  for(const h of a.state.history){assert(['modern','adapted','new'].includes(h.origin.kind));if(h.origin.kind!=='new')assert(h.origin.location);assert(renderTurn(ui,h).includes(h.origin.note));}
  assert.equal(ui.passage().pages.length,3);assert(ui.passage().readingLabel.includes('현대어'));
 }assert.equal(count,75);
});

test('rabbit compares the real respondent, keeps all three source topics and distinguishes summary from transcribed speech',()=>{
 for(const a of rabbit())for(const h of a.state.history)assert(h.origin?.note);
 let a=applyAction(createExperience(),'protest');a=applyAction(enterCourt(a),'claim');
 const own=comparisonFor(a,'doubt');assert.equal(own.speaker,'turtle');assert.equal(own.origin.kind,'new');
 const ui=new TokkiExperience();ui.attempt=a;ui.topic='doubt';assert(renderLegacy(ui, 'comparison').includes('자라</span>'));
 assert.equal(originalPages.length,3);assert.equal(originalPages[1].blocks.length,2);assert.equal(originalPages[2].passage,null);
 ui.script=tokkiScriptR1; assert.match((ui.page='original',ui.originalIndex=1,renderLegacy(ui, 'source')),/분명합니다/);assert.match((ui.page='original',ui.originalIndex=1,renderLegacy(ui, 'source')),/증거가 있느냐/);assert.match((ui.page='original',ui.originalIndex=2,renderLegacy(ui, 'source')),/palace-source-summary/);
 const ordinary=applyAction(enterCourt(createExperience()),'claim');assert.equal(ordinary.state.last.origin.kind,'adapted');
 const divergent=applyAction(applyAction(enterCourt(createExperience()),'help'),'claim');assert.equal(divergent.state.last.origin.kind,'new');
});

test('four old manuscript records retain snapshots while Gildong remains restorable',()=>{
 for(const r of old.records){
  const can=r.kind==='tokki-experience'?new TokkiExperience().restorable(r):characterRecordRestorable(r);
  assert.equal(can,r.work==='honggildong-v3');assert(r.snapshot.lines.some(l=>l.text.startsWith('N3이전기록_내말')));assert(r.snapshot.drafts[0].startsWith('N3이전기록_쓰던말'));
 }
 assert.notEqual(tokkiScript,before.scripts['tokki-palace']);
});

test('all three character composers preserve typed, blank and overlong writing across meaning changes and restore',()=>{
 for(const w of characterWorks.slice(1))for(const value of ['N3_내가쓴말','','가'.repeat(101)]){
  const store=memory(),ui=new CharacterExperience(store);ui.configure(w.episode);ui.page='play';const [first,second]=characterChoices(w,ui.attempt);
  ui.selected=first.id;ui.openComposer();ui.writeDraft(value);ui.chooseMeaning(second.id);assert.equal(ui.draft,value);ui.persist();
  const again=new CharacterExperience(store);again.configure(w.episode);again.restore(store.get(ui.attempt.id));assert.equal(again.draft,value);assert(again.draftEdited);assert.equal(again.authoredSpeech(),value);
  if(value==='N3_내가쓴말'){assert(again.commitAction(0));assert.equal(again.attempt.state.history[0].authored,true);}else assert(!again.commitAction(0));
 }
});

test('rabbit typed flags survive meaning changes and restore; untouched examples are excluded from drafts',()=>{
 const store=memory(),ui=new TokkiExperience(store);ui.page='play';ui.selected='ask-turtle';ui.editing=true;ui.drafts[ui.draftKey()]='예시';
 ui.chooseMeaning('protest');assert(!ui.hasOwnDraft());assert.deepEqual(ui.snapshot().drafts,[]);
 ui.drafts[ui.draftKey()]='N3_내말';ui.draftEdits[ui.draftKey()]=true;ui.chooseMeaning('ask-turtle');assert.equal(ui.drafts[ui.draftKey()],'N3_내말');ui.persist();
 const again=new TokkiExperience(store);again.restore(store.get(ui.attempt.id));assert(again.hasOwnDraft());assert.equal(again.drafts[again.draftKey()],'N3_내말');assert.deepEqual(again.snapshot().drafts,['N3_내말']);
});
