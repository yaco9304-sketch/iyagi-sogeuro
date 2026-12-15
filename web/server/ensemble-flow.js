import { choiceExchange } from '../dist/feedback-exchange.js';
import { dialogueLine } from '../dist/ensemble-content-v13.js';
import { ensembleReadings } from '../dist/ensemble-readings.js';
import { ensembleEvidence, ensembleSourceExcerpt, ensembleSourcePages } from '../dist/ensemble-learning.js';
import { createHash } from 'node:crypto';
import { hasClassroomDialogue, ensembleVersion, ensembleWork, isEnsemble, asksLensAtEnding, canReflectIndividually, ensembleReflectionForm as reflectionForm } from '../dist/ensemble-content.js';
import { createEnsembleWorld, acceptsEnsembleRevision, ensembleStep, ensembleWorldView, ensembleNode, ensembleSceneTitle, ensembleSceneMap, ensembleObservedEvent, ensembleBoard, ensembleEnding, hasReadEndingExcerpt, validEnsembleWorld, validReflectionParts, validEndingLens, isRecalledQuote, ownDecisions, reflectionChoices, reflectionChoice, validSourceAddition } from '../dist/ensemble-engine.js';
import { RoomError } from './room-store.js';
import { choiceLenses } from '../dist/reading-support.js';
const need=(ok,text='상황이 바뀌었어요. 다시 확인해 주세요.',status=409)=>{if(!ok)throw new RoomError(status,text);};
// Edition data is fixed for the life of the process; every load and sweep checks it, so hash it once.
const digests=new Map();
export const ensembleDigest=(episode, edition=ensembleVersion)=>{
 const key=`${edition}\u0000${episode}`;
 if (!digests.has(key)) {
  const work = ensembleWork(episode, edition);
  if (!work) return null;
  const manuscript = {version:edition, work, readings:ensembleReadings(episode,edition)};
  if (hasClassroomDialogue(edition)) manuscript.evidence = work.scenes.map((_, scene) => ensembleSourcePages(episode, edition, scene));
  digests.set(key, createHash('sha256').update(JSON.stringify(manuscript)).digest('hex'));
 }
 return digests.get(key);
};

// Two local v16 builds stored illustration layout in the manuscript. Match only
// these exact published/local digest pairs, keeping each room's original key.
const layoutDrafts = new Map([
 // 홍길동전
 ['60d07867aecd02a4fa9283251ba15b556916e0027d8a225e2daf81ea7430c24b', '129d71fdf21ab582a2f467e260e8a75d3a3cf0849c22bbc971f659a3fa9ca4cd'],
 // 만년 샤쓰
 ['c60967028bb4846e445ce4f5743c231f7f4340180d39f50fc66ea5d7fafdc8ab', '6cc9a4de40816c611a137488f0ca63450477ba69db4e619bb737b95e08918b9e'],
]);
export function ensembleContentMatches(room) {
 const digest = ensembleDigest(room.episode, room.activityVersion);
 if (!digest || !room.contentDigest) return false;
 return digest === room.contentDigest || layoutDrafts.get(digest) === room.contentDigest;
}

export function startEnsemble(room){
 need(room.roster.length===4,'역할 분담 활동은 네 명이 준비하면 시작해요.');
 room.worlds=[createEnsembleWorld(room.episode,room.roster.slice(0,2).map(p=>p.id),room.activityVersion),createEnsembleWorld(room.episode,room.roster.slice(2,4).map(p=>p.id),room.activityVersion)];
 room.stage='ensemble';
}
export function validEnsembleRoom(room){
 if(!isEnsemble(room))return false;
 if(room.phase==='lobby')return !room.worlds;
 if(room.phase==='closed' && !room.worlds)return true;
 if(!Array.isArray(room.worlds)||room.worlds.length!==2)return false;
 const ids=room.worlds.flatMap(w=>w.members||[]);
 return ids.length===4 && new Set(ids).size===4 && ids.every(id=>room.roster.some(p=>p.id===id)) && room.worlds.every(w=>w.episode===room.episode && w.edition===room.activityVersion && validEnsembleWorld(w));
}
// Pairs compare where their meters ended and which ending that made (ensemble-v5 works with meters).
const pairResult=(work,w)=>({...(work.meters?{meters:ensembleBoard(w).meters.map(({label,value,min,max,units})=>({label,value,min,max,...(units?{units}:{})}))}:{}),...(work.endings?{ending:ensembleEnding(w)}:{})});
export function ensemblePublic(room, player){
 const world=room.worlds?.find(w=>w.members.includes(player.id));
 if(!world)return null;
 const view=ensembleWorldView(world,player.id), partner=world.members.find(id=>id!==player.id);
 const work=ensembleWork(room.episode,room.activityVersion);
 const readyToCompare=room.worlds.every(w=>w.members.every(id=>w.readers.includes(id)||w.reflections[id]?.kind==='choice'));
 return {...view,...(room.reflectionForm?{form:room.reflectionForm}:{}),world:room.worlds.indexOf(world)+1,partner,scenes:ensembleSceneMap(room.episode,room.activityVersion),question:work.question,
  comparisons:readyToCompare?room.worlds.map((w,i)=>({pair:i+1,outcome:w.facts.outcome||'체험을 마쳤어요.',events:w.events.filter(e=>!e.private).map(({speech,...e})=>ensembleObservedEvent(work,e)),...pairResult(work,w)})):null};
}
export function ensembleCommand(room,player,input){
 need(room.phase==='playing'&&!room.paused,room.paused?'선생님이 잠시 멈췄어요.':'활동을 시작한 뒤 해 주세요.');
 const index=room.worlds.findIndex(w=>w.members.includes(player.id));need(index>=0,'이 모둠의 인물이 아니에요.',403);
 const world=room.worlds[index];
 need(acceptsEnsembleRevision(world,world.members.indexOf(player.id),input.action,input.ensembleRevision),'상대의 응답이 도착했어요. 현재 상황을 확인해 주세요.');
 if (input.action !== 'reflect-choice') need(input.choiceEvent === undefined && input.reasonMode === undefined && input.quote === undefined, '요청 형식을 확인해 주세요.', 400);
 if(input.action==='read-original'){
  need(input.speech===undefined&&input.sourceScene===undefined&&input.sourceMark===undefined&&input.meaning===undefined&&input.extra===undefined&&input.lens===undefined&&input.lensEvent===undefined,'요청 형식을 확인해 주세요.',400);
  need(world.node==='end');if(!world.readers.includes(player.id))world.readers.push(player.id);
 }else if(input.action==='reflect-add-source'){
  const first = world.reflections[player.id];
  need(world.node === 'end' && room.reflectionForm === reflectionForm && first?.kind === 'choice', '먼저 내 선택에 대한 감상을 남겨 주세요.');
  need(!first.addition, '이 감상에 이미 원작을 덧붙였어요.');
  need(input.meaning === undefined && input.extra === undefined && input.lens === undefined && input.lensEvent === undefined, '요청 형식을 확인해 주세요.', 400);
  const addition = {scene: input.sourceScene, sourceMark: input.sourceMark, ...(input.speech === undefined ? {} : {text: input.speech})};
  need(validSourceAddition(world.episode, world.edition, addition), '원작에서 짚은 말과 덧붙일 생각을 확인해 주세요.', 400);
  first.addition = structuredClone(addition);
  if (!world.readers.includes(player.id)) world.readers.push(player.id);
 }else if(input.action==='reflect'||input.action==='reflect-choice'){
  const aboutChoice=input.action==='reflect-choice';
  need((input.lens===undefined&&input.lensEvent===undefined) || (asksLensAtEnding(room.activityVersion)&&validEndingLens(world,player.id,input)),'행동을 고른 까닭을 다시 골라 주세요.',400);
  if(aboutChoice){
   const choice=reflectionChoice(world.episode,world.edition,world.events,world.members.indexOf(player.id),input.choiceEvent);
   need(room.reflectionForm===reflectionForm && world.node==='end' && choice && choice.scene===input.sourceScene,'체험에서 고른 행동을 확인해 주세요.');
   if (input.quote !== undefined) need(input.reasonMode !== 'quoted' && isRecalledQuote(world, player.id, choice.id, input.quote), '이 장면에 나온 구절을 골라 주세요.', 400);
   if (input.reasonMode === 'quoted') need(choice && isRecalledQuote(world, player.id, choice.id, input.speech), '이 장면에서 실제로 읽은 구절을 골라 주세요.', 400);
   need(input.reasonMode === undefined || ['picked', 'written', 'quoted'].includes(input.reasonMode), '감상을 남긴 방법을 확인해 주세요.', 400);
   need(input.sourceMark===undefined && input.meaning===undefined && input.extra===undefined,'요청 형식을 확인해 주세요.',400);
  }else if(canReflectIndividually(room.episode,room.activityVersion)){
   need(world.node==='end' && world.readers.includes(player.id),'원작을 읽은 뒤 내 생각을 제출할 수 있어요.');
  }else{
   need(world.node==='end' && room.worlds.every(w=>w.members.every(id=>w.readers.includes(id))),'모두 원작을 읽고 두 쌍의 결과를 비교한 뒤 마무리해요.');
  }
  need(typeof input.speech==='string'&&input.speech.trim().length>0&&[...input.speech].length<=2000,'근거와 내 생각을 2,000자 안으로 적어 주세요.',400);
  need(Number.isInteger(input.sourceScene)&&input.sourceScene>=0&&input.sourceScene<ensembleWork(room.episode,room.activityVersion).scenes.length,'함께 읽은 대목을 골라 주세요.',400);
  need(input.sourceMark===undefined || ensembleEvidence(room.episode,room.activityVersion,input.sourceScene,input.sourceMark),'작품에서 짚은 말을 다시 확인해 주세요.',400);
  need(validReflectionParts(input),'짧은 글은 500자, 더 생각해 본 글은 1,000자 안으로 적어 주세요.',400);
  need(aboutChoice || room.reflectionForm!==reflectionForm || (input.sourceMark!==undefined && input.meaning!==undefined),'작품에서 말을 짚고, 그 말에서 알 수 있는 것을 적어 주세요.',400);
  need(room.reflectionForm===reflectionForm || (input.meaning===undefined && input.extra===undefined),'요청 형식을 확인해 주세요.',400);
  need(!world.reflections[player.id],'이미 제출한 생각이에요. 내 기록에서 확인해 주세요.');
  world.reflections[player.id] = {
   text: input.speech.trim(), scene: input.sourceScene, requestId: input.requestId,
   ...(aboutChoice ? {kind: 'choice'} : {}),
   ...(input.choiceEvent === undefined ? {} : {choiceEvent: input.choiceEvent}),
   ...(input.quote === undefined ? {} : {quote: input.quote}),
   ...(input.reasonMode === undefined ? {} : {reasonMode: input.reasonMode}),
   ...(input.sourceMark === undefined ? {} : {sourceMark: structuredClone(input.sourceMark)}),
   ...(input.meaning === undefined ? {} : {meaning: input.meaning.trim()}),
   ...(input.extra === undefined ? {} : {extra: {kind: input.extra.kind, text: input.extra.text.trim()}}),
   ...(input.lens === undefined ? {} : {lens: input.lens, lensEvent: input.lensEvent}),
  };
  room.acks.done[player.id] = true;
 }else{
  need(input.sourceScene===undefined&&input.sourceMark===undefined&&input.meaning===undefined&&input.extra===undefined&&input.lensEvent===undefined,'요청 형식을 확인해 주세요.',400);
  need(input.lens===undefined||room.reflectionForm===reflectionForm,'요청 형식을 확인해 주세요.',400);
  if (dialogueLine(world.episode,world.edition,world.node,input.action))
   need(typeof input.speech==='string' && Boolean(input.speech.trim()),'친구에게 전할 말을 적어 주세요.',400);
  try{room.worlds[index]=ensembleStep(world,world.members.indexOf(player.id),input.action,input.speech,input.ensembleRevision,input.requestId,input.lens);}catch(e){throw new RoomError(409,e.message);}
 }
 if(room.worlds.every(w=>w.node==='end'))room.stage='compare';
 if(room.roster.every(p=>room.acks.done[p.id]))room.stage='wrap';
}
export function ensembleTeacherProgress(room){
 const work = ensembleWork(room.episode, room.activityVersion);
 const pairs = (room.worlds || []).map((world, index) => {
  const node = ensembleNode(world);
  const ended = world.node === 'end';
  return {
   number: index + 1,
   title: ensembleSceneTitle(work, world),
   ended,
   waitingFor: node && !node.paired ? world.members[node.actor] : null,
   ...(node?.paired ? {simultaneous:true} : {}),
   ...(ended ? { members: world.members.map(id => {
    const reflection = world.reflections[id];
    const basis = reflection?.kind === 'choice' && !reflection.addition ? 'choice'
      : reflection?.addition || reflection?.sourceMark ? 'source' : null;
    return {id, read: hasReadEndingExcerpt(world, id), submitted: Boolean(room.acks.done[id]), ...(basis ? {basis} : {})};
   }) } : {}),
  };
 });
 return { pairs, done: room.roster.filter(p => room.acks.done[p.id]).length };
}
// v1–v4 keep the lens on each event; from v5 the reflection names the one action it asks about.
const lensSummary=(room,w,seat)=>{const scenes=ensembleWork(room.episode,room.activityVersion).scenes,ending=w.reflections[w.members[seat]],chosen=ending?.lens?w.events.filter(e=>e.id===ending.lensEvent).map(e=>({...e,lens:ending.lens})):[];const lenses=[...w.events.filter(e=>e.actor===seat&&e.lens),...chosen].map(e=>`${scenes[e.scene].title}: ${choiceLenses[e.lens]}`);return lenses.length?{lens:lenses.join(' / ')}:{};};
function submittedReflection(room, world, id, seat) {
 const first = world.reflections[id];
 if (!first) return [];
 const work = ensembleWork(room.episode, room.activityVersion);
 const entry = {title: work.scenes[first.scene].title, text: first.text, ...lensSummary(room, world, seat)};
 if (first.kind === 'choice') {
  const choice = reflectionChoice(room.episode, room.activityVersion, world.events, seat, first.choiceEvent);
  const addition = first.addition;
  return [{...entry, kind: 'choice', choiceLabel: choice ? choice.role + ' · ' + (choice.speech || choice.label) : '',
   ...(first.quote ? {quote: first.quote} : {}),
   ...(first.reasonMode ? {reasonMode: first.reasonMode} : {}),
   ...(addition ? {source: ensembleSourceExcerpt(room.episode, room.activityVersion, addition.scene, addition.sourceMark), additionText: addition.text ?? ''} : {})}];
 }
 return [{...entry, ...(first.meaning ? {meaning: first.meaning} : {}), ...(first.extra ? {extra: structuredClone(first.extra)} : {}),
  source: ensembleEvidence(room.episode, room.activityVersion, first.scene, first.sourceMark) || {label: '원작 요약', text: work.scenes[first.scene].original}}];
}
function exchangesForReflection(room, world, id, seat) {
 const first = world.reflections[id];
 if (!first) return [];
 const work = ensembleWork(room.episode, room.activityVersion);
 const seen = ensembleWorldView(world, id).events;
 const choices = hasClassroomDialogue(room.activityVersion) ? reflectionChoices(room.episode, room.activityVersion, seen, seat) : ownDecisions(room.episode, room.activityVersion, seen, seat);
 const selected = first.kind === 'choice' ? reflectionChoice(room.episode, room.activityVersion, seen, seat, first.choiceEvent) : null;
 const ordered = selected ? [selected, ...choices.filter(e => e.id !== selected.id)] : choices;
 const exchanges = ordered.map(choice => choiceExchange(room.episode, room.activityVersion, seen, choice, work.scenes[choice.scene].title));
 const marked = first.kind === 'choice' ? first.addition : first;
 if (marked?.sourceMark) {
  const source = ensembleSourceExcerpt(room.episode, room.activityVersion, marked.scene, marked.sourceMark);
  if (source) exchanges.push({id: 'mark-source-' + marked.scene, title: source.title, lines: [{speaker: '내가 짚은 구절', text: source.text}]});
 }
 return exchanges;
}
export function ensembleWritingRecords(store,c,selected){
 return c.groups.flatMap(code=>{const room=store.rooms[code];return (room?.worlds||[]).flatMap((w,i)=>w.members.flatMap((id,seat)=>selected && !selected.has(room.round+':'+id) ? [] : ({participant:id,nickname:room.roster.find(p=>p.id===id)?.nickname,group:room.group,pair:i+1,role:ensembleWork(room.episode,room.activityVersion).roles[seat],episode:room.episode,round:room.round,revision:w.reflections[id]?.addition?2:1,
 privateNotes:w.events.filter(e=>e.actor===seat&&e.private&&e.speech).map(e=>({text:e.speech,meaning:e.label,requestId:e.requestId})),
 speeches:w.events.filter(e=>e.actor===seat&&!e.private&&e.speech).map(e=>({text:e.speech,meaning:e.label,speaker:e.role,response:(()=>{const reply=w.events.find(next=>next.id>e.id&&next.actor!==seat&&!next.private);return reply?[reply.label,reply.speech].filter(Boolean).join(' · '):'이후 상대의 응답 없음';})(),requestId:e.requestId})),
 exchanges:exchangesForReflection(room,w,id,seat),reflections:submittedReflection(room,w,id,seat),history:[]})));});
}
