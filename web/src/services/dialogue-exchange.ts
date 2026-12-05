import { dialogueLine, dialogueScene } from '../../dist/ensemble-content-v13.js';
import type { Current } from '../contracts/ensemble.js';

export function dialogueExchange(view: Pick<Current, 'episode' | 'edition' | 'events'>) {
  const scene = dialogueScene(view.episode, view.edition);
  if (!scene) return null;
  const said = view.events.find(event => dialogueLine(view.episode, view.edition, event.node, event.action));
  if (!said) return null;
  const reply = view.events.find(event => event.id === said.id + 1 && event.node === scene.replyNode && event.actor !== said.actor);
  return { scene, said, reply };
}
export type DialogueExchange = NonNullable<ReturnType<typeof dialogueExchange>>;
