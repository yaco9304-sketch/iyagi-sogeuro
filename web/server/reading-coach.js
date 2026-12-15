import { readingWritingVersion } from '../dist/class-writing-policy.js';
import { readingWritingDefinition } from './class-reading-writing.js';
import { activityVersion as discussionVersion } from '../dist/discussion-engine.js';
import {dialogueForRole} from '../dist/dialogue-activity.js';
import {activeRoster, isExcluded} from './class-roster.js';
import { RoomError } from './room-store.js';
import { ensembleWork, ensembleWritingVersion } from '../dist/ensemble-content.js';
import { hasPictureScenes } from '../dist/ensemble-picture-editions.js';
import { ensembleNode, hasReadEndingExcerpt } from '../dist/ensemble-engine.js';
import { ensembleSourcePages } from '../dist/ensemble-learning.js';

// The factual question refers only to this excerpt. Interpretations are never auto-marked.
const guides = {
 'palace-draft-v4': [0, '토끼의 말을 교활하다고 한 인물은 누구인가요?', ['자라','용왕'], 1, '용왕은 왜 토끼의 말을 곧이곧대로 믿지 않았을까요?', '두루미가 도토리를 돌려주겠다고 했다. 다람쥐는 빈 바구니를 내려다보며 “어제도 그 말을 했잖아.” 하고 대답했다.'],
 'honggildong-v3': [0, '길동은 무엇이 서럽다고 했나요?', ['아버지와 형을 마음대로 부를 수 없는 일','집을 떠나는 일'], 0, '길동은 왜 두 번 절한 뒤에야 이 말을 꺼냈을까요?', '연이는 어머니를 만나러 부엌에 갔다. 손님이 들어서자 “어머니” 하고 부르려던 입을 다물었다. 손님이 나갈 때까지 문밖에서 발끝만 내려다보았다.'],
 'happy-prince-v1': [0, '왕자가 제비에게 가져다 달라고 한 것은 무엇인가요?', ['오렌지','루비'], 1, '움직일 수 없는 왕자는 제비에게 무엇을 기대했을까요?', '다리를 다친 소년은 창밖을 내다보았다. 운동장에 혼자 서 있는 아이가 보였다. 소년은 누나에게 자기 공을 건네며 “저 아이에게 가져다줄래?” 하고 물었다.'],
 'everlasting-shirt-v1': [1, '친구들이 웃옷을 벗었을 때 창남이는 어떻게 했나요?', ['혼자 그대로 입고 있었어요','친구들과 같이 벗었어요'], 0, '창남이가 고개를 들기까지 한참 걸린 까닭을 어떻게 짐작했나요?', '아이들이 도시락 뚜껑을 열었다. 지수는 보자기 매듭을 만지작거렸다. 옆에 앉은 아이가 반찬을 묻자 지수는 잠시 창밖을 보다가 작은 목소리로 대답했다.'],
 'emperor-clothes-v1': [0, '빈 베틀 앞에서 신하가 속으로 한 말은 무엇인가요?', ['무늬가 아름답구나!','아무것도 보이지 않잖아!'], 1, '신하가 직접 본 것과 입 밖에 낸 말을 나눠 볼까요?', '문지기는 마당에 발자국이 하나도 없는 것을 보았다. 주인이 “손님이 벌써 도착했겠지?” 하고 묻자 문지기는 잠시 고개를 숙였다. “제가 다시 살펴보겠습니다.”'],
};
const sceneQuestions = {
 'palace-draft-v4': ['용왕은 토끼의 어느 말이 마음에 걸렸을까요?', '바다를 건너기 전에 토끼와 자라는 서로 무엇을 약속할 수 있을까요?', '물가에서 토끼와 자라가 각각 지키고 싶은 것은 무엇일까요?'],
 'honggildong-v3': ['길동은 아버지에게 어떤 말을 듣고 싶었을까요?', '어머니는 길동이 겪은 일 가운데 어디까지 들었나요?', '집을 떠날 때 길동의 마음을 알 수 있는 말이 있나요?', '재물을 잃은 사람과 받은 사람은 길동의 행동을 어떻게 볼까요?'],
 'happy-prince-v1': ['왕자가 직접 할 수 없는 일은 무엇인가요?', '보석을 받은 작가는 누가 보냈는지 알 수 있을까요?', '남은 눈을 두고 제비가 망설이는 까닭은 무엇일까요?', '제비가 본 일 가운데 어떤 이야기를 왕자에게 들려주고 싶나요?'],
 'everlasting-shirt-v1': ['창남이의 신발만 보고 알 수 있는 일은 어디까지인가요?', '창남이가 머뭇거릴 때 친구라면 어떤 말을 건넬까요?', '어제는 몰랐다가 오늘 창남이에게 들은 일은 무엇인가요?'],
 'emperor-clothes-v1': ['신하가 베틀에서 본 것과 직공에게 들은 말을 나눠 볼까요?', '임금이 직접 확인한 일과 신하에게 들은 일은 어떻게 다른가요?', '거리에서 처음 말한 사람과 그 말을 옮긴 사람은 같은 마음일까요?'],
};
const prompts = [
 ['인물의 마음','인물은 어떤 마음이었을까요? 그렇게 짐작한 말을 짚어 보세요.'],
 ['행동과 결과','누가 무슨 행동을 했나요? 그 뒤에 달라진 일을 찾아보세요.'],
 ['원작 근거','내 생각을 뒷받침하는 말을 짚고, 그 말을 고른 까닭을 알려 주세요.'],
 ['다른 관점','같은 일을 다른 인물의 자리에서 보면 어떻게 달라질까요?'],
];
const requireValue = (ok, message = '새로 불러온 뒤 다시 확인해 주세요.', status = 409) => {
 if (!ok) throw new RoomError(status, message);
};
const valid = (x, n) => Number.isInteger(x) && x >= 0 && x < n;
const words = (value, limit) => {
 requireValue(typeof value === 'string' && value.trim() && value.length <= limit, '글의 길이와 내용을 확인해 주세요.', 400);
 return value.trim();
};
const atScene = w => ensembleNode(w)?.scene ?? w.events.at(-1)?.scene ?? 0;
const keyOf = (room,id) => room.round + ':' + id;
const record = (c,room,id) => c.readingSupport?.[keyOf(room,id)] ?? {};
const stages = ['first','discuss','final','branch','compare','wrap'];
const stageTitles = ['첫 선택','친구와 토의','다시 선택','내 이야기 읽기','원작과 비교','감상 쓰기'];

const shortStages=[...stageTitles.slice(0,4),'친구와 비교','원작과 감상'];
export function sharedDialogue(c) {
 if (!c || c.writingDeleted || !c.rosterVersion) return null;
 const d=dialogueForRole(c.episode,c.role);
 if (c.writingVersion==='class-writing-v1' && d && d.activityVersion===c.activityVersion) return d;
 // Two current Tokki seats use the short discussion engine. Older editions of
 // roles which have since moved to dialogue keep their original experience.
 if (!d && c.episode==='palace-draft-v4' && !c.activityVersion && c.writingVersion===readingWritingVersion)
  return readingWritingDefinition(c);
 return null;
}
export function sharedStages(c) {
 const d=sharedDialogue(c);
 return !d ? null : d.kind==='short' ? shortStages : stageTitles;
}
export const coaching = c => Boolean(sharedDialogue(c)) ||
 (c?.writingVersion === ensembleWritingVersion && !c.writingDeleted && hasPictureScenes(c.activityVersion));

// The shared-role lesson has a common sequence of stages, not a pair's event timeline.
function progress(c,room,id) {
 const shared=sharedDialogue(c);
 if (shared) {
  const short=shared.kind==='short', titles=short?shortStages:stageTitles;
  if (shared.digest!==room.contentDigest || isExcluded(room,id) || !room.roster.some(p=>p.id===id)) return null;
  if (short ? room.activityVersion!==discussionVersion : !room.dialogue?.[id]) return null;
  const scene=stages.indexOf(room.stage);
  if (scene<0) return null;
  const choices=room.submissions[id];
  const acts=[choices?.first,room.acks.discussed[id],choices?.final,room.acks.read[id],room.acks.compared[id],room.acks.done[id]];
  const reached=stages.slice(0,scene+1).map((_,i)=>i);
  return {scene, title:titles[scene],pair:0,reached,answered:reached.filter(i=>acts[i]),
   stage:room.phase==='closed'?'수업 종료':acts[5]?'마침':titles[scene],
   canRead:scene>=stages.indexOf(short?'wrap':'compare')};
 }
 const index=room.worlds?.findIndex(w=>w.members.includes(id));
 const world=room.worlds?.[index];
 if (!world) return null;
 const scene=atScene(world),seat=world.members.indexOf(id);
 return {scene,title:ensembleWork(room.episode,room.activityVersion).scenes[scene].title,pair:index+1,
  reached:[...new Set([scene,...world.events.map(e=>e.scene)])],
  answered:[...new Set(world.events.filter(e=>e.actor===seat).map(e=>e.scene))],
  stage:room.phase==='closed' ? '마침' : world.reflections[id] ? '감상 제출' : world.node!=='end' ? '체험 중' : hasReadEndingExcerpt(world,id) ? '원작 확인' : '결말 도착',
  canRead:world.node==='end',reflection:world.reflections[id]};
}
function guide(c) {
 const [scene, question, options, , discussion, fresh] = guides[c.episode];
 const pages = ensembleSourcePages(c.episode,sharedDialogue(c)?'ensemble-v16':c.activityVersion,scene);
 const count = c.episode==='palace-draft-v4' ? 2 : c.episode==='emperor-clothes-v1' ? 3 : 1;
 const excerpt = pages.slice(0,count).map(p=>p.text).join('\n\n');
 return {scene, question, options, discussion, fresh, title:pages[0].title, excerpt, prompts};
}
// Two different short passages per goal. Keep these off the student wire until
// their teacher assigns that passage. They are original exercises, not excerpts.
const firstStory = {
 'palace-draft-v4':'여우가 내일은 꼭 물고기를 잡아 오겠다고 했다. 수달은 마른 그물을 걷으며 “지난번에도 내일이라고 했어.” 하고 중얼거렸다.',
 'honggildong-v3':'마루에서 동생이 손을 흔들었다. 선우는 “우리 동생이야.” 하고 친구에게 말하려다 입을 다물었다. 친구가 대문을 나서고서야 동생에게 뛰어갔다.',
 'happy-prince-v1':'감기에 걸린 은서는 방에서 골목을 내다봤다. 비를 맞는 아이가 보였다. 은서는 동생에게 우산을 건네며 “저 아이를 정류장까지 데려다줄래?” 하고 물었다.',
 'everlasting-shirt-v1':'아이들이 새 공책을 펼쳤다. 동우는 가방을 열었다 닫았다 했다. 짝이 공책을 보여 달라고 하자 동우는 닳은 모서리를 손바닥으로 덮으며 살짝 펼쳐 보였다.',
 'emperor-clothes-v1':'소라는 텅 빈 우편함을 닫았다. 할머니가 방문을 열고 물었다. “편지가 왔니?” 소라는 골목 끝을 바라보다가 말했다. “우체부 아저씨가 지나가셨는지 보고 올게요.”'
};
const samples = {
 0:['발표할 사람을 찾자 하람이는 손을 반쯤 들었다. 앞줄에서 웃음이 터지자 든 손으로 얼른 귀를 긁었다.',
    '무대에서 빈 의자를 가리키며 단원이 손짓했다. 윤서는 한 발을 내딛더니 객석 쪽을 흘끔 보고 커튼 뒤로 물러났다.'],
 1:['교실 문턱에 바퀴가 걸려 수레가 멈췄다. 민재가 문턱 앞에 얇은 판자를 댔다. 수레를 밀던 아이가 그대로 교실에 들어왔다.',
    '바람에 자꾸 악보가 넘어갔다. 수아가 양쪽 귀퉁이를 집게로 집었다. 옆에서 악보를 잡아 주던 아이가 다시 피리를 불었다.'],
 3:['먼저 온 유나는 동생 자리에 가방을 올려뒀다. 빈 의자를 찾던 할아버지가 지팡이를 짚고 유나 앞에 멈춰 섰다. 두 사람의 눈길이 가방에 닿았다.',
    '준호가 비를 피해 처마 밑에 자전거를 세웠다. 가게 주인이 배달 상자를 들고 나오다 문 앞에서 멈췄다. 두 사람은 나란히 자전거를 내려다봤다.']
};
function pairsFor(c) {
 return prompts.map((_,i)=>i===2 ? [firstStory[c.episode],guides[c.episode][5]] : samples[i]);
}
function newTask(c,step,r,input) {
 const {goal,mode,follow}=input;
 requireValue(valid(goal,prompts.length) && ['initial','guided','baseline','fresh'].includes(mode),'읽을 글과 목표를 확인해 주세요.',400);
 const prompt=words(input.prompt,180);
 const tasks=(r.tasks??[]).filter(t=>t.goal===goal);
 let id=mode+'-'+goal;
 let prior;
 if(follow!==undefined) {
  const previous=tasks.filter(t=>t.mode==='guided');
  const index=previous.findIndex(t=>t.id===follow);
  prior=previous[index];
  requireValue(mode==='guided' && !input.group && prior?.answer,'답변이 도착한 학생에게 다시 물어보세요.');
  id+='-'+(index+2);
 }
 const existing=tasks.find(t=>t.id===id);
 if(existing) {
  requireValue(existing.prompt===prompt,'이 질문은 이미 보냈습니다. 답이 오면 그 답에 이어서 물어보세요.');
  return null;
 }
 const task={id,goal,mode,prompt};
 const previous=tasks.find(t=>t.mode==='guided');
 if(mode==='initial') {
  requireValue(!previous,'이 목표로 후속 질문을 보내기 전에 첫 설명을 받아 주세요.');
 } else if(mode==='guided') {
  const first=tasks.find(t=>t.mode==='initial');
  // Freeze the first response before sending help. A later edit or retry
  // cannot change the evidence used in this chain.
  if(prior) {
   task.previous=prior.id;
   if(previous.before) Object.assign(task,{before:previous.before,basis:previous.basis,sourceId:previous.sourceId});
  } else if(first?.answer) {
   Object.assign(task,{before:first.answer.text,basis:'initial',sourceId:first.id});
  } else if(!first && goal===2) {
   // The common excerpt response concerns textual evidence only. It does
   // not establish a baseline for perspective, feelings or consequences.
   if(r.first) Object.assign(task,{before:r.first.text,basis:'fact'});
   else if(step.reflection?.scene===guides[c.episode][0] && step.reflection.text)
    Object.assign(task,{before:step.reflection.text,basis:'reflection'});
  }
 } else {
  const [pre,post]=pairsFor(c)[goal];
  if(mode==='baseline') {
   requireValue(!previous && !tasks.some(t=>t.mode==='fresh'),'이 목표로 도움을 주거나 두 번째 글을 보내기 전에 첫 글을 보내세요.');
   task.passage=pre;
  } else {
   task.passage=post;
   const baseline=tasks.find(t=>t.mode==='baseline');
   // Late first responses may be read but are not a pre-task. Use the same question.
   if(baseline?.answer && baseline.prompt===prompt && (!previous || previous.beforeHelp===baseline.id) && baseline.passage!==post)
    Object.assign(task,{sourceId:baseline.id,before:baseline.answer.text,basis:'baseline'});
  }
 }
 if(mode==='guided' && !prior) {
  const baseline=tasks.find(t=>t.mode==='baseline' && t.answer);
  if(baseline) task.beforeHelp=baseline.id;
 }
 return task;
}

export function teacherGuide(c) {
 if (!coaching(c)) return null;
 const d=sharedDialogue(c);
 const details={...guide(c),pairs:pairsFor(c)};
 if (d?.kind==='short') return {...details,correct:guides[c.episode][3],scenes:shortStages,sceneQuestions:[
  c.role==='turtle'?'자라는 토끼에게 어떤 말을 들었나요?':'대신이 용왕에게 받은 명령은 무엇인가요?',
  '친구는 어떤 까닭으로 그 행동을 골랐나요?', '친구의 말을 듣고도 지키고 싶었던 생각은 무엇인가요?',
  '내가 한 말이나 행동 때문에 달라진 일은 무엇인가요?',
  '친구의 이야기에서 내 이야기와 달랐던 일은 무엇인가요?', '용왕이 토끼의 말을 의심한 까닭을 어디에서 짐작했나요?',
 ]};
 if (d) return {...details,correct:guides[c.episode][3],scenes:stageTitles,sceneQuestions:[
  d.labels.prompt, '같은 행동을 고른 친구와도 까닭이 달랐나요?',
  '토의 뒤에도 지키고 싶었던 생각은 무엇인가요?',
  d.work.roleName+'의 말이나 행동으로 무엇이 달라졌나요?',
  d.labels.comparePrompt, '원작에서 어떤 말이 내 생각을 뒷받침하나요?',
 ]};
 return {...details, sceneQuestions:sceneQuestions[c.episode], correct:guides[c.episode][3], scenes:ensembleWork(c.episode,c.activityVersion).scenes.map(s=>s.title)};
}
export function studentNotice(c,room,id) {
 if (!coaching(c)) return null;
 const step=sharedDialogue(c) && progress(c,room,id);
 if (sharedDialogue(c) && !step) return null;
 const r = record(c,room,id);
 return {...(step && {scene:step.scene,title:step.title,available:step.canRead}),requests:Object.keys(r.requests ?? {}).map(Number), pending:(r.tasks ?? []).filter(t=>!t.answer).length, version:r.studentVersion ?? 0};
}
// Opaque to the client. Only counters travel on the normal teacher poll.
// Shared-role work has a version per submission. In a pair the partner's
// next action can also change the reply recorded with a student's words.
export function submissionTag(c,room,id) {
 const key=keyOf(room,id);
 const note=c.feedback?.[key];
 const w=room.worlds?.find(world=>world.members.includes(id));
 const reflection=w?.reflections[id];
 const revision=w ? (reflection?.addition ? 2 : 1) : c.writings?.[key]?.revision ?? 0;
 return [revision,w?.events.length ?? 0,reflection ? 1 : 0,note?.revision ?? 0,
  note?.responses?.length ?? 0,c.observations?.[key]?.[revision] ?? 0].join('.');
}
export function liveReading(c,room) {
 if (!coaching(c)) return [];
 return activeRoster(room).flatMap(({id})=>{
  const step=progress(c,room,id);
  if (!step) return [];
  const {pair,scene,title,reached,answered,stage}=step;
  const r=record(c,room,id), note=c.feedback?.[keyOf(room,id)];
  const flags=Object.values(r.flags ?? {}).map(f=>f.status);
  return [{id,pair,scene,title,reached,answered,stage,round:room.round,submissionTag:submissionTag(c,room,id),supportRevision:r.revision ?? 0,
   feedback:!note?.text ? '답장 전' : note.responses?.some(x=>x.feedbackRevision===note.revision) ? '학생 응답' : '답장 보냄',
   requests:Object.keys(r.requests ?? {}).map(Number), check:r.recheck===true, flag:flags.find(s=>s==='다음 차시 재확인') ?? flags.find(s=>s==='확인 전') ?? flags[0] ?? '',
   tasks:(r.tasks ?? []).map(t=>t.review ? '확인함' : t.answer ? '답변 도착' : '보냄')}];
 });
}
function save(store,c,changes) {
 for (const [key,next] of Object.entries(changes)) {
  next.revision=(c.readingSupport?.[key]?.revision ?? 0)+1;
 }
 store.commitClassrooms(store.rooms,{...store.classrooms,[c.code]:{...c,readingSupport:{...c.readingSupport,...changes}}});
}
function pupilView(c,r,ended) {
 return {requests:Object.keys(r.requests ?? {}).map(Number), ...(ended ? {
  guide:{...guide(c), fresh:r.tasks?.find(t=>t.mode==='fresh' && !t.passage) ? guide(c).fresh : ''}, first:r.first, latest:r.latest,
  tasks:(r.tasks ?? []).map(({id,goal,mode,prompt,answer,passage,previous})=>({id,goal,mode,prompt,answer,...(passage && {passage}),...(previous && {previous})})),
 } : {})};
}
export function pupilSupport(store,{c,room,player,key},input) {
 const step=progress(c,room,player.id);
 requireValue(coaching(c) && step && c.groups.includes(room.code),'이 수업에서는 열 수 없어요.',403);
 const r = structuredClone(record(c,room,player.id)), ended = step.canRead;
 if (!input) return pupilView(c,r,ended);
 requireValue(input.round===room.round && (!room.paused || room.phase==='closed'));
 const details = guide(c);
 if (input.type==='ask') {
  requireValue(!c.closed && room.phase==='playing' && input.scene===step.scene);
  r.requests ??= {};
  if (r.requests[input.scene]) return pupilView(c,r,ended);
  r.requests[input.scene]=true;
 } else if (input.type==='fact') {
  requireValue(ended && valid(input.choice,details.options.length));
  const answer={choice:input.choice,text:words(input.text,400)};
  if (r.first && r.latest) {
   requireValue(r.latest.choice===answer.choice && r.latest.text===answer.text);
   return pupilView(c,r,ended);
  }
  if (r.first) {
   if (r.first.choice===answer.choice && r.first.text===answer.text) return pupilView(c,r,ended);
   requireValue(input.retry===true);
   r.latest=answer;
  } else r.first=answer;
  r.recheck=answer.choice!==guides[c.episode][3];
 } else if (input.type==='answer') {
  const task = r.tasks?.find(t=>t.id===input.id);
  requireValue(ended && task,'내게 온 질문을 확인해 주세요.',403);
  const quote = words(input.quote,500), text = words(input.text,500);
  requireValue((task.passage ?? (task.mode==='fresh' ? details.fresh : details.excerpt)).includes(quote),'대목에 나온 말을 그대로 짚어 주세요.',400);
  if (task.answer) {
   requireValue(task.answer.text===text && task.answer.quote===quote);
   return pupilView(c,r,ended);
  }
  task.answer={quote,text};
 } else throw new RoomError(400,'요청을 확인해 주세요.');
 r.studentVersion=(r.studentVersion ?? 0)+1;
 save(store,c,{[key]:r});
 return pupilView(c,r,ended);
}
export function teacherSupport(store,c,input) {
 requireValue(input && typeof input==='object','요청 내용을 확인해 주세요.',400);
 requireValue(coaching(c),'이 수업 기록을 열 수 없어요.',403);
 if (input.type==='updates') {
  const rooms=new Map(c.groups.map(code=>store.rooms[code]).filter(Boolean).map(room=>[room.round,room]));
  requireValue(Array.isArray(input.seats) && input.seats.length>0 && input.seats.length<=rooms.size*4,'학생 목록을 확인해 주세요.',400);
  const updates=[];
  for (const seat of input.seats) {
   const room=rooms.get(seat?.round);
   requireValue(room && room.roster.some(p=>p.id===seat.participant),'수업과 학생을 확인해 주세요.',403);
   if (progress(c,room,seat.participant)) updates.push({
    round:room.round, participant:seat.participant, aid:structuredClone(record(c,room,seat.participant))
   });
  }
  return {updates};
 }
 const room=c.groups.map(code=>store.rooms[code]).find(x=>x?.round===input.round && x?.roster?.some(p=>p.id===input.participant));
 requireValue(room && progress(c,room,input.participant),'수업과 학생을 확인해 주세요.',403);
 const group=input.type==='assign' && input.group===true;
 const ids=group ? activeRoster(room).map(p=>p.id) : [input.participant];
 const changes={};
 for (const id of ids) {
  const step=progress(c,room,id);
  requireValue(step);
  const key=keyOf(room,id), r=structuredClone(record(c,room,id));
  switch(input.type) {
   case 'resolve':
    requireValue(step.reached.includes(input.scene));
    if (r.requests) delete r.requests[input.scene];
    break;
   case 'checked': requireValue(r.first); r.recheck=false; break;
   case 'flag':
    requireValue(step.reached.includes(input.scene));
    r.flags ??= {};
    if (input.status==='clear') delete r.flags[input.scene];
    else {
     requireValue(['확인 전','확인함','다음 차시 재확인'].includes(input.status));
     r.flags[input.scene]={scene:input.scene,status:input.status,reason:words(input.reason,120)};
    }
    break;
   case 'assign': {
    const task=newTask(c,step,r,input);
    if(!task)continue;
    r.tasks ??= [];
    r.tasks.push(task);
    r.studentVersion=(r.studentVersion ?? 0)+1;
    break;
   }
   case 'review': {
    const task=r.tasks?.find(t=>t.id===input.id);
    requireValue(task?.answer && ['새로 관찰','앞서도 관찰','더 살펴보기','비교 불가','확인함'].includes(input.review));
    const comparison=!['비교 불가','확인함'].includes(input.review);
    const canPair=task.mode==='guided' || (task.mode==='fresh' && task.basis==='baseline');
    requireValue(!comparison || (canPair && task.before && input.comparable===true));
    task.comparable=comparison;
    task.review=input.review;
    break;
   }
   default: throw new RoomError(400,'요청을 확인해 주세요.');
  }
  changes[key]=r;
 }
 if (Object.keys(changes).length) save(store,c,changes);
 return {saved:true};
}
