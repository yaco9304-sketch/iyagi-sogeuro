import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { episodes } from '../web/dist/episode-registry.js';
import { characterWorkFor, characterWorks } from '../web/dist/character-experience-data.js';
import { roleDepthWorks } from '../web/dist/role-depth-data.js';
import { roleWorks } from '../web/dist/role-experience-data.js';
import { shirtFriendWork } from '../web/dist/shirt-friend-experience-data.js';
import { seamstressWork } from '../web/dist/seamstress-experience-data.js';
import { groundedWorks } from '../web/dist/branch-grounding-data.js';
import { actions, endings, version as tokkiVersion, medicineReplies } from '../web/dist/tokki-experience-data-v5.js';
import { endings as legacyEndings, version as legacyTokkiVersion } from '../web/dist/tokki-experience-data.js';
import { createExperience, availableActions, applyAction, enterCourt, outcome } from '../web/dist/tokki-experience-engine.js';

// Narrative inventory, not a literary quality score. No runtime, edition or room writes.
const root = new URL('../', import.meta.url);
const output = new URL('output/development/revision-2026-11-07/phase-k-branch-grounding/', root);
const hash = value => createHash('sha256').update(value).digest('hex');
const units = [], workVersions = [];
function add(version, role, path, text, origin = null, condition = null) {
  if (typeof text !== 'string' || !text.trim()) return;
  units.push({ id: `${version}/${path}`, version, role, text, sha256: hash(text), origin, condition,
    causalGroundingStatus: 'not-yet-mapped-to-branch-ledger' });
}
for (const episode of episodes) {
  for (const role of episode.roles) {
    const work = characterWorkFor(episode.id, role.id);
    if (!work) continue;
    workVersions.push({ episode: episode.id, role: role.id, version: work.version });
    work.opening.forEach((text, i) => add(work.version, role.id, `opening/${i}`, text));
    for (const [id, node] of Object.entries(work.nodes)) {
      add(work.version, role.id, `nodes/${id}/observation`, node.observation);
      add(work.version, role.id, `nodes/${id}/line`, node.line?.text, node.line?.origin);
      for (const choice of node.choices) {
        const base = `nodes/${id}/choices/${choice.id}`;
        add(work.version, role.id, base + '/speech', choice.speech);
        add(work.version, role.id, base + '/reply', choice.reply?.text, choice.reply?.origin, { choice: choice.id });
        add(work.version, role.id, base + '/transition', choice.transition);
        for (const [prior, reply] of Object.entries(choice.after || {})) {
          add(work.version, role.id, `${base}/after/${prior}`, reply.text, reply.origin, { choice: choice.id, prior });
        }
        (choice.replies || []).forEach((reply, i) => add(work.version, role.id, `${base}/replies/${i}`, reply.text, reply.origin, { choice: choice.id, when: reply.when }));
      }
    }
    for (const [id, ending] of Object.entries(work.endings)) add(work.version, role.id, `endings/${id}`, ending.text);
  }
  // Shared short-role manuscripts: declarations, not proof of reachability for every current role.
  for (const scene of episode.scenes) {
    add(episode.id, scene.actor, `scenes/${scene.id}/situation`, scene.text);
    for (const choice of scene.choices || []) {
      add(episode.id, scene.actor, `scenes/${scene.id}/choices/${choice.id}/response`, choice.response);
      for (const [prior, text] of Object.entries(choice.responseAfter || {})) add(episode.id, scene.actor, `scenes/${scene.id}/choices/${choice.id}/after/${prior}`, text, null, { prior });
    }
  }
}
function collectTokki(version) {
  let states = 0, completePaths = 0;
  const variants = new Map(), endingCounts = {};
  for (const authored of [false, true]) {
    const stack = [createExperience(version)];
    while (stack.length) {
      const attempt = stack.pop();
      if (++states > 10000) throw new Error('Tokki traversal limit: do not claim complete coverage');
      if (outcome(attempt)) {
        completePaths++;
        const id = outcome(attempt).id;
        endingCounts[id] = (endingCounts[id] || 0) + 1;
        continue;
      }
      const next = availableActions(attempt).map(id => applyAction(attempt, id, attempt.state.revision, authored ? '내가 직접 쓴 가상 발화' : undefined));
      if (attempt.state.place === 'foyer') next.push(enterCourt(attempt));
      for (const candidate of next) {
        const line = candidate.state.last;
        if (line) {
          const path = candidate.state.history.map(item => item.action);
          const action = path.length === attempt.state.history.length ? 'enter-court' : path.at(-1);
          const key = `${authored}/${action}/${line.speaker}/${line.text}`;
          if (!variants.has(key)) variants.set(key, { action, line, authored, examplePath: path });
        }
        stack.push(candidate);
      }
    }
  }
  return { variants, states, completePaths, endingCounts };
}
const currentTokki = collectTokki(tokkiVersion), legacyTokki = collectTokki(legacyTokkiVersion);
const { variants, states: tokkiStates, completePaths: tokkiCompletePaths } = currentTokki;
const archivedRabbitText = new Map([...legacyTokki.variants.values()].map((item, i) => [`${legacyTokkiVersion}/reachable-response/${i}`, item.line.text]));
for (const [id, ending] of Object.entries(legacyEndings)) archivedRabbitText.set(`${legacyTokkiVersion}/endings/${id}`, ending.text);
for (const [id, action] of Object.entries(actions)) archivedRabbitText.set(`${legacyTokkiVersion}/actions/${id}/speech`, action.speech);
for (const [i, item] of [...variants.values()].entries()) add(tokkiVersion, 'rabbit', `reachable-response/${i}`, item.line.text, item.line.origin, { action: item.action, authoredMode: item.authored, examplePath: item.examplePath });
for (const [id, ending] of Object.entries(endings)) add(tokkiVersion, 'rabbit', `endings/${id}`, ending.text);
for (const [id, action] of Object.entries(actions)) add(tokkiVersion, 'rabbit', `actions/${id}/speech`, action.speech);
assertUnique(units.map(item => item.id));
function assertUnique(ids) { if (new Set(ids).size !== ids.length) throw new Error('Duplicate narrative unit IDs'); }
const inputs = {};
inputs['tools/branch_grounding_audit.mjs'] = hash(await readFile(new URL(import.meta.url)));
for (const name of ['character-experience-data.js', 'role-experience-data.js', 'role-depth-data.js', 'seamstress-experience-data.js', 'shirt-friend-experience-data.js', 'branch-grounding-data.js', 'branch-grounding-short-data.js', 'tokki-experience-data.js', 'tokki-experience-data-v5.js', 'tokki-experience-engine.js']) {
  const path = `web/dist/${name}`;
  inputs[path] = hash(await readFile(new URL(path, root)));
}
const result = { scope: 'Current13 character manuscripts + current5 shared short-role declarations + rabbit reachable response variants. Historical editions, authored text content, all ending titles and separate swallow deep-reading script are not fully audited here.',
  meaning: 'Origin metadata records text relationship; it is not proof of causal or literary warrant. Unmapped means no link in this new inventory, not that no prior review exists.',
  inputs, workVersions, tokkiVersion, tokkiStates, tokkiCompletePaths, tokkiEndingCounts: currentTokki.endingCounts,
  legacyTokki: { version: legacyTokkiVersion, states: legacyTokki.states, completePaths: legacyTokki.completePaths, endingCounts: legacyTokki.endingCounts }, units };
result.scope = result.scope.replace('Current13', `Current${workVersions.length}`);
let checkedCases = 0;
let archivedCases = 0;
const editions = [...characterWorks, ...roleDepthWorks, ...roleWorks, seamstressWork, shirtFriendWork, ...groundedWorks];
function archivedText(id) {
  if (archivedRabbitText.has(id)) return archivedRabbitText.get(id);
  const [version, ...parts] = id.split('/');
  let value = editions.find(work => work.version === version);
  for (const part of parts) value = Array.isArray(value) ? value.find(item => item.id === part) : value?.[part];
  return typeof value === 'string' ? value : value?.text;
}
let ledger;
try { ledger = JSON.parse(await readFile(new URL('selected-cases.json', output), 'utf8')); }
catch (error) { if (error.code !== 'ENOENT') throw error; }
for (const item of ledger?.cases || []) {
  const unit = units.find(unit => unit.id === item.unitId);
  // Retired versions must still be present in runtime data; a saved inventory alone cannot prove preservation.
  if (unit ? unit.sha256 !== item.unitSha256 : hash(archivedText(item.unitId) || '') !== item.unitSha256) throw new Error(`Case manuscript drift: ${item.id}`);
  if (!unit) archivedCases++;
  for (const anchor of item.sourceAnchors) {
    const raw = await readFile(new URL(anchor.path, root));
    if (hash(raw) !== anchor.sha256 || raw.toString().split(/\r?\n/).slice(anchor.lines[0] - 1, anchor.lines[1]).join('\n') !== anchor.exactText) {
      throw new Error(`Source evidence drift: ${item.id} / ${anchor.path}`);
    }
  }
  checkedCases++;
}
const groundingPath = 'output/development/revision-2026-11-07/phase-k-branch-grounding/implementation/claude/grounding.json';
const grounding = JSON.parse(await readFile(new URL(groundingPath, root), 'utf8'));
let reviewedInterpretations = 0;
for (const item of grounding.editions) {
  const unit = units.find(unit => unit.id === `${item.edition}/${item.unit}`);
  if (!unit || unit.sha256 !== hash(item.revised)) throw new Error(`Reviewed current manuscript drift: ${item.edition}`);
  if (hash(await readFile(new URL(item.source.path, root))) !== item.source.sha256) throw new Error(`Reviewed source drift: ${item.edition}`);
  unit.causalGroundingStatus = 'actualClaude-reviewed-interpretation';
  unit.groundingRecord = groundingPath;
  unit.reviewedBy = grounding.author;
  reviewedInterpretations++;
}
const shortGroundingPath = 'output/development/revision-2026-11-07/phase-k-branch-grounding/implementation-b/claude/grounding.json';
const shortGrounding = JSON.parse(await readFile(new URL(shortGroundingPath, root), 'utf8'));
const mayorDeploymentPath = 'output/development/revision-2026-11-07/phase-k-branch-grounding/remaining-claude/deployment.json';
const mayorDeployment = JSON.parse(await readFile(new URL(mayorDeploymentPath, root), 'utf8'));
const editionTransitions = [];
for (const item of shortGrounding.works) {
  if (hash(await readFile(new URL(item.source.path, root))) !== item.source.sha256) throw new Error(`Reviewed source drift: ${item.edition}`);
  const reviewedWork = editions.find(work => work.version === item.edition);
  const currentWork = reviewedWork && characterWorkFor(reviewedWork.episode, reviewedWork.role);
  if (!currentWork) throw new Error(`Reviewed short work missing: ${item.edition}`);
  const inherited = currentWork.version !== item.edition;
  if (inherited) {
    const narrative = ({ version, art, ...work }) => work;
    if (item.edition !== 'mayor-grounded-conversation-v1' || !mayorDeployment.edition.added.includes(currentWork.version)
      || JSON.stringify(narrative(reviewedWork)) !== JSON.stringify(narrative(currentWork))) throw new Error(`Unreviewed short edition transition: ${item.edition}`);
    if (`web/dist/${currentWork.art.src}` !== mayorDeployment.target
      || hash(await readFile(new URL(mayorDeployment.target, root))) !== mayorDeployment.target_sha256
      || hash(await readFile(new URL(mayorDeployment.source, root))) !== mayorDeployment.source_sha256) throw new Error('Reviewed mayor artwork drift');
    editionTransitions.push({ from: item.edition, to: currentWork.version, difference: 'version and art only', evidence: mayorDeploymentPath });
  }
  for (const choice of item.choices) {
    const originalId = `${item.edition}/nodes/start/choices/${choice.id}/reply`;
    if (hash(archivedText(originalId) || '') !== hash(choice.reply)) throw new Error(`Reviewed original short reply drift: ${originalId}`);
    const unit = units.find(unit => unit.id === `${currentWork.version}/nodes/start/choices/${choice.id}/reply`);
    if (!unit || unit.sha256 !== hash(choice.reply)) throw new Error(`Reviewed short reply drift: ${item.edition}/${choice.id}`);
    unit.causalGroundingStatus = 'actualClaude-reviewed-interpretation';
    unit.groundingRecord = shortGroundingPath;
    unit.reviewedBy = shortGrounding.author;
    unit.remainingVisualCondition = null;
    if (inherited) {
      unit.groundingInheritedFrom = originalId;
      unit.editionTransition = mayorDeploymentPath;
      unit.artReviewRecord = 'output/development/revision-2026-11-07/phase-k-branch-grounding/remaining-claude/mayor-art-v2-review.md';
    }
    reviewedInterpretations++;
  }
}
result.editionTransitions = editionTransitions;
const rabbitGroundingPath = 'output/development/revision-2026-11-07/phase-k-branch-grounding/resume-claude/grounding.json';
const rabbitGrounding = JSON.parse(await readFile(new URL(rabbitGroundingPath, root), 'utf8'));
const rabbitReview = rabbitGrounding.tokki;
if (!rabbitReview.newEdition.startsWith(tokkiVersion)) throw new Error('Rabbit reviewed edition mismatch');
if (hash(await readFile(new URL(rabbitReview.source.path, root))) !== rabbitReview.source.sha256) throw new Error('Reviewed rabbit source drift');
for (const response of rabbitReview.responses) {
  if (!response.v5.includes(medicineReplies[response.action])) throw new Error(`Reviewed rabbit reply drift: ${response.action}`);
  const linked = units.filter(unit => unit.version === tokkiVersion && unit.condition?.action === response.action && unit.text === medicineReplies[response.action]);
  if (!linked.length) throw new Error(`Reviewed rabbit reply unreachable: ${response.action}`);
  for (const unit of linked) {
    unit.causalGroundingStatus = 'actualClaude-reviewed-interpretation';
    unit.groundingRecord = rabbitGroundingPath;
    unit.reviewedBy = rabbitGrounding.author;
    reviewedInterpretations++;
  }
}
await mkdir(output, { recursive: true });
await writeFile(new URL('inventory.json', output), JSON.stringify(result, null, 2) + '\n');
const relations = {};
for (const unit of units) relations[unit.origin?.kind || 'no-unit-origin'] = (relations[unit.origin?.kind || 'no-unit-origin'] || 0) + 1;
await writeFile(new URL('inventory-summary.json', output), JSON.stringify({ characterManuscripts: workVersions.length, units: units.length, originKinds: relations, tokkiVersion, tokkiStates, tokkiCompletePaths, tokkiEndingCounts: currentTokki.endingCounts, legacyTokki: result.legacyTokki, editionTransitions, reviewedInterpretations, unlinkedUnits: units.length - reviewedInterpretations, archivedCases, note: result.meaning, scope: result.scope }, null, 2) + '\n');
console.log(JSON.stringify({ output: fileURLToPath(output), manuscripts: workVersions.length, units: units.length, originKinds: relations, tokkiStates, tokkiCompletePaths, caseFileLinksChecked: checkedCases, archivedCases, reviewedInterpretations }));
