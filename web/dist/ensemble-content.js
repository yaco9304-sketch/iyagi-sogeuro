import { ensembleWorks as originalWorks } from './ensemble-content-v1.js';
import { expandedWorks } from './ensemble-content-v2.js';
import { actionWorks } from './ensemble-content-v3.js';
import { responseWorks } from './ensemble-content-v4.js';
import { meterWorks } from './ensemble-content-v5.js';
import { reflectionForm } from './reading-support.js';
export const ensembleVersion = 'ensemble-v5';
export const ensembleWritingVersion = 'ensemble-writing-v1';
// New classes require a marked source line and its meaning in the ending reflection.
export const ensembleReflectionForm = reflectionForm;
export const ensembleEditions = { 'ensemble-v1': originalWorks, 'ensemble-v2': expandedWorks, 'ensemble-v3': actionWorks, 'ensemble-v4': responseWorks, 'ensemble-v5': meterWorks };
export const ensembleWorks = meterWorks;
export const ensembleWork = (episode, edition = ensembleVersion) => ensembleEditions[edition]?.[episode];
export const isEnsemble = value => Object.hasOwn(ensembleEditions, value?.activityVersion);
export const supportsEnsembleEvidence = edition => edition === 'ensemble-v3' || edition === 'ensemble-v4' || edition === 'ensemble-v5';
// The partner answers from an authored response table instead of its first listed action.
export const hasPartnerResponses = edition => edition === 'ensemble-v4' || edition === 'ensemble-v5';
// v5 asks why a student chose an action once, at the ending, instead of right after the action.
export const asksLensAtEnding = edition => edition === 'ensemble-v5';
export const canReflectIndividually = (episode, edition) => episode === 'happy-prince-v1' && edition === 'ensemble-v5';
export const ensembleFor = value => isEnsemble(value) ? ensembleWork(value.episode, value.activityVersion) : null;
