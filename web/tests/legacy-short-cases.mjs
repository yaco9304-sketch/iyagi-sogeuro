import { episodes } from '../dist/episode-registry.js';

// These rooms already exist under same-character-v1, even when a role gets a newer default activity.
const roles = new Set(['turtle', 'minister', 'brother', 'prince-mother', 'prince-swallow', 'prince-mayor', 'shirt-friend', 'emperor-child']);
export const legacyShortCases = episodes.flatMap(e => e.roles.filter(r => roles.has(r.id)).map(r => [e, r]));
