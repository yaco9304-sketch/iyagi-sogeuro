import { characterWorkFor } from './character-experience-data.js';
import { getEpisode } from './episode-registry.js';
// Activity framing only: original episode objects and their saved fingerprints stay unchanged.
// The role's own one-line situation comes first; a frame only adds how this activity differs from the original.
const frames = {
  turtle: '용궁에서 토끼의 말을 듣고 용왕에게 답하는 가상 상황이에요.',
  minister: '원작에 없는 대신이 되어, 용왕이 정한 일을 돕는 가상 상황이에요.',
  brother: '원작의 형과 달리, 떠나려는 길동에게 말을 건네는 가상 상황이에요.',
  'prince-mother': '원작에서는 잠든 어머니가, 여기서는 제비와 말을 나누는 가상 상황이에요.',
  'prince-mayor': '원작의 동상 철거 대목과 달리, 도시를 도울 일을 의논하는 가상 상황이에요.',
  'shirt-friend': '원작의 여러 아이를 바탕으로 새로 만든 한 친구의 자리예요.',
  'emperor-child': '원작 아이의 한마디를 바탕으로, 말을 고르는 상황을 새로 꾸몄어요.',
};
// The saved episode line implies the father could not see the clothes; the source does not say so.
const corrected = { 'emperor-parent': '행진을 보던 아이가 임금이 아무것도 안 입었다고 말했어요.' };
const dialogueLabel = '인물이 되어 대화해요. 마친 뒤 원작과 견주어 봐요.';
// The grounded one-turn manuscripts (phase K step B) start from a different moment than the shared short scene.
const grounded = {
  'emperor-child': '행렬을 보던 내가 아버지에게 말을 건네는 가상 상황이에요.',
  'prince-swallow': '떠나려는 내가 왕자의 부탁에 답하는 가상 상황이에요.',
  brother: '아버지가 근심으로 병이 나셨어요. 집을 떠나려는 길동이 나를 찾아왔어요. 원작의 형과 달리 길동에게 말을 건네는 가상 상황이에요.',
  'prince-mayor': '광장의 왕자 동상이 초라해진 것을 보았어요. 원작의 시장과 다르게 해 보는 가상 상황이에요.',
  turtle: '병을 고치려고 데려온 토끼가 간을 몸 밖에 두고 왔다고 해요. 용왕이 내게 묻는 가상 상황이에요.',
  minister: '토끼의 말을 왕좌 곁에서 들었어요. 원작에 없는 대신이 되어 아뢰는 가상 상황이에요.',
};
// What the role knows at the grounded manuscript's moment. The brother was not there when the father forbade Gildong's words,
// and the shared line says the mayor knows the prince means to give his jewels; at the end of winter nobody knows what the prince and the swallow did.
const groundedKnowledge = {
  'emperor-child': '사람들은 새 옷을 칭찬하지만, 내 눈에는 임금님의 맨 어깨와 등이 보여요.',
  'prince-swallow': '어젯밤 루비를 전했어요. 오늘 이집트로 떠나려 해요.',
  brother: '아버지는 길동의 일로 근심하다 병이 나셨어요. 길동은 나를 형이라 부르지 못하고, 집을 떠나려 해요.',
  'prince-mayor': '동상의 루비와 두 눈, 금빛이 없어졌어요. 보석이 어디로 갔는지는 몰라요.',
  turtle: '용왕의 병이 급해요. 간을 몸 밖에 두었다는 토끼의 말은 아직 확인하지 못했어요.',
  minister: '용왕의 병이 급해요. 토끼의 말이 참인지는 아직 아무도 확인하지 못했어요.',
};
// `shared` describes the shared short scene that same-character rooms (friend rooms, older classes) and the short story still play.
export function roleActivityInfo(episode, role, { shared = false } = {}) {
  const value = getEpisode(episode)?.roles.find(item => item.id === role);
  const info = roleActivityFrame(episode, role, shared, corrected[role] || value?.situation);
  return { ...info, knowledge: !shared && grounded[role] && characterWorkFor(episode, role) ? groundedKnowledge[role] : value?.knowledge };
}
function roleActivityFrame(episode, role, shared, situation) {
  if (shared && grounded[role]) return { label: role === 'prince-swallow' ? '짧은 각색 활동이에요. 제비로 길게 읽는 활동도 따로 있어요.' : '사건을 따라가는 짧은 각색 활동이에요.', situation: frames[role] ? `${situation} ${frames[role]}` : situation };
  if (grounded[role] && characterWorkFor(episode, role)) return { label: ['emperor-child', 'prince-swallow'].includes(role) ? '대화하고 원작과 견주어요.' : dialogueLabel, situation: grounded[role] };
  if (characterWorkFor(episode, role) || (episode === 'palace-draft-v4' && role === 'rabbit')) return { label: dialogueLabel, situation: frames[role] ? `${situation} ${frames[role]}` : situation };
  if (role === 'prince-swallow') return { label: '짧은 각색 활동이에요. 제비로 길게 읽는 활동도 따로 있어요.', situation };
  return { label: '사건을 따라가는 짧은 각색 활동이에요.', situation: frames[role] ? `${situation} ${frames[role]}` : situation };
}
