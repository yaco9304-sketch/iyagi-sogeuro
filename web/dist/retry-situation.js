import { characterChoices, speakAsCharacter, characterResult } from './character-experience-engine.js';
import { applyAction, availableActions, observe, returnCondition } from './tokki-experience-engine.js';
import { actions } from './tokki-experience-data.js';
import { retryComparisonFor } from './tokki-retry-comparison.js';

// Reconstruct only the common prefix and one changed turn, never the eventual ending.
function replayPair(attempt, previous, step) {
  const pair = retryComparisonFor(attempt, previous);
  if (!pair) return null;
  const index = previous.state.history.indexOf(pair.before);
  let start = { ...previous, state: structuredClone(previous.checkpoint) };
  if (index < start.state.history.length) return null;
  for (const item of previous.state.history.slice(start.state.history.length, index)) {
    const next = step(start, item);
    if (next === start) return null;
    start = next;
  }
  if (JSON.stringify(start.state.history) !== JSON.stringify(attempt.state.history.slice(0, index))) return null;
  const before = step(start, pair.before), after = step(start, pair.after);
  if (before === start || after === start) return null;
  return { pair, index, start, before, after };
}

export function characterRetrySituation(work, attempt, previous) {
  const replay = replayPair(attempt, previous, (state, item) => speakAsCharacter(work, state, item.action, item.authored ? item.speech : undefined));
  if (!replay || work.version !== attempt.version) return null;
  const situation = value => {
    const ending = characterResult(work, value), node = work.nodes[value.state.node];
    return {
      text: ending ? ending.text : node.observation || node.title,
      choices: characterChoices(work, value).map(choice => choice.label),
      facts: structuredClone(value.state.facts),
    };
  };
  const node = work.nodes[replay.start.state.node];
  return { ...replay, context: node.observation || node.title,
    prior: replay.start.state.history.at(-1)?.speech || null,
    left: situation(replay.before), right: situation(replay.after) };
}

export function rabbitRetrySituation(attempt, previous) {
  const replay = replayPair(attempt, previous, (state, item) => applyAction(state, item.action, state.state.revision, item.authored ? item.speech : undefined));
  if (!replay) return null;
  const situation = value => ({ text: returnCondition(value), choices: availableActions(value).map(id => actions[id].gist) });
  return { ...replay, context: observe(replay.start),
    prior: replay.start.state.history.at(-1)?.speech || null,
    left: situation(replay.before), right: situation(replay.after) };
}
