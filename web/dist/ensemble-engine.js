import { ensembleWork, ensembleVersion, isEnsemble, supportsEnsembleEvidence } from './ensemble-content.js';
import { ensembleEvidence } from './ensemble-learning.js';
import { ensembleLensScenes } from './ensemble-literary-data.js';
import { choiceLenses } from './reading-support.js';
export const lensScene=(episode,scene)=>(ensembleLensScenes[episode]||[]).includes(scene);
export function createEnsembleWorld(episode, members, edition = ensembleVersion) {
 const work=ensembleWork(episode, edition); if(!work || members.length!==2 || new Set(members).size!==2) throw Error('인물 두 명을 확인해 주세요.');
 return {edition,episode,members:[...members],node:work.start,revision:0,facts:{liverClaim:false,returnAsked:false},events:[],readers:[],reflections:{}};
}
const matches=(facts,when)=>!when || Object.entries(when).every(([key,value])=>facts[key]===value);
export const ensembleNode=world=>ensembleWork(world.episode, world.edition)?.nodes[world.node];
export const ensembleChoices=world=>(ensembleNode(world)?.choices || []).filter(c=>matches(world.facts,c.when));
export function ensemblePartnerChoice(world) {
 const choices=ensembleChoices(world);
 if(!choices.length)return null;
 if(world.edition!=='ensemble-v4')return choices[0].id;
 const turn=ensembleNode(world), {after,fallback}=turn.partner;
 for(let i=world.events.length-1;i>=0;i--){
  const event=world.events[i];
  if(event.private && event.actor!==turn.actor)continue;
  const action=after[`${event.node}/${event.action}`];
  if(choices.some(choice=>choice.id===action))return action;
 }
 if(choices.some(choice=>choice.id===fallback))return fallback;
 throw Error('상대 인물의 행동을 찾을 수 없어요.');
}
export function ensembleStep(world, actor, action, speech, revision=world.revision, requestId=null, lens) {
 const work=ensembleWork(world.episode, world.edition), n=ensembleNode(world), c=ensembleChoices(world).find(c=>c.id===action);
 if(!isEnsemble({activityVersion:world.edition}) || !work || !n || n.actor!==actor || revision!==world.revision || !c) throw Error('상황이 바뀌었어요. 내 차례와 행동을 다시 확인해 주세요.');
 if(lens!==undefined && (!Object.hasOwn(choiceLenses,lens) || !supportsEnsembleEvidence(world.edition) || !lensScene(world.episode,n.scene))) throw Error('행동을 고른 까닭을 다시 골라 주세요.');
 if(speech!==undefined && (typeof speech!=='string' || [...speech].length>500 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/u.test(speech))) throw Error('전할 말은 500자 안으로 적어 주세요.');
 const next=structuredClone(world);
 next.events.push({id:world.revision+1,node:world.node,scene:n.scene,actor,action,role:work.scenes[n.scene].roles[actor],label:c.label,...(speech?.trim()?{speech:speech.trim()}:{}),private:Boolean(n.private && !c.public),requestId,...(lens===undefined?{}:{lens})});
 Object.assign(next.facts,c.set);
 next.node=c.next; next.revision++;
 if(next.node!=='end' && !work.nodes[next.node]) throw Error('다음 사건을 찾을 수 없어요.');
 return next;
}
export function ensembleObservedEvent(work, event) {
 const label=work.nodes[event.node]?.choices.find(choice=>choice.id===event.action)?.observedLabel;
 return label ? {...event,label} : event;
}
export function ensembleWorldView(world, participant) {
 const work=ensembleWork(world.episode, world.edition), seat=world.members.indexOf(participant), n=ensembleNode(world);
 if(seat<0) throw Error('이 사건의 인물이 아니에요.');
 const sceneIndex=n?.scene ?? world.events.at(-1)?.scene ?? 0, scene=work.scenes[sceneIndex];
 const text=n?.variants?.find(v=>matches(world.facts,v.when))?.text || n?.text;
 return {edition:world.edition,episode:world.episode,node:world.node,revision:world.revision,seat,scene:sceneIndex,title:scene.title,role:scene.roles[seat],partnerRole:scene.roles[1-seat],actor:n?.actor??null,
  myTurn:n?.actor===seat, text:!n?world.facts.outcome||'체험을 마쳤어요. 원작과 함께 읽어 보세요.':n.actor===seat?text:`${scene.roles[n.actor]}의 답을 기다려요. 방금 오간 말을 확인할 수 있어요.`,
  choices:n?.actor===seat?ensembleChoices(world).map(c=>({id:c.id,label:c.label,private:Boolean(n.private&&!c.public)})):[],
  events:world.events.filter(e=>!e.private || e.actor===seat).map(e=>structuredClone(e.actor===seat?e:ensembleObservedEvent(work,e))),
  read:world.readers.includes(participant), reflection:world.reflections[participant]||null};
}
// Optional reflection parts added by the evidence-v1 form. Old reflections omit them.
export const reflectionExtraKinds=['author','self'];
const writtenText=(value,max)=>typeof value==='string' && Boolean(value.trim()) && [...value].length<=max && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/u.test(value);
export function validReflectionParts(r) {
 if (r.meaning!==undefined && !writtenText(r.meaning,500)) return false;
 if (r.extra===undefined) return true;
 const e=r.extra;
 return Boolean(e) && typeof e==='object' && !Array.isArray(e) && Object.keys(e).every(k=>k==='kind'||k==='text') && reflectionExtraKinds.includes(e.kind) && writtenText(e.text,1000);
}
export const ensembleSceneMap=(episode, edition = ensembleVersion)=>ensembleWork(episode, edition).scenes.map(({title,source,original})=>({title,source,original}));

// JSONB may reorder object keys between writes and replay.
function sameJson(expected, saved) {
 if(expected===saved)return true;
 if(!expected || !saved || typeof expected!=='object' || typeof saved!=='object')return false;
 if(Array.isArray(expected)!==Array.isArray(saved) || (Array.isArray(expected) && expected.length!==saved.length))return false;
 const keys=Object.keys(expected);
 return keys.length===Object.keys(saved).length && keys.every(key=>Object.hasOwn(saved,key) && sameJson(expected[key],saved[key]));
}

// Validate stored progress by replaying its actions against the pinned manuscript.
export function validEnsembleWorld(world) {
 try {
  if (!world || !isEnsemble({activityVersion:world.edition}) || !ensembleWork(world.episode, world.edition) || !Array.isArray(world.members) || world.members.some(id=>typeof id!=='string') || !Array.isArray(world.events) || world.events.length > 100 || !Number.isInteger(world.revision) || world.revision !== world.events.length) return false;
  let replay = createEnsembleWorld(world.episode, world.members, world.edition);
  for (const event of world.events) {
   const next = ensembleStep(replay, event.actor, event.action, event.speech, replay.revision, event.requestId, event.lens);
   if (!sameJson(next.events.at(-1),event)) return false;
   replay = next;
  }
  if (replay.node !== world.node || !sameJson(replay.facts,world.facts)) return false;
  if (!Array.isArray(world.readers) || new Set(world.readers).size!==world.readers.length || world.readers.some(id=>!world.members.includes(id)) || (world.readers.length && world.node!=='end')) return false;
  if (!world.reflections || typeof world.reflections!=='object' || Array.isArray(world.reflections)) return false;
  return Object.entries(world.reflections).every(([id,r])=>world.readers.includes(id) && r && typeof r.text==='string' && r.text.trim() && [...r.text].length<=2000 && Number.isInteger(r.scene) && r.scene>=0 && r.scene<ensembleWork(world.episode, world.edition).scenes.length && (r.sourceMark===undefined || Boolean(ensembleEvidence(world.episode,world.edition,r.scene,r.sourceMark))) && validReflectionParts(r));
 } catch { return false; }
}
