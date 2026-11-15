export function retryComparisonFor(attempt, previous) {
  const ready = value => value.state.place === 'ended' || (Number.isInteger(value.retryFrom) && value.state.history.length > value.retryFrom);
  if (!previous || attempt.parentId !== previous.id || attempt.version !== previous.version
      || !attempt.checkpoint || !previous.checkpoint || !ready(attempt) || !ready(previous)
      || JSON.stringify(attempt.checkpoint) !== JSON.stringify(previous.checkpoint)) return null;

  const before = previous.state.history, after = attempt.state.history;
  if (Number.isInteger(attempt.retryFrom) && JSON.stringify(before.slice(0, attempt.retryFrom)) !== JSON.stringify(after.slice(0, attempt.retryFrom))) return null;
  for (let index = 0; index < Math.min(before.length, after.length); index++) {
    const left = before[index], right = after[index];
    const kind = left.action !== right.action ? 'meaning'
      : Boolean(left.authored) !== Boolean(right.authored) ? 'mode'
      : left.speech !== right.speech ? 'wording' : null;
    if (kind) return { kind, before: left, after: right };
  }
  if (Number.isInteger(attempt.retryFrom) && after[attempt.retryFrom] && before[attempt.retryFrom]) return { kind: 'unchanged', before: before[attempt.retryFrom], after: after[attempt.retryFrom] };
  return null;
}
