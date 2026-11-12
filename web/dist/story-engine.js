import { defaultEpisode, episodes, getEpisode, roleFor } from './episode-registry.js';
import { validateReading } from './literature.js';

export function episodeFor(attempt) {
  const episode = getEpisode(attempt?.episode);
  if (!episode) throw new Error('작품 정보를 확인해 주세요.');
  return episode;
}

export function createAttempt(mode, role, parentId = null, episodeId = defaultEpisode.id) {
  const episode = episodes.find(item => item.id === episodeId);
  if (!episode || !['solo', 'preview', 'group'].includes(mode) || !roleFor(episode, role) || !(parentId === null || typeof parentId === 'string')) throw new Error('체험 정보를 확인해 주세요.');
  return { id: crypto.randomUUID(), episode: episode.id, mode, role, parentId, actions: [], stage: 'scene', memo: '', reflection: '', stance: '' };
}

export function submitAction(attempt, actionId) {
  const scene = episodeFor(attempt).scenes[attempt.actions.length];
  if (attempt.stage !== 'scene' || !scene?.choices.some(choice => choice.id === actionId)) return attempt;
  return { ...attempt, actions: [...attempt.actions, actionId], stage: 'response' };
}

export function advance(attempt) {
  if (attempt.stage !== 'response') return attempt;
  return { ...attempt, stage: attempt.actions.length === episodeFor(attempt).scenes.length ? 'compare' : 'scene' };
}

export function programAction(attempt) {
  const scene = episodeFor(attempt).scenes[attempt.actions.length];
  return scene?.programAfter?.[attempt.actions.at(-1)] || scene?.programChoice;
}

export function historyOf(attempt) {
  return attempt.actions.map((id, index) => {
    const scene = episodeFor(attempt).scenes[index];
    const original = scene.choices.find(item => item.id === id);
    const choice = { ...original, response: original.responseAfter?.[attempt.actions[index - 1]] || original.response };
    return { scene, choice, role: roleFor(episodeFor(attempt), scene.actor) };
  });
}

export function connectionText(attempt, index) {
  if (!index) return '';
  const previous = historyOf(attempt)[index - 1];
  return `${previous.role.name}의 앞선 행동: ${previous.choice.label}`;
}

export function validAttempt(value) {
  const episode = getEpisode(value?.episode);
  if (!value || typeof value !== 'object' || !episode || typeof value.id !== 'string' || !value.id ||
      !['solo', 'preview', 'group'].includes(value.mode) || !roleFor(episode, value.role) ||
      !(value.parentId === null || typeof value.parentId === 'string') ||
      !Array.isArray(value.actions) || value.actions.length > episodeFor(value).scenes.length ||
      !value.actions.every((id, i) => episodeFor(value).scenes[i].choices.some(choice => choice.id === id)) ||
      !['scene', 'response', 'compare', 'finish'].includes(value.stage) ||
      !['memo', 'reflection', 'stance'].every(key => typeof value[key] === 'string') ||
      value.memo.length > 2000 || value.reflection.length > 2000 ||
      !['', '유지', '수정', '확장'].includes(value.stance) || !validateReading(value)) return false;
  const count = value.actions.length;
  return (value.stage === 'scene' && count < episodeFor(value).scenes.length) || (value.stage === 'response' && count > 0) ||
    (['compare', 'finish'].includes(value.stage) && count === episodeFor(value).scenes.length);
}
