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

const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function retryContextMarkup(comparison) {
  if (!comparison) return '';
  return `<section data-retry-context><h3>바꾸기 직전 · 같은 상황</h3><p>${escape(comparison.context)}</p>${comparison.prior ? `<details><summary>그 전에 내가 한 말·행동</summary><p>${escape(comparison.prior)}</p></details>` : ''}</section>`;
}

export function retryNextMarkup(situation) {
  if (!situation) return '';
  return `<div data-retry-next><h4>바로 뒤의 상황</h4><p>${escape(situation.text)}</p>${situation.choices.length ? `<details><summary>이어서 할 수 있는 말·행동</summary><ul>${situation.choices.map(text => `<li>${escape(text)}</li>`).join('')}</ul></details>` : '<p class="small-note">이 갈래의 체험은 여기서 마쳐요.</p>'}</div>`;
}

export function retryScopeMarkup(comparison) {
  if (!comparison) return '';
  const sameScene = comparison.left.text === comparison.right.text;
  const sameChoices = JSON.stringify(comparison.left.choices) === JSON.stringify(comparison.right.choices);
  return `<p data-retry-scope>${sameScene ? '바로 뒤의 상황 안내는 같아요. ' : ''}${sameChoices && comparison.left.choices.length ? '이어서 할 수 있는 말·행동도 같아요. ' : ''}두 선택 바로 뒤를 비교해요. 이후의 선택으로 생긴 일은 이 비교에 넣지 않았어요.</p>`;
}
