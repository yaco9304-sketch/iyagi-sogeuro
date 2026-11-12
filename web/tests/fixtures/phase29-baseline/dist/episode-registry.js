import { episode as currentTokki } from './story-data-v3.js';
import { episode as threeTokki } from './story-data.js';
import { episode as archivedTokki } from './story-data-v1.js';
import { episode as honggildong } from './honggildong-data-v2.js';
import { episode as threeHong } from './honggildong-data.js';

const tokkiRules = [
  { programChoice: 'ask' },
  { programChoice: 'check', programAfter: { plead: 'request' } },
  { programChoice: 'listen', programAfter: { check: 'investigate' } },
];
const withTokkiRules = episode => ({ ...episode, scenes: episode.scenes.map((scene, index) => ({ ...scene, ...tokkiRules[index] })) });
function freeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}
export const defaultEpisode = freeze(withTokkiRules(currentTokki));
export const episodes = freeze([defaultEpisode, honggildong]);
const editions = new Map([...episodes, freeze(withTokkiRules(archivedTokki)), freeze(withTokkiRules(threeTokki)), freeze(threeHong)].map(episode => [episode.id, episode]));
export const getEpisode = id => editions.get(id);
export const roleFor = (episodeOrId, roleId) => (typeof episodeOrId === 'string' ? getEpisode(episodeOrId) : episodeOrId)?.roles.find(role => role.id === roleId);
