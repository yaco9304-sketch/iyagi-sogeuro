import {CharacterExperience} from '../../dist/character-experience.js';
import {TokkiExperience} from '../../dist/tokki-experience.js';
import {ExperienceRecords,experienceStorageKey} from '../../dist/experience-records.js';
import {createPreview} from '../../experiments/prince-preview-state.js';
export function soloFixture(episode,role,text='혼자 생각한 까닭'){
 if(role==='prince-statue'){
  const bundle=createPreview('solo-prince',{entryReading:true});bundle.attempts[0].ui.entryReading.note=text;
  return {key:'iyagi-prince-three-nights-v1',value:JSON.stringify(bundle)};
 }
 const store=new ExperienceRecords(null),ui=role==='rabbit'?new TokkiExperience(store):new CharacterExperience(store);
 if(role!=='rabbit')ui.configure(episode,role);
 if(ui.firstReading){ui.page='first-reading';ui.firstReading.note=text;}else{ui.page='finish';ui.responses[ui.passage().id]=text;}const record=ui.record('active');
 return {key:experienceStorageKey,value:JSON.stringify({version:1,records:[record],active:{}})};
}
