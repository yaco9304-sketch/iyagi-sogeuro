import { getEpisode, roleFor } from './episode-registry.js';
import { submitAction, advance, programAction, historyOf } from './story-engine.js';
import { literatureFor } from './literature.js';

export const activityVersion = 'same-character-v1';
export const groupSize = 4;
export function validateDiscussionEpisode(episode) {
  return Boolean(episode && episode.roles.length === 4 && literatureFor(episode.id) && episode.roles.every(role =>
    episode.scenes.filter(scene => scene.actor === role.id).length === 1) && episode.scenes.every(scene =>
    scene.choices.length >= 2 && scene.choices.every(choice => choice.id && choice.label && choice.response) &&
    scene.choices.some(choice => choice.id === scene.programChoice) && Object.values(scene.programAfter || {}).every(id => scene.choices.some(choice => choice.id === id))));
}
export function choiceScene(episodeId, role) {
  return getEpisode(episodeId)?.scenes.find(scene => scene.actor === role);
}
function initial(episode, role) {
  if (!validateDiscussionEpisode(getEpisode(episode)) || !roleFor(episode, role)) throw Error('이 활동의 작품과 인물을 확인해 주세요.');
  return { id: 'replay', episode, role, mode: 'group', parentId: null, actions: [], stage: 'scene', memo: '', reflection: '', stance: '' };
}
export function discussionPrelude(episode, role) {
  let attempt = initial(episode, role);
  while (getEpisode(episode).scenes[attempt.actions.length].actor !== role) attempt = advance(submitAction(attempt, programAction(attempt)));
  return attempt;
}
export function replayDiscussion(episode, role, action) {
  if (!choiceScene(episode, role)?.choices.some(choice => choice.id === action)) throw Error('선택을 확인해 주세요.');
  let attempt = initial(episode, role);
  while (attempt.stage !== 'compare') {
    const scene = getEpisode(episode).scenes[attempt.actions.length];
    attempt = advance(submitAction(attempt, scene.actor === role ? action : programAction(attempt)));
  }
  return attempt;
}
export function comparisonGroups(paths, index) {
  const groups = new Map();
  for (const path of paths) {
    const item = historyOf(path.attempt)[index];
    const key = JSON.stringify([item.scene.id, item.choice.id, item.choice.label, item.choice.response]);
    if (!groups.has(key)) groups.set(key, { item, names: [] });
    groups.get(key).names.push(path.nickname);
  }
  return [...groups.values()];
}
