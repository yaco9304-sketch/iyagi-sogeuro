import test from 'node:test';
import assert from 'node:assert/strict';
import {episodes} from '../dist/episode-registry.js';
import {characterWorkFor} from '../dist/character-experience-data.js';
import {createCharacterAttempt,speakAsCharacter} from '../dist/character-experience-engine.js';
import {literaryReadingQuestion,readingSupport} from '../dist/reading-support.js';
import {characterScript} from '../dist/character-script.js';
import {readFileSync} from 'node:fs';
const passage=(e,r)=>({...e.passages.find(p=>p.id===r.passage),...r});
test('all current character reading passages have a question without mutating their edition',()=>{
 for(const e of episodes)for(const role of e.roles){
  const w=characterWorkFor(e.id,role.id);if(!w)continue;
  const before=characterScript(w),attempt=createCharacterAttempt(w);
  for(const r of w.readings){const q=literaryReadingQuestion(w,attempt,passage(e,r));assert.equal(typeof q,'string');assert(q.length>5);assert(q.length<110);}
  assert.equal(characterScript(w),before);
 }
});
test('Gildong actions do not carry the moonlight question into the mother passage',()=>{
 const e=episodes.find(e=>e.id==='honggildong-v3'),w=characterWorkFor(e.id,'gildong');
 const a=speakAsCharacter(w,createCharacterAttempt(w),'g-name');
 assert.match(literaryReadingQuestion(w,a,passage(e,w.readings[0])),/내가 부른/);
 assert.doesNotMatch(literaryReadingQuestion(w,a,passage(e,w.readings[2])),/내가 부른|꾸짖/);
 assert.match(literaryReadingQuestion(w,a,passage(e,w.readings[2])),/어머니/);
 assert.notEqual(literaryReadingQuestion(w,a,passage(e,w.readings[0])),literaryReadingQuestion(w,a,passage(e,w.readings[1])));
});
test('role support never overrides an unrelated passage',()=>{
 for(const role of ['shirt-teacher','prince-mother','emperor-king','king','turtle'])
  assert.equal(readingSupport({role},{state:{history:[]}},{passage:'another-work',question:'다른 대목 질문'}),null);
});
test('each three-night source page has its own expression or interpretation focus',()=>{
 const data=JSON.parse(readFileSync(new URL('../../output/development/numeric-game-review-2026-11-12/manuscript/reading-pages.json',import.meta.url)));
 assert.equal(new Set(data.pages.map(p=>p.question)).size,13);
 for(const p of data.pages){assert(p.source_lines.length);assert(p.question.length<100);for(const [,quote] of p.question.matchAll(/“([^”]+)”/g))assert(p.text.includes(quote),`${p.id}: ${quote}`);}
});

test('new expression quotations occur in the displayed source, not merely in help',()=>{
 for(const e of episodes)for(const role of e.roles){
  const w=characterWorkFor(e.id,role.id);if(!w)continue;
  for(const r of w.readings){const p=passage(e,r),q=literaryReadingQuestion(w,{state:{history:[]}},p);
   if(q===p.question)continue; // Unchanged legacy questions are outside this replacement.
   const text=p.pages?.flat().map(b=>b.text).join('')||p.reading;
   for(const [,quote] of q.matchAll(/“([^”]+)”/g))assert(text.includes(quote),`${role.id}/${p.passage}: ${quote}`);
  }
 }
});

test('representative character questions retain the actual path and its expression focus',()=>{
 for(const [episode,role,a,b] of [
  ['honggildong-v3','gildong','g-name','g-hard'],
  ['happy-prince-v1','prince-statue','p-let-go','p-ruby'],
  ['everlasting-shirt-v1','shirt-changnam','s-bare-meaning','s-wait-alone'],
  ['emperor-clothes-v1','emperor-minister','e-report-praise','e-report-seen'],
 ]){
  const e=episodes.find(e=>e.id===episode),w=characterWorkFor(episode,role),p=passage(e,w.readings[0]);
  const question=action=>literaryReadingQuestion(w,{state:{history:[{action}]}},p);
  assert.notEqual(question(a),question(b),role);
 }
});
