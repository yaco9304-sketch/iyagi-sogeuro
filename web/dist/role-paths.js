import { characterWorkFor } from './character-experience-data.js';
import { literaryReadingQuestion } from './reading-support.js';
import { getEpisode } from './episode-registry.js';

// New solo entry only. Editions, classroom roles and historic routes remain intact.
export const rolePaths = Object.freeze({
  'palace-draft-v4': { main: 'rabbit', contrast: ['turtle', 'king'], reading: ['minister'] },
  'honggildong-v3': { main: 'gildong', contrast: ['father'], reading: ['mother', 'brother'] },
  'happy-prince-v1': { main: 'prince-statue', contrast: ['prince-swallow'], reading: ['prince-mother', 'prince-mayor'] },
  'everlasting-shirt-v1': { main: 'shirt-changnam', contrast: ['shirt-teacher'], reading: ['shirt-friend', 'shirt-mother'] },
  'emperor-clothes-v1': { main: 'emperor-minister', contrast: ['emperor-king'], reading: ['emperor-child', 'emperor-parent'] },
});
const readingContext = {
 minister: '용궁에서 토끼의 말을 듣는 장면과, 그 뒤 육지에서 일어난 일을 나누어 읽어요.',
 'prince-mother': '제비가 루비를 가져오는 동안 어머니는 지쳐 잠들어 있어요. 궁전 아가씨의 말과 함께 읽어요.',
};
export function perspectiveReadings(episodeId, roleId) {
  if (!rolePaths[episodeId]?.reading.includes(roleId)) return [];
  const episode = getEpisode(episodeId), work = characterWorkFor(episodeId, roleId);
  return (work?.readings || []).map(r => ({ ...episode.passages.find(p => p.id === r.passage), ...r })).filter(r => r.pages?.length).map(r => ({...r,
    context: readingContext[roleId] || r.context,
    time: roleId === 'minister' ? r.time?.replace('체험보다 뒤', '원작에서 · 그 뒤') : r.time,
    question: literaryReadingQuestion(work, {state:{history:[]}}, r),
  }));
}
