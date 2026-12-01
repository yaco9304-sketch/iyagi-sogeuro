import { ensembleWork, ensembleVersion, isEnsemble, supportsEnsembleEvidence, hasPartnerResponses, asksLensAtEnding } from './ensemble-content.js';
import { ensembleEvidence } from './ensemble-learning.js';
import { ensembleLensScenes } from './ensemble-literary-data.js';
import { choiceLenses } from './reading-support.js';
export const lensScene=(episode,scene)=>(ensembleLensScenes[episode]||[]).includes(scene);
export function createEnsembleWorld(episode, members, edition = ensembleVersion) {
 const work=ensembleWork(episode, edition); if(!work || members.length!==2 || new Set(members).size!==2) throw Error('인물 두 명을 확인해 주세요.');
 return {edition,episode,members:[...members],node:work.start,revision:0,facts:{liverClaim:false,returnAsked:false,...Object.fromEntries((work.meters||[]).map(m=>[m.key,m.start]))},events:[],readers:[],reflections:{}};
}
// Since ensemble-v5 a condition may be a range ({gte,lte}) and an effect may add to a number ({add}).
// Earlier editions only use literal values, so for them `when` is plain equality and `set` plain assignment.
const isObject=value=>Boolean(value) && typeof value==='object' && !Array.isArray(value);
const holds=(fact,value)=>isObject(value)
 ? typeof fact==='number' && (value.gte===undefined || fact>=value.gte) && (value.lte===undefined || fact<=value.lte)
 : fact===value;
export const matches=(facts,when)=>!when || Object.entries(when).every(([key,value])=>holds(facts[key],value));
function applySet(facts,set) {
 for(const [key,value] of Object.entries(set||{}))facts[key]=isObject(value)?(facts[key]??0)+value.add:value;
}
export const ensembleNode=world=>ensembleWork(world.episode, world.edition)?.nodes[world.node];
// From ensemble-v11 a turn may name its own scene: an independent path can reach the last scene with a different event.
export const ensembleSceneTitle=(work, world)=>{
 const node=work.nodes[world.node] ?? work.nodes[world.events.at(-1)?.node], scene=work.scenes[node?.scene ?? world.events.at(-1)?.scene ?? 0];
 return node?.title ?? scene.title;
};
export const ensembleChoices=world=>(ensembleNode(world)?.choices || []).filter(c=>matches(world.facts,c.when));
export function ensemblePartnerChoice(world) {
 const choices=ensembleChoices(world);
 if(!choices.length)return null;
 if(!hasPartnerResponses(world.edition))return choices[0].id;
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
 if(!isEnsemble({activityVersion:world.edition}) || !work || !n || n.actor!==actor || !matches(world.facts,n.requires) || revision!==world.revision || !c) throw Error('상황이 바뀌었어요. 내 차례와 행동을 다시 확인해 주세요.');
 if(lens!==undefined && (!Object.hasOwn(choiceLenses,lens) || !supportsEnsembleEvidence(world.edition) || asksLensAtEnding(world.edition) || !lensScene(world.episode,n.scene))) throw Error('행동을 고른 까닭을 다시 골라 주세요.');
 if(speech!==undefined && (typeof speech!=='string' || [...speech].length>500 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/u.test(speech))) throw Error('전할 말은 500자 안으로 적어 주세요.');
 const next=structuredClone(world);
 next.events.push({id:world.revision+1,node:world.node,scene:n.scene,actor,action,role:work.scenes[n.scene].roles[actor],label:c.label,...(speech?.trim()?{speech:speech.trim()}:{}),private:Boolean(n.private && !c.public),requestId,...(lens===undefined?{}:{lens})});
 applySet(next.facts,c.set);
 next.node=c.next; next.revision++;
 if(next.node!=='end') {
  const destination=work.nodes[next.node];
  if(!destination || !matches(next.facts,destination.requires)) throw Error('다음 사건에 필요한 조건을 확인할 수 없어요.');
 }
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
 return {edition:world.edition,episode:world.episode,node:world.node,revision:world.revision,seat,scene:sceneIndex,title:ensembleSceneTitle(work,world),role:scene.roles[seat],partnerRole:scene.roles[1-seat],actor:n?.actor??null,
  myTurn:n?.actor===seat, text:!n?world.facts.outcome||'체험을 마쳤어요. 원작과 함께 읽어 보세요.':n.actor===seat?text:`${scene.roles[n.actor]}의 답을 기다려요. 방금 오간 말을 확인할 수 있어요.`,
  choices:n?.actor===seat?ensembleChoices(world).map(c=>({id:c.id,label:c.label,private:Boolean(n.private&&!c.public),...(work.meters?{costs:choiceCosts(work,c)}:{})})):[],
  events:world.events.filter(e=>!e.private || e.actor===seat).map(e=>structuredClone(e.actor===seat?e:ensembleObservedEvent(work,e))),
  read:world.readers.includes(participant), reflection:world.reflections[participant]||null,
  ...(work.meters||work.keyFacts?{board:ensembleBoard(world)}:{}), ...(work.endings?{ending:ensembleEnding(world)}:{})};
}

// Meters and key facts (ensemble-v5). Both seats see the same board: content keeps private
// choices from changing it, so it never reveals what only one character saw.
const meterCost=(meter,choice)=>isObject(choice.set?.[meter.key])?choice.set[meter.key].add:0;
const choiceCosts=(work,choice)=>work.meters.flatMap(meter=>meterCost(meter,choice)?[{label:meter.label,change:meterCost(meter,choice)}]:[]);
const factText=(fact,facts)=>fact.cases.find(c=>matches(facts,c.when))?.text ?? fact.otherwise;
function factsBefore(world) {
 if(!world.events.length)return null;
 let replay=createEnsembleWorld(world.episode,world.members,world.edition);
 for(const event of world.events.slice(0,-1))replay=ensembleStep(replay,event.actor,event.action,undefined,replay.revision);
 return replay.facts;
}
export function ensembleBoard(world) {
 const work=ensembleWork(world.episode,world.edition), meters=work.meters||[], keyFacts=work.keyFacts||[], before=factsBefore(world);
 return {
  meters:meters.map(m=>({key:m.key,label:m.label,meaning:m.meaning,min:m.min,max:m.max,value:world.facts[m.key],change:before?world.facts[m.key]-before[m.key]:0,...(m.units?{units:[...m.units]}:{})})),
  facts:keyFacts.map(f=>({label:f.label,text:factText(f,world.facts),changed:Boolean(before) && factText(f,before)!==factText(f,world.facts)}))
 };
}
// An ending is chosen by the meters once the pair reaches the end; the last choice's outcome stays as what just happened.
export function ensembleEnding(world) {
 const ending=world.node==='end' ? ensembleWork(world.episode,world.edition).endings?.find(e=>matches(world.facts,e.when)) : null;
 return ending ? {id:ending.id,title:ending.title,text:ending.text} : null;
}
// From ensemble-v5 the lens question is asked at the ending about one of the student's own actions.
export function validEndingLens(world, participant, reflection) {
 if(reflection.lens===undefined && reflection.lensEvent===undefined)return true;
 const seat=world.members.indexOf(participant);
 return asksLensAtEnding(world.edition) && Object.hasOwn(choiceLenses,reflection.lens) && world.events.some(e=>e.id===reflection.lensEvent && e.actor===seat);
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
  const work = ensembleWork(world.episode, world.edition);
  if (!(work.meters||[]).every(m=>Number.isInteger(world.facts[m.key]) && world.facts[m.key]>=m.min && world.facts[m.key]<=m.max)) return false;
  if (!Array.isArray(world.readers) || new Set(world.readers).size!==world.readers.length || world.readers.some(id=>!world.members.includes(id)) || (world.readers.length && world.node!=='end')) return false;
  if (!world.reflections || typeof world.reflections!=='object' || Array.isArray(world.reflections)) return false;
  return Object.entries(world.reflections).every(([id,r])=>world.readers.includes(id) && r && typeof r.text==='string' && r.text.trim() && [...r.text].length<=2000 && Number.isInteger(r.scene) && r.scene>=0 && r.scene<ensembleWork(world.episode, world.edition).scenes.length && (r.sourceMark===undefined || Boolean(ensembleEvidence(world.episode,world.edition,r.scene,r.sourceMark))) && validReflectionParts(r) && validEndingLens(world,id,r));
 } catch { return false; }
}
