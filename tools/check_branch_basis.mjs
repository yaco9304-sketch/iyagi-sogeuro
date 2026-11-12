import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { characterWorkFor } from '../web/dist/character-experience-data.js';
import { createCharacterAttempt, characterChoices, speakAsCharacter } from '../web/dist/character-experience-engine.js';
import { gildongBranchBasis } from '../web/dist/gildong-branch-basis-data.js';
import { branchBasisFor } from '../web/dist/branch-basis.js';

const root = new URL('../', import.meta.url);
const hash = value => createHash('sha256').update(value).digest('hex');

export async function checkBranchBasis(work = characterWorkFor('honggildong-v3', 'gildong'), basis = gildongBranchBasis) {
  const source = await readFile(new URL(basis.source.path, root));
  assert.equal(hash(source), basis.source.sha256, '원작 파일 변경: 대목을 다시 대조해야 합니다.');
  for (const [id, anchor] of Object.entries(basis.anchors)) {
    assert.equal(anchor.path, basis.source.path, id);
    assert(anchor.lines.length === 2 && anchor.lines.every(Number.isInteger) && anchor.lines[0] > 0 && anchor.lines[1] >= anchor.lines[0], id);
    assert.equal(source.toString().split(/\r?\n/).slice(anchor.lines[0] - 1, anchor.lines[1]).join('\n'), anchor.exactText, `${id}: 원작 대목 변경`);
    assert(anchor.fact.trim(), id);
  }
  const library = JSON.parse(await readFile(new URL('output/references/library.json', root)));
  for (const principle of basis.principles) assert(library.records.some(record => record.id === principle.id && record.urls?.includes(principle.url)), principle.id);
  const ids = new Set();
  for (const entry of basis.entries) {
    assert(!ids.has(entry.id), `중복 분기 ${entry.id}`); ids.add(entry.id);
    for (const field of ['change', 'reason', 'preserve', 'limit', 'question', 'review']) assert(entry[field]?.trim(), `${entry.id}: ${field} 누락`);
    assert(entry.anchors.length && entry.anchors.every(id => basis.anchors[id]), `${entry.id}: 대목 연결 누락`);
    assert(work.readings.some(reading => reading.passage === entry.reading), `${entry.id}: 원작 되읽기 누락`);
    const choice = work.nodes[entry.node]?.choices.find(choice => choice.id === entry.action);
    assert(choice, `${entry.id}: 실행 분기 없음`);
    const reply = entry.after ? choice.after?.[entry.after] : choice.reply;
    assert.deepEqual(entry.snapshot, { reply, next: choice.next, transition: choice.transition || '', listeners: choice.listeners || [reply?.speaker] }, `${entry.id}: 반응·이동 변경`);
  }
  assert.deepEqual(Object.keys(basis.endings).sort(), Object.keys(work.endings).sort(), '마무리 근거 누락');
  for (const [id, entry] of Object.entries(basis.endings)) {
    assert.deepEqual(entry.snapshot, work.endings[id], `${id}: 마무리 변경`);
    assert(entry.reason && entry.limit && entry.review && entry.anchors.length && entry.anchors.every(id => basis.anchors[id]), `${id}: 마무리 근거 누락`);
  }
  const reached = new Set(), paths = [];
  function visit(attempt) {
    assert(attempt.state.history.length < 20, '분기 순환 또는 과도한 경로');
    const result = branchBasisFor(work, attempt, basis);
    assert.equal(result?.status, 'draft-with-source-links', '원고 판본 변경 또는 경로 근거 누락');
    result.entries.forEach(entry => reached.add(entry.id));
    if (attempt.state.place === 'ended') {
      paths.push({ actions: attempt.state.history.map(item => item.action), basisIds: result.entries.map(entry => entry.id), ending: attempt.state.end });
      return;
    }
    for (const choice of characterChoices(work, attempt)) visit(speakAsCharacter(work, attempt, choice.id));
  }
  visit(createCharacterAttempt(work));
  assert.deepEqual([...reached].sort(), [...ids].sort(), '실행되지 않는 근거 또는 조건부 반응 누락');
  return { basis: basis.id, work: work.version, workSha256: hash(JSON.stringify(work)), sourceSha256: basis.source.sha256, responseVariants: ids.size, endings: Object.keys(basis.endings).length, paths, structuralCheck: 'passed', literaryReview: 'pending', limitation: '경로·대사·원문 연결 검사이며 문학적 타당성이나 학습 효과의 판정이 아닙니다.' };
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const result = await checkBranchBasis();
  const output = new URL('output/development/literary-depth-reset-2026-11-11/implementation/', root);
  await mkdir(output, { recursive: true });
  await writeFile(new URL('branch-audit.json', output), JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify({ responses: result.responseVariants, endings: result.endings, completePaths: result.paths.length, structuralCheck: result.structuralCheck, literaryReview: result.literaryReview }));
}
