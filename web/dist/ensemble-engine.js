import { recalledLine } from './ensemble-echoes.js';
import { heardFather, pictureView } from './ensemble-picture-scenes.js';
import { hasClassroomDialogue, ensembleWork, ensembleVersion, isEnsemble, supportsEnsembleEvidence, hasPartnerResponses, asksLensAtEnding } from './ensemble-content.js';
import { choiceExchange, containsQuote } from './feedback-exchange.js';
import { rememberedDialogueReply } from './ensemble-content-v13.js';
import { ensembleEvidence, ensembleSourceExcerpt } from './ensemble-learning.js';
import { ensembleLensScenes } from './ensemble-literary-data.js';
import { choiceLenses } from './reading-support.js';
import { studentEndingText, studentSceneText, studentWording } from './ensemble-v12-editorial.js';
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
const effectValue=(before,effect)=>isObject(effect)?(before??0)+effect.add:effect;
const bounded=(value,meter)=>Math.max(meter.min,Math.min(meter.max,value));
function applySet(facts,set,meters) {
 for(const [key,effect] of Object.entries(set||{})) {
  const meter=meters?.find(m=>m.key===key), value=effectValue(facts[key],effect);
  facts[key]=meter?bounded(value,meter):value;
 }
}
export const ensembleNode=world=>ensembleWork(world.episode, world.edition)?.nodes[world.node];
// From ensemble-v11 a turn may name its own scene: an independent path can reach the last scene with a different event.
export const ensembleSceneTitle=(work, world)=>{
 const node=work.nodes[world.node] ?? work.nodes[world.events.at(-1)?.node], scene=work.scenes[node?.scene ?? world.events.at(-1)?.scene ?? 0];
 return node?.title ?? scene.title;
};
export function ensembleChoices(world, actor = ensembleNode(world)?.actor) {
 const node = ensembleNode(world);
 return (node?.choices || []).filter(choice => (!node.paired || choice.actor === actor) && matches(world.facts, choice.when));
}
// Two simultaneous placements may arrive from the same revision, in either order.
// Only the remaining seat and its matching placement can finish that exact pair.
export function acceptsEnsembleRevision(world, actor, action, revision) {
 if (revision === world.revision) return true;
 const node = ensembleNode(world), last = world.events.at(-1);
 return revision === world.revision - 1 && Boolean(node?.finishesPair && last?.node === node.finishesPair
  && last.actor !== actor && node.actor === actor && ensembleChoices(world, actor).some(c => c.id === action));
}
export function ensemblePartnerChoice(world) {
 const choices=ensembleChoices(world);
 if(!choices.length)return null;
 if(!hasPartnerResponses(world.edition))return choices[0].id;
 const remembered = rememberedDialogueReply(world);
 if (remembered && choices.some(choice => choice.id === remembered.reply)) return remembered.reply;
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
// Both readers draw the same state board. Remember its preceding facts on the
// new world so painting either page does not replay the entire story.
const precedingFacts = new WeakMap();
export function ensembleStep(world, actor, action, speech, revision=world.revision, requestId=null, lens) {
 const work=ensembleWork(world.episode, world.edition), n=ensembleNode(world), c=ensembleChoices(world,actor).find(c=>c.id===action);
 if(!isEnsemble({activityVersion:world.edition}) || !work || !n || (actor!==0 && actor!==1) || (!n.paired && n.actor!==actor) || !matches(world.facts,n.requires) || !acceptsEnsembleRevision(world,actor,action,revision) || !c) throw Error('상황이 바뀌었어요. 내 차례와 행동을 다시 확인해 주세요.');
 if(lens!==undefined && (!Object.hasOwn(choiceLenses,lens) || !supportsEnsembleEvidence(world.edition) || asksLensAtEnding(world.edition) || !lensScene(world.episode,n.scene))) throw Error('행동을 고른 까닭을 다시 골라 주세요.');
 if(speech!==undefined && (typeof speech!=='string' || [...speech].length>500 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/u.test(speech))) throw Error('전할 말은 500자 안으로 적어 주세요.');
 const next=structuredClone(world);
 next.events.push({id:world.revision+1,node:world.node,scene:n.scene,actor,action,role:work.scenes[n.scene].roles[actor],label:c.eventLabel ?? c.label,...(speech?.trim()?{speech:speech.trim()}:{}),private:Boolean(n.private && !c.public),requestId,...(lens===undefined?{}:{lens})});
 applySet(next.facts,c.set,work.meters);
 if(speech?.trim() && c.spokenSet) applySet(next.facts,c.spokenSet,work.meters);
 next.node=c.next; next.revision++;
 if(next.node!=='end') {
  const destination=work.nodes[next.node];
  if(!destination || !matches(next.facts,destination.requires)) throw Error('다음 사건에 필요한 조건을 확인할 수 없어요.');
 }
 precedingFacts.set(next, {...world.facts});
 return next;
}
export function ensembleObservedEvent(work, event) {
 const label=work.nodes[event.node]?.choices.find(choice=>choice.id===event.action)?.observedLabel;
 return label ? {...event,label} : event;
}
export function hasReadEndingExcerpt(world, participant) {
 const reflection = world.reflections[participant];
 return world.readers.includes(participant) || (reflection?.kind === 'choice' && Boolean(reflection.addition));
}
export function ensembleWorldView(world, participant) {
 const work=ensembleWork(world.episode, world.edition), seat=world.members.indexOf(participant), n=ensembleNode(world);
 if(seat<0) throw Error('이 사건의 인물이 아니에요.');
 const sceneIndex=n?.scene ?? world.events.at(-1)?.scene ?? 0, scene=work.scenes[sceneIndex];
 const last = world.events.at(-1);
 const reply = last && !last.private && last.actor !== n?.actor
  ? n?.arrivals?.[last.node]?.[last.action] : undefined;
 const text=reply || n?.variants?.find(v=>matches(world.facts,v.when))?.text || n?.text;
 const wording=value=>studentWording(world.edition,world.episode,value);
 const actor = n?.paired ? seat : n?.actor ?? null;
 const father = actor === seat ? heardFather(world) : '';
 const recall=actor===seat && recalledLine(world,seat,scene.roles[seat]);
 const passage = father ? text + '\n\n뜰에서 아버지가 하신 말씀은 이랬다. “' + father + '”' : text;
 // Preserve the immediate arrival before looking back, and keep the final question last.
 const breakAt = recall && passage.indexOf('\n\n');
 const sceneText = !recall ? passage : breakAt > 0
  ? passage.slice(0,breakAt)+'\n\n'+recall+passage.slice(breakAt)
  : passage+'\n\n'+recall;
 return {edition:world.edition,episode:world.episode,node:world.node,revision:world.revision,seat,scene:sceneIndex,title:wording(ensembleSceneTitle(work,world)),role:scene.roles[seat],partnerRole:scene.roles[1-seat],actor,...pictureView(world, seat),
  myTurn:actor===seat, text:!n?studentSceneText(world,world.facts.outcome)||'체험을 마쳤어요. 원작과 함께 읽어 보세요.':actor===seat?studentSceneText(world,sceneText):`${scene.roles[n.actor]}의 답을 기다려요. 방금 오간 말을 확인할 수 있어요.`,
  choices:actor===seat?ensembleChoices(world,seat).map(c=>({id:c.id,label:wording(c.label),private:Boolean(n.private&&!c.public),...(work.meters?{costs:choiceCosts(work,c,world.facts)}:{})})):[],
  events:world.events.filter(e=>!e.private || e.actor===seat).map(e=>{
   const event=structuredClone(e.actor===seat?e:ensembleObservedEvent(work,e));
   return {...event,label:wording(event.label)};
  }),
  read:hasReadEndingExcerpt(world,participant), reflection:world.reflections[participant]||null,
  ...(work.meters||work.keyFacts?{board:ensembleBoard(world)}:{}), ...(work.endings?{ending:ensembleEnding(world,seat)}:{})};
}

// Meters and key facts (ensemble-v5). Both seats see the same board: content keeps private
// choices from changing it, so it never reveals what only one character saw.
const choiceCosts=(work,choice,facts)=>work.meters.flatMap(meter=>{
 const effect=choice.set?.[meter.key];
 if(!isObject(effect))return [];
 const before=facts[meter.key], change=bounded(before+effect.add,meter)-before;
 return change?[{label:meter.label,change}]:[];
});
const factText=(fact,facts)=>fact.cases.find(c=>matches(facts,c.when))?.text ?? fact.otherwise;
function factsBefore(world) {
 if(!world.events.length)return null;
 if(precedingFacts.has(world))return precedingFacts.get(world);
 let replay=createEnsembleWorld(world.episode,world.members,world.edition);
 for(const event of world.events.slice(0,-1))replay=ensembleStep(replay,event.actor,event.action,event.speech,replay.revision);
 precedingFacts.set(world,replay.facts);
 return replay.facts;
}
export function ensembleBoard(world) {
 const work=ensembleWork(world.episode,world.edition), meters=work.meters||[], keyFacts=work.keyFacts||[], before=factsBefore(world);
 return {
  meters:meters.map(m=>({key:m.key,label:m.label,meaning:m.meaning,min:m.min,max:m.max,value:world.facts[m.key],change:before?world.facts[m.key]-before[m.key]:0,...(m.units?{units:[...m.units]}:{})})),
  facts:keyFacts.map(f=>({label:f.label,text:studentWording(world.edition,world.episode,factText(f,world.facts)),changed:Boolean(before) && factText(f,before)!==factText(f,world.facts)}))
 };
}
// An ending is chosen by the meters once the pair reaches the end; the last choice's outcome stays as what just happened.
export function ensembleEnding(world, seat) {
 const ending=world.node==='end' ? ensembleWork(world.episode,world.edition).endings?.find(e=>matches(world.facts,e.when)) : null;
 return ending ? {id:ending.id,title:studentWording(world.edition,world.episode,ending.title),text:studentEndingText(world,ending,seat)} : null;
}
export function ownDecisions(episode, edition, events, seat) {
 const nodes = ensembleWork(episode, edition).nodes;
 return events.filter(e => e.actor === seat && nodes[e.node]?.kind !== 'bridge' && nodes[e.node]?.choices.length > 1);
}
export function reflectionChoices(episode, edition, events, seat) {
 if (!hasClassroomDialogue(edition)) return [];
 const choices = ownDecisions(episode, edition, events, seat);
 if (choices.length) return choices;
 // Some paths end before this seat has a decision. Only offer an action the student saw.
 const observed = events.findLast(e => e.actor !== seat && !e.private);
 return observed ? [observed] : [];
}
export function reflectionChoice(episode, edition, events, seat, eventId) {
 const choices = reflectionChoices(episode, edition, events, seat);
 // Existing submissions and older clients identify the last decision by scene alone.
 return (eventId === undefined ? choices.at(-1) : choices.find(e => e.id === eventId)) ?? null;
}
export function lastReflectionChoice(episode, edition, events, seat) {
 return reflectionChoice(episode, edition, events, seat, undefined);
}
export function validSourceAddition(episode, edition, addition) {
 return hasClassroomDialogue(edition) && isObject(addition) && Number.isInteger(addition.scene)
  && Object.keys(addition).every(key => ['scene', 'sourceMark', 'text'].includes(key))
  && Boolean(ensembleWork(episode, edition)?.scenes[addition.scene])
  && Boolean(ensembleSourceExcerpt(episode, edition, addition.scene, addition.sourceMark))
  && (addition.text === undefined || writtenText(addition.text, 500));
}
export function isRecalledQuote(world, id, eventId, text) {
 const seen = ensembleWorldView(world, id).events, choice = seen.find(e => e.id === eventId);
 if (!choice) return false;
 const hasQuote = seat => containsQuote(choiceExchange(world.episode, world.edition, seen, choice, '', seat), text);
 // Earlier solo notes may quote the recorded action instead of its performed line.
 return hasQuote(-1) || (id === 'me' && hasQuote(world.members.indexOf(id)));
}
function reflectionReady(world, id, r) {
 if (r?.kind !== 'choice') return world.readers.includes(id) && r?.addition === undefined && r?.choiceEvent === undefined && r?.reasonMode === undefined && r?.quote === undefined;
 const seat = world.members.indexOf(id);
 const choice = reflectionChoice(world.episode, world.edition, world.events, seat, r.choiceEvent);
 return seat >= 0 && world.node === 'end' && choice && choice.scene === r.scene
  && (r.reasonMode === undefined || ['picked', 'written', 'quoted'].includes(r.reasonMode))
  && (r.quote === undefined || (r.reasonMode !== 'quoted' && isRecalledQuote(world, id, choice.id, r.quote)))
  && (r.reasonMode !== 'quoted' || isRecalledQuote(world, id, choice.id, r.text))
  && (r.addition === undefined || validSourceAddition(world.episode, world.edition, r.addition))
  && r.sourceMark === undefined && r.meaning === undefined && r.extra === undefined;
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
function checkedWorld(world, repairLegacyDoubt) {
 try {
  if (!world || !isEnsemble({activityVersion:world.edition}) || !ensembleWork(world.episode, world.edition) || !Array.isArray(world.members) || world.members.some(id=>typeof id!=='string') || !Array.isArray(world.events) || world.events.length > 100 || !Number.isInteger(world.revision) || world.revision !== world.events.length) return null;
  let replay = createEnsembleWorld(world.episode, world.members, world.edition);
  let oldDoubt = replay.facts.doubt;
  const legacy = repairLegacyDoubt && world.episode === 'palace-draft-v4' && /^ensemble-v(?:[1-9]|1[0-3])$/.test(world.edition);
  for (const event of world.events) {
   if (legacy) {
    const effect = ensembleChoices(replay).find(c=>c.id===event.action)?.set?.doubt;
    if (effect !== undefined) oldDoubt = effectValue(oldDoubt,effect);
   }
   const next = ensembleStep(replay, event.actor, event.action, event.speech, replay.revision, event.requestId, event.lens);
   if (!sameJson(next.events.at(-1),event)) return null;
   replay = next;
  }
  if (replay.node !== world.node) return null;
  if (!sameJson(replay.facts,world.facts)) {
   // Only accept a former result if the recorded choices reproduce every saved fact.
   if (!legacy || !sameJson({...replay.facts,doubt:oldDoubt},world.facts)) return null;
   world = {...world,facts:replay.facts};
  }
  const work = ensembleWork(world.episode, world.edition);
  if (!(work.meters||[]).every(m=>Number.isInteger(world.facts[m.key]) && world.facts[m.key]>=m.min && world.facts[m.key]<=m.max)) return null;
  if (!Array.isArray(world.readers) || new Set(world.readers).size!==world.readers.length || world.readers.some(id=>!world.members.includes(id)) || (world.readers.length && world.node!=='end')) return null;
  if (!world.reflections || typeof world.reflections!=='object' || Array.isArray(world.reflections)) return null;
  const reflectionsValid = Object.entries(world.reflections).every(([id,r])=>reflectionReady(world,id,r) && r && typeof r.text==='string' && r.text.trim() && [...r.text].length<=2000 && Number.isInteger(r.scene) && r.scene>=0 && r.scene<ensembleWork(world.episode, world.edition).scenes.length && (r.sourceMark===undefined || Boolean(ensembleEvidence(world.episode,world.edition,r.scene,r.sourceMark))) && validReflectionParts(r) && validEndingLens(world,id,r));
  return reflectionsValid ? world : null;
 } catch { return null; }
}

export const validEnsembleWorld = world => checkedWorld(world, false) !== null;
export const restoreEnsembleWorld = world => checkedWorld(world, true);
