import { isEnsemble } from './ensemble-content.js';
import { roleFrameFor } from './role-briefing-view.js';
import { readingWritingVersion } from './class-writing-policy.js';
import { roleWorks } from './role-experience-data.js';
import { roleDepthWorks } from './role-depth-data.js';
import { seamstressWork } from './seamstress-experience-data.js';
import { shirtFriendWork } from './shirt-friend-experience-data.js';
import { fatherGroundedWork, shirtFriendGroundedWork } from './branch-grounding-data.js';
import { brotherGroundedWork, mayorGroundedWork, mayorGroundedWorkV2 } from './branch-grounding-short-data.js';
import { childGroundedWork, swallowGroundedWork } from './shared-role-grounded-data.js';
import { gildongConversationV3, characterWorkFor, princeConversationV3, ministerConversationV4, changnamConversationV3, teacherPerspectiveV2, kingPerspectiveV1 } from './character-experience-data.js';
import { characterScript } from './character-script.js';
import { createCharacterAttempt, speakAsCharacter, characterChoices } from './character-experience-engine.js';
import { tokkiCourtWork, tokkiCourtWorkV2, tokkiCourtWorkV3, tokkiCourtWorkV3Interim } from './tokki-court-class.js';
export const dialogueActivity = 'gildong-dialogue-v1';
export const dialogueWork = gildongConversationV3;
export const dialogueDigest = characterScript(dialogueWork);
// First prompts point only at what every student has seen at the start and leave the reason open (no either-or);
// compare prompts open the original reading.
const prompts = {
  'emperor-child': ['행렬에서 어느 말이나 모습 때문에 그렇게 골랐니?', '아이의 말과 아버지의 반응, 계속되는 행렬을 함께 읽으면 어떤 생각이 드니?'],
  'prince-swallow': ['왕자 곁에서 어느 말이나 사정 때문에 그렇게 골랐니?', '한밤을 더 부탁하는 왕자와 망설이는 제비의 말이 어떻게 들리니?'],
  brother: ['떠나려는 길동에게 말하기 전에, 어느 말이나 사정 때문에 그렇게 골랐니?', '집안을 앞세운 형의 말과 내가 길동에게 한 말을 함께 읽으면 어떤 생각이 드니?'],
  'prince-mayor': ['광장에서 보고 들은 것 가운데 어느 말이나 모습 때문에 그렇게 골랐니?', '시의원들의 맞장구와 내가 한 말은 어떻게 다를까?'],
  'shirt-friend': ['창남이 곁에서 보고 들은 것 가운데 어느 말이나 모습 때문에 그렇게 골랐니?', '장면마다 달라지는 웃음과 침묵을 내가 창남이와 나눈 말과 함께 읽으면 어떤 생각이 드니?'],
  king: ['왕좌에서 보고 들은 것 가운데 어느 말이나 모습 때문에 그렇게 골랐니?', '용왕이 의심하며 되묻는 말은 어떻게 들리니?'],
  father: ['마당에서 길동과 마주한 순간, 어느 말이나 마음 때문에 그렇게 골랐니?', '아버지의 속마음과 꾸짖는 말은 어떻게 다가오니?'],
  mother: ['길동의 말을 들은 순간, 어느 말이나 마음 때문에 그렇게 골랐니?', '크게 놀란 어머니의 말은 길동에게 어떻게 들렸을까?'],
  'shirt-teacher': ['창남의 대답을 들은 자리에서 어느 말이나 모습 때문에 그렇게 골랐니?', '창남을 부르는 선생님의 말은 앞뒤에서 어떻게 달라지니?'],
  'shirt-mother': ['창남이와 나눈 아침의 어느 말이나 사정 때문에 그렇게 골랐니?', '어머니와 창남이가 아는 사정은 어떻게 다를까?'],
  'emperor-king': ['새 옷을 살피며 보고 들은 것 가운데 어느 말이나 모습 때문에 그렇게 골랐니?', '임금의 속생각과 겉으로 한 칭찬은 어떻게 느껴지니?'],
  'emperor-parent': ['거리에서 보고 들은 것 가운데 어느 말이나 모습 때문에 그렇게 골랐니?', '아버지가 아이의 말을 받아 전하는 모습은 어떻게 보이니?'],
  gildong: ['어느 말이나 상황 때문에 골랐니?', '내가 아는 마음과 짐작한 마음은 어떻게 다를까?'],
  'prince-statue': ['왕자의 자리에서 보고 들은 것 가운데 어느 말이나 모습 때문에 그렇게 골랐니?', '왕자의 부탁과 제비의 떠날 사정은 어떻게 다를까?'],
  'prince-mother': ['바느질하던 방의 어느 말이나 사정 때문에 그렇게 골랐니?', '제비가 궁전에서 들은 말과 잠든 어머니의 모습을, 내가 한 말과 함께 읽으면 어떤 생각이 드니?'],
  'shirt-changnam': ['운동장에서 보고 들은 것 가운데 어느 말이나 모습 때문에 그렇게 골랐니?', '앞뒤를 알고 나니 만년 샤쓰라는 말이 어떻게 들리니?'],
  'emperor-minister': ['베틀 앞에서 보고 들은 것 가운데 어느 말이나 모습 때문에 그렇게 골랐니?', '신하가 본 것과 밖으로 한 말은 어떻게 다를까?'],
  rabbit: ['용왕 앞에서 보고 들은 것 가운데 어느 말이나 모습 때문에 그렇게 골랐니?', '원작 토끼의 장담과 용왕의 되물음은 어떻게 들리니?'],
};
// Who answers the first choice. When different choices bring different speakers, name no one.
const firstResponder = work => { const names = new Set(work.nodes[work.start].choices.map(c => work.speakers[c.reply.speaker])); return names.size === 1 ? [...names][0] : '상대'; };
const define = (activityVersion, work, protocol = 5) => ({ activityVersion, episode: work.episode, role: work.role, work, digest: characterScript(work), protocol,
  labels: { prompt: prompts[work.role][0], comparePrompt: prompts[work.role][1], firstSpeaker: firstResponder(work),
    lesson: [tokkiCourtWork, tokkiCourtWorkV2, tokkiCourtWorkV3].includes(work) ? '용왕 앞 장면에서 시작해요. 혼자 하기의 병풍 밖 대화는 없어요.' : '같은 인물이 되어 고른 뒤, 각자의 대화와 원작을 함께 읽어요.' } });
const baseDefinitions = [
  define(dialogueActivity, dialogueWork, 4),
  define('prince-dialogue-v1', characterWorkFor('happy-prince-v1')),
  define('changnam-dialogue-v1', characterWorkFor('everlasting-shirt-v1')),
  define('minister-dialogue-v1', characterWorkFor('emperor-clothes-v1')),
  define('tokki-court-dialogue-v1', tokkiCourtWork),
  ...roleWorks.map(work => define(work.role + '-perspective-dialogue-v1', work)),
  define('seamstress-dialogue-v1', seamstressWork),
  define('shirt-friend-dialogue-v1', shirtFriendWork),
  ...roleDepthWorks.map(work => define(work.role + '-perspective-dialogue-v2', work)),
  define('father-perspective-dialogue-v3', fatherGroundedWork),
  define('shirt-friend-dialogue-v2', shirtFriendGroundedWork),
  define('brother-grounded-dialogue-v1', brotherGroundedWork),
  define('mayor-grounded-dialogue-v1', mayorGroundedWork),
  define('tokki-court-dialogue-v2', tokkiCourtWorkV2),
  define('mayor-grounded-dialogue-v2', mayorGroundedWorkV2),
  define('child-grounded-dialogue-v1', childGroundedWork),
  define('swallow-grounded-dialogue-v1', swallowGroundedWork),
  define('tokki-court-dialogue-v3', tokkiCourtWorkV3),
  define('prince-dialogue-v2', princeConversationV3),
  { ...define('minister-dialogue-v2', ministerConversationV4), learningSupport: true },
  { ...define('changnam-dialogue-v2', changnamConversationV3), learningSupport: true },
  { ...define('teacher-perspective-dialogue-v2', teacherPerspectiveV2), learningSupport: true, labels: { ...define('teacher-perspective-dialogue-v2', teacherPerspectiveV2).labels, prompt: '창남이가 서 있는 운동장에서 어느 말이나 모습 때문에 그렇게 골랐니?' } },
 ];
// New classrooms opt into role preparation and private discussion reasons. Existing ids retain their manuscripts.
const roleLearningIds = ['gildong-dialogue-v1', 'father-perspective-dialogue-v3', 'tokki-court-dialogue-v3',
  'king-perspective-dialogue-v1', 'prince-dialogue-v2', 'swallow-grounded-dialogue-v1',
  'changnam-dialogue-v2', 'teacher-perspective-dialogue-v2', 'minister-dialogue-v2', 'emperor-king-perspective-dialogue-v2'];
const roleLearningDefinitions = baseDefinitions.filter(d => roleLearningIds.includes(d.activityVersion)).map(previous => {
  const work = previous.role === 'prince-swallow' ? characterWorkFor(previous.episode, previous.role) : previous.work;
  const roleFrame = roleFrameFor(work.role);
  if (work.role === 'prince-swallow') roleFrame.unknown = '왕자는 한밤 더 머물러 달라고 한다. 어떤 일을 부탁할지는 아직 듣지 못했다.';
  return { ...define(`${work.role}-role-learning-dialogue-v1`, work), learningSupport: true, roleLearning: true, previousActivityVersion: previous.activityVersion,
    roleFrame, labels: { ...previous.labels } };
});
export const dialogueDefinitions = Object.freeze(Object.fromEntries([...baseDefinitions, ...roleLearningDefinitions].map(d => [d.activityVersion, Object.freeze(d)])));
export const isDialogueActivity = value => Boolean(dialogueDefinitions[value?.activityVersion]);
// One activity id was served with an earlier wording before it was corrected. A room that opened on it keeps its
// manuscript, found only by the exact digest it stored; new rooms and any other digest get the listed definition.
const correctedEditions = { 'tokki-court-dialogue-v3': [define('tokki-court-dialogue-v3', tokkiCourtWorkV3Interim)] };
export function dialogueDefinitionFor(value) {
  const d = dialogueDefinitions[value?.activityVersion];
  if (!d || d.episode !== value.episode || d.role !== (value.sharedRole || value.role)) return null;
  return correctedEditions[d.activityVersion]?.find(edition => edition.digest === value.contentDigest) ?? d;
}
// The court class has no solo CharacterExperience; its current class manuscript is named here.
const currentClassWorks = [gildongConversationV3,kingPerspectiveV1, tokkiCourtWorkV3, ministerConversationV4, changnamConversationV3, teacherPerspectiveV2, swallowGroundedWork];
export const dialogueForRole = (episode, role) => {
  const learning = roleLearningDefinitions.find(d => d.episode === episode && d.role === role);
  if (learning) return dialogueDefinitions[learning.activityVersion];
  const current = currentClassWorks.find(work => work.episode === episode && work.role === role) || characterWorkFor(episode, role);
  return Object.values(dialogueDefinitions).find(d => d.episode === episode && d.role === role && (!current || d.work === current));
};
export const dialogueRecordCurrent = record => {
  if (record?.kind !== 'classroom-dialogue') return false;
  const current = dialogueForRole(record.work, record.role);
  return Boolean(current) && [current, ...(correctedEditions[current.previousActivityVersion || current.activityVersion] || [])].some(edition => edition.digest === record.script);
};
// Classes opened with the roster edition can start with three students and continue without one who left.
// Protocol 7 keeps older tabs, which count every group as four, out of those rooms.
export const rosterVersion = 'class-roster-v1';
export const roomProtocol = room => isEnsemble(room) ? 9 : room?.writingVersion === readingWritingVersion ? 8 : room?.rosterVersion ? 7 : room?.writingVersion ? 6 : dialogueDefinitions[room?.activityVersion]?.protocol || 4;
export const acceptsDialogueProtocol = (room, protocol) => [4, 5, 6, 7, 8, 9].includes(Number(protocol)) && (!isEnsemble(room) || Number(protocol) >= 9) && (room.writingVersion !== readingWritingVersion || Number(protocol) >= 8) && (!room.writingVersion || Number(protocol) >= 6) && (!room.rosterVersion || Number(protocol) >= 7) && (!isDialogueActivity(room) || Number(protocol) >= (dialogueDefinitions[room.activityVersion]?.protocol || 4));
const legacy = dialogueDefinitions[dialogueActivity];
// Words stay on the device; the server replays only the canonical selected meanings.
export function replayDialogue(actions, speechFor = () => undefined, definition = legacy) {
  const work = definition.work;
  let attempt = { ...createCharacterAttempt(work), id: 'dialogue-replay' };
  for (const [index, item] of actions.entries()) {
    const next = speakAsCharacter(work, attempt, item.action, speechFor(item, index));
    if (next === attempt) throw Error('현재 대화와 맞지 않는 행동이에요.');
    attempt = next;
  }
  return attempt;
}
export const dialogueEnded = (actions, definition = legacy) => actions.length > 0 && replayDialogue(actions, undefined, definition).state.place === 'ended';
export const dialogueStartIds = (definition = legacy) => definition.work.nodes[definition.work.start].choices.map(choice => choice.id);
export const dialogueNextIds = (actions, definition = legacy) => characterChoices(definition.work, replayDialogue(actions, undefined, definition)).map(choice => choice.id);
export function dialogueSteps(actions, definition = legacy) {
  return replayDialogue(actions, undefined, definition).state.history.map(({ node, action, gist, speaker, response, origin, transition }) => ({ node, action, gist, speaker, response, ...(origin ? { origin } : {}), transition }));
}
