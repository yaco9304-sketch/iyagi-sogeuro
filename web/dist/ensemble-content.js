import { ensembleWorks as originalWorks } from './ensemble-content-v1.js';
import { expandedWorks } from './ensemble-content-v2.js';
import { actionWorks } from './ensemble-content-v3.js';
import { responseWorks } from './ensemble-content-v4.js';
import { reflectionForm } from './reading-support.js';
export const ensembleVersion = 'ensemble-v4';
export const ensembleWritingVersion = 'ensemble-writing-v1';
// New classes require a marked source line and its meaning in the ending reflection.
export const ensembleReflectionForm = reflectionForm;
export const ensembleEditions = { 'ensemble-v1': originalWorks, 'ensemble-v2': expandedWorks, 'ensemble-v3': actionWorks, 'ensemble-v4': responseWorks };
export const ensembleWorks = responseWorks;
export const ensembleWork = (episode, edition = ensembleVersion) => ensembleEditions[edition]?.[episode];
export const isEnsemble = value => Object.hasOwn(ensembleEditions, value?.activityVersion);
export const supportsEnsembleEvidence = edition => edition === 'ensemble-v3' || edition === 'ensemble-v4';
export const ensembleFor = value => isEnsemble(value) ? ensembleWork(value.episode, value.activityVersion) : null;
