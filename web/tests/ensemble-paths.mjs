import { createEnsembleWorld, matches } from '../dist/ensemble-engine.js';
import { ensembleWork } from '../dist/ensemble-content.js';
import { ensembleFutureConditionKeys } from './ensemble-state-key.js';

// Walks every reachable path of a manuscript without building worlds.
// Facts nobody reads (outcome text, notes for the board's history) cannot change a turn,
// so they are dropped from the state key; this keeps a work with many notes countable.
// The engine semantics are the same as ensembleStep: `set` adds {add} numbers and assigns the rest,
// and a turn's `requires` must hold when the path arrives.
export function surveyPaths(episode, edition, from = createEnsembleWorld(episode, ['a', 'b'], edition)) {
  const work = ensembleWork(episode, edition), last = work.scenes.length - 1;
  const fields = ensembleFutureConditionKeys(work);
  const meters = new Map((work.meters || []).map(meter => [meter.key, meter]));
  const apply = (facts, set) => {
    const next = { ...facts };
    for (const [key, value] of Object.entries(set ?? {})) {
      const effect = value && typeof value === 'object' ? (next[key] ?? 0) + value.add : value;
      const meter = meters.get(key);
      next[key] = meter ? Math.max(meter.min, Math.min(meter.max, effect)) : effect;
    }
    return next;
  };
  const empty = paths => ({ paths, chars: 0, choices: 0, roleChars: [0, 0], roleChoices: [0, 0] });
  const problems = [], reached = new Set(), memo = new Map();
  let early = 0;
  const walk = (id, facts, arrival) => {
    const key = id + '/' + (arrival?.length ?? 0) + JSON.stringify(fields[id].map(field => facts[field]));
    if (memo.has(key)) return memo.get(key);
    const node = work.nodes[id], result = {};
    reached.add(id);
    if (!matches(facts, node.requires)) problems.push(`requires fails at ${id}`);
    const size = arrival?.length ?? ((node.variants ?? []).find(item => matches(facts, item.when))?.text ?? node.text).length;
    const choices = node.choices.filter(item => matches(facts, item.when));
    if (!choices.length) problems.push(`no choice at ${id}`);
    for (const item of choices) {
      const after = apply(facts, item.set);
      let sub;
      if (item.next === 'end') {
        if (node.scene < last) early++;
        const ending = work.endings.find(candidate => matches(after, candidate.when));
        if (!ending) problems.push(`no ending after ${id}/${item.id}`);
        sub = { [ending?.id ?? 'none']: empty(1) };
      } else {
        const destination = work.nodes[item.next];
        const arrival = (!node.private || item.public) && (item.actor ?? node.actor) !== destination.actor
          ? destination.arrivals?.[id]?.[item.id] : undefined;
        sub = walk(item.next, after, arrival);
      }
      for (const [ending, total] of Object.entries(sub)) {
        const sum = result[ending] ??= empty(0);
        sum.paths += total.paths;
        sum.chars += total.chars + total.paths * size;
        sum.choices += total.choices + total.paths;
        for (const seat of [0, 1]) {
          sum.roleChars[seat] += total.roleChars[seat] + ((item.actor ?? node.actor) === seat ? total.paths * size : 0);
          sum.roleChoices[seat] += total.roleChoices[seat] + ((item.actor ?? node.actor) === seat ? total.paths : 0);
        }
      }
    }
    memo.set(key, result);
    return result;
  };
  const totals = walk(from.node, from.facts);
  const endings = Object.fromEntries(work.endings.filter(ending => totals[ending.id]).map(ending => {
    const total = totals[ending.id];
    return [ending.id, { original: !ending.basis?.interpretive, paths: total.paths, chars: total.chars / total.paths, choices: total.choices / total.paths, roleChars: total.roleChars.map(n => n / total.paths), roleChoices: total.roleChoices.map(n => n / total.paths) }];
  }));
  return { states: memo.size, early, problems: [...new Set(problems)], unreached: Object.keys(work.nodes).filter(id => !reached.has(id)), endings };
}

// branch_design.md §10: each invented ending's average text is at least 80% of the shortest original ending.
export function balanceFailures(endings, ratio = 0.8) {
  const originals = Object.values(endings).filter(item => item.original).map(item => item.chars);
  const floor = Math.min(...originals) * ratio;
  return Object.entries(endings).filter(([, item]) => !item.original && item.chars < floor).map(([id, item]) => `${id}: ${Math.round(item.chars)} < ${Math.round(floor)}`);
}
