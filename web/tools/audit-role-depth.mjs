import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { roleDepthWorks } from '../dist/role-depth-data.js';
import { roleWorks } from '../dist/role-experience-data.js';
import { characterScript } from '../dist/character-script.js';
import { createCharacterAttempt, characterChoices, speakAsCharacter, characterMoment, characterResult } from '../dist/character-experience-engine.js';

const out = resolve(process.argv[2] || '../output/development/revision-2026-11-07/phase-e-role-depth/implementation');
await mkdir(out, { recursive: true });
const roles = [];
for (const work of roleDepthWorks) {
  const previous = roleWorks.find(old => old.role === work.role), paths = [];
  assert.deepEqual(work.readings.map(r => [r.reading, r.pages]), previous.readings.map(r => [r.reading, r.pages]));
  for (const first of characterChoices(work, createCharacterAttempt(work))) {
    const halfway = speakAsCharacter(work, createCharacterAttempt(work), first.id);
    for (const second of characterChoices(work, halfway)) {
      const done = speakAsCharacter(work, halfway, second.id), moment = characterMoment(work, done, work.readings[0].passage);
      assert(characterResult(work, done)); assert.equal(moment.action, second.id);
      paths.push({ first: first.id, firstSpeech: first.speech, firstReply: halfway.state.last.text,
        second: second.id, secondSpeech: second.speech, secondSpeaker: work.speakers[done.state.last.speaker], secondReply: done.state.last.text,
        ending: characterResult(work, done), comparison: { action: moment.action, speech: moment.speech, response: moment.response, sourcePassage: work.readings[0].passage } });
    }
  }
  roles.push({ role: work.role, roleName: work.roleName, episode: work.episode, version: work.version, script: characterScript(work), previousScript: characterScript(previous),
    originalReadingUnchanged: true, source: { location: work.readings[0].location, question: work.readings[0].question, help: work.readings[0].help, text: work.readings[0].reading }, paths });
}
const result = { scope: 'draft manuscript routes, not registered runtime or actual student observation; not a literary effectiveness verdict', roles };
await writeFile(join(out, 'routes.json'), JSON.stringify(result, null, 2) + '\n');
const lines = ['# 반응 v2 경로 대조', '', '독립 원고의 실행 결과다. 기본 체험 적용·실제 학생 관찰·Claude 통과 판정이 아니다.', ''];
for (const role of roles) {
  lines.push(`## ${role.roleName} · ${role.version}`, '', `원작 대목: ${role.source.location}`, '', '| 첫 말 | 다음 말 | 실제 돌아온 대답 |', '|---|---|---|');
  for (const path of role.paths) lines.push(`| ${path.firstSpeech} | ${path.secondSpeech} | ${path.secondReply} |`);
  lines.push('', `원작과 함께 볼 질문: ${role.source.question}`, '');
}
await writeFile(join(out, 'routes.md'), lines.join('\n') + '\n');
console.log(JSON.stringify({ roles: roles.length, completeRoutes: roles.reduce((n, r) => n + r.paths.length, 0), out }));
