// The engine reads facts only through choice/variant conditions. Keep all such
// fields so graph exploration merges paths with identical future behavior.
export function ensembleStateKey(work) {
 const fields = [...new Set(Object.values(work.nodes).flatMap(node =>
  [...node.choices, ...(node.variants || [])].flatMap(item => Object.keys(item.when || {}))))].sort();
 return world => JSON.stringify([world.node, fields.map(key => [key, world.facts[key]]),
  world.node === 'end' ? world.facts.outcome : null]);
}
