import { historyOf, episodeFor } from './story-engine.js';

export function comparisonCandidates(attempt, attempts) {
  if (!attempt?.actions.length) return [];
  return attempts.filter(other => other.id !== attempt.id && other.episode === attempt.episode && other.actions.length > 0);
}

export function comparisonPartner(attempt, attempts, requestedId) {
  const candidates = comparisonCandidates(attempt, attempts);
  return candidates.find(other => other.id === requestedId)
    || candidates.find(other => other.id === attempt?.parentId)
    || candidates.at(-1)
    || null;
}

export function roleComparisonParent(attempt, attempts) {
  if (!attempt?.parentId) return null;
  return comparisonCandidates(attempt, attempts).find(other => other.id === attempt.parentId && other.role !== attempt.role) || null;
}

export function compareAttempts(current, previous) {
  if (!current || !previous || current.id === previous.id || current.episode !== previous.episode) return [];
  const now = historyOf(current), before = historyOf(previous);
  return episodeFor(current).scenes.slice(0, Math.max(now.length, before.length)).map((scene, index) => {
    const left = before[index] || null, right = now[index] || null;
    const sameAction = Boolean(left && right && left.choice.id === right.choice.id);
    const sameResponse = Boolean(left && right && left.choice.response === right.choice.response);
    return { scene, before: left, after: right, difference: !left || !right ? '아직 행동하지 않은 장면이에요.' : !sameAction ? '다른 행동을 골랐어요.' : !sameResponse ? '같은 행동, 반응은 달라요.' : '행동과 반응이 같아요.' };
  });
}
