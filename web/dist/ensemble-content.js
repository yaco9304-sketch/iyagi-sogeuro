import { ensembleWorks as originalWorks } from './ensemble-content-v1.js';
import { expandedWorks } from './ensemble-content-v2.js';
export const ensembleVersion = 'ensemble-v2';
export const ensembleWritingVersion = 'ensemble-writing-v1';
export const ensembleEditions = { 'ensemble-v1': originalWorks, 'ensemble-v2': expandedWorks };
export const ensembleWorks = expandedWorks;
export const ensembleWork = (episode, edition = ensembleVersion) => ensembleEditions[edition]?.[episode];
export const isEnsemble = value => Object.hasOwn(ensembleEditions, value?.activityVersion);
export const ensembleFor = value => isEnsemble(value) ? ensembleWork(value.episode, value.activityVersion) : null;
