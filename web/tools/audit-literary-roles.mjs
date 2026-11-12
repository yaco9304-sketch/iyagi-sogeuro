import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { episodes } from '../dist/episode-registry.js';
import { dialogueForRole } from '../dist/dialogue-activity.js';
import { roleActivityInfo } from '../dist/role-activity-info.js';
import { choiceScene } from '../dist/discussion-engine.js';
import { createCharacterAttempt, characterChoices, characterResult, speakAsCharacter, characterMoment } from '../dist/character-experience-engine.js';

const out = resolve(process.argv[2] || '../output/development/revision-2026-11-07/phase-g-role-audit');
await mkdir(out, { recursive: true });
function routes(work, attempt = createCharacterAttempt(work), depth = 0) {
  assert(depth < 30, 'inspect a possible loop before calling the audit complete');
  if (characterResult(work, attempt)) return [attempt];
  const choices = characterChoices(work, attempt); assert(choices.length, `${work.role}: no legal continuation`);
  return choices.flatMap(choice => routes(work, speakAsCharacter(work, attempt, choice.id), depth + 1));
}
const records = [];
for (const episode of episodes) for (const role of episode.roles) {
  const definition = dialogueForRole(episode.id, role.id), shortScene = choiceScene(episode.id, role.id);
  const record = { episode: episode.id, title: episode.title, role: role.id, name: role.name,
    situation: roleActivityInfo(episode.id, role.id).situation, knowledge: role.knowledge,
    type: definition ? 'dialogue' : role.id === 'prince-swallow' ? 'deep-reading-and-short-adaptation' : 'short-adaptation',
    legacyShortScene: { id: shortScene.id, ownDecisions: 1, choices: shortScene.choices.map(choice => ({ id: choice.id, label: choice.label, response: choice.response })) } };
  if (definition) {
    const work = definition.work, leaves = routes(work), primary = work.readings[0];
    const compared = leaves.map(attempt => ({ totalTurns: attempt.state.history.length,
      comparedTurn: attempt.state.history.indexOf(characterMoment(work, attempt, primary.passage)) + 1 }));
    record.activityVersion = definition.activityVersion; record.script = definition.digest;
    record.opening = work.opening; record.sourceExplanation = work.sourceExplanation;
    record.completePaths = leaves.length; record.turns = [...new Set(compared.map(row => row.totalTurns))];
    record.primaryComparedTurns = [...new Set(compared.map(row => row.comparedTurn))];
    record.missingPrimaryMomentPaths = compared.filter(row => row.comparedTurn === 0).length;
    record.readings = work.readings.map(reading => ({ passage: reading.passage, location: reading.location,
      question: reading.question || episode.passages.find(p => p.id === reading.passage)?.question,
      context: reading.context, time: reading.time }));
    const memories = [];
    for (const node of Object.values(work.nodes)) for (const choice of node.choices) if (choice.after || choice.replies) memories.push(choice.id);
    record.explicitEarlierResponseRules = memories;
    record.endings = Object.values(work.endings).map(ending => ({ title: ending.title, text: ending.text }));
  } else {
    record.sourceScope = { title: episode.source.title, edition: episode.source.edition,
      passages: episode.passages.map(p => ({ id: p.id, title: p.title, location: p.location })) };
    record.warning = role.id === 'prince-swallow'
      ? 'This audit only inventories the deep-reading entry. It does not exhaust the separate reading manuscript.'
      : 'One own decision in this short adaptation; not an unimplemented dialogue. Source/context plausibility needs human reading.';
  }
  records.push(record);
}
assert.equal(records.length, 20); assert.equal(new Set(records.map(r => r.episode + '/' + r.role)).size, 20);
const counts = Object.fromEntries([...new Set(records.map(r => r.type))].map(type => [type, records.filter(r => r.type === type).length]));
const result = { recordedAt: new Date().toISOString(), scope: 'runtime catalogue and exhaustive dialogue paths; source interpretation, playability, deep reading, learning effect and classroom observation are not certified', counts, records };
await writeFile(join(out, 'role-matrix.json'), JSON.stringify(result, null, 2) + '\n');
const lines = ['# 20역할 활동 연결 목록', '', '현재 코드의 동작·원고 목록이다. 경로 수와 앞선 선택을 읽는 규칙 수는 문학 수용 효과의 판정이 아니다. 제비 심화는 별도 원고이므로 여기서 경로를 완주했다고 하지 않는다.', '', '| 작품 | 인물 | 기본 활동 | 말하는 차례 | 원작 비교의 체험 차례 |', '|---|---|---|---|---|'];
for (const r of records) lines.push(`| ${r.title} | ${r.name} | ${r.activityVersion || (r.role === 'prince-swallow' ? '심화 읽기·짧은 각색' : '짧은 각색')} | ${r.turns?.join('·') || '짧은 각색에서 1회'} | ${r.primaryComparedTurns?.join('·') || '별도 읽기 흐름'} |`);
await writeFile(join(out, 'role-matrix.md'), lines.join('\n') + '\n');
console.log(JSON.stringify({ roles: records.length, counts, missingPrimaryMoments: records.filter(r => r.missingPrimaryMomentPaths).map(r => r.role), out }));
