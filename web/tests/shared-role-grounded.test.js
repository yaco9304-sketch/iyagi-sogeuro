import { renderLegacy } from './render-legacy-scene.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createHash, randomUUID } from 'node:crypto';
import { sharedRoleGroundedWorks } from '../dist/shared-role-grounded-data.js';
import { characterWorkFor, resumableCharacterEditions } from '../dist/character-experience-data.js';
import { episodes } from '../dist/episode-registry.js';
import { createCharacterAttempt, characterChoices, speakAsCharacter, characterResult, characterMoment } from '../dist/character-experience-engine.js';
import { characterScript, characterRecordRestorable } from '../dist/character-script.js';
import { CharacterExperience } from '../dist/character-experience.js';
import { ExperienceRecords, recordText } from '../dist/experience-records.js';
import { dialogueDefinitions, dialogueForRole, rosterVersion } from '../dist/dialogue-activity.js';
import { replayDiscussion } from '../dist/discussion-engine.js';
import { historyOf } from '../dist/story-engine.js';
import { roleActivityInfo } from '../dist/role-activity-info.js';
import { RoomStore } from '../server/room-store.js';
import { createClassroom, joinClassroom, classroomCommand } from '../server/classroom-store.js';
import { putStudentWriting, getTeacherWriting, teacherWritingText, writingVersion } from '../server/class-writing-store.js';

const baseline=JSON.parse(readFileSync(new URL('../../output/development/revision-2026-11-07/phase-l-shared-grounding/implementation/baseline.json',import.meta.url)));
const hash=v=>createHash('sha256').update(v).digest('hex');
test('two new role editions preserve all prior scripts, class definitions, source episodes and the five-work catalogue',()=>{
  assert.deepEqual(episodes.map(e=>({id:e.id,roles:e.roles.map(r=>r.id)})),baseline.catalogue);
  for(const e of episodes)assert.equal(hash(JSON.stringify(e)),baseline.episodes[e.id]);
  for(const [id,digest]of Object.entries(baseline.definitions))assert.equal(dialogueDefinitions[id].digest,digest);
  const current=[...episodes.flatMap(e=>e.roles.map(r=>characterWorkFor(e.id,r.id))).filter(Boolean),...resumableCharacterEditions];
  for(const [version,script]of Object.entries(baseline.works))assert.equal(characterScript(current.find(w=>w.version===version)),script);
  assert.equal(Object.keys(dialogueDefinitions).filter(id => !dialogueDefinitions[id].roleLearning).length,Object.keys(baseline.definitions).length+7);
  for(const w of sharedRoleGroundedWorks){assert([characterWorkFor(w.episode,w.role),...resumableCharacterEditions].includes(w));assert.equal(dialogueDefinitions[w.role==='prince-swallow'?'swallow-grounded-dialogue-v1':'child-grounded-dialogue-v1'].work,w);assert.match(roleActivityInfo(w.episode,w.role).label,/대화/);assert(!roleActivityInfo(w.episode,w.role,{shared:true}).situation.includes('undefined'));}
});

for(const w of sharedRoleGroundedWorks)test(`${w.role}: all nine two-exchange paths keep actual replies, meaning, original context, and restorable records`,()=>{
  const responses=new Set();
  for(const first of characterChoices(w,createCharacterAttempt(w))){
    const a=speakAsCharacter(w,createCharacterAttempt(w),first.id,'내가 직접 쓴 첫 말');
    const ui=new CharacterExperience();ui.configure(w);ui.attempt=a;ui.page='encounter';
    assert(renderLegacy(ui).includes(a.state.last.text));
    if(w.role==='prince-swallow')assert.match(a.state.last.text,/눈[\s\S]*(그에게|가져다|가져)/);
    for(const final of characterChoices(w,a)){
      const b=speakAsCharacter(w,a,final.id,'내가 직접 쓴 다음 말');responses.add(b.state.last.text);
      assert(characterResult(w,b));assert.equal(b.state.history.length,2);assert.equal(characterChoices(w,b).length,0);
      assert.equal(characterMoment(w,b,w.readings[0].passage).action,final.id);
      const values=new Map(),storage={getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
      const store=new ExperienceRecords(storage),view=new CharacterExperience(store);view.configure(w);view.attempt=b;view.page='finish';view.responses[w.readings[0].passage]='원작과 내가 들은 대답을 함께 읽었어요.';view.persist();
      const saved=new ExperienceRecords(storage).get(b.id);assert(characterRecordRestorable(saved));
      const text=recordText(saved);assert(text.includes(b.state.last.text));assert(text.includes('내가 직접 쓴 첫 말'));assert(text.includes('내가 직접 쓴 다음 말'));assert(renderLegacy(view, 'comparison').includes(b.state.last.text));
      for(const p of w.readings[0].pages.flat())assert(text.includes(p.text));
    }
  }
  assert(responses.size>=4,'earlier choices retain a visible effect beyond the final meaning');
});

test('new child reading leaves the father’s private perception open and the procession continuing; swallow never receives automatic outside help',()=>{
  const child=sharedRoleGroundedWorks.find(w=>w.role==='emperor-child'),swallow=sharedRoleGroundedWorks.find(w=>w.role==='prince-swallow');
  assert.match(child.readings[0].help,/아버지가 옷을 보았는지/);assert.match(child.readings[0].reading,/속삭여[\s\S]*행진을 끝까지[\s\S]*있지도 않은/);
  assert(!JSON.stringify(swallow.nodes).includes('시장'));assert(!JSON.stringify(swallow.nodes).includes('시민'));assert.match(swallow.readings[0].reading,/루비가 없[\s\S]*할 수 없어요[\s\S]*명한 대로[\s\S]*작가/);
  assert.match(swallow.sourceExplanation,/눈을 가져다주기 전/);assert.match(swallow.art.alt,/두 푸른 눈/);
});

test('all eight archived shared paths keep their responses after two roles move to new manuscripts',()=>{
  const old=JSON.parse(readFileSync(new URL('../../output/development/revision-2026-11-07/phase-l-shared-grounding/reachable-cases.json',import.meta.url)));
  for(const c of old.cases){const attempt=replayDiscussion(c.episode,c.role,c.choice);assert.deepEqual(attempt.actions,c.actions);assert.deepEqual(historyOf(attempt).map(h=>h.choice.response),c.steps.map(s=>s.response));}
});

for(const w of sharedRoleGroundedWorks)test(`${w.role}: collecting teacher class keeps four individual paths and submissions after restart`,()=>{
  const dir=mkdtempSync(join(tmpdir(),'iyagi-new-role-'));try{
    const file=join(dir,'rooms.json'),d=dialogueDefinitions[w.role==='prince-swallow'?'swallow-grounded-dialogue-v1':'child-grounded-dialogue-v1'];let store=new RoomStore({file});
    const teacher=createClassroom(store,{episode:w.episode,role:w.role,activityVersion:d.activityVersion,groups:1,writingVersion,rosterVersion,teacherKey:'ABCD-EFGH-JKMN',requestId:randomUUID()});
    const students=Array.from({length:4},(_,i)=>joinClassroom(store,teacher.snapshot.code,{group:1,nickname:`검사${i}`,protocol:8,requestId:randomUUID()}));
    const state=i=>store.get(students[i].snapshot.code,students[i].token,8);
    const send=(i,type,fields={})=>{const s=state(i);return store.command(s.code,students[i].token,{protocol:8,type,requestId:randomUUID(),version:s.version,activityVersion:s.activityVersion,instanceId:s.instanceId,contentDigest:s.contentDigest,round:s.round,beat:s.beat,configEpoch:s.configEpoch,...fields});};
    const first=w.nodes[w.start].choices;
    for(let i=0;i<4;i++)send(i,'ready',{ready:true});classroomCommand(store,teacher.snapshot.code,teacher.token,{type:'start',requestId:randomUUID()});
    for(let i=0;i<4;i++)send(i,'first',{action:first[i%3].id});
    for(let i=0;i<4;i++)send(i,'discussion-done');
    for(let i=0;i<4;i++)send(i,'final',{action:first[(i+1)%3].id});
    for(let i=0;i<4;i++){
      send(i,'dialogue-action',{action:w.nodes.answer.choices[i%3].id,dialogueRevision:1});
      assert(state(i).current.dialogue.ended);
      const s=state(i);putStudentWriting(store,s.code,students[i].token,{requestId:randomUUID(),round:s.round,contentDigest:d.digest,expectedRevision:0,speeches:[{requestId:s.current.dialogue.actions[1].requestId,text:`개별_${i}_말`}],reflections:{[w.readings[0].passage]:`개별_${i}_감상`}});
      send(i,'read');
    }
    assert.equal(state(0).stage,'compare');assert(!JSON.stringify(state(1)).includes('개별_0_말'));
    const before=getTeacherWriting(store,teacher.snapshot.code,teacher.token);assert.equal(before.records.length,4);
    store=new RoomStore({file});assert.deepEqual(getTeacherWriting(store,teacher.snapshot.code,teacher.token),before);
    assert(JSON.stringify(teacherWritingText(store,teacher.snapshot.code,teacher.token)).includes('개별_3_감상'));
    assert.equal(state(0).contentDigest,d.digest);
  }finally{rmSync(dir,{recursive:true,force:true});}
});
