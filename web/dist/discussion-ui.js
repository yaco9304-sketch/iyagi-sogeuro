import { getEpisode } from './episode-registry.js';
import { historyOf } from './story-engine.js';
import { choiceScene } from './discussion-engine.js';
// The facilitator is told how to go on; friends are told who will. A recovered facilitator returns paused on purpose.
let key = '', page = 0, selected = '', reviewing = false, reviewPage = 0;
function sync(state) {
  const next = `${state.instanceId}-${state.round}-${state.stage}`;
  if (key !== next) { key = next; page = 0; selected = ''; reviewing = false; reviewPage = 0; }
}
export function toggleDiscussionReview() { reviewing = !reviewing; reviewPage = 0; }
export function selectDiscussion(value) { selected = value; }
export function turnDiscussion(delta) { if (reviewing) reviewPage = Math.max(0, reviewPage + delta); else page = Math.max(0, page + delta); }
export function discussionSelection() { return selected; }
export function discussionPage() { return page; }
export function discussionLocation(state) {
  if (!state || state.contentChanged || state.phase !== 'playing') return { screen: 'plain', sceneIndex: null };
  sync(state);
  const episode = getEpisode(state.episode), start = episode.scenes.indexOf(choiceScene(episode.id, state.sharedRole));
  if (state.stage === 'first') {
    const history = historyOf(state.prelude), index = Math.min(page, history.length * 2);
    return { screen: index < history.length * 2 ? index % 2 ? 'response' : 'scene' : 'choice', sceneIndex: Math.min(Math.floor(index / 2), start), page: index };
  }
  if (state.stage === 'final') return { screen: 'choice', sceneIndex: start };
  if (state.stage === 'branch') {
    const last = (episode.scenes.length - start) * 2 - 2, index = Math.min(page, last);
    return { screen: index % 2 ? 'scene' : 'response', sceneIndex: start + Math.ceil(index / 2), page: index, last };
  }
  if (state.stage === 'compare' || (state.stage === 'wrap' && reviewing)) return { screen: 'compare', sceneIndex: null, comparePage: reviewing ? Math.min(start + reviewPage, episode.scenes.length - 1) : state.current.page, reviewing };
  return { screen: 'plain', sceneIndex: null };
}
export function discussionReadLimit(state) {
  if (!state?.activityVersion || state.phase !== 'playing' || state.stage !== 'branch' || state.current?.acknowledged?.read) return Infinity;
  const loc = discussionLocation(state);
  return loc.screen === 'response' ? loc.sceneIndex + 1 : loc.sceneIndex;
}
