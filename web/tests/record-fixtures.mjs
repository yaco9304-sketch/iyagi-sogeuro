import assert from 'node:assert/strict';
import { CharacterExperience } from '../dist/character-experience.js';
import { TokkiExperience } from '../dist/tokki-experience.js';
import { characterWorkFor } from '../dist/character-experience-data.js';
import { ExperienceRecords } from '../dist/experience-records.js';
import { createLegacySceneStore } from '../src/services/legacy-scene-store.ts';
import { createAttempt, submitAction, advance, episodeFor } from '../dist/story-engine.js';
export const recordTargets=[['palace-draft-v4','rabbit','turtle'],['honggildong-v3','gildong','father'],['happy-prince-v1','prince-statue','prince-swallow'],['everlasting-shirt-v1','shirt-changnam','shirt-teacher'],['emperor-clothes-v1','emperor-minister','emperor-king']];
export function experienceFixture(work,role,status='finished'){
 const map=new Map(),records=new ExperienceRecords({getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}),owner=role==='rabbit'?new TokkiExperience(records):new CharacterExperience(records);
 if(role!=='rabbit')owner.configure(characterWorkFor(work,role));owner.entered=true;owner.page='play';
 const store=createLegacySceneStore(owner,()=>assert.fail('legacy boundary'));
 for(let i=0;i<50;i++){const s=store.getSnapshot().screen;if(s.ending)break;if(s.choices.length){store.select(s.choices[0].id);store.commit(s.revision);}else store.enter();}
 store.original();for(let i=0;i<30&&store.getSnapshot().screen.kind==='original';i++)store.originalNext();assert.equal(store.getSnapshot().screen.kind,'reflection');
 store.response(`${role} 원작을 읽고 쓴 생각 <img src=x onerror=alert(1)>`);const source=store.getSnapshot().screen.source,b=source.blocks.find(b=>b.markable);if(b)store.markSource(source.page,b.index);store.thought('changed');
 if(status==='finished')store.finish();return records.get(owner.attempt.id);
}
export function attemptFixture(work='palace-draft-v4',role='rabbit',alternate=false,parentId=null){
 let a=createAttempt('solo',role,parentId,work);
 for(let i=0;i<30&&a.stage==='scene';i++){const choices=episodeFor(a).scenes[a.actions.length].choices;a=advance(submitAction(a,choices[alternate&&choices.length>1?1:0].id));}
 return {...a,stage:'finish',memo:'내 메모 <태그>',reflection:'기존 원작과 연결한 생각'};
}
export function classroomFixture(record){return {...structuredClone(record),id:'class-'+record.id,kind:'classroom-dialogue',parentId:null,status:'incomplete',classroom:{instance:'qa-instance',round:'qa-round',participant:'qa-seat',first:null,final:null,moved:true},speech:{}};}
