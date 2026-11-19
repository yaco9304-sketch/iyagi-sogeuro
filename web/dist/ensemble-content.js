import { ensembleWorks as originalWorks } from './ensemble-content-v1.js';
import { expandedWorks } from './ensemble-content-v2.js';
import { actionWorks } from './ensemble-content-v3.js';
export const ensembleVersion = 'ensemble-v3';
export const ensembleWritingVersion = 'ensemble-writing-v1';
import { reflectionForm } from './reading-support.js';
// New classes require a marked source line and its meaning in the ending reflection.
export const ensembleReflectionForm = reflectionForm;
export const ensembleEditions = { 'ensemble-v1': originalWorks, 'ensemble-v2': expandedWorks, 'ensemble-v3': actionWorks };
export const ensembleWorks = actionWorks;
export const ensembleWork = (episode, edition = ensembleVersion) => ensembleEditions[edition]?.[episode];
export const isEnsemble = value => Object.hasOwn(ensembleEditions, value?.activityVersion);
export const ensembleFor = value => isEnsemble(value) ? ensembleWork(value.episode, value.activityVersion) : null;
