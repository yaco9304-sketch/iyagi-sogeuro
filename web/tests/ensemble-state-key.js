export function ensembleFutureConditionKeys(work) {
 const keysOf = conditions => new Set(conditions.flatMap(condition => Object.keys(condition ?? {})));
 const fields = {
  end: keysOf((work.endings ?? []).map(ending => ending.when)),
  ...Object.fromEntries(Object.entries(work.nodes).map(([id, node]) => [id, keysOf([
   node.requires, ...node.choices.map(item => item.when), ...(node.variants ?? []).map(item => item.when),
  ])])),
 };
 // Include every fact that can still be read, including requirements and ending conditions.
 let changed;
 do {
  changed = false;
  for (const [id, node] of Object.entries(work.nodes)) {
   const current = fields[id];
   const size = current.size;
   for (const item of node.choices) for (const key of fields[item.next] ?? []) current.add(key);
   changed ||= current.size !== size;
  }
 } while (changed);
 return Object.fromEntries(Object.entries(fields).map(([id, keys]) => [id, [...keys].sort()]));
}

export function ensembleStateKey(work) {
 const fields = ensembleFutureConditionKeys(work);
 return world => JSON.stringify([world.node, fields[world.node].map(key => world.facts[key]),
  world.node === 'end' ? world.facts.outcome : null]);
}
