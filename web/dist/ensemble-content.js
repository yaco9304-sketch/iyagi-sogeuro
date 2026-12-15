import { ensembleWorks as originalWorks } from './ensemble-content-v1.js';
import { expandedWorks } from './ensemble-content-v2.js';
import { actionWorks } from './ensemble-content-v3.js';
import { responseWorks } from './ensemble-content-v4.js';
import { meterWorks } from './ensemble-content-v5.js';
import { deepWorks } from './ensemble-content-v6.js';
import { storyWorks } from './ensemble-content-v7.js';
import { longStoryWorks } from './ensemble-content-v8.js';
import { causalWorks } from './ensemble-content-v9.js';
import { revisedWorks } from './ensemble-content-v10.js';
import { continuedWorks } from './ensemble-content-v11.js';
import { springWorks } from './ensemble-content-v12.js';
import { dialogueWorks, revisedDialogueWorks, classroomDialogueWorks, hasClassroomDialogue } from './ensemble-content-v13.js';
import { emperorProposalPilot, responsiveEdition, echoEdition } from './ensemble-picture-editions.js';
import { pictureWorks, emperorProposalWorks } from './ensemble-picture-scenes.js';
import { responsiveWorks } from './ensemble-responses.js';
import { echoWorks } from './ensemble-echoes.js';
export { hasClassroomDialogue };
import { reflectionForm } from './reading-support.js';
export const ensembleVersion = echoEdition;
export const ensembleWritingVersion = 'ensemble-writing-v1';
// New classes require a marked source line and its meaning in the ending reflection.
export const ensembleReflectionForm = reflectionForm;
export const ensembleEditions = {
 'ensemble-v1': originalWorks,
 'ensemble-v2': expandedWorks,
 'ensemble-v3': actionWorks,
 'ensemble-v4': responseWorks,
 'ensemble-v5': meterWorks,
 'ensemble-v6': deepWorks,
 'ensemble-v7': storyWorks,
 'ensemble-v8': longStoryWorks,
 'ensemble-v9': causalWorks,
 'ensemble-v10': revisedWorks,
 'ensemble-v11': continuedWorks,
 'ensemble-v12': springWorks,
 'ensemble-v13': dialogueWorks,
 'ensemble-v14': revisedDialogueWorks,
 'ensemble-v15': classroomDialogueWorks,
 'ensemble-v16': pictureWorks,
 [emperorProposalPilot]: emperorProposalWorks,
 [responsiveEdition]: responsiveWorks,
 [echoEdition]: echoWorks
};
export const ensembleWorks = echoWorks;
export const ensembleWork = (episode, edition = ensembleVersion) => ensembleEditions[edition]?.[episode];
export const isEnsemble = value => Object.hasOwn(ensembleEditions, value?.activityVersion);
// ensemble-v10 rewrote the solo partner, endings and shared original passage; later editions keep that design.
export const hasSpringEdition = edition => edition === 'ensemble-v12' || edition === 'ensemble-v13' || edition === 'ensemble-v14' || hasClassroomDialogue(edition);
export const isRevisedEdition = edition => edition === 'ensemble-v10' || edition === 'ensemble-v11' || hasSpringEdition(edition);
export const hasExpandedStory = edition => edition === 'ensemble-v7' || edition === 'ensemble-v8' || edition === 'ensemble-v9' || isRevisedEdition(edition);
export const hasDeepEnsemble = edition => edition === 'ensemble-v6' || hasExpandedStory(edition);
export const supportsEnsembleEvidence = edition => edition === 'ensemble-v3' || hasPartnerResponses(edition);
// The partner answers from an authored response table instead of its first listed action.
export const hasPartnerResponses = edition => edition === 'ensemble-v4' || asksLensAtEnding(edition);
// From v5 onward, why a student chose an action is asked once at the ending instead of mid-scene.
export const asksLensAtEnding = edition => edition === 'ensemble-v5' || hasDeepEnsemble(edition);
export const canReflectIndividually = (episode, edition) => hasDeepEnsemble(edition) || (episode === 'happy-prince-v1' && edition === 'ensemble-v5');
export const ensembleFor = value => isEnsemble(value) ? ensembleWork(value.episode, value.activityVersion) : null;
