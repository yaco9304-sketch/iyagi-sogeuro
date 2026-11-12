import { characterWorkFor } from './character-experience-data.js';
import { characterScript } from './character-script.js';
import { createCharacterAttempt, speakAsCharacter, characterChoices } from './character-experience-engine.js';
export const dialogueActivity = 'gildong-dialogue-v1';
export const dialogueWork = characterWorkFor('honggildong-v3');
export const dialogueDigest = characterScript(dialogueWork);
export const isDialogueActivity = value => value?.activityVersion === dialogueActivity;
// No prose from the device crosses the server boundary. Both sides derive the same canonical path.
// The attempt id is fixed so that a replay never changes a polled snapshot.
export function replayDialogue(actions, speechFor = () => undefined) {
  let attempt = { ...createCharacterAttempt(dialogueWork), id: 'dialogue-replay' };
  for (const [index, item] of actions.entries()) {
    const next = speakAsCharacter(dialogueWork, attempt, item.action, speechFor(item, index));
    if (next === attempt) throw Error('현재 대화와 맞지 않는 행동이에요.');
    attempt = next;
  }
  return attempt;
}
export const dialogueEnded = actions => actions.length > 0 && replayDialogue(actions).state.place === 'ended';
export const dialogueStartIds = () => dialogueWork.nodes[dialogueWork.start].choices.map(choice => choice.id);
export const dialogueNextIds = actions => characterChoices(dialogueWork, replayDialogue(actions)).map(choice => choice.id);
// What a friend may see of a path: the meaning and the canonical reply, never a line of speech.
export function dialogueSteps(actions) {
  return replayDialogue(actions).state.history.map(({ action, gist, speaker, response, origin, transition }) => ({ action, gist, speaker, response, ...(origin ? { origin } : {}), transition }));
}
