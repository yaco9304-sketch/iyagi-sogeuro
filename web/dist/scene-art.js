import { getEpisode } from './episode-registry.js';
import { additionalSceneArt } from './scene-art-assets.js';

const illustrations = {
  'palace-draft-v4': { explain: 'S01', relay: 'S02', decide: 'S03', 'follow-through': 'S04' },
  'honggildong-v3': { speak: 'S05', answer: 'S06', mother: 'S07', brother: 'S08' },
  'palace-draft-v3': { explain: 'S01', relay: 'S02', decide: 'S03', 'follow-through': 'S04' },
  'honggildong-v2': { speak: 'S05', answer: 'S06', mother: 'S07', brother: 'S08' },
  ...additionalSceneArt,
};

export function sceneArtFor(episodeId, attempt) {
  if (!Object.hasOwn(illustrations, episodeId) || !['scene', 'response'].includes(attempt?.stage) || !Array.isArray(attempt.actions)) return null;
  const index = attempt.actions.length - (attempt.stage === 'response' ? 1 : 0);
  return sceneArtAt(episodeId, index);
}

export function sceneArtAt(episodeId, index) {
  if (!Object.hasOwn(illustrations, episodeId) || !Number.isInteger(index)) return null;
  const scene = getEpisode(episodeId)?.scenes[index];
  const art = scene && illustrations[episodeId][scene.id];
  if (!art) return null;
  return typeof art === 'string' ? { id: art, src: `assets/scenes/${art}.webp`, width: 1168, height: 880 } : { ...art };
}
