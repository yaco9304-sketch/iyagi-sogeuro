import { episode as prince } from './happy-prince-data.js';
import { episode as shirt } from './everlasting-shirt-data.js';
import { episode as emperor } from './emperor-clothes-data.js';
import { tokkiEpisode, hongEpisode } from './own-reading-data.js';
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
export const defaultEpisode = freeze(withTokkiRules(tokkiEpisode));
export const episodes = freeze([defaultEpisode, hongEpisode, prince, shirt, emperor]);
const editions = new Map([...episodes, freeze(withTokkiRules(currentTokki)), freeze(honggildong), freeze(withTokkiRules(archivedTokki)), freeze(withTokkiRules(threeTokki)), freeze(threeHong)].map(episode => [episode.id, episode]));
export const getEpisode = id => editions.get(id);
export const roleFor = (episodeOrId, roleId) => (typeof episodeOrId === 'string' ? getEpisode(episodeOrId) : episodeOrId)?.roles.find(role => role.id === roleId);
