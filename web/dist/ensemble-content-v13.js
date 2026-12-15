import { hasPictureScenes } from './ensemble-picture-editions.js';
import { springWorks } from './ensemble-content-v12.js';

// Each pair keeps the initiating action's effects. Only the listener chooses what happens next.
/** @typedef {{id: string, end: string, reply: string, answer: string}} DialogueLine */
/** @type {Record<string, {node: string, action: string, replyNode: string, opening: string, lines: DialogueLine[]}>} */
const scenes = {
 'palace-draft-v4': {
  node: 'court-presses', action: 'swear', replyNode: 'turtle-resolve',
  opening: '간은 육지에 두었소. 나를 육지로 ',
  lines: [
   { id: 'swear-demand', end: '데려다주시오.', reply: 'mission', answer: '토끼야, 등에 올라라. 용왕님은 너와 함께 다녀오라고 하셨다.' },
   { id: 'swear-ask', end: '데려다주시겠소?', reply: 'scope', answer: '육지까지는 내가 데려다주마. 돌아온 뒤의 일까지 약속할 수는 없어.' },
  ],
 },
 'honggildong-v3': {
  node: 'permission', action: 'safe', replyNode: 'farewell',
  opening: '길동아, 어디를 가든 몸조심',
  lines: [
   { id: 'safe-tell', end: '하거라.', reply: 'thanks', answer: '아버지, 이제야 이렇게 불러 봅니다. 허락해 주셔서 고맙습니다.' },
   { id: 'safe-ask', end: '해 주겠니?', reply: 'worry', answer: '예, 아버지. 제가 떠나고 나면 아버지와 어머니는 누가 곁에서 모실까요?' },
  ],
 },
 'happy-prince-v1': {
  node: 'eye-request', action: 'request', replyNode: 'eye-answer',
  opening: '제비야, 내 한쪽 눈의 보석을 다락방 작가에게 ',
  lines: [
   { id: 'request-tell', end: '전해 다오.', reply: 'object', answer: '왕자님, 그건 왕자님의 눈이잖아요. 제 부리로 어떻게 그걸 뗄 수 있겠어요?' },
   { id: 'request-ask', end: '전해 주겠니?', reply: 'ask-purpose', answer: '왕자님, 어째서 눈에 박힌 보석까지 보내려 하세요?' },
  ],
 },
 'everlasting-shirt-v1': {
  node: 'tomorrow', action: 'ask', replyNode: 'next-explain',
  opening: '창남아, 오늘 차림이 어찌 된 건지 ',
  lines: [
   { id: 'ask-tell', end: '말해 보렴.', reply: 'limit', answer: '선생님, 오늘은 여기까지만 말씀드리고 싶어요.' },
   { id: 'ask-invite', end: '말해 줄 수 있겠니?', reply: 'neighbors', answer: '선생님, 어젯저녁 이웃집 어른이 추위에 떨고 계셨어요. 그래서 제가 입던 바지를 드렸어요.' },
  ],
 },
 'emperor-clothes-v1': {
  node: 'weavers-press', action: 'town', replyNode: 'king-deadline',
  opening: '폐하, 온 성안이',
  lines: [
   { id: 'town-announce', end: ' 행진 날을 기다리고 있사옵니다!', reply: 'march', answer: '그렇다면 정한 날에 나가겠다. 행진 준비를 하여라.' },
   { id: 'town-pause', end: '… 행진 날을 기다리고 있사옵니다.', reply: 'inspect', answer: '잠깐. 행진에 나서기 전에 내가 직접 베틀을 보겠다.' },
  ],
 },
};

const revisedScenes = structuredClone(scenes);
const rabbitLines = revisedScenes['palace-draft-v4'].lines;
rabbitLines[0].answer = '토끼 공, 내 등에 오르시오. 용왕께서는 그대와 함께 다녀오라 하셨소.';
rabbitLines[1].answer = '육지까지는 내가 데려다주겠소. 돌아온 뒤의 일까지 약속할 수는 없소.';
revisedScenes['honggildong-v3'].lines[1].end = '할 수 있겠느냐?';
const procession = revisedScenes['emperor-clothes-v1'];
procession.opening = '폐하, 온 성안이 행진 날을 기다리고 ';
procession.lines[0].end = '있사옵니다.';
procession.lines[1].end = '있지 않사옵니까?';

const classroomScenes = structuredClone(revisedScenes);
const schoolVisit = classroomScenes['everlasting-shirt-v1'];
schoolVisit.opening = '창남아, ';
schoolVisit.lines[0].end = '친구들도 네 차림을 궁금해하는구나. 여기서 이야기해 주겠니?';
schoolVisit.lines[1].end = '선생님이 잠깐 들어도 될까? 네가 들려주고 싶은 일만 말해 주렴.';
const marchReport = classroomScenes['emperor-clothes-v1'];
marchReport.opening = '폐하, 행진 날이 다가옵니다. ';
marchReport.lines[0].end = '백성들에게 예정대로 나가신다고 전할까요?';
marchReport.lines[1].end = '행진을 알리기 전에 베틀을 직접 살펴보시겠습니까?';

export const hasClassroomDialogue = edition => edition === 'ensemble-v15' || hasPictureScenes(edition);

export const dialogueScene = (episode, edition) => {
 if (hasClassroomDialogue(edition)) return classroomScenes[episode];
 if (edition === 'ensemble-v14') return revisedScenes[episode];
 if (edition === 'ensemble-v13') return scenes[episode];
};
export function dialogueLine(episode, edition, node, action) {
 const scene = dialogueScene(episode, edition);
 return scene?.node === node ? scene.lines.find(line => line.id === action) : undefined;
}
// Only the program playing Changnam uses this memory. A student chooses their own reply.
export function rememberedDialogueReply(world) {
 if (!hasClassroomDialogue(world.edition) || world.episode !== 'everlasting-shirt-v1' || world.node !== 'next-explain') return;
 const last = world.events.at(-1);
 if (last?.node !== 'tomorrow' || !dialogueLine(world.episode, world.edition, last.node, last.action)) return;
 const yesterday = world.events.find(event => event.node === 'today')?.action;
 if (yesterday === 'fire' && last.action === 'ask-tell') {
  return {reply: 'neighbors', answer: '어제 마을에 불이 났다고 말씀드렸지요. 옷을 잃은 이웃 어른께 제가 입던 바지를 드렸어요.'};
 }
 if (yesterday === 'wait') {
  return {reply: 'limit', answer: last.action === 'ask-invite'
   ? '제 말을 기다려 주셔서 고맙습니다. 어제처럼 오늘도 제 옷 이야기는 이만 할게요.'
   : '선생님, 친구들 앞에서는 제 옷 이야기를 하고 싶지 않아요.'};
 }
}

export function soloDialogueSpeech(world, action) {
 const scene = dialogueScene(world.episode, world.edition);
 if (!scene) return undefined;
 const line = dialogueLine(world.episode, world.edition, world.node, action);
 if (line) return scene.opening + line.end;
 const last = world.events.at(-1);
 if (world.node !== scene.replyNode || last?.node !== scene.node) return undefined;
 const remembered = rememberedDialogueReply(world);
 if (remembered && remembered.reply === action) return remembered.answer;
 return scene.lines.find(line => line.id === last.action && line.reply === action)?.answer;
}

function buildDialogueWorks(manuscript) {
 const works = structuredClone(springWorks);
 for (const [episode, scene] of Object.entries(manuscript)) {
  const work = works[episode];
  const node = work.nodes[scene.node], first = scene.lines[0].id;
  node.choices = node.choices.flatMap(choice => choice.id !== scene.action ? [choice] :
   scene.lines.map(line => ({ ...choice, id: line.id, label: scene.opening + line.end, eventLabel: choice.label })));
  if (node.readingQuestions?.[scene.action]) {
   for (const line of scene.lines) node.readingQuestions[line.id] = node.readingQuestions[scene.action];
   delete node.readingQuestions[scene.action];
  }
  if (node.partner.fallback === scene.action) node.partner.fallback = first;
  for (const [key, action] of Object.entries(node.partner.after)) if (action === scene.action) node.partner.after[key] = first;
  for (const turn of Object.values(work.nodes)) {
   const after = turn.partner.after, key = scene.node + '/' + scene.action;
   if (Object.hasOwn(after, key)) {
    for (const line of scene.lines) after[scene.node + '/' + line.id] = after[key];
    delete after[key];
   }
  }
  for (const line of scene.lines) work.nodes[scene.replyNode].partner.after[scene.node + '/' + line.id] = line.reply;
 }
 return works;
}
export const dialogueWorks = buildDialogueWorks(scenes);
export const revisedDialogueWorks = buildDialogueWorks(revisedScenes);
export const classroomDialogueWorks = buildDialogueWorks(classroomScenes);
// The two later editions also let the listener's earlier choice elicit an actual line.
for (const works of [revisedDialogueWorks, classroomDialogueWorks]) {
 const court = works['palace-draft-v4'].nodes['court-presses'].partner.after;
 court['escort/delay'] = 'swear-demand';
 court['turtle-condition/hold'] = 'swear-ask';
 const school = works['everlasting-shirt-v1'].nodes.tomorrow.partner.after;
 school['today/fire'] = 'ask-invite';
 school['today/mother'] = 'ask-tell';
}
