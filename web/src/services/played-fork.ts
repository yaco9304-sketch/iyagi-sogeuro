import { echoEdition } from '../../dist/ensemble-picture-editions.js';
import { choiceEcho } from '../../dist/ensemble-echoes.js';
import { pictureConsequence } from '../../dist/ensemble-picture-scenes.js';
import { ensembleWork } from '../../dist/ensemble-content.js';
import { createEnsembleWorld, ensembleStep, ensembleWorldView } from '../../dist/ensemble-engine.js';
import { performedLine } from '../../dist/ensemble-performed-lines.js';
import { decisionConsequence } from '../experience/choice-effects.ts';
import { playedLine } from '../books/choice-comparison.ts';
import type { StoryEvent, World } from '../contracts/ensemble.ts';

type Side = { action: string; result: string };
export type PlayedFork = { id: number; scene: string; previous: Side; current: Side; later: boolean };

function visibleReply(world: World, event: StoryEvent) {
  const other = world.events[event.id];
  return !event.private && other && other.actor !== event.actor && !other.private ? other : undefined;
}

function directEffect(world: World, choice: StoryEvent): string | undefined {
  const { episode, edition, events } = world;
  return choiceEcho({ episode, edition, events, seat: choice.actor }, choice, true)
    ?? pictureConsequence(episode, choice) ?? decisionConsequence(episode, choice, visibleReply(world, choice));
}

function spokenAnswer(world: World, choice: StoryEvent) {
  const answer = visibleReply(world, choice);
  if (!answer) return;
  const line = performedLine(world.episode, world.edition, answer, true, world.events.slice(0,answer.id));
  return answer.role + (line.speech ? ' “' + line.text + '”' : ' · ' + line.text);
}

// Rebuild only confirmed inputs, including NPC moves. Never assume the current
// partner script is what happened. Read the same filtered view the reader saw.
function* passages(world: World, seat: number, start: number) {
  let state = createEnsembleWorld(world.episode,world.members,world.edition);
  for (const event of world.events) {
    state = ensembleStep(state,event.actor,event.action,event.speech,state.revision,null,event.lens);
    if (event.id < start) continue;
    const next = world.events[event.id];
    if (next && next.actor !== seat) continue;
    const view = ensembleWorldView(state,'me');
    // On the street the first quote is the old rumour. The second is what
    // the bystander actually passes on after hearing the minister.
    const body = String(view.text);
    const response = view.node==='street-listener' ? body.match(/“[^”]+”/gu)?.at(-1) : undefined;
    yield { text: response ?? body, next };
  }
}

function firstChange(a: string, b: string) {
  const lines = (s: string) => s.match(/(?:“[^”]+”|[^.!?“\n])+(?:[.!?]+|(?=\n|$))/gu)?.map(line=>line.trim()) ?? [];
  const left = lines(a), right = lines(b);
  const index = left.findIndex((line,i)=>line !== right[i]);
  return index >= 0 && left[index] && right[index] ? [left[index],right[index]] as const : undefined;
}

function sameDecision(a: StoryEvent, b: StoryEvent) {
  return a.id===b.id && a.node===b.node && a.actor===b.actor && a.role===b.role && a.scene===b.scene;
}

// Inputs are completed local worlds already checked by restoreEnsembleWorld.
// No other role's private action, imagined choice or alternative ending is returned.
export function firstPlayedFork(previous: World, current: World): PlayedFork | undefined {
  const { episode, edition } = current;
  const seat = current.members.indexOf('me');
  if (edition !== echoEdition || previous.edition !== edition || previous.episode !== episode ||
      current.node !== 'end' || previous.node !== 'end' || seat < 0 || previous.members.indexOf('me') !== seat) return;
  const right = current.events.find((e,i) => {
    const old = previous.events[i];
    return !old || !sameDecision(e,old) || old.action !== e.action || old.speech !== e.speech;
  });
  const left = right && previous.events[right.id-1];
  if (!left || !right || right.actor !== seat || !sameDecision(left,right) || left.action===right.action) return;
  const work = ensembleWork(episode,edition);
  const scene: string = work.nodes[right.node]?.title ?? work.scenes[right.scene].title;
  function pair(a: string | undefined, b: string | undefined, later=false): PlayedFork | undefined {
    if (!a || !b || a === b || !left || !right) return;
    return {id:right.id, scene, later,
      previous:{action:playedLine(episode,edition,left),result:a},
      current:{action:playedLine(episode,edition,right),result:b}};
  }
  const immediate = pair(directEffect(previous,left),directEffect(current,right))
    ?? pair(spokenAnswer(previous,left),spokenAnswer(current,right));
  if (immediate) return immediate;

  const earlier = passages(previous,seat,left.id);
  let later = false;
  for (const b of passages(current,seat,right.id)) {
    const a = earlier.next().value;
    if (!a) break;
    const change = firstChange(a.text,b.text);
    if (change) return pair(change[0],change[1],later);
    // A second changed input would make the first difference ambiguous.
    if (!a.next || !b.next || !sameDecision(a.next,b.next) || a.next.action!==b.next.action || a.next.speech!==b.next.speech) break;
    later = true;
  }
}
