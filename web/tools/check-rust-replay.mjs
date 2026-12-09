// Compare public engine decisions on the shipped manuscripts. Only synthetic choices are used.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ensembleEditions } from '../dist/ensemble-content.js';
import { createEnsembleWorld, ensembleChoices, ensembleNode, ensemblePartnerChoice, ensembleStep } from '../dist/ensemble-engine.js';

const manifest = fileURLToPath(new URL('../../rust/story-engine/Cargo.toml', import.meta.url));
const cargo = process.env.CARGO || 'cargo';

const build = execFileSync(cargo, ['build', '--locked', '--manifest-path', manifest, '--bin', 'replay', '--message-format=json'], {encoding: 'utf8'});
const executable = build.trim().split('\n').map(line => JSON.parse(line)).find(event => event.target?.name === 'replay' && event.executable)?.executable;
assert(executable, 'cargo did not report the replay executable');
let samples = 0, works = 0;
for (const [edition, catalogue] of Object.entries(ensembleEditions)) {
  for (const [episode, manuscript] of Object.entries(catalogue)) {
    const pending = [createEnsembleWorld(episode, ['first', 'second'], edition)];
    const visited = new Set();
    // Traverse alternative choices and meter outcomes without multiplying paths that
    // differ only in the wording of an earlier event. Compare every fact on every sample.
    const branchKeys = new Set((manuscript.meters ?? []).map(meter => meter.key));
    for (const turn of Object.values(manuscript.nodes)) {
      for (const key of Object.keys(turn.requires ?? {})) branchKeys.add(key);
      for (const choice of turn.choices) {
        for (const key of Object.keys(choice.when ?? {})) branchKeys.add(key);
      }
    }
    const histories = [];
    const expected = [];
    function compareBatch() {
      const input = JSON.stringify({edition, manuscript, histories});
      const output = execFileSync(executable, {input, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024});
      assert.deepEqual(JSON.parse(output), expected, episode + ' / ' + edition);
      samples += histories.length;
      histories.length = 0;
      expected.length = 0;
    }
    while (pending.length) {
      const world = pending.pop();
      const choices = ensembleChoices(world).map(choice => choice.id);
      const state = {node: world.node, facts: world.facts, choices, partnerChoice: ensemblePartnerChoice(world)};
      histories.push(world.events.map(({node, actor, action, speech}) => ({node, actor, action, speech})));
      expected.push(state);
      if (histories.length === 256) compareBatch();

      const key = JSON.stringify([world.node, state.partnerChoice, ...Array.from(branchKeys, key => world.facts[key])]);
      if (visited.has(key)) continue;
      visited.add(key);
      const turn = ensembleNode(world);
      if (!turn) continue;
      for (const actor of turn.paired ? [0, 1] : [turn.actor]) {
        for (const choice of ensembleChoices(world, actor)) {
          pending.push(ensembleStep(world, actor, choice.id));
          if (choice.spokenSet) pending.push(ensembleStep(world, actor, choice.id, '아이와 직접 나눈 말'));
        }
      }
    }
    if (histories.length) compareBatch();
    works++;
  }
}
console.log(`Matched ${samples} generated histories across ${works} work/edition combinations.`);
