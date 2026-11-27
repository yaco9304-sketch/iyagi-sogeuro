import { ensembleWorks as originalWorks } from './ensemble-content-v1.js';
import { expandedWorks } from './ensemble-content-v2.js';
import { actionWorks } from './ensemble-content-v3.js';
import { responseWorks } from './ensemble-content-v4.js';
import { meterWorks } from './ensemble-content-v5.js';
import { deepWorks } from './ensemble-content-v6.js';
import { reflectionForm } from './reading-support.js';
export const ensembleVersion = 'ensemble-v6';
export const ensembleWritingVersion = 'ensemble-writing-v1';
// New classes require a marked source line and its meaning in the ending reflection.
export const ensembleReflectionForm = reflectionForm;
export const ensembleEditions = {
 'ensemble-v1': originalWorks,
 'ensemble-v2': expandedWorks,
 'ensemble-v3': actionWorks,
 'ensemble-v4': responseWorks,
 'ensemble-v5': meterWorks,
 'ensemble-v6': deepWorks
};
export const ensembleWorks = deepWorks;
export const ensembleWork = (episode, edition = ensembleVersion) => ensembleEditions[edition]?.[episode];
export const isEnsemble = value => Object.hasOwn(ensembleEditions, value?.activityVersion);
export const supportsEnsembleEvidence = edition => edition === 'ensemble-v3' || edition === 'ensemble-v4' || edition === 'ensemble-v5' || edition === 'ensemble-v6';
// The partner answers from an authored response table instead of its first listed action.
export const hasPartnerResponses = edition => edition === 'ensemble-v4' || edition === 'ensemble-v5' || edition === 'ensemble-v6';
// From v5 onward, why a student chose an action is asked once at the ending instead of mid-scene.
export const asksLensAtEnding = edition => edition === 'ensemble-v5' || edition === 'ensemble-v6';
export const hasDeepEnsemble = edition => edition === 'ensemble-v6';
export const canReflectIndividually = (episode, edition) => edition === 'ensemble-v6' || (episode === 'happy-prince-v1' && edition === 'ensemble-v5');
export const ensembleFor = value => isEnsemble(value) ? ensembleWork(value.episode, value.activityVersion) : null;
