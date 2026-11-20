// Behaviour fingerprints for published ensemble editions. A changed hash means a saved room
// could replay, show text, or pick a partner response differently than when it was played.
// Full enumeration is too large (honggildong v3 alone has about four million node/fact states),
// so this replays a fixed set of seeded walks through every work.
import { createHash } from 'node:crypto';
import { ensembleWork } from '../dist/ensemble-content.js';
import { createEnsembleWorld, ensembleChoices, ensembleNode, ensemblePartnerChoice, ensembleStep, ensembleWorldView, validEnsembleWorld } from '../dist/ensemble-engine.js';
import { ensembleLearning } from '../dist/ensemble-learning.js';

const members = ['a', 'b'];
const partnerChoice = world => { try { return ensemblePartnerChoice(world); } catch (error) { return `error:${error.message}`; } };
// Small deterministic generator (mulberry32) so every run takes the same walks.
function random(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function ensembleBehaviourFingerprint(episode, edition, walks = 120) {
  if (!ensembleWork(episode, edition)) return null;
  const hash = createHash('sha256');
  let steps = 0;
  for (let seed = 1; seed <= walks; seed++) {
    const next = random(seed);
    let world = createEnsembleWorld(episode, members, edition);
    for (;;) {
      const views = members.map(id => ensembleWorldView(world, id));
      hash.update(JSON.stringify({ world, views, partner: partnerChoice(world), learning: views.map(view => ensembleLearning(view)) }));
      const node = ensembleNode(world);
      if (!node) break;
      const choices = ensembleChoices(world), choice = choices[Math.floor(next() * choices.length)];
      world = ensembleStep(world, node.actor, choice.id, seed % 2 ? `${choice.id} 말` : undefined, world.revision, `r${seed}`);
      steps++;
    }
    hash.update(String(validEnsembleWorld(world)));
  }
  return { walks, steps, sha256: hash.digest('hex') };
}
