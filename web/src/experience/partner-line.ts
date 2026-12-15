import { performedLine } from '../../dist/ensemble-performed-lines.js';
import type { Current, StoryEvent } from '../contracts/ensemble.js';
import { simpleChoice } from './choice-language.js';

export function turnLine(view: Current, event: StoryEvent, program: boolean) {
  const line = performedLine(view.episode, view.edition, event, program, view.events);
  return line.speech ? line : { speech: false, text: simpleChoice(line.text) };
}
